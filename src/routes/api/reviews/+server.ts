import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/firebase';
import { getEventSettings } from '$lib/server/settings';

function sanitizeText(input: unknown, maxLength: number): string {
	if (typeof input !== 'string') return '';
	return input.trim().slice(0, maxLength);
}

function sanitizePhotoUrl(input: unknown): string {
	if (typeof input !== 'string') return '';
	const trimmed = input.trim();
	if (!trimmed) return '';
	// Allow safe base64 image data URLs (up to ~1.5MB) or https URLs
	if (trimmed.startsWith('data:image/') && trimmed.length <= 2_000_000) {
		return trimmed;
	}
	if (trimmed.startsWith('https://') && trimmed.length <= 1000) {
		return trimmed;
	}
	return '';
}

export const POST: RequestHandler = async ({ request }) => {
	try {
		// 1. Check One-Day Event Mode status
		const settings = await getEventSettings();
		if (!settings.submissions_open) {
			return json({ error: settings.closed_message }, { status: 403 });
		}

		// 2. Parse JSON body
		const body = await request.json().catch(() => null);
		if (!body || typeof body !== 'object') {
			return json({ error: 'Invalid request.' }, { status: 400 });
		}

		const visitorName = sanitizeText(body.visitor_name, 120).replace(/\s+/g, ' ');
		const overallRating = Number(body.overall_rating);
		const staffRating = Number(body.staff_rating);
		const serviceRating = Number(body.service_rating);
		const reviewMessage = sanitizeText(body.review_message, 2000);
		const suggestions = sanitizeText(body.suggestions, 2000);
		const photoUrl = sanitizePhotoUrl(body.photo_url);

		// 3. Validate text & rating fields
		if (!visitorName) {
			return json({ error: 'Please enter your name.' }, { status: 400 });
		}

		const ratings = [
			{ name: 'Overall Experience Rating', val: overallRating },
			{ name: 'Staff Friendliness Rating', val: staffRating },
			{ name: 'Service Quality Rating', val: serviceRating }
		];

		for (const r of ratings) {
			if (!Number.isInteger(r.val) || r.val < 1 || r.val > 5) {
				return json({ error: `Please provide a valid ${r.name} (1–5 stars).` }, { status: 400 });
			}
		}

		if (reviewMessage.length < 3) {
			return json({ error: 'Please write a short review message.' }, { status: 400 });
		}

		// 4. Save to Realtime Database
		const ref = db().ref('visitor_reviews').push();
		await ref.set({
			visitor_name: visitorName,
			overall_rating: overallRating,
			staff_rating: staffRating,
			service_rating: serviceRating,
			review_message: reviewMessage,
			suggestions,
			...(photoUrl ? { photo_url: photoUrl } : {}),
			status: 'pending',
			created_at: new Date().toISOString()
		});

		return json({ success: true, reviewId: ref.key }, { status: 201 });
	} catch (err) {
		console.error('Unexpected error in POST /api/reviews:', err);
		return json({ error: 'Failed to save your review. Please try again.' }, { status: 500 });
	}
};
