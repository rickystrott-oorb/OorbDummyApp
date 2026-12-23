"use client";

import { useOptimistic, useTransition } from "react";

import type { Invoice } from "@/lib/data/fixtures";
import { setInvoiceStatusAction } from "@/lib/data/invoice-actions";

import { badgeTone } from "./primitives";

const STATUSES: Invoice["status"][] = ["draft", "sent", "overdue", "paid"];

/**
 * An invoice's status, as a badge you can change.
 *
 * A native `<select>` wearing the badge's colours: the table scrolls
 * sideways, so a menu drawn inside it would be cut off at its edge. The new
 * status shows at once and is written to the store behind it; if the store
 * refuses, the badge goes back to what it was.
 */
export function InvoiceStatusSelect({
    id,
    number,
    status,
}: {
    id: string;
    number: string;
    status: Invoice["status"];
}) {
    const [shown, setShown] = useOptimistic(status);
    const [, startTransition] = useTransition();

    const change = (next: Invoice["status"]) =>
        startTransition(async () => {
            setShown(next);
            await setInvoiceStatusAction(id, next);
        });

    return (
        <span className={`relative inline-flex items-center rounded-full text-xs font-medium ${badgeTone(shown)}`}>
            <select
                aria-label={`Status of ${number}`}
                data-testid="invoice-status"
                value={shown}
                onChange={(event) => change(event.target.value as Invoice["status"])}
                className="cursor-pointer appearance-none rounded-full bg-transparent py-0.5 pl-2 pr-6 [field-sizing:content] focus:outline-none focus-visible:ring-2 focus-visible:ring-sea"
            >
                {STATUSES.map((option) => (
                    <option key={option} value={option} className="bg-white text-slate-700">
                        {option}
                    </option>
                ))}
            </select>
            <svg viewBox="0 0 20 20" className="pointer-events-none absolute right-1.5 h-3 w-3" aria-hidden="true">
                <path
                    d="M5.5 7.5 10 12l4.5-4.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        </span>
    );
}
