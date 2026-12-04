import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { createAdminClient } from '$lib/server/supabase';
import type { EventSettings, ReviewStats, VisitorReview } from '$lib/types';

export const load: PageServerLoad = async ({ locals }) => {
	const { session, user } = await locals.safeGetSession();
	if (!session || !user) {
		throw redirect(303, '/admin/login');
	}

	const adminClient = createAdminClient();

	// 1. Load Event Settings
	const { data: settingsData } = await adminClient
		.from('event_settings')
		.select('*')
		.eq('id', 1)
		.single();

	const eventSettings: EventSettings = settingsData ?? {
		id: 1,
		submissions_open: true,
		closed_message:
			'Thank you for your interest! Our one-day Christmas visitor event has concluded and review submissions are now closed.',
		updated_at: new Date().toISOString()
	};

	// 2. Load Visitor Reviews with Images
	const { data: reviewsData, error: reviewsError } = await adminClient
		.from('visitor_reviews')
		.select('*, review_images(*)')
		.order('created_at', { ascending: false });

	if (reviewsError) {
		console.error('Error loading reviews:', reviewsError);
	}

	const reviews: VisitorReview[] = (reviewsData as VisitorReview[]) ?? [];

	// 3. Generate signed URLs for private storage photos
	for (const review of reviews) {
		if (review.review_images && review.review_images.length > 0) {
			for (const img of review.review_images) {
				const { data: signed } = await adminClient.storage
					.from('review-photos')
					.createSignedUrl(img.storage_path, 3600);
				if (signed?.signedUrl) {
					img.signed_url = signed.signedUrl;
				}
			}
		}
	}

	// 4. Compute Statistics
	const totalReviews = reviews.length;
	const stats: ReviewStats = {
		totalReviews,
		avgOverall:
			totalReviews > 0
				? Number((reviews.reduce((acc, r) => acc + r.overall_rating, 0) / totalReviews).toFixed(2))
				: 0,
		avgStaff:
			totalReviews > 0
				? Number((reviews.reduce((acc, r) => acc + r.staff_rating, 0) / totalReviews).toFixed(2))
				: 0,
		avgService:
			totalReviews > 0
				? Number((reviews.reduce((acc, r) => acc + r.service_rating, 0) / totalReviews).toFixed(2))
				: 0
	};

	return {
		userEmail: user.email ?? 'Admin',
		eventSettings,
		reviews,
		stats
	};
};

export const actions: Actions = {
	toggleEvent: async ({ request, locals }) => {
		const { session } = await locals.safeGetSession();
		if (!session) return fail(401, { error: 'Unauthorized' });

		const formData = await request.formData();
		const submissionsOpen = formData.get('submissions_open') === 'true';
		const closedMessage = String(formData.get('closed_message') ?? '').trim().slice(0, 500);

		const adminClient = createAdminClient();
		const { error } = await adminClient
			.from('event_settings')
			.update({
				submissions_open: submissionsOpen,
				...(closedMessage ? { closed_message: closedMessage } : {}),
				updated_at: new Date().toISOString()
			})
			.eq('id', 1);

		if (error) {
			return fail(500, { error: 'Failed to update event status.' });
		}

		return { success: true };
	},

	deleteReview: async ({ request, locals }) => {
		const { session } = await locals.safeGetSession();
		if (!session) return fail(401, { error: 'Unauthorized' });

		const formData = await request.formData();
		const reviewId = String(formData.get('review_id') ?? '').trim();
		if (!reviewId) return fail(400, { error: 'Missing review ID.' });

		const adminClient = createAdminClient();

		// Fetch associated images to delete from storage
		const { data: images } = await adminClient
			.from('review_images')
			.select('storage_path')
			.eq('review_id', reviewId);

		if (images && images.length > 0) {
			const paths = images.map((img) => img.storage_path);
			await adminClient.storage.from('review-photos').remove(paths);
		}

		const { error } = await adminClient.from('visitor_reviews').delete().eq('id', reviewId);
		if (error) {
			return fail(500, { error: 'Failed to delete review.' });
		}

		return { success: true };
	},

	logout: async ({ locals }) => {
		await locals.supabase.auth.signOut();
		throw redirect(303, '/admin/login');
	}
};
