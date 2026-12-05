import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/firebase';

export const GET: RequestHandler = async ({ locals, params, url }) => {
	if (!locals.admin) {
		return json({ error: 'Unauthorized' }, { status: 401 });
	}

	const reviewId = params.id?.trim() ?? '';
	if (!/^[\w-]+$/.test(reviewId)) {
		return json({ error: 'Invalid review ID.' }, { status: 400 });
	}

	const snapshot = await db().ref('visitor_reviews').child(reviewId).child('photo_url').get();
	const photoUrl = snapshot.val();
	if (typeof photoUrl !== 'string' || !photoUrl) {
		return json({ error: 'Photo not found.' }, { status: 404 });
	}

	const download = url.searchParams.get('download') === '1';

	if (photoUrl.startsWith('data:image/')) {
		const match = /^data:(image\/[\w+.-]+);base64,(.+)$/.exec(photoUrl);
		if (!match) {
			return json({ error: 'Invalid image encoding.' }, { status: 422 });
		}
		const mime = match[1];
		const ext = mime.split('/')[1]?.replace('jpeg', 'jpg') || 'jpg';
		const buffer = Buffer.from(match[2], 'base64');
		return new Response(buffer, {
			headers: {
				'content-type': mime,
				'cache-control': 'private, no-store',
				...(download
					? { 'content-disposition': `attachment; filename="review-${reviewId}-photo.${ext}"` }
					: {})
			}
		});
	}

	// Remote HTTPS photo URL: fetch server-side and stream cleanly
	if (photoUrl.startsWith('https://')) {
		const upstream = await fetch(photoUrl);
		if (!upstream.ok) {
			return json({ error: 'Could not retrieve photo.' }, { status: 502 });
		}
		const contentType = upstream.headers.get('content-type') ?? 'image/jpeg';
		const buffer = Buffer.from(await upstream.arrayBuffer());
		return new Response(buffer, {
			headers: {
				'content-type': contentType,
				'cache-control': 'private, no-store',
				...(download
					? { 'content-disposition': `attachment; filename="review-${reviewId}-photo.jpg"` }
					: {})
			}
		});
	}

	return json({ error: 'Unsupported photo format.' }, { status: 422 });
};
