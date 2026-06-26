import { I as snapshot, a as attr_style, i as attr_class, l as stringify, m as escape_html, o as derived, p as attr, s as ensure_array_like, u as html } from "./index-server.js";
import { _ as rodReach, a as FLOAT, c as POLE, d as ROD, f as STARTER_HABITAT, g as rodCapacity, h as habitatById, i as CATCH, l as POLE_VALUE_PER, m as fishByHabitat, o as HABITATS, p as distForWeight, s as LURE, u as REEL, v as unitCost } from "./toast.svelte.js";
//#region src/lib/game/state.svelte.ts
var VALID_HABITATS = new Set(HABITATS.map((h) => h.id));
function emptySnapshot() {
	return {
		money: 0,
		totalCaught: 0,
		totalEarned: 0,
		clicks: 0,
		poles: 0,
		lures: 0,
		floats: 0,
		rodLevel: 0,
		reel: 0,
		habitatId: STARTER_HABITAT,
		unlocked: [STARTER_HABITAT],
		anglerX: .5,
		bucket: {},
		createdAt: (/* @__PURE__ */ new Date()).toISOString()
	};
}
var Game = class {
	/** Coins ($) — the currency spent on gear and habitats. */
	money = 0;
	totalCaught = 0;
	totalEarned = 0;
	clicks = 0;
	poles = 0;
	lures = 0;
	floats = 0;
	rodLevel = 0;
	reel = 0;
	habitatId = STARTER_HABITAT;
	unlocked = [STARTER_HABITAT];
	/** Angler position along the bank (0..1). */
	anglerX = .5;
	/** Uncashed catch, keyed by species name. */
	bucket = {};
	createdAt = (/* @__PURE__ */ new Date()).toISOString();
	/** The latest landed fish — drives the reward card. Active catches only. */
	lastCatch = null;
	/** Save slot this session is bound to (for autosave). Null until saved/loaded. */
	currentSlot = null;
	/** Fractional auto-catch carryover between ticks (non-reactive). */
	autoAccum = 0;
	catchSeq = 0;
	#habitat = derived(() => habitatById(this.habitatId));
	get habitat() {
		return this.#habitat();
	}
	set habitat($$value) {
		return this.#habitat($$value);
	}
	#habitatFish = derived(() => fishByHabitat(this.habitatId));
	get habitatFish() {
		return this.#habitatFish();
	}
	set habitatFish($$value) {
		return this.#habitatFish($$value);
	}
	#valueMult = derived(() => 1 + this.poles * POLE_VALUE_PER);
	get valueMult() {
		return this.#valueMult();
	}
	set valueMult($$value) {
		return this.#valueMult($$value);
	}
	#rodCap = derived(() => rodCapacity(this.rodLevel));
	get rodCap() {
		return this.#rodCap();
	}
	set rodCap($$value) {
		return this.#rodCap($$value);
	}
	#reach = derived(() => rodReach(this.rodLevel));
	get reach() {
		return this.#reach();
	}
	set reach($$value) {
		return this.#reach($$value);
	}
	#canUpgradeRod = derived(() => this.rodLevel < 12);
	get canUpgradeRod() {
		return this.#canUpgradeRod();
	}
	set canUpgradeRod($$value) {
		return this.#canUpgradeRod($$value);
	}
	#lineStrength = derived(() => Math.min(1, CATCH.base + this.reel * CATCH.reelStep));
	get lineStrength() {
		return this.#lineStrength();
	}
	set lineStrength($$value) {
		return this.#lineStrength($$value);
	}
	#reachableFish = derived(() => this.habitatFish.filter((f) => distForWeight(f.weight) <= this.reach));
	get reachableFish() {
		return this.#reachableFish();
	}
	set reachableFish($$value) {
		return this.#reachableFish($$value);
	}
	#landableCount = derived(() => this.habitatFish.filter((f) => distForWeight(f.weight) <= this.reach && f.weight <= this.rodCap).length);
	get landableCount() {
		return this.#landableCount();
	}
	set landableCount($$value) {
		return this.#landableCount($$value);
	}
	#bucketList = derived(() => Object.values(this.bucket).sort((a, b) => b.value - a.value));
	get bucketList() {
		return this.#bucketList();
	}
	set bucketList($$value) {
		return this.#bucketList($$value);
	}
	#bucketCount = derived(() => this.bucketList.reduce((a, b) => a + b.count, 0));
	get bucketCount() {
		return this.#bucketCount();
	}
	set bucketCount($$value) {
		return this.#bucketCount($$value);
	}
	#bucketValue = derived(() => this.bucketList.reduce((a, b) => a + b.value, 0));
	get bucketValue() {
		return this.#bucketValue();
	}
	set bucketValue($$value) {
		return this.#bucketValue($$value);
	}
	#bucketWeight = derived(() => this.bucketList.reduce((a, b) => a + b.weight, 0));
	get bucketWeight() {
		return this.#bucketWeight();
	}
	set bucketWeight($$value) {
		return this.#bucketWeight($$value);
	}
	#spawnIntervalMs = derived(() => Math.max(450, Math.round(950 - this.lures * 30)));
	get spawnIntervalMs() {
		return this.#spawnIntervalMs();
	}
	set spawnIntervalMs($$value) {
		return this.#spawnIntervalMs($$value);
	}
	#maxSpots = derived(() => Math.min(7, 4 + Math.floor(this.lures / 3)));
	get maxSpots() {
		return this.#maxSpots();
	}
	set maxSpots($$value) {
		return this.#maxSpots($$value);
	}
	#jumpChance = derived(() => Math.min(.45, .16 + this.lures * .02));
	get jumpChance() {
		return this.#jumpChance();
	}
	set jumpChance($$value) {
		return this.#jumpChance($$value);
	}
	#emptyChance = derived(() => Math.max(.04, .2 - this.lures * .025));
	get emptyChance() {
		return this.#emptyChance();
	}
	set emptyChance($$value) {
		return this.#emptyChance($$value);
	}
	#fishPerMinute = derived(() => this.floats * 6);
	get fishPerMinute() {
		return this.#fishPerMinute();
	}
	set fishPerMinute($$value) {
		return this.#fishPerMinute($$value);
	}
	#poleCost = derived(() => unitCost(POLE, this.poles));
	get poleCost() {
		return this.#poleCost();
	}
	set poleCost($$value) {
		return this.#poleCost($$value);
	}
	#lureCost = derived(() => unitCost(LURE, this.lures));
	get lureCost() {
		return this.#lureCost();
	}
	set lureCost($$value) {
		return this.#lureCost($$value);
	}
	#rodCost = derived(() => unitCost(ROD, this.rodLevel));
	get rodCost() {
		return this.#rodCost();
	}
	set rodCost($$value) {
		return this.#rodCost($$value);
	}
	#reelCost = derived(() => unitCost(REEL, this.reel));
	get reelCost() {
		return this.#reelCost();
	}
	set reelCost($$value) {
		return this.#reelCost($$value);
	}
	#floatCost = derived(() => unitCost(FLOAT, this.floats));
	get floatCost() {
		return this.#floatCost();
	}
	set floatCost($$value) {
		return this.#floatCost($$value);
	}
	canLand(fish) {
		return fish.weight <= this.rodCap;
	}
	/** Distance from the bank (0..1) at which a fish sits. */
	fishDistance(fish) {
		return distForWeight(fish.weight);
	}
	inReach(fish) {
		return this.fishDistance(fish) <= this.reach;
	}
	/** Chance to land a given fish (assuming it's in reach and liftable). */
	catchChance(fish, jumping) {
		const c = CATCH.base + this.reel * CATCH.reelStep + (jumping ? CATCH.jumpBonus : 0) - fish.difficulty;
		return Math.min(1, Math.max(CATCH.min, c));
	}
	/** Pick a random in-reach fish, biased toward heavier fish by lure. */
	randomFish() {
		const pool = this.reachableFish.length ? this.reachableFish : [this.habitatFish[0]];
		const combinedBias = this.habitat.bias * (1 + this.lures * .05);
		const weights = pool.map((f) => f.rarity * combinedBias ** f.rank);
		const total = weights.reduce((a, b) => a + b, 0);
		let r = Math.random() * total;
		for (let i = 0; i < pool.length; i++) {
			r -= weights[i];
			if (r <= 0) return pool[i];
		}
		return pool[pool.length - 1];
	}
	/** Pick a fish to make jump — may be out of reach, to tempt a rod upgrade. */
	jumpFish() {
		const combinedBias = this.habitat.bias * (1 + this.lures * .05);
		const pool = this.habitatFish;
		const weights = pool.map((f) => f.rarity * combinedBias ** f.rank);
		const total = weights.reduce((a, b) => a + b, 0);
		let r = Math.random() * total;
		for (let i = 0; i < pool.length; i++) {
			r -= weights[i];
			if (r <= 0) return pool[i];
		}
		return pool[pool.length - 1];
	}
	/** Roll an individual weight (kg) for a catch — varies around the species size. */
	rollWeight(base) {
		return base * (.6 + Math.random() * 1.1);
	}
	/** Market value ($) of a fish of the given weight, with pole + habitat bonuses. */
	priceFor(fish, weight) {
		return Math.max(1, Math.round(fish.value * (weight / fish.weight) * this.valueMult * this.habitat.multiplier));
	}
	/** Drop a landed fish into the bucket (keyed by species). */
	addToBucket(fish, weight, price) {
		const prev = this.bucket[fish.name];
		const entry = prev ? {
			...prev,
			count: prev.count + 1,
			weight: prev.weight + weight,
			value: prev.value + price
		} : {
			name: fish.name,
			emoji: fish.emoji,
			count: 1,
			weight,
			value: price
		};
		this.bucket = {
			...this.bucket,
			[fish.name]: entry
		};
		this.totalCaught += 1;
	}
	/** Resolve landing a fish that is already in reach (weight + chance roll). */
	land(fish, jumping) {
		if (!this.canLand(fish)) return {
			kind: "toobig",
			value: 0,
			weight: 0,
			fishName: fish.name,
			emoji: fish.emoji
		};
		if (Math.random() < this.catchChance(fish, jumping)) {
			const weight = this.rollWeight(fish.weight);
			const price = this.priceFor(fish, weight);
			this.addToBucket(fish, weight, price);
			this.lastCatch = {
				seq: ++this.catchSeq,
				name: fish.name,
				emoji: fish.emoji,
				weight,
				price
			};
			return {
				kind: "caught",
				value: price,
				weight,
				fishName: fish.name,
				emoji: fish.emoji
			};
		}
		return {
			kind: "lost",
			value: 0,
			weight: 0,
			fishName: fish.name,
			emoji: fish.emoji
		};
	}
	/** Click a disturbance ring. `reachable` is decided by the scene geometry. */
	catchRipple(reachable = true) {
		this.clicks += 1;
		if (!reachable) return {
			kind: "toofar",
			value: 0,
			weight: 0,
			fishName: "",
			emoji: "💦"
		};
		if (Math.random() < this.emptyChance) return {
			kind: "empty",
			value: 0,
			weight: 0,
			fishName: "",
			emoji: "💧"
		};
		return this.land(this.randomFish(), false);
	}
	/** Click a jumping fish. Outside the cast radius → can't reach it. */
	catchJump(fish, reachable) {
		this.clicks += 1;
		if (!reachable) return {
			kind: "toofar",
			value: 0,
			weight: 0,
			fishName: fish.name,
			emoji: fish.emoji
		};
		return this.land(fish, true);
	}
	/** Sell the whole bucket. Returns the coins earned and fish sold. */
	sellAll() {
		const coins = this.bucketValue;
		const count = this.bucketCount;
		this.money += coins;
		this.totalEarned += coins;
		this.bucket = {};
		return {
			coins,
			count
		};
	}
	buyPole() {
		if (this.money < this.poleCost) return false;
		this.money -= this.poleCost;
		this.poles += 1;
		return true;
	}
	buyLure() {
		if (this.money < this.lureCost) return false;
		this.money -= this.lureCost;
		this.lures += 1;
		return true;
	}
	/** Upgrade the rod to land heavier fish. */
	buyRod() {
		if (!this.canUpgradeRod || this.money < this.rodCost) return false;
		this.money -= this.rodCost;
		this.rodLevel += 1;
		return true;
	}
	buyReel() {
		if (this.money < this.reelCost) return false;
		this.money -= this.reelCost;
		this.reel += 1;
		return true;
	}
	buyFloat() {
		if (this.money < this.floatCost) return false;
		this.money -= this.floatCost;
		this.floats += 1;
		return true;
	}
	/** Land one fish automatically (Float & Rod). Set lines never fail. */
	autoCatch() {
		if (this.habitatFish.length === 0) return;
		const fish = this.randomFish();
		const weight = this.rollWeight(fish.weight);
		this.addToBucket(fish, weight, this.priceFor(fish, weight));
	}
	/** Advance passive Float & Rod catching by `seconds`. */
	tickAuto(seconds) {
		if (this.floats <= 0) return;
		this.autoAccum += this.fishPerMinute / 60 * seconds;
		let guard = 0;
		while (this.autoAccum >= 1 && guard++ < 2e3) {
			this.autoAccum -= 1;
			this.autoCatch();
		}
	}
	isUnlocked(id) {
		return this.unlocked.includes(id);
	}
	/** Spend coins to unlock a habitat. */
	unlock(id) {
		const h = HABITATS.find((x) => x.id === id);
		if (!h || this.isUnlocked(id) || this.money < h.unlockCost) return false;
		this.money -= h.unlockCost;
		this.unlocked = [...this.unlocked, id];
		return true;
	}
	/** Switch the active habitat (must already be unlocked). */
	select(id) {
		if (!this.isUnlocked(id)) return false;
		this.habitatId = id;
		return true;
	}
	reset() {
		this.load(emptySnapshot());
		this.currentSlot = null;
		this.lastCatch = null;
	}
	snapshot() {
		return {
			money: this.money,
			totalCaught: this.totalCaught,
			totalEarned: this.totalEarned,
			clicks: this.clicks,
			poles: this.poles,
			lures: this.lures,
			floats: this.floats,
			rodLevel: this.rodLevel,
			reel: this.reel,
			habitatId: this.habitatId,
			unlocked: [...this.unlocked],
			anglerX: this.anglerX,
			bucket: structuredClone(snapshot(this.bucket)),
			createdAt: this.createdAt
		};
	}
	load(s) {
		const def = emptySnapshot();
		const legacy = s;
		this.money = s.money ?? legacy.fish ?? def.money;
		this.totalCaught = s.totalCaught ?? def.totalCaught;
		this.totalEarned = s.totalEarned ?? def.totalEarned;
		this.clicks = s.clicks ?? def.clicks;
		this.poles = s.poles ?? def.poles;
		this.lures = s.lures ?? def.lures;
		this.floats = Math.max(0, s.floats ?? def.floats);
		this.rodLevel = Math.min(12, Math.max(0, s.rodLevel ?? legacy.rodTier ?? 0));
		this.reel = Math.max(0, s.reel ?? def.reel);
		this.habitatId = habitatById(s.habitatId).id;
		const unlocked = Array.isArray(s.unlocked) ? s.unlocked.filter((id) => VALID_HABITATS.has(id)) : [];
		this.unlocked = unlocked.length ? unlocked : [...def.unlocked];
		if (!this.unlocked.includes("creek")) this.unlocked.unshift(STARTER_HABITAT);
		this.anglerX = Math.min(.94, Math.max(.06, s.anglerX ?? def.anglerX));
		this.bucket = s.bucket && typeof s.bucket === "object" ? { ...s.bucket } : {};
		this.createdAt = s.createdAt ?? def.createdAt;
		this.autoAccum = 0;
	}
};
var game = new Game();
//#endregion
//#region src/lib/game/format.ts
var SUFFIXES = [
	"",
	"K",
	"M",
	"B",
	"T",
	"Qa",
	"Qi",
	"Sx",
	"Sp",
	"Oc",
	"No",
	"Dc"
];
/** Compact, idle-game style number formatting: 1234 -> "1.23K". */
function fmt(n) {
	if (!isFinite(n)) return "∞";
	const sign = n < 0 ? "-" : "";
	n = Math.abs(n);
	if (n < 1e3) return sign + (Number.isInteger(n) ? n.toString() : n.toFixed(1));
	const tier = Math.min(SUFFIXES.length - 1, Math.floor(Math.log10(n) / 3));
	const scaled = n / 1e3 ** tier;
	return sign + scaled.toFixed(scaled < 10 ? 2 : scaled < 100 ? 1 : 0) + SUFFIXES[tier];
}
/** Weight in grams/kg/tonnes, retro-terse: 0.03 -> "30g", 4.5 -> "4.5kg". */
function fmtWeight(kg) {
	if (kg < 1) return `${Math.round(kg * 1e3)}g`;
	if (kg < 1e3) return `${kg < 10 ? kg.toFixed(1) : Math.round(kg)}kg`;
	return `${(kg / 1e3).toFixed(1)}t`;
}
/** Human-friendly relative time, e.g. "3 minutes ago". */
function timeAgo(iso) {
	const then = new Date(iso).getTime();
	if (Number.isNaN(then)) return "unknown";
	const s = Math.max(0, Math.round((Date.now() - then) / 1e3));
	if (s < 5) return "just now";
	if (s < 60) return `${s}s ago`;
	const m = Math.round(s / 60);
	if (m < 60) return `${m}m ago`;
	const h = Math.round(m / 60);
	if (h < 24) return `${h}h ago`;
	return `${Math.round(h / 24)}d ago`;
}
//#endregion
//#region src/lib/sprites/index.ts
var ANGLER = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 40" preserveAspectRatio="xMidYMid meet" shape-rendering="crispEdges">
  <!-- fishing rod (thin, angled up-right) -->
  <rect x="13" y="20" width="2" height="2" fill="#5e3a18"/>
  <rect x="15" y="18" width="2" height="2" fill="#5e3a18"/>
  <rect x="17" y="16" width="2" height="2" fill="#5e3a18"/>
  <rect x="19" y="14" width="2" height="2" fill="#8a5a2b"/>
  <rect x="21" y="12" width="2" height="2" fill="#8a5a2b"/>
  <rect x="23" y="10" width="2" height="2" fill="#8a5a2b"/>
  <rect x="25" y="8" width="2" height="2" fill="#8a5a2b"/>
  <!-- rod tip + fishing line dropping down toward the water -->
  <rect x="26" y="6" width="1" height="2" fill="#5e3a18"/>
  <rect x="26" y="8" width="1" height="2" fill="#bfe3f0"/>
  <rect x="25" y="10" width="1" height="2" fill="#bfe3f0"/>
  <rect x="24" y="12" width="1" height="3" fill="#bfe3f0"/>
  <rect x="24" y="15" width="1" height="1" fill="#14202a"/>

  <!-- head -->
  <rect x="11" y="4" width="6" height="1" fill="#14202a"/>
  <rect x="10" y="5" width="8" height="1" fill="#14202a"/>
  <rect x="10" y="6" width="8" height="4" fill="#f2b134"/>
  <rect x="10" y="10" width="8" height="1" fill="#14202a"/>
  <!-- face -->
  <rect x="11" y="7" width="6" height="2" fill="#f2c98a"/>
  <rect x="12" y="7" width="1" height="1" fill="#14202a"/>
  <rect x="15" y="7" width="1" height="1" fill="#14202a"/>

  <!-- body / shirt -->
  <rect x="9" y="11" width="10" height="1" fill="#14202a"/>
  <rect x="9" y="12" width="10" height="7" fill="#e0503a"/>
  <rect x="9" y="12" width="1" height="7" fill="#14202a"/>
  <rect x="18" y="12" width="1" height="7" fill="#14202a"/>
  <!-- chest highlight -->
  <rect x="11" y="13" width="2" height="3" fill="#f06a55"/>

  <!-- left arm (down at side) -->
  <rect x="7" y="13" width="2" height="6" fill="#e0503a"/>
  <rect x="7" y="13" width="1" height="6" fill="#14202a"/>
  <rect x="7" y="19" width="2" height="2" fill="#f2c98a"/>
  <!-- right arm reaching up to grip the rod -->
  <rect x="13" y="18" width="2" height="2" fill="#e0503a"/>
  <rect x="11" y="19" width="2" height="2" fill="#e0503a"/>
  <rect x="13" y="20" width="2" height="2" fill="#f2c98a"/>

  <!-- legs / trousers -->
  <rect x="9" y="19" width="10" height="1" fill="#14202a"/>
  <rect x="9" y="20" width="4" height="9" fill="#2c5d8a"/>
  <rect x="15" y="20" width="4" height="9" fill="#2c5d8a"/>
  <rect x="9" y="20" width="1" height="9" fill="#14202a"/>
  <rect x="18" y="20" width="1" height="9" fill="#14202a"/>
  <rect x="13" y="20" width="2" height="6" fill="#14202a"/>

  <!-- boots -->
  <rect x="8" y="29" width="6" height="1" fill="#14202a"/>
  <rect x="8" y="30" width="6" height="3" fill="#5e3a18"/>
  <rect x="8" y="33" width="7" height="1" fill="#14202a"/>
  <rect x="14" y="29" width="6" height="1" fill="#14202a"/>
  <rect x="14" y="30" width="6" height="3" fill="#5e3a18"/>
  <rect x="13" y="33" width="7" height="1" fill="#14202a"/>
</svg>`;
var WATER_SPRITES = {
	lilypad: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" preserveAspectRatio="xMidYMid meet" shape-rendering="crispEdges">
    <rect x="5" y="2" width="6" height="1" fill="#2c7d4d"/>
    <rect x="3" y="3" width="10" height="1" fill="#2c7d4d"/>
    <rect x="2" y="4" width="12" height="1" fill="#3fae6a"/>
    <rect x="1" y="5" width="14" height="6" fill="#3fae6a"/>
    <rect x="2" y="11" width="12" height="1" fill="#2c7d4d"/>
    <rect x="3" y="12" width="10" height="1" fill="#2c7d4d"/>
    <rect x="5" y="13" width="6" height="1" fill="#1d5436"/>
    <!-- darker edge + highlight -->
    <rect x="2" y="5" width="2" height="2" fill="#2c7d4d"/>
    <rect x="11" y="8" width="3" height="3" fill="#2c7d4d"/>
    <rect x="4" y="6" width="3" height="2" fill="#5bd089"/>
    <!-- wedge notch -->
    <rect x="8" y="5" width="1" height="3" fill="#bfe3f0"/>
    <rect x="9" y="6" width="2" height="1" fill="#bfe3f0"/>
  </svg>`,
	reeds: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" preserveAspectRatio="xMidYMid meet" shape-rendering="crispEdges">
    <!-- blade 1 -->
    <rect x="3" y="3" width="2" height="11" fill="#3fae6a"/>
    <rect x="3" y="3" width="1" height="11" fill="#2c7d4d"/>
    <!-- blade 2 (curved tip via 1px steps) -->
    <rect x="6" y="1" width="2" height="13" fill="#3fae6a"/>
    <rect x="6" y="1" width="1" height="13" fill="#2c7d4d"/>
    <rect x="8" y="1" width="1" height="2" fill="#3fae6a"/>
    <!-- cattail stalk + brown tip -->
    <rect x="10" y="5" width="2" height="9" fill="#2c7d4d"/>
    <rect x="9" y="2" width="4" height="4" fill="#8a5a2b"/>
    <rect x="9" y="2" width="4" height="1" fill="#5e3a18"/>
    <rect x="9" y="5" width="4" height="1" fill="#5e3a18"/>
    <rect x="10" y="3" width="1" height="2" fill="#a06a35"/>
    <!-- base waterline -->
    <rect x="2" y="14" width="12" height="1" fill="#bfe3f0"/>
  </svg>`,
	waterlily: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" preserveAspectRatio="xMidYMid meet" shape-rendering="crispEdges">
    <!-- pad -->
    <rect x="2" y="9" width="12" height="1" fill="#2c7d4d"/>
    <rect x="1" y="10" width="14" height="3" fill="#3fae6a"/>
    <rect x="2" y="13" width="12" height="1" fill="#1d5436"/>
    <rect x="3" y="11" width="3" height="1" fill="#5bd089"/>
    <!-- flower petals (pink) -->
    <rect x="7" y="2" width="2" height="2" fill="#ff9ec7"/>
    <rect x="5" y="4" width="2" height="2" fill="#ff9ec7"/>
    <rect x="9" y="4" width="2" height="2" fill="#ff9ec7"/>
    <rect x="4" y="6" width="2" height="2" fill="#ff9ec7"/>
    <rect x="10" y="6" width="2" height="2" fill="#ff9ec7"/>
    <rect x="6" y="6" width="4" height="2" fill="#ffffff"/>
    <!-- flower center -->
    <rect x="7" y="5" width="2" height="2" fill="#f2b134"/>
  </svg>`,
	duck: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" preserveAspectRatio="xMidYMid meet" shape-rendering="crispEdges">
    <!-- body -->
    <rect x="2" y="8" width="9" height="1" fill="#14202a"/>
    <rect x="2" y="9" width="9" height="3" fill="#d8c48a"/>
    <rect x="2" y="12" width="9" height="1" fill="#14202a"/>
    <rect x="3" y="9" width="3" height="1" fill="#ece0b8"/>
    <!-- tail tip -->
    <rect x="1" y="9" width="1" height="2" fill="#b8a368"/>
    <!-- head -->
    <rect x="10" y="4" width="4" height="1" fill="#14202a"/>
    <rect x="9" y="5" width="5" height="4" fill="#d8c48a"/>
    <rect x="9" y="9" width="2" height="1" fill="#14202a"/>
    <rect x="9" y="5" width="1" height="4" fill="#14202a"/>
    <rect x="13" y="5" width="1" height="3" fill="#14202a"/>
    <!-- eye -->
    <rect x="11" y="6" width="1" height="1" fill="#14202a"/>
    <!-- beak -->
    <rect x="14" y="6" width="2" height="2" fill="#f2b134"/>
    <rect x="14" y="8" width="1" height="1" fill="#c8901f"/>
    <!-- water ripple -->
    <rect x="2" y="13" width="10" height="1" fill="#bfe3f0"/>
  </svg>`,
	buoy: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" preserveAspectRatio="xMidYMid meet" shape-rendering="crispEdges">
    <!-- top pole/handle -->
    <rect x="7" y="1" width="2" height="2" fill="#14202a"/>
    <rect x="6" y="2" width="4" height="1" fill="#5e3a18"/>
    <!-- buoy body outline -->
    <rect x="5" y="3" width="6" height="1" fill="#14202a"/>
    <rect x="4" y="4" width="8" height="8" fill="#e0503a"/>
    <rect x="4" y="4" width="1" height="8" fill="#14202a"/>
    <rect x="11" y="4" width="1" height="8" fill="#14202a"/>
    <rect x="5" y="12" width="6" height="1" fill="#14202a"/>
    <!-- white band -->
    <rect x="5" y="6" width="6" height="3" fill="#ffffff"/>
    <!-- highlight -->
    <rect x="5" y="4" width="2" height="2" fill="#f06a55"/>
    <!-- waterline + reflection -->
    <rect x="3" y="12" width="10" height="1" fill="#bfe3f0"/>
    <rect x="4" y="13" width="8" height="1" fill="#eaf6ff"/>
  </svg>`,
	foam: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" preserveAspectRatio="xMidYMid meet" shape-rendering="crispEdges">
    <!-- big bubble -->
    <rect x="4" y="5" width="4" height="1" fill="#bfe3f0"/>
    <rect x="3" y="6" width="6" height="3" fill="#eaf6ff"/>
    <rect x="4" y="9" width="4" height="1" fill="#bfe3f0"/>
    <rect x="4" y="6" width="2" height="1" fill="#ffffff"/>
    <!-- medium bubble -->
    <rect x="9" y="8" width="3" height="1" fill="#bfe3f0"/>
    <rect x="9" y="9" width="3" height="2" fill="#eaf6ff"/>
    <rect x="9" y="11" width="3" height="1" fill="#bfe3f0"/>
    <rect x="9" y="9" width="1" height="1" fill="#ffffff"/>
    <!-- small bubbles -->
    <rect x="11" y="4" width="2" height="2" fill="#eaf6ff"/>
    <rect x="11" y="4" width="1" height="1" fill="#ffffff"/>
    <rect x="6" y="11" width="2" height="2" fill="#eaf6ff"/>
    <rect x="2" y="10" width="1" height="1" fill="#bfe3f0"/>
  </svg>`
};
//#endregion
//#region src/lib/game/Scene.svelte
function Scene($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		/** Angler position along the bank (0..1). */
		/** Called while dragging the angler to a new bank position. */
		let { habitat, interactive = true, animations = true, onripple, jumpFish, onjump, fishDist = () => .4, reach = .5, maxSpots = 5, spawnIntervalMs = 650, jumpChance = .22, anglerX = .5, onMove } = $$props;
		let W = 0;
		let H = 0;
		const WL = .82;
		let farBankFrac = derived(() => habitat.scene.farBank ?? 0);
		let waterTopFrac = derived(() => farBankFrac() > 0 ? farBankFrac() : .06);
		let waterlineY = derived(() => H * WL);
		let bandPx = derived(() => H * (WL - waterTopFrac()));
		let anglerPx = derived(() => anglerX * W);
		let reachPx = derived(() => Math.min(1, reach) * bandPx());
		function yForDist(d) {
			return waterlineY() - Math.min(d, 1) * bandPx();
		}
		function reachableAt(x, y) {
			return Math.hypot(x - anglerPx(), waterlineY() - y) <= reachPx() + 2;
		}
		function depthScale(y) {
			return Math.max(.45, 1 - (waterlineY() - y) / bandPx() * .45);
		}
		function spotPos(s) {
			return {
				x: s.xFrac * W,
				y: s.kind === "jump" ? yForDist(s.d ?? .4) : (s.yFrac ?? .5) * H
			};
		}
		let spots = [];
		let floats = [];
		let splashes = [];
		let casts = [];
		let dragging = false;
		const accents = derived(() => habitat.scene.accents.map((id, i) => ({
			id,
			svg: WATER_SPRITES[id],
			x: 15 + i * 32,
			y: i % 2 ? 34 : 60
		})).filter((a) => a.svg));
		$$renderer.push(`<div${attr_class("scene svelte-rs9166", void 0, {
			"still": !animations,
			"dragging": dragging
		})}${attr_style(`--w-top:${stringify(habitat.scene.water[0])}; --w-bot:${stringify(habitat.scene.water[1])}; --glow:${stringify(habitat.scene.glow)};`)} role="presentation"><div class="grid-overlay svelte-rs9166" aria-hidden="true"></div> <div class="sheen svelte-rs9166" aria-hidden="true"></div> `);
		if (farBankFrac() > 0) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="far-bank svelte-rs9166"${attr_style(`height:${stringify(farBankFrac() * 100)}%`)} aria-hidden="true"></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <div class="accents svelte-rs9166" aria-hidden="true"><!--[-->`);
		const each_array = ensure_array_like(accents());
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let a = each_array[$$index];
			$$renderer.push(`<span class="accent svelte-rs9166"${attr_style(`left:${stringify(a.x)}%; top:${stringify(a.y)}%;`)}>${html(a.svg)}</span>`);
		}
		$$renderer.push(`<!--]--></div> `);
		if (interactive && reachPx() > 0) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<div class="reach-arc svelte-rs9166"${attr_style(`left:${stringify(anglerPx())}px; top:${stringify(waterlineY())}px; width:${stringify(reachPx() * 2)}px; height:${stringify(reachPx() * 2)}px;`)} aria-hidden="true"></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <svg class="cast-layer svelte-rs9166"${attr("viewBox", `0 0 ${stringify(W)} ${stringify(H)}`)} preserveAspectRatio="none" aria-hidden="true"><!--[-->`);
		const each_array_1 = ensure_array_like(casts);
		for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
			let c = each_array_1[$$index_1];
			$$renderer.push(`<line${attr("x1", anglerPx())}${attr("y1", waterlineY())}${attr("x2", c.x)}${attr("y2", c.y)} class="svelte-rs9166"></line>`);
		}
		$$renderer.push(`<!--]--></svg> <!--[-->`);
		const each_array_2 = ensure_array_like(spots);
		for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
			let spot = each_array_2[$$index_2];
			const p = spotPos(spot);
			const inRange = reachableAt(p.x, p.y);
			$$renderer.push(`<button${attr_class(`spot ${stringify(spot.kind)}`, "svelte-rs9166", { "far": !inRange })}${attr_style(`left:${stringify(p.x)}px; top:${stringify(p.y)}px; transform:translate(-50%,-50%) scale(${stringify(depthScale(p.y))});`)}${attr("aria-label", spot.kind === "jump" ? `Catch the jumping ${spot.fish?.name ?? "fish"}` : "Cast at a disturbance")}>`);
			if (spot.kind === "ripple") {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<span class="ring svelte-rs9166"></span> <span class="ring r2 svelte-rs9166"></span>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<span class="splash-ring svelte-rs9166"></span> <span class="fish svelte-rs9166">${escape_html(spot.fish?.emoji ?? "🐟")}</span> `);
				if (!inRange) {
					$$renderer.push("<!--[0-->");
					$$renderer.push(`<span class="far-tag svelte-rs9166">!</span>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
			}
			$$renderer.push(`<!--]--></button>`);
		}
		$$renderer.push(`<!--]--> <!--[-->`);
		const each_array_3 = ensure_array_like(splashes);
		for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
			let s = each_array_3[$$index_3];
			$$renderer.push(`<span class="water-splash svelte-rs9166"${attr_style(`left:${stringify(s.x)}px; top:${stringify(s.y)}px;`)} aria-hidden="true"></span>`);
		}
		$$renderer.push(`<!--]--> <!--[-->`);
		const each_array_4 = ensure_array_like(floats);
		for (let $$index_4 = 0, $$length = each_array_4.length; $$index_4 < $$length; $$index_4++) {
			let f = each_array_4[$$index_4];
			$$renderer.push(`<span${attr_class(`float ${stringify(f.kind)}`, "svelte-rs9166")}${attr_style(`left:${stringify(f.x)}px; top:${stringify(f.y)}px;`)}>${escape_html(f.text)}</span>`);
		}
		$$renderer.push(`<!--]--> <div class="bank svelte-rs9166" aria-hidden="true"></div> <button${attr_class("angler svelte-rs9166", void 0, { "draggable": interactive && onMove })}${attr_style(`left:${stringify(anglerX * 100)}%;`)} aria-label="Drag the angler along the bank">${html(ANGLER)}</button> <div class="scanlines svelte-rs9166" aria-hidden="true"></div> <div class="ambiance svelte-rs9166" aria-hidden="true">${escape_html(habitat.scene.ambiance)}</div></div>`);
	});
}
//#endregion
//#region src/lib/ui/Modal.svelte
function Modal($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { title, onclose, children } = $$props;
		$$renderer.push(`<div class="backdrop svelte-9pi54v" role="presentation"></div> <div class="modal-wrap svelte-9pi54v" role="dialog" aria-modal="true"${attr("aria-label", title)}><div class="modal card svelte-9pi54v"><header class="svelte-9pi54v"><h2 class="svelte-9pi54v">${escape_html(title)}</h2> <button class="btn-ghost close svelte-9pi54v" aria-label="Close">✕</button></header> <div class="body svelte-9pi54v">`);
		children($$renderer);
		$$renderer.push(`<!----></div></div></div>`);
	});
}
//#endregion
//#region src/lib/ui/SaveSlots.svelte
function SaveSlots($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		/** Required in save mode: the current game snapshot to persist. */
		/** Called after a successful load with the loaded state. */
		/** Called after a successful save with the target slot. */
		/** Ask the parent to re-fetch the slot list. */
		let { slots, mode, snapshot, onload, onsaved, onrefresh } = $$props;
		let busy = 0;
		$$renderer.push(`<ul class="slots svelte-14b51wk"><!--[-->`);
		const each_array = ensure_array_like(slots);
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let slot = each_array[$$index];
			$$renderer.push(`<li${attr_class("slot card svelte-14b51wk", void 0, { "empty": slot.empty })}><div class="info svelte-14b51wk"><span class="slot-no svelte-14b51wk">#${escape_html(slot.slot)}</span> `);
			if (slot.empty) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<span class="muted">Empty slot</span>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<div class="meta svelte-14b51wk"><strong>${escape_html(habitatById(slot.summary.habitatId).name)}</strong> <span class="muted svelte-14b51wk">💰 $${escape_html(fmt(slot.summary.money))} · ${escape_html(fmt(slot.summary.caught))} caught · ${escape_html(timeAgo(slot.updatedAt))}</span></div>`);
			}
			$$renderer.push(`<!--]--></div> <div class="actions svelte-14b51wk">`);
			if (mode === "load") {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<button class="btn-primary"${attr("disabled", slot.empty || busy === slot.slot, true)}>Load</button>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<button class="btn-primary"${attr("disabled", busy === slot.slot, true)}>${escape_html(slot.empty ? "Save" : "Overwrite")}</button>`);
			}
			$$renderer.push(`<!--]--> <button class="btn-ghost danger svelte-14b51wk"${attr("disabled", slot.empty || busy === slot.slot, true)}${attr("aria-label", `Delete slot ${stringify(slot.slot)}`)}>🗑</button></div></li>`);
		}
		$$renderer.push(`<!--]--></ul>`);
	});
}
//#endregion
export { fmtWeight as a, fmt as i, Modal as n, game as o, Scene as r, SaveSlots as t };
