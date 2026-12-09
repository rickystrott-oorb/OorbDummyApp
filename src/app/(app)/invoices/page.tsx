import type { Metadata } from "next";

import { INVOICES, customerById, money } from "@/lib/data/fixtures";
import { requireSession } from "@/lib/auth/session";
import { ButtonLink, PageHeader } from "@/components/ui/primitives";
import { InvoicesTable } from "@/components/ui/invoices-table";
import { ExportButton } from "@/components/ui/export-button";

export const metadata: Metadata = { title: "Invoices" };

/** The list reads the in-memory store, which the New invoice form appends to. */
export const dynamic = "force-dynamic";

/**
 * Every invoice. The rows, their links and the "send the ticked drafts" step
 * are in `InvoicesTable`; the one href written here is the way to raise a
 * new invoice.
 */
export default async function InvoicesPage() {
    const session = await requireSession();
    return (
        <>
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

            <InvoicesTable
                canSend={session.role !== "member"}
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
