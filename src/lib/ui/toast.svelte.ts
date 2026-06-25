// Tiny transient-notification store (Svelte 5 runes).
export interface Toast {
	id: number;
	message: string;
	kind: 'info' | 'success' | 'error';
}

let nextId = 1;

class Toasts {
	items = $state<Toast[]>([]);

	show(message: string, kind: Toast['kind'] = 'info', ms = 2600): void {
		const id = nextId++;
		this.items = [...this.items, { id, message, kind }];
		setTimeout(() => this.dismiss(id), ms);
	}

	success(message: string): void {
		this.show(message, 'success');
	}

	error(message: string): void {
		this.show(message, 'error', 4000);
	}

	dismiss(id: number): void {
		this.items = this.items.filter((t) => t.id !== id);
	}
}

export const toasts = new Toasts();
