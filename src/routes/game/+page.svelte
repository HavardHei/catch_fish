<script lang="ts">
	import { goto } from '$app/navigation';
	import { game } from '$lib/game/state.svelte';
	import { settings } from '$lib/game/settings.svelte';
	import { saveSlot as apiSave, fetchSlots, type SlotInfo } from '$lib/game/saves';
	import Scene from '$lib/game/Scene.svelte';
	import StatBar from '$lib/game/StatBar.svelte';
	import Shop from '$lib/game/Shop.svelte';
	import HabitatPicker from '$lib/game/HabitatPicker.svelte';
	import Market from '$lib/game/Market.svelte';
	import CatchReward from '$lib/game/CatchReward.svelte';
	import Modal from '$lib/ui/Modal.svelte';
	import SaveSlots from '$lib/ui/SaveSlots.svelte';
	import { toasts } from '$lib/ui/toast.svelte';

	let showSave = $state(false);
	let showMarket = $state(false);
	let slots = $state<SlotInfo[]>([]);

	// Passive Float & Rod catching — runs while the game is open.
	$effect(() => {
		const step = 0.5;
		const handle = setInterval(() => game.tickAuto(step), step * 1000);
		return () => clearInterval(handle);
	});

	// Autosave loop. Re-runs whenever the relevant settings change; only fires
	// once the session is bound to a slot (after a manual save or a load).
	$effect(() => {
		if (!settings.autosave) return;
		const ms = Math.max(5, settings.autosaveInterval) * 1000;
		const handle = setInterval(() => {
			if (game.currentSlot != null) void autosave();
		}, ms);
		return () => clearInterval(handle);
	});

	async function autosave() {
		if (game.currentSlot == null) return;
		try {
			await apiSave(game.currentSlot, `Slot ${game.currentSlot}`, game.snapshot());
		} catch {
			// Silent: a failed autosave shouldn't interrupt play.
		}
	}

	async function openSave() {
		try {
			slots = await fetchSlots();
		} catch {
			toasts.error('Could not reach the save server.');
		}
		showSave = true;
	}

	function toMenu() {
		goto('/');
	}
</script>

<div class="game">
	<header class="topbar">
		<button class="btn-ghost" onclick={toMenu}>☰ Menu</button>
		<span class="here">{game.habitat.name}</span>
		<div class="top-actions">
			<button class="btn-ghost" onclick={() => goto('/settings')} aria-label="Settings">⚙️</button>
			<button onclick={() => (showMarket = true)}>🏪 Market{game.bucketCount ? ` · ${game.bucketCount}` : ''}</button>
			<button class="btn-primary" onclick={openSave}>💾 Save</button>
		</div>
	</header>

	<section class="pond card">
		<Scene
			habitat={game.habitat}
			animations={settings.animations}
			onripple={(reachable) => game.catchRipple(reachable)}
			jumpFish={() => game.jumpFish()}
			onjump={(f, reachable) => game.catchJump(f, reachable)}
			fishDist={(f) => game.fishDistance(f)}
			reach={game.reach}
			maxSpots={game.maxSpots}
			spawnIntervalMs={game.spawnIntervalMs}
			jumpChance={game.jumpChance}
			anglerX={game.anglerX}
			onMove={(x) => (game.anglerX = x)}
		/>
		<CatchReward />
		<p class="hint muted">
			Tap rings within your cast range to fish · drag the angler along the bank to reposition 🎣
		</p>
	</section>

	<section class="statbar card">
		<StatBar />
	</section>

	<div class="columns">
		<div class="col card"><Shop /></div>
		<div class="col card"><HabitatPicker /></div>
	</div>
</div>

{#if showMarket}
	<Modal title="🏪 Fish Market" onclose={() => (showMarket = false)}>
		<Market />
	</Modal>
{/if}

{#if showSave}
	<Modal title="Save Game" onclose={() => (showSave = false)}>
		<p class="muted save-intro">
			Pick a slot to store your progress.
			{#if settings.autosave && game.currentSlot != null}
				Autosaving to slot {game.currentSlot} every {settings.autosaveInterval}s.
			{/if}
		</p>
		<SaveSlots
			{slots}
			mode="save"
			snapshot={() => game.snapshot()}
			onsaved={(slot) => (game.currentSlot = slot)}
			onrefresh={async () => (slots = await fetchSlots())}
		/>
	</Modal>
{/if}

<style>
	.game {
		max-width: 1000px;
		margin: 0 auto;
		padding: 1rem;
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.topbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
	}
	.here {
		font-weight: 700;
		color: var(--accent);
	}
	.top-actions {
		display: flex;
		gap: 0.5rem;
	}
	.pond {
		padding: 0.6rem;
		position: relative;
	}
	.pond :global(.scene) {
		height: 46vh;
		min-height: 300px;
	}
	.hint {
		text-align: center;
		margin: 0.5rem 0 0.1rem;
		font-size: 0.85rem;
	}
	.statbar {
		padding: 1rem 1.2rem;
	}
	.columns {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1rem;
	}
	.col {
		padding: 1rem;
	}
	.save-intro {
		margin-top: 0;
		font-size: 0.88rem;
	}
	@media (max-width: 760px) {
		.columns {
			grid-template-columns: 1fr;
		}
	}
</style>
