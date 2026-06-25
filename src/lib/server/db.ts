// SQLite persistence using Node's built-in `node:sqlite` (no native build step).
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DEFAULT_SETTINGS, type SettingsData } from '$lib/game/settings.svelte';
import type { GameSnapshot } from '$lib/game/state.svelte';
import { STARTER_HABITAT } from '$lib/game/config';
import { SAVE_SLOTS, type SaveMeta, type SlotInfo } from '$lib/game/saves';

const DB_PATH = process.env.FISHCLICKER_DB ?? 'data/fishclicker.db';

export { SAVE_SLOTS };

let _db: DatabaseSync | null = null;

function db(): DatabaseSync {
	if (_db) return _db;
	mkdirSync(dirname(DB_PATH), { recursive: true });
	const d = new DatabaseSync(DB_PATH);
	d.exec(`
		PRAGMA journal_mode = WAL;
		CREATE TABLE IF NOT EXISTS saves (
			slot       INTEGER PRIMARY KEY,
			name       TEXT NOT NULL,
			state      TEXT NOT NULL,
			updated_at TEXT NOT NULL
		);
		CREATE TABLE IF NOT EXISTS settings (
			id   INTEGER PRIMARY KEY CHECK (id = 1),
			data TEXT NOT NULL
		);
	`);
	_db = d;
	return d;
}

interface SaveRow {
	slot: number;
	name: string;
	state: string;
	updated_at: string;
}

function toMeta(row: SaveRow): SaveMeta {
	const s = JSON.parse(row.state) as GameSnapshot & { fish?: number };
	return {
		slot: row.slot,
		name: row.name,
		updatedAt: row.updated_at,
		summary: {
			money: s.money ?? s.fish ?? 0,
			caught: s.totalCaught ?? 0,
			habitatId: s.habitatId ?? STARTER_HABITAT
		},
		empty: false
	};
}

/** All slots 1..SAVE_SLOTS, with metadata for occupied ones. */
export function listSlots(): SlotInfo[] {
	const rows = db().prepare('SELECT * FROM saves ORDER BY slot').all() as unknown as SaveRow[];
	const bySlot = new Map(rows.map((r) => [r.slot, toMeta(r)]));
	const out: SlotInfo[] = [];
	for (let slot = 1; slot <= SAVE_SLOTS; slot++) {
		out.push(bySlot.get(slot) ?? { slot, empty: true });
	}
	return out;
}

export function loadSlot(slot: number): { meta: SaveMeta; state: GameSnapshot } | null {
	const row = db().prepare('SELECT * FROM saves WHERE slot = ?').get(slot) as
		| SaveRow
		| undefined;
	if (!row) return null;
	return { meta: toMeta(row), state: JSON.parse(row.state) as GameSnapshot };
}

export function saveSlot(slot: number, name: string, state: GameSnapshot): SaveMeta {
	const updatedAt = new Date().toISOString();
	db()
		.prepare(
			`INSERT INTO saves (slot, name, state, updated_at)
			 VALUES (?, ?, ?, ?)
			 ON CONFLICT(slot) DO UPDATE SET
			   name = excluded.name,
			   state = excluded.state,
			   updated_at = excluded.updated_at`
		)
		.run(slot, name, JSON.stringify(state), updatedAt);
	return toMeta({ slot, name, state: JSON.stringify(state), updated_at: updatedAt });
}

export function deleteSlot(slot: number): void {
	db().prepare('DELETE FROM saves WHERE slot = ?').run(slot);
}

export function getSettings(): SettingsData {
	const row = db().prepare('SELECT data FROM settings WHERE id = 1').get() as
		| { data: string }
		| undefined;
	if (!row) return { ...DEFAULT_SETTINGS };
	return { ...DEFAULT_SETTINGS, ...(JSON.parse(row.data) as Partial<SettingsData>) };
}

export function saveSettings(data: SettingsData): SettingsData {
	db()
		.prepare(
			`INSERT INTO settings (id, data) VALUES (1, ?)
			 ON CONFLICT(id) DO UPDATE SET data = excluded.data`
		)
		.run(JSON.stringify(data));
	return data;
}

export function isValidSlot(slot: number): boolean {
	return Number.isInteger(slot) && slot >= 1 && slot <= SAVE_SLOTS;
}
