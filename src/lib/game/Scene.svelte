<script lang="ts">
	import { onMount } from 'svelte';
	import type { Fish, Habitat } from './config';
	import { fmtWeight } from './format';
	import { ANGLER, WATER_SPRITES } from '$lib/sprites';

	interface CatchOutcome {
		kind: 'caught' | 'lost' | 'empty' | 'toobig' | 'toofar';
		value: number;
		weight: number;
		fishName: string;
		emoji: string;
	}

	interface Props {
		habitat: Habitat;
		interactive?: boolean;
		animations?: boolean;
		onripple?: (reachable: boolean) => CatchOutcome;
		jumpFish?: () => Fish;
		onjump?: (fish: Fish, reachable: boolean) => CatchOutcome;
		fishDist?: (fish: Fish) => number;
		reach?: number;
		maxSpots?: number;
		spawnIntervalMs?: number;
		jumpChance?: number;
		/** Angler position along the bank (0..1). */
		anglerX?: number;
		/** Called while dragging the angler to a new bank position. */
		onMove?: (x: number) => void;
	}

	let {
		habitat,
		interactive = true,
		animations = true,
		onripple,
		jumpFish,
		onjump,
		fishDist = () => 0.4,
		reach = 0.5,
		maxSpots = 5,
		spawnIntervalMs = 650,
		jumpChance = 0.22,
		anglerX = 0.5,
		onMove
	}: Props = $props();

	// Scene geometry (measured in px). Water fills the top; bank is the bottom.
	let sceneEl: HTMLDivElement;
	let W = $state(0);
	let H = $state(0);
	const WL = 0.82; // waterline (fraction of height) — top of the near bank
	const NEAR_RATIO = 0.45; // share of ripples placed within current cast range

	// The scene is STATIC: the water band is fixed, fish sit at fixed positions
	// by distance, and only the cast radius grows as the rod improves.
	let farBankFrac = $derived(habitat.scene.farBank ?? 0);
	let waterTopFrac = $derived(farBankFrac > 0 ? farBankFrac : 0.06);
	let waterlineY = $derived(H * WL);
	let bandPx = $derived(H * (WL - waterTopFrac));
	let anglerPx = $derived(anglerX * W);
	let reachPx = $derived(Math.min(1, reach) * bandPx);

	function yForDist(d: number): number {
		return waterlineY - Math.min(d, 1) * bandPx;
	}
	function reachableAt(x: number, y: number): boolean {
		return Math.hypot(x - anglerPx, waterlineY - y) <= reachPx + 2;
	}
	function depthScale(y: number): number {
		return Math.max(0.45, 1 - ((waterlineY - y) / bandPx) * 0.45);
	}

	interface Spot {
		id: number;
		kind: 'ripple' | 'jump';
		xFrac: number;
		yFrac?: number; // ripples: fixed position
		d?: number; // jumps: weight-distance
		fish?: Fish;
	}
	function spotPos(s: Spot): { x: number; y: number } {
		return { x: s.xFrac * W, y: s.kind === 'jump' ? yForDist(s.d ?? 0.4) : (s.yFrac ?? 0.5) * H };
	}

	interface Float {
		id: number;
		x: number;
		y: number;
		text: string;
		kind: CatchOutcome['kind'];
	}
	interface Splash {
		id: number;
		x: number;
		y: number;
	}
	interface Cast {
		id: number;
		x: number;
		y: number;
	}

	let spots = $state<Spot[]>([]);
	let floats = $state<Float[]>([]);
	let splashes = $state<Splash[]>([]);
	let casts = $state<Cast[]>([]);
	let nextId = 0;
	let dragging = $state(false);

	const accents = $derived(
		habitat.scene.accents
			.map((id, i) => ({ id, svg: WATER_SPRITES[id], x: 15 + i * 32, y: i % 2 ? 34 : 60 }))
			.filter((a) => a.svg)
	);

	const timers = new Set<ReturnType<typeof setTimeout>>();
	function later(fn: () => void, ms: number) {
		const h = setTimeout(() => {
			timers.delete(h);
			fn();
		}, ms);
		timers.add(h);
	}

	function removeSpot(id: number) {
		spots = spots.filter((s) => s.id !== id);
	}

	function trySpawn() {
		if (W === 0 || spots.length >= maxSpots) return;
		const id = nextId++;
		if (Math.random() < jumpChance) {
			const fish = jumpFish?.();
			const d = fish ? fishDist(fish) : 0.3 + Math.random() * 0.45;
			spots = [...spots, { id, kind: 'jump', fish, d, xFrac: 0.08 + Math.random() * 0.84 }];
			later(() => removeSpot(id), 1600);
		} else {
			// Ripples appear all over the lake. A portion land within the current
			// cast range (so there's always something nearby to catch); the rest
			// scatter across the whole water — out of reach until you grow the rod
			// (bigger radius) or drag the angler over to them.
			let xFrac: number;
			let yFrac: number;
			if (reachPx > 0 && Math.random() < NEAR_RATIO) {
				const theta = Math.random() * Math.PI;
				const rr = Math.sqrt(Math.random()) * reachPx;
				xFrac = Math.min(0.97, Math.max(0.03, (anglerPx + rr * Math.cos(theta)) / W));
				yFrac = Math.min(WL - 0.01, Math.max(waterTopFrac, (waterlineY - rr * Math.sin(theta)) / H));
			} else {
				xFrac = 0.06 + Math.random() * 0.88;
				yFrac = waterTopFrac + Math.random() * (WL - waterTopFrac - 0.02);
			}
			spots = [...spots, { id, kind: 'ripple', xFrac, yFrac }];
			later(() => removeSpot(id), 2900);
		}
	}

	$effect(() => {
		const spawner = setInterval(trySpawn, spawnIntervalMs);
		return () => clearInterval(spawner);
	});

	onMount(() => {
		return () => {
			timers.forEach(clearTimeout);
			timers.clear();
		};
	});

	function floatText(o: CatchOutcome): string {
		if (o.kind === 'caught') return `${o.emoji} ${fmtWeight(o.weight)}`;
		if (o.kind === 'lost') return `${o.emoji} got away`;
		if (o.kind === 'toobig') return `${o.emoji} line snapped!`;
		if (o.kind === 'toofar') return `${o.emoji} too far!`;
		return '💧 nothing…';
	}

	function showFloat(x: number, y: number, o: CatchOutcome) {
		const id = nextId++;
		floats = [...floats, { id, x, y, text: floatText(o), kind: o.kind }];
		later(() => (floats = floats.filter((f) => f.id !== id)), 1000);
	}

	function castTo(x: number, y: number) {
		const id = nextId++;
		casts = [...casts, { id, x, y }];
		later(() => (casts = casts.filter((c) => c.id !== id)), 280);
	}

	function clickSpot(e: MouseEvent, spot: Spot) {
		e.stopPropagation();
		if (!interactive) {
			removeSpot(spot.id);
			return;
		}
		const { x, y } = spotPos(spot);
		// Out of range: don't register the click or lose the fish — leave it in
		// place (drag closer or upgrade your rod to reach it) and just hint.
		if (!reachableAt(x, y)) {
			showFloat(x, y, {
				kind: 'toofar',
				value: 0,
				weight: 0,
				fishName: spot.fish?.name ?? '',
				emoji: spot.fish?.emoji ?? '💦'
			});
			return;
		}
		removeSpot(spot.id);
		castTo(x, y);
		const outcome =
			spot.kind === 'jump' && spot.fish ? onjump?.(spot.fish, true) : onripple?.(true);
		if (outcome) showFloat(x, y, outcome);
	}

	function onWaterClick(e: PointerEvent) {
		if (dragging) return;
		const rect = sceneEl.getBoundingClientRect();
		const id = nextId++;
		splashes = [...splashes, { id, x: e.clientX - rect.left, y: e.clientY - rect.top }];
		later(() => (splashes = splashes.filter((s) => s.id !== id)), 600);
	}

	function anglerDown(e: PointerEvent) {
		if (!interactive || !onMove) return;
		e.stopPropagation();
		dragging = true;
	}
	function winMove(e: PointerEvent) {
		if (!dragging) return;
		const rect = sceneEl.getBoundingClientRect();
		const x = Math.min(0.94, Math.max(0.06, (e.clientX - rect.left) / rect.width));
		onMove?.(x);
	}
	function winUp() {
		dragging = false;
	}
</script>

<svelte:window onpointermove={winMove} onpointerup={winUp} />

<div
	class="scene"
	class:still={!animations}
	class:dragging
	style="--w-top:{habitat.scene.water[0]}; --w-bot:{habitat.scene.water[1]}; --glow:{habitat
		.scene.glow};"
	role="presentation"
	bind:this={sceneEl}
	bind:clientWidth={W}
	bind:clientHeight={H}
	onpointerdown={onWaterClick}
>
	<div class="grid-overlay" aria-hidden="true"></div>
	<div class="sheen" aria-hidden="true"></div>

	{#if farBankFrac > 0}
		<div class="far-bank" style="height:{farBankFrac * 100}%" aria-hidden="true"></div>
	{/if}

	<div class="accents" aria-hidden="true">
		{#each accents as a (a.id)}
			<span class="accent" style="left:{a.x}%; top:{a.y}%;">{@html a.svg}</span>
		{/each}
	</div>

	<!-- Half-circle cast range from the angler -->
	{#if interactive && reachPx > 0}
		<div
			class="reach-arc"
			style="left:{anglerPx}px; top:{waterlineY}px; width:{reachPx * 2}px; height:{reachPx * 2}px;"
			aria-hidden="true"
		></div>
	{/if}

	<svg
		class="cast-layer"
		viewBox="0 0 {W} {H}"
		preserveAspectRatio="none"
		aria-hidden="true"
	>
		{#each casts as c (c.id)}
			<line x1={anglerPx} y1={waterlineY} x2={c.x} y2={c.y} />
		{/each}
	</svg>

	{#each spots as spot (spot.id)}
		{@const p = spotPos(spot)}
		{@const inRange = reachableAt(p.x, p.y)}
		<button
			class="spot {spot.kind}"
			class:far={!inRange}
			style="left:{p.x}px; top:{p.y}px; transform:translate(-50%,-50%) scale({depthScale(p.y)});"
			aria-label={spot.kind === 'jump'
				? `Catch the jumping ${spot.fish?.name ?? 'fish'}`
				: 'Cast at a disturbance'}
			onpointerdown={(e) => clickSpot(e, spot)}
		>
			{#if spot.kind === 'ripple'}
				<span class="ring"></span>
				<span class="ring r2"></span>
			{:else}
				<span class="splash-ring"></span>
				<span class="fish">{spot.fish?.emoji ?? '🐟'}</span>
				{#if !inRange}<span class="far-tag">!</span>{/if}
			{/if}
		</button>
	{/each}

	{#each splashes as s (s.id)}
		<span class="water-splash" style="left:{s.x}px; top:{s.y}px;" aria-hidden="true"></span>
	{/each}

	{#each floats as f (f.id)}
		<span class="float {f.kind}" style="left:{f.x}px; top:{f.y}px;">{f.text}</span>
	{/each}

	<div class="bank" aria-hidden="true"></div>

	<button
		class="angler"
		class:draggable={interactive && onMove}
		style="left:{anglerX * 100}%;"
		aria-label="Drag the angler along the bank"
		onpointerdown={anglerDown}
	>
		{@html ANGLER}
	</button>

	<div class="scanlines" aria-hidden="true"></div>
	<div class="ambiance" aria-hidden="true">{habitat.scene.ambiance}</div>
</div>

<style>
	.scene {
		position: relative;
		width: 100%;
		height: 100%;
		min-height: 320px;
		overflow: hidden;
		background: linear-gradient(165deg, var(--w-top) 0%, var(--w-bot) 100%);
		box-shadow: inset 0 0 0 3px rgba(0, 0, 0, 0.4);
		image-rendering: pixelated;
		user-select: none;
		touch-action: none;
		cursor: crosshair;
	}
	.scene.dragging {
		cursor: grabbing;
	}

	.grid-overlay {
		position: absolute;
		inset: 0;
		background-image:
			linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
			linear-gradient(90deg, rgba(0, 0, 0, 0.06) 1px, transparent 1px);
		background-size: 16px 16px;
		pointer-events: none;
	}

	.scanlines {
		position: absolute;
		inset: 0;
		background: repeating-linear-gradient(to bottom, rgba(0, 0, 0, 0.16) 0 2px, transparent 2px 4px);
		mix-blend-mode: multiply;
		opacity: 0.5;
		pointer-events: none;
	}

	.sheen {
		position: absolute;
		inset: -20%;
		background: repeating-linear-gradient(
			115deg,
			transparent 0 64px,
			rgba(255, 255, 255, 0.05) 64px 72px
		);
		animation: sheen 1.8s steps(8) infinite;
		pointer-events: none;
	}
	.still .sheen {
		animation: none;
	}
	@keyframes sheen {
		from {
			transform: translateX(-72px);
		}
		to {
			transform: translateX(0);
		}
	}

	/* Far (opposite) bank across the river, seen at the top */
	.far-bank {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		background:
			linear-gradient(0deg, #5e3f20 0%, #4a3217 45%, #3a2713 100%),
			repeating-linear-gradient(90deg, rgba(0, 0, 0, 0.12) 0 6px, transparent 6px 12px);
		border-bottom: 3px solid #2a1c0e;
		box-shadow: 0 3px 0 rgba(0, 0, 0, 0.25);
		pointer-events: none;
	}
	.far-bank::after {
		/* reedy grass along the far waterline */
		content: '';
		position: absolute;
		bottom: -6px;
		left: 0;
		right: 0;
		height: 8px;
		background: repeating-linear-gradient(90deg, #2c7d4d 0 3px, #1d5436 3px 6px);
	}

	.bank {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		height: 18%;
		background:
			linear-gradient(180deg, #6b4a26 0%, #4e351a 40%, #3a2713 100%),
			repeating-linear-gradient(90deg, rgba(0, 0, 0, 0.12) 0 6px, transparent 6px 12px);
		border-top: 3px solid #2a1c0e;
		box-shadow: 0 -3px 0 rgba(0, 0, 0, 0.25);
		pointer-events: none;
	}
	.bank::before {
		content: '';
		position: absolute;
		top: -6px;
		left: 0;
		right: 0;
		height: 8px;
		background: repeating-linear-gradient(90deg, #2c7d4d 0 3px, #1d5436 3px 6px);
	}

	.angler {
		position: absolute;
		bottom: calc(18% - 56px);
		transform: translateX(-50%);
		width: 44px;
		height: 62px;
		padding: 0;
		border: none;
		background: transparent;
		box-shadow: none;
		filter: drop-shadow(2px 2px 0 rgba(0, 0, 0, 0.5));
		pointer-events: none;
		z-index: 6;
	}
	.angler.draggable {
		pointer-events: auto;
		cursor: grab;
	}
	.angler.draggable:hover {
		background: transparent;
		box-shadow: none;
	}
	.scene.dragging .angler.draggable {
		cursor: grabbing;
	}
	.angler :global(svg) {
		width: 100%;
		height: 100%;
		display: block;
	}

	.accents {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.accent {
		position: absolute;
		width: 26px;
		height: 26px;
		opacity: 0.85;
		transform: translate(-50%, -50%);
		filter: drop-shadow(2px 2px 0 rgba(0, 0, 0, 0.4));
	}
	.accent :global(svg) {
		width: 100%;
		height: 100%;
		display: block;
	}

	/* Half-circle cast range: a circle centred on the angler, bottom half clipped */
	.reach-arc {
		position: absolute;
		transform: translate(-50%, -50%);
		border: 2px dashed var(--glow);
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.05);
		clip-path: inset(0 0 50% 0);
		pointer-events: none;
		opacity: 0.8;
	}

	.cast-layer {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
	.cast-layer line {
		stroke: var(--glow);
		stroke-width: 2;
		opacity: 0.85;
	}

	.spot {
		position: absolute;
		width: 64px;
		height: 64px;
		padding: 0;
		border: none;
		background: transparent;
		box-shadow: none;
		display: grid;
		place-items: center;
		cursor: pointer;
	}
	.spot:hover:not(:disabled),
	.spot:active:not(:disabled) {
		background: transparent;
		box-shadow: none;
	}
	.spot.far {
		opacity: 0.7;
	}

	.ring {
		position: absolute;
		width: 18px;
		height: 18px;
		border: 3px solid var(--glow);
		border-radius: 50%;
		opacity: 0;
		animation: pulse 1.6s steps(8) infinite;
	}
	.ring.r2 {
		animation-delay: 0.8s;
	}
	.still .ring {
		opacity: 0.7;
		animation: none;
		width: 40px;
		height: 40px;
	}
	@keyframes pulse {
		0% {
			opacity: 0.95;
			transform: scale(0.4);
		}
		100% {
			opacity: 0;
			transform: scale(3.2);
		}
	}

	.spot.jump .fish {
		font-size: 2rem;
		filter: drop-shadow(2px 3px 0 rgba(0, 0, 0, 0.55));
		animation: jump 1.6s steps(10) forwards;
	}
	.still .spot.jump .fish {
		animation: none;
	}
	@keyframes jump {
		0% {
			transform: translateY(14px) scale(0.6);
			opacity: 0;
		}
		25% {
			transform: translateY(-12px) scale(1.15);
			opacity: 1;
		}
		70% {
			transform: translateY(-4px) scale(1);
			opacity: 1;
		}
		100% {
			transform: translateY(10px) scale(0.9);
			opacity: 0.8;
		}
	}
	.far-tag {
		position: absolute;
		top: -2px;
		right: 8px;
		font-family: var(--font-head);
		font-size: 0.7rem;
		color: var(--gold);
		text-shadow: 1px 1px 0 rgba(0, 0, 0, 0.7);
	}
	.splash-ring {
		position: absolute;
		width: 30px;
		height: 30px;
		border: 3px solid #fff;
		border-radius: 50%;
		opacity: 0.85;
		animation: splash 1.6s steps(8) forwards;
	}
	.still .splash-ring {
		animation: none;
		opacity: 0.6;
	}
	@keyframes splash {
		0% {
			opacity: 0.9;
			transform: scale(0.3);
		}
		100% {
			opacity: 0;
			transform: scale(2.6);
		}
	}

	.water-splash {
		position: absolute;
		width: 10px;
		height: 10px;
		margin: -5px 0 0 -5px;
		border: 2px solid rgba(255, 255, 255, 0.7);
		border-radius: 50%;
		pointer-events: none;
		animation: ripple 0.6s steps(5) forwards;
	}
	@keyframes ripple {
		from {
			opacity: 0.7;
			transform: scale(0.4);
		}
		to {
			opacity: 0;
			transform: scale(4.5);
		}
	}

	.float {
		position: absolute;
		transform: translate(-50%, -50%);
		font-family: var(--font-head);
		font-size: 0.72rem;
		white-space: nowrap;
		text-shadow: 2px 2px 0 rgba(0, 0, 0, 0.8);
		pointer-events: none;
		animation: floatUp 1s steps(8) forwards;
		z-index: 7;
	}
	.float.caught {
		color: var(--accent-2);
	}
	.float.lost {
		color: var(--danger);
	}
	.float.toobig,
	.float.toofar {
		color: var(--gold);
	}
	.float.empty {
		color: rgba(255, 255, 255, 0.75);
	}
	@keyframes floatUp {
		from {
			opacity: 1;
		}
		to {
			opacity: 0;
			transform: translate(-50%, -150%);
		}
	}

	.ambiance {
		position: absolute;
		top: 0.7rem;
		right: 0.9rem;
		font-family: var(--font-head);
		font-size: 0.6rem;
		letter-spacing: 0.02em;
		color: rgba(255, 255, 255, 0.7);
		text-transform: uppercase;
		text-shadow: 1px 1px 0 rgba(0, 0, 0, 0.6);
		pointer-events: none;
		max-width: 55%;
		text-align: right;
		line-height: 1.5;
	}

	@media (prefers-reduced-motion: reduce) {
		.sheen,
		.ring,
		.spot.jump .fish,
		.splash-ring {
			animation: none;
		}
	}
</style>
