import { json } from '@sveltejs/kit';
import { listSlots } from '$lib/server/db';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = () => {
	return json(listSlots());
};
