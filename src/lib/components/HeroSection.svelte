<script lang="ts">
	import PannipitiyaChristmasBrand from './PannipitiyaChristmasBrand.svelte';
	import { langStore, translations } from '$lib/i18n/translations.svelte';

	interface Props {
		submissionsOpen: boolean;
		closedMessage: string;
		onStartReview: () => void;
	}

	let { submissionsOpen, closedMessage, onStartReview }: Props = $props();
	const t = $derived(translations[langStore.current]);
</script>

<section
	id="home"
	class="relative flex items-center py-6 sm:py-10 lg:py-12"
	aria-labelledby="hero-heading"
>
	<!-- Subtle Deep-Burgundy & Champagne Ambient Lighting -->
	<div
		class="animate-breathe pointer-events-none absolute right-0 top-1/2 -z-10 h-[360px] w-[360px] -translate-y-1/2 rounded-full opacity-30 blur-[120px] sm:h-[440px] sm:w-[440px]"
		style="background: radial-gradient(circle, rgba(230, 195, 115, 0.2) 0%, rgba(120, 18, 42, 0.3) 52%, transparent 76%);"
		aria-hidden="true"
	></div>

	<div class="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
		<!-- Editorial Typography & Actions -->
		<div class="text-center lg:col-span-7 lg:text-left">
			<div class="hero-stagger-1">
				<PannipitiyaChristmasBrand />
			</div>

			<h1
				id="hero-heading"
				class="hero-stagger-2 font-display mt-5 text-[2rem] font-semibold leading-[1.18] tracking-tight text-[#fbf6ee] sm:mt-6 sm:text-5xl lg:text-[3.6rem]"
			>
				{t.hero.titleLine1}
				<span class="gold-text mt-1 block font-medium">{t.hero.titleLine2}</span>
			</h1>

			<p
				class="hero-stagger-3 mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#fbf6ee]/80 sm:mt-5 sm:text-lg lg:mx-0"
			>
				{t.hero.description}
			</p>

			{#if submissionsOpen}
				<div class="hero-stagger-4 mt-6 flex flex-col items-center gap-3 sm:mt-7 sm:flex-row sm:justify-center lg:justify-start lg:gap-4">
					<button
						type="button"
						onclick={onStartReview}
						class="btn btn-lg btn-primary w-full sm:w-auto"
					>
						<span>{t.hero.primaryCta}</span>
						<svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
							<path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
						</svg>
					</button>

					<a
						href="#card-studio"
						class="btn btn-lg btn-secondary w-full sm:w-auto"
					>
						{t.hero.secondaryCta}
					</a>
				</div>

				<p class="hero-stagger-4 mt-4 text-xs tracking-wide text-[#fbf6ee]/50">
					{t.hero.privacyNote}
				</p>
			{:else}
				<div class="hero-stagger-4 surface-glass mx-auto mt-8 max-w-md rounded-2xl p-5 text-sm text-[#fbf6ee]/85 lg:mx-0">
					<p class="text-xs font-semibold tracking-[0.22em] text-[#e6c373] uppercase">
						{t.hero.closedTitle}
					</p>
					<p class="mt-2 leading-relaxed">{closedMessage}</p>
				</div>
			{/if}
		</div>

		<!-- Art-Directed Single-Frame Luxury Holiday Keepsake -->
		<div class="hero-stagger-3 flex justify-center lg:col-span-5 lg:justify-end">
			<div
				class="relative flex aspect-[4/5] w-full max-w-[280px] flex-col items-center justify-between overflow-hidden rounded-2xl border border-[#e6c373]/30 bg-[radial-gradient(circle_at_50%_22%,rgba(98,13,31,0.75)_0%,rgba(34,4,10,0.92)_62%,rgba(16,2,5,0.98)_100%)] px-6 py-6 text-center shadow-[0_32px_75px_-18px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:max-w-[330px] sm:px-7 sm:py-8"
			>
				<div
					class="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#f5deb3]/45 to-transparent"
					aria-hidden="true"
				></div>

				<span class="text-[10px] font-semibold tracking-[0.34em] text-[#e6c373]/90 uppercase">
					{t.hero.showcaseEyebrow}
				</span>

				<svg
					viewBox="0 0 200 220"
					class="my-2 h-40 w-36 drop-shadow-[0_18px_28px_rgba(0,0,0,0.6)] sm:h-44 sm:w-40"
					fill="none"
					aria-hidden="true"
				>
					<defs>
						<radialGradient id="baubleBody" cx="35%" cy="30%" r="70%">
							<stop offset="0%" stop-color="#b91c1c" />
							<stop offset="48%" stop-color="#6b0f22" />
							<stop offset="100%" stop-color="#28030a" />
						</radialGradient>
						<linearGradient id="goldHardware" x1="0" y1="0" x2="1" y2="1">
							<stop offset="0%" stop-color="#fbf6ee" />
							<stop offset="45%" stop-color="#e6c373" />
							<stop offset="100%" stop-color="#9a7128" />
						</linearGradient>
					</defs>

					<path d="M26 42 Q98 22 174 36" stroke="#14532d" stroke-width="2.5" stroke-linecap="round" />
					<path d="M44 37 L30 22 M44 37 L36 52 M66 32 L54 16 M66 32 L58 48 M90 29 L80 12 M90 29 L82 46 M116 29 L108 13 M116 29 L110 46 M140 32 L134 17 M140 32 L134 48 M160 35 L156 22" stroke="#166534" stroke-width="1.6" stroke-linecap="round" />
					<path d="M55 34 L48 21 M78 30 L74 17 M103 28 L100 15 M128 30 L126 17 M150 33 L148 20" stroke="#e6c373" stroke-opacity="0.35" stroke-width="0.9" stroke-linecap="round" />

					<line x1="100" y1="29" x2="100" y2="76" stroke="url(#goldHardware)" stroke-width="1.2" />
					<circle cx="100" cy="73" r="4" stroke="url(#goldHardware)" stroke-width="1.4" />
					<rect x="91" y="76" width="18" height="9" rx="2" fill="url(#goldHardware)" />

					<circle cx="100" cy="130" r="46" fill="url(#baubleBody)" stroke="#e6c373" stroke-opacity="0.45" stroke-width="1.1" />
					<ellipse cx="83" cy="110" rx="11" ry="17" transform="rotate(-24 83 110)" fill="#fbf6ee" fill-opacity="0.14" />
					<circle cx="77" cy="102" r="3" fill="#fbf6ee" fill-opacity="0.35" />

					<path d="M56 130 Q100 144 144 130" stroke="#e6c373" stroke-opacity="0.5" stroke-width="1" />
					<path d="M57 125 Q100 139 143 125" stroke="#e6c373" stroke-opacity="0.25" stroke-width="0.8" />
					<circle cx="100" cy="136" r="2.2" fill="#f5deb3" fill-opacity="0.8" />
				</svg>

				<div class="space-y-2">
					<p class="font-editorial text-base font-medium tracking-wide text-[#fbf6ee]/95 sm:text-lg">
						{t.hero.showcaseQuote}
					</p>
					<div class="mx-auto h-px w-10 bg-[#e6c373]/40" aria-hidden="true"></div>
					<p class="text-[10px] font-semibold tracking-[0.28em] text-[#e6c373]/80 uppercase">
						{t.brand}
					</p>
				</div>
			</div>
		</div>
	</div>
</section>
