import { useEffect, useState } from "react";
import {
  Check,
  ChevronDown,
  Pin,
  Sparkles,
  StickyNote,
} from "lucide-react";
import AIResponsePreview from "./AIResponsePreview";
import { Spinner } from "./Spinner";

const QuestionCard = ({
  question,
  index,
  onPin,
  onNoteSave,
  onLearnMore,
  pinning = false,
  savingNote = false,
  explanationLoading = false,
  defaultOpen = false,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  const [note, setNote] = useState(question.note || "");

  useEffect(() => {
    setNote(question.note || "");
  }, [question.note]);

  const dirty = note !== (question.note || "");

  return (
    <div
      className={`group overflow-hidden rounded-2xl border bg-white shadow-soft transition ${
        question.isPinned
          ? "border-rose-200 ring-1 ring-rose-100"
          : "border-slate-200 hover:border-slate-300"
      }`}
    >
      <div className="flex items-start gap-3 p-4 sm:p-5">
        <span
          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${
            question.isPinned
              ? "bg-rose-500 text-white"
              : "bg-slate-100 text-slate-500 group-hover:bg-brand-50 group-hover:text-brand-600"
          }`}
        >
          {String(index + 1).padStart(2, "0")}
        </span>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="min-w-0 flex-1 text-left focus-visible:outline-none"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm leading-relaxed font-semibold text-slate-900 sm:text-[15px]">
              {question.question}
            </span>
            {question.isPinned && (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-rose-600 uppercase">
                <Pin size={9} fill="currentColor" /> Pinned
              </span>
            )}
          </div>
          {!open && (
            <p className="mt-1 line-clamp-1 text-xs text-slate-400">
              Click to reveal the model answer and your notes
            </p>
          )}
        </button>

        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={() => onPin(question._id)}
            disabled={pinning}
            className={`icon-btn ${
              question.isPinned
                ? "bg-rose-50 text-rose-500 hover:bg-rose-100 hover:text-rose-600"
                : "hover:text-rose-500"
            }`}
            title={question.isPinned ? "Unpin question" : "Pin question"}
            aria-label={question.isPinned ? "Unpin question" : "Pin question"}
          >
            {pinning ? <Spinner size={15} /> : <Pin size={15} fill={question.isPinned ? "currentColor" : "none"} />}
          </button>
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="icon-btn"
            aria-label={open ? "Collapse answer" : "Expand answer"}
          >
            <ChevronDown
              size={18}
              className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}
            />
          </button>
        </div>
      </div>

      <div
        className="grid transition-all duration-300 ease-in-out"
        style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
        inert={!open}
      >
        <div className="overflow-hidden">
          <div className="border-t border-slate-100 px-4 pt-4 pb-5 sm:px-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className="text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                Model answer
              </span>
              <button
                type="button"
                onClick={() => onLearnMore(question)}
                disabled={explanationLoading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-brand-100 bg-brand-50 px-2.5 py-1.5 text-xs font-semibold text-brand-700 transition hover:border-brand-200 hover:bg-brand-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {explanationLoading ? <Spinner size={12} /> : <Sparkles size={13} />}
                {explanationLoading ? "Thinking…" : "Learn more"}
              </button>
            </div>

            <AIResponsePreview content={question.answer} />

            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <StickyNote size={13} className="text-slate-400" /> Your notes
                </div>
                {!dirty && question.note && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600">
                    <Check size={12} /> Saved
                  </span>
                )}
              </div>

              <textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                rows={3}
                placeholder="Write your own answer outline, a mnemonic, or a project story to mention…"
                className="input-field mt-2.5 resize-y bg-white text-sm"
              />

              <div className="mt-2.5 flex items-center justify-between gap-3">
                <p className="text-[11px] text-slate-400">Only visible to you.</p>
                <button
                  type="button"
                  onClick={() => onNoteSave(question._id, note)}
                  disabled={!dirty || savingNote}
                  className="btn-secondary px-3 py-1.5 text-xs"
                >
                  {savingNote ? (
                    <>
                      <Spinner size={12} /> Saving…
                    </>
                  ) : (
                    "Save note"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuestionCard;
