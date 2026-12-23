import type { Metadata } from "next";

export const metadata: Metadata = { title: "Pricing" };

const TIERS = [
    { name: "Starter", price: "$0", blurb: "For a team sending its first invoices.", features: ["Customers and invoices", "Payment tracking", "Receivables aging"] },
    {
        name: "Growth",
        price: "$79",
        blurb: "For a finance team of a few.",
        features: ["Everything in Starter", "Scheduled reports by email", "Expense approvals", "Integrations with your accounting tools"],
    },
    {
        name: "Scale",
        price: "$249",
        blurb: "For a finance function.",
        features: ["Everything in Growth", "Cash flow forecasting", "Revenue cohorts and churn drivers", "API keys", "Priority support"],
    },
];

/**
 * The one public page, and nothing in the app links to it. Oorb's Product
 * Adoption setup reads a company's pricing page to say which of its features
 * are worth the most; without one here that step could only be tested
 * against somebody else's site.
 */
export default function PricingPage() {
    return (
        <main className="mx-auto max-w-5xl space-y-8 px-6 py-12">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-ink">Pricing</h1>
                <p className="mt-1 text-slate-600">Every plan includes unlimited customers.</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
                {TIERS.map((tier) => (
                    <div key={tier.name} className="rounded-xl border border-slate-200 bg-white p-5">
                        <h2 className="text-sm font-semibold text-ink">{tier.name}</h2>
                        <p className="mt-2 text-3xl font-bold tabular-nums text-ink">
                            {tier.price}
                            <span className="text-sm font-normal text-slate-500">/mo</span>
                        </p>
                        <p className="mt-1 text-sm text-slate-600">{tier.blurb}</p>
                        <ul className="mt-4 space-y-1 text-sm text-slate-600">
                            {tier.features.map((feature) => (
                                <li key={feature}>{feature}</li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
        </main>
    );
}
