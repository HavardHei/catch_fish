<script lang="ts">
	import { fmt, timeAgo } from '$lib/game/format';
	import { habitatById } from '$lib/game/config';
	import {
		deleteSlot as apiDelete,
		loadSlot as apiLoad,
		saveSlot as apiSave,
		type SlotInfo
	} from '$lib/game/saves';
	import type { GameSnapshot } from '$lib/game/state.svelte';
	import { toasts } from './toast.svelte';

	interface Props {
		slots: SlotInfo[];
		mode: 'load' | 'save';
		/** Required in save mode: the current game snapshot to persist. */
		snapshot?: () => GameSnapshot;
		/** Called after a successful load with the loaded state. */
		onload?: (state: GameSnapshot, slot: number) => void;
		/** Called after a successful save with the target slot. */
		onsaved?: (slot: number) => void;
		/** Ask the parent to re-fetch the slot list. */
		onrefresh: () => void;
	}

	let { slots, mode, snapshot, onload, onsaved, onrefresh }: Props = $props();

	let busy = $state(0);

	async function doLoad(slot: number) {
		busy = slot;
		try {
			const { state } = await apiLoad(slot);
			onload?.(state, slot);
		} catch {
			toasts.error('Could not load that save.');
		} finally {
			busy = 0;
		}
	}

	async function doSave(slot: number) {
		if (!snapshot) return;
		busy = slot;
		try {
			const meta = await apiSave(slot, `Slot ${slot}`, snapshot());
			toasts.success(`Saved to slot ${meta.slot}.`);
			onsaved?.(meta.slot);
			onrefresh();
		} catch {
			toasts.error('Could not save the game.');
		} finally {
			busy = 0;
		}
	}

	async function doDelete(slot: number) {
		busy = slot;
		try {
			await apiDelete(slot);
			toasts.show(`Cleared slot ${slot}.`);
			onrefresh();
		} catch {
			toasts.error('Could not delete that save.');
		} finally {
			busy = 0;
		}
	}
</script>

<ul class="slots">
	{#each slots as slot (slot.slot)}
		<li class="slot card" class:empty={slot.empty}>
			<div class="info">
				<span class="slot-no">#{slot.slot}</span>
				{#if slot.empty}
					<span class="muted">Empty slot</span>
				{:else}
					<div class="meta">
						<strong>{habitatById(slot.summary.habitatId).name}</strong>
						<span class="muted">
							💰 ${fmt(slot.summary.money)} · {fmt(slot.summary.caught)} caught · {timeAgo(
								slot.updatedAt
							)}
						</span>
					</div>
				{/if}
			</div>

			<div class="actions">
				{#if mode === 'load'}
					<button
						class="btn-primary"
						disabled={slot.empty || busy === slot.slot}
						onclick={() => doLoad(slot.slot)}>Load</button
					>
				{:else}
					<button
						class="btn-primary"
						disabled={busy === slot.slot}
						onclick={() => doSave(slot.slot)}
					>
						{slot.empty ? 'Save' : 'Overwrite'}
					</button>
				{/if}
				<button
					class="btn-ghost danger"
					disabled={slot.empty || busy === slot.slot}
					onclick={() => doDelete(slot.slot)}
					aria-label="Delete slot {slot.slot}">🗑</button
				>
			</div>
		</li>
	{/each}
</ul>

<style>
	.slots {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.7rem;
	}
	.slot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.8rem 1rem;
	}
	.slot.empty {
		opacity: 0.7;
	}
	.info {
		display: flex;
		align-items: center;
		gap: 0.8rem;
		min-width: 0;
	}
	.slot-no {
		font-weight: 800;
		color: var(--accent);
		font-size: 1.1rem;
	}
	.meta {
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
		min-width: 0;
	}
	.meta .muted {
		font-size: 0.85rem;
	}
	.actions {
		display: flex;
		gap: 0.5rem;
		flex-shrink: 0;
	}
	.danger:hover:not(:disabled) {
		border-color: var(--danger);
		color: var(--danger);
		background: rgba(255, 107, 107, 0.1);
	}
</style>
