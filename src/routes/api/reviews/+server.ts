import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { createAdminClient } from '$lib/server/supabase';

const MAX_IMAGES = 5;
const MAX_FILE_SIZE = 3 * 1024 * 1024; // 3 MB
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

function sanitizeText(input: unknown, maxLength: number): string {
	if (typeof input !== 'string') return '';
	return input.trim().replace(/\s+/g, ' ').slice(0, maxLength);
}

export const POST: RequestHandler = async ({ request }) => {
	try {
		const supabase = createAdminClient();

		// 1. Check One-Day Event Mode status
		const { data: settings, error: settingsError } = await supabase
			.from('event_settings')
			.select('submissions_open, closed_message')
			.eq('id', 1)
			.single();

		if (settingsError) {
			return json({ error: 'Unable to verify event status. Please try again.' }, { status: 500 });
		}

		if (!settings?.submissions_open) {
			return json(
				{ error: settings?.closed_message || 'Review submissions are currently closed.' },
				{ status: 403 }
			);
		}

		// 2. Parse multipart form data
		const formData = await request.formData();
		const visitorName = sanitizeText(formData.get('visitor_name'), 120);
		const overallRating = Number(formData.get('overall_rating'));
		const staffRating = Number(formData.get('staff_rating'));
		const serviceRating = Number(formData.get('service_rating'));
		const reviewMessage =
			typeof formData.get('review_message') === 'string'
				? (formData.get('review_message') as string).trim().slice(0, 2000)
				: '';
		const suggestions =
			typeof formData.get('suggestions') === 'string'
				? (formData.get('suggestions') as string).trim().slice(0, 2000)
				: '';

		// 3. Validate text & rating fields
		if (!visitorName || visitorName.length < 1) {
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

		if (!reviewMessage || reviewMessage.length < 3) {
			return json({ error: 'Please write a short review message.' }, { status: 400 });
		}

		// 4. Validate uploaded photos
		const files = formData
			.getAll('photos')
			.filter((item): item is File => item instanceof File && item.size > 0);

		if (files.length > MAX_IMAGES) {
			return json({ error: `You can upload a maximum of ${MAX_IMAGES} images.` }, { status: 400 });
		}

		for (const file of files) {
			if (!ALLOWED_MIME_TYPES.has(file.type)) {
				return json(
					{ error: `Invalid file type for "${file.name}". Only JPG, JPEG, PNG, and WEBP are allowed.` },
					{ status: 400 }
				);
			}
			if (file.size > MAX_FILE_SIZE) {
				return json(
					{ error: `"${file.name}" exceeds the 3 MB maximum file size.` },
					{ status: 400 }
				);
			}
		}

		// 5. Insert visitor review
		const { data: review, error: insertError } = await supabase
			.from('visitor_reviews')
			.insert({
				visitor_name: visitorName,
				overall_rating: overallRating,
				staff_rating: staffRating,
				service_rating: serviceRating,
				review_message: reviewMessage,
				suggestions
			})
			.select('id')
			.single();

		if (insertError || !review) {
			console.error('Review insert error:', insertError);
			return json({ error: 'Failed to save your review. Please try again.' }, { status: 500 });
		}

		// 6. Upload photos to private Supabase Storage bucket
		const uploadedImages: Array<{
			review_id: string;
			storage_path: string;
			file_name: string;
			file_size: number;
			mime_type: string;
		}> = [];

		for (let i = 0; i < files.length; i++) {
			const file = files[i];
			const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
			const safeBase = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 60);
			const storagePath = `reviews/${review.id}/${Date.now()}-${i}-${safeBase}.${ext}`;

			const arrayBuffer = await file.arrayBuffer();
			const { error: uploadError } = await supabase.storage
				.from('review-photos')
				.upload(storagePath, arrayBuffer, {
					contentType: file.type,
					upsert: false
				});

			if (uploadError) {
				console.error('Photo upload error:', uploadError);
				continue;
			}

			uploadedImages.push({
				review_id: review.id,
				storage_path: storagePath,
				file_name: file.name.slice(0, 120),
				file_size: file.size,
				mime_type: file.type
			});
		}

		if (uploadedImages.length > 0) {
			const { error: imgMetaError } = await supabase
				.from('review_images')
				.insert(uploadedImages);

			if (imgMetaError) {
				console.error('Image metadata insert error:', imgMetaError);
			}
		}

		return json({ success: true, reviewId: review.id }, { status: 201 });
	} catch (err) {
		console.error('Unexpected error in POST /api/reviews:', err);
		return json({ error: 'An unexpected error occurred. Please try again.' }, { status: 500 });
	}
};
