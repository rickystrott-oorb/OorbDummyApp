"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

import { CHANGES, CHANGES_COOKIE, changesOn } from "./changes";

/** A year: the choice should outlive the demo it was made for. */
const MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

/** Switches one change on or off for this browser. Anything not in the list does nothing. */
export async function setChangeAction(formData: FormData): Promise<void> {
    const id = formData.get("change");
    if (!CHANGES.some((change) => change.id === id)) return;
    const others = (await changesOn()).filter((other) => other !== id);
    const chosen = formData.get("state") === "on" ? [...others, id] : others;
    const store = await cookies();
    store.set(CHANGES_COOKIE, chosen.join("."), { sameSite: "lax", path: "/", maxAge: MAX_AGE_SECONDS });
    // The whole app: one of them is in the sidebar.
    revalidatePath("/", "layout");
}
