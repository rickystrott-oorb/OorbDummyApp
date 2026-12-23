"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import type { Invoice } from "@/lib/data/fixtures";
import { sendInvoicesAction } from "@/lib/data/invoice-actions";

import { InvoiceStatusSelect } from "./invoice-status-select";
import { Badge, RowLink } from "./primitives";

export interface InvoiceRow {
    id: string;
    number: string;
    customer: string;
    issued: string;
    due: string;
    status: Invoice["status"];
    total: string;
}

const COLUMNS = ["Invoice", "Customer", "Issued", "Due", "Status", "Total"];

/**
 * The invoice list, with a second step that DEPENDS on the first: an invoice
 * raised as a draft is sent from here. Tick drafts, and an icon appears over
 * the table whose hover says "Send invoices"; pressing it moves each ticked
 * draft to "sent" and a toast at the bottom right says so.
 *
 * Only a draft carries a tick — there is nothing to send twice — and the
 * icon is there only while something is ticked, so a visitor who has not
 * raised a draft yet has nothing to press.
 *
 * Whoever can send can also change a status by hand, from its badge. A member
 * sees the plain badge.
 */
export function InvoicesTable({
    rows,
    canSend,
    layout = "v1",
    toolbar = null,
}: {
    rows: InvoiceRow[];
    canSend: boolean;
    /** Which design of the page this is (`invoices-toolbar` in `changes.json`). */
    layout?: "v1" | "v2";
    /** v2 only: the page's own controls, at the left of the bar over the table. */
    toolbar?: React.ReactNode;
}) {
    const router = useRouter();
    const [ticked, setTicked] = useState<string[]>([]);
    const [toast, setToast] = useState<string | null>(null);
    const [pending, startTransition] = useTransition();

    const drafts = rows.filter((row) => row.status === "draft").map((row) => row.id);
    const chosen = ticked.filter((id) => drafts.includes(id));
    const all = drafts.length > 0 && chosen.length === drafts.length;

    useEffect(() => {
        if (!toast) return;
        const timer = window.setTimeout(() => setToast(null), 4000);
        return () => window.clearTimeout(timer);
    }, [toast]);

    const toggle = (id: string) =>
        setTicked((current) => (current.includes(id) ? current.filter((other) => other !== id) : [...current, id]));

    const send = () =>
        startTransition(async () => {
            const { sent } = await sendInvoicesAction(chosen);
            setTicked([]);
            if (sent > 0) setToast(sent === 1 ? "Invoice sent" : "Invoices sent");
            router.refresh();
        });

    return (
        <>
            {layout === "v2" && (
                // The redesign: one toolbar. The page's controls at the left,
                // then the bulk send as a worded button once drafts are ticked.
                <div
                    data-testid="invoices-toolbar"
                    className="mb-3 flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
                >
                    {toolbar}
                    {chosen.length > 0 && (
                        <button
                            type="button"
                            data-testid="toolbar-send-selected"
                            disabled={pending}
                            onClick={send}
                            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                        >
                            Send invoices
                        </button>
                    )}
                    <p className="ml-auto text-sm text-slate-500">
                        {chosen.length > 0
                            ? `${chosen.length} selected`
                            : canSend && drafts.length > 0
                              ? "Select drafts to send them."
                              : ""}
                    </p>
                </div>
            )}

            <div className={layout === "v2" ? "hidden" : "mb-2 flex h-8 items-center justify-between"}>
                <p className="text-sm text-slate-500">
                    {chosen.length > 0
                        ? `${chosen.length} selected`
                        : canSend && drafts.length > 0
                          ? "Select drafts to send them."
                          : ""}
                </p>
                {chosen.length > 0 && (
                    <div className="group relative">
                        <button
                            type="button"
                            data-testid="invoices-send"
                            aria-label="Send invoices"
                            disabled={pending}
                            onClick={send}
                            className="flex h-8 w-8 items-center justify-center rounded-md bg-sea text-white hover:opacity-90 disabled:opacity-50"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                className="h-4 w-4"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <path d="M14.5 21.7a.5.5 0 0 0 .9 0l6.5-19a.5.5 0 0 0-.6-.6l-19 6.5a.5.5 0 0 0 0 .9l7.9 3.2a2 2 0 0 1 1.1 1.1z" />
                                <path d="m21.9 2.1-10.9 10.9" />
                            </svg>
                        </button>
                        <span
                            role="tooltip"
                            className="pointer-events-none absolute right-0 top-full z-10 mt-1.5 whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
                        >
                            Send invoices
                        </span>
                    </div>
                )}
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
                <table className="w-full text-sm">
                    <thead className="border-b border-slate-100 bg-slate-50">
                        <tr>
                            {canSend && (
                                <th className="w-10 px-4 py-2.5">
                                    <input
                                        type="checkbox"
                                        aria-label="Select all drafts"
                                        data-testid="invoices-select-all"
                                        checked={all}
                                        disabled={drafts.length === 0}
                                        onChange={() => setTicked(all ? [] : drafts)}
                                        className="h-4 w-4 rounded border-slate-300 accent-sea"
                                    />
                                </th>
                            )}
                            {COLUMNS.map((column) => (
                                <th
                                    key={column}
                                    className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-500"
                                >
                                    {column}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {rows.map((row) => (
                            <tr key={row.id} className="hover:bg-slate-50">
                                {canSend && (
                                    <td className="w-10 px-4 py-2.5">
                                        {row.status === "draft" && (
                                            <input
                                                type="checkbox"
                                                aria-label="Select invoice"
                                                data-testid="invoice-select"
                                                checked={chosen.includes(row.id)}
                                                onChange={() => toggle(row.id)}
                                                className="h-4 w-4 rounded border-slate-300 accent-sea"
                                            />
                                        )}
                                    </td>
                                )}
                                <td className="px-4 py-2.5">
                                    <RowLink href={`/invoices/${row.id}`}>{row.number}</RowLink>
                                </td>
                                <td className="px-4 py-2.5 text-slate-600">{row.customer}</td>
                                <td className="px-4 py-2.5 text-slate-600">{row.issued}</td>
                                <td className="px-4 py-2.5 text-slate-600">{row.due}</td>
                                <td className="px-4 py-2.5">
                                    {canSend ? (
                                        <InvoiceStatusSelect id={row.id} number={row.number} status={row.status} />
                                    ) : (
                                        <Badge value={row.status} />
                                    )}
                                </td>
                                <td className="px-4 py-2.5 tabular-nums text-slate-900">{row.total}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {toast && (
                <div
                    role="status"
                    data-testid="invoices-toast"
                    className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg"
                >
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[10px]">
                        ✓
                    </span>
                    {toast}
                </div>
            )}
        </>
    );
}
