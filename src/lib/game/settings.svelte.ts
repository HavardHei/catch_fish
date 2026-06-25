// Reactive, persisted player settings (Svelte 5 runes).

export interface SettingsData {
	sound: boolean;
	animations: boolean;
	autosave: boolean;
	/** Autosave interval in seconds. */
	autosaveInterval: number;
}

export const DEFAULT_SETTINGS: SettingsData = {
	sound: true,
	animations: true,
	autosave: true,
	autosaveInterval: 30
};

class Settings {
	sound = $state(DEFAULT_SETTINGS.sound);
	animations = $state(DEFAULT_SETTINGS.animations);
	autosave = $state(DEFAULT_SETTINGS.autosave);
	autosaveInterval = $state(DEFAULT_SETTINGS.autosaveInterval);

	data(): SettingsData {
		return {
			sound: this.sound,
			animations: this.animations,
			autosave: this.autosave,
			autosaveInterval: this.autosaveInterval
		};
	}

	load(d: Partial<SettingsData> | null | undefined): void {
		this.sound = d?.sound ?? DEFAULT_SETTINGS.sound;
		this.animations = d?.animations ?? DEFAULT_SETTINGS.animations;
		this.autosave = d?.autosave ?? DEFAULT_SETTINGS.autosave;
		this.autosaveInterval = clampInterval(d?.autosaveInterval);
	}
}

function clampInterval(v: number | undefined): number {
	if (typeof v !== 'number' || Number.isNaN(v)) return DEFAULT_SETTINGS.autosaveInterval;
	return Math.min(300, Math.max(5, Math.round(v)));
}

export const settings = new Settings();
