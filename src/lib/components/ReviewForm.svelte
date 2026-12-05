<script lang="ts">
	import StarRating from './StarRating.svelte';

	interface Props {
		onBack: () => void;
	}

	let { onBack }: Props = $props();

	let visitorName = $state('');
	let overallRating = $state(0);
	let staffRating = $state(0);
	let serviceRating = $state(0);
	let reviewMessage = $state('');
	let suggestions = $state('');

	let errorMessage = $state('');
	let isSubmitting = $state(false);
	let isSubmitted = $state(false);

	function resetForm() {
		visitorName = '';
		overallRating = 0;
		staffRating = 0;
		serviceRating = 0;
		reviewMessage = '';
		suggestions = '';
		errorMessage = '';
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

		try {
			const response = await fetch('/api/reviews', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					visitor_name: visitorName.trim(),
					overall_rating: overallRating,
					staff_rating: staffRating,
					service_rating: serviceRating,
					review_message: reviewMessage.trim(),
					suggestions: suggestions.trim()
				})
			}).catch(() => {
				throw new Error('Network error. Please check your connection and try again.');
			});

			if (!response.ok) {
				const data = await response.json().catch(() => ({}));
				throw new Error(data.error || 'Submission failed. Please try again.');
			}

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

			<!-- 6. Suggestions for Improvement -->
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
