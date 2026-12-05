<script lang="ts">
	import { enhance } from '$app/forms';
	import type { VisitorReview } from '$lib/types';
	import type { PageData } from './$types';
	import AdminOverview from '$lib/components/admin/AdminOverview.svelte';
	import AdminReviewsTable from '$lib/components/admin/AdminReviewsTable.svelte';
	import AdminPhotosGallery from '$lib/components/admin/AdminPhotosGallery.svelte';
	import AdminExportCenter from '$lib/components/admin/AdminExportCenter.svelte';
	import AdminReviewDrawer from '$lib/components/admin/AdminReviewDrawer.svelte';

	let { data }: { data: PageData } = $props();

	type SectionId = 'overview' | 'reviews' | 'photos' | 'export' | 'settings';

	const navItems: { id: SectionId; label: string }[] = [
		{ id: 'overview', label: 'Overview' },
		{ id: 'reviews', label: 'All Reviews' },
		{ id: 'photos', label: 'Photo Submissions' },
		{ id: 'export', label: 'Export & Reports' },
		{ id: 'settings', label: 'Settings' }
	];

	let activeSection = $state<SectionId>('overview');
	let mobileNavOpen = $state(false);
	let selectedIds = $state<Set<string>>(new Set());
	let detailReview = $state<VisitorReview | null>(null);
	let lightboxReview = $state<VisitorReview | null>(null);
	let toast = $state<{ type: 'success' | 'error'; message: string } | null>(null);

	const todayFormatted = new Date().toLocaleDateString(undefined, {
		weekday: 'long',
		month: 'long',
		day: 'numeric',
		year: 'numeric'
	});

	function notify(type: 'success' | 'error', message: string) {
		toast = { type, message };
		setTimeout(() => {
			if (toast?.message === message) toast = null;
		}, 4000);
	}

	function toggleSelect(id: string) {
		const next = new Set(selectedIds);
		if (next.has(id)) next.delete(id);
		else next.add(id);
		selectedIds = next;
	}

	function selectAll() {
		selectedIds = new Set(data.reviews.map((r) => r.id));
	}

	function selectFiltered(ids: string[]) {
		selectedIds = new Set(ids);
	}

	function deselectAll() {
		selectedIds = new Set();
	}

	function navigateTo(section: SectionId) {
		activeSection = section;
		mobileNavOpen = false;
	}

	const detailIndex = $derived(
		detailReview ? data.reviews.findIndex((r) => r.id === detailReview?.id) : -1
	);

	function prevDetail() {
		if (detailIndex > 0) detailReview = data.reviews[detailIndex - 1];
	}

	function nextDetail() {
		if (detailIndex >= 0 && detailIndex < data.reviews.length - 1) {
			detailReview = data.reviews[detailIndex + 1];
		}
	}
</script>

<svelte:head>
	<title>Admin Review Management — Pannipitiya Team</title>
</svelte:head>

<div class="flex min-h-screen bg-[radial-gradient(ellipse_at_top,#3c0711_0%,#1c0308_48%,#0e0104_100%)] text-[#fbf6ee]">
	<!-- Desktop Sidebar -->
	<aside class="hidden w-64 shrink-0 flex-col justify-between border-r border-[#e6c373]/18 bg-[#120205]/85 p-6 backdrop-blur-xl lg:flex">
		<div>
			<div class="border-b border-[#e6c373]/15 pb-5">
				<p class="text-[10px] font-semibold tracking-[0.3em] text-[#e6c373] uppercase">
					Review System
				</p>
				<h1 class="font-display mt-1.5 text-xl font-semibold text-[#fbf6ee]">
					Pannipitiya Team
				</h1>
			</div>

			<nav class="mt-6 space-y-1.5" aria-label="Admin sections">
				{#each navItems as item (item.id)}
					<button
						type="button"
						onclick={() => navigateTo(item.id)}
						class="flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-left text-xs font-semibold tracking-wider uppercase transition {activeSection === item.id
							? 'border border-[#e6c373]/50 bg-[#e6c373]/15 text-[#fbf6ee]'
							: 'border border-transparent text-[#fbf6ee]/65 hover:bg-white/[0.04] hover:text-[#fbf6ee]'}"
					>
						<span>{item.label}</span>
						{#if item.id === 'reviews'}
							<span class="text-[10px] text-[#e6c373]">{data.reviews.length}</span>
						{:else if item.id === 'photos'}
							<span class="text-[10px] text-[#e6c373]">{data.stats.totalPhotos ?? 0}</span>
						{/if}
					</button>
				{/each}
			</nav>
		</div>

		<div class="space-y-3 border-t border-[#e6c373]/15 pt-5">
			<div class="rounded-xl bg-black/35 p-3">
				<p class="text-[10px] tracking-wider text-[#fbf6ee]/50 uppercase">Signed in as</p>
				<p class="mt-0.5 truncate text-xs font-medium text-[#e6c373]">{data.userEmail}</p>
			</div>
			<a href="/" class="btn btn-sm btn-secondary w-full">Public Site</a>
			<form method="POST" action="?/logout">
				<button type="submit" class="btn btn-sm btn-danger w-full">Sign Out</button>
			</form>
		</div>
	</aside>

	<!-- Mobile Navigation Drawer -->
	{#if mobileNavOpen}
		<div
			class="fixed inset-0 z-50 flex bg-black/75 backdrop-blur-sm lg:hidden"
			onclick={() => (mobileNavOpen = false)}
			onkeydown={(e) => e.key === 'Escape' && (mobileNavOpen = false)}
			role="dialog"
			aria-modal="true"
			aria-label="Admin navigation drawer"
			tabindex="-1"
		>
			<div
				class="flex h-full w-72 flex-col justify-between border-r border-[#e6c373]/25 bg-[#160207] p-6"
				onclick={(e) => e.stopPropagation()}
				onkeydown={(e) => e.stopPropagation()}
				role="presentation"
			>
				<div>
					<div class="flex items-center justify-between border-b border-[#e6c373]/15 pb-4">
						<span class="font-display text-lg font-semibold text-[#fbf6ee]">Admin Menu</span>
						<button type="button" onclick={() => (mobileNavOpen = false)} class="btn btn-sm btn-ghost">
							Close
						</button>
					</div>
					<nav class="mt-5 space-y-1.5">
						{#each navItems as item (item.id)}
							<button
								type="button"
								onclick={() => navigateTo(item.id)}
								class="flex w-full items-center justify-between rounded-xl px-4 py-2.5 text-left text-xs font-semibold tracking-wider uppercase {activeSection === item.id
									? 'border border-[#e6c373]/50 bg-[#e6c373]/15 text-[#fbf6ee]'
									: 'text-[#fbf6ee]/70'}"
							>
								<span>{item.label}</span>
							</button>
						{/each}
					</nav>
				</div>
				<div class="space-y-2.5 border-t border-[#e6c373]/15 pt-4">
					<p class="truncate text-xs text-[#e6c373]">{data.userEmail}</p>
					<a href="/" class="btn btn-sm btn-secondary w-full">Public Site</a>
					<form method="POST" action="?/logout">
						<button type="submit" class="btn btn-sm btn-danger w-full">Sign Out</button>
					</form>
				</div>
			</div>
		</div>
	{/if}

	<!-- Main Workspace -->
	<div class="flex min-w-0 flex-1 flex-col">
		<!-- Top Header -->
		<header class="sticky top-0 z-20 border-b border-[#e6c373]/15 bg-[#140206]/80 px-4 py-4 backdrop-blur-xl sm:px-8">
			<div class="mx-auto flex max-w-6xl items-center justify-between gap-4">
				<div class="flex items-center gap-3">
					<button
						type="button"
						onclick={() => (mobileNavOpen = true)}
						class="btn btn-sm btn-secondary lg:hidden"
					>
						Menu
					</button>
					<div>
						<h2 class="font-display text-xl font-semibold text-[#fbf6ee] sm:text-2xl">
							{navItems.find((n) => n.id === activeSection)?.label}
						</h2>
						<p class="text-[11px] text-[#fbf6ee]/55">{todayFormatted}</p>
					</div>
				</div>

				<div class="hidden items-center gap-3 sm:flex">
					<span class="rounded-full border border-[#e6c373]/25 bg-white/[0.04] px-3.5 py-1 text-[11px] text-[#e6c373]">
						{data.userEmail}
					</span>
				</div>
			</div>
		</header>

		{#if toast}
			<div class="mx-auto mt-4 w-full max-w-6xl px-4 sm:px-8">
				<div
					role="status"
					class="rounded-xl border px-4 py-3 text-xs font-medium {toast.type === 'success'
						? 'border-emerald-400/40 bg-emerald-950/70 text-emerald-200'
						: 'border-rose-400/40 bg-rose-950/70 text-rose-200'}"
				>
					{toast.message}
				</div>
			</div>
		{/if}

		<!-- Active View -->
		<main class="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
			{#if activeSection === 'overview'}
				<AdminOverview
					stats={data.stats}
					reviews={data.reviews}
					onSelectReview={(r) => (detailReview = r)}
					onNavigate={(tab) => navigateTo(tab)}
				/>
			{:else if activeSection === 'reviews'}
				<AdminReviewsTable
					reviews={data.reviews}
					{selectedIds}
					onToggleSelect={toggleSelect}
					onSelectFiltered={selectFiltered}
					onSelectAll={selectAll}
					onDeselectAll={deselectAll}
					onOpenDetail={(r) => (detailReview = r)}
					onGoToExport={() => navigateTo('export')}
					onNotify={notify}
				/>
			{:else if activeSection === 'photos'}
				<AdminPhotosGallery
					reviews={data.reviews}
					onOpenLightbox={(r) => (lightboxReview = r)}
					onOpenDetail={(r) => (detailReview = r)}
					onNotify={notify}
				/>
			{:else if activeSection === 'export'}
				<AdminExportCenter
					allReviews={data.reviews}
					{selectedIds}
					onNotify={notify}
				/>
			{:else}
				<!-- Settings -->
				<div class="max-w-2xl space-y-6">
					<div class="surface-glass-subtle rounded-2xl p-6">
						<h3 class="font-display text-xl font-semibold text-[#fbf6ee]">
							Review Submissions Control
						</h3>
						<p class="mt-1 text-xs text-[#fbf6ee]/65">
							Pause or reopen public review submissions and customize the closed-event message.
						</p>

						<form method="POST" action="?/toggleEvent" use:enhance class="mt-5 space-y-4">
							<div>
								<label for="closed_message" class="block text-xs font-semibold tracking-wider text-[#e6c373] uppercase">
									Closed Event Message
								</label>
								<textarea
									id="closed_message"
									name="closed_message"
									rows={3}
									value={data.eventSettings.closed_message}
									class="mt-2 w-full rounded-xl border border-[#e6c373]/25 bg-black/35 px-4 py-3 text-sm text-[#fbf6ee] focus:border-[#e6c373] focus:outline-none"
								></textarea>
							</div>
							<input
								type="hidden"
								name="submissions_open"
								value={data.eventSettings.submissions_open ? 'false' : 'true'}
							/>
							<div class="flex flex-wrap items-center justify-between gap-3 pt-2">
								<span class="text-xs text-[#fbf6ee]/75">
									Current Status:
									<strong class={data.eventSettings.submissions_open ? 'text-emerald-300' : 'text-rose-300'}>
										{data.eventSettings.submissions_open ? 'Open for Submissions' : 'Paused / Closed'}
									</strong>
								</span>
								<button
									type="submit"
									class="btn btn-md {data.eventSettings.submissions_open ? 'btn-danger' : 'btn-success'}"
								>
									{data.eventSettings.submissions_open ? 'Pause Submissions' : 'Reopen Submissions'}
								</button>
							</div>
						</form>
					</div>
				</div>
			{/if}
		</main>
	</div>
</div>

<!-- Review Detail Drawer -->
<AdminReviewDrawer
	review={detailReview}
	canPrev={detailIndex > 0}
	canNext={detailIndex >= 0 && detailIndex < data.reviews.length - 1}
	onPrev={prevDetail}
	onNext={nextDetail}
	onClose={() => (detailReview = null)}
	onOpenLightbox={(r) => (lightboxReview = r)}
	onNotify={notify}
/>

<!-- Full-Size Photo Lightbox -->
{#if lightboxReview}
	<div
		class="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
		onclick={() => (lightboxReview = null)}
		onkeydown={(e) => e.key === 'Escape' && (lightboxReview = null)}
		role="dialog"
		aria-modal="true"
		aria-label="Full-size photo viewer"
		tabindex="-1"
	>
		<div
			class="surface-glass relative max-h-[92vh] w-full max-w-4xl overflow-hidden rounded-2xl p-3"
			onclick={(e) => e.stopPropagation()}
			onkeydown={(e) => e.stopPropagation()}
			role="presentation"
		>
			<div class="mb-2 flex items-center justify-between px-2">
				<div class="text-xs text-[#fbf6ee]/80">
					<strong class="text-[#e6c373]">{lightboxReview.visitor_name || 'Anonymous'}</strong>
					&bull; #{lightboxReview.id}
				</div>
				<button type="button" onclick={() => (lightboxReview = null)} class="btn btn-sm btn-secondary">
					Close
				</button>
			</div>
			<img
				src={`/admin/api/photo/${encodeURIComponent(lightboxReview.id)}`}
				alt="Full size submission for {lightboxReview.id}"
				class="max-h-[78vh] w-full rounded-xl object-contain bg-black/40"
			/>
		</div>
	</div>
{/if}
