<script lang="ts">
	import { goto } from '$app/navigation';
	import { settings } from '$lib/game/settings.svelte';
	import { saveSettings } from '$lib/game/saves';
	import { toasts } from '$lib/ui/toast.svelte';

	let saving = $state(false);

	async function persist() {
		saving = true;
		try {
			settings.load(await saveSettings(settings.data()));
		} catch {
			toasts.error('Could not save settings.');
		} finally {
			saving = false;
		}
	}

	function back() {
		if (history.length > 1) history.back();
		else goto('/');
	}
</script>

<main>
	<div class="panel card">
		<header>
			<button class="btn-ghost" onclick={back}>← Back</button>
			<h1>⚙️ Settings</h1>
			<span class="status muted">{saving ? 'Saving…' : 'Saved'}</span>
		</header>

		<ul class="options">
			<li>
				<div class="label">
					<strong>Sound</strong>
					<span class="muted">Play splashes and effects.</span>
				</div>
				<label class="switch">
					<input type="checkbox" bind:checked={settings.sound} onchange={persist} />
					<span class="track"></span>
				</label>
			</li>

			<li>
				<div class="label">
					<strong>Animations</strong>
					<span class="muted">Swimming fish, ripples and floating numbers.</span>
				</div>
				<label class="switch">
					<input type="checkbox" bind:checked={settings.animations} onchange={persist} />
					<span class="track"></span>
				</label>
			</li>

			<li>
				<div class="label">
					<strong>Autosave</strong>
					<span class="muted">Automatically save to your current slot.</span>
				</div>
				<label class="switch">
					<input type="checkbox" bind:checked={settings.autosave} onchange={persist} />
					<span class="track"></span>
				</label>
			</li>

			<li class="stacked" class:disabled={!settings.autosave}>
				<div class="label">
					<strong>Autosave interval</strong>
					<span class="muted">Every {settings.autosaveInterval} seconds.</span>
				</div>
				<input
					type="range"
					min="5"
					max="120"
					step="5"
					bind:value={settings.autosaveInterval}
					onchange={persist}
					disabled={!settings.autosave}
				/>
			</li>
		</ul>

		<p class="note muted">Settings are stored server-side in SQLite and shared across saves.</p>
	</div>
</main>

<style>
	main {
		min-height: 100vh;
		display: grid;
		place-items: center;
		padding: 2rem 1rem;
	}
	.panel {
		width: min(560px, 100%);
		padding: 1.5rem;
	}
	header {
		display: flex;
		align-items: center;
		gap: 1rem;
		margin-bottom: 1.4rem;
	}
	header h1 {
		font-size: 1.5rem;
		margin: 0;
		flex: 1;
	}
	.status {
		font-size: 0.8rem;
	}
	.options {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}
	.options li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.9rem 0;
		border-bottom: 1px solid var(--border);
	}
	.options li.stacked {
		flex-direction: column;
		align-items: stretch;
		gap: 0.6rem;
	}
	.options li.disabled {
		opacity: 0.5;
	}
	.label {
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
	}
	.label .muted {
		font-size: 0.83rem;
	}
	input[type='range'] {
		width: 100%;
		accent-color: var(--accent);
	}

	/* Toggle switch */
	.switch {
		position: relative;
		display: inline-block;
		flex-shrink: 0;
	}
	.switch input {
		position: absolute;
		opacity: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		cursor: pointer;
	}
	.track {
		display: block;
		width: 48px;
		height: 28px;
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.15);
		border: 1px solid var(--border);
		transition: background 0.15s ease;
		position: relative;
	}
	.track::after {
		content: '';
		position: absolute;
		top: 3px;
		left: 3px;
		width: 20px;
		height: 20px;
		border-radius: 50%;
		background: #fff;
		transition: transform 0.15s ease;
	}
	.switch input:checked + .track {
		background: var(--accent);
	}
	.switch input:checked + .track::after {
		transform: translateX(20px);
	}
	.switch input:focus-visible + .track {
		box-shadow: 0 0 0 3px rgba(52, 208, 255, 0.4);
	}
	.note {
		margin: 1.4rem 0 0;
		font-size: 0.8rem;
	}
</style>
