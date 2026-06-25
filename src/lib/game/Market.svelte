<script lang="ts">
	import { fmt, fmtWeight } from './format';
	import { game } from './state.svelte';
	import { toasts } from '$lib/ui/toast.svelte';

	function sell() {
		if (game.bucketCount === 0) return;
		const { coins, count } = game.sellAll();
		toasts.success(`Sold ${fmt(count)} fish for $${fmt(coins)}!`);
	}
</script>

<div class="market">
	{#if game.bucketList.length === 0}
		<p class="muted empty">Your bucket is empty — go catch some fish! 🎣</p>
	{:else}
		<ul class="haul">
			{#each game.bucketList as e (e.name)}
				<li>
					<span class="emoji">{e.emoji}</span>
					<span class="name">{e.name} <span class="muted">×{fmt(e.count)}</span></span>
					<span class="wt muted">{fmtWeight(e.weight)}</span>
					<span class="val">${fmt(e.value)}</span>
				</li>
			{/each}
		</ul>

		<div class="total">
			<span class="muted">{fmt(game.bucketCount)} fish · {fmtWeight(game.bucketWeight)}</span>
			<strong>${fmt(game.bucketValue)}</strong>
		</div>

		<button class="btn-primary sell" onclick={sell}>
			💰 Sell all for ${fmt(game.bucketValue)}
		</button>
	{/if}
</div>

<style>
	.market {
		display: flex;
		flex-direction: column;
		gap: 0.8rem;
	}
	.empty {
		text-align: center;
		padding: 1.5rem 0;
	}
	.haul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
		max-height: 46vh;
		overflow-y: auto;
	}
	.haul li {
		display: grid;
		grid-template-columns: auto 1fr auto auto;
		align-items: center;
		gap: 0.6rem;
		padding: 0.45rem 0.6rem;
		background: var(--panel);
		border: 2px solid var(--border);
	}
	.emoji {
		font-size: 1.4rem;
	}
	.name {
		text-transform: uppercase;
		font-size: 0.95rem;
	}
	.wt {
		font-size: 0.9rem;
	}
	.val {
		color: var(--gold);
		font-weight: 700;
		min-width: 70px;
		text-align: right;
	}
	.total {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.4rem 0.6rem;
		border-top: 2px solid var(--border);
	}
	.total strong {
		font-size: 1.3rem;
		color: var(--gold);
	}
	.sell {
		width: 100%;
		font-size: 1.05rem;
		padding: 0.7em;
	}
</style>
