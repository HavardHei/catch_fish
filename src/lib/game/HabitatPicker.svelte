<script lang="ts">
	import { HABITATS, fishByHabitat } from './config';
	import { fmt, fmtWeight } from './format';
	import { game } from './state.svelte';
	import { toasts } from '$lib/ui/toast.svelte';

	// Heaviest fish per habitat — hints at the rod you'll need.
	const heaviest = new Map(
		HABITATS.map((h) => [h.id, Math.max(...fishByHabitat(h.id).map((f) => f.weight))])
	);

	function choose(id: string) {
		const h = HABITATS.find((x) => x.id === id)!;
		if (game.isUnlocked(id)) {
			game.select(id);
			toasts.show(`Now fishing ${h.name}.`);
		} else if (game.unlock(id)) {
			game.select(id);
			toasts.success(`Unlocked ${h.name}!`);
		} else {
			toasts.error(`Need $${fmt(h.unlockCost)} to unlock ${h.name}.`);
		}
	}
</script>

<section class="habitats">
	<h2>🗺️ Habitats</h2>
	<div class="grid">
		{#each HABITATS as h (h.id)}
			{@const unlocked = game.isUnlocked(h.id)}
			{@const active = game.habitatId === h.id}
			<button
				class="hab card"
				class:active
				class:locked={!unlocked}
				style="--c1:{h.scene.water[0]}; --c2:{h.scene.water[1]};"
				onclick={() => choose(h.id)}
			>
				<span class="swatch">{h.icon}</span>
				<span class="name">{h.name}</span>
				<span class="meta">×{h.multiplier} · up to {fmtWeight(heaviest.get(h.id) ?? 0)}</span>
				{#if active}
					<span class="tag active-tag">Fishing here</span>
				{:else if unlocked}
					<span class="tag">Tap to fish</span>
				{:else}
					<span class="tag price">🔒 ${fmt(h.unlockCost)}</span>
				{/if}
			</button>
		{/each}
	</div>
</section>

<style>
	.habitats h2 {
		font-size: 1.2rem;
		margin-bottom: 0.5rem;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
		gap: 0.6rem;
	}
	.hab {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.2rem;
		padding: 0.7rem 0.5rem;
		text-align: center;
		background: linear-gradient(160deg, var(--c1), var(--c2));
		border: 2px solid var(--border);
		position: relative;
		overflow: hidden;
	}
	.hab:hover:not(:disabled) {
		background: linear-gradient(160deg, var(--c1), var(--c2));
	}
	.hab.active {
		border-color: var(--accent);
	}
	.hab.locked {
		filter: grayscale(0.55) brightness(0.7);
	}
	.swatch {
		font-size: 1.8rem;
		filter: drop-shadow(2px 2px 0 rgba(0, 0, 0, 0.5));
	}
	.name {
		font-size: 1.05rem;
		text-transform: uppercase;
		text-shadow: 1px 1px 0 rgba(0, 0, 0, 0.6);
		line-height: 1;
	}
	.meta {
		font-size: 0.9rem;
		color: var(--gold);
	}
	.tag {
		font-size: 0.85rem;
		text-transform: uppercase;
		padding: 0.1em 0.6em;
		border: 2px solid var(--border);
		background: rgba(0, 0, 0, 0.4);
		margin-top: 0.25rem;
	}
	.active-tag {
		background: var(--accent);
		color: #042330;
	}
	.tag.price {
		color: var(--gold);
	}
</style>
