import { useNavigate } from "react-router-dom";
import moment from "moment";
import {
  ArrowLeft,
  Briefcase,
  Clock,
  Layers,
  MessageSquare,
  Pin,
} from "lucide-react";

const RoleInfoHeader = ({ session }) => {
  const navigate = useNavigate();
  const questionCount = session.questions?.length || 0;
  const pinnedCount = session.questions?.filter((q) => q.isPinned).length || 0;

  return (
    <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-500 via-violet-500 to-sky-400" />

      <div className="p-5 sm:p-6">
        <button
          type="button"
          onClick={() => navigate("/dashboard")}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-brand-600"
        >
          <ArrowLeft size={14} /> Back to dashboard
        </button>

        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-500 text-white shadow-glow">
              <Briefcase size={22} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold tracking-widest text-brand-600 uppercase">
                Interview prep session
              </p>
              <h1 className="font-display mt-1 text-xl leading-tight font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                {session.role}
              </h1>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <span className="chip">
                  <Layers size={12} /> {session.experience}
                </span>
                <span className="chip">
                  <MessageSquare size={12} /> {questionCount} question
                  {questionCount === 1 ? "" : "s"}
                </span>
                {pinnedCount > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-rose-100 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-600">
                    <Pin size={11} fill="currentColor" /> {pinnedCount} pinned
                  </span>
                )}
              </div>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-400 ring-1 ring-slate-100">
            <Clock size={12} /> Updated {moment(session.updatedAt).fromNow()}
          </span>
        </div>

        <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3">
          <p className="text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
            Focus topics
          </p>
          <p className="mt-1 text-sm leading-relaxed font-medium text-slate-700">
            {session.topicsToFocus}
          </p>
        </div>

        {session.description && (
          <div className="mt-3 rounded-xl border border-slate-100 bg-white px-4 py-3">
            <p className="text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
              Context
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">{session.description}</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default RoleInfoHeader;
