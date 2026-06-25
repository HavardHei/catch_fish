<script lang="ts">
	import { fade, scale } from 'svelte/transition';
	import type { Snippet } from 'svelte';

	interface Props {
		title: string;
		onclose: () => void;
		children: Snippet;
	}

	let { title, onclose, children }: Props = $props();

	function onkeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') onclose();
	}
</script>

<svelte:window {onkeydown} />

<div
	class="backdrop"
	role="presentation"
	transition:fade={{ duration: 150 }}
	onclick={onclose}
></div>

<div class="modal-wrap" role="dialog" aria-modal="true" aria-label={title}>
	<div class="modal card" transition:scale={{ duration: 180, start: 0.95 }}>
		<header>
			<h2>{title}</h2>
			<button class="btn-ghost close" onclick={onclose} aria-label="Close">✕</button>
		</header>
		<div class="body">
			{@render children()}
		</div>
	</div>
</div>

<style>
	.backdrop {
		position: fixed;
		inset: 0;
		background: rgba(2, 10, 16, 0.66);
		backdrop-filter: blur(3px);
		z-index: 900;
	}
	.modal-wrap {
		position: fixed;
		inset: 0;
		display: grid;
		place-items: center;
		z-index: 901;
		padding: 1rem;
		pointer-events: none;
	}
	.modal {
		pointer-events: auto;
		width: min(560px, 100%);
		max-height: 86vh;
		display: flex;
		flex-direction: column;
		background: var(--panel-solid);
	}
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 1rem 1.2rem;
		border-bottom: 1px solid var(--border);
	}
	header h2 {
		margin: 0;
		font-size: 1.2rem;
	}
	.close {
		padding: 0.3em 0.6em;
		border-radius: 10px;
	}
	.body {
		padding: 1.2rem;
		overflow-y: auto;
	}
</style>
