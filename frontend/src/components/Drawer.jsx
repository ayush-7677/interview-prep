import { useEffect } from "react";
import { RefreshCw, Sparkles, TriangleAlert, X } from "lucide-react";
import AIResponsePreview from "./AIResponsePreview";

const DrawerSkeleton = () => (
  <div className="space-y-5">
    <div className="flex items-center gap-2 rounded-xl border border-brand-100 bg-brand-50/70 px-3.5 py-3">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
      </span>
      <p className="text-xs font-medium text-brand-700">
        Gemini is mapping the concept and building examples…
      </p>
    </div>

    {[100, 92, 96, 70].map((width, index) => (
      <div key={index} className="space-y-2">
        <div className="skeleton h-4 w-1/3 rounded-md" />
        <div className="skeleton h-3 rounded-md" style={{ width: `${width}%` }} />
        <div className="skeleton h-3 rounded-md" style={{ width: `${Math.max(width - 12, 40)}%` }} />
      </div>
    ))}

    <div className="skeleton h-28 w-full rounded-xl" />
    <div className="space-y-2">
      <div className="skeleton h-4 w-1/4 rounded-md" />
      <div className="skeleton h-3 w-11/12 rounded-md" />
      <div className="skeleton h-3 w-2/3 rounded-md" />
    </div>
  </div>
);

const Drawer = ({ isOpen, onClose, title, loading, error, content, onRetry }) => {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose?.();
    };

    document.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 animate-fade-in bg-slate-950/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="AI concept explanation"
        className="absolute inset-y-0 right-0 flex w-full max-w-xl animate-slide-in-right flex-col border-l border-slate-200 bg-white shadow-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 text-white shadow-sm">
              <Sparkles size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold tracking-widest text-brand-600 uppercase">
                AI concept breakdown
              </p>
              <h2 className="font-display mt-0.5 text-base leading-snug font-bold text-slate-900">
                {loading ? "Generating explanation…" : title || "Learn more"}
              </h2>
            </div>
          </div>
          <button type="button" onClick={onClose} className="icon-btn -mt-1 -mr-1.5 shrink-0" aria-label="Close drawer">
            <X size={18} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {loading && <DrawerSkeleton />}

          {!loading && error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4">
              <div className="flex items-start gap-2 text-sm text-rose-700">
                <TriangleAlert size={17} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
              {onRetry && (
                <button type="button" onClick={onRetry} className="btn-secondary mt-3 text-xs">
                  <RefreshCw size={13} /> Try again
                </button>
              )}
            </div>
          )}

          {!loading && !error && content && <AIResponsePreview content={content} />}
        </div>

        <footer className="flex items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 sm:px-6">
          <p className="text-[11px] text-slate-400">AI-generated — verify critical details.</p>
          <button type="button" onClick={onClose} className="btn-secondary px-3 py-1.5 text-xs">
            Got it
          </button>
        </footer>
      </aside>
    </div>
  );
};

export default Drawer;
