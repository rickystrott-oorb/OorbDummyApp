import type { Metadata } from "next";

import { requireSession } from "@/lib/auth/session";
import { Card, PageHeader } from "@/components/ui/primitives";
import { changeOn } from "@/lib/changes/changes";

export const metadata: Metadata = { title: "Integrations" };

const INTEGRATIONS = [
    { name: "Stripe", blurb: "Pull card settlements as they clear.", connected: true },
    { name: "Xero", blurb: "Push invoices into the ledger nightly.", connected: true },
    { name: "Slack", blurb: "Post to a channel when an invoice goes overdue.", connected: false },
    { name: "HubSpot", blurb: "Match customers to the deal that created them.", connected: false },
];

const BUTTON =
    "shrink-0 rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40";

/**
 * What this workspace is wired into.
 *
 * Connecting is admin work — a member sees the same list with the buttons
 * disabled, which is more useful than hiding the screen: knowing Slack is
 * available is what makes somebody go and ask for it.
 *
 * The button is worded two ways (`set-up-integrations` in `changes.json`), with
 * a test id of its own each time, as a real rename would give it.
 */
export default async function IntegrationsPage() {
    const session = await requireSession();
    const canConnect = session.role !== "member";
    const setUp = await changeOn("set-up-integrations");

    return (
        <>
            <PageHeader title="Integrations" description="Where Ledgerline sends and fetches data." />

            <div className="grid gap-4 sm:grid-cols-2">
                {INTEGRATIONS.map((integration) => {
                    const slug = integration.name.toLowerCase();
                    return (
                        <Card key={integration.name}>
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <h2 className="text-sm font-semibold text-ink">{integration.name}</h2>
                                    <p className="mt-1 text-sm text-slate-600">{integration.blurb}</p>
                                </div>
                                {setUp ? (
                                    <button type="button" disabled={!canConnect} data-testid={`set-up-${slug}`} className={BUTTON}>
                                        {integration.connected ? "Disconnect" : "Set up"}
                                    </button>
                                ) : (
                                    <button type="button" disabled={!canConnect} data-testid={`connect-${slug}`} className={BUTTON}>
                                        {integration.connected ? "Disconnect" : "Connect"}
                                    </button>
                                )}
                            </div>
                        </Card>
                    );
                })}
            </div>

            {!canConnect && (
                <p className="text-sm text-slate-500">
                    Members can see integrations but cannot change them.
                </p>
            )}
        </>
    );
}
