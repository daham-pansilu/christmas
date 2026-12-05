<script lang="ts">
	import { langStore } from '$lib/i18n/translations.svelte';

	interface Props {
		size?: 'sm' | 'md';
	}

	let { size = 'md' }: Props = $props();
	const isSi = $derived(langStore.current === 'si');
</script>

<div class="inline-flex flex-col items-center lg:items-start">
	<div
		class="inline-flex items-center gap-2.5 rounded-full border border-[#e6c373]/32 bg-gradient-to-r from-[#4f0816]/75 via-[#2c040c]/85 to-[#4f0816]/75 px-4 py-1.5 shadow-[0_10px_28px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,248,235,0.14)] backdrop-blur-md sm:gap-3 sm:px-5 sm:py-2"
	>
		<!-- Left Holly & Berry Sprig -->
		<svg viewBox="0 0 28 20" class="h-4 w-5 shrink-0" fill="none" aria-hidden="true">
			<path d="M18 10 C13 4, 6 4, 2 9 C7 12, 13 13, 18 10 Z" fill="#14532d" stroke="#e6c373" stroke-opacity="0.65" stroke-width="0.9" />
			<path d="M18 10 C14 14, 9 17, 5 16 C8 12, 13 10, 18 10 Z" fill="#166534" stroke="#e6c373" stroke-opacity="0.5" stroke-width="0.8" />
			<circle cx="20" cy="8.5" r="2.2" fill="#be123c" stroke="#f5deb3" stroke-width="0.6" />
			<circle cx="23.5" cy="11.5" r="1.9" fill="#9f1239" stroke="#f5deb3" stroke-width="0.6" />
		</svg>

		<!-- Festive PANNIPITIYA Display Wordmark -->
		<span
			class="font-display gold-text font-semibold drop-shadow-[0_2px_10px_rgba(230,195,115,0.22)] {isSi
				? 'text-sm sm:text-base tracking-normal'
				: size === 'sm'
					? 'text-xs sm:text-sm tracking-[0.26em]'
					: 'text-sm sm:text-base tracking-[0.28em]'}"
		>
			{isSi ? 'පන්නිපිටිය' : 'PANNIPITIYA'}
		</span>

		<!-- Right Holly & Berry Sprig (Mirrored) -->
		<svg viewBox="0 0 28 20" class="h-4 w-5 shrink-0 -scale-x-100" fill="none" aria-hidden="true">
			<path d="M18 10 C13 4, 6 4, 2 9 C7 12, 13 13, 18 10 Z" fill="#14532d" stroke="#e6c373" stroke-opacity="0.65" stroke-width="0.9" />
			<path d="M18 10 C14 14, 9 17, 5 16 C8 12, 13 10, 18 10 Z" fill="#166534" stroke="#e6c373" stroke-opacity="0.5" stroke-width="0.8" />
			<circle cx="20" cy="8.5" r="2.2" fill="#be123c" stroke="#f5deb3" stroke-width="0.6" />
			<circle cx="23.5" cy="11.5" r="1.9" fill="#9f1239" stroke="#f5deb3" stroke-width="0.6" />
		</svg>
	</div>
</div>
