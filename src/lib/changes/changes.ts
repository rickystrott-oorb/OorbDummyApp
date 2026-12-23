import { cookies } from "next/headers";

import changes from "./changes.json";

/**
 * Pretend releases of Ledgerline, each switched on in Settings.
 *
 * Ledgerline exists to be recorded, and a product changes under its
 * recordings: a button is renamed or moved, a field goes, the sidebar is
 * reworded. Each entry of `changes.json` is one such change, and BOTH sides
 * of it are in the code, chosen by a cookie — so a walkthrough made before
 * can be shown going stale, and being brought up to date.
 *
 * `files` is the diff a push of that change would carry. Oorb's
 * `bun run push:simulate <id>` reads it to check the walkthroughs as a real
 * push would, with nothing pushed; it refuses a change whose lines are no
 * longer in the code, so edit the two together.
 *
 * A cookie, not a setting in the store: it has to survive a reload, follow
 * the browser into a new tab (the one Oorb AI drives), and be different for
 * two people looking at the app at once.
 */
export const CHANGES = changes;

export const CHANGES_COOKIE = "ledgerline_changes";

export type ChangeId =
    | "set-up-integrations"
    | "invoices-toolbar"
    | "billing-no-po"
    | "invoice-form-note"
    | "sidebar-accounts"
    | "reports-wording";

/** The changes this browser has switched on. An id no longer in the list is ignored. */
export async function changesOn(): Promise<string[]> {
    const store = await cookies();
    const chosen = (store.get(CHANGES_COOKIE)?.value ?? "").split(".");
    return CHANGES.map((change) => change.id).filter((id) => chosen.includes(id));
}

export async function changeOn(id: ChangeId): Promise<boolean> {
    return (await changesOn()).includes(id);
}
