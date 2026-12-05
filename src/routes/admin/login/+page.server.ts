import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { FIREBASE_WEB_API_KEY } from '$app/env/private';
import { adminAuth, isAdminEmail, SESSION_COOKIE, SESSION_MAX_AGE_MS } from '$lib/server/firebase';

export const load: PageServerLoad = async ({ locals }) => {
	if (locals.admin) {
		throw redirect(303, '/admin');
	}
	return {};
};

export const actions: Actions = {
	login: async ({ request, cookies, fetch }) => {
		const formData = await request.formData();
		const email = String(formData.get('email') ?? '').trim();
		const password = String(formData.get('password') ?? '');

		if (!email || !password) {
			return fail(400, { error: 'Please enter both email and password.', email });
		}

		try {
			const response = await fetch(
				`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${FIREBASE_WEB_API_KEY}`,
				{
					method: 'POST',
					headers: { 'content-type': 'application/json' },
					body: JSON.stringify({ email, password, returnSecureToken: true })
				}
			);

			if (!response.ok || !isAdminEmail(email)) {
				return fail(401, { error: 'Invalid email or password.', email });
			}

			const { idToken } = await response.json();
			const sessionCookie = await adminAuth().createSessionCookie(idToken, {
				expiresIn: SESSION_MAX_AGE_MS
			});

			cookies.set(SESSION_COOKIE, sessionCookie, {
				path: '/',
				httpOnly: true,
				sameSite: 'lax',
				maxAge: SESSION_MAX_AGE_MS / 1000
			});
		} catch (error) {
			console.error('Admin login error:', error);
			return fail(500, { error: 'Sign-in is unavailable. Check the Firebase configuration.', email });
		}

		throw redirect(303, '/admin');
	}
};
