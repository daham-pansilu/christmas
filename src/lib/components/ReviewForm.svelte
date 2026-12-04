<script lang="ts">
	import StarRating from './StarRating.svelte';

	interface Props {
		onBack: () => void;
	}

	let { onBack }: Props = $props();

	const MAX_IMAGES = 5;
	const MAX_FILE_SIZE = 3 * 1024 * 1024; // 3 MB
	const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

	let visitorName = $state('');
	let overallRating = $state(0);
	let staffRating = $state(0);
	let serviceRating = $state(0);
	let reviewMessage = $state('');
	let suggestions = $state('');

	interface SelectedPhoto {
		id: string;
		file: File;
		previewUrl: string;
	}

	let photos = $state<SelectedPhoto[]>([]);
	let errorMessage = $state('');
	let isSubmitting = $state(false);
	let uploadProgress = $state(0);
	let isSubmitted = $state(false);

	function handleFileSelect(event: Event) {
		errorMessage = '';
		const input = event.target as HTMLInputElement;
		if (!input.files) return;

		const incoming = Array.from(input.files);
		if (photos.length + incoming.length > MAX_IMAGES) {
			errorMessage = `You can upload a maximum of ${MAX_IMAGES} images.`;
			input.value = '';
			return;
		}

		for (const file of incoming) {
			if (!ALLOWED_TYPES.includes(file.type)) {
				errorMessage = `"${file.name}" is not supported. Please select JPG, JPEG, PNG, or WEBP images only.`;
				input.value = '';
				return;
			}
			if (file.size > MAX_FILE_SIZE) {
				errorMessage = `"${file.name}" is larger than 3 MB. Please choose a smaller image.`;
				input.value = '';
				return;
			}
		}

		const newPhotos: SelectedPhoto[] = incoming.map((file) => ({
			id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
			file,
			previewUrl: URL.createObjectURL(file)
		}));

		photos = [...photos, ...newPhotos];
		input.value = '';
	}

	function removePhoto(id: string) {
		const target = photos.find((p) => p.id === id);
		if (target) {
			URL.revokeObjectURL(target.previewUrl);
		}
		photos = photos.filter((p) => p.id !== id);
	}

	function resetForm() {
		visitorName = '';
		overallRating = 0;
		staffRating = 0;
		serviceRating = 0;
		reviewMessage = '';
		suggestions = '';
		photos.forEach((p) => URL.revokeObjectURL(p.previewUrl));
		photos = [];
		errorMessage = '';
		uploadProgress = 0;
		isSubmitted = false;
	}

	async function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		if (isSubmitting) return;

		errorMessage = '';

		if (!visitorName.trim()) {
			errorMessage = 'Please enter your name.';
			return;
		}
		if (overallRating < 1 || staffRating < 1 || serviceRating < 1) {
			errorMessage = 'Please select a star rating (1–5) for all three rating categories.';
			return;
		}
		if (reviewMessage.trim().length < 3) {
			errorMessage = 'Please share a brief review message about your experience.';
			return;
		}

		isSubmitting = true;
		uploadProgress = 5;

		const formData = new FormData();
		formData.append('visitor_name', visitorName.trim());
		formData.append('overall_rating', String(overallRating));
		formData.append('staff_rating', String(staffRating));
		formData.append('service_rating', String(serviceRating));
		formData.append('review_message', reviewMessage.trim());
		formData.append('suggestions', suggestions.trim());

		for (const photo of photos) {
			formData.append('photos', photo.file);
		}

		try {
			await new Promise<void>((resolve, reject) => {
				const xhr = new XMLHttpRequest();
				xhr.open('POST', '/api/reviews');

				xhr.upload.onprogress = (e) => {
					if (e.lengthComputable) {
						uploadProgress = Math.min(92, Math.round((e.loaded / e.total) * 90));
					}
				};

				xhr.onload = () => {
					uploadProgress = 100;
					try {
						const data = JSON.parse(xhr.responseText);
						if (xhr.status >= 200 && xhr.status < 300) {
							resolve();
						} else {
							reject(new Error(data.error || 'Submission failed. Please try again.'));
						}
					} catch {
						reject(new Error('Unexpected server response. Please try again.'));
					}
				};

				xhr.onerror = () => reject(new Error('Network error. Please check your connection and try again.'));
				xhr.send(formData);
			});

			photos.forEach((p) => URL.revokeObjectURL(p.previewUrl));
			photos = [];
			isSubmitted = true;
		} catch (err) {
			errorMessage = err instanceof Error ? err.message : 'Failed to submit review.';
		} finally {
			isSubmitting = false;
		}
	}
</script>

{#if isSubmitted}
	<!-- Christmas Success Screen -->
	<div class="glass-card animate-fade-up mx-auto max-w-lg rounded-3xl p-8 text-center sm:p-10">
		<div class="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-amber-400/25 to-red-600/25 ring-2 ring-amber-300/50">
			<svg class="h-11 w-11 text-amber-300 light-twinkle" viewBox="0 0 24 24" fill="currentColor">
				<path d="M12 2l2.4 6.6L21 9.3l-5 4.4 1.5 6.8L12 17l-5.5 3.5L8 13.7 3 9.3l6.6-.7L12 2z" />
			</svg>
		</div>

		<h2 class="font-display text-3xl font-bold text-amber-200 sm:text-4xl">Thank You!</h2>
		<p class="mt-3 text-base text-emerald-100/90 sm:text-lg">
			Your feedback means a lot to us.
		</p>
		<p class="mt-2 text-sm text-emerald-200/70">
			Wishing you a joyful and blessed Christmas season!
		</p>

		<div class="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
			<button
				type="button"
				onclick={() => {
					resetForm();
					onBack();
				}}
				class="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 px-7 py-3 text-sm font-semibold text-emerald-950 shadow-lg shadow-amber-500/25 transition hover:from-amber-300 hover:to-amber-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
			>
				Return to Homepage
			</button>
		</div>
	</div>
{:else}
	<div class="glass-card animate-fade-up mx-auto w-full max-w-2xl rounded-3xl p-6 sm:p-8">
		<div class="mb-6 flex items-center justify-between border-b border-amber-300/15 pb-4">
			<div>
				<h2 class="font-display text-2xl font-bold text-amber-200 sm:text-3xl">
					Share Your Experience
				</h2>
				<p class="mt-1 text-xs text-emerald-200/75 sm:text-sm">
					Pannipitiya Team • Christmas Visitor Experience
				</p>
			</div>
			<button
				type="button"
				onclick={onBack}
				class="rounded-full border border-emerald-200/20 px-3.5 py-1.5 text-xs font-medium text-emerald-100 transition hover:border-amber-300/40 hover:bg-white/5"
			>
				← Back
			</button>
		</div>

		{#if errorMessage}
			<div
				role="alert"
				class="mb-5 rounded-xl border border-red-400/40 bg-red-950/60 px-4 py-3 text-sm text-red-200"
			>
				{errorMessage}
			</div>
		{/if}

		<form onsubmit={handleSubmit} class="space-y-5" novalidate>
			<!-- 1. Visitor Name -->
			<div>
				<label for="visitor_name" class="block text-sm font-medium text-amber-100">
					Visitor Name <span class="text-red-400">*</span>
				</label>
				<input
					id="visitor_name"
					type="text"
					bind:value={visitorName}
					maxlength="120"
					required
					placeholder="Enter your name"
					class="mt-1.5 w-full rounded-xl border border-emerald-200/20 bg-black/30 px-4 py-2.5 text-sm text-white placeholder-emerald-200/40 transition focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
				/>
			</div>

			<!-- 2, 3, 4. Star Ratings -->
			<div class="grid gap-4 rounded-2xl border border-amber-300/15 bg-black/20 p-4 sm:grid-cols-1">
				<StarRating label="Overall Experience Rating" bind:value={overallRating} />
				<StarRating label="Staff Friendliness Rating" bind:value={staffRating} />
				<StarRating label="Service Quality Rating" bind:value={serviceRating} />
			</div>

			<!-- 5. Review Message -->
			<div>
				<label for="review_message" class="block text-sm font-medium text-amber-100">
					Review Message <span class="text-red-400">*</span>
				</label>
				<textarea
					id="review_message"
					rows="3"
					bind:value={reviewMessage}
					maxlength="2000"
					required
					placeholder="Tell us what you enjoyed most about your visit..."
					class="mt-1.5 w-full rounded-xl border border-emerald-200/20 bg-black/30 px-4 py-2.5 text-sm text-white placeholder-emerald-200/40 transition focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
				></textarea>
			</div>

			<!-- 6. Photo Upload -->
			<div>
				<div class="flex items-center justify-between">
					<span class="block text-sm font-medium text-amber-100">
						Photo Upload <span class="text-xs font-normal text-emerald-200/70">(Optional, max 5 images, 3 MB each)</span>
					</span>
					<span class="text-xs text-amber-300/80">{photos.length} / {MAX_IMAGES}</span>
				</div>

				{#if photos.length < MAX_IMAGES}
					<label
						class="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-amber-300/35 bg-black/20 px-4 py-5 text-center transition hover:border-amber-300/65 hover:bg-black/30"
					>
						<svg class="mb-2 h-7 w-7 text-amber-300/80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
							<path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
						</svg>
						<span class="text-xs font-medium text-emerald-100 sm:text-sm">
							Tap to choose photos (JPG, PNG, WEBP)
						</span>
						<input
							type="file"
							accept="image/jpeg,image/png,image/webp"
							multiple
							onchange={handleFileSelect}
							class="sr-only"
						/>
					</label>
				{/if}

				{#if photos.length > 0}
					<div class="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-5">
						{#each photos as photo (photo.id)}
							<div class="group relative aspect-square overflow-hidden rounded-xl border border-amber-300/25 bg-black/40">
								<img
									src={photo.previewUrl}
									alt={photo.file.name}
									class="h-full w-full object-cover"
								/>
								<button
									type="button"
									onclick={() => removePhoto(photo.id)}
									aria-label="Remove {photo.file.name}"
									class="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-red-600/90 text-xs font-bold text-white shadow transition hover:bg-red-500"
								>
									×
								</button>
							</div>
						{/each}
					</div>
				{/if}
			</div>

			<!-- 7. Suggestions for Improvement -->
			<div>
				<label for="suggestions" class="block text-sm font-medium text-amber-100">
					Suggestions for Improvement <span class="text-xs font-normal text-emerald-200/70">(Optional)</span>
				</label>
				<textarea
					id="suggestions"
					rows="2"
					bind:value={suggestions}
					maxlength="2000"
					placeholder="Any ideas to make future events even better?"
					class="mt-1.5 w-full rounded-xl border border-emerald-200/20 bg-black/30 px-4 py-2.5 text-sm text-white placeholder-emerald-200/40 transition focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
				></textarea>
			</div>

			<!-- Upload Progress -->
			{#if isSubmitting}
				<div class="space-y-1.5">
					<div class="flex justify-between text-xs text-amber-200">
						<span>Sending your Christmas feedback...</span>
						<span>{uploadProgress}%</span>
					</div>
					<div class="h-2 w-full overflow-hidden rounded-full bg-black/40">
						<div
							class="h-full rounded-full bg-gradient-to-r from-amber-400 to-red-500 transition-all duration-200"
							style="width: {uploadProgress}%"
						></div>
					</div>
				</div>
			{/if}

			<button
				type="submit"
				disabled={isSubmitting}
				class="w-full rounded-full bg-gradient-to-r from-red-700 via-red-600 to-amber-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-red-900/40 transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
			>
				{isSubmitting ? 'Submitting...' : 'Submit Christmas Review'}
			</button>
		</form>
	</div>
{/if}
