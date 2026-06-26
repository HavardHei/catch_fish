import { i as attr_class, l as stringify, m as escape_html, s as ensure_array_like } from "../../chunks/index-server.js";
import { t as toasts } from "../../chunks/toast.svelte.js";
//#region src/lib/ui/Toaster.svelte
function Toaster($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		$$renderer.push(`<div class="toaster svelte-qh8836" aria-live="polite"><!--[-->`);
		const each_array = ensure_array_like(toasts.items);
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let t = each_array[$$index];
			$$renderer.push(`<button${attr_class(`toast ${stringify(t.kind)}`, "svelte-qh8836")}>${escape_html(t.message)}</button>`);
		}
		$$renderer.push(`<!--]--></div>`);
	});
}
//#endregion
//#region src/routes/+layout.svelte
function _layout($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { children } = $$props;
		children($$renderer);
		$$renderer.push(`<!----> `);
		Toaster($$renderer, {});
		$$renderer.push(`<!---->`);
	});
}
//#endregion
export { _layout as default };
