import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getDatabase } from 'firebase-admin/database';
import {
	ADMIN_EMAILS,
	FIREBASE_CLIENT_EMAIL,
	FIREBASE_DATABASE_URL,
	FIREBASE_PRIVATE_KEY,
	FIREBASE_PROJECT_ID
} from '$app/env/private';

export const SESSION_COOKIE = '__session';
export const SESSION_MAX_AGE_MS = 5 * 24 * 60 * 60 * 1000; // 5 days

function getFirebaseApp() {
	const existing = getApps()[0];
	if (existing) return existing;

	if (!FIREBASE_PROJECT_ID || !FIREBASE_CLIENT_EMAIL || !FIREBASE_PRIVATE_KEY || !FIREBASE_DATABASE_URL) {
		throw new Error('Missing Firebase environment variables. See .env.example.');
	}

	return initializeApp({
		credential: cert({
			projectId: FIREBASE_PROJECT_ID,
			clientEmail: FIREBASE_CLIENT_EMAIL,
			// .env files keep the key on one line with literal "\n" sequences
			// Also tolerate surrounding quotes or a trailing comma pasted from the JSON file
			privateKey: FIREBASE_PRIVATE_KEY.trim()
				.replace(/^"|",?$/g, '')
				.replace(/\\n/g, '\n')
		}),
		databaseURL: FIREBASE_DATABASE_URL.trim()
	});
}

/**
 * Server-only Realtime Database handle. The Admin SDK bypasses security rules.
 */
export function db() {
	return getDatabase(getFirebaseApp());
}

export function adminAuth() {
	return getAuth(getFirebaseApp());
}

export function isAdminEmail(email: string | undefined): boolean {
	if (!email) return false;
	return ADMIN_EMAILS.split(',')
		.map((entry) => entry.trim().toLowerCase())
		.includes(email.toLowerCase());
}
