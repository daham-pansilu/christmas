<script lang="ts">
	import WinterBackground from '$lib/components/WinterBackground.svelte';
	import ChristmasNavbar from '$lib/components/ChristmasNavbar.svelte';
	import HeroSection from '$lib/components/HeroSection.svelte';
	import PannipitiyaChristmasMap from '$lib/components/PannipitiyaChristmasMap.svelte';
	import ReviewForm from '$lib/components/ReviewForm.svelte';
	import GiftBoxes from '$lib/components/GiftBoxes.svelte';
	import PersonalGreeting from '$lib/components/PersonalGreeting.svelte';
	import SecretChristmasLetter from '$lib/components/SecretChristmasLetter.svelte';
	import { langStore, translations } from '$lib/i18n/translations.svelte';
	import { playClickSound, playSuccessFanfare } from '$lib/utils/sound';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	let showForm = $state(false);
	let footerSecretUnlocked = $state(false);

	const t = $derived(translations[langStore.current]);

	function openForm() {
		playClickSound();
		showForm = true;
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}
</script>

<svelte:head>
	<title>{t.brand} — {t.hero.titleLine1} {t.hero.titleLine2}</title>
	<meta
		name="description"
		content={t.hero.description}
	/>
</svelte:head>

<WinterBackground />

<div class="relative z-10 flex min-h-screen flex-col">
	<ChristmasNavbar
		{showForm}
		submissionsOpen={data.submissionsOpen}
		onSelectHome={() => (showForm = false)}
		onOpenReview={openForm}
	/>

	<main class="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-8">
		{#if !showForm}
			<HeroSection
				submissionsOpen={data.submissionsOpen}
				closedMessage={data.closedMessage}
				onStartReview={openForm}
			/>

			<div class="mx-auto h-px w-full max-w-4xl bg-gradient-to-r from-transparent via-[#e6c373]/25 to-transparent"></div>

			<div class="py-8 sm:py-10 lg:py-12">
				<PannipitiyaChristmasMap />
			</div>

			<div class="mx-auto h-px w-full max-w-4xl bg-gradient-to-r from-transparent via-[#e6c373]/25 to-transparent"></div>

			<div class="py-8 sm:py-10 lg:py-12">
				<GiftBoxes />
			</div>

			<div class="mx-auto h-px w-full max-w-4xl bg-gradient-to-r from-transparent via-[#e6c373]/25 to-transparent"></div>

			<div class="py-8 sm:py-10 lg:py-12">
				<PersonalGreeting />
			</div>

			<div class="mx-auto h-px w-full max-w-4xl bg-gradient-to-r from-transparent via-[#e6c373]/25 to-transparent"></div>

			<div class="py-8 sm:py-10 lg:py-12">
				<SecretChristmasLetter />
			</div>
		{:else}
			<div class="py-6 sm:py-10">
				<ReviewForm onBack={() => (showForm = false)} />
			</div>
		{/if}
	</main>

	<footer class="mt-4 border-t border-[#e6c373]/15 bg-[#100104]/80 pt-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
		<div class="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-center text-xs text-[#fbf6ee]/55 sm:flex-row sm:px-8 sm:text-left">
			<p class="tracking-wider uppercase text-[10px]">
				{t.footer.left}
			</p>
			<button
				type="button"
				onclick={() => {
					footerSecretUnlocked = !footerSecretUnlocked;
					if (footerSecretUnlocked) playSuccessFanfare();
				}}
				class="text-[11px] tracking-wider text-[#e6c373]/75 transition hover:text-[#e6c373]"
			>
				{footerSecretUnlocked ? t.footer.rightUnlocked : t.footer.rightDefault}
			</button>
		</div>
	</footer>
</div>
