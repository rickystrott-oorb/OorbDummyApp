"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

import { LAYOUT_COOKIE } from "./layout-version";

/** A year: the choice should outlive the demo it was made for. */
const MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

/**
 * Switch the Invoices page between its two designs.
 *
 * Narrowed to the two values that exist: the field comes from a form, and
 * whatever else arrives is the original layout.
 */
export async function setLayoutAction(formData: FormData): Promise<void> {
    const version = formData.get("layout") === "v2" ? "v2" : "v1";
    const store = await cookies();
    store.set(LAYOUT_COOKIE, version, { sameSite: "lax", path: "/", maxAge: MAX_AGE_SECONDS });
    revalidatePath("/invoices");
    revalidatePath("/settings");
}
