
import type { Handle } from '@sveltejs/kit';
import { createSSRClient } from '$lib/server/supabase';

export const handle: Handle = async ({ event, resolve }) => {
	try {
		event.locals.supabase = createSSRClient(event.cookies);
	} catch (error) {
		console.error('Supabase initialization failed:', error);

		event.locals.safeGetSession = async () => ({
			session: null,
			user: null
		});

		return resolve(event);
	}

	event.locals.safeGetSession = async () => {
		const {
			data: { session },
			error: sessionError
		} = await event.locals.supabase.auth.getSession();

		if (sessionError || !session) {
			return {
				session: null,
				user: null
			};
		}

		const {
			data: { user },
			error
		} = await event.locals.supabase.auth.getUser();

		if (error || !user) {
			return {
				session: null,
				user: null
			};
		}

		return {
			session,
			user
		};
	};

	return resolve(event, {
		filterSerializedResponseHeaders(name) {
			return (
				name === 'content-range' ||
				name === 'x-supabase-api-version'
			);
		}
	});
};
