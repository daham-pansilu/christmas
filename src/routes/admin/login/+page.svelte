<script lang="ts">
	import { enhance } from '$app/forms';
	import type { ActionData } from './$types';

	let { form }: { form: ActionData } = $props();
	let isSubmitting = $state(false);
</script>

<svelte:head>
	<title>Admin Login — Pannipitiya Team</title>
</svelte:head>

<div class="flex min-h-screen items-center justify-center bg-gradient-to-b from-[#04100c] via-[#092319] to-[#113527] px-4 py-12">
	<div class="glass-card w-full max-w-md rounded-3xl p-8">
		<div class="mb-6 text-center">
			<p class="text-xs font-semibold tracking-wider text-amber-300 uppercase">Pannipitiya Team</p>
			<h1 class="font-display mt-2 text-3xl font-bold text-white">Admin Dashboard</h1>
			<p class="mt-1 text-sm text-emerald-200/75">Sign in with your administrator account</p>
		</div>

		{#if form?.error}
			<div role="alert" class="mb-4 rounded-xl border border-red-400/40 bg-red-950/60 px-4 py-3 text-sm text-red-200">
				{form.error}
			</div>
		{/if}

		<form
			method="POST"
			action="?/login"
			use:enhance={() => {
				isSubmitting = true;
				return async ({ update }) => {
					isSubmitting = false;
					await update();
				};
			}}
			class="space-y-4"
		>
			<div>
				<label for="email" class="block text-sm font-medium text-amber-100">Email</label>
				<input
					id="email"
					name="email"
					type="email"
					required
					value={form?.email ?? ''}
					autocomplete="email"
					class="mt-1.5 w-full rounded-xl border border-emerald-200/20 bg-black/35 px-4 py-2.5 text-sm text-white placeholder-emerald-200/40 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
					placeholder="admin@example.com"
				/>
			</div>

			<div>
				<label for="password" class="block text-sm font-medium text-amber-100">Password</label>
				<input
					id="password"
					name="password"
					type="password"
					required
					autocomplete="current-password"
					class="mt-1.5 w-full rounded-xl border border-emerald-200/20 bg-black/35 px-4 py-2.5 text-sm text-white placeholder-emerald-200/40 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
					placeholder="••••••••"
				/>
			</div>

			<button
				type="submit"
				disabled={isSubmitting}
				class="w-full rounded-full bg-gradient-to-r from-amber-400 to-amber-500 px-6 py-3 text-sm font-semibold text-emerald-950 shadow-lg transition hover:from-amber-300 hover:to-amber-400 disabled:opacity-60"
			>
				{isSubmitting ? 'Signing in...' : 'Sign In'}
			</button>
		</form>

		<div class="mt-6 text-center">
			<a href="/" class="text-xs text-emerald-200/70 underline-offset-4 hover:text-amber-200 hover:underline">
				← Return to Visitor Homepage
			</a>
		</div>
	</div>
</div>
