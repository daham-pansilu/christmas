import type { PageServerLoad } from './$types';
import { defaultSettings, getEventSettings } from '$lib/server/settings';

export const load: PageServerLoad = async () => {
	let settings = defaultSettings();
	try {
		settings = await getEventSettings();
	} catch (error) {
		console.error('Could not load event settings:', error);
	}

	return {
		submissionsOpen: settings.submissions_open,
		closedMessage: settings.closed_message
	};
};
