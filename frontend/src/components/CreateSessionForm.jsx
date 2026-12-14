import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Sparkles,
  TriangleAlert,
  Wand2,
} from "lucide-react";
import toast from "react-hot-toast";
import axiosInstance from "../utils/axiosInstance";
import { API_PATHS } from "../utils/apiPaths";
import { Spinner } from "./Spinner";

const EXPERIENCE_OPTIONS = [
  "Fresher (0–1 years)",
  "1–3 years",
  "3–5 years",
  "5–8 years",
  "8+ years",
];

const LOADING_MESSAGES = [
  "Analyzing the role and your focus topics…",
  "Drafting tailored interview questions…",
  "Writing detailed model answers…",
  "Saving your new prep session…",
];

const CreateSessionForm = ({ onClose }) => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    role: "",
    experience: "",
    topicsToFocus: "",
    description: "",
    numberOfQuestions: "10",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    if (!loading) {
      setMessageIndex(0);
      return;
    }

    const interval = setInterval(() => {
      setMessageIndex((prev) => Math.min(prev + 1, LOADING_MESSAGES.length - 1));
    }, 4500);

    return () => clearInterval(interval);
  }, [loading]);

  const handleChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
    if (error) setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.role.trim()) {
      setError("Please enter the role you're preparing for.");
      return;
    }
    if (!form.experience) {
      setError("Please select your experience level.");
      return;
    }
    if (!form.topicsToFocus.trim()) {
      setError("Add at least one topic to focus on.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const { data: questions } = await axiosInstance.post(
        API_PATHS.AI.GENERATE_QUESTIONS,
        {
          role: form.role.trim(),
          experience: form.experience,
          topicsToFocus: form.topicsToFocus.trim(),
          numberOfQuestions: Number(form.numberOfQuestions),
          existingQuestions: [],
        }
      );

      if (!Array.isArray(questions) || questions.length === 0) {
        throw new Error("The AI didn't return any questions. Please try again.");
      }

      setMessageIndex(LOADING_MESSAGES.length - 1);

      const { data: session } = await axiosInstance.post(API_PATHS.SESSIONS.CREATE, {
        role: form.role.trim(),
        experience: form.experience,
        topicsToFocus: form.topicsToFocus.trim(),
        description: form.description.trim(),
        questions,
      });

      toast.success(`Generated ${questions.length} questions for ${session.role}!`);
      onClose?.();
      navigate(`/interview-prep/${session._id}`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Something went wrong while creating your session. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center py-10 text-center">
        <div className="relative flex h-20 w-20 items-center justify-center">
          <span className="absolute inset-0 animate-pulse-slow rounded-full bg-brand-200 blur-xl" />
          <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-500 text-white shadow-glow">
            <Sparkles size={26} className="animate-pulse" />
          </span>
        </div>

        <h3 className="font-display mt-6 text-lg font-bold text-slate-900">
          Building your prep session
        </h3>
        <p className="mt-2 h-5 text-sm text-slate-500 transition-all">
          {LOADING_MESSAGES[messageIndex]}
        </p>

        <div className="mt-5 flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-medium text-slate-500">
          <Spinner size={13} className="text-brand-600" />
          This usually takes 20–40 seconds
        </div>

        <div className="mt-6 w-full max-w-sm">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-500 to-violet-500 transition-all duration-700"
              style={{ width: `${((messageIndex + 1) / LOADING_MESSAGES.length) * 100}%` }}
            />
          </div>
          <p className="mt-3 text-[11px] text-slate-400">
            Please keep this window open while Gemini writes your questions.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
          <TriangleAlert size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label className="label" htmlFor="session-role">
          Target role <span className="text-rose-500">*</span>
        </label>
        <input
          id="session-role"
          name="role"
          type="text"
          value={form.role}
          onChange={handleChange}
          placeholder="e.g. Senior Frontend Engineer"
          className="input-field"
          autoFocus
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="session-experience">
            Years of experience <span className="text-rose-500">*</span>
          </label>
          <select
            id="session-experience"
            name="experience"
            value={form.experience}
            onChange={handleChange}
            className="input-field"
          >
            <option value="" disabled>
              Select level
            </option>
            {EXPERIENCE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="session-count">
            Questions to generate
          </label>
          <select
            id="session-count"
            name="numberOfQuestions"
            value={form.numberOfQuestions}
            onChange={handleChange}
            className="input-field"
          >
            {[5, 8, 10, 12, 15].map((count) => (
              <option key={count} value={count}>
                {count} questions
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="label" htmlFor="session-topics">
          Topics to focus on <span className="text-rose-500">*</span>
        </label>
        <input
          id="session-topics"
          name="topicsToFocus"
          type="text"
          value={form.topicsToFocus}
          onChange={handleChange}
          placeholder="e.g. React internals, performance, system design"
          className="input-field"
        />
        <p className="mt-1.5 text-xs text-slate-400">
          Separate topics with commas — the more specific, the better the questions.
        </p>
      </div>

      <div>
        <label className="label" htmlFor="session-description">
          Job description or context{" "}
          <span className="font-normal text-slate-400">(optional)</span>
        </label>
        <textarea
          id="session-description"
          name="description"
          rows={3}
          value={form.description}
          onChange={handleChange}
          placeholder="Paste a job description or add context about the company and interview style…"
          className="input-field resize-none"
        />
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-brand-100 bg-brand-50/70 px-3.5 py-3">
        <Wand2 size={16} className="mt-0.5 shrink-0 text-brand-600" />
        <p className="text-xs leading-relaxed text-brand-800">
          Gemini will generate the questions <em>and</em> detailed model answers, then save
          everything to a new workspace. This can take 20–40 seconds.
        </p>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
        <button type="button" onClick={onClose} className="btn-secondary">
          Cancel
        </button>
        <button type="submit" className="btn-primary">
          <Sparkles size={16} /> Generate session
        </button>
      </div>
    </form>
  );
};

export default CreateSessionForm;
