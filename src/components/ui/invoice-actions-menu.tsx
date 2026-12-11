"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The v2 Invoices toolbar's "Actions" menu: where Export CSV went in the
 * redesign. A control that used to sit on the page is now one click further
 * in, which is exactly the kind of change a recorded walkthrough cannot
 * follow by itself — its selector matches nothing until the menu is open.
 *
 * Export is still the one control in this app that does nothing (see
 * `ExportButton`); it has only moved.
 */
export function InvoiceActionsMenu() {
    const [open, setOpen] = useState(false);
    const [attempts, setAttempts] = useState(0);
    const root = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        const onDown = (event: MouseEvent) => {
            if (root.current && !root.current.contains(event.target as Node)) setOpen(false);
        };
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") setOpen(false);
        };
        document.addEventListener("mousedown", onDown);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onDown);
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    return (
        <div ref={root} className="relative">
            <button
                type="button"
                data-testid="invoices-actions-menu"
                aria-haspopup="menu"
                aria-expanded={open}
                onClick={() => setOpen((current) => !current)}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
                Actions
                <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
                    <path d="M5.5 7.5 10 12l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>
            {open && (
                <div
                    role="menu"
                    aria-label="Invoice actions"
                    className="absolute left-0 top-full z-20 mt-1 w-48 rounded-lg border border-slate-200 bg-white p-1 shadow-lg"
                >
                    <button
                        type="button"
                        role="menuitem"
                        data-testid="actions-export-csv"
                        onClick={() => setAttempts((count) => count + 1)}
                        className="flex w-full items-center justify-between rounded-md px-3 py-1.5 text-left text-sm text-slate-700 hover:bg-slate-50"
                    >
                        Export CSV
                        {attempts > 2 && <span className="text-xs text-slate-400">still nothing…</span>}
                    </button>
                </div>
            )}
        </div>
    );
}
