import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { env as privateEnv } from '$env/dynamic/private';
import { env as publicEnv } from '$env/dynamic/public';
import type { Cookies } from '@sveltejs/kit';

function getSupabaseUrl(): string {
	return privateEnv.SUPABASE_URL || publicEnv.PUBLIC_SUPABASE_URL || '';
}

function getPublishableKey(): string {
	return privateEnv.SUPABASE_PUBLISHABLE_KEY || publicEnv.PUBLIC_SUPABASE_PUBLISHABLE_KEY || '';
}

/**
 * Server-only Supabase admin client using SUPABASE_SECRET_KEY.
 * NEVER import this file in client-side code.
 */
export function createAdminClient() {
	const url = getSupabaseUrl();
	const secretKey = privateEnv.SUPABASE_SECRET_KEY;

	if (!url || !secretKey) {
		throw new Error('Missing SUPABASE_URL or SUPABASE_SECRET_KEY environment variables.');
	}

	return createClient(url, secretKey, {
		auth: {
			autoRefreshToken: false,
			persistSession: false
		}
	});
}

/**
 * SSR Supabase client bound to request cookies for authenticated admin sessions.
 */
export function createSSRClient(cookies: Cookies) {
	const url = getSupabaseUrl();
	const key = getPublishableKey();

	return createServerClient(url, key, {
		cookies: {
			getAll: () => cookies.getAll(),
			setAll: (cookiesToSet) => {
				cookiesToSet.forEach(({ name, value, options }) => {
					cookies.set(name, value, { ...options, path: '/' });
				});
			}
		}
	});
}
