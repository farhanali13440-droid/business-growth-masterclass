/**
 * "Customize your plan" questions shown in a pop-up after a buyer picks a time in Calendly
 * on /strategy-call, plus the lead score. Pure, browser-safe module.
 */
export type PlanQuestion = {
  id: string;
  title: string;
  options?: string[];
  placeholder?: string;
  /** numeric (PKR / count) input */
  numeric?: boolean;
  optional?: boolean;
};

export const BUDGET_OPTIONS = [
  "Less than Rs 30,000",
  "Rs 30,000 – 60,000",
  "Rs 60,000 – 1,50,000",
  "More than Rs 1,50,000",
] as const;

export const PLAN_QUESTIONS: PlanQuestion[] = [
  {
    id: "business_city",
    title: "What type of business do you run, and in which city?",
    placeholder: "e.g. Real estate agency, Lahore",
  },
  {
    id: "customers_30d",
    title: "How many new customers / clients did you get in the last 30 days?",
    placeholder: "e.g. 15",
    numeric: true,
  },
  {
    id: "avg_value",
    title: "What is the average value of one customer for you? (PKR)",
    placeholder: "e.g. 25000",
    numeric: true,
  },
  {
    id: "source",
    title: "Where do most of your new customers come from today?",
    options: ["Referrals / word of mouth", "Google (search or Maps)", "Facebook / Instagram", "Walk-ins", "Not sure"],
  },
  {
    id: "challenge",
    title: "What's holding your business back the most right now?",
    options: [
      "Not enough enquiries",
      "Enquiries don't turn into sales",
      "Customers don't come back",
      "No time to do marketing",
    ],
  },
  {
    id: "budget",
    title: "If it brings you more customers, how much could you invest in marketing each month (team + ads)?",
    options: [...BUDGET_OPTIONS],
  },
  {
    id: "goal",
    title: "If we could fix one thing for your business in the next 90 days, what would it be?",
    placeholder: "Type your answer (optional)",
    optional: true,
  },
];

/** "25,000" / "Rs 25k" / "1.5 lakh" → number (or NaN). */
export function parseAmount(raw: string): number {
  const s = raw.toLowerCase().replace(/rs\.?|pkr|,|\s/g, "");
  const m = s.match(/^(\d+(?:\.\d+)?)(k|thousand|lac|lakh|lakhs|m|million|crore)?$/);
  if (!m) return NaN;
  const n = Number(m[1]);
  const mult: Record<string, number> = {
    k: 1e3, thousand: 1e3, lac: 1e5, lakh: 1e5, lakhs: 1e5, m: 1e6, million: 1e6, crore: 1e7,
  };
  return n * (m[2] ? mult[m[2]] : 1);
}

export function planAnswersComplete(a: Record<string, string>): boolean {
  return PLAN_QUESTIONS.every((q) => {
    const v = (a[q.id] ?? "").trim();
    if (q.optional) return v.length <= 300;
    if (q.options) return q.options.includes(v);
    if (q.numeric) return Number.isFinite(parseAmount(v)) && parseAmount(v) >= 0;
    return v.length >= 2 && v.length <= 200;
  });
}

export type LeadTier = "qualified" | "almost" | "diy";

/** Monthly revenue from new customers = customers in last 30 days × average customer value. */
export function scoreLead(a: Record<string, string>): { monthlyRevenue: number; tier: LeadTier } {
  const customers = parseAmount(a.customers_30d ?? "");
  const value = parseAmount(a.avg_value ?? "");
  const monthlyRevenue = Number.isFinite(customers) && Number.isFinite(value) ? Math.round(customers * value) : 0;
  const budgetIdx = BUDGET_OPTIONS.indexOf((a.budget ?? "") as (typeof BUDGET_OPTIONS)[number]);
  const canInvest = budgetIdx >= 1; // Rs 30,000+ a month
  let tier: LeadTier = "diy";
  if (monthlyRevenue >= 500_000 && canInvest) tier = "qualified";
  else if (monthlyRevenue >= 150_000 || canInvest) tier = "almost";
  return { monthlyRevenue, tier };
}

export function formatPkr(n: number): string {
  return `Rs ${Math.round(n).toLocaleString("en-PK")}`;
}
