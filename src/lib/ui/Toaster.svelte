<script lang="ts">
	import { fly } from 'svelte/transition';
	import { toasts } from './toast.svelte';
</script>

<div class="toaster" aria-live="polite">
	{#each toasts.items as t (t.id)}
		<button
			class="toast {t.kind}"
			transition:fly={{ y: 20, duration: 200 }}
			onclick={() => toasts.dismiss(t.id)}
		>
			{t.message}
		</button>
	{/each}
</div>

<style>
	.toaster {
		position: fixed;
		bottom: 1.2rem;
		left: 50%;
		transform: translateX(-50%);
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		z-index: 1000;
		align-items: center;
		pointer-events: none;
	}
	.toast {
		pointer-events: auto;
		border-radius: 999px;
		padding: 0.6em 1.2em;
		font-weight: 600;
		background: var(--panel-solid);
		border: 1px solid var(--border);
		box-shadow: var(--shadow);
		max-width: 90vw;
	}
	.toast.success {
		border-color: var(--accent-2);
		color: var(--accent-2);
	}
	.toast.error {
		border-color: var(--danger);
		color: var(--danger);
	}
</style>
