<script lang="ts">
	import type { VisitorReview } from '$lib/types';
	import { downloadIndividualPhoto, exportAllPhotosZip } from '$lib/utils/exportReviews';

	interface Props {
		reviews: VisitorReview[];
		onOpenLightbox: (review: VisitorReview) => void;
		onOpenDetail: (review: VisitorReview) => void;
		onNotify: (type: 'success' | 'error', msg: string) => void;
	}

	let { reviews, onOpenLightbox, onOpenDetail, onNotify }: Props = $props();

	let filterText = $state('');
	let archiving = $state(false);
	let zipDone = $state(0);
	let zipTotal = $state(0);

	const allPhotos = $derived(reviews.filter((r) => Boolean(r.photo_url)));
	const filteredPhotos = $derived(
		allPhotos.filter((r) => {
			const q = filterText.trim().toLowerCase();
			if (!q) return true;
			return r.id.toLowerCase().includes(q) || r.visitor_name.toLowerCase().includes(q);
		})
	);

	async function handleDownloadAllPhotos() {
		if (archiving || filteredPhotos.length === 0) return;
		archiving = true;
		zipDone = 0;
		zipTotal = filteredPhotos.length;
		try {
			const res = await exportAllPhotosZip(filteredPhotos, (done, total) => {
				zipDone = done;
				zipTotal = total;
			});
			onNotify('success', `Downloaded ZIP with ${res.count} photo(s).`);
		} catch {
			onNotify('error', 'Failed to archive photos.');
		} finally {
			archiving = false;
		}
	}

	async function handleSingleDownload(review: VisitorReview) {
		const ok = await downloadIndividualPhoto(review);
		if (ok) onNotify('success', `Downloaded photo for ${review.id}.`);
		else onNotify('error', 'Could not download photo.');
	}
</script>

<div class="space-y-5">
	<div class="surface-glass-subtle flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
		<div class="flex-1">
			<input
				type="search"
				bind:value={filterText}
				placeholder="Filter photos by review ID or visitor name..."
				class="w-full max-w-md rounded-xl border border-[#e6c373]/25 bg-black/35 px-4 py-2.5 text-xs text-[#fbf6ee] placeholder-[#fbf6ee]/40 focus:border-[#e6c373] focus:outline-none"
			/>
		</div>
		<button
			type="button"
			disabled={archiving || filteredPhotos.length === 0}
			onclick={handleDownloadAllPhotos}
			class="btn btn-md btn-primary"
		>
			{archiving
				? `Archiving ${zipDone} / ${zipTotal}...`
				: `Download All Photos ZIP (${filteredPhotos.length})`}
		</button>
	</div>

	{#if filteredPhotos.length === 0}
		<div class="surface-glass-subtle rounded-2xl p-12 text-center text-sm text-[#fbf6ee]/65">
			No uploaded photos match your filter.
		</div>
	{:else}
		<div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
			{#each filteredPhotos as item (item.id)}
				<div class="surface-glass-subtle overflow-hidden rounded-2xl">
					<button
						type="button"
						onclick={() => onOpenLightbox(item)}
						class="group relative block w-full overflow-hidden bg-black/40"
					>
						<img
							src={`/admin/api/photo/${encodeURIComponent(item.id)}`}
							alt="Uploaded by {item.visitor_name}"
							loading="lazy"
							class="h-52 w-full object-cover transition duration-300 group-hover:scale-105"
						/>
						<span class="absolute bottom-2 right-2 rounded-full bg-black/75 px-3 py-1 text-[10px] font-semibold text-[#e6c373]">
							Full Size
						</span>
					</button>

					<div class="space-y-3 p-4">
						<div>
							<div class="flex items-center justify-between gap-2">
								<p class="truncate font-semibold text-[#fbf6ee]">
									{item.visitor_name || 'Anonymous'}
								</p>
								<span class="font-mono text-[10px] text-[#e6c373]/75">#{item.id.slice(-8)}</span>
							</div>
							<p class="mt-1 text-[11px] text-[#fbf6ee]/50">
								{new Date(item.created_at).toLocaleString()}
							</p>
						</div>

						<div class="grid grid-cols-2 gap-2">
							<button
								type="button"
								onclick={() => onOpenDetail(item)}
								class="btn btn-sm btn-ghost"
							>
								View Review
							</button>
							<button
								type="button"
								onclick={() => handleSingleDownload(item)}
								class="btn btn-sm btn-secondary"
							>
								Download
							</button>
						</div>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>
