import type { VisitorReview } from '$lib/types';

// Pure TypeScript PDF 1.4 generator with Pannipitiya Team branding, multi-page support,
// wrapped text, and optional embedded JPEG photo XObjects.

function toAsciiSafe(text: string): string {
	return text
		.replace(/[\u2018\u2019]/g, "'")
		.replace(/[\u201C\u201D]/g, '"')
		.replace(/[\u2013\u2014]/g, '-')
		.replace(/[^\x20-\x7E]/g, ' ');
}

function pdfEscape(text: string): string {
	return toAsciiSafe(text).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function wrapLines(text: string, maxChars: number): string[] {
	const paragraphs = toAsciiSafe(text).split(/\r?\n/);
	const out: string[] = [];
	for (const para of paragraphs) {
		const words = para.trim().split(/\s+/).filter(Boolean);
		if (words.length === 0) {
			out.push('');
			continue;
		}
		let line = '';
		for (const w of words) {
			if (w.length > maxChars) {
				if (line) {
					out.push(line);
					line = '';
				}
				for (let i = 0; i < w.length; i += maxChars) {
					out.push(w.slice(i, i + maxChars));
				}
				continue;
			}
			const test = line ? `${line} ${w}` : w;
			if (test.length > maxChars) {
				out.push(line);
				line = w;
			} else {
				line = test;
			}
		}
		if (line) out.push(line);
	}
	return out;
}

export async function imageUrlToJpegBytes(
	url: string
): Promise<{ bytes: Uint8Array; width: number; height: number } | null> {
	if (typeof document === 'undefined' || !url) return null;
	try {
		const img = new Image();
		img.crossOrigin = 'anonymous';
		await new Promise<void>((resolve, reject) => {
			img.onload = () => resolve();
			img.onerror = () => reject(new Error('Image load failed'));
			img.src = url;
		});

		const maxDim = 720;
		let w = img.naturalWidth || 400;
		let h = img.naturalHeight || 300;
		if (w > maxDim || h > maxDim) {
			const ratio = Math.min(maxDim / w, maxDim / h);
			w = Math.max(1, Math.round(w * ratio));
			h = Math.max(1, Math.round(h * ratio));
		}

		const canvas = document.createElement('canvas');
		canvas.width = w;
		canvas.height = h;
		const ctx = canvas.getContext('2d');
		if (!ctx) return null;
		ctx.fillStyle = '#ffffff';
		ctx.fillRect(0, 0, w, h);
		ctx.drawImage(img, 0, 0, w, h);

		const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/jpeg', 0.82));
		if (!blob) return null;
		const bytes = new Uint8Array(await blob.arrayBuffer());
		return { bytes, width: w, height: h };
	} catch {
		return null;
	}
}

interface EmbeddedImage {
	name: string;
	bytes: Uint8Array;
	width: number;
	height: number;
}

function buildPdfBytes(
	pages: { commands: string; images: EmbeddedImage[] }[]
): Uint8Array {
	const encoder = new TextEncoder();
	const objects: Uint8Array[] = [];

	// Reserve IDs: 1 = Catalog, 2 = Pages, 3 = Helvetica, 4 = Helvetica-Bold
	objects.push(new Uint8Array(0)); // 1 placeholder
	objects.push(new Uint8Array(0)); // 2 placeholder
	objects.push(
		encoder.encode('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>')
	); // 3
	objects.push(
		encoder.encode('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>')
	); // 4

	const pageIds: number[] = [];

	for (const p of pages) {
		const imageRefs: string[] = [];
		for (const img of p.images) {
			const imgObjId = objects.length + 1;
			const header = encoder.encode(
				`<< /Type /XObject /Subtype /Image /Width ${img.width} /Height ${img.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.bytes.length} >>\nstream\n`
			);
			const footer = encoder.encode('\nendstream');
			const combined = new Uint8Array(header.length + img.bytes.length + footer.length);
			combined.set(header, 0);
			combined.set(img.bytes, header.length);
			combined.set(footer, header.length + img.bytes.length);
			objects.push(combined);
			imageRefs.push(`/${img.name} ${imgObjId} 0 R`);
		}

		const contentBytes = encoder.encode(p.commands);
		const contentObjId = objects.length + 1;
		const contentHeader = encoder.encode(
			`<< /Length ${contentBytes.length} >>\nstream\n`
		);
		const contentFooter = encoder.encode('\nendstream');
		const contentStream = new Uint8Array(
			contentHeader.length + contentBytes.length + contentFooter.length
		);
		contentStream.set(contentHeader, 0);
		contentStream.set(contentBytes, contentHeader.length);
		contentStream.set(contentFooter, contentHeader.length + contentBytes.length);
		objects.push(contentStream);

		const pageObjId = objects.length + 1;
		pageIds.push(pageObjId);
		const xObjectDict = imageRefs.length > 0 ? `/XObject << ${imageRefs.join(' ')} >>` : '';
		objects.push(
			encoder.encode(
				`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> ${xObjectDict} >> /Contents ${contentObjId} 0 R >>`
			)
		);
	}

	objects[0] = encoder.encode('<< /Type /Catalog /Pages 2 0 R >>');
	objects[1] = encoder.encode(
		`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`
	);

	const parts: Uint8Array[] = [encoder.encode('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n')];
	const offsets: number[] = [0];
	let cursor = parts[0].length;

	for (let i = 0; i < objects.length; i++) {
		offsets.push(cursor);
		const head = encoder.encode(`${i + 1} 0 obj\n`);
		const tail = encoder.encode('\nendobj\n');
		parts.push(head, objects[i], tail);
		cursor += head.length + objects[i].length + tail.length;
	}

	const xrefOffset = cursor;
	const xrefLines = [`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`];
	for (let i = 1; i < offsets.length; i++) {
		xrefLines.push(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
	}
	xrefLines.push(
		`trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
	);
	parts.push(encoder.encode(xrefLines.join('')));

	const totalLen = parts.reduce((acc, p) => acc + p.length, 0);
	const out = new Uint8Array(totalLen);
	let pos = 0;
	for (const part of parts) {
		out.set(part, pos);
		pos += part.length;
	}
	return out;
}

function drawHeader(cmds: string[], title: string, subtitle: string) {
	// Deep burgundy header band (#4d0815 -> RGB 0.30, 0.03, 0.08)
	cmds.push('0.30 0.03 0.08 rg 0 762 595 80 re f');
	// Champagne gold bottom border (#e6c373 -> RGB 0.90, 0.76, 0.45)
	cmds.push('0.90 0.76 0.45 rg 0 759 595 3 re f');
	// Brand title
	cmds.push('BT /F2 16 Tf 0.98 0.96 0.93 rg 42 806 Td (' + pdfEscape(title) + ') Tj ET');
	cmds.push('BT /F1 9 Tf 0.90 0.76 0.45 rg 42 786 Td (' + pdfEscape(subtitle) + ') Tj ET');
	const dateText = `Generated ${new Date().toLocaleDateString()}`;
	cmds.push('BT /F1 9 Tf 0.98 0.96 0.93 rg 430 806 Td (' + pdfEscape(dateText) + ') Tj ET');
}

export async function generateReviewsPdfBytes(
	reviews: VisitorReview[],
	options?: { includePhotos?: boolean; title?: string; onProgress?: (done: number, total: number) => void }
): Promise<Uint8Array> {
	const includePhotos = options?.includePhotos ?? true;
	const title = options?.title ?? 'Pannipitiya Team - Christmas Review Report';
	const pages: { commands: string; images: EmbeddedImage[] }[] = [];

	let cmds: string[] = [];
	let imgs: EmbeddedImage[] = [];
	let y = 724;
	let imgSeq = 0;

	const startNewPage = () => {
		if (cmds.length > 0) {
			pages.push({ commands: cmds.join('\n'), images: imgs });
		}
		cmds = [];
		imgs = [];
		drawHeader(cmds, title, `Confidential Admin Report (${reviews.length} review${reviews.length === 1 ? '' : 's'})`);
		y = 724;
	};

	startNewPage();

	for (let idx = 0; idx < reviews.length; idx++) {
		const r = reviews[idx];
		const msgLines = wrapLines(r.review_message || 'No message provided.', 82);
		const sugLines = r.suggestions ? wrapLines(`Suggestions: ${r.suggestions}`, 82) : [];
		const neededHeight = 76 + msgLines.length * 14 + sugLines.length * 13 + (includePhotos && r.photo_url ? 150 : 0);

		if (y - neededHeight < 65 && y < 700) {
			startNewPage();
		}

		// Review Card Container Tint
		cmds.push('0.98 0.97 0.95 rg 38 ' + (y - 22) + ' 519 26 re f');
		cmds.push('0.90 0.76 0.45 RG 0.8 w 38 ' + (y - 22) + ' 519 26 re S');

		// Visitor Name & Review ID
		const nameLabel = r.visitor_name ? r.visitor_name : 'Anonymous Visitor';
		cmds.push(`BT /F2 11 Tf 0.30 0.03 0.08 rg 48 ${y - 13} Td (${pdfEscape(nameLabel)}) Tj ET`);
		cmds.push(`BT /F1 8 Tf 0.45 0.40 0.40 rg 365 ${y - 13} Td (ID: ${pdfEscape(r.id)}) Tj ET`);
		y -= 38;

		// Ratings & Timestamp
		const created = new Date(r.created_at).toLocaleString();
		const ratingLine = `Overall: ${r.overall_rating}/5   |   Staff: ${r.staff_rating}/5   |   Service: ${r.service_rating}/5   |   ${created}`;
		cmds.push(`BT /F2 9 Tf 0.55 0.38 0.12 rg 42 ${y} Td (${pdfEscape(ratingLine)}) Tj ET`);
		y -= 18;

		// Complete Review Message
		for (const line of msgLines) {
			if (y < 60) {
				startNewPage();
			}
			cmds.push(`BT /F1 10 Tf 0.15 0.08 0.09 rg 42 ${y} Td (${pdfEscape(line)}) Tj ET`);
			y -= 14;
		}

		if (sugLines.length > 0) {
			y -= 4;
			for (const line of sugLines) {
				if (y < 60) {
					startNewPage();
				}
				cmds.push(`BT /F1 9 Tf 0.40 0.32 0.34 rg 42 ${y} Td (${pdfEscape(line)}) Tj ET`);
				y -= 13;
			}
		}

		if (includePhotos && r.photo_url) {
			const jpeg = await imageUrlToJpegBytes(r.photo_url);
			if (jpeg) {
				const maxImgW = 190;
				const maxImgH = 125;
				const scale = Math.min(maxImgW / jpeg.width, maxImgH / jpeg.height, 1);
				const dw = Math.round(jpeg.width * scale);
				const dh = Math.round(jpeg.height * scale);

				if (y - dh - 14 < 55) {
					startNewPage();
				}

				const imgName = `Im${++imgSeq}`;
				imgs.push({ name: imgName, bytes: jpeg.bytes, width: jpeg.width, height: jpeg.height });
				const imgY = y - dh - 6;
				cmds.push(`q ${dw} 0 0 ${dh} 42 ${imgY} cm /${imgName} Do Q`);
				y = imgY - 12;
			}
		}

		// Divider
		y -= 10;
		cmds.push(`0.86 0.80 0.74 RG 0.6 w 42 ${y} m 553 ${y} l S`);
		y -= 20;

		options?.onProgress?.(idx + 1, reviews.length);
	}

	if (cmds.length > 0) {
		pages.push({ commands: cmds.join('\n'), images: imgs });
	}

	return buildPdfBytes(pages);
}
