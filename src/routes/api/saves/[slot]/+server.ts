import { error, json } from '@sveltejs/kit';
import { deleteSlot, isValidSlot, loadSlot, saveSlot } from '$lib/server/db';
import type { GameSnapshot } from '$lib/game/state.svelte';
import type { RequestHandler } from './$types';

function parseSlot(raw: string): number {
	const slot = Number(raw);
	if (!isValidSlot(slot)) error(400, 'Invalid save slot');
	return slot;
}

export const GET: RequestHandler = ({ params }) => {
	const slot = parseSlot(params.slot);
	const result = loadSlot(slot);
	if (!result) error(404, 'Save slot is empty');
	return json(result);
};

export const PUT: RequestHandler = async ({ params, request }) => {
	const slot = parseSlot(params.slot);
	let body: { name?: unknown; state?: unknown };
	try {
		body = await request.json();
	} catch {
		error(400, 'Invalid JSON body');
	}

	const state = body.state as (GameSnapshot & { fish?: number }) | undefined;
	const currency = state?.money ?? state?.fish;
	if (!state || typeof state !== 'object' || typeof currency !== 'number') {
		error(400, 'Missing or invalid game state');
	}
	const name =
		typeof body.name === 'string' && body.name.trim() ? body.name.trim().slice(0, 60) : `Slot ${slot}`;

	return json(saveSlot(slot, name, state));
};

export const DELETE: RequestHandler = ({ params }) => {
	const slot = parseSlot(params.slot);
	deleteSlot(slot);
	return new Response(null, { status: 204 });
};
