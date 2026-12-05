<script lang="ts">
	import { onMount } from 'svelte';
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import ChristmasEntryExperience from '$lib/components/ChristmasEntryExperience.svelte';
	import ChristmasMusic from '$lib/components/ChristmasMusic.svelte';
	import { langStore } from '$lib/i18n/translations.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	onMount(() => {
		langStore.init();
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<ChristmasEntryExperience />
<ChristmasMusic />

{@render children()}
