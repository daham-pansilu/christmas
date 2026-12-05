import { db } from './firebase';
import type { EventSettings } from '$lib/types';

const DEFAULT_SETTINGS: EventSettings = {
	submissions_open: true,
	closed_message:
		'Thank you for your interest! Our one-day Christmas visitor event has concluded and review submissions are now closed.'
};

export function defaultSettings(): EventSettings {
	return { ...DEFAULT_SETTINGS };
}

/** Reads /event_settings; missing values fall back to the defaults. */
export async function getEventSettings(): Promise<EventSettings> {
	const snapshot = await db().ref('event_settings').get();
	return { ...DEFAULT_SETTINGS, ...(snapshot.val() as Partial<EventSettings> | null) };
}
