import { a as attr_style, i as attr_class, l as stringify, m as escape_html, o as derived, p as attr, s as ensure_array_like } from "../../../chunks/index-server.js";
import { a as FLOAT, c as POLE, d as ROD, g as rodCapacity, i as CATCH, l as POLE_VALUE_PER, m as fishByHabitat, o as HABITATS, r as fetchSlots, s as LURE, u as REEL, y as settings } from "../../../chunks/toast.svelte.js";
import "../../../chunks/navigation.js";
import { a as fmtWeight, i as fmt, n as Modal, o as game, r as Scene, t as SaveSlots } from "../../../chunks/SaveSlots.js";
//#region src/lib/game/StatBar.svelte
function StatBar($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		$$renderer.push(`<div class="stats svelte-13t67yh"><div class="big svelte-13t67yh"><span class="count svelte-13t67yh">💰 $${escape_html(fmt(game.money))}</span> <span class="muted svelte-13t67yh">coins</span></div> <dl class="svelte-13t67yh"><div class="svelte-13t67yh"><dt class="svelte-13t67yh">Bucket</dt><dd class="svelte-13t67yh">${escape_html(fmt(game.bucketCount))} · $${escape_html(fmt(game.bucketValue))}</dd></div> <div class="svelte-13t67yh"><dt class="svelte-13t67yh">Rod limit</dt><dd class="svelte-13t67yh">${escape_html(fmtWeight(game.rodCap))}</dd></div> <div class="svelte-13t67yh"><dt class="svelte-13t67yh">Catch rate</dt><dd class="svelte-13t67yh">${escape_html(Math.round(game.lineStrength * 100))}%</dd></div> <div class="svelte-13t67yh"><dt class="svelte-13t67yh">This water</dt> <dd class="svelte-13t67yh">${escape_html(game.landableCount)}/${escape_html(game.habitatFish.length)} fish</dd></div></dl></div>`);
	});
}
//#endregion
//#region src/lib/game/Shop.svelte
function Shop($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let nextCap = derived(() => rodCapacity(game.rodLevel + 1));
		let nextLine = derived(() => Math.min(1, CATCH.base + (game.reel + 1) * CATCH.reelStep));
		$$renderer.push(`<section class="shop svelte-1lcotmu"><h2 class="svelte-1lcotmu">🛒 Tackle Shop</h2> <div class="item card svelte-1lcotmu"><div class="icon svelte-1lcotmu">${escape_html(ROD.icon)}</div> <div class="text svelte-1lcotmu"><strong>${escape_html(ROD.name)} <span class="owned svelte-1lcotmu">Lv ${escape_html(game.rodLevel)}</span></strong> <span class="muted svelte-1lcotmu">${escape_html(ROD.description)}</span> `);
		if (game.rodLevel < 12) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<span class="effect svelte-1lcotmu">Casts further · lands up to ${escape_html(fmtWeight(game.rodCap))} → ${escape_html(fmtWeight(nextCap()))}</span>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<span class="effect maxed svelte-1lcotmu">Lands any fish 🏆</span>`);
		}
		$$renderer.push(`<!--]--></div> `);
		if (game.rodLevel < 12) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<button class="buy svelte-1lcotmu"${attr("disabled", game.money < game.rodCost, true)}>Buy<br/><span class="price svelte-1lcotmu">$ ${escape_html(fmt(game.rodCost))}</span></button>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<button class="buy svelte-1lcotmu" disabled="">MAX</button>`);
		}
		$$renderer.push(`<!--]--></div> <div class="item card svelte-1lcotmu"><div class="icon svelte-1lcotmu">${escape_html(LURE.icon)}</div> <div class="text svelte-1lcotmu"><strong>${escape_html(LURE.name)} <span class="owned svelte-1lcotmu">Lv ${escape_html(game.lures)}</span></strong> <span class="muted svelte-1lcotmu">${escape_html(LURE.description)}</span> <span class="effect svelte-1lcotmu">More bites · ${escape_html(Math.round(game.jumpChance * 100))}% jump · bigger fish</span></div> <button class="buy svelte-1lcotmu"${attr("disabled", game.money < game.lureCost, true)}>Buy<br/><span class="price svelte-1lcotmu">$ ${escape_html(fmt(game.lureCost))}</span></button></div> <div class="item card svelte-1lcotmu"><div class="icon svelte-1lcotmu">${escape_html(REEL.icon)}</div> <div class="text svelte-1lcotmu"><strong>${escape_html(REEL.name)} <span class="owned svelte-1lcotmu">Lv ${escape_html(game.reel)}</span></strong> <span class="muted svelte-1lcotmu">${escape_html(REEL.description)}</span> <span class="effect svelte-1lcotmu">Catch chance ${escape_html(Math.round(game.lineStrength * 100))}% `);
		if (game.lineStrength < 1) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`→ ${escape_html(Math.round(nextLine() * 100))}%`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></span></div> <button class="buy svelte-1lcotmu"${attr("disabled", game.money < game.reelCost, true)}>Buy<br/><span class="price svelte-1lcotmu">$ ${escape_html(fmt(game.reelCost))}</span></button></div> <div class="item card svelte-1lcotmu"><div class="icon svelte-1lcotmu">${escape_html(POLE.icon)}</div> <div class="text svelte-1lcotmu"><strong>${escape_html(POLE.name)} <span class="owned svelte-1lcotmu">×${escape_html(game.poles)}</span></strong> <span class="muted svelte-1lcotmu">${escape_html(POLE.description)}</span> <span class="effect svelte-1lcotmu">Catch value ×${escape_html(game.valueMult.toFixed(2))} → ×${escape_html((game.valueMult + POLE_VALUE_PER).toFixed(2))}</span></div> <button class="buy svelte-1lcotmu"${attr("disabled", game.money < game.poleCost, true)}>Buy<br/><span class="price svelte-1lcotmu">$ ${escape_html(fmt(game.poleCost))}</span></button></div> <div class="item card svelte-1lcotmu"><div class="icon svelte-1lcotmu">${escape_html(FLOAT.icon)}</div> <div class="text svelte-1lcotmu"><strong>${escape_html(FLOAT.name)} <span class="owned svelte-1lcotmu">×${escape_html(game.floats)}</span></strong> <span class="muted svelte-1lcotmu">${escape_html(FLOAT.description)}</span> <span class="effect svelte-1lcotmu">Auto-catches ≈${escape_html(game.fishPerMinute)}/min → ${escape_html(game.fishPerMinute + 6)}/min</span></div> <button class="buy svelte-1lcotmu"${attr("disabled", game.money < game.floatCost, true)}>Buy<br/><span class="price svelte-1lcotmu">$ ${escape_html(fmt(game.floatCost))}</span></button></div></section>`);
	});
}
//#endregion
//#region src/lib/game/HabitatPicker.svelte
function HabitatPicker($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const heaviest = new Map(HABITATS.map((h) => [h.id, Math.max(...fishByHabitat(h.id).map((f) => f.weight))]));
		$$renderer.push(`<section class="habitats svelte-1fe41fj"><h2 class="svelte-1fe41fj">🗺️ Habitats</h2> <div class="grid svelte-1fe41fj"><!--[-->`);
		const each_array = ensure_array_like(HABITATS);
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let h = each_array[$$index];
			const unlocked = game.isUnlocked(h.id);
			const active = game.habitatId === h.id;
			$$renderer.push(`<button${attr_class("hab card svelte-1fe41fj", void 0, {
				"active": active,
				"locked": !unlocked
			})}${attr_style(`--c1:${stringify(h.scene.water[0])}; --c2:${stringify(h.scene.water[1])};`)}><span class="swatch svelte-1fe41fj">${escape_html(h.icon)}</span> <span class="name svelte-1fe41fj">${escape_html(h.name)}</span> <span class="meta svelte-1fe41fj">×${escape_html(h.multiplier)} · up to ${escape_html(fmtWeight(heaviest.get(h.id) ?? 0))}</span> `);
			if (active) {
				$$renderer.push("<!--[0-->");
				$$renderer.push(`<span class="tag active-tag svelte-1fe41fj">Fishing here</span>`);
			} else if (unlocked) {
				$$renderer.push("<!--[1-->");
				$$renderer.push(`<span class="tag svelte-1fe41fj">Tap to fish</span>`);
			} else {
				$$renderer.push("<!--[-1-->");
				$$renderer.push(`<span class="tag price svelte-1fe41fj">🔒 $${escape_html(fmt(h.unlockCost))}</span>`);
			}
			$$renderer.push(`<!--]--></button>`);
		}
		$$renderer.push(`<!--]--></div></section>`);
	});
}
//#endregion
//#region src/lib/game/Market.svelte
function Market($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		$$renderer.push(`<div class="market svelte-1icx0zu">`);
		if (game.bucketList.length === 0) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p class="muted empty svelte-1icx0zu">Your bucket is empty — go catch some fish! 🎣</p>`);
		} else {
			$$renderer.push("<!--[-1-->");
			$$renderer.push(`<ul class="haul svelte-1icx0zu"><!--[-->`);
			const each_array = ensure_array_like(game.bucketList);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let e = each_array[$$index];
				$$renderer.push(`<li class="svelte-1icx0zu"><span class="emoji svelte-1icx0zu">${escape_html(e.emoji)}</span> <span class="name svelte-1icx0zu">${escape_html(e.name)} <span class="muted">×${escape_html(fmt(e.count))}</span></span> <span class="wt muted svelte-1icx0zu">${escape_html(fmtWeight(e.weight))}</span> <span class="val svelte-1icx0zu">$${escape_html(fmt(e.value))}</span></li>`);
			}
			$$renderer.push(`<!--]--></ul> <div class="total svelte-1icx0zu"><span class="muted">${escape_html(fmt(game.bucketCount))} fish · ${escape_html(fmtWeight(game.bucketWeight))}</span> <strong class="svelte-1icx0zu">$${escape_html(fmt(game.bucketValue))}</strong></div> <button class="btn-primary sell svelte-1icx0zu">💰 Sell all for $${escape_html(fmt(game.bucketValue))}</button>`);
		}
		$$renderer.push(`<!--]--></div>`);
	});
}
//#endregion
//#region src/lib/game/CatchReward.svelte
function CatchReward($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
	});
}
//#endregion
//#region src/routes/game/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let showSave = false;
		let showMarket = false;
		let slots = [];
		$$renderer.push(`<div class="game svelte-4p1id7"><header class="topbar svelte-4p1id7"><button class="btn-ghost">☰ Menu</button> <span class="here svelte-4p1id7">${escape_html(game.habitat.name)}</span> <div class="top-actions svelte-4p1id7"><button class="btn-ghost" aria-label="Settings">⚙️</button> <button>🏪 Market${escape_html(game.bucketCount ? ` · ${game.bucketCount}` : "")}</button> <button class="btn-primary">💾 Save</button></div></header> <section class="pond card svelte-4p1id7">`);
		Scene($$renderer, {
			habitat: game.habitat,
			animations: settings.animations,
			onripple: (reachable) => game.catchRipple(reachable),
			jumpFish: () => game.jumpFish(),
			onjump: (f, reachable) => game.catchJump(f, reachable),
			fishDist: (f) => game.fishDistance(f),
			reach: game.reach,
			maxSpots: game.maxSpots,
			spawnIntervalMs: game.spawnIntervalMs,
			jumpChance: game.jumpChance,
			anglerX: game.anglerX,
			onMove: (x) => game.anglerX = x
		});
		$$renderer.push(`<!----> `);
		CatchReward($$renderer, {});
		$$renderer.push(`<!----> <p class="hint muted svelte-4p1id7">Tap rings within your cast range to fish · drag the angler along the bank to reposition 🎣</p></section> <section class="statbar card svelte-4p1id7">`);
		StatBar($$renderer, {});
		$$renderer.push(`<!----></section> <div class="columns svelte-4p1id7"><div class="col card svelte-4p1id7">`);
		Shop($$renderer, {});
		$$renderer.push(`<!----></div> <div class="col card svelte-4p1id7">`);
		HabitatPicker($$renderer, {});
		$$renderer.push(`<!----></div></div></div> `);
		if (showMarket) {
			$$renderer.push("<!--[0-->");
			Modal($$renderer, {
				title: "🏪 Fish Market",
				onclose: () => showMarket = false,
				children: ($$renderer) => {
					Market($$renderer, {});
				},
				$$slots: { default: true }
			});
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (showSave) {
			$$renderer.push("<!--[0-->");
			Modal($$renderer, {
				title: "Save Game",
				onclose: () => showSave = false,
				children: ($$renderer) => {
					$$renderer.push(`<p class="muted save-intro svelte-4p1id7">Pick a slot to store your progress. `);
					if (settings.autosave && game.currentSlot != null) {
						$$renderer.push("<!--[0-->");
						$$renderer.push(`Autosaving to slot ${escape_html(game.currentSlot)} every ${escape_html(settings.autosaveInterval)}s.`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></p> `);
					SaveSlots($$renderer, {
						slots,
						mode: "save",
						snapshot: () => game.snapshot(),
						onsaved: (slot) => game.currentSlot = slot,
						onrefresh: async () => slots = await fetchSlots()
					});
					$$renderer.push(`<!---->`);
				},
				$$slots: { default: true }
			});
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
	});
}
//#endregion
export { _page as default };
