import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db, SESSION_COOKIE } from '$lib/server/firebase';
import { getEventSettings } from '$lib/server/settings';
import type { ReviewStats, VisitorReview } from '$lib/types';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.admin) {
		throw redirect(303, '/admin/login');
	}

	const eventSettings = await getEventSettings();

	const snapshot = await db().ref('visitor_reviews').get();
	const records = (snapshot.val() ?? {}) as Record<string, Omit<VisitorReview, 'id'>>;
	const reviews: VisitorReview[] = Object.entries(records)
		.map(([id, review]) => ({ ...review, id, suggestions: review.suggestions ?? '' }))
		.sort((a, b) => b.created_at.localeCompare(a.created_at));

	const totalReviews = reviews.length;
	const average = (pick: (r: VisitorReview) => number) =>
		totalReviews > 0
			? Number((reviews.reduce((acc, r) => acc + pick(r), 0) / totalReviews).toFixed(2))
			: 0;

	const stats: ReviewStats = {
		totalReviews,
		avgOverall: average((r) => r.overall_rating),
		avgStaff: average((r) => r.staff_rating),
		avgService: average((r) => r.service_rating)
	};

	return {
		userEmail: locals.admin.email,
		eventSettings,
		reviews,
		stats
	};
};

export const actions: Actions = {
	toggleEvent: async ({ request, locals }) => {
		if (!locals.admin) return fail(401, { error: 'Unauthorized' });

		const formData = await request.formData();
		const submissionsOpen = formData.get('submissions_open') === 'true';
		const closedMessage = String(formData.get('closed_message') ?? '').trim().slice(0, 500);

		try {
			await db()
				.ref('event_settings')
				.update({
					submissions_open: submissionsOpen,
					...(closedMessage ? { closed_message: closedMessage } : {}),
					updated_at: new Date().toISOString()
				});
		} catch (error) {
			console.error('Event status update error:', error);
			return fail(500, { error: 'Failed to update event status.' });
		}

		return { success: true };
	},

	deleteReview: async ({ request, locals }) => {
		if (!locals.admin) return fail(401, { error: 'Unauthorized' });

		const formData = await request.formData();
		const reviewId = String(formData.get('review_id') ?? '').trim();
		// Push keys only contain these characters; this also blocks nested database paths.
		if (!/^[\w-]+$/.test(reviewId)) return fail(400, { error: 'Invalid review ID.' });

		try {
			await db().ref('visitor_reviews').child(reviewId).remove();
		} catch (error) {
			console.error('Review delete error:', error);
			return fail(500, { error: 'Failed to delete review.' });
		}

		return { success: true };
	},

	logout: async ({ cookies }) => {
		cookies.delete(SESSION_COOKIE, { path: '/' });
		throw redirect(303, '/admin/login');
	}
};
