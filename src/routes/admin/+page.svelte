<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageData } from './$types';
	import type { VisitorReview } from '$lib/types';

	let { data }: { data: PageData } = $props();

	let searchQuery = $state('');
	let ratingFilter = $state('all');
	let dateFilter = $state('');
	let selectedReview = $state<VisitorReview | null>(null);
	let closedMessageInput = $derived(data.eventSettings.closed_message);

	const filteredReviews = $derived(
		data.reviews.filter((review) => {
			const matchesSearch =
				!searchQuery.trim() ||
				review.visitor_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
				review.review_message.toLowerCase().includes(searchQuery.toLowerCase()) ||
				review.suggestions.toLowerCase().includes(searchQuery.toLowerCase());

			const matchesRating =
				ratingFilter === 'all' || review.overall_rating === Number(ratingFilter);

			const matchesDate =
				!dateFilter || review.created_at.slice(0, 10) === dateFilter;

			return matchesSearch && matchesRating && matchesDate;
		})
	);

	function exportCSV() {
		const headers = [
			'ID',
			'Visitor Name',
			'Overall Rating',
			'Staff Rating',
			'Service Rating',
			'Review Message',
			'Suggestions',
			'Photo Count',
			'Photo Paths',
			'Created At'
		];

		const escapeCSV = (val: unknown) => {
			const str = String(val ?? '').replace(/"/g, '""');
			return `"${str}"`;
		};

		const rows = filteredReviews.map((r) => [
			r.id,
			r.visitor_name,
			r.overall_rating,
			r.staff_rating,
			r.service_rating,
			r.review_message,
			r.suggestions,
			r.review_images?.length ?? 0,
			(r.review_images ?? []).map((img) => img.storage_path).join(' | '),
			r.created_at
		]);

		const csvContent = [
			headers.map(escapeCSV).join(','),
			...rows.map((row) => row.map(escapeCSV).join(','))
		].join('\n');

		const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = `pannipitiya-christmas-reviews-${new Date().toISOString().slice(0, 10)}.csv`;
		link.click();
		URL.revokeObjectURL(url);
	}

	function formatDate(iso: string) {
		return new Date(iso).toLocaleString(undefined, {
			dateStyle: 'medium',
			timeStyle: 'short'
		});
	}
</script>

<svelte:head>
	<title>Admin Dashboard — Pannipitiya Team</title>
</svelte:head>

<div class="min-h-screen bg-gradient-to-b from-[#04100c] via-[#071e15] to-[#0a261b] px-4 py-6 text-white sm:px-6 lg:px-8">
	<div class="mx-auto max-w-6xl space-y-6">
		<!-- Top Header -->
		<header class="glass-card flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
			<div>
				<p class="text-xs font-semibold tracking-wider text-amber-300 uppercase">Pannipitiya Team</p>
				<h1 class="font-display text-2xl font-bold text-white sm:text-3xl">
					Christmas Event Admin Dashboard
				</h1>
				<p class="text-xs text-emerald-200/70">Signed in as {data.userEmail}</p>
			</div>

			<div class="flex flex-wrap items-center gap-3">
				<a
					href="/"
					class="rounded-full border border-emerald-200/20 px-4 py-2 text-xs font-medium text-emerald-100 transition hover:border-amber-300/40 hover:bg-white/5"
				>
					View Visitor Site
				</a>
				<form method="POST" action="?/logout">
					<button
						type="submit"
						class="rounded-full border border-red-400/30 bg-red-950/50 px-4 py-2 text-xs font-medium text-red-200 transition hover:bg-red-900/60"
					>
						Sign Out
					</button>
				</form>
			</div>
		</header>

		<!-- Statistics Cards -->
		<section class="grid grid-cols-2 gap-4 lg:grid-cols-4">
			<div class="glass-card rounded-2xl p-5">
				<p class="text-xs font-medium text-emerald-200/75">Total Reviews</p>
				<p class="mt-2 text-3xl font-bold text-amber-300">{data.stats.totalReviews}</p>
			</div>
			<div class="glass-card rounded-2xl p-5">
				<p class="text-xs font-medium text-emerald-200/75">Avg Overall Rating</p>
				<p class="mt-2 text-3xl font-bold text-white">
					{data.stats.avgOverall} <span class="text-base text-amber-400">★</span>
				</p>
			</div>
			<div class="glass-card rounded-2xl p-5">
				<p class="text-xs font-medium text-emerald-200/75">Avg Staff Friendliness</p>
				<p class="mt-2 text-3xl font-bold text-white">
					{data.stats.avgStaff} <span class="text-base text-amber-400">★</span>
				</p>
			</div>
			<div class="glass-card rounded-2xl p-5">
				<p class="text-xs font-medium text-emerald-200/75">Avg Service Quality</p>
				<p class="mt-2 text-3xl font-bold text-white">
					{data.stats.avgService} <span class="text-base text-amber-400">★</span>
				</p>
			</div>
		</section>

		<!-- One-Day Event Mode Control -->
		<section class="glass-card rounded-2xl p-5">
			<div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
				<div>
					<h2 class="text-lg font-semibold text-amber-200">One-Day Event Mode</h2>
					<p class="text-xs text-emerald-200/75">
						Control whether visitors can submit new reviews. Closing submissions preserves all collected data.
					</p>
				</div>
				<span
					class="inline-flex w-fit items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold {data.eventSettings.submissions_open
						? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40'
						: 'bg-red-500/20 text-red-300 ring-1 ring-red-400/40'}"
				>
					<span class="h-2 w-2 rounded-full {data.eventSettings.submissions_open ? 'bg-emerald-400' : 'bg-red-400'}"></span>
					{data.eventSettings.submissions_open ? 'Submissions Open' : 'Submissions Closed'}
				</span>
			</div>

			<form method="POST" action="?/toggleEvent" use:enhance class="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
				<div class="flex-1">
					<label for="closed_message" class="block text-xs font-medium text-emerald-200/80">
						Event-Ended Message (shown when closed)
					</label>
					<input
						id="closed_message"
						name="closed_message"
						type="text"
						bind:value={closedMessageInput}
						class="mt-1 w-full rounded-xl border border-emerald-200/20 bg-black/30 px-3.5 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
					/>
				</div>
				<input
					type="hidden"
					name="submissions_open"
					value={data.eventSettings.submissions_open ? 'false' : 'true'}
				/>
				<button
					type="submit"
					class="rounded-xl px-5 py-2.5 text-sm font-semibold transition {data.eventSettings.submissions_open
						? 'bg-red-600 text-white hover:bg-red-500'
						: 'bg-emerald-600 text-white hover:bg-emerald-500'}"
				>
					{data.eventSettings.submissions_open ? 'Close Submissions' : 'Reopen Submissions'}
				</button>
			</form>
		</section>

		<!-- Filters & Export -->
		<section class="glass-card flex flex-col gap-3 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between">
			<div class="flex flex-1 flex-wrap items-center gap-3">
				<input
					type="search"
					bind:value={searchQuery}
					placeholder="Search name, review, or suggestions..."
					class="w-full rounded-xl border border-emerald-200/20 bg-black/30 px-3.5 py-2 text-sm text-white placeholder-emerald-200/40 focus:border-amber-400 focus:outline-none sm:w-64"
				/>
				<select
					bind:value={ratingFilter}
					class="rounded-xl border border-emerald-200/20 bg-[#071f16] px-3.5 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
				>
					<option value="all">All Ratings</option>
					<option value="5">5 Stars</option>
					<option value="4">4 Stars</option>
					<option value="3">3 Stars</option>
					<option value="2">2 Stars</option>
					<option value="1">1 Star</option>
				</select>
				<input
					type="date"
					bind:value={dateFilter}
					class="rounded-xl border border-emerald-200/20 bg-[#071f16] px-3.5 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
				/>
			</div>

			<button
				type="button"
				onclick={exportCSV}
				class="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-emerald-950 transition hover:bg-amber-300"
			>
				Export CSV ({filteredReviews.length})
			</button>
		</section>

		<!-- Reviews List -->
		<section class="space-y-4">
			{#if filteredReviews.length === 0}
				<div class="glass-card rounded-2xl p-10 text-center text-sm text-emerald-200/70">
					No reviews match your current filters.
				</div>
			{:else}
				{#each filteredReviews as review (review.id)}
					<article class="glass-card rounded-2xl p-5">
						<div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
							<div>
								<h3 class="text-lg font-semibold text-amber-200">{review.visitor_name}</h3>
								<p class="text-xs text-emerald-200/60">{formatDate(review.created_at)}</p>
							</div>
							<div class="flex flex-wrap items-center gap-2 text-xs">
								<span class="rounded-full bg-amber-400/15 px-3 py-1 text-amber-200">
									Overall: {review.overall_rating}★
								</span>
								<span class="rounded-full bg-emerald-400/15 px-3 py-1 text-emerald-200">
									Staff: {review.staff_rating}★
								</span>
								<span class="rounded-full bg-emerald-400/15 px-3 py-1 text-emerald-200">
									Service: {review.service_rating}★
								</span>
							</div>
						</div>

						<p class="mt-3 text-sm leading-relaxed text-white/90">{review.review_message}</p>

						{#if review.suggestions}
							<div class="mt-3 rounded-xl bg-black/25 p-3 text-xs text-emerald-100/80">
								<span class="font-semibold text-amber-300">Suggestions:</span> {review.suggestions}
							</div>
						{/if}

						{#if review.review_images && review.review_images.length > 0}
							<div class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
								{#each review.review_images as img (img.id)}
									{#if img.signed_url}
										<div class="group relative overflow-hidden rounded-xl border border-amber-300/20 bg-black/40">
											<img
												src={img.signed_url}
												alt={img.file_name}
												loading="lazy"
												class="h-28 w-full object-cover"
											/>
											<a
												href={img.signed_url}
												download={img.file_name}
												target="_blank"
												rel="noopener noreferrer"
												class="absolute inset-x-0 bottom-0 bg-black/70 py-1 text-center text-[11px] font-medium text-amber-200 opacity-0 transition group-hover:opacity-100"
											>
												Download
											</a>
										</div>
									{/if}
								{/each}
							</div>
						{/if}

						<div class="mt-4 flex items-center justify-end gap-3 border-t border-white/10 pt-3">
							<button
								type="button"
								onclick={() => (selectedReview = review)}
								class="text-xs font-medium text-amber-300 hover:underline"
							>
								View Details
							</button>
							<form method="POST" action="?/deleteReview" use:enhance>
								<input type="hidden" name="review_id" value={review.id} />
								<button
									type="submit"
									onclick={(e) => {
										if (!confirm('Delete this review and its photos permanently?')) {
											e.preventDefault();
										}
									}}
									class="text-xs font-medium text-red-400 hover:text-red-300 hover:underline"
								>
									Delete Review
								</button>
							</form>
						</div>
					</article>
				{/each}
			{/if}
		</section>
	</div>
</div>

<!-- Individual Review Modal -->
{#if selectedReview}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
		role="dialog"
		aria-modal="true"
	>
		<div class="glass-card max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl p-6">
			<div class="flex items-start justify-between border-b border-white/10 pb-3">
				<div>
					<h3 class="text-xl font-bold text-amber-200">{selectedReview.visitor_name}</h3>
					<p class="text-xs text-emerald-200/70">{formatDate(selectedReview.created_at)}</p>
				</div>
				<button
					type="button"
					onclick={() => (selectedReview = null)}
					class="rounded-full px-2.5 py-1 text-lg text-emerald-200 hover:bg-white/10"
					aria-label="Close modal"
				>
					×
				</button>
			</div>

			<div class="mt-4 space-y-3 text-sm">
				<div class="flex flex-wrap gap-3 text-xs">
					<span class="rounded-lg bg-black/30 px-3 py-1.5">Overall: {selectedReview.overall_rating}/5</span>
					<span class="rounded-lg bg-black/30 px-3 py-1.5">Staff: {selectedReview.staff_rating}/5</span>
					<span class="rounded-lg bg-black/30 px-3 py-1.5">Service: {selectedReview.service_rating}/5</span>
				</div>
				<p class="leading-relaxed text-white">{selectedReview.review_message}</p>
				{#if selectedReview.suggestions}
					<p class="rounded-xl bg-black/30 p-3 text-emerald-100">
						<strong class="text-amber-300">Suggestions:</strong> {selectedReview.suggestions}
					</p>
				{/if}
			</div>
		</div>
	</div>
{/if}
