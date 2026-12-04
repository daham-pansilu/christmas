import type { PageServerLoad } from './$types';
import { createAdminClient } from '$lib/server/supabase';

export const load: PageServerLoad = async () => {
	try {
		const supabase = createAdminClient();
		const { data } = await supabase
			.from('event_settings')
			.select('submissions_open, closed_message')
			.eq('id', 1)
			.single();

		return {
			submissionsOpen: data?.submissions_open ?? true,
			closedMessage:
				data?.closed_message ??
				'Thank you for your interest! Our one-day Christmas visitor event has concluded and review submissions are now closed.'
		};
	} catch {
		return {
			submissionsOpen: true,
			closedMessage:
				'Thank you for your interest! Our one-day Christmas visitor event has concluded and review submissions are now closed.'
		};
	}
};
