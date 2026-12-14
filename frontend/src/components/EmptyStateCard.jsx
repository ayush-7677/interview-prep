import { Plus, Sparkles } from "lucide-react";

const EmptyStateCard = ({ onCreate }) => (
  <div className="relative col-span-full overflow-hidden rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
    <div
      className="pointer-events-none absolute inset-0 opacity-60"
      style={{
        background:
          "radial-gradient(40% 60% at 50% 0%, rgba(224,231,255,.9), transparent 70%)",
      }}
      aria-hidden="true"
    />
    <div className="relative mx-auto flex max-w-md flex-col items-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-500 text-white shadow-glow">
        <Sparkles size={24} />
      </div>
      <h3 className="font-display mt-5 text-lg font-bold text-slate-900">
        Your first prep session starts here
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-500">
        Pick a target role and let Gemini generate tailored questions, model answers, and concept
        breakdowns for you.
      </p>
      <button type="button" onClick={onCreate} className="btn-primary mt-6">
        <Plus size={16} /> Create your first session
      </button>
    </div>
  </div>
);

export default EmptyStateCard;
