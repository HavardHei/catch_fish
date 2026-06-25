import { error, json } from '@sveltejs/kit';
import { getSettings, saveSettings } from '$lib/server/db';
import { DEFAULT_SETTINGS, type SettingsData } from '$lib/game/settings.svelte';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = () => {
	return json(getSettings());
};

export const PUT: RequestHandler = async ({ request }) => {
	let body: Partial<SettingsData>;
	try {
		body = await request.json();
	} catch {
		error(400, 'Invalid JSON body');
	}

	const merged: SettingsData = {
		sound: typeof body.sound === 'boolean' ? body.sound : DEFAULT_SETTINGS.sound,
		animations:
			typeof body.animations === 'boolean' ? body.animations : DEFAULT_SETTINGS.animations,
		autosave: typeof body.autosave === 'boolean' ? body.autosave : DEFAULT_SETTINGS.autosave,
		autosaveInterval:
			typeof body.autosaveInterval === 'number'
				? Math.min(300, Math.max(5, Math.round(body.autosaveInterval)))
				: DEFAULT_SETTINGS.autosaveInterval
	};

	return json(saveSettings(merged));
};
