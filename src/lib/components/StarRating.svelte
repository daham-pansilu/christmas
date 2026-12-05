<script lang="ts">
	import { langStore, translations } from '$lib/i18n/translations.svelte';

	interface Props {
		label: string;
		value: number;
		required?: boolean;
		onchange?: (val: number) => void;
	}

	let { label, value = $bindable(0), required = true, onchange }: Props = $props();
	let hovered = $state(0);

	const ratingLabels = $derived(translations[langStore.current].review.ratingLabels);

	function selectRating(star: number) {
		value = star;
		onchange?.(star);
	}
</script>

<div class="space-y-1.5">
	<div class="flex items-center justify-between">
		<span class="text-sm font-medium text-amber-100">
			{label}
			{#if required}<span class="text-red-400">*</span>{/if}
		</span>
		{#if (hovered || value) > 0}
			<span class="text-xs font-medium text-amber-300">
				{ratingLabels[hovered || value]} ({hovered || value}/5)
			</span>
		{/if}
	</div>

	<div
		class="flex items-center gap-1.5"
		role="radiogroup"
		tabindex="0"
		aria-label={label}
		onmouseleave={() => (hovered = 0)}
	>
		{#each [1, 2, 3, 4, 5] as star}
			{@const active = star <= (hovered || value)}
			<button
				type="button"
				role="radio"
				aria-checked={value === star}
				aria-label="{star} star{star > 1 ? 's' : ''}"
				onmouseenter={() => (hovered = star)}
				onclick={() => selectRating(star)}
				class="group rounded-lg p-1 transition-transform duration-150 hover:scale-115 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 active:scale-95"
			>
				<svg
					class="h-7 w-7 transition-colors duration-150 sm:h-8 sm:w-8 {active
						? 'fill-amber-400 text-amber-300 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]'
						: 'fill-transparent text-rose-200/40 group-hover:text-amber-200/70'}"
					viewBox="0 0 24 24"
					stroke="currentColor"
					stroke-width="1.6"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z"
					/>
				</svg>
			</button>
		{/each}
	</div>
</div>
