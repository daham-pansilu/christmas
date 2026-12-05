<script lang="ts">
	import type { ReviewStats, VisitorReview } from '$lib/types';

	interface Props {
		stats: ReviewStats;
		reviews: VisitorReview[];
		onSelectReview: (review: VisitorReview) => void;
		onNavigate: (tab: 'reviews' | 'photos' | 'export') => void;
	}

	let { stats, reviews, onSelectReview, onNavigate }: Props = $props();

	const recentSubmissions = $derived(reviews.slice(0, 5));
	const dist = $derived(stats.ratingDistribution ?? { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });
	const maxDist = $derived(Math.max(1, dist[5], dist[4], dist[3], dist[2], dist[1]));
</script>

<div class="space-y-6">
	<!-- Statistical KPI Cards -->
	<div class="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
		{#each [
			{ label: 'Total Reviews', val: stats.totalReviews, accent: 'text-[#fbf6ee]' },
			{ label: 'Photo Submissions', val: stats.totalPhotos ?? 0, accent: 'text-[#e6c373]' },
			{ label: 'Average Rating', val: stats.totalReviews > 0 ? stats.avgOverall.toFixed(2) : '—', accent: 'text-[#e6c373]' },
			{ label: 'Received Today', val: stats.reviewsToday ?? 0, accent: 'text-emerald-300' },
			{ label: 'This Week', val: stats.reviewsThisWeek ?? 0, accent: 'text-[#fbf6ee]' },
			{ label: '5-Star Reviews', val: stats.fiveStarCount ?? 0, accent: 'text-[#e6c373]' }
		] as card (card.label)}
			<div class="surface-glass-subtle rounded-2xl p-4 sm:p-5">
				<p class="text-[10px] font-semibold tracking-[0.2em] text-[#fbf6ee]/60 uppercase">
					{card.label}
				</p>
				<p class="font-display mt-2 text-2xl font-semibold sm:text-3xl {card.accent}">
					{card.val}
				</p>
			</div>
		{/each}
	</div>

	<div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
		<!-- Rating Distribution Chart -->
		<div class="surface-glass-subtle rounded-2xl p-6 lg:col-span-5">
			<div class="flex items-center justify-between border-b border-[#e6c373]/15 pb-4">
				<div>
					<h2 class="font-display text-xl font-semibold text-[#fbf6ee]">Rating Distribution</h2>
					<p class="mt-0.5 text-xs text-[#fbf6ee]/55">Overall visitor experience breakdown</p>
				</div>
				<span class="text-xs font-semibold text-[#e6c373]">
					Avg {stats.totalReviews > 0 ? stats.avgOverall.toFixed(1) : '0.0'} / 5
				</span>
			</div>

			<div class="mt-5 space-y-3.5">
				{#each [5, 4, 3, 2, 1] as star (star)}
					{@const count = dist[star as 1 | 2 | 3 | 4 | 5]}
					{@const pct = stats.totalReviews > 0 ? Math.round((count / stats.totalReviews) * 100) : 0}
					{@const barPct = stats.totalReviews > 0 ? Math.round((count / maxDist) * 100) : 0}
					<div class="flex items-center gap-3">
						<span class="w-12 shrink-0 text-xs font-semibold text-[#e6c373]">{star} Star</span>
						<div class="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10">
							<div
								class="h-full rounded-full bg-gradient-to-r from-[#caa04f] to-[#f5deb3] transition-all duration-500"
								style="width: {barPct}%"
							></div>
						</div>
						<span class="w-16 shrink-0 text-right text-xs text-[#fbf6ee]/75">
							{count} ({pct}%)
						</span>
					</div>
				{/each}
			</div>

			<div class="mt-6 grid grid-cols-2 gap-3 border-t border-[#e6c373]/15 pt-4 text-xs">
				<div class="rounded-xl bg-black/25 p-3">
					<span class="text-[#fbf6ee]/55">Staff Avg</span>
					<p class="mt-1 text-base font-semibold text-[#fbf6ee]">
						{stats.totalReviews > 0 ? stats.avgStaff.toFixed(2) : '—'}
					</p>
				</div>
				<div class="rounded-xl bg-black/25 p-3">
					<span class="text-[#fbf6ee]/55">Service Avg</span>
					<p class="mt-1 text-base font-semibold text-[#fbf6ee]">
						{stats.totalReviews > 0 ? stats.avgService.toFixed(2) : '—'}
					</p>
				</div>
			</div>
		</div>

		<!-- Recent Submissions -->
		<div class="surface-glass-subtle rounded-2xl p-6 lg:col-span-7">
			<div class="flex items-center justify-between border-b border-[#e6c373]/15 pb-4">
				<div>
					<h2 class="font-display text-xl font-semibold text-[#fbf6ee]">Recent Submissions</h2>
					<p class="mt-0.5 text-xs text-[#fbf6ee]/55">Latest feedback received from visitors</p>
				</div>
				<button
					type="button"
					onclick={() => onNavigate('reviews')}
					class="btn btn-sm btn-secondary"
				>
					View All
				</button>
			</div>

			{#if recentSubmissions.length === 0}
				<div class="py-12 text-center text-sm text-[#fbf6ee]/60">
					No reviews have been submitted yet.
				</div>
			{:else}
				<div class="mt-4 divide-y divide-[#e6c373]/10">
					{#each recentSubmissions as item (item.id)}
						<button
							type="button"
							onclick={() => onSelectReview(item)}
							class="flex w-full items-start justify-between gap-4 py-3.5 text-left transition hover:bg-white/[0.03] rounded-xl px-2"
						>
							<div class="min-w-0 flex-1">
								<div class="flex flex-wrap items-center gap-2">
									<span class="font-semibold text-[#fbf6ee]">{item.visitor_name || 'Anonymous'}</span>
									<span class="text-xs text-[#e6c373]">
										{'★'.repeat(item.overall_rating)}{'☆'.repeat(5 - item.overall_rating)}
									</span>
									{#if item.photo_url}
										<span class="rounded-full border border-[#e6c373]/30 bg-[#e6c373]/10 px-2 py-0.5 text-[10px] text-[#e6c373]">
											Photo
										</span>
									{/if}
								</div>
								<p class="mt-1 line-clamp-1 text-xs text-[#fbf6ee]/70">{item.review_message}</p>
							</div>
							<span class="shrink-0 text-[11px] text-[#fbf6ee]/45">
								{new Date(item.created_at).toLocaleDateString()}
							</span>
						</button>
					{/each}
				</div>
			{/if}
		</div>
	</div>
</div>
