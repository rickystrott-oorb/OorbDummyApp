import type { Metadata } from "next";

import { requireSession } from "@/lib/auth/session";
import { Card, PageHeader } from "@/components/ui/primitives";
import { SimulateUpdateButton } from "@/components/ui/simulate-update-button";
import { setChangeAction } from "@/lib/changes/change-actions";
import { CHANGES, changesOn } from "@/lib/changes/changes";

export const metadata: Metadata = { title: "Settings" };

/** What this workspace is, at a glance. */
export default async function SettingsPage() {
    const session = await requireSession();
    const on = await changesOn();

    return (
        <>
            <PageHeader title="Settings" description="Your workspace and how it behaves." />

            <Card>
                <dl className="grid gap-4 sm:grid-cols-3">
                    <div>
                        <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Signed in as</dt>
                        <dd className="mt-1 text-sm text-slate-700">{session.email}</dd>
                    </div>
                    <div>
                        <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Role</dt>
                        <dd className="mt-1 text-sm text-slate-700">{session.role}</dd>
                    </div>
                    <div>
                        <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Plan</dt>
                        <dd className="mt-1 text-sm text-slate-700">{session.plan}</dd>
                    </div>
                </dl>
            </Card>

            {/* Pretend releases (`changes.json`): each changes this app, for
                this browser, so what Oorb does about it can be watched. */}
            <Card>
                <h2 className="text-sm font-semibold text-ink">Test changes</h2>
                <p className="mt-1 max-w-2xl text-sm text-slate-600">
                    Each one changes this app the way a new release would, so you can see what it does to your
                    walkthroughs. They apply to this browser only.
                    {process.env.NODE_ENV === "development" &&
                        " Simulate update switches one on and tells your local Oorb it was pushed."}
                </p>
                <ul className="mt-4 divide-y divide-slate-100 border-t border-slate-100">
                    {CHANGES.map((change) => (
                        <li key={change.id} className="flex items-center justify-between gap-4 py-4 last:pb-0">
                            <div className="max-w-xl">
                                <h3 className="text-sm font-medium text-ink">{change.name}</h3>
                                <p className="mt-0.5 text-sm text-slate-600">{change.what}</p>
                                {process.env.NODE_ENV === "development" && (
                                    <SimulateUpdateButton change={change.id} name={change.name} />
                                )}
                            </div>
                            <form action={setChangeAction} className="inline-flex shrink-0 rounded-md border border-slate-300 bg-white p-0.5">
                                <input type="hidden" name="change" value={change.id} />
                                {(["off", "on"] as const).map((state) => {
                                    const chosen = on.includes(change.id) === (state === "on");
                                    return (
                                        <button
                                            key={state}
                                            type="submit"
                                            name="state"
                                            value={state}
                                            data-testid={`change-${change.id}-${state}`}
                                            aria-label={`${change.name}: ${state}`}
                                            aria-pressed={chosen}
                                            className={`rounded px-3 py-1.5 text-sm font-medium ${
                                                chosen ? "bg-sea text-white" : "text-slate-600 hover:bg-slate-50"
                                            }`}
                                        >
                                            {state === "on" ? "On" : "Off"}
                                        </button>
                                    );
                                })}
                            </form>
                        </li>
                    ))}
                </ul>
            </Card>
        </>
    );
}
