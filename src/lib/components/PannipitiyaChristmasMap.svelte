<script lang="ts">
	import { langStore, translations } from '$lib/i18n/translations.svelte';
	import { playClickSound } from '$lib/utils/sound';

	const t = $derived(translations[langStore.current]);

	type LandmarkKey = 'junction' | 'school' | 'station';
	let activeLandmark = $state<LandmarkKey | null>('junction');
	let routeKey = $state(0);
	let showLandmarkBadges = $state(true);

	function replayRoute() {
		playClickSound();
		routeKey += 1;
	}

	function toggleLandmarks() {
		playClickSound();
		showLandmarkBadges = !showLandmarkBadges;
	}
</script>

<section id="pannipitiya-map" class="mx-auto w-full max-w-6xl">
	<!-- Outer Deep Christmas-Red Showcase Frame (matching reference composition) -->
	<div
		class="surface-glass relative overflow-hidden rounded-[1.75rem] border border-[#e6c373]/30 bg-[linear-gradient(140deg,rgba(128,18,36,0.92)_0%,rgba(68,7,18,0.95)_58%,rgba(34,4,10,0.98)_100%)] p-5 shadow-[0_34px_80px_-16px_rgba(0,0,0,0.82)] sm:p-8 lg:p-10"
	>
		<div class="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
			<!-- Left Column: PANNIPITIYA Identity & CTAs -->
			<div class="text-center lg:col-span-5 lg:text-left">
				<span class="inline-flex items-center gap-2 rounded-full border border-[#e6c373]/30 bg-black/25 px-3.5 py-1 text-[10px] font-semibold tracking-[0.26em] text-[#e6c373] uppercase">
					<span class="h-1.5 w-1.5 rounded-full bg-[#e6c373]" aria-hidden="true"></span>
					{t.map.eyebrow}
				</span>

				<h2 class="font-display mt-5 text-[#fbf6ee]">
					<span class="block text-xl font-medium tracking-wide text-[#fbf6ee]/90 sm:text-2xl">
						{t.map.titleTop}
					</span>
					<span class="gold-text mt-1 block text-4xl font-bold tracking-[0.06em] sm:text-5xl">
						{t.map.titleMain}
					</span>
				</h2>

				<p class="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#fbf6ee]/85 sm:text-base lg:mx-0">
					{t.map.description}
				</p>

				<!-- Reference-Matched Dual Pill Actions -->
				<div class="mt-7 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
					<button
						type="button"
						onclick={replayRoute}
						class="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-[#fbf6ee] px-6 py-2.5 text-xs font-semibold tracking-wider text-[#2c050c] uppercase shadow-[0_10px_25px_rgba(0,0,0,0.28)] transition hover:-translate-y-0.5 hover:bg-white sm:w-auto"
					>
						{t.map.primaryCta}
					</button>

					<button
						type="button"
						onclick={toggleLandmarks}
						class="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-[#e6c373]/35 bg-[#120205]/90 px-6 py-2.5 text-xs font-semibold tracking-wider text-[#fbf6ee] uppercase shadow-[0_10px_25px_rgba(0,0,0,0.35)] transition hover:-translate-y-0.5 hover:border-[#e6c373]/70 sm:w-auto"
					>
						{t.map.secondaryCta}
					</button>
				</div>

				<!-- Geographically Accurate Pannipitiya Landmark Selector -->
				{#if showLandmarkBadges}
					<div class="mt-6 flex flex-wrap items-center justify-center gap-2 lg:justify-start">
						{#each [
							{ id: 'junction' as const, label: t.map.landmarks.junction },
							{ id: 'school' as const, label: t.map.landmarks.school },
							{ id: 'station' as const, label: t.map.landmarks.station }
						] as lm (lm.id)}
							<button
								type="button"
								onclick={() => {
									playClickSound();
									activeLandmark = lm.id;
								}}
								class="rounded-full border px-3 py-1 text-[11px] font-medium transition {activeLandmark === lm.id
									? 'border-[#e6c373] bg-[#e6c373]/20 text-[#fbf6ee]'
									: 'border-white/15 bg-black/25 text-[#fbf6ee]/70 hover:border-[#e6c373]/45'}"
							>
								{lm.label}
							</button>
						{/each}
					</div>
				{/if}
			</div>

			<!-- Right Column: Rounded Ivory/White Pannipitiya Map Card (Reference Layout) -->
			<div class="lg:col-span-7">
				<div class="overflow-hidden rounded-[1.5rem] border border-[#e6c373]/35 bg-[#fbfaf7] text-[#1f1214] shadow-[0_26px_65px_rgba(0,0,0,0.55)]">
					<!-- Map Canvas -->
					<div class="relative aspect-[4/3] w-full overflow-hidden bg-[#eae8e1] sm:aspect-[16/11]">
						<svg
							viewBox="0 0 640 440"
							class="h-full w-full select-none"
							role="img"
							aria-label="Geographically accurate map of Pannipitiya showing High Level Road, Borella Road, Dharmapala Vidyalaya, and Pannipitiya Railway Station"
						>
							<defs>
								<filter id="pinShadow" x="-30%" y="-30%" width="160%" height="160%">
									<feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#000000" flood-opacity="0.28" />
								</filter>
								<filter id="cardShadow" x="-20%" y="-20%" width="140%" height="140%">
									<feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000000" flood-opacity="0.16" />
								</filter>
							</defs>

							<!-- Subtle Urban Neighborhood Blocks -->
							<rect width="640" height="440" fill="#eae8e1" />

							<!-- Surrounding Water Tributary (North toward Thalawathugoda / Weras Ganga canal) -->
							<path
								d="M0 32 Q120 14 235 44 T460 28 T640 42 L640 0 L0 0 Z"
								fill="#bdd8ef"
								opacity="0.82"
							/>
							<circle cx="95" cy="96" r="10" fill="#bdd8ef" opacity="0.7" />
							<path d="M510 355 Q540 342 560 364 Q538 386 505 372 Z" fill="#bdd8ef" opacity="0.7" />

							<!-- Green Spaces: Dharmapala Vidyalaya Grounds & Local Parks -->
							<path d="M210 154 Q265 138 296 176 Q272 204 218 194 Z" fill="#c3dbb4" />
							<path d="M126 286 Q178 274 198 318 Q154 334 122 308 Z" fill="#c3dbb4" />
							<path d="M448 168 Q494 156 514 196 Q478 214 442 194 Z" fill="#cce1be" />
							<path d="M350 324 Q395 314 408 348 Q372 365 344 344 Z" fill="#c3dbb4" />

							<!-- Secondary Local Pannipitiya Streets -->
							<g stroke="#ffffff" stroke-width="6" stroke-linecap="round" fill="none" opacity="0.92">
								<!-- Depanama / Old Kottawa connectors -->
								<path d="M0 155 Q130 148 250 118 T445 78" />
								<path d="M62 0 Q82 140 120 262 T176 440" />
								<path d="M476 0 Q458 128 430 245 T398 440" />
								<path d="M38 358 Q210 330 370 302 T640 278" />
								<!-- Polwatta Rd & residential lanes -->
								<path d="M230 0 L256 125" />
								<path d="M190 278 Q245 345 278 440" />
								<path d="M525 110 Q555 215 584 355" />
							</g>

							<!-- Kelani Valley Railway Line (runs parallel south of High Level Rd) -->
							<path
								d="M0 322 Q180 288 338 260 T640 218"
								stroke="#a8a29e"
								stroke-width="3"
								fill="none"
							/>
							<path
								d="M0 322 Q180 288 338 260 T640 218"
								stroke="#fafaf9"
								stroke-width="2"
								stroke-dasharray="7 7"
								fill="none"
							/>

							<!-- Primary Arterial: Borella Road (B263 - North from Pannipitiya Junction toward Thalawathugoda/Pelawatte) -->
							<path
								d="M356 0 Q344 102 332 212 Q324 298 312 440"
								stroke="#ffffff"
								stroke-width="14"
								stroke-linecap="round"
								fill="none"
							/>

							<!-- Primary Arterial: High Level Road (A4 - Maharagama <-> Pannipitiya <-> Kottawa) -->
							<path
								d="M0 286 Q165 245 332 212 T640 152"
								stroke="#ffffff"
								stroke-width="17"
								stroke-linecap="round"
								fill="none"
							/>

							<!-- Subtle Road Center Hairlines -->
							<path
								d="M0 286 Q165 245 332 212 T640 152"
								stroke="#e7d9b9"
								stroke-width="1.5"
								stroke-dasharray="8 8"
								fill="none"
							/>

							<!-- Road Labels -->
							<text x="115" y="252" transform="rotate(-11 115 252)" fill="#78716c" font-size="9.5" font-weight="600" letter-spacing="0.8">
								HIGH LEVEL ROAD (A4)
							</text>
							<text x="342" y="96" transform="rotate(84 342 96)" fill="#78716c" font-size="9" font-weight="600" letter-spacing="0.8">
								BORELLA RD (B263)
							</text>
							<text x="455" y="256" transform="rotate(-8 455 256)" fill="#8c857e" font-size="8" font-weight="600">
								KELANI VALLEY LINE
							</text>

							<!-- Surrounding Geographic Directional Labels -->
							<text x="16" y="310" fill="#57534e" font-size="10" font-weight="700">
								{t.map.landmarks.maharagama}
							</text>
							<text x="536" y="138" fill="#57534e" font-size="10" font-weight="700">
								{t.map.landmarks.kottawa}
							</text>
							<text x="368" y="22" fill="#3b5266" font-size="9.5" font-weight="700">
								{t.map.landmarks.thalawathugoda}
							</text>

							<!-- Reference-Style Crimson Santa Delivery Route along High Level Road -->
							{#key routeKey}
								<path
									d="M110 385 Q185 332 162 254 Q248 232 332 212 Q390 198 424 162"
									stroke="#dc2626"
									stroke-width="4.5"
									stroke-linecap="round"
									fill="none"
									class="[stroke-dasharray:480] animate-[route-draw_1.8s_cubic-bezier(0.22,1,0.36,1)_forwards] motion-reduce:animate-none motion-reduce:[stroke-dasharray:none]"
								/>
							{/key}

							<!-- Landmark Markers -->
							<!-- 1. Dharmapala Vidyalaya (North side of High Level Rd) -->
							<g
								class="cursor-pointer focus:outline-none"
								role="button"
								tabindex="0"
								aria-label={t.map.landmarks.school}
								onclick={() => (activeLandmark = 'school')}
								onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (activeLandmark = 'school')}
							>
								<circle
									cx="252"
									cy="182"
									r={activeLandmark === 'school' ? 7 : 5}
									fill="#14532d"
									stroke="#ffffff"
									stroke-width="2"
								/>
								{#if showLandmarkBadges}
									<g transform="translate(152, 134)" filter="url(#cardShadow)">
										<rect width="138" height="24" rx="12" fill="#ffffff" />
										<text x="69" y="15.5" text-anchor="middle" fill="#14532d" font-size="9.5" font-weight="700">
											{t.map.landmarks.school}
										</text>
									</g>
								{/if}
							</g>

							<!-- 2. Pannipitiya Railway Station (South along Kelani Valley Line) -->
							<g
								class="cursor-pointer focus:outline-none"
								role="button"
								tabindex="0"
								aria-label={t.map.landmarks.station}
								onclick={() => (activeLandmark = 'station')}
								onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (activeLandmark = 'station')}
							>
								<circle
									cx="340"
									cy="260"
									r={activeLandmark === 'station' ? 7 : 5}
									fill="#7f1d1d"
									stroke="#ffffff"
									stroke-width="2"
								/>
								{#if showLandmarkBadges}
									<g transform="translate(352, 266)" filter="url(#cardShadow)">
										<rect width="150" height="24" rx="12" fill="#ffffff" />
										<text x="75" y="15.5" text-anchor="middle" fill="#5d091d" font-size="9.5" font-weight="700">
											{t.map.landmarks.station}
										</text>
									</g>
								{/if}
							</g>

							<!-- 3. Pannipitiya Junction & Bold Reference Red Pin -->
							<g
								class="cursor-pointer focus:outline-none"
								role="button"
								tabindex="0"
								aria-label={t.map.landmarks.junction}
								onclick={() => (activeLandmark = 'junction')}
								onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (activeLandmark = 'junction')}
							>
								<circle cx="332" cy="212" r="5" fill="#dc2626" stroke="#ffffff" stroke-width="2" />
								{#if showLandmarkBadges}
									<g transform="translate(262, 218)" filter="url(#cardShadow)">
										<rect width="128" height="22" rx="11" fill="#ffffff" />
										<text x="64" y="14.5" text-anchor="middle" fill="#2c050c" font-size="9" font-weight="700">
											{t.map.landmarks.junction}
										</text>
									</g>
								{/if}
							</g>

							<!-- Reference Bold Red Location Pin at Pannipitiya Destination -->
							<g transform="translate(424, 162)" filter="url(#pinShadow)">
								<path
									d="M0 0 C-14 -16, -24 -30, -24 -44 A24 24 0 1 1 24 -44 C24 -30, 14 -16, 0 0 Z"
									fill="#ef1c1c"
								/>
								<circle cx="0" cy="-44" r="10.5" fill="#ffffff" />
								<circle cx="0" cy="-44" r="4.5" fill="#ef1c1c" />
							</g>

							<!-- PANNIPITIYA Identity Badge near Pin -->
							<g transform="translate(362, 62)" filter="url(#cardShadow)">
								<rect width="124" height="28" rx="14" fill="#3c0711" stroke="#e6c373" stroke-width="1.2" />
								<text x="62" y="18" text-anchor="middle" fill="#fbf6ee" font-size="11" font-weight="700" letter-spacing="1.5">
									PANNIPITIYA
								</text>
							</g>

							<!-- Floating White "Santa Claus is on the way" Card along Route -->
							<g transform="translate(106, 290)" filter="url(#cardShadow)">
								<rect width="144" height="52" rx="12" fill="#ffffff" />
								<text x="72" y="21" text-anchor="middle" fill="#18181b" font-size="11.5" font-weight="700">
									{t.map.sleighBadgeTitle}
								</text>
								<text x="72" y="36" text-anchor="middle" fill="#71717a" font-size="9" font-weight="500">
									{t.map.sleighBadgeSub}
								</text>
							</g>

							<!-- Miniature Festive Sleigh Marker on Route -->
							<g transform="translate(155, 336)">
								<circle cx="16" cy="14" r="14" fill="#ffffff" filter="url(#cardShadow)" />
								<path d="M7 18 L22 18 C25 18, 26 14, 24 12 L21 15 L10 15 Z" fill="#b91c1c" />
								<circle cx="15" cy="11" r="2.6" fill="#2c050c" />
								<path d="M5 20 L25 20" stroke="#caa04f" stroke-width="1.5" stroke-linecap="round" />
							</g>
						</svg>
					</div>

					<!-- Bottom Ivory Status Bar (matched to reference image) -->
					<div class="flex items-center gap-3.5 border-t border-stone-200 bg-white px-5 py-4 sm:px-6">
						<div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#e6c373]/40 bg-[#4a0915]">
							<svg viewBox="0 0 24 24" class="h-5 w-5 text-[#f5deb3]" fill="currentColor" aria-hidden="true">
								<path d="M12 2c2.2 0 4 1.6 4.4 3.7L18 7H6l1.6-1.3C8 3.6 9.8 2 12 2Zm-6 7h12a2 2 0 0 1 2 2v1a2 2 0 0 1-2 2h-1.1a5 5 0 0 1-9.8 0H6a2 2 0 0 1-2-2v-1a2 2 0 0 1 2-2Z" />
							</svg>
						</div>
						<div class="min-w-0">
							<p class="truncate text-xs font-bold text-stone-900 sm:text-sm">
								{t.map.statusTitle}
							</p>
							<p class="mt-0.5 truncate text-[11px] text-stone-500">
								{t.map.statusSub}
							</p>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</section>

