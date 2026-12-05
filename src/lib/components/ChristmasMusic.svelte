<script lang="ts">
	import { onMount } from 'svelte';
	import { initPersistentBackgroundMusic } from '$lib/audio/backgroundMusic';

	onMount(() => {
		initPersistentBackgroundMusic();
	});
</script>
