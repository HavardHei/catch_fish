<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { settings } from '$lib/game/settings.svelte';
	import { fetchSettings } from '$lib/game/saves';
	import Toaster from '$lib/ui/Toaster.svelte';
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();

	onMount(async () => {
		try {
			settings.load(await fetchSettings());
		} catch {
			// Fall back to defaults if settings can't be loaded.
		}
	});
</script>

{@render children()}

<Toaster />
