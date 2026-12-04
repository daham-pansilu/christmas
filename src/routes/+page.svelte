<script lang="ts">
	import WinterBackground from '$lib/components/WinterBackground.svelte';
	import MusicToggle from '$lib/components/MusicToggle.svelte';
	import ReviewForm from '$lib/components/ReviewForm.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	let showForm = $state(false);
</script>

<svelte:head>
	<title>Pannipitiya Team — Christmas Visitor Experience</title>
	<meta
		name="description"
		content="Pannipitiya Team Christmas Visitor Experience. Thank you for visiting us! Share your feedback and holiday memories."
	/>
</svelte:head>

<WinterBackground />

<div class="relative z-10 flex min-h-screen flex-col justify-between px-4 py-6 sm:px-6 lg:px-8">
	<!-- Top Bar -->
	<header class="mx-auto flex w-full max-w-5xl items-center justify-end">
		<MusicToggle />
	</header>

	<!-- Main Content -->
	<main class="mx-auto my-auto flex w-full max-w-4xl flex-col items-center justify-center py-8">
		{#if !showForm}
			<section class="glass-card animate-fade-up mx-auto max-w-2xl rounded-3xl px-6 py-10 text-center sm:px-12 sm:py-14">
				<!-- Festive Ornament Badge -->
				<div class="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-red-900/40 px-4 py-1.5 text-xs font-medium tracking-wider text-amber-200 uppercase">
					<span class="h-2 w-2 rounded-full bg-amber-400 light-twinkle"></span>
					Christmas Visitor Experience
					<span class="h-2 w-2 rounded-full bg-amber-400 light-twinkle"></span>
				</div>

				<h1 class="font-display text-4xl font-bold tracking-tight text-white drop-shadow-[0_2px_16px_rgba(251,191,36,0.25)] sm:text-6xl">
					Pannipitiya Team
				</h1>

				<p class="mt-4 text-lg font-medium text-amber-200 sm:text-xl">
					Thank you for visiting us!
				</p>

				<p class="mx-auto mt-3 max-w-md text-sm leading-relaxed text-emerald-100/85 sm:text-base">
					We would love to hear about your experience.
				</p>

				{#if data.submissionsOpen}
					<div class="mt-8">
						<button
							type="button"
							onclick={() => (showForm = true)}
							class="group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-gradient-to-r from-red-700 via-red-600 to-amber-500 px-8 py-4 text-base font-semibold text-white shadow-[0_0_30px_rgba(245,158,11,0.35)] transition-all duration-300 hover:scale-105 hover:shadow-[0_0_40px_rgba(245,158,11,0.55)] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 active:scale-95"
						>
							<span>Share Your Experience</span>
							<svg
								class="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
							>
								<path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
							</svg>
						</button>
					</div>
				{:else}
					<div class="mt-8 rounded-2xl border border-amber-300/30 bg-black/35 p-5 text-sm text-amber-100">
						<p class="font-semibold text-amber-300">Submissions Closed</p>
						<p class="mt-1.5 text-emerald-100/85">{data.closedMessage}</p>
					</div>
				{/if}
			</section>
		{:else}
			<ReviewForm onBack={() => (showForm = false)} />
		{/if}
	</main>

	<!-- Subtle Footer -->
	<footer class="mx-auto w-full max-w-5xl text-center text-xs text-emerald-200/55">
		<p>Pannipitiya Team • Christmas Visitor Experience</p>
	</footer>
</div>
