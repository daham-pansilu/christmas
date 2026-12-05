import { defineEnvVars } from '@sveltejs/kit/env';

// All values are optional here so the visitor page still loads before Firebase is configured.
const optional = (value: string | undefined) => value ?? '';

export const variables = defineEnvVars({
	FIREBASE_PROJECT_ID: { schema: optional },
	FIREBASE_CLIENT_EMAIL: { schema: optional },
	FIREBASE_PRIVATE_KEY: { schema: optional },
	FIREBASE_DATABASE_URL: { schema: optional },
	FIREBASE_WEB_API_KEY: { schema: optional },
	ADMIN_EMAILS: { schema: optional, description: 'Comma-separated emails allowed into /admin' }
});
