<script lang="ts">
	import { langStore, translations } from '$lib/i18n/translations.svelte';
	import { playClickSound, playGiftOpenSound, playSuccessFanfare } from '$lib/utils/sound';

	const t = $derived(translations[langStore.current]);

	let visitorName = $state('');
	let validationError = $state('');
	let generatedName = $state('');
	let cardRevealed = $state(false);
	let isExporting = $state(false);
	let downloadConfirmed = $state(false);

	function handleCreateCard(e: SubmitEvent) {
		e.preventDefault();
		const cleaned = visitorName.trim().replace(/\s+/g, ' ');
		if (!cleaned) {
			validationError = t.card.nameRequiredError;
			return;
		}
		validationError = '';
		generatedName = cleaned;
		downloadConfirmed = false;
		cardRevealed = true;
		playGiftOpenSound();
	}

	function resetToWelcome() {
		playClickSound();
		cardRevealed = false;
		visitorName = '';
		generatedName = '';
		validationError = '';
		downloadConfirmed = false;
	}

	function drawRoundedRect(
		ctx: CanvasRenderingContext2D,
		x: number,
		y: number,
		w: number,
		h: number,
		r: number
	) {
		ctx.beginPath();
		ctx.moveTo(x + r, y);
		ctx.lineTo(x + w - r, y);
		ctx.quadraticCurveTo(x + w, y, x + w, y + r);
		ctx.lineTo(x + w, y + h - r);
		ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
		ctx.lineTo(x + r, y + h);
		ctx.quadraticCurveTo(x, y + h, x, y + h - r);
		ctx.lineTo(x, y + r);
		ctx.quadraticCurveTo(x, y, x + r, y);
		ctx.closePath();
	}

	function wrapCanvasText(
		ctx: CanvasRenderingContext2D,
		text: string,
		x: number,
		startY: number,
		maxWidth: number,
		lineHeight: number
	): number {
		const words = text.trim().split(/\s+/);
		let line = '';
		let y = startY;

		for (const word of words) {
			const test = line ? `${line} ${word}` : word;
			if (ctx.measureText(test).width > maxWidth && line) {
				ctx.fillText(line, x, y);
				line = word;
				y += lineHeight;
			} else {
				line = test;
			}
		}
		if (line) {
			ctx.fillText(line, x, y);
			y += lineHeight;
		}
		return y;
	}

	async function renderLuxuryCardCanvas(name: string): Promise<HTMLCanvasElement> {
		if (document.fonts?.ready) {
			await document.fonts.ready;
		}

		const W = 1200;
		const H = 1500;
		const canvas = document.createElement('canvas');
		canvas.width = W;
		canvas.height = H;
		const ctx = canvas.getContext('2d')!;

		// 1. Deep Luxury Burgundy Gradient Background
		const bg = ctx.createRadialGradient(W / 2, 340, 40, W / 2, 520, 1050);
		bg.addColorStop(0, '#620d1f');
		bg.addColorStop(0.55, '#2b050d');
		bg.addColorStop(1, '#120205');
		ctx.fillStyle = bg;
		ctx.fillRect(0, 0, W, H);

		// 2. Subtle Atmospheric Snow Dust
		ctx.fillStyle = 'rgba(251, 246, 238, 0.32)';
		for (let i = 0; i < 36; i++) {
			const sx = ((i * 211 + 59) % (W - 120)) + 60;
			const sy = ((i * 277 + 73) % (H - 120)) + 60;
			const sr = 1.4 + (i % 3) * 0.8;
			ctx.beginPath();
			ctx.arc(sx, sy, sr, 0, Math.PI * 2);
			ctx.fill();
		}

		// 3. Single Crisp Champagne-Gold Hairline Border
		ctx.strokeStyle = 'rgba(230, 195, 115, 0.52)';
		ctx.lineWidth = 2.5;
		drawRoundedRect(ctx, 56, 56, W - 112, H - 112, 28);
		ctx.stroke();

		// 4. Botanical Pine Bough & Sculpted Satin Ornament
		ctx.save();
		// Pine branch arc
		ctx.strokeStyle = '#14532d';
		ctx.lineWidth = 5;
		ctx.lineCap = 'round';
		ctx.beginPath();
		ctx.moveTo(W / 2 - 190, 200);
		ctx.quadraticCurveTo(W / 2, 162, W / 2 + 190, 188);
		ctx.stroke();

		// Pine needles
		ctx.strokeStyle = '#166534';
		ctx.lineWidth = 3;
		for (let x = -150; x <= 150; x += 42) {
			const bx = W / 2 + x;
			const by = 180 + (x * x) / 3600;
			ctx.beginPath();
			ctx.moveTo(bx, by);
			ctx.lineTo(bx - 16, by - 26);
			ctx.moveTo(bx, by);
			ctx.lineTo(bx - 10, by + 26);
			ctx.stroke();
		}

		// Suspension cord
		ctx.strokeStyle = '#e6c373';
		ctx.lineWidth = 2.5;
		ctx.beginPath();
		ctx.moveTo(W / 2, 180);
		ctx.lineTo(W / 2, 265);
		ctx.stroke();

		// Gold cap
		ctx.fillStyle = '#e6c373';
		ctx.fillRect(W / 2 - 18, 265, 36, 16);

		// Sculpted Ornament Sphere
		const orbGrad = ctx.createRadialGradient(W / 2 - 26, 345, 10, W / 2, 370, 96);
		orbGrad.addColorStop(0, '#b91c1c');
		orbGrad.addColorStop(0.55, '#6b0f22');
		orbGrad.addColorStop(1, '#240309');
		ctx.fillStyle = orbGrad;
		ctx.beginPath();
		ctx.arc(W / 2, 370, 90, 0, Math.PI * 2);
		ctx.fill();
		ctx.strokeStyle = 'rgba(230, 195, 115, 0.55)';
		ctx.lineWidth = 2.5;
		ctx.stroke();

		// Filigree band across ornament
		ctx.strokeStyle = 'rgba(230, 195, 115, 0.55)';
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.moveTo(W / 2 - 86, 370);
		ctx.quadraticCurveTo(W / 2, 396, W / 2 + 86, 370);
		ctx.stroke();
		ctx.restore();

		// 5. Upright Editorial Typography & Personalized Greeting
		const cur = translations[langStore.current];
		const isSi = langStore.current === 'si';
		const dispFont = isSi ? "'Abhaya Libre', 'Noto Sans Sinhala', serif" : "'Playfair Display', Georgia, serif";
		const bodyFont = isSi ? "'Noto Sans Sinhala', sans-serif" : "'Cormorant Garamond', Georgia, serif";
		const sansFont = isSi ? "'Noto Sans Sinhala', sans-serif" : "'Plus Jakarta Sans', sans-serif";

		ctx.textAlign = 'center';

		ctx.fillStyle = '#e6c373';
		ctx.font = `600 22px ${sansFont}`;
		ctx.fillText(isSi ? cur.card.cardEyebrow : 'SEASON’S GREETINGS', W / 2, 545);

		const greetingHeadline = `${cur.card.cardHeadlinePrefix} ${name}!`;
		let headlineSize = isSi ? 54 : 60;
		ctx.font = `600 ${headlineSize}px ${dispFont}`;
		while (ctx.measureText(greetingHeadline).width > W - 260 && headlineSize > 34) {
			headlineSize -= 4;
			ctx.font = `600 ${headlineSize}px ${dispFont}`;
		}
		ctx.fillStyle = '#fbf6ee';
		let nextY = wrapCanvasText(ctx, greetingHeadline, W / 2, 628, W - 280, headlineSize * 1.28);

		// Champagne Rule
		const divY = nextY + 20;
		ctx.strokeStyle = 'rgba(230, 195, 115, 0.45)';
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.moveTo(W / 2 - 90, divY);
		ctx.lineTo(W / 2 + 90, divY);
		ctx.stroke();

		// Warm Upright Message
		ctx.fillStyle = 'rgba(251, 246, 238, 0.9)';
		ctx.font = `500 ${isSi ? 30 : 36}px ${bodyFont}`;
		nextY = wrapCanvasText(ctx, cur.card.cardBody1, W / 2, divY + 76, W - 300, isSi ? 50 : 54);

		ctx.fillStyle = 'rgba(251, 246, 238, 0.8)';
		nextY = wrapCanvasText(ctx, cur.card.cardBody2, W / 2, nextY + 26, W - 320, isSi ? 48 : 52);

		// Pannipitiya Team Signature
		ctx.fillStyle = '#e6c373';
		ctx.font = `600 ${isSi ? 28 : 32}px ${bodyFont}`;
		ctx.fillText(cur.card.cardSignOff, W / 2, Math.max(nextY + 88, 1215));

		ctx.fillStyle = '#fbf6ee';
		ctx.font = `600 22px ${sansFont}`;
		ctx.fillText(isSi ? cur.brand : 'Pannipitiya TEAM', W / 2, Math.max(nextY + 132, 1262));

		return canvas;
	}

	async function downloadCard() {
		if (!generatedName) return;
		isExporting = true;
		downloadConfirmed = false;
		playClickSound();
		try {
			const canvas = await renderLuxuryCardCanvas(generatedName);
			const url = canvas.toDataURL('image/png');
			const a = document.createElement('a');
			const safeSlug =
				generatedName
					.toLowerCase()
					.replace(/[^a-z0-9]+/g, '-')
					.replace(/^-|-$/g, '') || 'friend';
			a.href = url;
			a.download = `christmas-card-${safeSlug}.png`;
			a.click();
			downloadConfirmed = true;
			playSuccessFanfare();
		} finally {
			isExporting = false;
		}
	}
</script>

<section id="card-studio" class="mx-auto w-full max-w-5xl">
	{#if !cardRevealed}
		<!-- Step 1: Welcome Screen -->
		<div class="surface-glass animate-fade-up mx-auto max-w-2xl rounded-2xl px-5 py-9 text-center sm:px-10 sm:py-12">
			<p class="text-[10px] font-semibold tracking-[0.34em] text-[#e6c373] uppercase sm:text-[11px]">
				{t.card.eyebrow}
			</p>

			<h2 class="font-display mt-2.5 text-3xl font-semibold tracking-tight text-[#fbf6ee] sm:text-4xl lg:text-5xl">
				{t.card.heading}
			</h2>

			<p class="font-editorial mx-auto mt-3 max-w-lg text-lg leading-relaxed text-[#fbf6ee]/80 sm:text-xl">
				{t.card.subtitle}
			</p>

			<form onsubmit={handleCreateCard} class="mx-auto mt-6 max-w-md space-y-3.5 sm:mt-7">
				<div>
					<label for="card-visitor-name" class="sr-only">{t.card.placeholder}</label>
					<input
						id="card-visitor-name"
						type="text"
						bind:value={visitorName}
						maxlength={60}
						placeholder={t.card.placeholder}
						class="w-full rounded-full border border-[#e6c373]/30 bg-black/35 px-6 py-3.5 text-center text-sm text-[#fbf6ee] placeholder-[#fbf6ee]/45 transition focus:border-[#e6c373] focus:outline-none focus:ring-2 focus:ring-[#e6c373]/35"
					/>
					{#if validationError}
						<p class="mt-2.5 text-xs text-rose-300" role="alert">{validationError}</p>
					{/if}
				</div>

				<button type="submit" class="btn btn-lg btn-primary w-full">
					{t.card.createCta}
				</button>
			</form>
		</div>
	{:else}
		<!-- Step 2: Revealed Personalized Christmas Card -->
		<div class="animate-fade-up flex flex-col items-center text-center">
			<p class="text-[10px] font-semibold tracking-[0.34em] text-[#e6c373] uppercase">
				{t.card.revealedEyebrow}
			</p>
			<h2 class="font-display mt-2 text-2xl font-semibold text-[#fbf6ee] sm:text-3xl">
				{t.card.revealedHeading}
			</h2>

			<!-- Single-Frame Luxury Greeting Card Presentation -->
			<div
				class="relative mt-6 flex aspect-[4/5] w-full max-w-[420px] flex-col items-center justify-between overflow-hidden rounded-2xl border border-[#e6c373]/40 bg-[radial-gradient(circle_at_50%_22%,rgba(98,13,31,0.88)_0%,rgba(43,5,13,0.96)_58%,rgba(18,2,5,1)_100%)] px-6 py-7 text-center shadow-[0_36px_80px_-14px_rgba(0,0,0,0.82)] sm:mt-8 sm:px-9 sm:py-10"
			>
				<div
					class="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#f5deb3]/45 to-transparent"
					aria-hidden="true"
				></div>

				<!-- Botanical Pine Bough & Sculpted Ornament Artwork -->
				<svg viewBox="0 0 180 140" class="h-24 w-32 shrink-0 sm:h-28 sm:w-36" fill="none" aria-hidden="true">
					<defs>
						<radialGradient id="cardOrb" cx="35%" cy="30%" r="70%">
							<stop offset="0%" stop-color="#b91c1c" />
							<stop offset="55%" stop-color="#6b0f22" />
							<stop offset="100%" stop-color="#240309" />
						</radialGradient>
					</defs>
					<path d="M22 26 Q90 12 158 22" stroke="#14532d" stroke-width="2.2" stroke-linecap="round" />
					<path d="M40 22 L28 10 M40 22 L34 34 M65 18 L55 6 M65 18 L59 30 M90 16 L84 4 M90 16 L86 28 M115 17 L109 6 M115 17 L111 29 M140 20 L135 9 M140 20 L136 32" stroke="#166534" stroke-width="1.5" stroke-linecap="round" />
					<line x1="90" y1="17" x2="90" y2="48" stroke="#e6c373" stroke-width="1.2" />
					<rect x="83" y="48" width="14" height="7" rx="1.5" fill="#e6c373" />
					<circle cx="90" cy="88" r="34" fill="url(#cardOrb)" stroke="#e6c373" stroke-opacity="0.5" stroke-width="1" />
					<ellipse cx="78" cy="74" rx="8" ry="12" transform="rotate(-24 78 74)" fill="#fbf6ee" fill-opacity="0.14" />
					<path d="M58 88 Q90 98 122 88" stroke="#e6c373" stroke-opacity="0.48" stroke-width="0.9" />
				</svg>

				<!-- Greeting Copy (Upright Editorial Typography) -->
				<div class="my-auto space-y-3">
					<p class="text-[9px] font-semibold tracking-[0.32em] text-[#e6c373] uppercase sm:text-[10px]">
						{t.card.cardEyebrow}
					</p>

					<h3 class="font-display [overflow-wrap:anywhere] text-2xl leading-snug font-semibold text-[#fbf6ee] sm:text-3xl">
						{t.card.cardHeadlinePrefix} {generatedName}!
					</h3>

					<div class="mx-auto h-px w-14 bg-[#e6c373]/40" aria-hidden="true"></div>

					<p class="font-editorial text-base leading-relaxed text-[#fbf6ee]/90 sm:text-lg">
						{t.card.cardBody1}
					</p>
					<p class="font-editorial text-sm leading-relaxed text-[#fbf6ee]/75 sm:text-base">
						{t.card.cardBody2}
					</p>
				</div>

				<!-- Signature -->
				<div class="pt-3">
					<p class="font-editorial text-base font-medium text-[#e6c373]">
						{t.card.cardSignOff}
					</p>
					<p class="mt-0.5 text-[11px] font-semibold tracking-[0.24em] text-[#fbf6ee] uppercase">
						{t.brand}
					</p>
				</div>
			</div>

			<!-- Post-Generation Actions -->
			<div class="mt-6 flex w-full max-w-[420px] flex-col gap-3 sm:mt-8 sm:flex-row">
				<button
					type="button"
					disabled={isExporting}
					onclick={downloadCard}
					class="btn btn-md btn-primary w-full sm:flex-1"
				>
					<svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
						<path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
					</svg>
					<span>{isExporting ? t.card.downloadingBtn : t.card.downloadBtn}</span>
				</button>

				<button
					type="button"
					onclick={resetToWelcome}
					class="btn btn-md btn-secondary w-full sm:flex-1"
				>
					{t.card.anotherBtn}
				</button>
			</div>

			{#if downloadConfirmed}
				<p class="mt-4 text-xs font-medium text-[#e6c373]">
					{t.card.downloadConfirmed}
				</p>
			{/if}
		</div>
	{/if}
</section>
