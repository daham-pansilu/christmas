<script lang="ts">
	import { enhance } from '$app/forms';
	import type { VisitorReview } from '$lib/types';
	import {
		downloadIndividualPhoto,
		downloadReviewsCsv,
		downloadReviewsJson,
		downloadReviewsPdf,
		sanitizeFilePart
	} from '$lib/utils/exportReviews';

	interface Props {
		reviews: VisitorReview[];
		selectedIds: Set<string>;
		onToggleSelect: (id: string) => void;
		onSelectFiltered: (ids: string[]) => void;
		onSelectAll: () => void;
		onDeselectAll: () => void;
		onOpenDetail: (review: VisitorReview) => void;
		onGoToExport: () => void;
		onNotify: (type: 'success' | 'error', msg: string) => void;
	}

	let {
		reviews,
		selectedIds,
		onToggleSelect,
		onSelectFiltered,
		onSelectAll,
		onDeselectAll,
		onOpenDetail,
		onGoToExport,
		onNotify
	}: Props = $props();

	let searchQuery = $state('');
	let ratingFilter = $state<string>('all');
	let photoFilter = $state<'all' | 'with' | 'without'>('all');
	let dateFrom = $state('');
	let dateTo = $state('');
	let sortBy = $state<'newest' | 'oldest' | 'highest' | 'lowest'>('newest');
	let page = $state(1);
	const PAGE_SIZE = 10;

	let openMenuId = $state<string | null>(null);
	let busyPdfId = $state<string | null>(null);

	const filteredReviews = $derived(
		reviews
			.filter((r) => {
				const q = searchQuery.trim().toLowerCase();
				if (q) {
					const hit =
						r.id.toLowerCase().includes(q) ||
						r.visitor_name.toLowerCase().includes(q) ||
						r.review_message.toLowerCase().includes(q);
					if (!hit) return false;
				}
				if (ratingFilter !== 'all' && r.overall_rating !== Number(ratingFilter)) return false;
				if (photoFilter === 'with' && !r.photo_url) return false;
				if (photoFilter === 'without' && Boolean(r.photo_url)) return false;

				const d = r.created_at.slice(0, 10);
				if (dateFrom && d < dateFrom) return false;
				if (dateTo && d > dateTo) return false;
				return true;
			})
			.sort((a, b) => {
				if (sortBy === 'oldest') return a.created_at.localeCompare(b.created_at);
				if (sortBy === 'highest') return b.overall_rating - a.overall_rating || b.created_at.localeCompare(a.created_at);
				if (sortBy === 'lowest') return a.overall_rating - b.overall_rating || b.created_at.localeCompare(a.created_at);
				return b.created_at.localeCompare(a.created_at);
			})
	);

	const totalPages = $derived(Math.max(1, Math.ceil(filteredReviews.length / PAGE_SIZE)));
	const safePage = $derived(Math.min(page, totalPages));
	const pagedReviews = $derived(
		filteredReviews.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
	);

	async function exportRowPdf(review: VisitorReview) {
		openMenuId = null;
		busyPdfId = review.id;
		try {
			await downloadReviewsPdf([review], `review-${sanitizeFilePart(review.id)}.pdf`);
			onNotify('success', `Exported PDF for ${review.id}.`);
		} catch {
			onNotify('error', 'Failed to generate review PDF.');
		} finally {
			busyPdfId = null;
		}
	}

	async function exportRowPhoto(review: VisitorReview) {
		openMenuId = null;
		const ok = await downloadIndividualPhoto(review);
		if (ok) onNotify('success', `Downloaded photo for ${review.id}.`);
		else onNotify('error', 'No downloadable photo available for this review.');
	}
</script>

<div class="space-y-5">
	<!-- Search, Filter & Sort Controls -->
	<div class="surface-glass-subtle rounded-2xl p-4 sm:p-5">
		<div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
			<input
				type="search"
				bind:value={searchQuery}
				oninput={() => (page = 1)}
				placeholder="Search name, message, or ID..."
				class="rounded-xl border border-[#e6c373]/25 bg-black/35 px-3.5 py-2.5 text-xs text-[#fbf6ee] placeholder-[#fbf6ee]/40 focus:border-[#e6c373] focus:outline-none lg:col-span-2"
			/>
			<select
				bind:value={ratingFilter}
				onchange={() => (page = 1)}
				aria-label="Filter by star rating"
				class="rounded-xl border border-[#e6c373]/25 bg-black/35 px-3 py-2.5 text-xs text-[#fbf6ee] focus:border-[#e6c373] focus:outline-none"
			>
				<option value="all">All Ratings</option>
				<option value="5">5 Stars</option>
				<option value="4">4 Stars</option>
				<option value="3">3 Stars</option>
				<option value="2">2 Stars</option>
				<option value="1">1 Star</option>
			</select>
			<select
				bind:value={photoFilter}
				onchange={() => (page = 1)}
				aria-label="Filter by photo attachment"
				class="rounded-xl border border-[#e6c373]/25 bg-black/35 px-3 py-2.5 text-xs text-[#fbf6ee] focus:border-[#e6c373] focus:outline-none"
			>
				<option value="all">All Photos</option>
				<option value="with">With Photos</option>
				<option value="without">Without Photos</option>
			</select>
			<select
				bind:value={sortBy}
				onchange={() => (page = 1)}
				aria-label="Sort reviews"
				class="rounded-xl border border-[#e6c373]/25 bg-black/35 px-3 py-2.5 text-xs text-[#fbf6ee] focus:border-[#e6c373] focus:outline-none"
			>
				<option value="newest">Newest First</option>
				<option value="oldest">Oldest First</option>
				<option value="highest">Highest Rating</option>
				<option value="lowest">Lowest Rating</option>
			</select>
			<div class="grid grid-cols-2 gap-2">
				<input
					type="date"
					bind:value={dateFrom}
					onchange={() => (page = 1)}
					aria-label="From date"
					class="rounded-xl border border-[#e6c373]/25 bg-black/35 px-2.5 py-2 text-[11px] text-[#fbf6ee] focus:border-[#e6c373] focus:outline-none"
				/>
				<input
					type="date"
					bind:value={dateTo}
					onchange={() => (page = 1)}
					aria-label="To date"
					class="rounded-xl border border-[#e6c373]/25 bg-black/35 px-2.5 py-2 text-[11px] text-[#fbf6ee] focus:border-[#e6c373] focus:outline-none"
				/>
			</div>
		</div>

		<!-- Bulk Selection Toolbar -->
		<div class="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#e6c373]/15 pt-4">
			<div class="flex flex-wrap items-center gap-2">
				<span class="text-xs text-[#fbf6ee]/70">
					Showing <strong class="text-[#fbf6ee]">{filteredReviews.length}</strong> of {reviews.length}
					{#if selectedIds.size > 0}
						&bull; <strong class="text-[#e6c373]">{selectedIds.size} selected</strong>
					{/if}
				</span>
				<button type="button" onclick={onSelectAll} class="btn btn-sm btn-ghost">Select All</button>
				<button
					type="button"
					onclick={() => onSelectFiltered(filteredReviews.map((r) => r.id))}
					class="btn btn-sm btn-ghost"
				>
					Select Filtered
				</button>
				{#if selectedIds.size > 0}
					<button type="button" onclick={onDeselectAll} class="btn btn-sm btn-ghost">Deselect All</button>
				{/if}
			</div>

			{#if selectedIds.size > 0}
				<button type="button" onclick={onGoToExport} class="btn btn-sm btn-primary">
					Export Selected ({selectedIds.size})
				</button>
			{/if}
		</div>
	</div>

	<!-- Reviews Table / Responsive Cards -->
	{#if pagedReviews.length === 0}
		<div class="surface-glass-subtle rounded-2xl p-10 text-center text-sm text-[#fbf6ee]/65">
			No reviews match your current search or filter criteria.
		</div>
	{:else}
		<div class="surface-glass-subtle overflow-visible rounded-2xl">
			<div class="divide-y divide-[#e6c373]/12">
				{#each pagedReviews as review (review.id)}
					<div class="flex flex-col justify-between gap-4 p-4 transition hover:bg-white/[0.025] sm:flex-row sm:items-center sm:px-6 sm:py-4">
						<div class="flex min-w-0 flex-1 items-start gap-3.5">
							<input
								type="checkbox"
								checked={selectedIds.has(review.id)}
								onchange={() => onToggleSelect(review.id)}
								aria-label="Select review {review.id}"
								class="mt-1 h-4 w-4 shrink-0 rounded border-[#e6c373]/40 bg-black/40 accent-[#e6c373]"
							/>

							<div class="min-w-0 flex-1 space-y-1">
								<div class="flex flex-wrap items-center gap-2">
									<span class="font-semibold text-[#fbf6ee]">
										{review.visitor_name || 'Anonymous'}
									</span>
									<span class="font-mono text-[10px] text-[#e6c373]/75">
										#{review.id.slice(-8)}
									</span>
									<span class="text-xs text-[#e6c373]">
										{'★'.repeat(review.overall_rating)}{'☆'.repeat(5 - review.overall_rating)}
									</span>
									{#if review.photo_url}
										<span class="rounded-full border border-[#e6c373]/30 bg-[#e6c373]/10 px-2 py-0.5 text-[10px] text-[#e6c373]">
											Photo
										</span>
									{/if}
								</div>
								<p class="line-clamp-2 text-xs leading-relaxed text-[#fbf6ee]/75">
									{review.review_message}
								</p>
								<p class="text-[11px] text-[#fbf6ee]/45">
									{new Date(review.created_at).toLocaleString()}
								</p>
							</div>
						</div>

						<!-- Row Actions & Export Menu -->
						<div class="relative flex flex-wrap items-center gap-2 pl-7 sm:pl-0">
							<button
								type="button"
								onclick={() => onOpenDetail(review)}
								class="btn btn-sm btn-secondary"
							>
								Inspect
							</button>

							<button
								type="button"
								onclick={() => (openMenuId = openMenuId === review.id ? null : review.id)}
								class="btn btn-sm btn-ghost"
								aria-expanded={openMenuId === review.id}
							>
								{busyPdfId === review.id ? 'Exporting...' : 'Export ▾'}
							</button>

							{#if openMenuId === review.id}
								<div class="surface-glass absolute right-0 top-10 z-30 w-52 rounded-xl p-1.5 shadow-2xl">
									<button
										type="button"
										onclick={() => exportRowPdf(review)}
										class="block w-full rounded-lg px-3 py-2 text-left text-xs text-[#fbf6ee] hover:bg-white/10"
									>
										Download Review as PDF
									</button>
									<button
										type="button"
										onclick={() => {
											openMenuId = null;
											downloadReviewsJson([review], `review-${sanitizeFilePart(review.id)}.json`);
											onNotify('success', `Downloaded JSON for ${review.id}.`);
										}}
										class="block w-full rounded-lg px-3 py-2 text-left text-xs text-[#fbf6ee] hover:bg-white/10"
									>
										Download Review as JSON
									</button>
									<button
										type="button"
										onclick={() => {
											openMenuId = null;
											downloadReviewsCsv([review], `review-${sanitizeFilePart(review.id)}.csv`);
											onNotify('success', `Downloaded CSV for ${review.id}.`);
										}}
										class="block w-full rounded-lg px-3 py-2 text-left text-xs text-[#fbf6ee] hover:bg-white/10"
									>
										Download Review as CSV
									</button>
									{#if review.photo_url}
										<button
											type="button"
											onclick={() => exportRowPhoto(review)}
											class="block w-full rounded-lg px-3 py-2 text-left text-xs text-[#e6c373] hover:bg-white/10"
										>
											Download Associated Photo
										</button>
									{/if}
									<div class="my-1 h-px bg-[#e6c373]/15"></div>
									<form method="POST" action="?/deleteReview" use:enhance>
										<input type="hidden" name="review_id" value={review.id} />
										<button
											type="submit"
											class="block w-full rounded-lg px-3 py-2 text-left text-xs text-rose-300 hover:bg-rose-500/20"
										>
											Delete Review
										</button>
									</form>
								</div>
							{/if}
						</div>
					</div>
				{/each}
			</div>
		</div>

		<!-- Pagination Controls -->
		{#if totalPages > 1}
			<div class="flex items-center justify-between pt-2 text-xs text-[#fbf6ee]/70">
				<span>Page {safePage} of {totalPages}</span>
				<div class="flex gap-2">
					<button
						type="button"
						disabled={safePage <= 1}
						onclick={() => (page = Math.max(1, safePage - 1))}
						class="btn btn-sm btn-ghost"
					>
						Previous
					</button>
					<button
						type="button"
						disabled={safePage >= totalPages}
						onclick={() => (page = Math.min(totalPages, safePage + 1))}
						class="btn btn-sm btn-ghost"
					>
						Next
					</button>
				</div>
			</div>
		{/if}
	{/if}
</div>
