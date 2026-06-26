// Client-side save persistence (localStorage). No backend required, so the app
// deploys as a static/serverless site (e.g. Netlify). Saves live in the
// player's browser. The exported API mirrors the old server client so callers
// are unchanged.
import type { GameSnapshot } from './state.svelte';
import { DEFAULT_SETTINGS, type SettingsData } from './settings.svelte';
import { STARTER_HABITAT } from './config';

export const SAVE_SLOTS = 3;

export interface SaveMeta {
	slot: number;
	name: string;
	updatedAt: string;
	summary: { money: number; caught: number; habitatId: string };
	empty: false;
}

export type SlotInfo = SaveMeta | { slot: number; empty: true };

const SAVES_KEY = 'fishclicker:saves';
const SETTINGS_KEY = 'fishclicker:settings';

interface StoredSave {
	name: string;
	state: GameSnapshot;
	updatedAt: string;
}
type SavesMap = Record<string, StoredSave>;

function hasStorage(): boolean {
	return typeof localStorage !== 'undefined';
}

function readSaves(): SavesMap {
	if (!hasStorage()) return {};
	try {
		return JSON.parse(localStorage.getItem(SAVES_KEY) ?? '{}') as SavesMap;
	} catch {
		return {};
	}
}

function writeSaves(map: SavesMap): void {
	if (hasStorage()) localStorage.setItem(SAVES_KEY, JSON.stringify(map));
}

function metaFor(slot: number, s: StoredSave): SaveMeta {
	const st = s.state as GameSnapshot & { fish?: number };
	return {
		slot,
		name: s.name,
		updatedAt: s.updatedAt,
		summary: {
			money: st.money ?? st.fish ?? 0,
			caught: st.totalCaught ?? 0,
			habitatId: st.habitatId ?? STARTER_HABITAT
		},
		empty: false
	};
}

export async function fetchSlots(): Promise<SlotInfo[]> {
	const map = readSaves();
	const out: SlotInfo[] = [];
	for (let slot = 1; slot <= SAVE_SLOTS; slot++) {
		const s = map[slot];
		out.push(s ? metaFor(slot, s) : { slot, empty: true });
	}
	return out;
}

export async function loadSlot(slot: number): Promise<{ meta: SaveMeta; state: GameSnapshot }> {
	const s = readSaves()[slot];
	if (!s) throw new Error('Save slot is empty');
	return { meta: metaFor(slot, s), state: s.state };
}

export async function saveSlot(
	slot: number,
	name: string,
	state: GameSnapshot
): Promise<SaveMeta> {
	const map = readSaves();
	const entry: StoredSave = {
		name: name?.trim() ? name.trim().slice(0, 60) : `Slot ${slot}`,
		state,
		updatedAt: new Date().toISOString()
	};
	map[slot] = entry;
	writeSaves(map);
	return metaFor(slot, entry);
}

export async function deleteSlot(slot: number): Promise<void> {
	const map = readSaves();
	delete map[slot];
	writeSaves(map);
}

export async function fetchSettings(): Promise<SettingsData> {
	if (!hasStorage()) return { ...DEFAULT_SETTINGS };
	try {
		const stored = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}') as Partial<SettingsData>;
		return { ...DEFAULT_SETTINGS, ...stored };
	} catch {
		return { ...DEFAULT_SETTINGS };
	}
}

export async function saveSettings(data: SettingsData): Promise<SettingsData> {
	const merged: SettingsData = {
		sound: !!data.sound,
		animations: !!data.animations,
		autosave: !!data.autosave,
		autosaveInterval: Math.min(300, Math.max(5, Math.round(data.autosaveInterval)))
	};
	if (hasStorage()) localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged));
	return merged;
}
