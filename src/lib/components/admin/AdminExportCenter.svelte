<script lang="ts">
	import type { VisitorReview } from '$lib/types';
	import {
		downloadReviewsCsv,
		downloadReviewsJson,
		downloadReviewsPdf,
		exportReviewsZip
	} from '$lib/utils/exportReviews';

	interface Props {
		allReviews: VisitorReview[];
		selectedIds: Set<string>;
		onNotify: (type: 'success' | 'error', msg: string) => void;
	}

	let { allReviews, selectedIds, onNotify }: Props = $props();

	let scope = $state<'selected' | 'all'>('all');
	let busy = $state(false);
	let processedCount = $state(0);
	let totalCount = $state(0);
	let stageLabel = $state('');

	const targetReviews = $derived(
		scope === 'selected' ? allReviews.filter((r) => selectedIds.has(r.id)) : allReviews
	);

	async function runExport(format: 'csv' | 'json' | 'pdf' | 'zip') {
		if (busy) return;
		if (targetReviews.length === 0) {
			onNotify('error', 'No reviews in the chosen export scope.');
			return;
		}

		busy = true;
		processedCount = 0;
		totalCount = targetReviews.length;
		stageLabel = 'Preparing export...';

		try {
			const dateSlug = new Date().toISOString().slice(0, 10);
			if (format === 'csv') {
				downloadReviewsCsv(targetReviews, `christmas-reviews-${dateSlug}.csv`);
				processedCount = targetReviews.length;
				onNotify('success', `Exported ${targetReviews.length} review(s) as CSV.`);
			} else if (format === 'json') {
				downloadReviewsJson(targetReviews, `christmas-reviews-${dateSlug}.json`);
				processedCount = targetReviews.length;
				onNotify('success', `Exported ${targetReviews.length} review(s) as JSON.`);
			} else if (format === 'pdf') {
				stageLabel = 'Rendering combined PDF report...';
				await downloadReviewsPdf(
					targetReviews,
					`christmas-reviews-report-${dateSlug}.pdf`,
					(done, total) => {
						processedCount = done;
						totalCount = total;
						stageLabel = `Rendered ${done} of ${total} reviews into PDF...`;
					}
				);
				onNotify('success', `Exported combined PDF for ${targetReviews.length} review(s).`);
			} else {
				const res = await exportReviewsZip(targetReviews, (done, total, label) => {
					processedCount = done;
					totalCount = total;
					stageLabel = label;
				});
				onNotify(
					'success',
					`ZIP exported (${targetReviews.length} reviews, ${res.photoCount} photos${res.failedPhotos ? `, ${res.failedPhotos} missing` : ''}).`
				);
			}
		} catch (err) {
			console.error('Bulk export error:', err);
			onNotify('error', 'Export failed. Please try again.');
		} finally {
			busy = false;
			stageLabel = '';
		}
	}
</script>

<div class="space-y-6">
	<!-- Scope Selector -->
	<div class="surface-glass-subtle rounded-2xl p-6">
		<h2 class="font-display text-2xl font-semibold text-[#fbf6ee]">Export &amp; Reports</h2>
		<p class="mt-1 text-xs text-[#fbf6ee]/65">
			Generate clean, audit-ready exports in CSV, JSON, branded PDF, or structured ZIP with photos.
		</p>

		<div class="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
			<button
				type="button"
				onclick={() => (scope = 'all')}
				class="btn-option !justify-between !px-4 !py-3.5 {scope === 'all' ? 'btn-option-active' : ''}"
			>
				<span>Export All Reviews</span>
				<span class="font-semibold text-[#e6c373]">{allReviews.length}</span>
			</button>

			<button
				type="button"
				onclick={() => (scope = 'selected')}
				class="btn-option !justify-between !px-4 !py-3.5 {scope === 'selected' ? 'btn-option-active' : ''}"
			>
				<span>Export Selected Reviews</span>
				<span class="font-semibold text-[#e6c373]">{selectedIds.size}</span>
			</button>
		</div>

		{#if busy}
			<div class="mt-5 rounded-xl border border-[#e6c373]/30 bg-black/40 p-4">
				<div class="flex items-center justify-between text-xs text-[#fbf6ee]">
					<span>{stageLabel}</span>
					<span class="font-semibold text-[#e6c373]">{processedCount} / {totalCount}</span>
				</div>
				<div class="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
					<div
						class="h-full rounded-full bg-[#e6c373] transition-all duration-300"
						style="width: {totalCount > 0 ? Math.round((processedCount / totalCount) * 100) : 0}%"
					></div>
				</div>
			</div>
		{/if}
	</div>

	<!-- Format Cards -->
	<div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
		<div class="surface-glass-subtle flex flex-col justify-between rounded-2xl p-6">
			<div>
				<span class="text-[10px] font-semibold tracking-[0.25em] text-[#e6c373] uppercase">Spreadsheet</span>
				<h3 class="font-display mt-1.5 text-xl font-semibold text-[#fbf6ee]">CSV Export</h3>
				<p class="mt-2 text-xs leading-relaxed text-[#fbf6ee]/70">
					RFC-escaped spreadsheet file containing review IDs, ratings, full messages, suggestions, and timestamps.
				</p>
			</div>
			<button
				type="button"
				disabled={busy || targetReviews.length === 0}
				onclick={() => runExport('csv')}
				class="btn btn-md btn-secondary mt-5 w-full"
			>
				Export CSV ({targetReviews.length})
			</button>
		</div>

		<div class="surface-glass-subtle flex flex-col justify-between rounded-2xl p-6">
			<div>
				<span class="text-[10px] font-semibold tracking-[0.25em] text-[#e6c373] uppercase">Structured Data</span>
				<h3 class="font-display mt-1.5 text-xl font-semibold text-[#fbf6ee]">JSON Export</h3>
				<p class="mt-2 text-xs leading-relaxed text-[#fbf6ee]/70">
					Clean structured JSON records ideal for backups, archival, or external analytics pipelines.
				</p>
			</div>
			<button
				type="button"
				disabled={busy || targetReviews.length === 0}
				onclick={() => runExport('json')}
				class="btn btn-md btn-secondary mt-5 w-full"
			>
				Export JSON ({targetReviews.length})
			</button>
		</div>

		<div class="surface-glass-subtle flex flex-col justify-between rounded-2xl p-6">
			<div>
				<span class="text-[10px] font-semibold tracking-[0.25em] text-[#e6c373] uppercase">Executive Report</span>
				<h3 class="font-display mt-1.5 text-xl font-semibold text-[#fbf6ee]">Combined PDF Report</h3>
				<p class="mt-2 text-xs leading-relaxed text-[#fbf6ee]/70">
					Branded multi-page Pannipitiya Team PDF report with complete review details and embedded photos.
				</p>
			</div>
			<button
				type="button"
				disabled={busy || targetReviews.length === 0}
				onclick={() => runExport('pdf')}
				class="btn btn-md btn-primary mt-5 w-full"
			>
				Export PDF Report ({targetReviews.length})
			</button>
		</div>

		<div class="surface-glass-subtle flex flex-col justify-between rounded-2xl p-6">
			<div>
				<span class="text-[10px] font-semibold tracking-[0.25em] text-[#e6c373] uppercase">Complete Bundle</span>
				<h3 class="font-display mt-1.5 text-xl font-semibold text-[#fbf6ee]">Structured ZIP Archive</h3>
				<p class="mt-2 text-xs leading-relaxed text-[#fbf6ee]/70">
					Packages CSV, JSON, Combined PDF, export summary, and organized photos/&lt;REVIEW-ID&gt;/ folders.
				</p>
			</div>
			<button
				type="button"
				disabled={busy || targetReviews.length === 0}
				onclick={() => runExport('zip')}
				class="btn btn-md btn-primary mt-5 w-full"
			>
				Export Full ZIP ({targetReviews.length})
			</button>
		</div>
	</div>
</div>
