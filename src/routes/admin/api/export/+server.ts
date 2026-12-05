import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '$lib/server/firebase';
import type { VisitorReview } from '$lib/types';

function escapeCsvCell(value: unknown): string {
	let str = String(value ?? '');
	// Neutralize spreadsheet formula injection
	if (/^[=+\-@]/.test(str)) {
		str = `'${str}`;
	}
	return `"${str.replace(/"/g, '""')}"`;
}

export const GET: RequestHandler = async ({ locals, url }) => {
	if (!locals.admin) {
		return json({ error: 'Unauthorized' }, { status: 401 });
	}

	const format = url.searchParams.get('format') === 'json' ? 'json' : 'csv';
	const idsParam = url.searchParams.get('ids')?.trim() ?? '';
	const requestedIds = idsParam
		? new Set(idsParam.split(',').filter((id) => /^[\w-]+$/.test(id)))
		: null;

	const snapshot = await db().ref('visitor_reviews').get();
	const records = (snapshot.val() ?? {}) as Record<string, Omit<VisitorReview, 'id'>>;
	let reviews: VisitorReview[] = Object.entries(records)
		.map(([id, review]) => ({
			...review,
			id,
			suggestions: review.suggestions ?? '',
			status: review.status ?? 'approved'
		}))
		.sort((a, b) => b.created_at.localeCompare(a.created_at));

	if (requestedIds && requestedIds.size > 0) {
		reviews = reviews.filter((r) => requestedIds.has(r.id));
	}

	const dateSlug = new Date().toISOString().slice(0, 10);

	if (format === 'json') {
		const payload = JSON.stringify(
			{
				exported_at: new Date().toISOString(),
				exported_by: locals.admin.email,
				total_records: reviews.length,
				reviews
			},
			null,
			2
		);
		return new Response(payload, {
			headers: {
				'content-type': 'application/json; charset=utf-8',
				'content-disposition': `attachment; filename="christmas-reviews-${dateSlug}.json"`,
				'cache-control': 'no-store'
			}
		});
	}

	const headers = [
		'Review ID',
		'Visitor Name',
		'Overall Rating',
		'Staff Rating',
		'Service Rating',
		'Status',
		'Review Message',
		'Suggestions',
		'Has Photo',
		'Created At'
	];

	const lines = [
		headers.map(escapeCsvCell).join(','),
		...reviews.map((r) =>
			[
				r.id,
				r.visitor_name,
				r.overall_rating,
				r.staff_rating,
				r.service_rating,
				r.status ?? 'approved',
				r.review_message,
				r.suggestions,
				r.photo_url ? 'Yes' : 'No',
				r.created_at
			]
				.map(escapeCsvCell)
				.join(',')
		)
	];

	return new Response(lines.join('\r\n'), {
		headers: {
			'content-type': 'text/csv; charset=utf-8',
			'content-disposition': `attachment; filename="christmas-reviews-${dateSlug}.csv"`,
			'cache-control': 'no-store'
		}
	});
};
