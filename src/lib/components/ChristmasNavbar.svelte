<script lang="ts">
	import { onDestroy, onMount, tick } from 'svelte';
	import { langStore, translations, type Language } from '$lib/i18n/translations.svelte';
	import { playClickSound } from '$lib/utils/sound';

	interface Props {
		showForm: boolean;
		submissionsOpen: boolean;
		onSelectHome: () => void;
		onOpenReview: () => void;
	}

	let { showForm, submissionsOpen, onSelectHome, onOpenReview }: Props = $props();

	type SectionKey = 'home' | 'pannipitiya-map' | 'gifts' | 'card-studio' | 'secret-letter' | 'review';
	let activeSection = $state<SectionKey>('home');
	let mobileOpen = $state(false);
	let menuBtnRef = $state<HTMLButtonElement | null>(null);
	let closeBtnRef = $state<HTMLButtonElement | null>(null);

	const t = $derived(translations[langStore.current]);

	const navLinks = $derived([
		{ id: 'home' as const, href: '#home', label: t.nav.home },
		{ id: 'pannipitiya-map' as const, href: '#pannipitiya-map', label: t.nav.map },
		{ id: 'gifts' as const, href: '#gifts', label: t.nav.gifts },
		{ id: 'card-studio' as const, href: '#card-studio', label: t.nav.card },
		{ id: 'secret-letter' as const, href: '#secret-letter', label: t.nav.letter }
	]);

	function setLang(lang: Language) {
		if (langStore.current === lang) return;
		playClickSound();
		langStore.set(lang);
	}

	function lockScroll(lock: boolean) {
		if (typeof document === 'undefined') return;
		document.body.style.overflow = lock ? 'hidden' : '';
	}

	async function openMobileMenu() {
		playClickSound();
		mobileOpen = true;
		lockScroll(true);
		await tick();
		closeBtnRef?.focus();
	}

	async function closeMobileMenu(restoreFocus = true) {
		if (!mobileOpen) return;
		mobileOpen = false;
		lockScroll(false);
		if (restoreFocus) {
			await tick();
			menuBtnRef?.focus();
		}
	}

	function handleNavClick(id: SectionKey, href: string) {
		playClickSound();
		activeSection = id;
		closeMobileMenu(false);

		if (showForm) {
			onSelectHome();
			setTimeout(() => {
				if (id === 'home') {
					window.scrollTo({ top: 0, behavior: 'smooth' });
				} else {
					document.querySelector(href)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
				}
			}, 60);
			return;
		}

		if (id === 'home') {
			window.scrollTo({ top: 0, behavior: 'smooth' });
		} else {
			document.querySelector(href)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
		}
	}

	function handleReviewClick() {
		closeMobileMenu(false);
		activeSection = 'review';
		onOpenReview();
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && mobileOpen) {
			closeMobileMenu(true);
		}
	}

	onMount(() => {
		const sections = ['home', 'pannipitiya-map', 'gifts', 'card-studio', 'secret-letter'] as const;
		const observer = new IntersectionObserver(
			(entries) => {
				if (showForm) return;
				for (const entry of entries) {
					if (entry.isIntersecting) {
						activeSection = entry.target.id as SectionKey;
					}
				}
			},
			{ rootMargin: '-35% 0px -50% 0px', threshold: 0.01 }
		);

		for (const id of sections) {
			const el = document.getElementById(id);
			if (el) observer.observe(el);
		}

		return () => observer.disconnect();
	});

	onDestroy(() => {
		lockScroll(false);
	});

	const currentActive = $derived(showForm ? 'review' : activeSection);
</script>

<svelte:window onkeydown={handleKeydown} />

<header class="sticky top-0 z-40 px-3 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-2 sm:px-6">
	<div class="mx-auto max-w-6xl">
		<!-- Floating Pill Navigation Capsule -->
		<div
			class="animate-fade-up flex items-center justify-between gap-2 rounded-full border border-[#e6c373]/28 bg-[#1b0308]/82 px-3.5 py-2 shadow-[0_18px_45px_rgba(0,0,0,0.58),inset_0_1px_0_rgba(255,250,240,0.12)] backdrop-blur-xl sm:px-5 sm:py-2.5"
		>
			<!-- Brand Wordmark -->
			<button
				type="button"
				onclick={() => handleNavClick('home', '#home')}
				class="min-w-0 rounded-full px-2 py-1 text-left transition hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c373]"
			>
				<span class="font-display block truncate text-sm font-semibold tracking-wide text-[#fbf6ee] sm:text-base">
					{t.brand}
				</span>
			</button>

			<!-- Desktop Navigation Links -->
			<nav class="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
				{#each navLinks as link (link.id)}
					<button
						type="button"
						onclick={() => handleNavClick(link.id, link.href)}
						class="rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-300 {currentActive === link.id
							? 'border border-[#e6c373]/40 bg-[#e6c373]/16 text-[#fbf6ee] shadow-sm'
							: 'border border-transparent text-[#fbf6ee]/75 hover:bg-white/[0.05] hover:text-[#fbf6ee]'}"
					>
						{link.label}
					</button>
				{/each}

				{#if submissionsOpen}
					<button
						type="button"
						onclick={handleReviewClick}
						class="ml-1 rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-300 {currentActive === 'review'
							? 'bg-[#e6c373] text-[#1f0409] shadow-[0_6px_18px_rgba(230,195,115,0.4)]'
							: 'border border-[#e6c373]/40 bg-[#e6c373]/12 text-[#e6c373] hover:bg-[#e6c373]/22'}"
					>
						{t.nav.review}
					</button>
				{/if}
			</nav>

			<!-- Right Controls: Language Switcher + Mobile Toggle -->
			<div class="flex shrink-0 items-center gap-2">
				<!-- EN | සිංහල Pill Switcher -->
				<div
					class="inline-flex items-center rounded-full border border-[#e6c373]/28 bg-black/35 p-0.5"
					role="group"
					aria-label="Language switcher"
				>
					<button
						type="button"
						onclick={() => setLang('en')}
						aria-pressed={langStore.current === 'en'}
						class="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all duration-200 {langStore.current === 'en'
							? 'bg-[#e6c373] text-[#1f0409] shadow-sm'
							: 'text-[#fbf6ee]/70 hover:text-[#fbf6ee]'}"
					>
						EN
					</button>
					<button
						type="button"
						onclick={() => setLang('si')}
						aria-pressed={langStore.current === 'si'}
						class="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all duration-200 {langStore.current === 'si'
							? 'bg-[#e6c373] text-[#1f0409] shadow-sm'
							: 'text-[#fbf6ee]/70 hover:text-[#fbf6ee]'}"
					>
						සිංහල
					</button>
				</div>

				<!-- Mobile Menu Toggle -->
				<button
					bind:this={menuBtnRef}
					type="button"
					onclick={() => (mobileOpen ? closeMobileMenu(true) : openMobileMenu())}
					aria-expanded={mobileOpen}
					aria-label={mobileOpen ? t.nav.close : t.nav.menu}
					class="flex h-9 w-9 items-center justify-center rounded-full border border-[#e6c373]/30 bg-white/[0.05] text-[#fbf6ee] transition hover:border-[#e6c373]/60 lg:hidden"
				>
					<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
						{#if mobileOpen}
							<path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
						{:else}
							<path stroke-linecap="round" stroke-linejoin="round" d="M4 7h16M4 12h16M4 17h16" />
						{/if}
					</svg>
				</button>
			</div>
		</div>
	</div>
</header>

<!-- Animated Mobile Navigation Panel -->
{#if mobileOpen}
	<div
		class="fixed inset-0 z-50 flex flex-col bg-[#080103]/80 p-3 pt-[calc(0.75rem+env(safe-area-inset-top))] backdrop-blur-xl transition-opacity duration-300 lg:hidden"
		onclick={() => closeMobileMenu(true)}
		role="dialog"
		aria-modal="true"
		aria-label="Mobile navigation menu"
		tabindex="-1"
		onkeydown={handleKeydown}
	>
		<div
			class="surface-glass animate-fade-up mx-auto w-full max-w-md overflow-hidden rounded-[1.75rem] p-5 shadow-[0_32px_70px_rgba(0,0,0,0.85)]"
			onclick={(e) => e.stopPropagation()}
			onkeydown={(e) => e.stopPropagation()}
			role="presentation"
		>
			<div class="flex items-center justify-between border-b border-[#e6c373]/18 pb-4">
				<span class="font-display text-base font-semibold text-[#fbf6ee]">{t.brand}</span>
				<button
					bind:this={closeBtnRef}
					type="button"
					onclick={() => closeMobileMenu(true)}
					aria-label={t.nav.close}
					class="flex h-9 w-9 items-center justify-center rounded-full border border-[#e6c373]/30 bg-white/[0.05] text-[#fbf6ee] hover:border-[#e6c373]/60"
				>
					<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
						<path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
					</svg>
				</button>
			</div>

			<nav class="mt-4 flex flex-col gap-2" aria-label="Mobile sections">
				{#each navLinks as link, i (link.id)}
					<button
						type="button"
						onclick={() => handleNavClick(link.id, link.href)}
						style="animation-delay: {i * 45}ms;"
						class="animate-fade-up flex items-center justify-between rounded-2xl px-4 py-3 text-left text-sm font-medium transition {currentActive === link.id
							? 'border border-[#e6c373]/45 bg-[#e6c373]/15 text-[#fbf6ee]'
							: 'border border-transparent bg-white/[0.03] text-[#fbf6ee]/80 hover:bg-white/[0.07]'}"
					>
						<span>{link.label}</span>
						{#if currentActive === link.id}
							<span class="h-1.5 w-1.5 rounded-full bg-[#e6c373]" aria-hidden="true"></span>
						{/if}
					</button>
				{/each}

				{#if submissionsOpen}
					<button
						type="button"
						onclick={handleReviewClick}
						style="animation-delay: 180ms;"
						class="animate-fade-up btn btn-md btn-primary mt-2 w-full"
					>
						{t.nav.review}
					</button>
				{/if}
			</nav>

			<!-- Mobile Language Bar -->
			<div class="mt-5 flex items-center justify-between border-t border-[#e6c373]/18 pt-4">
				<span class="text-xs text-[#fbf6ee]/65">Language / භාෂාව</span>
				<div class="inline-flex items-center rounded-full border border-[#e6c373]/30 bg-black/40 p-0.5">
					<button
						type="button"
						onclick={() => setLang('en')}
						class="rounded-full px-3 py-1 text-xs font-semibold transition {langStore.current === 'en'
							? 'bg-[#e6c373] text-[#1f0409]'
							: 'text-[#fbf6ee]/75'}"
					>
						EN
					</button>
					<button
						type="button"
						onclick={() => setLang('si')}
						class="rounded-full px-3 py-1 text-xs font-semibold transition {langStore.current === 'si'
							? 'bg-[#e6c373] text-[#1f0409]'
							: 'text-[#fbf6ee]/75'}"
					>
						සිංහල
					</button>
				</div>
			</div>
		</div>
	</div>
{/if}
