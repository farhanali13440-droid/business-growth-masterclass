import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { PLAN_QUESTIONS, planAnswersComplete } from "@/lib/growth-plan-questions";

/** Pop-up after a buyer picks a time in Calendly: a few quick questions "so we can customize your plan". */
export function PlanQuestionsModal({
  onSubmit,
}: {
  onSubmit: (answers: Record<string, string>) => Promise<void>;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (id: string, v: string) => setAnswers((a) => ({ ...a, [id]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!planAnswersComplete(answers)) {
      setError("Please answer all the questions (numbers only for customers and value) so we can prepare your plan.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onSubmit(answers);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-slate-900/60 p-0 sm:p-4">
      <form
        onSubmit={submit}
        className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-white p-5 md:p-7 shadow-2xl"
      >
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-primary">
          <Sparkles className="size-4" /> Almost done
        </div>
        <h2 className="mt-1 text-lg md:text-2xl font-black text-slate-900">A few quick questions</h2>
        <p className="mt-1 text-sm text-slate-600">
          We're asking these so we can customize your plan before the call.
        </p>

        <div className="mt-5 space-y-5">
          {PLAN_QUESTIONS.map((q, i) => (
            <fieldset key={q.id}>
              <legend className="text-sm md:text-base font-bold text-slate-900">
                {i + 1}. {q.title}
              </legend>
              {q.options ? (
                <div className="mt-2 grid gap-2">
                  {q.options.map((o) => (
                    <button
                      key={o}
                      type="button"
                      onClick={() => set(q.id, o)}
                      className={`w-full rounded-xl border-2 px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                        answers[q.id] === o
                          ? "border-primary bg-primary/5 text-slate-900"
                          : "border-slate-200 text-slate-800 hover:border-primary/60"
                      }`}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              ) : (
                <input
                  value={answers[q.id] ?? ""}
                  onChange={(e) => set(q.id, e.target.value)}
                  inputMode={q.numeric ? "numeric" : undefined}
                  maxLength={q.optional ? 300 : 200}
                  placeholder={q.placeholder}
                  className="mt-2 w-full rounded-xl border-2 border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-primary"
                />
              )}
            </fieldset>
          ))}
        </div>

        {error && <p className="mt-4 text-sm font-semibold text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="btn-cta mt-6 w-full justify-center inline-flex items-center gap-2 px-6 py-3.5 text-base disabled:opacity-70"
        >
          {busy && <Loader2 className="size-4 animate-spin" />} Continue to Confirm My Call
        </button>
      </form>
    </div>
  );
}
