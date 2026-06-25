const SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];

/** Compact, idle-game style number formatting: 1234 -> "1.23K". */
export function fmt(n: number): string {
	if (!isFinite(n)) return '∞';
	const sign = n < 0 ? '-' : '';
	n = Math.abs(n);
	if (n < 1000) {
		return sign + (Number.isInteger(n) ? n.toString() : n.toFixed(1));
	}
	const tier = Math.min(SUFFIXES.length - 1, Math.floor(Math.log10(n) / 3));
	const scaled = n / 1000 ** tier;
	return sign + scaled.toFixed(scaled < 10 ? 2 : scaled < 100 ? 1 : 0) + SUFFIXES[tier];
}

/** Weight in grams/kg/tonnes, retro-terse: 0.03 -> "30g", 4.5 -> "4.5kg". */
export function fmtWeight(kg: number): string {
	if (kg < 1) return `${Math.round(kg * 1000)}g`;
	if (kg < 1000) return `${kg < 10 ? kg.toFixed(1) : Math.round(kg)}kg`;
	return `${(kg / 1000).toFixed(1)}t`;
}

/** Human-friendly relative time, e.g. "3 minutes ago". */
export function timeAgo(iso: string): string {
	const then = new Date(iso).getTime();
	if (Number.isNaN(then)) return 'unknown';
	const s = Math.max(0, Math.round((Date.now() - then) / 1000));
	if (s < 5) return 'just now';
	if (s < 60) return `${s}s ago`;
	const m = Math.round(s / 60);
	if (m < 60) return `${m}m ago`;
	const h = Math.round(m / 60);
	if (h < 24) return `${h}h ago`;
	const d = Math.round(h / 24);
	return `${d}d ago`;
}
