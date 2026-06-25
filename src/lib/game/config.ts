// Static game configuration: Nordic fish (bound to habitats), habitats, and
// purchasable upgrades. Tuning lives here so balance changes don't touch logic.

// ---------------------------------------------------------------------------
// Fish — every species belongs to a habitat. You catch whatever lives in the
// water you're fishing. What limits you is your ROD (how heavy a fish you can
// land) and your LINE (catch chance). Heavier fish are rarer and worth more.
// Names are Nordic (Norwegian common name in `no`).
// ---------------------------------------------------------------------------

interface RawFish {
	habitatId: string;
	name: string;
	no: string; // Norwegian name
	emoji: string;
	weight: number; // kg — drives value, difficulty, rarity and rod requirement
}

const RAW_FISH: RawFish[] = [
	// A Quiet Creek — trivial fish
	{ habitatId: 'creek', name: 'Stickleback', no: 'Stingsild', emoji: '🐟', weight: 0.01 },
	{ habitatId: 'creek', name: 'Minnow', no: 'Ørekyte', emoji: '🐟', weight: 0.03 },
	{ habitatId: 'creek', name: 'Bleak', no: 'Laue', emoji: '🐟', weight: 0.06 },
	{ habitatId: 'creek', name: 'Gudgeon', no: 'Sandkryper', emoji: '🐠', weight: 0.12 },
	{ habitatId: 'creek', name: 'Small Perch', no: 'Abboryngel', emoji: '🐠', weight: 0.3 },

	// Forest Lake
	{ habitatId: 'lake', name: 'Roach', no: 'Mort', emoji: '🐟', weight: 0.5 },
	{ habitatId: 'lake', name: 'Rudd', no: 'Sørv', emoji: '🐠', weight: 0.7 },
	{ habitatId: 'lake', name: 'Perch', no: 'Abbor', emoji: '🐠', weight: 1.1 },
	{ habitatId: 'lake', name: 'Bream', no: 'Brasme', emoji: '🐟', weight: 2.2 },
	{ habitatId: 'lake', name: 'Pike', no: 'Gjedde', emoji: '🐊', weight: 4.5 },

	// Lowland River
	{ habitatId: 'river', name: 'Grayling', no: 'Harr', emoji: '🐟', weight: 1.2 },
	{ habitatId: 'river', name: 'Brown Trout', no: 'Ørret', emoji: '🐟', weight: 2.6 },
	{ habitatId: 'river', name: 'Burbot', no: 'Lake', emoji: '🐍', weight: 4 },
	{ habitatId: 'river', name: 'River Pike', no: 'Gjedde', emoji: '🐊', weight: 9 },
	{ habitatId: 'river', name: 'Atlantic Salmon', no: 'Laks', emoji: '🐟', weight: 13 },

	// The Fjord
	{ habitatId: 'fjord', name: 'Mackerel', no: 'Makrell', emoji: '🐟', weight: 0.8 },
	{ habitatId: 'fjord', name: 'Haddock', no: 'Hyse', emoji: '🐠', weight: 3 },
	{ habitatId: 'fjord', name: 'Saithe', no: 'Sei', emoji: '🐟', weight: 6 },
	{ habitatId: 'fjord', name: 'Sea Trout', no: 'Sjøørret', emoji: '🐟', weight: 5 },
	{ habitatId: 'fjord', name: 'Cod', no: 'Torsk', emoji: '🐡', weight: 16 },

	// Coastal Skerries
	{ habitatId: 'coast', name: 'Wolffish', no: 'Steinbit', emoji: '🐡', weight: 12 },
	{ habitatId: 'coast', name: 'Sea Salmon', no: 'Laks', emoji: '🐟', weight: 18 },
	{ habitatId: 'coast', name: 'Ling', no: 'Lange', emoji: '🐍', weight: 28 },
	{ habitatId: 'coast', name: 'Pollock', no: 'Lyr', emoji: '🐠', weight: 9 },
	{ habitatId: 'coast', name: 'Halibut', no: 'Kveite', emoji: '🐋', weight: 70 },

	// The North Atlantic
	{ habitatId: 'deep', name: 'Giant Cod', no: 'Skrei', emoji: '🐡', weight: 55 },
	{ habitatId: 'deep', name: 'Deep Ling', no: 'Lange', emoji: '🐍', weight: 40 },
	{ habitatId: 'deep', name: 'Bluefin Tuna', no: 'Makrellstørje', emoji: '🐟', weight: 250 },
	{ habitatId: 'deep', name: 'Atlantic Halibut', no: 'Kveite', emoji: '🐋', weight: 200 },
	{ habitatId: 'deep', name: 'Greenland Shark', no: 'Håkjerring', emoji: '🦈', weight: 400 }
];

export interface Fish {
	id: string;
	habitatId: string;
	name: string;
	no: string;
	emoji: string;
	weight: number;
	/** Base value before pole / habitat multipliers. */
	value: number;
	/** Catch-chance penalty in [0,1] (separate from the rod weight limit). */
	difficulty: number;
	/** Relative spawn weight within the habitat. */
	rarity: number;
	/** 0-based rank by weight within the habitat (lightest = 0). */
	rank: number;
}

const deriveValue = (w: number) => Math.max(1, Math.round(w ** 0.85 * 7));
const deriveDifficulty = (w: number) => Math.min(0.7, Math.max(0, 0.18 * Math.log10(1 + w)));
const deriveRarity = (w: number) => Math.max(1, Math.round(60 / (1 + w) ** 0.7));

export const FISH: Fish[] = (() => {
	const byHabitat = new Map<string, RawFish[]>();
	for (const f of RAW_FISH) {
		const arr = byHabitat.get(f.habitatId) ?? [];
		arr.push(f);
		byHabitat.set(f.habitatId, arr);
	}
	const out: Fish[] = [];
	for (const arr of byHabitat.values()) {
		const sorted = [...arr].sort((a, b) => a.weight - b.weight);
		sorted.forEach((f, rank) => {
			out.push({
				id: `${f.habitatId}-${f.name.toLowerCase().replace(/\s+/g, '-')}`,
				habitatId: f.habitatId,
				name: f.name,
				no: f.no,
				emoji: f.emoji,
				weight: f.weight,
				value: deriveValue(f.weight),
				difficulty: deriveDifficulty(f.weight),
				rarity: deriveRarity(f.weight),
				rank
			});
		});
	}
	return out;
})();

export function fishByHabitat(habitatId: string): Fish[] {
	return FISH.filter((f) => f.habitatId === habitatId);
}

// --- Casting distance ---------------------------------------------------
// Every fish sits at a distance from the bank based on its weight (heavier =
// further out, log-scaled across all species). Your rod's REACH determines how
// far you can cast; a better rod reaches further AND zooms the view out, so
// bigger fish that jump in the distance become catchable.

const LOG_MIN_W = Math.log10(Math.min(...FISH.map((f) => f.weight)));
const LOG_MAX_W = Math.log10(Math.max(...FISH.map((f) => f.weight)));

/** Distance from the bank (0 = at your feet, 1 = far horizon) for a weight. */
export function distForWeight(kg: number): number {
	const t = (Math.log10(kg) - LOG_MIN_W) / (LOG_MAX_W - LOG_MIN_W);
	return Math.min(0.96, Math.max(0.06, t));
}

export const REACH_BASE = 0.3;
export const REACH_PER_LEVEL = 0.06;

/** How far (0..1) a rod of the given level can cast. */
export function rodReach(level: number): number {
	return Math.min(1, REACH_BASE + level * REACH_PER_LEVEL);
}

/** Catch-chance model (independent of the rod weight limit). */
export const CATCH = {
	base: 0.55,
	reelStep: 0.03,
	jumpBonus: 0.25,
	min: 0.05
};

// ---------------------------------------------------------------------------
// Habitats — top-down water scenes. Each multiplies fish value, biases spawns
// toward bigger fish, and houses its own set of fish.
// ---------------------------------------------------------------------------

export interface Habitat {
	id: string;
	name: string;
	description: string;
	icon: string;
	multiplier: number;
	/** Spawn bias toward heavier fish within the habitat (1 = uniform by rarity). */
	bias: number;
	unlockCost: number;
	scene: {
		water: [string, string];
		glow: string;
		accents: string[];
		ambiance: string;
		/** Fraction of the scene taken by the far (opposite) bank at the top.
		 *  0 = open water with no far shore. Narrow rivers show both banks. */
		farBank?: number;
	};
}

export const HABITATS: Habitat[] = [
	{
		id: 'creek',
		name: 'A Quiet Creek',
		description: 'A trickling creek full of tiny fish. Every angler starts here.',
		icon: '🍃',
		multiplier: 1,
		bias: 1.05,
		unlockCost: 0,
		scene: {
			water: ['#3f8f6a', '#123a2c'],
			glow: '#aef5c8',
			accents: ['reeds', 'lilypad'],
			ambiance: 'Trickling water · shallow gravel',
			farBank: 0.2
		}
	},
	{
		id: 'lake',
		name: 'Forest Lake',
		description: 'Calm, dark water ringed by pines.',
		icon: '🌲',
		multiplier: 3,
		bias: 1.15,
		unlockCost: 400,
		scene: {
			water: ['#2f7d8c', '#0c3a47'],
			glow: '#7af0c0',
			accents: ['lilypad', 'waterlily'],
			ambiance: 'Still water · misty morning',
			farBank: 0.14
		}
	},
	{
		id: 'river',
		name: 'Lowland River',
		description: 'A broad river where trout and salmon run.',
		icon: '🌊',
		multiplier: 9,
		bias: 1.22,
		unlockCost: 5000,
		scene: {
			water: ['#3a6ea5', '#0b2a4a'],
			glow: '#9fd8ff',
			accents: ['reeds', 'foam'],
			ambiance: 'Strong current · cold and clear',
			farBank: 0.16
		}
	},
	{
		id: 'fjord',
		name: 'The Fjord',
		description: 'Deep saltwater between steep cliffs.',
		icon: '🏔️',
		multiplier: 28,
		bias: 1.32,
		unlockCost: 60000,
		scene: {
			water: ['#1f6fb2', '#04203f'],
			glow: '#34d0ff',
			accents: ['buoy', 'foam'],
			ambiance: 'Salt air · dark depths'
		}
	},
	{
		id: 'coast',
		name: 'Coastal Skerries',
		description: 'Rocky islets and open coastal water.',
		icon: '🪨',
		multiplier: 90,
		bias: 1.45,
		unlockCost: 800000,
		scene: {
			water: ['#1aa3b8', '#0a4f63'],
			glow: '#7af0c0',
			accents: ['buoy', 'duck'],
			ambiance: 'Rolling swells · seabirds'
		}
	},
	{
		id: 'deep',
		name: 'The North Atlantic',
		description: 'Open ocean hiding the heaviest monsters.',
		icon: '🌑',
		multiplier: 320,
		bias: 1.6,
		unlockCost: 10000000,
		scene: {
			water: ['#13314f', '#01060d'],
			glow: '#6a8cff',
			accents: ['foam', 'buoy'],
			ambiance: 'Towering waves · the abyss below'
		}
	}
];

export const STARTER_HABITAT = 'creek';

export function habitatById(id: string): Habitat {
	return HABITATS.find((h) => h.id === id) ?? HABITATS[0];
}

// ---------------------------------------------------------------------------
// Upgrades
// ---------------------------------------------------------------------------

export interface UpgradeDef {
	id: 'pole' | 'lure' | 'rod' | 'reel' | 'float';
	name: string;
	icon: string;
	description: string;
	baseCost: number;
	growth: number;
}

/** Pole: multiplies the value of every fish you land. */
export const POLE: UpgradeDef = {
	id: 'pole',
	name: 'Fishing Pole',
	icon: '🎣',
	description: 'A finer pole — boosts the value of every fish you land.',
	baseCost: 15,
	growth: 1.15
};
export const POLE_VALUE_PER = 0.5;

/** Lure: attracts fish — more bites, more jumps, fewer empty casts, bigger fish. */
export const LURE: UpgradeDef = {
	id: 'lure',
	name: 'Fishing Lure',
	icon: '🪝',
	description: 'Shiny bait that attracts more (and bigger) fish to your line.',
	baseCost: 80,
	growth: 1.25
};

/** Rod: how heavy a fish you can land before the line snaps. */
export const ROD: UpgradeDef = {
	id: 'rod',
	name: 'Stronger Rod',
	icon: '🪀',
	description: 'A longer, sturdier rod casts further and lands heavier fish.',
	baseCost: 50,
	growth: 3.2
};
export const ROD_BASE_CAP = 0.5; // kg landable at level 0
export const ROD_CAP_GROWTH = 2.4;
export const MAX_ROD = 12;

/** How heavy a fish (kg) a rod of the given level can land. */
export function rodCapacity(level: number): number {
	return ROD_BASE_CAP * ROD_CAP_GROWTH ** level;
}

/** Reel: raises catch chance, reducing the chance a hooked fish wriggles free. */
export const REEL: UpgradeDef = {
	id: 'reel',
	name: 'Stronger Line',
	icon: '🧵',
	description: 'Better line and reel — improves your catch chance toward 100%.',
	baseCost: 60,
	growth: 1.3
};

/** Float & Rod: a set line that lands fish on its own, hands-free. */
export const FLOAT: UpgradeDef = {
	id: 'float',
	name: 'Float & Rod',
	icon: '🛟',
	description: 'A bobbing float on a planted rod — lands fish on its own, no clicking.',
	baseCost: 120,
	growth: 1.3
};
/** Fish each Float & Rod lands per minute. */
export const FLOAT_PER_MINUTE = 6;

/** Cost of the Nth unit (0-indexed) of an upgrade. */
export function unitCost(def: UpgradeDef, owned: number): number {
	return Math.ceil(def.baseCost * def.growth ** owned);
}
