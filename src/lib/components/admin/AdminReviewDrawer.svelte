<script lang="ts">
	import type { VisitorReview } from '$lib/types';
	import {
		downloadIndividualPhoto,
		downloadReviewsCsv,
		downloadReviewsJson,
		downloadReviewsPdf,
		sanitizeFilePart
	} from '$lib/utils/exportReviews';

	interface Props {
		review: VisitorReview | null;
		canPrev: boolean;
		canNext: boolean;
		onPrev: () => void;
		onNext: () => void;
		onClose: () => void;
		onOpenLightbox: (review: VisitorReview) => void;
		onNotify: (type: 'success' | 'error', msg: string) => void;
	}

	let {
		review,
		canPrev,
		canNext,
		onPrev,
		onNext,
		onClose,
		onOpenLightbox,
		onNotify
	}: Props = $props();

	let exportingPdf = $state(false);
	let copied = $state(false);

	async function copyDetails() {
		if (!review) return;
		const text = [
			`Review ID: ${review.id}`,
			`Visitor Name: ${review.visitor_name}`,
			`Overall: ${review.overall_rating}/5 | Staff: ${review.staff_rating}/5 | Service: ${review.service_rating}/5`,
			`Submitted: ${new Date(review.created_at).toLocaleString()}`,
			`Message: ${review.review_message}`,
			...(review.suggestions ? [`Suggestions: ${review.suggestions}`] : [])
		].join('\n');

		try {
			await navigator.clipboard.writeText(text);
			copied = true;
			setTimeout(() => (copied = false), 2000);
		} catch {
			onNotify('error', 'Failed to copy review details.');
		}
	}

	async function handleExportPdf() {
		if (!review || exportingPdf) return;
		exportingPdf = true;
		try {
			await downloadReviewsPdf([review], `review-${sanitizeFilePart(review.id)}.pdf`);
			onNotify('success', `Downloaded PDF for review ${review.id}.`);
		} catch {
			onNotify('error', 'Failed to generate PDF for this review.');
		} finally {
			exportingPdf = false;
		}
	}

	async function handleDownloadPhoto() {
		if (!review) return;
		const ok = await downloadIndividualPhoto(review);
		if (ok) onNotify('success', 'Photo downloaded.');
		else onNotify('error', 'Could not download associated photo.');
	}
</script>

{#if review}
	<div
		class="fixed inset-0 z-50 flex justify-end bg-[#070102]/80 backdrop-blur-md"
		onclick={onClose}
		onkeydown={(e) => e.key === 'Escape' && onClose()}
		role="dialog"
		aria-modal="true"
		aria-label="Review Details Drawer"
		tabindex="-1"
	>
		<div
			class="surface-glass flex h-full w-full max-w-xl flex-col overflow-hidden border-l border-[#e6c373]/30 bg-[#1a0308]"
			onclick={(e) => e.stopPropagation()}
			onkeydown={(e) => e.stopPropagation()}
			role="presentation"
		>
			<!-- Drawer Header -->
			<div class="flex items-center justify-between gap-3 border-b border-[#e6c373]/20 px-6 py-4">
				<div class="min-w-0">
					<p class="text-[10px] font-semibold tracking-[0.26em] text-[#e6c373] uppercase">
						Review Inspection
					</p>
					<h2 class="font-display truncate text-xl font-semibold text-[#fbf6ee]">
						{review.visitor_name || 'Anonymous Visitor'}
					</h2>
				</div>

				<div class="flex items-center gap-2">
					<button
						type="button"
						disabled={!canPrev}
						onclick={onPrev}
						class="btn btn-sm btn-ghost"
						aria-label="Previous review"
					>
						Prev
					</button>
					<button
						type="button"
						disabled={!canNext}
						onclick={onNext}
						class="btn btn-sm btn-ghost"
						aria-label="Next review"
					>
						Next
					</button>
					<button
						type="button"
						onclick={onClose}
						class="btn btn-sm btn-secondary"
						aria-label="Close drawer"
					>
						Close
					</button>
				</div>
			</div>

			<!-- Scrollable Untruncated Content -->
			<div class="flex-1 space-y-6 overflow-y-auto px-6 py-6">
				<div class="grid grid-cols-2 gap-3 text-xs">
					<div class="rounded-xl border border-[#e6c373]/15 bg-black/30 p-3">
						<span class="text-[#fbf6ee]/50">Review ID</span>
						<p class="mt-1 break-all font-mono text-[11px] text-[#e6c373]">{review.id}</p>
					</div>
					<div class="rounded-xl border border-[#e6c373]/15 bg-black/30 p-3">
						<span class="text-[#fbf6ee]/50">Submitted</span>
						<p class="mt-1 text-[#fbf6ee]">{new Date(review.created_at).toLocaleString()}</p>
					</div>
				</div>

				<!-- Full Rating Breakdown -->
				<div class="grid grid-cols-3 gap-3 text-center">
					<div class="rounded-xl border border-[#e6c373]/15 bg-black/30 p-3">
						<span class="text-[10px] tracking-wider text-[#fbf6ee]/55 uppercase">Overall</span>
						<p class="mt-1 text-lg font-semibold text-[#e6c373]">{review.overall_rating} / 5</p>
					</div>
					<div class="rounded-xl border border-[#e6c373]/15 bg-black/30 p-3">
						<span class="text-[10px] tracking-wider text-[#fbf6ee]/55 uppercase">Staff</span>
						<p class="mt-1 text-lg font-semibold text-[#fbf6ee]">{review.staff_rating} / 5</p>
					</div>
					<div class="rounded-xl border border-[#e6c373]/15 bg-black/30 p-3">
						<span class="text-[10px] tracking-wider text-[#fbf6ee]/55 uppercase">Service</span>
						<p class="mt-1 text-lg font-semibold text-[#fbf6ee]">{review.service_rating} / 5</p>
					</div>
				</div>

				<!-- Complete Review Message (Never Truncated) -->
				<div>
					<h3 class="text-[11px] font-semibold tracking-[0.2em] text-[#e6c373] uppercase">
						Complete Review Message
					</h3>
					<div class="mt-2 rounded-2xl border border-[#e6c373]/20 bg-black/30 p-4 text-sm leading-relaxed whitespace-pre-wrap text-[#fbf6ee]/90">
						{review.review_message}
					</div>
				</div>

				{#if review.suggestions}
					<div>
						<h3 class="text-[11px] font-semibold tracking-[0.2em] text-[#e6c373] uppercase">
							Private Suggestions
						</h3>
						<div class="mt-2 rounded-2xl border border-[#e6c373]/15 bg-black/25 p-4 text-sm leading-relaxed whitespace-pre-wrap text-[#fbf6ee]/80">
							{review.suggestions}
						</div>
					</div>
				{/if}

				{#if review.photo_url}
					<div>
						<div class="flex items-center justify-between">
							<h3 class="text-[11px] font-semibold tracking-[0.2em] text-[#e6c373] uppercase">
								Attached Photo
							</h3>
							<button
								type="button"
								onclick={handleDownloadPhoto}
								class="text-xs font-medium text-[#e6c373] underline underline-offset-4 hover:text-[#f5deb3]"
							>
								Download Photo
							</button>
						</div>
						<button
							type="button"
							onclick={() => review && onOpenLightbox(review)}
							class="group relative mt-2 block w-full overflow-hidden rounded-2xl border border-[#e6c373]/25 bg-black/40"
						>
							<img
								src={`/admin/api/photo/${encodeURIComponent(review.id)}`}
								alt="Submission attachment for {review.id}"
								class="max-h-72 w-full object-contain transition duration-300 group-hover:scale-[1.02]"
							/>
							<span class="absolute bottom-2 right-2 rounded-full bg-black/75 px-3 py-1 text-[10px] font-semibold text-[#e6c373]">
								Open Full Size
							</span>
						</button>
					</div>
				{/if}
			</div>

			<!-- Individual Export & Utility Footer -->
			<div class="border-t border-[#e6c373]/20 bg-black/40 px-6 py-4">
				<div class="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
					<button
						type="button"
						disabled={exportingPdf}
						onclick={handleExportPdf}
						class="btn btn-sm btn-primary"
					>
						{exportingPdf ? 'PDF...' : 'Export PDF'}
					</button>
					<button
						type="button"
						onclick={() => {
							if (!review) return;
							downloadReviewsJson([review], `review-${sanitizeFilePart(review.id)}.json`);
							onNotify('success', 'Downloaded JSON.');
						}}
						class="btn btn-sm btn-secondary"
					>
						JSON
					</button>
					<button
						type="button"
						onclick={() => {
							if (!review) return;
							downloadReviewsCsv([review], `review-${sanitizeFilePart(review.id)}.csv`);
							onNotify('success', 'Downloaded CSV.');
						}}
						class="btn btn-sm btn-secondary"
					>
						CSV
					</button>
					<button
						type="button"
						onclick={copyDetails}
						class="btn btn-sm btn-ghost"
					>
						{copied ? 'Copied' : 'Copy'}
					</button>
				</div>
			</div>
		</div>
	</div>
{/if}
