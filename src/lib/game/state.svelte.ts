// Reactive game state (Svelte 5 runes). Single client-side store instance.
import {
	CATCH,
	FLOAT,
	FLOAT_PER_MINUTE,
	HABITATS,
	LURE,
	MAX_ROD,
	POLE,
	POLE_VALUE_PER,
	REEL,
	ROD,
	STARTER_HABITAT,
	distForWeight,
	fishByHabitat,
	habitatById,
	rodCapacity,
	rodReach,
	unitCost,
	type Fish
} from './config';

const VALID_HABITATS = new Set(HABITATS.map((h) => h.id));

/** One species' worth of uncashed catch in the bucket. */
export interface BucketEntry {
	name: string;
	emoji: string;
	count: number;
	/** Total weight (kg) of this species held. */
	weight: number;
	/** Total market value ($) of this species held. */
	value: number;
}

/** Plain, serialisable snapshot persisted to the browser (localStorage). */
export interface GameSnapshot {
	/** Coins ($) — earned by selling fish, spent on gear and habitats. */
	money: number;
	/** Lifetime count of fish caught. */
	totalCaught: number;
	/** Lifetime coins earned at market. */
	totalEarned: number;
	clicks: number;
	poles: number;
	lures: number;
	/** Float & Rod count — passive auto-catchers. */
	floats: number;
	/** Rod level — determines how heavy a fish you can land. */
	rodLevel: number;
	/** Line/reel level — raises catch chance. */
	reel: number;
	habitatId: string;
	unlocked: string[];
	/** Angler position along the bank (0 = far left, 1 = far right). */
	anglerX: number;
	/** Uncashed catch, keyed by species name. */
	bucket: Record<string, BucketEntry>;
	createdAt: string;
}

/** Result of a catch attempt, used for in-scene feedback. */
export interface CatchOutcome {
	kind: 'caught' | 'lost' | 'empty' | 'toobig' | 'toofar';
	/** Market value ($) of the fish, when caught. */
	value: number;
	/** Weight (kg) of the fish, when caught. */
	weight: number;
	fishName: string;
	emoji: string;
}

/** The most recent catch, for the reward card. */
export interface CatchRecord {
	seq: number;
	name: string;
	emoji: string;
	weight: number;
	price: number;
}

function emptySnapshot(): GameSnapshot {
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
		anglerX: 0.5,
		bucket: {},
		createdAt: new Date().toISOString()
	};
}

class Game {
	/** Coins ($) — the currency spent on gear and habitats. */
	money = $state(0);
	totalCaught = $state(0);
	totalEarned = $state(0);
	clicks = $state(0);
	poles = $state(0);
	lures = $state(0);
	floats = $state(0);
	rodLevel = $state(0);
	reel = $state(0);
	habitatId = $state(STARTER_HABITAT);
	unlocked = $state<string[]>([STARTER_HABITAT]);
	/** Angler position along the bank (0..1). */
	anglerX = $state(0.5);
	/** Uncashed catch, keyed by species name. */
	bucket = $state<Record<string, BucketEntry>>({});
	createdAt = $state(new Date().toISOString());

	/** The latest landed fish — drives the reward card. Active catches only. */
	lastCatch = $state<CatchRecord | null>(null);

	/** Save slot this session is bound to (for autosave). Null until saved/loaded. */
	currentSlot = $state<number | null>(null);

	/** Fractional auto-catch carryover between ticks (non-reactive). */
	private autoAccum = 0;
	private catchSeq = 0;

	habitat = $derived(habitatById(this.habitatId));
	habitatFish = $derived(fishByHabitat(this.habitatId));

	/** Multiplier applied to every landed fish's market value. */
	valueMult = $derived(1 + this.poles * POLE_VALUE_PER);

	/** Heaviest fish (kg) the current rod can land. */
	rodCap = $derived(rodCapacity(this.rodLevel));

	/** How far (0..1) the rod can cast. The scene is static; only this grows. */
	reach = $derived(rodReach(this.rodLevel));

	canUpgradeRod = $derived(this.rodLevel < MAX_ROD);

	/** Base catch chance from gear (before per-fish difficulty / jump bonus). */
	lineStrength = $derived(Math.min(1, CATCH.base + this.reel * CATCH.reelStep));

	/** Fish in this habitat that are within casting reach. */
	reachableFish = $derived(this.habitatFish.filter((f) => distForWeight(f.weight) <= this.reach));

	/** How many of this habitat's species you can fully catch (in reach AND liftable). */
	landableCount = $derived(
		this.habitatFish.filter((f) => distForWeight(f.weight) <= this.reach && f.weight <= this.rodCap)
			.length
	);

	// --- Bucket / market ---
	bucketList = $derived(Object.values(this.bucket).sort((a, b) => b.value - a.value));
	bucketCount = $derived(this.bucketList.reduce((a, b) => a + b.count, 0));
	bucketValue = $derived(this.bucketList.reduce((a, b) => a + b.value, 0));
	bucketWeight = $derived(this.bucketList.reduce((a, b) => a + b.weight, 0));

	// --- Lure-driven "attraction" (more / better bites) ---
	// Spots scatter across the whole lake, so a higher cap reads as calm coverage
	// rather than a crowd — only a portion fall within reach at any time.
	spawnIntervalMs = $derived(Math.max(450, Math.round(950 - this.lures * 30)));
	maxSpots = $derived(Math.min(7, 4 + Math.floor(this.lures / 3)));
	jumpChance = $derived(Math.min(0.45, 0.16 + this.lures * 0.02));
	emptyChance = $derived(Math.max(0.04, 0.2 - this.lures * 0.025));

	/** Fish the Float & Rods land automatically per minute. */
	fishPerMinute = $derived(this.floats * FLOAT_PER_MINUTE);

	poleCost = $derived(unitCost(POLE, this.poles));
	lureCost = $derived(unitCost(LURE, this.lures));
	rodCost = $derived(unitCost(ROD, this.rodLevel));
	reelCost = $derived(unitCost(REEL, this.reel));
	floatCost = $derived(unitCost(FLOAT, this.floats));

	canLand(fish: Fish): boolean {
		return fish.weight <= this.rodCap;
	}

	/** Distance from the bank (0..1) at which a fish sits. */
	fishDistance(fish: Fish): number {
		return distForWeight(fish.weight);
	}

	inReach(fish: Fish): boolean {
		return this.fishDistance(fish) <= this.reach;
	}

	/** Chance to land a given fish (assuming it's in reach and liftable). */
	catchChance(fish: Fish, jumping: boolean): number {
		const c =
			CATCH.base + this.reel * CATCH.reelStep + (jumping ? CATCH.jumpBonus : 0) - fish.difficulty;
		return Math.min(1, Math.max(CATCH.min, c));
	}

	/** Pick a random in-reach fish, biased toward heavier fish by lure. */
	randomFish(): Fish {
		const pool = this.reachableFish.length ? this.reachableFish : [this.habitatFish[0]];
		const combinedBias = this.habitat.bias * (1 + this.lures * 0.05);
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
	jumpFish(): Fish {
		const combinedBias = this.habitat.bias * (1 + this.lures * 0.05);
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
	private rollWeight(base: number): number {
		return base * (0.6 + Math.random() * 1.1);
	}

	/** Market value ($) of a fish of the given weight, with pole + habitat bonuses. */
	private priceFor(fish: Fish, weight: number): number {
		return Math.max(
			1,
			Math.round(fish.value * (weight / fish.weight) * this.valueMult * this.habitat.multiplier)
		);
	}

	/** Drop a landed fish into the bucket (keyed by species). */
	private addToBucket(fish: Fish, weight: number, price: number): void {
		const prev = this.bucket[fish.name];
		const entry: BucketEntry = prev
			? { ...prev, count: prev.count + 1, weight: prev.weight + weight, value: prev.value + price }
			: { name: fish.name, emoji: fish.emoji, count: 1, weight, value: price };
		this.bucket = { ...this.bucket, [fish.name]: entry };
		this.totalCaught += 1;
	}

	/** Resolve landing a fish that is already in reach (weight + chance roll). */
	private land(fish: Fish, jumping: boolean): CatchOutcome {
		if (!this.canLand(fish)) {
			return { kind: 'toobig', value: 0, weight: 0, fishName: fish.name, emoji: fish.emoji };
		}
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
			return { kind: 'caught', value: price, weight, fishName: fish.name, emoji: fish.emoji };
		}
		return { kind: 'lost', value: 0, weight: 0, fishName: fish.name, emoji: fish.emoji };
	}

	/** Click a disturbance ring. `reachable` is decided by the scene geometry. */
	catchRipple(reachable = true): CatchOutcome {
		this.clicks += 1;
		if (!reachable) {
			return { kind: 'toofar', value: 0, weight: 0, fishName: '', emoji: '💦' };
		}
		if (Math.random() < this.emptyChance) {
			return { kind: 'empty', value: 0, weight: 0, fishName: '', emoji: '💧' };
		}
		return this.land(this.randomFish(), false);
	}

	/** Click a jumping fish. Outside the cast radius → can't reach it. */
	catchJump(fish: Fish, reachable: boolean): CatchOutcome {
		this.clicks += 1;
		if (!reachable) {
			return { kind: 'toofar', value: 0, weight: 0, fishName: fish.name, emoji: fish.emoji };
		}
		return this.land(fish, true);
	}

	// --- Market ---
	/** Sell the whole bucket. Returns the coins earned and fish sold. */
	sellAll(): { coins: number; count: number } {
		const coins = this.bucketValue;
		const count = this.bucketCount;
		this.money += coins;
		this.totalEarned += coins;
		this.bucket = {};
		return { coins, count };
	}

	buyPole(): boolean {
		if (this.money < this.poleCost) return false;
		this.money -= this.poleCost;
		this.poles += 1;
		return true;
	}

	buyLure(): boolean {
		if (this.money < this.lureCost) return false;
		this.money -= this.lureCost;
		this.lures += 1;
		return true;
	}

	/** Upgrade the rod to land heavier fish. */
	buyRod(): boolean {
		if (!this.canUpgradeRod || this.money < this.rodCost) return false;
		this.money -= this.rodCost;
		this.rodLevel += 1;
		return true;
	}

	buyReel(): boolean {
		if (this.money < this.reelCost) return false;
		this.money -= this.reelCost;
		this.reel += 1;
		return true;
	}

	buyFloat(): boolean {
		if (this.money < this.floatCost) return false;
		this.money -= this.floatCost;
		this.floats += 1;
		return true;
	}

	/** Land one fish automatically (Float & Rod). Set lines never fail. */
	private autoCatch(): void {
		if (this.habitatFish.length === 0) return;
		const fish = this.randomFish();
		const weight = this.rollWeight(fish.weight);
		this.addToBucket(fish, weight, this.priceFor(fish, weight));
	}

	/** Advance passive Float & Rod catching by `seconds`. */
	tickAuto(seconds: number): void {
		if (this.floats <= 0) return;
		this.autoAccum += (this.fishPerMinute / 60) * seconds;
		let guard = 0;
		while (this.autoAccum >= 1 && guard++ < 2000) {
			this.autoAccum -= 1;
			this.autoCatch();
		}
	}

	isUnlocked(id: string): boolean {
		return this.unlocked.includes(id);
	}

	/** Spend coins to unlock a habitat. */
	unlock(id: string): boolean {
		const h = HABITATS.find((x) => x.id === id);
		if (!h || this.isUnlocked(id) || this.money < h.unlockCost) return false;
		this.money -= h.unlockCost;
		this.unlocked = [...this.unlocked, id];
		return true;
	}

	/** Switch the active habitat (must already be unlocked). */
	select(id: string): boolean {
		if (!this.isUnlocked(id)) return false;
		this.habitatId = id;
		return true;
	}

	reset(): void {
		this.load(emptySnapshot());
		this.currentSlot = null;
		this.lastCatch = null;
	}

	snapshot(): GameSnapshot {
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
			bucket: structuredClone($state.snapshot(this.bucket)),
			createdAt: this.createdAt
		};
	}

	load(s: GameSnapshot): void {
		const def = emptySnapshot();
		// Tolerate legacy saves (rodTier, and `fish` as the old currency).
		const legacy = s as Partial<GameSnapshot> & { rodTier?: number; fish?: number };
		this.money = s.money ?? legacy.fish ?? def.money;
		this.totalCaught = s.totalCaught ?? def.totalCaught;
		this.totalEarned = s.totalEarned ?? def.totalEarned;
		this.clicks = s.clicks ?? def.clicks;
		this.poles = s.poles ?? def.poles;
		this.lures = s.lures ?? def.lures;
		this.floats = Math.max(0, s.floats ?? def.floats);
		this.rodLevel = Math.min(MAX_ROD, Math.max(0, s.rodLevel ?? legacy.rodTier ?? 0));
		this.reel = Math.max(0, s.reel ?? def.reel);
		this.habitatId = habitatById(s.habitatId).id;
		const unlocked = Array.isArray(s.unlocked)
			? s.unlocked.filter((id) => VALID_HABITATS.has(id))
			: [];
		this.unlocked = unlocked.length ? unlocked : [...def.unlocked];
		if (!this.unlocked.includes(STARTER_HABITAT)) this.unlocked.unshift(STARTER_HABITAT);
		this.anglerX = Math.min(0.94, Math.max(0.06, s.anglerX ?? def.anglerX));
		this.bucket = s.bucket && typeof s.bucket === 'object' ? { ...s.bucket } : {};
		this.createdAt = s.createdAt ?? def.createdAt;
		this.autoAccum = 0;
	}
}

export const game = new Game();
