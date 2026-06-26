import "./index-server.js";
//#region src/lib/game/settings.svelte.ts
var DEFAULT_SETTINGS = {
	sound: true,
	animations: true,
	autosave: true,
	autosaveInterval: 30
};
var Settings = class {
	sound = DEFAULT_SETTINGS.sound;
	animations = DEFAULT_SETTINGS.animations;
	autosave = DEFAULT_SETTINGS.autosave;
	autosaveInterval = DEFAULT_SETTINGS.autosaveInterval;
	data() {
		return {
			sound: this.sound,
			animations: this.animations,
			autosave: this.autosave,
			autosaveInterval: this.autosaveInterval
		};
	}
	load(d) {
		this.sound = d?.sound ?? DEFAULT_SETTINGS.sound;
		this.animations = d?.animations ?? DEFAULT_SETTINGS.animations;
		this.autosave = d?.autosave ?? DEFAULT_SETTINGS.autosave;
		this.autosaveInterval = clampInterval(d?.autosaveInterval);
	}
};
function clampInterval(v) {
	if (typeof v !== "number" || Number.isNaN(v)) return DEFAULT_SETTINGS.autosaveInterval;
	return Math.min(300, Math.max(5, Math.round(v)));
}
var settings = new Settings();
//#endregion
//#region src/lib/game/config.ts
var RAW_FISH = [
	{
		habitatId: "creek",
		name: "Stickleback",
		no: "Stingsild",
		emoji: "🐟",
		weight: .01
	},
	{
		habitatId: "creek",
		name: "Minnow",
		no: "Ørekyte",
		emoji: "🐟",
		weight: .03
	},
	{
		habitatId: "creek",
		name: "Bleak",
		no: "Laue",
		emoji: "🐟",
		weight: .06
	},
	{
		habitatId: "creek",
		name: "Gudgeon",
		no: "Sandkryper",
		emoji: "🐠",
		weight: .12
	},
	{
		habitatId: "creek",
		name: "Small Perch",
		no: "Abboryngel",
		emoji: "🐠",
		weight: .3
	},
	{
		habitatId: "lake",
		name: "Roach",
		no: "Mort",
		emoji: "🐟",
		weight: .5
	},
	{
		habitatId: "lake",
		name: "Rudd",
		no: "Sørv",
		emoji: "🐠",
		weight: .7
	},
	{
		habitatId: "lake",
		name: "Perch",
		no: "Abbor",
		emoji: "🐠",
		weight: 1.1
	},
	{
		habitatId: "lake",
		name: "Bream",
		no: "Brasme",
		emoji: "🐟",
		weight: 2.2
	},
	{
		habitatId: "lake",
		name: "Pike",
		no: "Gjedde",
		emoji: "🐊",
		weight: 4.5
	},
	{
		habitatId: "river",
		name: "Grayling",
		no: "Harr",
		emoji: "🐟",
		weight: 1.2
	},
	{
		habitatId: "river",
		name: "Brown Trout",
		no: "Ørret",
		emoji: "🐟",
		weight: 2.6
	},
	{
		habitatId: "river",
		name: "Burbot",
		no: "Lake",
		emoji: "🐍",
		weight: 4
	},
	{
		habitatId: "river",
		name: "River Pike",
		no: "Gjedde",
		emoji: "🐊",
		weight: 9
	},
	{
		habitatId: "river",
		name: "Atlantic Salmon",
		no: "Laks",
		emoji: "🐟",
		weight: 13
	},
	{
		habitatId: "fjord",
		name: "Mackerel",
		no: "Makrell",
		emoji: "🐟",
		weight: .8
	},
	{
		habitatId: "fjord",
		name: "Haddock",
		no: "Hyse",
		emoji: "🐠",
		weight: 3
	},
	{
		habitatId: "fjord",
		name: "Saithe",
		no: "Sei",
		emoji: "🐟",
		weight: 6
	},
	{
		habitatId: "fjord",
		name: "Sea Trout",
		no: "Sjøørret",
		emoji: "🐟",
		weight: 5
	},
	{
		habitatId: "fjord",
		name: "Cod",
		no: "Torsk",
		emoji: "🐡",
		weight: 16
	},
	{
		habitatId: "coast",
		name: "Wolffish",
		no: "Steinbit",
		emoji: "🐡",
		weight: 12
	},
	{
		habitatId: "coast",
		name: "Sea Salmon",
		no: "Laks",
		emoji: "🐟",
		weight: 18
	},
	{
		habitatId: "coast",
		name: "Ling",
		no: "Lange",
		emoji: "🐍",
		weight: 28
	},
	{
		habitatId: "coast",
		name: "Pollock",
		no: "Lyr",
		emoji: "🐠",
		weight: 9
	},
	{
		habitatId: "coast",
		name: "Halibut",
		no: "Kveite",
		emoji: "🐋",
		weight: 70
	},
	{
		habitatId: "deep",
		name: "Giant Cod",
		no: "Skrei",
		emoji: "🐡",
		weight: 55
	},
	{
		habitatId: "deep",
		name: "Deep Ling",
		no: "Lange",
		emoji: "🐍",
		weight: 40
	},
	{
		habitatId: "deep",
		name: "Bluefin Tuna",
		no: "Makrellstørje",
		emoji: "🐟",
		weight: 250
	},
	{
		habitatId: "deep",
		name: "Atlantic Halibut",
		no: "Kveite",
		emoji: "🐋",
		weight: 200
	},
	{
		habitatId: "deep",
		name: "Greenland Shark",
		no: "Håkjerring",
		emoji: "🦈",
		weight: 400
	}
];
var deriveValue = (w) => Math.max(1, Math.round(w ** .85 * 7));
var deriveDifficulty = (w) => Math.min(.7, Math.max(0, .18 * Math.log10(1 + w)));
var deriveRarity = (w) => Math.max(1, Math.round(60 / (1 + w) ** .7));
var FISH = (() => {
	const byHabitat = /* @__PURE__ */ new Map();
	for (const f of RAW_FISH) {
		const arr = byHabitat.get(f.habitatId) ?? [];
		arr.push(f);
		byHabitat.set(f.habitatId, arr);
	}
	const out = [];
	for (const arr of byHabitat.values()) [...arr].sort((a, b) => a.weight - b.weight).forEach((f, rank) => {
		out.push({
			id: `${f.habitatId}-${f.name.toLowerCase().replace(/\s+/g, "-")}`,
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
	return out;
})();
function fishByHabitat(habitatId) {
	return FISH.filter((f) => f.habitatId === habitatId);
}
var LOG_MIN_W = Math.log10(Math.min(...FISH.map((f) => f.weight)));
var LOG_MAX_W = Math.log10(Math.max(...FISH.map((f) => f.weight)));
/** Distance from the bank (0 = at your feet, 1 = far horizon) for a weight. */
function distForWeight(kg) {
	const t = (Math.log10(kg) - LOG_MIN_W) / (LOG_MAX_W - LOG_MIN_W);
	return Math.min(.96, Math.max(.06, t));
}
var REACH_BASE = .3;
var REACH_PER_LEVEL = .06;
/** How far (0..1) a rod of the given level can cast. */
function rodReach(level) {
	return Math.min(1, REACH_BASE + level * REACH_PER_LEVEL);
}
/** Catch-chance model (independent of the rod weight limit). */
var CATCH = {
	base: .55,
	reelStep: .03,
	jumpBonus: .25,
	min: .05
};
var HABITATS = [
	{
		id: "creek",
		name: "A Quiet Creek",
		description: "A trickling creek full of tiny fish. Every angler starts here.",
		icon: "🍃",
		multiplier: 1,
		bias: 1.05,
		unlockCost: 0,
		scene: {
			water: ["#3f8f6a", "#123a2c"],
			glow: "#aef5c8",
			accents: ["reeds", "lilypad"],
			ambiance: "Trickling water · shallow gravel",
			farBank: .2
		}
	},
	{
		id: "lake",
		name: "Forest Lake",
		description: "Calm, dark water ringed by pines.",
		icon: "🌲",
		multiplier: 3,
		bias: 1.15,
		unlockCost: 400,
		scene: {
			water: ["#2f7d8c", "#0c3a47"],
			glow: "#7af0c0",
			accents: ["lilypad", "waterlily"],
			ambiance: "Still water · misty morning",
			farBank: .14
		}
	},
	{
		id: "river",
		name: "Lowland River",
		description: "A broad river where trout and salmon run.",
		icon: "🌊",
		multiplier: 9,
		bias: 1.22,
		unlockCost: 5e3,
		scene: {
			water: ["#3a6ea5", "#0b2a4a"],
			glow: "#9fd8ff",
			accents: ["reeds", "foam"],
			ambiance: "Strong current · cold and clear",
			farBank: .16
		}
	},
	{
		id: "fjord",
		name: "The Fjord",
		description: "Deep saltwater between steep cliffs.",
		icon: "🏔️",
		multiplier: 28,
		bias: 1.32,
		unlockCost: 6e4,
		scene: {
			water: ["#1f6fb2", "#04203f"],
			glow: "#34d0ff",
			accents: ["buoy", "foam"],
			ambiance: "Salt air · dark depths"
		}
	},
	{
		id: "coast",
		name: "Coastal Skerries",
		description: "Rocky islets and open coastal water.",
		icon: "🪨",
		multiplier: 90,
		bias: 1.45,
		unlockCost: 8e5,
		scene: {
			water: ["#1aa3b8", "#0a4f63"],
			glow: "#7af0c0",
			accents: ["buoy", "duck"],
			ambiance: "Rolling swells · seabirds"
		}
	},
	{
		id: "deep",
		name: "The North Atlantic",
		description: "Open ocean hiding the heaviest monsters.",
		icon: "🌑",
		multiplier: 320,
		bias: 1.6,
		unlockCost: 1e7,
		scene: {
			water: ["#13314f", "#01060d"],
			glow: "#6a8cff",
			accents: ["foam", "buoy"],
			ambiance: "Towering waves · the abyss below"
		}
	}
];
var STARTER_HABITAT = "creek";
function habitatById(id) {
	return HABITATS.find((h) => h.id === id) ?? HABITATS[0];
}
/** Pole: multiplies the value of every fish you land. */
var POLE = {
	id: "pole",
	name: "Fishing Pole",
	icon: "🎣",
	description: "A finer pole — boosts the value of every fish you land.",
	baseCost: 15,
	growth: 1.15
};
var POLE_VALUE_PER = .5;
/** Lure: attracts fish — more bites, more jumps, fewer empty casts, bigger fish. */
var LURE = {
	id: "lure",
	name: "Fishing Lure",
	icon: "🪝",
	description: "Shiny bait that attracts more (and bigger) fish to your line.",
	baseCost: 80,
	growth: 1.25
};
/** Rod: how heavy a fish you can land before the line snaps. */
var ROD = {
	id: "rod",
	name: "Stronger Rod",
	icon: "🪀",
	description: "A longer, sturdier rod casts further and lands heavier fish.",
	baseCost: 50,
	growth: 3.2
};
var ROD_BASE_CAP = .5;
var ROD_CAP_GROWTH = 2.4;
/** How heavy a fish (kg) a rod of the given level can land. */
function rodCapacity(level) {
	return ROD_BASE_CAP * ROD_CAP_GROWTH ** level;
}
/** Reel: raises catch chance, reducing the chance a hooked fish wriggles free. */
var REEL = {
	id: "reel",
	name: "Stronger Line",
	icon: "🧵",
	description: "Better line and reel — improves your catch chance toward 100%.",
	baseCost: 60,
	growth: 1.3
};
/** Float & Rod: a set line that lands fish on its own, hands-free. */
var FLOAT = {
	id: "float",
	name: "Float & Rod",
	icon: "🛟",
	description: "A bobbing float on a planted rod — lands fish on its own, no clicking.",
	baseCost: 120,
	growth: 1.3
};
/** Cost of the Nth unit (0-indexed) of an upgrade. */
function unitCost(def, owned) {
	return Math.ceil(def.baseCost * def.growth ** owned);
}
var SAVES_KEY = "fishclicker:saves";
var SETTINGS_KEY = "fishclicker:settings";
function hasStorage() {
	return typeof localStorage !== "undefined";
}
function readSaves() {
	if (!hasStorage()) return {};
	try {
		return JSON.parse(localStorage.getItem(SAVES_KEY) ?? "{}");
	} catch {
		return {};
	}
}
function metaFor(slot, s) {
	const st = s.state;
	return {
		slot,
		name: s.name,
		updatedAt: s.updatedAt,
		summary: {
			money: st.money ?? st.fish ?? 0,
			caught: st.totalCaught ?? 0,
			habitatId: st.habitatId ?? "creek"
		},
		empty: false
	};
}
async function fetchSlots() {
	const map = readSaves();
	const out = [];
	for (let slot = 1; slot <= 3; slot++) {
		const s = map[slot];
		out.push(s ? metaFor(slot, s) : {
			slot,
			empty: true
		});
	}
	return out;
}
async function fetchSettings() {
	if (!hasStorage()) return { ...DEFAULT_SETTINGS };
	try {
		const stored = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "{}");
		return {
			...DEFAULT_SETTINGS,
			...stored
		};
	} catch {
		return { ...DEFAULT_SETTINGS };
	}
}
//#endregion
//#region src/lib/ui/toast.svelte.ts
var nextId = 1;
var Toasts = class {
	items = [];
	show(message, kind = "info", ms = 2600) {
		const id = nextId++;
		this.items = [...this.items, {
			id,
			message,
			kind
		}];
		setTimeout(() => this.dismiss(id), ms);
	}
	success(message) {
		this.show(message, "success");
	}
	error(message) {
		this.show(message, "error", 4e3);
	}
	dismiss(id) {
		this.items = this.items.filter((t) => t.id !== id);
	}
};
var toasts = new Toasts();
//#endregion
export { rodReach as _, FLOAT as a, POLE as c, ROD as d, STARTER_HABITAT as f, rodCapacity as g, habitatById as h, CATCH as i, POLE_VALUE_PER as l, fishByHabitat as m, fetchSettings as n, HABITATS as o, distForWeight as p, fetchSlots as r, LURE as s, toasts as t, REEL as u, unitCost as v, settings as y };
