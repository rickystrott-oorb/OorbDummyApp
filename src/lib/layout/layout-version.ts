import { cookies } from "next/headers";

/**
 * Which design of the Invoices page this browser gets.
 *
 * Ledgerline exists to be recorded, and a product gets redesigned: buttons
 * move, a label is reworded, an action goes behind a menu, and the ids a
 * walkthrough was recorded against stop matching. This is that redesign as a
 * switch (Settings → "Invoices layout"), so a walkthrough made on v1 can be
 * shown going stale on v2 — and being brought up to date.
 *
 * A cookie, not a setting in the store: it has to survive a reload, follow
 * the browser into a new tab (the one Oorb AI drives), and be different for
 * two people looking at the app at once.
 */
export const LAYOUT_COOKIE = "ledgerline_layout";

export type LayoutVersion = "v1" | "v2";

/** The layout this request is served in. Anything but "v2" is the original. */
export async function layoutVersion(): Promise<LayoutVersion> {
    const store = await cookies();
    return store.get(LAYOUT_COOKIE)?.value === "v2" ? "v2" : "v1";
}
