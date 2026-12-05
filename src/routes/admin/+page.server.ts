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
		.map(([id, review]) => ({
			...review,
			id,
			suggestions: review.suggestions ?? '',
			status: review.status ?? 'approved'
		}))
		.sort((a, b) => b.created_at.localeCompare(a.created_at));

	const totalReviews = reviews.length;
	const average = (pick: (r: VisitorReview) => number) =>
		totalReviews > 0
			? Number((reviews.reduce((acc, r) => acc + pick(r), 0) / totalReviews).toFixed(2))
			: 0;

	const now = new Date();
	const todayIso = now.toISOString().slice(0, 10);
	const weekAgoMs = now.getTime() - 7 * 24 * 60 * 60 * 1000;

	const ratingDistribution: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
	let reviewsToday = 0;
	let reviewsThisWeek = 0;

	for (const r of reviews) {
		const rating = Math.min(5, Math.max(1, Math.round(r.overall_rating))) as 1 | 2 | 3 | 4 | 5;
		ratingDistribution[rating] += 1;

		if (r.created_at?.slice(0, 10) === todayIso) {
			reviewsToday += 1;
		}
		const ts = Date.parse(r.created_at);
		if (!Number.isNaN(ts) && ts >= weekAgoMs) {
			reviewsThisWeek += 1;
		}
	}

	const stats: ReviewStats = {
		totalReviews,
		avgOverall: average((r) => r.overall_rating),
		avgStaff: average((r) => r.staff_rating),
		avgService: average((r) => r.service_rating),
		totalPhotos: reviews.filter((r) => Boolean(r.photo_url)).length,
		fiveStarCount: ratingDistribution[5],
		reviewsToday,
		reviewsThisWeek,
		ratingDistribution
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

	moderateReview: async ({ request, locals }) => {
		if (!locals.admin) return fail(401, { error: 'Unauthorized' });

		const formData = await request.formData();
		const reviewId = String(formData.get('review_id') ?? '').trim();
		const status = String(formData.get('status') ?? '').trim();
		if (!/^[\w-]+$/.test(reviewId)) return fail(400, { error: 'Invalid review ID.' });
		if (status !== 'approved' && status !== 'rejected' && status !== 'pending') {
			return fail(400, { error: 'Invalid status.' });
		}

		try {
			await db().ref('visitor_reviews').child(reviewId).update({ status });
		} catch (error) {
			console.error('Review moderation error:', error);
			return fail(500, { error: 'Failed to update review status.' });
		}

		return { success: true };
	},

	deleteReview: async ({ request, locals }) => {
		if (!locals.admin) return fail(401, { error: 'Unauthorized' });

		const formData = await request.formData();
		const reviewId = String(formData.get('review_id') ?? '').trim();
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
