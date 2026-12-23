"use server";

import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { setChangeAction } from "./change-actions";
import { CHANGES } from "./changes";

const run = promisify(execFile);

/** What Oorb made of it, in lines; `ok` is false when it could not be told. */
export interface SimulateResult {
    ok: boolean;
    lines: string[];
}

/**
 * "Simulate update": tells the local Oorb that this change was pushed, by
 * running its own `push:simulate`, then switches the change on here — the
 * new version going live. Only once Oorb has been told: a change showing with
 * no push behind it is what the plain switch is for.
 *
 * Local only. It runs a command on this machine, so a deployed Ledgerline
 * neither draws the button nor answers this. The command is fixed and the
 * one word that varies must be in the list.
 */
export async function simulateUpdateAction(_: SimulateResult | null, formData: FormData): Promise<SimulateResult> {
    const change = CHANGES.find((candidate) => candidate.id === formData.get("change"));
    if (process.env.NODE_ENV !== "development" || !change) return { ok: false, lines: ["This only works on a local Ledgerline."] };

    let output: string;
    try {
        const { stdout } = await run("bun", ["run", "push:simulate", change.id], {
            cwd: process.env.OORB_DIR ?? "../Oorb",
            // Oorb's own settings, read from its folder: none of this app's.
            env: { PATH: process.env.PATH, HOME: process.env.HOME, NODE_ENV: "development" },
            timeout: 60_000,
        });
        output = stdout;
    } catch (error) {
        const { code, stderr } = error as { code?: unknown; stderr?: string };
        if (code === "ENOENT") return { ok: false, lines: ["Oorb's folder or Bun was not found. Set OORB_DIR to the Oorb folder."] };
        const said = (stderr ?? "").split("\n").filter((line) => line.trim() && !/^(\$|error: script)/.test(line));
        return { ok: false, lines: said.length > 0 ? said.slice(0, 4) : ["Oorb could not be told. Try the command in a terminal."] };
    }

    const on = new FormData();
    on.set("change", change.id);
    on.set("state", "on");
    await setChangeAction(on);
    // What was flagged and why; what to do next is said by the button.
    return { ok: true, lines: output.split("\n\n")[0]!.split("\n").slice(1).map((line) => line.trim()).filter(Boolean) };
}
