<script lang="ts">
	import { langStore, translations } from '$lib/i18n/translations.svelte';
	import { playGiftOpenSound, playClickSound } from '$lib/utils/sound';

	const t = $derived(translations[langStore.current]);

	type GiftId = 'crimson' | 'emerald' | 'ivory';
	const giftIds: GiftId[] = ['crimson', 'emerald', 'ivory'];

	let activeGiftIndex = $state<number | null>(null);
	let stagePhase = $state<'closed' | 'untying' | 'revealed'>('closed');

	const activeGift = $derived(activeGiftIndex !== null ? t.gifts.items[activeGiftIndex] : null);

	function openGift(index: number) {
		activeGiftIndex = index;
		stagePhase = 'closed';
		playGiftOpenSound();
		setTimeout(() => {
			stagePhase = 'untying';
		}, 140);
		setTimeout(() => {
			stagePhase = 'revealed';
		}, 560);
	}

	function closeGift() {
		playClickSound();
		stagePhase = 'closed';
		activeGiftIndex = null;
	}
</script>

<section id="gifts" class="mx-auto w-full max-w-6xl">
	<div class="mx-auto max-w-2xl text-center">
		<p class="text-[10px] font-semibold tracking-[0.34em] text-[#e6c373] uppercase">
			{t.gifts.eyebrow}
		</p>
		<h2 class="font-display mt-2 text-3xl font-semibold tracking-tight text-[#fbf6ee] sm:text-4xl lg:text-5xl">
			{t.gifts.heading}
		</h2>
		<p class="font-editorial mt-2 text-lg text-[#fbf6ee]/75 sm:text-xl">
			{t.gifts.subtitle}
		</p>
	</div>

	<div class="mt-7 grid grid-cols-1 gap-5 sm:mt-8 md:grid-cols-3 lg:gap-6">
		{#each t.gifts.items as gift, idx (giftIds[idx])}
			{@const giftId = giftIds[idx]}
			<button
				type="button"
				onclick={() => openGift(idx)}
				class="surface-glass-subtle group relative flex flex-col items-center justify-between rounded-2xl px-5 py-7 text-center transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-[#e6c373]/45 hover:bg-white/[0.05] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c373] sm:px-7 sm:py-8"
			>
				<span class="text-[10px] font-semibold tracking-[0.3em] text-[#e6c373]/75 uppercase">
					{gift.edition}
				</span>

				<!-- Realistic Luxury Packaging Illustration -->
				<div class="float-slow my-5 flex h-32 items-center justify-center sm:my-6" style="animation-delay: {idx * 0.7}s;">
					{#if giftId === 'crimson'}
						<svg viewBox="0 0 160 150" class="h-32 w-36 drop-shadow-[0_24px_26px_rgba(0,0,0,0.72)]">
							<defs>
								<linearGradient id="crimPaper" x1="0" y1="0" x2="1" y2="1">
									<stop offset="0%" stop-color="#8b112f" />
									<stop offset="52%" stop-color="#5d091d" />
									<stop offset="100%" stop-color="#2c030c" />
								</linearGradient>
								<linearGradient id="crimLid" x1="0" y1="0" x2="1" y2="0">
									<stop offset="0%" stop-color="#a11639" />
									<stop offset="50%" stop-color="#7c0e29" />
									<stop offset="100%" stop-color="#4e0617" />
								</linearGradient>
								<linearGradient id="champSilk" x1="0" y1="0" x2="1" y2="0">
									<stop offset="0%" stop-color="#b48a3e" />
									<stop offset="48%" stop-color="#f7e6bf" />
									<stop offset="100%" stop-color="#b48a3e" />
								</linearGradient>
							</defs>
							<!-- Silk Bow Loops & Tails -->
							<path d="M80 34 C60 15, 38 22, 52 36 C60 41, 74 37, 80 34 Z" fill="url(#champSilk)" />
							<path d="M80 34 C100 15, 122 22, 108 36 C100 41, 86 37, 80 34 Z" fill="url(#champSilk)" />
							<path d="M77 35 L66 50 L74 50 Z" fill="#caa04f" />
							<path d="M83 35 L94 50 L86 50 Z" fill="#caa04f" />
							<circle cx="80" cy="35" r="4.5" fill="#f7e6bf" />
							<!-- Box Body -->
							<rect x="30" y="54" width="100" height="72" rx="3" fill="url(#crimPaper)" stroke="#e6c373" stroke-opacity="0.25" stroke-width="0.9" />
							<!-- Lid Cast Shadow on Body -->
							<rect x="30" y="54" width="100" height="7" fill="#000000" fill-opacity="0.38" />
							<!-- Overhanging Lid -->
							<rect x="24" y="37" width="112" height="18" rx="2.5" fill="url(#crimLid)" stroke="#e6c373" stroke-opacity="0.45" stroke-width="1" />
							<!-- Satin Ribbon Band -->
							<rect x="73" y="37" width="14" height="89" fill="url(#champSilk)" />
							<rect x="30" y="84" width="100" height="10" fill="url(#champSilk)" fill-opacity="0.92" />
							<!-- Recessed Gold Seal -->
							<circle cx="80" cy="89" r="9.5" fill="#dfb863" stroke="#fff8eb" stroke-opacity="0.7" stroke-width="1" />
							<circle cx="80" cy="89" r="6.5" fill="none" stroke="#5d091d" stroke-opacity="0.5" stroke-width="0.8" />
						</svg>
					{:else if giftId === 'emerald'}
						<svg viewBox="0 0 160 150" class="h-32 w-36 drop-shadow-[0_24px_26px_rgba(0,0,0,0.72)]">
							<defs>
								<linearGradient id="emPaper" x1="0" y1="0" x2="1" y2="1">
									<stop offset="0%" stop-color="#0a6c50" />
									<stop offset="55%" stop-color="#054835" />
									<stop offset="100%" stop-color="#02241a" />
								</linearGradient>
								<linearGradient id="emLid" x1="0" y1="0" x2="1" y2="0">
									<stop offset="0%" stop-color="#0d7a5b" />
									<stop offset="100%" stop-color="#043f2e" />
								</linearGradient>
								<linearGradient id="ivorySilk" x1="0" y1="0" x2="1" y2="0">
									<stop offset="0%" stop-color="#d4af62" />
									<stop offset="50%" stop-color="#fbf6ee" />
									<stop offset="100%" stop-color="#d4af62" />
								</linearGradient>
							</defs>
							<!-- Sculpted Double Bow -->
							<ellipse cx="66" cy="22" rx="14" ry="7" transform="rotate(-16 66 22)" fill="none" stroke="url(#ivorySilk)" stroke-width="3.5" />
							<ellipse cx="94" cy="22" rx="14" ry="7" transform="rotate(16 94 22)" fill="none" stroke="url(#ivorySilk)" stroke-width="3.5" />
							<circle cx="80" cy="25" r="4" fill="#fbf6ee" />
							<!-- Tall Box Body -->
							<rect x="44" y="44" width="72" height="86" rx="2.5" fill="url(#emPaper)" stroke="#e6c373" stroke-opacity="0.28" stroke-width="0.9" />
							<!-- Lid Cast Shadow -->
							<rect x="44" y="44" width="72" height="6" fill="#000000" fill-opacity="0.36" />
							<!-- Architectural Vertical Pleats -->
							<line x1="56" y1="50" x2="56" y2="128" stroke="#e6c373" stroke-opacity="0.12" stroke-width="1" />
							<line x1="104" y1="50" x2="104" y2="128" stroke="#e6c373" stroke-opacity="0.12" stroke-width="1" />
							<!-- Lid -->
							<rect x="38" y="28" width="84" height="16" rx="2.5" fill="url(#emLid)" stroke="#e6c373" stroke-opacity="0.45" stroke-width="1" />
							<!-- Vertical Silk Ribbon -->
							<rect x="74" y="28" width="12" height="102" fill="url(#ivorySilk)" />
						</svg>
					{:else}
						<svg viewBox="0 0 160 150" class="h-32 w-36 drop-shadow-[0_24px_26px_rgba(0,0,0,0.72)]">
							<defs>
								<linearGradient id="ivPaper" x1="0" y1="0" x2="1" y2="1">
									<stop offset="0%" stop-color="#fcf8f1" />
									<stop offset="60%" stop-color="#ede2cf" />
									<stop offset="100%" stop-color="#d4c3a7" />
								</linearGradient>
								<linearGradient id="burgRibbon" x1="0" y1="0" x2="1" y2="0">
									<stop offset="0%" stop-color="#5d091d" />
									<stop offset="50%" stop-color="#9f1239" />
									<stop offset="100%" stop-color="#5d091d" />
								</linearGradient>
							</defs>
							<!-- Velvet Bow -->
							<path d="M80 42 C58 24, 40 34, 56 45 Z" fill="url(#burgRibbon)" />
							<path d="M80 42 C102 24, 120 34, 104 45 Z" fill="url(#burgRibbon)" />
							<circle cx="80" cy="43" r="4" fill="#9f1239" stroke="#e6c373" stroke-width="0.9" />
							<!-- Wide Box Body -->
							<rect x="22" y="61" width="116" height="62" rx="3" fill="url(#ivPaper)" stroke="#caa04f" stroke-width="1" />
							<!-- Lid Cast Shadow -->
							<rect x="22" y="61" width="116" height="6" fill="#3b050f" fill-opacity="0.22" />
							<!-- Wide Lid -->
							<rect x="16" y="44" width="128" height="17" rx="3" fill="#faf4e8" stroke="#caa04f" stroke-width="1.1" />
							<!-- Burgundy Silk Ribbon -->
							<rect x="72" y="44" width="16" height="79" fill="url(#burgRibbon)" />
							<rect x="22" y="88" width="116" height="9" fill="url(#burgRibbon)" />
							<!-- Gold Crest Ring -->
							<circle cx="80" cy="92.5" r="7.5" fill="none" stroke="#e6c373" stroke-width="1.6" />
						</svg>
					{/if}
				</div>

				<div>
					<h3 class="font-display text-xl font-semibold text-[#fbf6ee]">{gift.title}</h3>
					<p class="mt-1 text-xs text-[#fbf6ee]/60">{gift.subtitle}</p>
					<span class="mt-5 inline-block border-b border-[#e6c373]/40 pb-0.5 text-[11px] font-semibold tracking-[0.2em] text-[#e6c373] uppercase transition-colors group-hover:border-[#e6c373]">
						{t.gifts.openLabel}
					</span>
				</div>
			</button>
		{/each}
	</div>
</section>

<!-- Cinematic Presentation Modal -->
{#if activeGift}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-[#090103]/85 p-4 backdrop-blur-xl transition-opacity duration-500"
		onclick={closeGift}
		onkeydown={(e) => e.key === 'Escape' && closeGift()}
		role="dialog"
		aria-modal="true"
		aria-label="Gift Keepsake Presentation"
		tabindex="-1"
	>
		<div
			class="surface-glass relative w-full max-w-lg rounded-2xl p-8 text-center sm:p-12"
			onclick={(e) => e.stopPropagation()}
			onkeydown={(e) => e.stopPropagation()}
			role="presentation"
		>
			<div class="mx-auto mb-6 flex h-28 flex-col items-center justify-center">
				<div
					class="transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] {stagePhase === 'closed'
						? 'translate-y-0 rotate-0 opacity-100'
						: '-translate-y-6 -rotate-2 opacity-80'}"
				>
					<div class="mx-auto h-4 w-28 rounded-t-sm border border-[#e6c373]/55 bg-gradient-to-r from-[#5d091d] via-[#881337] to-[#5d091d] shadow-md">
						<div
							class="mx-auto h-full w-4 bg-[#e6c373] transition-transform duration-500 {stagePhase === 'closed'
								? 'scale-x-100'
								: 'scale-x-0'}"
						></div>
					</div>
				</div>
				<div class="relative mt-0.5 h-14 w-24 rounded-b-sm border border-[#e6c373]/30 bg-gradient-to-b from-[#6b0f2b] to-[#32040d] shadow-2xl">
					<div
						class="mx-auto h-full w-4 bg-[#e6c373] transition-opacity duration-500 {stagePhase === 'closed'
							? 'opacity-100'
							: 'opacity-0'}"
					></div>
				</div>
			</div>

			<p class="text-[10px] font-semibold tracking-[0.34em] text-[#e6c373] uppercase">
				{activeGift.edition} &bull; {activeGift.title}
			</p>

			<div
				class="mt-5 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] {stagePhase === 'revealed'
					? 'translate-y-0 opacity-100'
					: 'translate-y-4 opacity-0'}"
			>
				<blockquote class="font-editorial text-2xl leading-relaxed text-[#fbf6ee] sm:text-3xl">
					“{activeGift.message}”
				</blockquote>
				<div class="mx-auto my-5 h-px w-14 bg-[#e6c373]/40"></div>
				<p class="text-xs font-medium tracking-wider text-[#e6c373]/90 uppercase">
					{activeGift.signature}
				</p>
			</div>

			<button
				type="button"
				onclick={closeGift}
				class="btn btn-md btn-secondary mt-8"
			>
				{t.gifts.closeLabel}
			</button>
		</div>
	</div>
{/if}
