import { m as escape_html, o as derived, p as attr } from "../../chunks/index-server.js";
import { h as habitatById, o as HABITATS, r as fetchSlots, t as toasts } from "../../chunks/toast.svelte.js";
import { t as goto } from "../../chunks/client.js";
import "../../chunks/navigation.js";
import { n as Modal, o as game, r as Scene, t as SaveSlots } from "../../chunks/SaveSlots.js";
//#region src/routes/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let slots = [];
		let loaded = false;
		let showLoad = false;
		let saved = derived(() => slots.filter((s) => !s.empty));
		let mostRecent = derived(() => saved().slice().sort((a, b) => a.empty || b.empty ? 0 : b.updatedAt.localeCompare(a.updatedAt))[0]);
		const backdrop = habitatById("fjord");
		async function refresh() {
			try {
				slots = await fetchSlots();
			} catch {
				toasts.error("Could not reach the save server.");
			} finally {
				loaded = true;
			}
		}
		function onLoaded(state, slot) {
			game.load(state);
			game.currentSlot = slot;
			showLoad = false;
			goto("/game");
		}
		$$renderer.push(`<div class="bg svelte-1uha8ag" aria-hidden="true">`);
		Scene($$renderer, {
			habitat: backdrop,
			interactive: false
		});
		$$renderer.push(`<!----></div> <main class="svelte-1uha8ag"><div class="hero card svelte-1uha8ag"><h1 class="pixel svelte-1uha8ag">🐟<br/>FISH<br/>CLICKER</h1> <p class="tagline muted svelte-1uha8ag">Cast a line, land Nordic fish, and work your way from a quiet creek to the North
			Atlantic across ${escape_html(HABITATS.length)} waters.</p> <div class="menu svelte-1uha8ag"><button class="btn-primary big svelte-1uha8ag">🎣 New Game</button> <button class="big svelte-1uha8ag"${attr("disabled", !loaded || !mostRecent(), true)}>▶️ Continue `);
		if (mostRecent() && !mostRecent().empty) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<span class="sub svelte-1uha8ag">Slot ${escape_html(mostRecent().slot)}</span>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></button> <button class="big svelte-1uha8ag"${attr("disabled", !loaded || saved().length === 0, true)}>📂 Load Game</button> <button class="big svelte-1uha8ag">⚙️ Settings</button></div> `);
		if (loaded && saved().length === 0) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<p class="hint muted svelte-1uha8ag">No saves yet — start a new game!</p>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> <footer class="muted svelte-1uha8ag">Built with Svelte · saves stored in SQLite</footer></main> `);
		if (showLoad) {
			$$renderer.push("<!--[0-->");
			Modal($$renderer, {
				title: "Load Game",
				onclose: () => showLoad = false,
				children: ($$renderer) => {
					SaveSlots($$renderer, {
						slots,
						mode: "load",
						onload: onLoaded,
						onrefresh: refresh
					});
				},
				$$slots: { default: true }
			});
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
	});
}
//#endregion
export { _page as default };
