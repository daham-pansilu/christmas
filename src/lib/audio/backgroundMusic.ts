const AUDIO_SRC = '/audio/christmas-instrumental.wav';
const TARGET_VOLUME = 0.35;

declare global {
	interface Window {
		__christmasBgAudio?: HTMLAudioElement;
		__christmasBgController?: {
			initialized: boolean;
			isPlaying: boolean;
			attemptInFlight: boolean;
			unlockAttached: boolean;
		};
	}
}

const UNLOCK_EVENTS = ['pointerdown', 'keydown', 'touchstart', 'click'] as const;

function getController() {
	if (!window.__christmasBgController) {
		window.__christmasBgController = {
			initialized: false,
			isPlaying: false,
			attemptInFlight: false,
			unlockAttached: false
		};
	}
	return window.__christmasBgController;
}

function getOrCreateAudio(): HTMLAudioElement {
	if (window.__christmasBgAudio) {
		return window.__christmasBgAudio;
	}

	const audio = new Audio();
	audio.src = AUDIO_SRC;
	audio.preload = 'auto';
	audio.loop = true;
	audio.volume = TARGET_VOLUME;

	const ctrl = getController();

	audio.addEventListener('playing', () => {
		ctrl.isPlaying = true;
		detachUnlockListeners();
	});

	audio.addEventListener('pause', () => {
		ctrl.isPlaying = false;
	});

	audio.addEventListener('waiting', () => {
		// Buffer seamlessly; native HTMLAudioElement resumes automatically when buffered
	});

	audio.addEventListener('stalled', () => {
		if (audio.readyState < 2 && !audio.error) {
			audio.load();
		}
	});

	audio.addEventListener('error', () => {
		ctrl.isPlaying = false;
		ctrl.attemptInFlight = false;
	});

	window.__christmasBgAudio = audio;
	return audio;
}

function onUnlockInteraction() {
	startBackgroundMusic();
}

function attachUnlockListeners() {
	const ctrl = getController();
	if (ctrl.unlockAttached) return;
	ctrl.unlockAttached = true;

	for (const ev of UNLOCK_EVENTS) {
		window.addEventListener(ev, onUnlockInteraction, { passive: true });
	}
}

function detachUnlockListeners() {
	const ctrl = getController();
	if (!ctrl.unlockAttached) return;
	ctrl.unlockAttached = false;

	for (const ev of UNLOCK_EVENTS) {
		window.removeEventListener(ev, onUnlockInteraction);
	}
}

export async function startBackgroundMusic(): Promise<void> {
	if (typeof window === 'undefined') return;

	const ctrl = getController();
	const audio = getOrCreateAudio();

	// Never restart or call play() again if already playing or in flight
	if (!audio.paused || ctrl.isPlaying || ctrl.attemptInFlight) {
		return;
	}

	ctrl.attemptInFlight = true;
	try {
		await audio.play();
		ctrl.isPlaying = true;
		detachUnlockListeners();
	} catch {
		// Browser autoplay blocked: wait cleanly for first permitted user interaction
		attachUnlockListeners();
	} finally {
		ctrl.attemptInFlight = false;
	}
}

export function initPersistentBackgroundMusic(): void {
	if (typeof window === 'undefined') return;
	const ctrl = getController();
	if (ctrl.initialized) {
		// Already initialized across navigation; ensure audio keeps running without restarting
		const audio = getOrCreateAudio();
		if (audio.paused && !ctrl.attemptInFlight) {
			startBackgroundMusic();
		}
		return;
	}

	ctrl.initialized = true;
	getOrCreateAudio();
	startBackgroundMusic();
}
