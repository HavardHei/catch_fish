<script lang="ts">
	import {
		CATCH,
		FLOAT,
		FLOAT_PER_MINUTE,
		LURE,
		MAX_ROD,
		POLE,
		POLE_VALUE_PER,
		REEL,
		ROD,
		rodCapacity
	} from './config';
	import { fmt, fmtWeight } from './format';
	import { game } from './state.svelte';
	import { toasts } from '$lib/ui/toast.svelte';

	let nextCap = $derived(rodCapacity(game.rodLevel + 1));
	let nextLine = $derived(Math.min(1, CATCH.base + (game.reel + 1) * CATCH.reelStep));

	function buy(ok: boolean, fail: string) {
		if (!ok) toasts.error(fail);
	}
</script>

<section class="shop">
	<h2>🛒 Tackle Shop</h2>

	<div class="item card">
		<div class="icon">{ROD.icon}</div>
		<div class="text">
			<strong>{ROD.name} <span class="owned">Lv {game.rodLevel}</span></strong>
			<span class="muted">{ROD.description}</span>
			{#if game.rodLevel < MAX_ROD}
				<span class="effect">Casts further · lands up to {fmtWeight(game.rodCap)} → {fmtWeight(nextCap)}</span>
			{:else}
				<span class="effect maxed">Lands any fish 🏆</span>
			{/if}
		</div>
		{#if game.rodLevel < MAX_ROD}
			<button
				class="buy"
				disabled={game.money <game.rodCost}
				onclick={() => buy(game.buyRod(), 'Not enough fish for a stronger rod.')}
			>
				Buy<br /><span class="price">$ {fmt(game.rodCost)}</span>
			</button>
		{:else}
			<button class="buy" disabled>MAX</button>
		{/if}
	</div>

	<div class="item card">
		<div class="icon">{LURE.icon}</div>
		<div class="text">
			<strong>{LURE.name} <span class="owned">Lv {game.lures}</span></strong>
			<span class="muted">{LURE.description}</span>
			<span class="effect">More bites · {Math.round(game.jumpChance * 100)}% jump · bigger fish</span>
		</div>
		<button
			class="buy"
			disabled={game.money <game.lureCost}
			onclick={() => buy(game.buyLure(), 'Not enough fish for a lure.')}
		>
			Buy<br /><span class="price">$ {fmt(game.lureCost)}</span>
		</button>
	</div>

	<div class="item card">
		<div class="icon">{REEL.icon}</div>
		<div class="text">
			<strong>{REEL.name} <span class="owned">Lv {game.reel}</span></strong>
			<span class="muted">{REEL.description}</span>
			<span class="effect">
				Catch chance {Math.round(game.lineStrength * 100)}%
				{#if game.lineStrength < 1}→ {Math.round(nextLine * 100)}%{/if}
			</span>
		</div>
		<button
			class="buy"
			disabled={game.money <game.reelCost}
			onclick={() => buy(game.buyReel(), 'Not enough fish for better line.')}
		>
			Buy<br /><span class="price">$ {fmt(game.reelCost)}</span>
		</button>
	</div>

	<div class="item card">
		<div class="icon">{POLE.icon}</div>
		<div class="text">
			<strong>{POLE.name} <span class="owned">×{game.poles}</span></strong>
			<span class="muted">{POLE.description}</span>
			<span class="effect">Catch value ×{game.valueMult.toFixed(2)} → ×{(game.valueMult + POLE_VALUE_PER).toFixed(2)}</span>
		</div>
		<button
			class="buy"
			disabled={game.money <game.poleCost}
			onclick={() => buy(game.buyPole(), 'Not enough fish for a pole.')}
		>
			Buy<br /><span class="price">$ {fmt(game.poleCost)}</span>
		</button>
	</div>

	<div class="item card">
		<div class="icon">{FLOAT.icon}</div>
		<div class="text">
			<strong>{FLOAT.name} <span class="owned">×{game.floats}</span></strong>
			<span class="muted">{FLOAT.description}</span>
			<span class="effect"
				>Auto-catches ≈{game.fishPerMinute}/min → {game.fishPerMinute + FLOAT_PER_MINUTE}/min</span
			>
		</div>
		<button
			class="buy"
			disabled={game.money <game.floatCost}
			onclick={() => buy(game.buyFloat(), 'Not enough fish for a float rod.')}
		>
			Buy<br /><span class="price">$ {fmt(game.floatCost)}</span>
		</button>
	</div>
</section>

<style>
	.shop {
		display: flex;
		flex-direction: column;
		gap: 0.7rem;
	}
	.shop h2 {
		font-size: 1.2rem;
		margin-bottom: 0.2rem;
	}
	.item {
		display: flex;
		align-items: center;
		gap: 0.8rem;
		padding: 0.7rem;
	}
	.icon {
		font-size: 2rem;
		flex-shrink: 0;
	}
	.text {
		display: flex;
		flex-direction: column;
		gap: 0.05rem;
		flex: 1;
		min-width: 0;
	}
	.owned {
		color: var(--accent);
	}
	.text .muted {
		font-size: 0.92rem;
		line-height: 1.05;
	}
	.effect {
		font-size: 0.95rem;
		color: var(--accent-2);
	}
	.effect.maxed {
		color: var(--gold);
	}
	.buy {
		flex-shrink: 0;
		text-align: center;
		line-height: 1.15;
		min-width: 92px;
		font-size: 0.85rem;
	}
	.price {
		font-size: 0.9rem;
		color: var(--gold);
	}
</style>
