import type { VisitorReview } from '$lib/types';
import { generateReviewsPdfBytes } from './pdf';
import { createZipBlob, type ZipEntry } from './zip';

export function sanitizeFilePart(input: string): string {
	const cleaned = input.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64);
	return cleaned || 'item';
}

export function escapeCsvCell(value: unknown): string {
	let str = String(value ?? '');
	if (/^[=+\-@]/.test(str)) {
		str = `'${str}`;
	}
	return `"${str.replace(/"/g, '""')}"`;
}

export function buildCsvString(reviews: VisitorReview[]): string {
	const headers = [
		'Review ID',
		'Visitor Name',
		'Overall Rating',
		'Staff Rating',
		'Service Rating',
		'Status',
		'Review Message',
		'Suggestions',
		'Has Photo',
		'Created At'
	];
	return [
		headers.map(escapeCsvCell).join(','),
		...reviews.map((r) =>
			[
				r.id,
				r.visitor_name,
				r.overall_rating,
				r.staff_rating,
				r.service_rating,
				r.status ?? 'approved',
				r.review_message,
				r.suggestions,
				r.photo_url ? 'Yes' : 'No',
				r.created_at
			]
				.map(escapeCsvCell)
				.join(',')
		)
	].join('\r\n');
}

export function buildJsonString(reviews: VisitorReview[]): string {
	return JSON.stringify(
		{
			exported_at: new Date().toISOString(),
			total_records: reviews.length,
			reviews: reviews.map((r) => ({
				id: r.id,
				visitor_name: r.visitor_name,
				overall_rating: r.overall_rating,
				staff_rating: r.staff_rating,
				service_rating: r.service_rating,
				status: r.status ?? 'approved',
				review_message: r.review_message,
				suggestions: r.suggestions,
				has_photo: Boolean(r.photo_url),
				created_at: r.created_at
			}))
		},
		null,
		2
	);
}

export function triggerBlobDownload(blob: Blob, filename: string) {
	const url = URL.createObjectURL(blob);
	const a = document.createElement('a');
	a.href = url;
	a.download = filename;
	a.click();
	setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function downloadReviewsCsv(reviews: VisitorReview[], filename = 'christmas-reviews.csv') {
	const csv = buildCsvString(reviews);
	triggerBlobDownload(new Blob([csv], { type: 'text/csv;charset=utf-8' }), filename);
}

export function downloadReviewsJson(reviews: VisitorReview[], filename = 'christmas-reviews.json') {
	const jsonStr = buildJsonString(reviews);
	triggerBlobDownload(new Blob([jsonStr], { type: 'application/json;charset=utf-8' }), filename);
}

export async function downloadReviewsPdf(
	reviews: VisitorReview[],
	filename = 'christmas-reviews-report.pdf',
	onProgress?: (done: number, total: number) => void
) {
	const pdfBytes = await generateReviewsPdfBytes(reviews, { includePhotos: true, onProgress });
	triggerBlobDownload(new Blob([pdfBytes as BlobPart], { type: 'application/pdf' }), filename);
}

export async function fetchPhotoBytesForReview(
	review: VisitorReview
): Promise<{ bytes: Uint8Array; ext: string } | null> {
	if (!review.photo_url) return null;
	try {
		const res = await fetch(`/admin/api/photo/${encodeURIComponent(review.id)}`);
		if (!res.ok) return null;
		const contentType = res.headers.get('content-type') ?? 'image/jpeg';
		const ext = contentType.includes('png')
			? 'png'
			: contentType.includes('webp')
				? 'webp'
				: 'jpg';
		const bytes = new Uint8Array(await res.arrayBuffer());
		return { bytes, ext };
	} catch {
		return null;
	}
}

export async function downloadIndividualPhoto(review: VisitorReview): Promise<boolean> {
	const data = await fetchPhotoBytesForReview(review);
	if (!data) return false;
	const safeId = sanitizeFilePart(review.id);
	triggerBlobDownload(
		new Blob([data.bytes as BlobPart], { type: `image/${data.ext === 'jpg' ? 'jpeg' : data.ext}` }),
		`review-${safeId}-photo.${data.ext}`
	);
	return true;
}

export async function exportReviewsZip(
	reviews: VisitorReview[],
	onProgress?: (processed: number, total: number, stage: string) => void
): Promise<{ photoCount: number; failedPhotos: number }> {
	const encoder = new TextEncoder();
	const entries: ZipEntry[] = [];
	const totalSteps = reviews.length + 2;
	let completed = 0;

	onProgress?.(completed, totalSteps, 'Generating CSV & JSON records...');
	entries.push({
		path: 'Christmas-Review-Export/reviews/all-reviews.csv',
		data: encoder.encode(buildCsvString(reviews))
	});
	entries.push({
		path: 'Christmas-Review-Export/reviews/all-reviews.json',
		data: encoder.encode(buildJsonString(reviews))
	});
	completed += 1;
	onProgress?.(completed, totalSteps, 'Building combined PDF report...');

	const pdfBytes = await generateReviewsPdfBytes(reviews, {
		includePhotos: true,
		title: 'Pannipitiya Team - Christmas Review Export'
	});
	entries.push({
		path: 'Christmas-Review-Export/reviews/reviews-report.pdf',
		data: pdfBytes
	});
	completed += 1;

	let photoCount = 0;
	let failedPhotos = 0;

	for (const r of reviews) {
		const safeId = sanitizeFilePart(r.id);
		onProgress?.(completed, totalSteps, `Packaging review ${safeId}...`);
		if (r.photo_url) {
			const photo = await fetchPhotoBytesForReview(r);
			if (photo) {
				entries.push({
					path: `Christmas-Review-Export/photos/${safeId}/photo.${photo.ext}`,
					data: photo.bytes
				});
				photoCount += 1;
			} else {
				failedPhotos += 1;
			}
		}
		completed += 1;
		onProgress?.(completed, totalSteps, `Processed ${completed - 2} of ${reviews.length} reviews`);
	}

	const summaryText = [
		'Pannipitiya Team — Christmas Review Export Summary',
		`Exported At: ${new Date().toISOString()}`,
		`Total Reviews Exported: ${reviews.length}`,
		`Total Photos Included: ${photoCount}`,
		`Missing / Failed Photos: ${failedPhotos}`,
		'',
		'Archive Structure:',
		'  reviews/all-reviews.csv',
		'  reviews/all-reviews.json',
		'  reviews/reviews-report.pdf',
		'  photos/<REVIEW-ID>/photo.<ext>'
	].join('\n');

	entries.push({
		path: 'Christmas-Review-Export/export-summary.txt',
		data: encoder.encode(summaryText)
	});

	const zipBlob = createZipBlob(entries);
	const dateSlug = new Date().toISOString().slice(0, 10);
	triggerBlobDownload(zipBlob, `Christmas-Review-Export-${dateSlug}.zip`);

	return { photoCount, failedPhotos };
}

export async function exportAllPhotosZip(
	reviewsWithPhotos: VisitorReview[],
	onProgress?: (processed: number, total: number) => void
): Promise<{ count: number; failed: number }> {
	const entries: ZipEntry[] = [];
	let count = 0;
	let failed = 0;

	for (let i = 0; i < reviewsWithPhotos.length; i++) {
		const r = reviewsWithPhotos[i];
		const safeId = sanitizeFilePart(r.id);
		const photo = await fetchPhotoBytesForReview(r);
		if (photo) {
			entries.push({
				path: `Christmas-Photos-Export/${safeId}/photo.${photo.ext}`,
				data: photo.bytes
			});
			count += 1;
		} else {
			failed += 1;
		}
		onProgress?.(i + 1, reviewsWithPhotos.length);
	}

	const zipBlob = createZipBlob(entries);
	const dateSlug = new Date().toISOString().slice(0, 10);
	triggerBlobDownload(zipBlob, `Christmas-Photos-Export-${dateSlug}.zip`);
	return { count, failed };
}
