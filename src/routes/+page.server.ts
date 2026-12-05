import type { PageServerLoad } from './$types';
import { defaultSettings, getEventSettings } from '$lib/server/settings';

export const load: PageServerLoad = async () => {
	let settings = defaultSettings();
	try {
		settings = await Promise.race([
			getEventSettings(),
			new Promise<ReturnType<typeof defaultSettings>>((_, reject) =>
				setTimeout(() => reject(new Error('Settings fetch timed out')), 3000)
			)
		]);
	} catch (error) {
		console.error('Could not load event settings:', error);
	}

	return {
		submissionsOpen: settings.submissions_open,
		closedMessage: settings.closed_message
	};
};
