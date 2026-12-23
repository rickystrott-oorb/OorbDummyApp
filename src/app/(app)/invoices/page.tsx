import type { Metadata } from "next";

import { INVOICES, customerById, money } from "@/lib/data/fixtures";
import { requireSession } from "@/lib/auth/session";
import { ButtonLink, PageHeader } from "@/components/ui/primitives";
import { InvoicesTable } from "@/components/ui/invoices-table";
import { ExportButton } from "@/components/ui/export-button";
import { InvoiceActionsMenu } from "@/components/ui/invoice-actions-menu";
import { changeOn } from "@/lib/changes/changes";

export const metadata: Metadata = { title: "Invoices" };

/** The list reads the in-memory store, which the New invoice form appends to. */
export const dynamic = "force-dynamic";

/**
 * Every invoice. The rows, their links and the "send the ticked drafts" step
 * are in `InvoicesTable`; the one href written here is the way to raise a
 * new invoice.
 *
 * TWO DESIGNS, chosen by a cookie (`invoices-toolbar` in `changes.json`,
 * switched in Settings). v1 keeps "New invoice" and "Export CSV" at the heading's right.
 * v2 is the redesign: a toolbar under the heading, with the first button
 * reworded "Create invoice", Export CSV moved inside an "Actions" menu, and
 * the bulk send a worded button at the toolbar's left rather than an icon at
 * the right. Every control that moved has a NEW test id, as a real redesign
 * would give it — so a selector recorded on v1 matches nothing on v2.
 */
export default async function InvoicesPage() {
    const session = await requireSession();
    const layout = (await changeOn("invoices-toolbar")) ? "v2" : "v1";
    return (
        <>
            {layout === "v2" ? (
                <PageHeader title="Invoices" description="Everything issued, and what it is waiting on." />
            ) : (
                <PageHeader
                    title="Invoices"
                    description="Everything issued, and what it is waiting on."
                    action={
                        <div className="flex items-center gap-2">
                            <ButtonLink href="/invoices/new" testId="invoices-new-invoice">
                                New invoice
                            </ButtonLink>
                            <ExportButton />
                        </div>
                    }
                />
            )}

            <InvoicesTable
                canSend={session.role !== "member"}
                layout={layout}
                toolbar={
                    layout === "v2" ? (
                        <>
                            <ButtonLink href="/invoices/new" testId="toolbar-create-invoice">
                                Create invoice
                            </ButtonLink>
                            <InvoiceActionsMenu />
                        </>
                    ) : null
                }
                rows={INVOICES.map((invoice) => ({
                    id: invoice.id,
                    number: invoice.number,
                    customer: customerById(invoice.customerId)?.name ?? "—",
                    issued: invoice.issued,
                    due: invoice.due,
                    status: invoice.status,
                    total: money(invoice.totalCents),
                }))}
            />
        </>
    );
}
