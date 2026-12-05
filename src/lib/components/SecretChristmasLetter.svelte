<script lang="ts">
	import { onDestroy, tick } from 'svelte';
	import { langStore, translations } from '$lib/i18n/translations.svelte';
	import { playClickSound, playGiftOpenSound } from '$lib/utils/sound';

	const t = $derived(translations[langStore.current]);

	type EnvelopeStage = 'sealed' | 'focusing' | 'cracking' | 'flap-open' | 'emerging' | 'presented';

	let stage = $state<EnvelopeStage>('sealed');
	let timers: ReturnType<typeof setTimeout>[] = [];
	let envelopeBtnRef = $state<HTMLButtonElement | null>(null);
	let closeBtnRef = $state<HTMLButtonElement | null>(null);

	function clearTimers() {
		for (const t of timers) clearTimeout(t);
		timers = [];
	}

	function lockBodyScroll(lock: boolean) {
		if (typeof document === 'undefined') return;
		document.body.style.overflow = lock ? 'hidden' : '';
	}

	async function openEnvelope() {
		if (stage !== 'sealed') return;
		clearTimers();
		playGiftOpenSound();
		lockBodyScroll(true);

		const reduced =
			typeof window !== 'undefined' &&
			window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		if (reduced) {
			stage = 'presented';
			await tick();
			closeBtnRef?.focus();
			return;
		}

		// Stage 1: Atmospheric focus & subtle zoom
		stage = 'focusing';

		// Stage 2: Champagne-gold wax seal cracks & separates
		timers.push(
			setTimeout(() => {
				stage = 'cracking';
			}, 260)
		);

		// Stage 3: Upper envelope flap rotates open in 3D revealing ivory lining
		timers.push(
			setTimeout(() => {
				stage = 'flap-open';
			}, 680)
		);

		// Stage 4: Ivory letter emerges upward from inside the envelope pocket
		timers.push(
			setTimeout(() => {
				stage = 'emerging';
			}, 1150)
		);

		// Stage 5: Letter expands into full readable presentation with envelope still visible
		timers.push(
			setTimeout(async () => {
				stage = 'presented';
				await tick();
				closeBtnRef?.focus();
			}, 1620)
		);
	}

	async function closeEnvelope() {
		clearTimers();
		playClickSound();
		stage = 'sealed';
		lockBodyScroll(false);
		await tick();
		envelopeBtnRef?.focus();
	}

	function handleWindowKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && stage !== 'sealed') {
			closeEnvelope();
		}
	}

	onDestroy(() => {
		clearTimers();
		lockBodyScroll(false);
	});

	const isOpenStage = $derived(stage !== 'sealed');
	const flapOpened = $derived(stage === 'flap-open' || stage === 'emerging' || stage === 'presented');
	const sealCracked = $derived(stage !== 'sealed' && stage !== 'focusing');
	const letterEmerging = $derived(stage === 'emerging' || stage === 'presented');
	const letterPresented = $derived(stage === 'presented');
</script>

<svelte:window onkeydown={handleWindowKeydown} />

<section id="secret-letter" class="mx-auto w-full max-w-4xl">
	<div class="mx-auto max-w-xl text-center">
		<p class="text-[10px] font-semibold tracking-[0.34em] text-[#e6c373] uppercase">
			{t.letter.eyebrow}
		</p>
		<h2 class="font-display mt-2 text-3xl font-semibold tracking-tight text-[#fbf6ee] sm:text-4xl">
			{t.letter.heading}
		</h2>
		<p class="font-editorial mt-2 text-lg text-[#fbf6ee]/75 sm:text-xl">
			{t.letter.subtitle}
		</p>
	</div>

	<!-- Sealed Physical Christmas Envelope -->
	<div class="mt-6 flex flex-col items-center sm:mt-8">
		<button
			bind:this={envelopeBtnRef}
			type="button"
			onclick={openEnvelope}
			class="group relative w-full max-w-[500px] cursor-pointer rounded-xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c373] focus-visible:ring-offset-4 focus-visible:ring-offset-[#120205]"
			aria-label="Open Your Christmas Letter"
		>
			<div
				class="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#e6c373]/40 bg-gradient-to-br from-[#5d091b] via-[#38040f] to-[#1b0207] shadow-[0_34px_75px_-16px_rgba(0,0,0,0.85)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5"
			>
				<!-- Subtle Cardstock Texture Sheen -->
				<div
					class="pointer-events-none absolute inset-0 opacity-20"
					style="background-image: radial-gradient(rgba(251, 246, 238, 0.14) 0.5px, transparent 0.5px); background-size: 12px 12px;"
					aria-hidden="true"
				></div>

				<!-- Gold Foil Perimeter Hairline -->
				<div class="pointer-events-none absolute inset-2.5 rounded-lg border border-[#e6c373]/25 sm:inset-3"></div>

				<!-- Envelope Side & Bottom Fold Geometry -->
				<svg viewBox="0 0 400 250" class="absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden="true">
					<polygon points="0,0 166,126 0,250" fill="#4b0715" fill-opacity="0.72" />
					<polygon points="400,0 234,126 400,250" fill="#460613" fill-opacity="0.72" />
					<polygon points="0,250 200,118 400,250" fill="#2c030b" stroke="#e6c373" stroke-opacity="0.22" stroke-width="0.9" />
				</svg>

				<!-- Top Flap -->
				<svg viewBox="0 0 400 144" class="absolute inset-x-0 top-0 w-full drop-shadow-[0_12px_20px_rgba(0,0,0,0.55)]" preserveAspectRatio="none" aria-hidden="true">
					<polygon
						points="0,0 400,0 200,134"
						fill="#690c20"
						stroke="#e6c373"
						stroke-opacity="0.42"
						stroke-width="1"
					/>
				</svg>

				<!-- Envelope Label -->
				<div class="pointer-events-none absolute inset-x-0 top-5 text-center sm:top-6">
					<p class="text-[9px] font-semibold tracking-[0.28em] text-[#e6c373]/90 uppercase sm:text-[10px]">
						{t.letter.envelopeLabel}
					</p>
				</div>

				<!-- Champagne-Gold Wax Seal -->
				<div class="absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2">
					<div class="relative flex h-14 w-14 items-center justify-center transition-transform duration-500 group-hover:scale-105 sm:h-16 sm:w-16">
						<svg viewBox="0 0 80 80" class="h-full w-full drop-shadow-[0_10px_18px_rgba(0,0,0,0.72)]" aria-hidden="true">
							<defs>
								<radialGradient id="champSeal" cx="34%" cy="28%" r="72%">
									<stop offset="0%" stop-color="#f7e6bf" />
									<stop offset="52%" stop-color="#d7af5b" />
									<stop offset="100%" stop-color="#8b6520" />
								</radialGradient>
							</defs>
							<path
								d="M40 5 C49 4, 58 8, 64 14 C71 21, 75 30, 74 40 C76 50, 71 60, 63 66 C56 73, 47 76, 38 74 C29 76, 20 71, 14 64 C7 57, 4 48, 6 39 C4 30, 8 20, 15 14 C22 7, 31 5, 40 5 Z"
								fill="url(#champSeal)"
								stroke="#fff8eb"
								stroke-opacity="0.5"
								stroke-width="1"
							/>
							<circle cx="40" cy="40" r="22" fill="none" stroke="#5d091d" stroke-opacity="0.45" stroke-width="1.1" />
						</svg>
						<span class="font-display absolute text-[11px] font-bold tracking-[0.16em] text-[#3a0510] sm:text-xs">
							PT
						</span>
					</div>
				</div>

				<!-- Subtle Invitation -->
				<div class="pointer-events-none absolute inset-x-0 bottom-3.5 text-center sm:bottom-4">
					<span class="text-[9px] font-semibold tracking-[0.24em] text-[#fbf6ee]/80 uppercase sm:text-[10px]">
						{t.letter.envelopePrompt}
					</span>
				</div>
			</div>
		</button>
	</div>
</section>

<!-- 5-Stage Realistic Envelope Opening & Letter Presentation -->
{#if isOpenStage}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-[#070102]/90 p-3 backdrop-blur-xl transition-opacity duration-500 sm:p-6"
		role="dialog"
		aria-modal="true"
		aria-label="Secret Christmas Letter from Pannipitiya Team"
	>
		<div class="relative flex max-h-[92dvh] w-full max-w-2xl flex-col items-center overflow-y-auto px-1 py-4 sm:px-4 sm:py-6">
			<!-- Stage 1-4: Physical 3D Envelope & Emerging Letter Composition -->
			<div
				class="relative w-full transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] {letterPresented
					? 'max-w-[600px]'
					: 'max-w-[460px] scale-[1.02]'}"
			>
				<!-- Ivory Letter Sheet emerging from inside the envelope -->
				<div
					class="relative z-20 mx-auto w-[92%] overflow-hidden rounded-xl border border-[#caa04f]/55 bg-gradient-to-b from-[#fcf9f2] via-[#f7f0e2] to-[#efe3cf] text-[#26040b] shadow-[0_30px_70px_-14px_rgba(0,0,0,0.85)] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] {letterPresented
						? 'translate-y-0 opacity-100'
						: letterEmerging
							? '-translate-y-8 opacity-100'
							: 'pointer-events-none translate-y-24 opacity-0 max-h-40'}"
				>
					<div class="pointer-events-none absolute inset-3 rounded-lg border border-[#7f1d1d]/18 sm:inset-4"></div>

					<div class="relative z-10 px-5 py-7 text-left sm:px-11 sm:py-11">
						<div class="flex items-center justify-between gap-2 border-b border-[#caa04f]/35 pb-3.5">
							<span class="text-[9px] font-semibold tracking-[0.26em] text-[#7f1d1d] uppercase sm:text-[10px]">
								{t.letter.yearBadge}
							</span>
							<span class="text-[9px] font-semibold tracking-[0.22em] text-[#9a7128] uppercase sm:text-[10px]">
								{t.brand}
							</span>
						</div>

						<div class="mt-5 space-y-4 sm:space-y-4.5">
							<p class="font-display text-xl font-semibold text-[#5d091d] sm:text-2xl">
								{t.letter.salutation}
							</p>

							<p class="font-editorial text-base leading-[1.7] text-[#26040b]/90 sm:text-[1.18rem]">
								{t.letter.p1}
							</p>

							<p class="font-editorial text-base leading-[1.7] text-[#26040b]/90 sm:text-[1.18rem]">
								{t.letter.p2}
							</p>

							<p class="font-editorial text-base leading-[1.7] text-[#26040b]/90 sm:text-[1.18rem]">
								{t.letter.p3}
							</p>

							<p class="font-display pt-1 text-base font-semibold text-[#5d091d] sm:text-xl">
								{t.letter.closingLine}
							</p>

							<div class="pt-2">
								<p class="font-editorial text-base text-[#26040b]/80 sm:text-lg">
									{t.letter.warmWishes}
								</p>
								<p class="font-display mt-0.5 text-base font-semibold tracking-wide text-[#5d091d] sm:text-lg">
									{t.brand}
								</p>
							</div>
						</div>
					</div>
				</div>

				<!-- Physical Envelope Base (Remains visible beneath letter as part of the composition!) -->
				<div
					class="relative z-10 mx-auto w-full max-w-[460px] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] {letterPresented
						? '-mt-10'
						: 'mt-0'}"
					style="perspective: 1200px;"
				>
					<div class="relative aspect-[16/10] w-full rounded-xl border border-[#e6c373]/35 bg-[#2a030b] shadow-[0_28px_65px_rgba(0,0,0,0.85)]">
						<!-- Internal Ivory Envelope Lining (Visible once flap opens!) -->
						<div
							class="absolute inset-x-2 top-1 h-[62%] rounded-t-lg bg-gradient-to-b from-[#f3ead9] to-[#dfd1b8] transition-opacity duration-500 {flapOpened
								? 'opacity-100'
								: 'opacity-0'}"
						></div>

						<!-- Envelope Front Pocket Seams -->
						<svg viewBox="0 0 400 250" class="relative z-20 h-full w-full rounded-xl" preserveAspectRatio="none" aria-hidden="true">
							<polygon points="0,0 166,126 0,250" fill="#4b0715" />
							<polygon points="400,0 234,126 400,250" fill="#460613" />
							<polygon points="0,250 200,118 400,250" fill="#32040d" stroke="#e6c373" stroke-opacity="0.25" stroke-width="0.9" />
						</svg>

						<!-- 3D Rotating Upper Flap -->
						<div
							class="absolute inset-x-0 top-0 origin-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] {flapOpened
								? 'z-0'
								: 'z-30'}"
							style="transform-style: preserve-3d; transform: {flapOpened ? 'rotateX(-168deg)' : 'rotateX(0deg)'};"
						>
							<svg viewBox="0 0 400 144" class="w-full drop-shadow-[0_10px_18px_rgba(0,0,0,0.5)]" preserveAspectRatio="none" aria-hidden="true">
								<polygon
									points="0,0 400,0 200,134"
									fill={flapOpened ? '#e8dcc7' : '#690c20'}
									stroke="#e6c373"
									stroke-opacity="0.45"
									stroke-width="1"
								/>
							</svg>
						</div>

						<!-- Cracking Champagne-Gold Wax Seal (Splits cleanly into 2 halves) -->
						<div
							class="pointer-events-none absolute left-1/2 top-[53%] z-40 -translate-x-1/2 -translate-y-1/2"
						>
							<div class="relative flex h-14 w-14 items-center justify-center sm:h-16 sm:w-16">
								<!-- Left Half -->
								<div
									class="absolute inset-0 overflow-hidden transition-all duration-500 ease-out {sealCracked
										? '-translate-x-5 -rotate-12 opacity-0'
										: 'translate-x-0 rotate-0 opacity-100'}"
									style="clip-path: inset(0 50% 0 0);"
								>
									<div class="h-full w-full rounded-full border border-[#fff8eb]/45 bg-[radial-gradient(circle_at_35%_30%,#f7e6bf_0%,#d7af5b_52%,#8b6520_100%)]"></div>
								</div>
								<!-- Right Half -->
								<div
									class="absolute inset-0 overflow-hidden transition-all duration-500 ease-out {sealCracked
										? 'translate-x-5 rotate-12 opacity-0'
										: 'translate-x-0 rotate-0 opacity-100'}"
									style="clip-path: inset(0 0 0 50%);"
								>
									<div class="h-full w-full rounded-full border border-[#fff8eb]/45 bg-[radial-gradient(circle_at_35%_30%,#f7e6bf_0%,#d7af5b_52%,#8b6520_100%)]"></div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>

			<!-- Close Action -->
			<div class="mt-7 flex justify-center">
				<button
					bind:this={closeBtnRef}
					type="button"
					onclick={closeEnvelope}
					class="btn btn-md btn-secondary"
				>
					{t.letter.closeBtn}
				</button>
			</div>
		</div>
	</div>
{/if}
