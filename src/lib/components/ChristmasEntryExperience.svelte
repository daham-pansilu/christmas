<script module lang="ts">
	// Persists across internal SvelteKit SPA navigation, resets on full page refresh
	let hasEnteredInSession = false;
</script>

<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { page } from '$app/state';
	import PannipitiyaChristmasBrand from './PannipitiyaChristmasBrand.svelte';
	import { startBackgroundMusic } from '$lib/audio/backgroundMusic';
	import { langStore, translations } from '$lib/i18n/translations.svelte';
	import { playGiftOpenSound } from '$lib/utils/sound';

	type EntryStage = 'idle' | 'focusing' | 'breaking-seal' | 'revealing-letter' | 'portal-transition' | 'done';

	const isVisitorHome = $derived(page.url.pathname === '/');
	const t = $derived(translations[langStore.current]);

	// Show only on fresh load of the visitor homepage (never blocks /admin)
	let active = $state(!hasEnteredInSession);
	let stage = $state<EntryStage>('idle');
	let timers: ReturnType<typeof setTimeout>[] = [];
	let appReadyPromise: Promise<void> = Promise.resolve();

	const snowParticles = Array.from({ length: 18 }, (_, i) => ({
		id: i,
		left: `${(i * 5.4 + 3) % 95}%`,
		size: `${2 + (i % 3) * 1.1}px`,
		duration: `${9 + (i % 4) * 2.2}s`,
		delay: `${-((i * 1.2) % 8)}s`,
		opacity: 0.25 + (i % 3) * 0.14
	}));

	const sealSparks = [
		{ x: '-36px', y: '-24px', delay: '0ms' },
		{ x: '38px', y: '-22px', delay: '40ms' },
		{ x: '-44px', y: '10px', delay: '60ms' },
		{ x: '44px', y: '14px', delay: '30ms' },
		{ x: '-16px', y: '-38px', delay: '50ms' },
		{ x: '18px', y: '-36px', delay: '80ms' },
		{ x: '0px', y: '34px', delay: '70ms' }
	];

	function clearTimers() {
		for (const t of timers) clearTimeout(t);
		timers = [];
	}

	function setScrollLock(locked: boolean) {
		if (typeof document === 'undefined') return;
		document.body.style.overflow = locked ? 'hidden' : '';
	}

	onMount(() => {
		if (!isVisitorHome || hasEnteredInSession) {
			active = false;
			setScrollLock(false);
			return;
		}

		setScrollLock(true);

		const fontsReady = document.fonts?.ready ?? Promise.resolve();
		const docReady = new Promise<void>((resolve) => {
			if (document.readyState === 'complete') {
				resolve();
			} else {
				window.addEventListener('load', () => resolve(), { once: true });
			}
		});
		const timeoutFallback = new Promise<void>((resolve) => {
			setTimeout(resolve, 2500);
		});

		appReadyPromise = Promise.race([
			Promise.all([fontsReady, docReady]).then(() => undefined),
			timeoutFallback
		]);

		return () => {
			setScrollLock(false);
		};
	});

	onDestroy(() => {
		clearTimers();
		setScrollLock(false);
	});

	async function handleOpenInvitation() {
		if (stage !== 'idle') return;
		clearTimers();

		// First user gesture also gracefully unlocks continuous instrumental music
		startBackgroundMusic();
		playGiftOpenSound();

		const reduced =
			typeof window !== 'undefined' &&
			window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		if (reduced) {
			stage = 'portal-transition';
			await appReadyPromise;
			timers.push(
				setTimeout(() => {
					hasEnteredInSession = true;
					stage = 'done';
					active = false;
					setScrollLock(false);
				}, 280)
			);
			return;
		}

		// Stage 1: The Invitation moves into atmospheric focus
		stage = 'focusing';

		// Stage 2: Breaking the champagne-gold wax seal + opening flap
		timers.push(
			setTimeout(() => {
				stage = 'breaking-seal';
			}, 260)
		);

		// Stage 3: Warm golden glow & ivory letter emerges and unfolds
		timers.push(
			setTimeout(async () => {
				stage = 'revealing-letter';

				// Wait for essential app resources to be ready before portal transition
				await appReadyPromise;

				// Stage 4: Letter expands & visitor travels through into the homepage
				timers.push(
					setTimeout(() => {
						stage = 'portal-transition';
					}, 620)
				);

				timers.push(
					setTimeout(() => {
						hasEnteredInSession = true;
						stage = 'done';
						active = false;
						setScrollLock(false);
					}, 1480)
				);
			}, 760)
		);
	}

	const flapOpen = $derived(
		stage === 'breaking-seal' || stage === 'revealing-letter' || stage === 'portal-transition'
	);
	const sealBroken = $derived(
		stage === 'breaking-seal' || stage === 'revealing-letter' || stage === 'portal-transition'
	);
	const letterVisible = $derived(stage === 'revealing-letter' || stage === 'portal-transition');
	const isPortal = $derived(stage === 'portal-transition');
</script>

{#if active && isVisitorHome}
	<div
		class="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_top,#520817_0%,#24030a_54%,#0c0103_100%)] px-4 transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-6 {isPortal
			? 'pointer-events-none opacity-0'
			: 'opacity-100'}"
		role="dialog"
		aria-modal="true"
		aria-label="Christmas Invitation Entrance"
	>
		<!-- Atmospheric Champagne Halo -->
		<div
			class="pointer-events-none absolute left-1/2 top-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[120px] transition-all duration-700 sm:h-[480px] sm:w-[480px] {stage === 'idle'
				? 'opacity-25 scale-100'
				: 'opacity-50 scale-125'}"
			style="background: radial-gradient(circle, rgba(230, 195, 115, 0.5) 0%, rgba(136, 19, 55, 0.3) 55%, transparent 78%);"
			aria-hidden="true"
		></div>

		<!-- Subtle Atmospheric Snowfall -->
		{#each snowParticles as flake (flake.id)}
			<span
				class="snowflake"
				style="--flake-left: {flake.left}; --flake-size: {flake.size}; --flake-duration: {flake.duration}; --flake-delay: {flake.delay}; --flake-drift: 16px; --flake-opacity: {flake.opacity};"
			></span>
		{/each}

		<!-- Invitation Header Copy -->
		<div
			class="relative z-20 mb-5 text-center transition-all duration-500 sm:mb-7 {stage === 'idle'
				? 'translate-y-0 opacity-100'
				: '-translate-y-4 opacity-0 pointer-events-none'}"
		>
			<div class="mb-3 flex justify-center">
				<PannipitiyaChristmasBrand size="sm" />
			</div>
			<h1 class="font-display mt-2 text-2xl font-semibold tracking-tight text-[#fbf6ee] sm:text-4xl">
				{t.entry.headline}
			</h1>
		</div>

		<!-- Interactive Physical Christmas Envelope Stage -->
		<div
			class="relative z-10 w-full max-w-[340px] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:max-w-[460px] md:max-w-[500px] {stage === 'focusing'
				? 'scale-[1.03]'
				: isPortal
					? 'scale-[1.25]'
					: 'scale-100'}"
			style="perspective: 1300px;"
		>
			<button
				type="button"
				onclick={handleOpenInvitation}
				disabled={stage !== 'idle'}
				class="group relative block w-full cursor-pointer rounded-xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c373] focus-visible:ring-offset-4 focus-visible:ring-offset-[#120205] disabled:cursor-default"
				aria-label="Open Your Christmas Invitation"
			>
				<div class="relative aspect-[16/10] w-full">
					<!-- Warm Golden Interior Light Radiating When Flap Opens -->
					<div
						class="pointer-events-none absolute inset-x-6 top-2 z-10 h-28 rounded-full blur-2xl transition-opacity duration-700 {flapOpen
							? 'opacity-85'
							: 'opacity-0'}"
						style="background: radial-gradient(circle, rgba(247, 230, 191, 0.75) 0%, rgba(230, 195, 115, 0.25) 60%, transparent 80%);"
						aria-hidden="true"
					></div>

					<!-- Emerging Ivory Letter Sheet (expands into full-screen portal in Stage 4) -->
					<div
						class="pointer-events-none absolute inset-x-[6%] top-2 z-20 flex aspect-[16/10] flex-col items-center justify-center rounded-xl border border-[#caa04f]/55 bg-gradient-to-b from-[#fcf9f2] via-[#f7efe0] to-[#efe2cb] px-6 text-center text-[#3b050f] shadow-[0_24px_60px_rgba(0,0,0,0.65)] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] {isPortal
							? 'scale-[4.2] opacity-95 -translate-y-16'
							: letterVisible
								? '-translate-y-20 scale-105 opacity-100 sm:-translate-y-24'
								: 'translate-y-6 scale-95 opacity-0'}"
						aria-hidden="true"
					>
						<p class="text-[9px] font-semibold tracking-[0.3em] text-[#881337] uppercase sm:text-[10px]">
							{t.entry.cardGreeting}
						</p>
						<p class="font-display mt-2 text-lg font-semibold text-[#5d091d] sm:text-2xl">
							{t.entry.cardWelcome}
						</p>
						<div class="my-2.5 h-px w-12 bg-[#caa04f]/60"></div>
						<p class="font-editorial text-sm text-[#3b050f]/80 sm:text-base">
							{t.brand}
						</p>
					</div>

					<!-- Envelope Body & Pocket -->
					<div
						class="relative z-10 h-full w-full overflow-hidden rounded-xl border border-[#e6c373]/40 bg-gradient-to-br from-[#5d091b] via-[#38040f] to-[#1a0207] shadow-[0_34px_80px_-14px_rgba(0,0,0,0.88)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] {stage === 'idle'
							? 'group-hover:-translate-y-1.5'
							: ''}"
					>
						<!-- Paper Texture -->
						<div
							class="pointer-events-none absolute inset-0 opacity-20"
							style="background-image: radial-gradient(rgba(251, 246, 238, 0.14) 0.5px, transparent 0.5px); background-size: 12px 12px;"
							aria-hidden="true"
						></div>

						<!-- Internal Envelope Ivory Lining -->
						<div
							class="pointer-events-none absolute inset-x-2.5 top-1 h-[60%] rounded-t-lg bg-gradient-to-b from-[#f3ead9] to-[#dfd1b8] transition-opacity duration-500 {flapOpen
								? 'opacity-100'
								: 'opacity-0'}"
							aria-hidden="true"
						></div>

						<!-- Front Folded Envelope Seams -->
						<svg viewBox="0 0 400 250" class="relative z-20 h-full w-full" preserveAspectRatio="none" aria-hidden="true">
							<polygon points="0,0 166,126 0,250" fill="#4b0715" />
							<polygon points="400,0 234,126 400,250" fill="#460613" />
							<polygon points="0,250 200,118 400,250" fill="#2d030b" stroke="#e6c373" stroke-opacity="0.28" stroke-width="0.9" />
						</svg>
					</div>

					<!-- 3D Rotating Upper Flap -->
					<div
						class="pointer-events-none absolute inset-x-0 top-0 origin-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] {flapOpen
							? 'z-0'
							: 'z-30'}"
						style="transform-style: preserve-3d; transform: {flapOpen ? 'rotateX(-168deg)' : 'rotateX(0deg)'};"
						aria-hidden="true"
					>
						<svg viewBox="0 0 400 144" class="w-full drop-shadow-[0_12px_20px_rgba(0,0,0,0.55)]" preserveAspectRatio="none">
							<polygon
								points="0,0 400,0 200,134"
								fill={flapOpen ? '#e6dac5' : '#6b0c20'}
								stroke="#e6c373"
								stroke-opacity="0.45"
								stroke-width="1"
							/>
						</svg>
					</div>

					<!-- Champagne-Gold Wax Seal & Breaking Sparks -->
					<div
						class="pointer-events-none absolute left-1/2 top-[53%] z-40 -translate-x-1/2 -translate-y-1/2"
						aria-hidden="true"
					>
						<!-- Glowing Seal Particles on Crack -->
						{#if sealBroken}
							{#each sealSparks as spark}
								<span
									class="seal-spark absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full bg-[#f7e6bf] shadow-[0_0_8px_rgba(247,230,191,0.95)]"
									style="--sx: {spark.x}; --sy: {spark.y}; animation-delay: {spark.delay};"
								></span>
							{/each}
						{/if}

						<div
							class="relative flex h-14 w-14 items-center justify-center transition-transform duration-500 sm:h-16 sm:w-16 {stage === 'idle'
								? 'group-hover:scale-105'
								: ''}"
						>
							{#if !sealBroken}
								<!-- Seamless Whole Seal when Intact (Zero Subpixel Seam) -->
								<div class="h-full w-full rounded-full border border-[#fff8eb]/50 bg-[radial-gradient(circle_at_35%_30%,#f7e6bf_0%,#d7af5b_52%,#8b6520_100%)] shadow-lg"></div>
								<span class="font-display absolute text-[11px] font-bold tracking-[0.16em] text-[#3a0510] sm:text-xs">
									PT
								</span>
							{:else}
								<!-- Split Left & Right Seal Halves when Cracking -->
								<div
									class="absolute inset-0 -translate-x-6 -rotate-12 opacity-0 transition-all duration-500 ease-out"
									style="clip-path: inset(0 50% 0 0);"
								>
									<div class="h-full w-full rounded-full border border-[#fff8eb]/50 bg-[radial-gradient(circle_at_35%_30%,#f7e6bf_0%,#d7af5b_52%,#8b6520_100%)] shadow-lg"></div>
								</div>
								<div
									class="absolute inset-0 translate-x-6 rotate-12 opacity-0 transition-all duration-500 ease-out"
									style="clip-path: inset(0 0 0 50%);"
								>
									<div class="h-full w-full rounded-full border border-[#fff8eb]/50 bg-[radial-gradient(circle_at_35%_30%,#f7e6bf_0%,#d7af5b_52%,#8b6520_100%)] shadow-lg"></div>
								</div>
							{/if}
						</div>
					</div>
				</div>

				<!-- Invitation CTA Prompt below Envelope -->
				<div
					class="mt-6 text-center transition-all duration-400 sm:mt-7 {stage === 'idle'
						? 'opacity-100'
						: 'opacity-0'}"
				>
					<span class="btn btn-md btn-secondary inline-flex">
						{t.entry.cta}
					</span>
				</div>
			</button>
		</div>
	</div>
{/if}
