<script lang="ts">
	const snowflakes = Array.from({ length: 26 }, (_, i) => ({
		id: i,
		left: `${(i * 3.85 + (i % 5) * 1.9) % 98}%`,
		size: `${2.2 + (i % 3) * 1.4}px`,
		duration: `${12 + (i % 6) * 2.4}s`,
		delay: `${-((i * 1.6) % 15)}s`,
		drift: `${(i % 2 === 0 ? 1 : -1) * (10 + (i % 4) * 6)}px`,
		opacity: 0.28 + (i % 4) * 0.12
	}));

	const bokehFlakes = Array.from({ length: 7 }, (_, i) => ({
		id: i,
		left: `${8 + i * 14}%`,
		size: `${8 + (i % 3) * 4}px`,
		duration: `${19 + (i % 3) * 4}s`,
		delay: `${-((i * 2.7) % 14)}s`,
		drift: `${(i % 2 === 0 ? 1 : -1) * 18}px`,
		opacity: 0.12 + (i % 2) * 0.06
	}));

	const stars = Array.from({ length: 24 }, (_, i) => ({
		x: `${(i * 4.3 + 2) % 96}%`,
		y: `${4 + ((i * 7.1) % 48)}%`,
		size: i % 4 === 0 ? 2.6 : 1.5,
		delay: `${(i * 0.45) % 4}s`
	}));

	const garlandLights = Array.from({ length: 16 }, (_, i) => ({
		id: i,
		left: `${3 + i * 6.2}%`,
		top: `${6 + Math.sin((i / 15) * Math.PI) * 10}px`,
		color: i % 3 === 0 ? '#f5deb3' : i % 3 === 1 ? '#e6c373' : '#fbf6ee',
		delay: `${(i % 5) * 0.4}s`
	}));

	const sideOrnaments = [
		{ left: '3%', cord: 92, size: 26, tone: '#881337', duration: '5.5s' },
		{ left: '95%', cord: 118, size: 24, tone: '#b48a3e', duration: '6.2s' }
	];
</script>

<div
	class="fixed inset-0 -z-10 overflow-hidden bg-[radial-gradient(ellipse_at_top,#4a0915_0%,#24040a_48%,#100104_100%)]"
	aria-hidden="true"
>
	<!-- Subtle Champagne Spotlight Atmosphere -->
	<div
		class="absolute -top-40 left-1/2 h-[540px] w-[900px] -translate-x-1/2 rounded-full opacity-25 blur-[130px]"
		style="background: radial-gradient(circle, rgba(230,195,115,0.4) 0%, rgba(153,27,27,0.22) 55%, transparent 78%);"
	></div>
	<div
		class="absolute bottom-0 right-0 h-[420px] w-[640px] translate-x-1/4 translate-y-1/4 rounded-full opacity-15 blur-[120px]"
		style="background: radial-gradient(circle, rgba(223,184,99,0.3) 0%, transparent 72%);"
	></div>

	<!-- Delicate Overhead Festive Lights Arc -->
	<svg class="absolute left-0 top-0 h-8 w-full opacity-40" viewBox="0 0 1200 32" preserveAspectRatio="none" fill="none">
		<path d="M0 4 Q600 28 1200 4" stroke="#e6c373" stroke-opacity="0.35" stroke-width="1" />
	</svg>
	{#each garlandLights as bulb (bulb.id)}
		<span
			class="light-twinkle absolute h-1.5 w-1.5 rounded-full"
			style="left: {bulb.left}; top: {bulb.top}; background: {bulb.color}; box-shadow: 0 0 8px 2px {bulb.color}66; --twinkle-delay: {bulb.delay};"
		></span>
	{/each}

	<!-- Subtle Hanging Edge Ornaments (Desktop Only) -->
	{#each sideOrnaments as orb}
		<div
			class="bauble absolute top-0 hidden flex-col items-center opacity-75 xl:flex"
			style="left: {orb.left}; --sway-duration: {orb.duration};"
		>
			<span class="w-px bg-[#e6c373]/40" style="height: {orb.cord}px;"></span>
			<span class="h-1.5 w-2.5 rounded-xs bg-[#e6c373]/80"></span>
			<span
				class="rounded-full border border-[#e6c373]/40 shadow-[0_10px_24px_rgba(0,0,0,0.5)]"
				style="width: {orb.size}px; height: {orb.size}px; background: radial-gradient(circle at 32% 28%, #fbf6ee 0%, {orb.tone} 32%, #240309 100%);"
			></span>
		</div>
	{/each}

	<!-- Soft Luminous Moonlight Effect -->
	<div class="pointer-events-none absolute right-[7%] top-[9%] sm:right-[10%] sm:top-[10%]">
		<div
			class="h-24 w-24 -translate-x-1/4 -translate-y-1/4 rounded-full opacity-35 blur-2xl sm:h-36 sm:w-36"
			style="background: radial-gradient(circle, rgba(251, 246, 238, 0.55) 0%, rgba(230, 195, 115, 0.2) 55%, transparent 75%);"
		></div>
		<div
			class="absolute inset-0 m-auto h-11 w-11 rounded-full opacity-75 sm:h-16 sm:w-16"
			style="background: radial-gradient(circle at 35% 35%, #fffcf5 0%, #f5deb3 58%, rgba(230, 195, 115, 0.25) 100%); box-shadow: 0 0 38px 8px rgba(245, 222, 179, 0.22);"
		></div>
	</div>

	<!-- Subtle Glowing Stars -->
	{#each stars as star}
		<div
			class="light-twinkle absolute rounded-full bg-[#fbf6ee]"
			style="left: {star.x}; top: {star.y}; width: {star.size}px; height: {star.size}px; box-shadow: 0 0 6px rgba(245, 222, 179, 0.5); --twinkle-delay: {star.delay};"
		></div>
	{/each}

	<!-- Luxury Art-Directed Santa Sleigh & Team of 4 Flying Reindeer -->
	<div class="santa-flight">
		<svg
			viewBox="0 0 420 96"
			class="h-12 w-auto opacity-85 drop-shadow-[0_6px_18px_rgba(0,0,0,0.55)] sm:h-16 lg:h-[74px]"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<defs>
				<linearGradient id="sleighGold" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0%" stop-color="#caa04f" />
					<stop offset="50%" stop-color="#f5deb3" />
					<stop offset="100%" stop-color="#e6c373" />
				</linearGradient>
				<linearGradient id="snowTrail" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0%" stop-color="#fbf6ee" stop-opacity="0" />
					<stop offset="55%" stop-color="#f5deb3" stop-opacity="0.28" />
					<stop offset="100%" stop-color="#fbf6ee" stop-opacity="0.65" />
				</linearGradient>
			</defs>

			<!-- Gentle Sparkling Snow & Stardust Trail behind Sleigh -->
			<path d="M4 66 Q46 72 86 64" stroke="url(#snowTrail)" stroke-width="1.6" stroke-linecap="round" />
			<path d="M18 58 Q56 64 88 57" stroke="url(#snowTrail)" stroke-width="1" stroke-dasharray="2 5" />
			<circle cx="28" cy="64" r="1.3" fill="#fbf6ee" opacity="0.5" />
			<circle cx="48" cy="60" r="1.7" fill="#f5deb3" opacity="0.65" />
			<circle cx="66" cy="67" r="1.2" fill="#fbf6ee" opacity="0.7" />
			<circle cx="76" cy="56" r="1.4" fill="#e6c373" opacity="0.75" />

			<!-- Traditional Sleigh & Santa Silhouette -->
			<g transform="translate(86, 26)">
				<path d="M12 24 C8 15, 18 11, 24 18 L26 28 L10 28 Z" fill="#1b0308" stroke="#e6c373" stroke-opacity="0.45" stroke-width="0.9" />
				<path d="M27 28 C26 20, 30 14, 36 14 C40 14, 43 18, 43 26 Z" fill="#2a050c" />
				<circle cx="35" cy="11" r="4" fill="#fbf6ee" opacity="0.85" />
				<path d="M31 9 C32 4, 38 3, 41 6 L39 9 Z" fill="#7f1d1d" />
				<circle cx="41.5" cy="6.5" r="1.4" fill="#fbf6ee" />
				<path
					d="M6 25 L48 27 C52 27, 56 23, 55 19 C59 22, 58 34, 48 37 L14 37 C7 37, 4 31, 6 25 Z"
					fill="#1f0308"
					stroke="url(#sleighGold)"
					stroke-width="1.2"
				/>
				<path
					d="M2 41 L52 41 C58 41, 63 36, 61 31"
					stroke="url(#sleighGold)"
					stroke-width="1.6"
					stroke-linecap="round"
				/>
				<line x1="16" y1="37" x2="14" y2="41" stroke="url(#sleighGold)" stroke-width="1.2" />
				<line x1="42" y1="37" x2="43" y2="41" stroke="url(#sleighGold)" stroke-width="1.2" />
			</g>

			<!-- Continuous Champagne-Gold Reins -->
			<path d="M128 45 Q170 51 208 42 T262 39 T314 35 T366 31" stroke="#e6c373" stroke-opacity="0.55" stroke-width="0.9" />
			<path d="M128 48 Q172 55 212 46 T266 43 T318 39 T370 35" stroke="#e6c373" stroke-opacity="0.35" stroke-width="0.7" />

			<!-- Team of 4 Graceful Flying Reindeer -->
			{#each [
				{ x: 186, y: 27, scale: 0.92 },
				{ x: 240, y: 23, scale: 0.95 },
				{ x: 294, y: 19, scale: 0.98 },
				{ x: 350, y: 15, scale: 1 }
			] as deer, idx}
				<g transform="translate({deer.x}, {deer.y}) scale({deer.scale})">
					<path
						d="M8 22 C13 18, 24 18, 30 20 L36 10 L41 11 L37 22 C33 26, 16 26, 8 22 Z"
						fill="#1c0409"
						stroke="#e6c373"
						stroke-opacity="0.5"
						stroke-width="0.9"
					/>
					<path
						d={idx % 2 === 0
							? 'M31 23 L42 29 M28 24 L36 33 M13 24 L4 30 M16 24 L9 34'
							: 'M31 23 L40 32 M28 24 L33 34 M13 24 L6 33 M16 24 L11 31'}
						stroke="#e6c373"
						stroke-opacity="0.7"
						stroke-width="1.2"
						stroke-linecap="round"
					/>
					<path
						d="M36 10 L34 3 M35 6 L31 4 M38 9 L41 2 M39 5 L43 4"
						stroke="#f5deb3"
						stroke-opacity="0.8"
						stroke-width="1"
						stroke-linecap="round"
					/>
					<circle cx="34" cy="18" r="1.2" fill="#f5deb3" opacity="0.85" />
				</g>
			{/each}
		</svg>
	</div>

	<!-- Soft Atmospheric Bokeh Snow Depth -->
	{#each bokehFlakes as b (b.id)}
		<span
			class="snowflake blur-[2px]"
			style="--flake-left: {b.left}; --flake-size: {b.size}; --flake-duration: {b.duration}; --flake-delay: {b.delay}; --flake-drift: {b.drift}; --flake-opacity: {b.opacity};"
		></span>
	{/each}

	<!-- Delicate Snowfall -->
	{#each snowflakes as flake (flake.id)}
		<span
			class="snowflake"
			style="--flake-left: {flake.left}; --flake-size: {flake.size}; --flake-duration: {flake.duration}; --flake-delay: {flake.delay}; --flake-drift: {flake.drift}; --flake-opacity: {flake.opacity};"
		></span>
	{/each}
</div>
