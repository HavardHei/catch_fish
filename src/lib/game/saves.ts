// Save-slot types (shared client/server) and the browser-side API client.
// Keep this free of any server-only imports so the client can use the types.
import type { GameSnapshot } from './state.svelte';
import type { SettingsData } from './settings.svelte';

export const SAVE_SLOTS = 3;

export interface SaveMeta {
	slot: number;
	name: string;
	updatedAt: string;
	summary: { money: number; caught: number; habitatId: string };
	empty: false;
}

export type SlotInfo = SaveMeta | { slot: number; empty: true };

async function json<T>(res: Response): Promise<T> {
	if (!res.ok) {
		const body = await res.text().catch(() => '');
		throw new Error(`${res.status} ${res.statusText}${body ? `: ${body}` : ''}`);
	}
	return res.json() as Promise<T>;
}

export async function fetchSlots(fetcher: typeof fetch = fetch): Promise<SlotInfo[]> {
	return json(await fetcher('/api/saves'));
}

export async function loadSlot(
	slot: number,
	fetcher: typeof fetch = fetch
): Promise<{ meta: SaveMeta; state: GameSnapshot }> {
	return json(await fetcher(`/api/saves/${slot}`));
}

export async function saveSlot(
	slot: number,
	name: string,
	state: GameSnapshot
): Promise<SaveMeta> {
	return json(
		await fetch(`/api/saves/${slot}`, {
			method: 'PUT',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ name, state })
		})
	);
}

export async function deleteSlot(slot: number): Promise<void> {
	const res = await fetch(`/api/saves/${slot}`, { method: 'DELETE' });
	if (!res.ok) throw new Error(`Failed to delete slot ${slot}`);
}

export async function fetchSettings(fetcher: typeof fetch = fetch): Promise<SettingsData> {
	return json(await fetcher('/api/settings'));
}

export async function saveSettings(data: SettingsData): Promise<SettingsData> {
	return json(
		await fetch('/api/settings', {
			method: 'PUT',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify(data)
		})
	);
}
