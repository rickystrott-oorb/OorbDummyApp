"use client";

import { useActionState } from "react";

import { simulateUpdateAction } from "@/lib/changes/simulate-actions";

/** Pushes one test change, as far as a local Oorb knows, and says what it flagged. */
export function SimulateUpdateButton({ change, name }: { change: string; name: string }) {
    const [result, action, pending] = useActionState(simulateUpdateAction, null);
    const flagged = result?.ok && !result.lines[0]?.startsWith("Nothing affected");

    return (
        <form action={action} className="mt-2">
            <input type="hidden" name="change" value={change} />
            <button
                type="submit"
                disabled={pending}
                data-testid={`simulate-${change}`}
                aria-label={`Simulate update: ${name}`}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
                {pending ? "Simulating…" : "Simulate update"}
            </button>
            {result && !pending && (
                <div role={result.ok ? "status" : "alert"} className={`mt-2 space-y-0.5 text-xs ${result.ok ? "text-slate-600" : "text-red-600"}`}>
                    {flagged && <p className="font-medium text-ink">Pushed and switched on. Reload Walkthroughs in Oorb. It flagged:</p>}
                    {result.lines.map((line, index) => (
                        <p key={index}>{line}</p>
                    ))}
                </div>
            )}
        </form>
    );
}
