<script lang="ts">
	import { fmt, fmtWeight } from './format';
	import { game } from './state.svelte';
</script>

<div class="stats">
	<div class="big">
		<span class="count">💰 ${fmt(game.money)}</span>
		<span class="muted">coins</span>
	</div>
	<dl>
		<div><dt>Bucket</dt><dd>{fmt(game.bucketCount)} · ${fmt(game.bucketValue)}</dd></div>
		<div><dt>Rod limit</dt><dd>{fmtWeight(game.rodCap)}</dd></div>
		<div><dt>Catch rate</dt><dd>{Math.round(game.lineStrength * 100)}%</dd></div>
		<div>
			<dt>This water</dt>
			<dd>{game.landableCount}/{game.habitatFish.length} fish</dd>
		</div>
	</dl>
</div>

<style>
	.stats {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}
	.big {
		display: flex;
		flex-direction: column;
	}
	.count {
		font-size: 2rem;
		letter-spacing: 0;
		text-shadow: 2px 2px 0 rgba(0, 0, 0, 0.5);
	}
	.big .muted {
		font-size: 0.95rem;
	}
	dl {
		display: flex;
		flex-wrap: wrap;
		gap: 1.4rem;
		margin: 0;
	}
	dl div {
		display: flex;
		flex-direction: column;
		text-align: right;
		gap: 0.15rem;
	}
	dt {
		font-family: var(--font-head);
		font-size: 0.55rem;
		text-transform: uppercase;
		color: var(--muted);
	}
	dd {
		margin: 0;
		font-size: 1.2rem;
	}
</style>
