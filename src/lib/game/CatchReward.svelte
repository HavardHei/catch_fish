<script lang="ts">
	import { fmt, fmtWeight } from './format';
	import { game } from './state.svelte';

	let current = $state<typeof game.lastCatch>(null);
	let visible = $state(false);

	// Show the card whenever a new fish is landed (active catches set lastCatch).
	$effect(() => {
		const c = game.lastCatch;
		if (!c) return;
		current = c;
		visible = true;
		const h = setTimeout(() => (visible = false), 2800);
		return () => clearTimeout(h);
	});
</script>

{#if current}
	{#key current.seq}
		<div class="reward" class:show={visible} role="status">
			<span class="emoji">{current.emoji}</span>
			<div class="text">
				<strong>You caught a {current.name}!</strong>
				<span class="detail"
					>{fmtWeight(current.weight)} · sells for <span class="price"
						>${fmt(current.price)}</span
					></span
				>
			</div>
		</div>
	{/key}
{/if}

<style>
	.reward {
		position: absolute;
		top: 0.7rem;
		left: 50%;
		transform: translateX(-50%);
		display: flex;
		align-items: center;
		gap: 0.7rem;
		padding: 0.5rem 0.9rem;
		background: var(--panel-solid);
		border: 2px solid var(--accent-2);
		box-shadow:
			inset 2px 2px 0 var(--edge-light),
			inset -2px -2px 0 var(--edge-dark),
			0 4px 0 rgba(0, 0, 0, 0.4);
		z-index: 8;
		max-width: 90%;
		opacity: 0;
		animation: pop 0.28s steps(5) forwards;
		transition: opacity 0.4s ease;
	}
	.reward.show {
		opacity: 1;
	}
	@keyframes pop {
		0% {
			transform: translateX(-50%) translateY(-8px) scale(0.85);
		}
		100% {
			transform: translateX(-50%) translateY(0) scale(1);
		}
	}
	.emoji {
		font-size: 2rem;
		filter: drop-shadow(2px 2px 0 rgba(0, 0, 0, 0.5));
	}
	.text {
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
		line-height: 1.15;
	}
	.text strong {
		text-transform: uppercase;
		font-size: 0.95rem;
		color: var(--accent-2);
	}
	.detail {
		font-size: 0.95rem;
		color: var(--text);
	}
	.price {
		color: var(--gold);
		font-weight: 700;
	}
	@media (prefers-reduced-motion: reduce) {
		.reward {
			animation: none;
			opacity: 1;
		}
	}
</style>
