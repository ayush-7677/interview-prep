import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Pin,
  RefreshCw,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import RoleInfoHeader from "../components/RoleInfoHeader";
import QuestionCard from "../components/QuestionCard";
import Drawer from "../components/Drawer";
import { Spinner } from "../components/Spinner";
import axiosInstance from "../utils/axiosInstance";
import { API_PATHS } from "../utils/apiPaths";
import { sortQuestions } from "../utils/helper";

const PageSkeleton = () => (
  <div className="space-y-4">
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
      <div className="skeleton h-3 w-28 rounded" />
      <div className="mt-4 flex items-center gap-4">
        <div className="skeleton h-12 w-12 rounded-2xl" />
        <div className="flex-1 space-y-2.5">
          <div className="skeleton h-3 w-24 rounded" />
          <div className="skeleton h-6 w-2/3 rounded" />
          <div className="flex gap-2">
            <div className="skeleton h-6 w-24 rounded-full" />
            <div className="skeleton h-6 w-28 rounded-full" />
          </div>
        </div>
      </div>
      <div className="mt-6 skeleton h-16 w-full rounded-xl" />
    </div>

    {Array.from({ length: 3 }).map((_, index) => (
      <div
        key={index}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft"
      >
        <div className="flex items-center gap-3">
          <div className="skeleton h-7 w-7 rounded-lg" />
          <div className="flex-1 space-y-2">
            <div className="skeleton h-4 w-4/5 rounded" />
            <div className="skeleton h-3 w-1/3 rounded" />
          </div>
          <div className="skeleton h-8 w-16 rounded-lg" />
        </div>
      </div>
    ))}
  </div>
);

const InterviewPrep = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();

  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [pinnedBusyId, setPinnedBusyId] = useState(null);
  const [savingNoteId, setSavingNoteId] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [explanationLoadingId, setExplanationLoadingId] = useState(null);

  const [drawer, setDrawer] = useState({
    open: false,
    loading: false,
    error: "",
    title: "",
    content: "",
    question: null,
  });

  const explanationRequestRef = useRef(0);

  const fetchSession = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data } = await axiosInstance.get(API_PATHS.SESSIONS.BY_ID(sessionId));
      setSession({
        ...data,
        questions: sortQuestions(data.questions || []),
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not load this session. It may have been deleted."
      );
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    fetchSession();
  }, [fetchSession]);

  const handlePin = async (questionId) => {
    setPinnedBusyId(questionId);
    try {
      const { data } = await axiosInstance.post(API_PATHS.QUESTIONS.PIN(questionId));
      setSession((prev) => ({
        ...prev,
        questions: sortQuestions(
          prev.questions.map((question) =>
            question._id === questionId ? { ...question, isPinned: data.isPinned } : question
          )
        ),
      }));
      toast.success(data.isPinned ? "Pinned to the top" : "Question unpinned");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update the pin.");
    } finally {
      setPinnedBusyId(null);
    }
  };

  const handleNoteSave = async (questionId, note) => {
    setSavingNoteId(questionId);
    try {
      const { data } = await axiosInstance.post(API_PATHS.QUESTIONS.NOTE(questionId), { note });
      setSession((prev) => ({
        ...prev,
        questions: prev.questions.map((question) =>
          question._id === questionId ? { ...question, note: data.note } : question
        ),
      }));
      toast.success("Note saved");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save your note.");
    } finally {
      setSavingNoteId(null);
    }
  };

  const requestExplanation = async (question) => {
    const requestId = explanationRequestRef.current + 1;
    explanationRequestRef.current = requestId;

    setExplanationLoadingId(question._id);
    setDrawer({
      open: true,
      loading: true,
      error: "",
      title: "",
      content: "",
      question,
    });

    try {
      const { data } = await axiosInstance.post(API_PATHS.AI.GENERATE_EXPLANATION, {
        question: question.question,
      });

      if (explanationRequestRef.current !== requestId) return;

      setDrawer((prev) => ({
        ...prev,
        loading: false,
        title: data.title,
        content: data.explanation,
      }));
    } catch (err) {
      if (explanationRequestRef.current !== requestId) return;

      setDrawer((prev) => ({
        ...prev,
        loading: false,
        error:
          err.response?.data?.message ||
          "Could not generate an explanation right now. Please try again.",
      }));
    } finally {
      if (explanationRequestRef.current === requestId) {
        setExplanationLoadingId(null);
      }
    }
  };

  const closeDrawer = () => {
    explanationRequestRef.current += 1;
    setExplanationLoadingId(null);
    setDrawer((prev) => ({ ...prev, open: false }));
  };

  const handleLoadMore = async () => {
    if (!session || loadingMore) return;

    setLoadingMore(true);
    try {
      const existingQuestions = session.questions.map((question) => question.question);

      const { data: generated } = await axiosInstance.post(API_PATHS.AI.GENERATE_QUESTIONS, {
        role: session.role,
        experience: session.experience,
        topicsToFocus: session.topicsToFocus,
        numberOfQuestions: 8,
        existingQuestions,
      });

      if (!Array.isArray(generated) || generated.length === 0) {
        throw new Error("The AI didn't return any new questions. Please try again.");
      }

      // Safety net: never append a question that already exists in this session.
      const existingSet = new Set(
        existingQuestions.map((text) => text.trim().toLowerCase())
      );
      const freshQuestions = generated.filter(
        (q) =>
          q &&
          typeof q.question === "string" &&
          typeof q.answer === "string" &&
          q.question.trim() &&
          q.answer.trim() &&
          !existingSet.has(q.question.trim().toLowerCase())
      );

      if (freshQuestions.length === 0) {
        throw new Error("The AI returned only duplicate questions. Please try again.");
      }

      const { data: created } = await axiosInstance.post(API_PATHS.QUESTIONS.ADD, {
        sessionId: session._id,
        questions: freshQuestions,
      });

      setSession((prev) => ({
        ...prev,
        questions: sortQuestions([...prev.questions, ...created]),
      }));
      toast.success(`Added ${created.length} new questions`);
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          err.message ||
          "Could not generate more questions. Please try again."
      );
    } finally {
      setLoadingMore(false);
    }
  };

  const questions = session?.questions || [];
  const pinnedCount = questions.filter((question) => question.isPinned).length;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        {loading && <PageSkeleton />}

        {!loading && error && (
          <div className="flex flex-col items-center rounded-2xl border border-rose-200 bg-white px-6 py-14 text-center shadow-soft">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
              <TriangleAlert size={22} />
            </span>
            <h1 className="font-display mt-4 text-lg font-bold text-slate-900">
              Session unavailable
            </h1>
            <p className="mt-2 max-w-sm text-sm text-slate-500">{error}</p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className="btn-secondary"
              >
                <ArrowLeft size={15} /> Back to dashboard
              </button>
              <button type="button" onClick={fetchSession} className="btn-primary">
                <RefreshCw size={15} /> Try again
              </button>
            </div>
          </div>
        )}

        {!loading && !error && session && (
          <>
            <RoleInfoHeader session={session} />

            <div className="mt-7 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  Questions{" "}
                  <span className="font-medium text-slate-400">({questions.length})</span>
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Expand a card for the model answer, or open a deep-dive concept breakdown.
                </p>
              </div>

              {pinnedCount > 0 && (
                <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-rose-100 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-600 sm:inline-flex">
                  <Pin size={11} fill="currentColor" /> {pinnedCount} pinned first
                </span>
              )}
            </div>

            <div className="mt-4 space-y-3">
              {questions.map((question, index) => (
                <QuestionCard
                  key={question._id}
                  question={question}
                  index={index}
                  defaultOpen={index === 0}
                  onPin={handlePin}
                  onNoteSave={handleNoteSave}
                  onLearnMore={requestExplanation}
                  pinning={pinnedBusyId === question._id}
                  savingNote={savingNoteId === question._id}
                  explanationLoading={explanationLoadingId === question._id}
                />
              ))}

              {questions.length === 0 && (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                  <p className="text-sm font-semibold text-slate-700">No questions yet</p>
                  <p className="mt-1 text-sm text-slate-500">
                    Generate a fresh batch below to start practicing.
                  </p>
                </div>
              )}
            </div>

            {/* Load more */}
            <div className="mt-8 overflow-hidden rounded-2xl border border-brand-100 bg-gradient-to-br from-brand-50/80 via-white to-violet-50/60 p-6 text-center shadow-soft">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 text-white shadow-sm">
                <Sparkles size={19} />
              </div>
              <h3 className="font-display mt-3 text-base font-bold text-slate-900">
                Want more practice?
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-slate-500">
                Generate 8 fresh questions for this role. PrepPilot sends your existing questions
                to Gemini so nothing repeats.
              </p>
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="btn-primary mt-5"
              >
                {loadingMore ? (
                  <>
                    <Spinner size={15} /> Generating new questions…
                  </>
                ) : (
                  <>
                    <Sparkles size={15} /> Load more questions
                  </>
                )}
              </button>
              {loadingMore && (
                <p className="mt-3 text-xs text-slate-400">
                  This usually takes 20–40 seconds. Keep this tab open.
                </p>
              )}
            </div>
          </>
        )}
      </main>

      <Drawer
        isOpen={drawer.open}
        onClose={closeDrawer}
        title={drawer.title}
        loading={drawer.loading}
        error={drawer.error}
        content={drawer.content}
        onRetry={drawer.question ? () => requestExplanation(drawer.question) : undefined}
      />
    </div>
  );
};

export default InterviewPrep;
