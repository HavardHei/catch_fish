<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { habitatById, HABITATS } from '$lib/game/config';
	import { game } from '$lib/game/state.svelte';
	import { fetchSlots, loadSlot, type SlotInfo } from '$lib/game/saves';
	import Scene from '$lib/game/Scene.svelte';
	import Modal from '$lib/ui/Modal.svelte';
	import SaveSlots from '$lib/ui/SaveSlots.svelte';
	import { toasts } from '$lib/ui/toast.svelte';

	let slots = $state<SlotInfo[]>([]);
	let loaded = $state(false);
	let showLoad = $state(false);

	let saved = $derived(slots.filter((s) => !s.empty));
	let mostRecent = $derived(
		saved
			.slice()
			.sort((a, b) => (a.empty || b.empty ? 0 : b.updatedAt.localeCompare(a.updatedAt)))[0]
	);

	// A pleasant backdrop for the menu.
	const backdrop = habitatById('fjord');

	onMount(refresh);

	async function refresh() {
		try {
			slots = await fetchSlots();
		} catch {
			toasts.error('Could not read your saves.');
		} finally {
			loaded = true;
		}
	}

	function newGame() {
		game.reset();
		goto('/game');
	}

	async function continueGame() {
		if (!mostRecent || mostRecent.empty) return;
		try {
			const { state } = await loadSlot(mostRecent.slot);
			game.load(state);
			game.currentSlot = mostRecent.slot;
			goto('/game');
		} catch {
			toasts.error('Could not load your save.');
		}
	}

	function onLoaded(state: import('$lib/game/state.svelte').GameSnapshot, slot: number) {
		game.load(state);
		game.currentSlot = slot;
		showLoad = false;
		goto('/game');
	}
</script>

<div class="bg" aria-hidden="true">
	<Scene habitat={backdrop} interactive={false} />
</div>

<main>
	<div class="hero card">
		<h1 class="pixel">🐟<br />FISH<br />CLICKER</h1>
		<p class="tagline muted">
			Cast a line, land Nordic fish, and work your way from a quiet creek to the North
			Atlantic across {HABITATS.length} waters.
		</p>

		<div class="menu">
			<button class="btn-primary big" onclick={newGame}>🎣 New Game</button>
			<button class="big" disabled={!loaded || !mostRecent} onclick={continueGame}>
				▶️ Continue
				{#if mostRecent && !mostRecent.empty}
					<span class="sub">Slot {mostRecent.slot}</span>
				{/if}
			</button>
			<button class="big" disabled={!loaded || saved.length === 0} onclick={() => (showLoad = true)}>
				📂 Load Game
			</button>
			<button class="big" onclick={() => goto('/settings')}>⚙️ Settings</button>
		</div>

		{#if loaded && saved.length === 0}
			<p class="hint muted">No saves yet — start a new game!</p>
		{/if}
	</div>

	<footer class="muted">Built with Svelte · saves stored in your browser</footer>
</main>

{#if showLoad}
	<Modal title="Load Game" onclose={() => (showLoad = false)}>
		<SaveSlots {slots} mode="load" onload={onLoaded} onrefresh={refresh} />
	</Modal>
{/if}

<style>
	.bg {
		position: fixed;
		inset: 0;
		z-index: -1;
		opacity: 0.55;
	}
	.bg :global(.scene) {
		border-radius: 0;
		height: 100%;
	}
	main {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 1.5rem;
		padding: 2rem 1rem;
	}
	.hero {
		width: min(440px, 100%);
		padding: 2rem;
		text-align: center;
	}
	h1 {
		font-size: 1.7rem;
		color: var(--accent);
		text-shadow: 3px 3px 0 rgba(0, 0, 0, 0.6);
		margin-bottom: 0.6rem;
	}
	.tagline {
		margin: 0 0 1.6rem;
		font-size: 1.05rem;
	}
	.menu {
		display: flex;
		flex-direction: column;
		gap: 0.7rem;
	}
	.big {
		font-size: 1.1rem;
		padding: 0.9em 1.1em;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
	}
	.sub {
		font-size: 0.8rem;
		color: var(--muted);
		font-weight: 400;
	}
	.hint {
		margin: 1rem 0 0;
		font-size: 0.85rem;
	}
	footer {
		font-size: 0.8rem;
	}
</style>
