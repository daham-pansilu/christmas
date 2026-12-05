// Subtle, optional Web Audio API sound effects
const SOUND_PREF_KEY = 'christmas_sfx_enabled';

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
	if (typeof window === 'undefined') return null;
	if (!audioCtx) {
		const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
		if (Ctx) audioCtx = new Ctx();
	}
	if (audioCtx && audioCtx.state === 'suspended') {
		audioCtx.resume().catch(() => {});
	}
	return audioCtx;
}

export function isSoundEnabled(): boolean {
	if (typeof window === 'undefined') return true;
	const saved = localStorage.getItem(SOUND_PREF_KEY);
	return saved === null ? true : saved === 'true';
}

export function setSoundEnabled(enabled: boolean): void {
	if (typeof window === 'undefined') return;
	localStorage.setItem(SOUND_PREF_KEY, String(enabled));
}

function playTone(freq: number, duration: number, type: OscillatorType = 'sine', volume = 0.06, delay = 0) {
	if (!isSoundEnabled()) return;
	const ctx = getContext();
	if (!ctx) return;

	const now = ctx.currentTime + delay;
	const osc = ctx.createOscillator();
	const gain = ctx.createGain();

	osc.type = type;
	osc.frequency.setValueAtTime(freq, now);

	gain.gain.setValueAtTime(0.0001, now);
	gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
	gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

	osc.connect(gain);
	gain.connect(ctx.destination);

	osc.start(now);
	osc.stop(now + duration + 0.02);
}

export function playClickSound() {
	playTone(660, 0.07, 'sine', 0.035);
}

export function playOrnamentSound() {
	playTone(880, 0.14, 'triangle', 0.05, 0);
	playTone(1174.66, 0.18, 'sine', 0.045, 0.06);
}

export function playGiftOpenSound() {
	playTone(523.25, 0.14, 'triangle', 0.05, 0);
	playTone(659.25, 0.14, 'triangle', 0.05, 0.08);
	playTone(783.99, 0.18, 'triangle', 0.055, 0.16);
	playTone(1046.5, 0.35, 'sine', 0.06, 0.24);
}

export function playSuccessFanfare() {
	const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
	notes.forEach((n, i) => {
		playTone(n, 0.28, 'sine', 0.05, i * 0.08);
	});
}
