import type { Metadata } from "next";

import { requireSession } from "@/lib/auth/session";
import { Card, PageHeader } from "@/components/ui/primitives";
import { setLayoutAction } from "@/lib/layout/layout-actions";
import { layoutVersion } from "@/lib/layout/layout-version";

export const metadata: Metadata = { title: "Settings" };

/** What this workspace is, at a glance. */
export default async function SettingsPage() {
    const session = await requireSession();
    const layout = await layoutVersion();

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

            {/* The redesign switch (`layout-version.ts`): Invoices in its
                original design or the new one, for this browser. */}
            <Card>
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="max-w-xl">
                        <h2 className="text-sm font-semibold text-ink">Invoices layout</h2>
                        <p className="mt-1 text-sm text-slate-600">
                            The new design moves the Invoices page&apos;s buttons into a toolbar: &ldquo;New
                            invoice&rdquo; becomes &ldquo;Create invoice&rdquo;, and Export CSV moves into an
                            Actions menu. Applies to this browser.
                        </p>
                    </div>
                    <form action={setLayoutAction} className="inline-flex rounded-md border border-slate-300 bg-white p-0.5">
                        {(
                            [
                                { value: "v1", label: "Classic (v1)" },
                                { value: "v2", label: "New (v2)" },
                            ] as const
                        ).map((choice) => (
                            <button
                                key={choice.value}
                                type="submit"
                                name="layout"
                                value={choice.value}
                                data-testid={`layout-${choice.value}`}
                                aria-pressed={layout === choice.value}
                                className={`rounded px-3 py-1.5 text-sm font-medium ${
                                    layout === choice.value ? "bg-sea text-white" : "text-slate-600 hover:bg-slate-50"
                                }`}
                            >
                                {choice.label}
                            </button>
                        ))}
                    </form>
                </div>
            </Card>
        </>
    );
}
