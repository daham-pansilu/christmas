<script lang="ts">
	import StarRating from './StarRating.svelte';
	import { langStore, translations } from '$lib/i18n/translations.svelte';
	import { playClickSound, playGiftOpenSound, playSuccessFanfare } from '$lib/utils/sound';

	interface Props {
		onBack?: () => void;
	}

	let { onBack }: Props = $props();

	const t = $derived(translations[langStore.current]);

	let visitorName = $state('');
	let overallRating = $state(0);
	let staffRating = $state(0);
	let serviceRating = $state(0);
	let reviewMessage = $state('');
	let suggestions = $state('');
	let photoDataUrl = $state('');
	let photoName = $state('');
	let isDragging = $state(false);
	let uploadProgress = $state(0);

	let isSubmitting = $state(false);
	let errorMessage = $state('');
	let submitted = $state(false);
	let keepsakeOpened = $state(false);

	function processImageFile(file: File) {
		if (!file.type.startsWith('image/')) {
			errorMessage = t.review.errInvalidFile;
			return;
		}
		if (file.size > 6 * 1024 * 1024) {
			errorMessage = t.review.errFileSize;
			return;
		}

		errorMessage = '';
		photoName = file.name;
		uploadProgress = 30;

		const reader = new FileReader();
		reader.onload = () => {
			const img = new Image();
			img.onload = () => {
				const maxDim = 960;
				let { width, height } = img;
				if (width > maxDim || height > maxDim) {
					const ratio = Math.min(maxDim / width, maxDim / height);
					width = Math.round(width * ratio);
					height = Math.round(height * ratio);
				}

				const canvas = document.createElement('canvas');
				canvas.width = width;
				canvas.height = height;
				const ctx = canvas.getContext('2d');
				if (ctx) {
					ctx.drawImage(img, 0, 0, width, height);
					photoDataUrl = canvas.toDataURL('image/jpeg', 0.78);
					uploadProgress = 100;
				}
			};
			img.src = String(reader.result);
		};
		reader.readAsDataURL(file);
	}

	function handleFileInput(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (file) processImageFile(file);
	}

	function handleDrop(e: DragEvent) {
		e.preventDefault();
		isDragging = false;
		const file = e.dataTransfer?.files?.[0];
		if (file) processImageFile(file);
	}

	function clearPhoto() {
		photoDataUrl = '';
		photoName = '';
		uploadProgress = 0;
	}

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		errorMessage = '';

		if (!visitorName.trim()) {
			errorMessage = t.review.errName;
			return;
		}
		if (!overallRating || !staffRating || !serviceRating) {
			errorMessage = t.review.errRatings;
			return;
		}
		if (reviewMessage.trim().length < 3) {
			errorMessage = t.review.errMessage;
			return;
		}

		isSubmitting = true;
		playClickSound();

		try {
			const res = await fetch('/api/reviews', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					visitor_name: visitorName.trim(),
					overall_rating: overallRating,
					staff_rating: staffRating,
					service_rating: serviceRating,
					review_message: reviewMessage.trim(),
					suggestions: suggestions.trim(),
					...(photoDataUrl ? { photo_url: photoDataUrl } : {})
				})
			});

			const data = await res.json();
			if (!res.ok) {
				errorMessage = data.error ?? t.review.errFallback;
				return;
			}

			submitted = true;
			playSuccessFanfare();
		} catch {
			errorMessage = t.review.errNetwork;
		} finally {
			isSubmitting = false;
		}
	}

	function resetForm() {
		visitorName = '';
		overallRating = 0;
		staffRating = 0;
		serviceRating = 0;
		reviewMessage = '';
		suggestions = '';
		clearPhoto();
		submitted = false;
		keepsakeOpened = false;
	}
</script>

<div class="surface-glass animate-fade-up mx-auto w-full max-w-2xl rounded-3xl p-6 sm:p-10">
	{#if submitted}
		<div class="py-4 text-center">
			<div class="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-[#e6c373]/45 bg-[#e6c373]/10">
				<svg class="h-6 w-6 text-[#e6c373]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
					<path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5" />
				</svg>
			</div>

			<p class="text-[10px] font-semibold tracking-[0.34em] text-[#e6c373] uppercase">
				{t.review.confirmedEyebrow}
			</p>
			<h2 class="font-display mt-2.5 text-3xl font-semibold text-[#fbf6ee] sm:text-4xl">
				{t.review.thankYouPrefix} {visitorName}
			</h2>
			<p class="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#fbf6ee]/75">
				{t.review.confirmedBody}
			</p>

			<div class="surface-glass-subtle mx-auto mt-7 max-w-md rounded-2xl p-5">
				{#if !keepsakeOpened}
					<p class="text-[10px] font-semibold tracking-[0.28em] text-[#e6c373] uppercase">
						{t.review.gratitudeEyebrow}
					</p>
					<button
						type="button"
						onclick={() => {
							keepsakeOpened = true;
							playGiftOpenSound();
						}}
						class="btn btn-md btn-secondary mt-4 w-full"
					>
						{t.review.revealNoteBtn}
					</button>
				{:else}
					<p class="font-editorial text-lg leading-relaxed text-[#fbf6ee] sm:text-xl">
						“{t.review.holidayNotePrefix} {visitorName}.”
					</p>
					<p class="mt-3 text-[11px] font-medium tracking-widest text-[#e6c373] uppercase">
						{t.brand}
					</p>
				{/if}
			</div>

			<div class="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
				<button
					type="button"
					onclick={resetForm}
					class="btn btn-md btn-secondary w-full sm:w-auto"
				>
					{t.review.submitAnother}
				</button>
				{#if onBack}
					<button
						type="button"
						onclick={onBack}
						class="btn btn-md btn-primary w-full sm:w-auto"
					>
						{t.review.returnHome}
					</button>
				{/if}
			</div>
		</div>
	{:else}
		<div class="mb-6 flex items-start justify-between gap-4 border-b border-[#e6c373]/15 pb-5">
			<div>
				<p class="text-[10px] font-semibold tracking-[0.34em] text-[#e6c373] uppercase">
					{t.review.eyebrow}
				</p>
				<h2 class="font-display mt-1.5 text-2xl font-semibold text-[#fbf6ee] sm:text-3xl">
					{t.review.heading}
				</h2>
			</div>
			{#if onBack}
				<button
					type="button"
					onclick={onBack}
					class="btn btn-sm btn-ghost shrink-0"
				>
					{t.review.back}
				</button>
			{/if}
		</div>

		{#if errorMessage}
			<div class="mb-5 rounded-xl border border-rose-400/40 bg-rose-950/60 px-4 py-3 text-xs text-rose-200" role="alert">
				{errorMessage}
			</div>
		{/if}

		<form onsubmit={handleSubmit} class="space-y-5">
			<div>
				<label for="visitor_name" class="block text-xs font-semibold tracking-[0.18em] text-[#e6c373] uppercase">
					{t.review.nameLabel} <span class="text-rose-400">*</span>
				</label>
				<input
					id="visitor_name"
					type="text"
					bind:value={visitorName}
					maxlength={120}
					required
					placeholder={t.review.namePlaceholder}
					class="mt-2 w-full rounded-xl border border-[#e6c373]/25 bg-black/30 px-4 py-3 text-sm text-[#fbf6ee] placeholder-[#fbf6ee]/35 focus:border-[#e6c373] focus:outline-none"
				/>
			</div>

			<div class="surface-glass-subtle space-y-5 rounded-2xl p-5">
				<StarRating label={t.review.overallLabel} bind:value={overallRating} />
				{#if overallRating > 0 && t.review.ratingNotes[overallRating]}
					<p class="text-xs text-[#e6c373]/90">{t.review.ratingNotes[overallRating]}</p>
				{/if}
				<StarRating label={t.review.staffLabel} bind:value={staffRating} />
				<StarRating label={t.review.serviceLabel} bind:value={serviceRating} />
			</div>

			<div>
				<label for="review_message" class="block text-xs font-semibold tracking-[0.18em] text-[#e6c373] uppercase">
					{t.review.messageLabel} <span class="text-rose-400">*</span>
				</label>
				<textarea
					id="review_message"
					rows={4}
					bind:value={reviewMessage}
					maxlength={2000}
					required
					placeholder={t.review.messagePlaceholder}
					class="mt-2 w-full rounded-xl border border-[#e6c373]/25 bg-black/30 px-4 py-3 text-sm text-[#fbf6ee] placeholder-[#fbf6ee]/35 focus:border-[#e6c373] focus:outline-none"
				></textarea>
			</div>

			<div>
				<span class="block text-xs font-semibold tracking-[0.18em] text-[#e6c373] uppercase">
					{t.review.photoLabel} <span class="font-normal text-[#fbf6ee]/45 normal-case">{t.review.photoHint}</span>
				</span>

				{#if !photoDataUrl}
					<div
						role="region"
						aria-label="Photo upload dropzone"
						ondragover={(e) => {
							e.preventDefault();
							isDragging = true;
						}}
						ondragleave={() => (isDragging = false)}
						ondrop={handleDrop}
						class="mt-2 flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-6 text-center transition {isDragging ? 'border-[#e6c373] bg-[#e6c373]/10' : 'border-[#e6c373]/25 bg-black/25 hover:border-[#e6c373]/50'}"
					>
						<p class="text-xs text-[#fbf6ee]/75">
							{t.review.dropPrompt}
							<label class="cursor-pointer font-semibold text-[#e6c373] underline underline-offset-4 hover:text-[#f5deb3]">
								{t.review.chooseFile}
								<input type="file" accept="image/*" onchange={handleFileInput} class="hidden" />
							</label>
						</p>
						<p class="mt-1.5 text-[11px] text-[#fbf6ee]/45">{t.review.fileLimit}</p>
					</div>
				{:else}
					<div class="surface-glass-subtle mt-2 rounded-2xl p-3.5">
						<div class="flex items-center gap-4">
							<img src={photoDataUrl} alt="Preview" class="h-16 w-16 rounded-xl object-cover border border-[#e6c373]/30" />
							<div class="min-w-0 flex-1">
								<p class="truncate text-xs font-medium text-[#fbf6ee]">{photoName}</p>
								<div class="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/10">
									<div
										class="h-full rounded-full bg-[#e6c373] transition-all duration-300"
										style="width: {uploadProgress}%"
									></div>
								</div>
								<p class="mt-1.5 text-[11px] text-[#e6c373]">{t.review.readyUpload}</p>
							</div>
							<button
								type="button"
								onclick={clearPhoto}
								class="btn btn-sm btn-ghost shrink-0"
							>
								{t.review.removePhoto}
							</button>
						</div>
					</div>
				{/if}
			</div>

			<div>
				<label for="suggestions" class="block text-xs font-semibold tracking-[0.18em] text-[#e6c373] uppercase">
					{t.review.suggestionsLabel} <span class="font-normal text-[#fbf6ee]/45 normal-case">{t.review.suggestionsOptional}</span>
				</label>
				<textarea
					id="suggestions"
					rows={2}
					bind:value={suggestions}
					maxlength={2000}
					placeholder={t.review.suggestionsPlaceholder}
					class="mt-2 w-full rounded-xl border border-[#e6c373]/25 bg-black/30 px-4 py-3 text-sm text-[#fbf6ee] placeholder-[#fbf6ee]/35 focus:border-[#e6c373] focus:outline-none"
				></textarea>
			</div>

			<button
				type="submit"
				disabled={isSubmitting}
				class="btn btn-lg btn-primary w-full"
			>
				{isSubmitting ? t.review.submittingBtn : t.review.submitBtn}
			</button>
		</form>
	{/if}
</div>
