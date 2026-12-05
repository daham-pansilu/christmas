<script lang="ts">
	// Deterministic lightweight snowflake configuration (32 flakes for smooth 60fps on mobile & laptops)
	const snowflakes = Array.from({ length: 32 }, (_, i) => ({
		id: i,
		left: `${(i * 3.17 + (i % 5) * 2.1) % 100}%`,
		size: `${3 + (i % 4) * 1.6}px`,
		duration: `${10 + (i % 7) * 2.2}s`,
		delay: `${-((i * 1.37) % 14)}s`,
		drift: `${(i % 2 === 0 ? 1 : -1) * (12 + (i % 5) * 8)}px`,
		opacity: 0.45 + (i % 4) * 0.14
	}));

	const stars = Array.from({ length: 24 }, (_, i) => ({
		x: `${(i * 4.3 + (i % 3) * 3.7) % 98}%`,
		y: `${4 + ((i * 7.1) % 42)}%`,
		size: i % 3 === 0 ? 3 : 2,
		delay: `${(i * 0.4) % 3}s`
	}));
</script>

<div class="fixed inset-0 -z-10 overflow-hidden bg-gradient-to-b from-[#04100c] via-[#092319] to-[#113527]" aria-hidden="true">
	<!-- Warm festive aurora / glow -->
	<div
		class="absolute -top-32 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full opacity-25 blur-[110px]"
		style="background: radial-gradient(circle, rgba(251,191,36,0.45) 0%, rgba(185,28,28,0.25) 50%, transparent 75%);"
	></div>

	<!-- Twinkling Stars -->
	{#each stars as star}
		<div
			class="light-twinkle absolute rounded-full bg-amber-100"
			style="left: {star.x}; top: {star.y}; width: {star.size}px; height: {star.size}px; --twinkle-delay: {star.delay}; --twinkle-duration: 3.2s;"
		></div>
	{/each}

	<!-- Glowing Full Moon -->
	<div class="absolute right-[8%] top-[8%] h-16 w-16 rounded-full bg-amber-50/90 shadow-[0_0_50px_14px_rgba(253,230,138,0.28)] sm:h-20 sm:w-20"></div>

	<!-- Flying Santa Claus & Reindeer Sleigh -->
	<div class="santa-sleigh">
		<svg
			width="220"
			height="64"
			viewBox="0 0 220 64"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			class="h-11 w-auto drop-shadow-[0_4px_12px_rgba(251,191,36,0.35)] sm:h-14"
		>
			<!-- Reins -->
			<path d="M72 37 Q105 42 138 34" stroke="#FCD34D" stroke-width="1.2" stroke-dasharray="2 2" opacity="0.75" />
			<!-- Lead Reindeer -->
			<g transform="translate(168, 18)">
				<ellipse cx="14" cy="18" rx="10" ry="5.5" fill="#78350F" />
				<path d="M20 15 L25 7 L29 8 L25 16 Z" fill="#78350F" />
				<!-- Antlers -->
				<path d="M25 7 L23 1 M25 4 L27 2 M27 7 L30 2" stroke="#FDE68A" stroke-width="1.3" stroke-linecap="round" />
				<!-- Rudolph's glowing red nose -->
				<circle cx="30" cy="8.5" r="2" fill="#EF4444" />
				<!-- Legs -->
				<path d="M8 22 L4 30 M11 22 L10 30 M18 22 L22 29 M20 22 L25 28" stroke="#78350F" stroke-width="2" stroke-linecap="round" />
			</g>
			<!-- Second Reindeer -->
			<g transform="translate(130, 21)">
				<ellipse cx="14" cy="18" rx="9.5" ry="5" fill="#92400E" />
				<path d="M20 15 L24 8 L28 9 L24 16 Z" fill="#92400E" />
				<path d="M24 8 L22 2 M26 8 L29 3" stroke="#FDE68A" stroke-width="1.2" stroke-linecap="round" />
				<path d="M8 22 L5 29 M12 22 L11 29 M18 22 L21 29" stroke="#92400E" stroke-width="1.8" stroke-linecap="round" />
			</g>
			<!-- Sleigh -->
			<g transform="translate(14, 22)">
				<!-- Runners -->
				<path d="M4 32 Q28 36 58 31 Q64 29 66 25" stroke="#FBBF24" stroke-width="2.4" stroke-linecap="round" fill="none" />
				<path d="M16 27 L16 33 M44 27 L44 32" stroke="#FBBF24" stroke-width="2" />
				<!-- Sleigh Body -->
				<path d="M8 16 Q10 28 24 28 L48 28 Q58 28 60 18 L48 18 L44 22 L18 22 Z" fill="#B91C1C" stroke="#FBBF24" stroke-width="1.4" />
				<!-- Gift Sack -->
				<circle cx="20" cy="15" r="7" fill="#15803D" />
				<rect x="24" y="10" width="7" height="7" rx="1" fill="#F59E0B" />
				<!-- Santa -->
				<circle cx="38" cy="14" r="5.5" fill="#DC2626" />
				<circle cx="38" cy="8" r="3.5" fill="#FDE68A" />
				<!-- Santa Hat -->
				<path d="M34.5 7 L38 2 L42 7 Z" fill="#DC2626" />
				<circle cx="38" cy="2" r="1.4" fill="#FFFFFF" />
			</g>
		</svg>
	</div>

	<!-- Distant Snowy Mountains & Forest Silhouette -->
	<svg
		class="absolute bottom-0 left-0 w-full h-56 sm:h-72 text-[#071f16]"
		viewBox="0 0 1440 320"
		preserveAspectRatio="none"
		fill="currentColor"
	>
		<path
			d="M0,224L80,192C160,160,320,96,480,117.3C640,139,800,245,960,245.3C1120,245,1280,139,1360,85.3L1440,32L1440,320L0,320Z"
			opacity="0.6"
		/>
		<path
			d="M0,256L60,240C120,224,240,192,360,197.3C480,203,600,245,720,250.7C840,256,960,224,1080,208C1200,192,1320,192,1380,192L1440,192L1440,320L0,320Z"
			fill="#061912"
		/>
	</svg>

	<!-- Decorated Christmas Tree (Left) -->
	<svg
		class="absolute bottom-8 left-2 h-44 w-auto opacity-90 sm:left-10 sm:h-64"
		viewBox="0 0 140 200"
		fill="none"
	>
		<rect x="62" y="168" width="16" height="28" rx="2" fill="#451A03" />
		<polygon points="70,18 28,75 112,75" fill="#14532D" />
		<polygon points="70,48 20,115 120,115" fill="#166534" />
		<polygon points="70,82 12,168 128,168" fill="#15803D" />
		<!-- Star -->
		<polygon points="70,4 74,14 84,14 76,20 79,30 70,24 61,30 64,20 56,14 66,14" fill="#FBBF24" />
		<!-- Glowing Ornaments -->
		<circle cx="58" cy="64" r="3.5" fill="#FBBF24" class="light-twinkle" style="--twinkle-delay: 0.2s;" />
		<circle cx="82" cy="70" r="3.5" fill="#EF4444" class="light-twinkle" style="--twinkle-delay: 0.8s;" />
		<circle cx="48" cy="105" r="4" fill="#EF4444" class="light-twinkle" style="--twinkle-delay: 1.4s;" />
		<circle cx="72" cy="98" r="4" fill="#FDE047" class="light-twinkle" style="--twinkle-delay: 0.5s;" />
		<circle cx="94" cy="108" r="3.5" fill="#FBBF24" class="light-twinkle" style="--twinkle-delay: 1.1s;" />
		<circle cx="40" cy="148" r="4.5" fill="#FDE047" class="light-twinkle" style="--twinkle-delay: 0.3s;" />
		<circle cx="70" cy="142" r="4.5" fill="#EF4444" class="light-twinkle" style="--twinkle-delay: 1.6s;" />
		<circle cx="98" cy="150" r="4" fill="#FBBF24" class="light-twinkle" style="--twinkle-delay: 0.9s;" />
	</svg>

	<!-- Decorated Christmas Tree (Right) -->
	<svg
		class="absolute bottom-8 right-2 hidden h-48 w-auto opacity-85 sm:block sm:right-12 sm:h-60"
		viewBox="0 0 140 200"
		fill="none"
	>
		<rect x="62" y="168" width="16" height="28" rx="2" fill="#451A03" />
		<polygon points="70,18 28,75 112,75" fill="#14532D" />
		<polygon points="70,48 20,115 120,115" fill="#166534" />
		<polygon points="70,82 12,168 128,168" fill="#15803D" />
		<polygon points="70,4 74,14 84,14 76,20 79,30 70,24 61,30 64,20 56,14 66,14" fill="#FBBF24" />
		<circle cx="62" cy="66" r="3.5" fill="#EF4444" class="light-twinkle" style="--twinkle-delay: 0.6s;" />
		<circle cx="80" cy="64" r="3.5" fill="#FDE047" class="light-twinkle" style="--twinkle-delay: 1.2s;" />
		<circle cx="52" cy="106" r="4" fill="#FBBF24" class="light-twinkle" style="--twinkle-delay: 0.1s;" />
		<circle cx="88" cy="104" r="4" fill="#EF4444" class="light-twinkle" style="--twinkle-delay: 1.5s;" />
		<circle cx="44" cy="150" r="4" fill="#EF4444" class="light-twinkle" style="--twinkle-delay: 0.7s;" />
		<circle cx="74" cy="146" r="4.5" fill="#FDE047" class="light-twinkle" style="--twinkle-delay: 1.3s;" />
		<circle cx="100" cy="152" r="4" fill="#FBBF24" class="light-twinkle" style="--twinkle-delay: 0.4s;" />
	</svg>

	<!-- Rolling Moonlit Snow Drifts -->
	<svg class="absolute bottom-0 left-0 h-20 w-full sm:h-28" viewBox="0 0 1440 120" preserveAspectRatio="none">
		<defs>
			<linearGradient id="snow-back" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0%" stop-color="#9fc3cf" />
				<stop offset="100%" stop-color="#3f6b66" />
			</linearGradient>
			<linearGradient id="snow-front" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0%" stop-color="#eef7fb" />
				<stop offset="45%" stop-color="#a9c9d3" />
				<stop offset="100%" stop-color="#2f5a52" />
			</linearGradient>
		</defs>
		<path
			d="M0,50 C140,5 300,15 440,45 C600,80 740,20 900,28 C1060,36 1180,75 1300,45 C1370,28 1410,25 1440,30 L1440,120 L0,120Z"
			fill="url(#snow-back)"
			opacity="0.85"
		/>
		<path
			d="M0,62 C120,40 260,50 380,72 C520,98 660,78 780,68 C940,55 1040,90 1180,74 C1300,60 1380,52 1440,64 L1440,120 L0,120Z"
			fill="url(#snow-front)"
		/>
	</svg>

	<!-- Gift Boxes beside the left tree -->
	<svg class="absolute bottom-7 left-28 h-12 w-auto sm:left-52 sm:h-16" viewBox="0 0 90 60" fill="none">
		<rect x="4" y="22" width="36" height="34" rx="3" fill="#B91C1C" />
		<path d="M22 22 V56 M4 36 H40" stroke="#FBBF24" stroke-width="4" />
		<path d="M22 22 C10 8 6 22 22 22 C38 22 34 8 22 22" stroke="#FBBF24" stroke-width="3" />
		<rect x="46" y="34" width="28" height="23" rx="3" fill="#15803D" />
		<path d="M60 34 V57" stroke="#FEF3C7" stroke-width="4" />
		<path d="M60 34 C50 23 48 34 60 34 C72 34 70 23 60 34" stroke="#FEF3C7" stroke-width="2.5" />
	</svg>

	<!-- Friendly Snowman beside the right tree -->
	<svg class="absolute bottom-7 right-52 hidden h-32 w-auto sm:block" viewBox="0 0 100 130" fill="none">
		<path d="M28 74 L6 58 M13 63 L8 68 M72 74 L94 56 M86 62 L93 65" stroke="#78350F" stroke-width="3" stroke-linecap="round" />
		<circle cx="50" cy="100" r="28" fill="#F1F8FC" />
		<circle cx="50" cy="66" r="21" fill="#F8FCFF" />
		<circle cx="50" cy="36" r="16" fill="#FFFFFF" />
		<!-- Hat -->
		<rect x="33" y="21" width="34" height="5" rx="2" fill="#111827" />
		<rect x="39" y="4" width="22" height="19" rx="2" fill="#111827" />
		<rect x="39" y="17" width="22" height="5" fill="#B91C1C" />
		<!-- Face -->
		<circle cx="44" cy="33" r="2" fill="#111827" />
		<circle cx="56" cy="33" r="2" fill="#111827" />
		<path d="M50 37 L66 41 L50 43 Z" fill="#F97316" />
		<path d="M43 45 Q49 49 56 46" stroke="#111827" stroke-width="1.6" stroke-linecap="round" />
		<!-- Scarf -->
		<path d="M35 48 Q50 57 65 48 L66 55 Q50 64 34 55 Z" fill="#DC2626" />
		<path d="M38 55 L34 74 L43 75 L46 58 Z" fill="#B91C1C" />
		<!-- Buttons -->
		<circle cx="50" cy="66" r="2.5" fill="#111827" />
		<circle cx="50" cy="77" r="2.5" fill="#111827" />
		<circle cx="50" cy="90" r="2.5" fill="#111827" />
	</svg>

	<!-- Continuous Optimized Snowfall -->
	{#each snowflakes as flake (flake.id)}
		<div
			class="snowflake"
			style="
				--flake-left: {flake.left};
				--flake-size: {flake.size};
				--flake-duration: {flake.duration};
				--flake-delay: {flake.delay};
				--flake-drift: {flake.drift};
				--flake-opacity: {flake.opacity};
			"
		></div>
	{/each}
</div>
