import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Layers,
  MessageSquare,
  Pin,
  Plus,
  Search,
  Sparkles,
  TriangleAlert,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import SummaryCard from "../components/SummaryCard";
import EmptyStateCard from "../components/EmptyStateCard";
import CreateSessionForm from "../components/CreateSessionForm";
import Modal from "../components/Modal";
import { Spinner } from "../components/Spinner";
import axiosInstance from "../utils/axiosInstance";
import { API_PATHS } from "../utils/apiPaths";
import { useUser } from "../context/UserContext";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useUser();

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data } = await axiosInstance.get(API_PATHS.SESSIONS.MY_SESSIONS);
      setSessions(Array.isArray(data) ? data : []);
    } catch (err) {
      const message =
        err.response?.data?.message || "Could not load your sessions. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const stats = useMemo(() => {
    const totalQuestions = sessions.reduce(
      (sum, session) => sum + (session.questions?.length || 0),
      0
    );
    const totalPinned = sessions.reduce(
      (sum, session) => sum + (session.questions?.filter((q) => q.isPinned).length || 0),
      0
    );
    return [
      {
        label: "Prep sessions",
        value: sessions.length,
        icon: Layers,
        accent: "bg-brand-50 text-brand-600 ring-brand-100",
      },
      {
        label: "Questions in play",
        value: totalQuestions,
        icon: MessageSquare,
        accent: "bg-sky-50 text-sky-600 ring-sky-100",
      },
      {
        label: "Pinned weak spots",
        value: totalPinned,
        icon: Pin,
        accent: "bg-rose-50 text-rose-500 ring-rose-100",
      },
    ];
  }, [sessions]);

  const filteredSessions = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return sessions;

    return sessions.filter((session) =>
      [session.role, session.experience, session.topicsToFocus, session.description]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query))
    );
  }, [sessions, search]);

  const handleDelete = async () => {
    if (!deleteTarget) return;

    setDeleting(true);
    try {
      await axiosInstance.delete(API_PATHS.SESSIONS.BY_ID(deleteTarget._id));
      setSessions((prev) => prev.filter((session) => session._id !== deleteTarget._id));
      toast.success("Session deleted");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not delete the session.");
    } finally {
      setDeleting(false);
    }
  };

  const firstName = user?.name?.split(" ")[0] || "there";

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Heading */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-semibold tracking-widest text-brand-600 uppercase">
              Your workspace
            </p>
            <h1 className="font-display mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Welcome back, {firstName}
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-slate-500">
              Pick up where you left off, or spin up a fresh role-specific prep session.
            </p>
          </div>

          <button type="button" onClick={() => setCreateOpen(true)} className="btn-primary shrink-0">
            <Plus size={16} /> New session
          </button>
        </div>

        {/* Stats */}
        <div className="mt-7 grid gap-3 sm:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-soft"
              >
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ring-1 ${stat.accent}`}
                >
                  <Icon size={18} />
                </span>
                <div>
                  <p className="font-display text-xl leading-none font-extrabold text-slate-900">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{stat.label}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Toolbar */}
        {!loading && sessions.length > 0 && (
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <Search
                size={15}
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search roles or topics…"
                className="input-field py-2 pr-9 pl-9 text-sm"
                aria-label="Search sessions"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                  aria-label="Clear search"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <p className="text-xs text-slate-400">
              Showing {filteredSessions.length} of {sessions.length} session
              {sessions.length === 1 ? "" : "s"}
            </p>
          </div>
        )}

        {/* Session grid */}
        <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {loading &&
            Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft"
              >
                <div className="flex items-center gap-3">
                  <div className="skeleton h-10 w-10 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <div className="skeleton h-3.5 w-2/3 rounded" />
                    <div className="skeleton h-3 w-1/3 rounded" />
                  </div>
                </div>
                <div className="mt-5 flex gap-2">
                  <div className="skeleton h-6 w-24 rounded-full" />
                  <div className="skeleton h-6 w-20 rounded-full" />
                </div>
                <div className="mt-5 space-y-2">
                  <div className="skeleton h-2.5 w-1/4 rounded" />
                  <div className="skeleton h-3 w-full rounded" />
                  <div className="skeleton h-3 w-4/5 rounded" />
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                  <div className="skeleton h-3 w-28 rounded" />
                  <div className="skeleton h-3 w-12 rounded" />
                </div>
              </div>
            ))}

          {!loading && error && sessions.length === 0 && (
            <div className="col-span-full flex flex-col items-center rounded-2xl border border-rose-200 bg-white px-6 py-12 text-center shadow-soft">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
                <TriangleAlert size={22} />
              </span>
              <h3 className="font-display mt-4 text-base font-bold text-slate-900">
                We couldn't load your sessions
              </h3>
              <p className="mt-1.5 max-w-sm text-sm text-slate-500">{error}</p>
              <button type="button" onClick={fetchSessions} className="btn-primary mt-5">
                Try again
              </button>
            </div>
          )}

          {!loading && !error && sessions.length === 0 && (
            <EmptyStateCard onCreate={() => setCreateOpen(true)} />
          )}

          {!loading &&
            !error &&
            sessions.length > 0 &&
            filteredSessions.map((session) => (
              <SummaryCard key={session._id} session={session} onDelete={setDeleteTarget} />
            ))}

          {!loading && sessions.length > 0 && filteredSessions.length === 0 && (
            <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <p className="text-sm font-semibold text-slate-700">No sessions match “{search}”</p>
              <p className="mt-1 text-sm text-slate-500">
                Try a different role or topic keyword.
              </p>
              <button type="button" onClick={() => setSearch("")} className="btn-secondary mt-4 text-xs">
                Clear search
              </button>
            </div>
          )}
        </div>

        {/* Create tip */}
        {!loading && sessions.length > 0 && (
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="group mt-6 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-brand-200 bg-brand-50/40 px-5 py-4 text-sm font-semibold text-brand-700 transition hover:border-brand-300 hover:bg-brand-50"
          >
            <Sparkles size={15} className="transition group-hover:rotate-12" />
            Generate another role-specific session
          </button>
        )}
      </main>

      {/* Create session modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create a prep session"
        subtitle="Tell Gemini what you're preparing for — it will build the questions and answers."
        size="lg"
      >
        <CreateSessionForm onClose={() => setCreateOpen(false)} />
      </Modal>

      {/* Delete confirmation */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        title="Delete this session?"
        size="sm"
      >
        <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3.5">
          <TriangleAlert size={18} className="mt-0.5 shrink-0 text-rose-500" />
          <p className="text-sm leading-relaxed text-rose-700">
            This permanently deletes <strong>{deleteTarget?.role}</strong>, along with{" "}
            {deleteTarget?.questions?.length || 0} questions and all of your personal notes. This
            can't be undone.
          </p>
        </div>

        <div className="mt-5 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => setDeleteTarget(null)}
            disabled={deleting}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {deleting ? (
              <>
                <Spinner size={14} /> Deleting…
              </>
            ) : (
              "Delete session"
            )}
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default Dashboard;
