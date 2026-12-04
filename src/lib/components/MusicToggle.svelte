<script lang="ts">
	import { onDestroy } from 'svelte';

	let isPlaying = $state(false);
	let audioCtx: AudioContext | null = null;
	let intervalId: ReturnType<typeof setInterval> | null = null;
	let noteIndex = 0;

	// Gentle festive "Jingle Bells" chime frequencies (Hz)
	const melody: Array<{ freq: number; dur: number }> = [
		{ freq: 659.25, dur: 0.25 }, // E5
		{ freq: 659.25, dur: 0.25 }, // E5
		{ freq: 659.25, dur: 0.5 },  // E5
		{ freq: 659.25, dur: 0.25 }, // E5
		{ freq: 659.25, dur: 0.25 }, // E5
		{ freq: 659.25, dur: 0.5 },  // E5
		{ freq: 659.25, dur: 0.25 }, // E5
		{ freq: 783.99, dur: 0.25 }, // G5
		{ freq: 523.25, dur: 0.35 }, // C5
		{ freq: 587.33, dur: 0.2 },  // D5
		{ freq: 659.25, dur: 0.8 },  // E5
		{ freq: 698.46, dur: 0.25 }, // F5
		{ freq: 698.46, dur: 0.25 }, // F5
		{ freq: 698.46, dur: 0.35 }, // F5
		{ freq: 698.46, dur: 0.2 },  // F5
		{ freq: 698.46, dur: 0.25 }, // F5
		{ freq: 659.25, dur: 0.25 }, // E5
		{ freq: 659.25, dur: 0.25 }, // E5
		{ freq: 659.25, dur: 0.2 },  // E5
		{ freq: 659.25, dur: 0.25 }, // E5
		{ freq: 587.33, dur: 0.25 }, // D5
		{ freq: 587.33, dur: 0.25 }, // D5
		{ freq: 659.25, dur: 0.25 }, // E5
		{ freq: 587.33, dur: 0.45 }, // D5
		{ freq: 783.99, dur: 0.6 }   // G5
	];

	function playNote(freq: number, duration: number) {
		if (!audioCtx) return;
		const osc = audioCtx.createOscillator();
		const gain = audioCtx.createGain();
		osc.type = 'sine';
		osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

		gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
		gain.gain.exponentialRampToValueAtTime(0.06, audioCtx.currentTime + 0.03);
		gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

		osc.connect(gain);
		gain.connect(audioCtx.destination);
		osc.start();
		osc.stop(audioCtx.currentTime + duration + 0.02);
	}

	function toggleMusic() {
		if (isPlaying) {
			stopMusic();
		} else {
			startMusic();
		}
	}

	function startMusic() {
		const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
		if (!AudioContextClass) return;

		if (!audioCtx) {
			audioCtx = new AudioContextClass();
		}
		if (audioCtx.state === 'suspended') {
			audioCtx.resume();
		}

		isPlaying = true;
		noteIndex = 0;

		const step = () => {
			if (!isPlaying) return;
			const note = melody[noteIndex % melody.length];
			playNote(note.freq, note.dur);
			noteIndex++;
		};

		step();
		intervalId = setInterval(step, 420);
	}

	function stopMusic() {
		isPlaying = false;
		if (intervalId) {
			clearInterval(intervalId);
			intervalId = null;
		}
	}

	onDestroy(() => {
		stopMusic();
		if (audioCtx) {
			audioCtx.close().catch(() => {});
		}
	});
</script>

<button
	type="button"
	onclick={toggleMusic}
	aria-label={isPlaying ? 'Pause Christmas music' : 'Play Christmas music'}
	aria-pressed={isPlaying}
	class="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-[#0a2319]/80 px-3.5 py-2 text-xs font-medium text-amber-100 shadow-lg backdrop-blur-md transition hover:border-amber-300/60 hover:bg-[#0f3325] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 sm:text-sm"
>
	{#if isPlaying}
		<svg class="h-4 w-4 text-amber-300" viewBox="0 0 24 24" fill="currentColor">
			<path d="M6 5h4v14H6zm8 0h4v14h-4z" />
		</svg>
		<span>Music On</span>
	{:else}
		<svg class="h-4 w-4 text-amber-300" viewBox="0 0 24 24" fill="currentColor">
			<path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z" />
		</svg>
		<span>Christmas Music</span>
	{/if}
</button>
