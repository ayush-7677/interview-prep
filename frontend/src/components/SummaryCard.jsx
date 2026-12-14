import { useNavigate } from "react-router-dom";
import moment from "moment";
import {
  ArrowUpRight,
  Briefcase,
  Clock,
  MessageSquare,
  Pin,
  Trash2,
} from "lucide-react";

const SummaryCard = ({ session, onDelete }) => {
  const navigate = useNavigate();
  const questionCount = session.questions?.length || 0;
  const pinnedCount = session.questions?.filter((q) => q.isPinned).length || 0;

  const openSession = () => navigate(`/interview-prep/${session._id}`);

  const handleKeyDown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openSession();
    }
  };

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={openSession}
      onKeyDown={handleKeyDown}
      className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-soft transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift focus-visible:ring-4 focus-visible:ring-brand-200 focus-visible:outline-none"
    >
      <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-brand-500 via-violet-500 to-sky-400 opacity-0 transition group-hover:opacity-100" />

      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
            <Briefcase size={18} />
          </div>
          <div className="min-w-0">
            <h3 className="font-display line-clamp-2 text-[15px] leading-snug font-bold text-slate-900">
              {session.role}
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">{session.experience}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onDelete(session);
          }}
          onKeyDown={(event) => event.stopPropagation()}
          className="icon-btn -mt-1 -mr-1 shrink-0 text-slate-300 hover:bg-rose-50 hover:text-rose-500"
          aria-label={`Delete ${session.role} session`}
          title="Delete session"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        <span className="chip">
          <MessageSquare size={12} /> {questionCount} question{questionCount === 1 ? "" : "s"}
        </span>
        {pinnedCount > 0 && (
          <span className="inline-flex items-center gap-1 rounded-full border border-rose-100 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-600">
            <Pin size={11} fill="currentColor" /> {pinnedCount} pinned
          </span>
        )}
      </div>

      <div className="mt-4 flex-1">
        <p className="text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
          Focus topics
        </p>
        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-600">
          {session.topicsToFocus}
        </p>
      </div>

      {session.description && (
        <p className="mt-3 line-clamp-2 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-500">
          {session.description}
        </p>
      )}

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
        <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
          <Clock size={12} />
          Updated {moment(session.updatedAt).fromNow()}
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 transition group-hover:gap-1.5">
          Open <ArrowUpRight size={13} />
        </span>
      </div>
    </article>
  );
};

export default SummaryCard;
