import type { Handle } from '@sveltejs/kit/hooks';
import { adminAuth, isAdminEmail, SESSION_COOKIE } from '$lib/server/firebase';

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.admin = null;

	const sessionCookie = event.cookies.get(SESSION_COOKIE);
	if (sessionCookie) {
		try {
			const decoded = await adminAuth().verifySessionCookie(sessionCookie, true);
			if (isAdminEmail(decoded.email)) {
				event.locals.admin = { email: decoded.email! };
			}
		} catch {
			event.cookies.delete(SESSION_COOKIE, { path: '/' });
		}
	}

	return resolve(event);
};
