import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  Check,
  CheckCircle2,
  ChevronRight,
  Code2,
  Compass,
  Layers,
  LayoutDashboard,
  MessagesSquare,
  Pin,
  RefreshCw,
  Sparkles,
  StickyNote,
  Target,
  Wand2,
  Zap,
} from "lucide-react";
import Logo from "../components/Logo";
import Modal from "../components/Modal";
import Login from "../components/Login";
import SignUp from "../components/SignUp";
import { useUser } from "../context/UserContext";
import { getInitials, resolveImageUrl } from "../utils/helper";

const FEATURES = [
  {
    icon: Target,
    title: "Tailored question sets",
    description:
      "Tell PrepPilot your target role, experience level, and focus topics. Get a realistic mix of fundamentals, coding, and system design questions.",
    accent: "from-brand-500 to-violet-500",
  },
  {
    icon: Sparkles,
    title: "Deep AI explanations",
    description:
      "One click opens a concept breakdown with examples, trade-offs, common pitfalls, and the follow-up questions interviewers actually ask.",
    accent: "from-amber-400 to-orange-500",
  },
  {
    icon: Pin,
    title: "Pin what matters",
    description:
      "Star the questions you keep getting wrong. Pinned questions jump to the top of the workspace and stay there across reloads.",
    accent: "from-rose-400 to-pink-500",
  },
  {
    icon: StickyNote,
    title: "Personal notes",
    description:
      "Write your own answer outline, mnemonic, or war story under each question. Notes save to your account and persist between sessions.",
    accent: "from-emerald-400 to-teal-500",
  },
  {
    icon: RefreshCw,
    title: "Load more, never repeat",
    description:
      "Need more practice? PrepPilot sends your existing questions to Gemini so every new batch is genuinely new — no duplicates.",
    accent: "from-sky-400 to-blue-500",
  },
  {
    icon: Code2,
    title: "Markdown & code, done right",
    description:
      "Answers render as clean markdown with syntax-highlighted code blocks and copy buttons — perfect for algorithm and API questions.",
    accent: "from-fuchsia-400 to-purple-500",
  },
];

const STEPS = [
  {
    number: "01",
    title: "Describe the role",
    description: "Pick your target role, experience level, and the topics you want to drill into.",
  },
  {
    number: "02",
    title: "Generate your set",
    description: "Gemini builds a structured set of questions with interview-ready model answers.",
  },
  {
    number: "03",
    title: "Practice and refine",
    description: "Pin weak spots, add personal notes, and open deep-dive explanations until it clicks.",
  },
];

const STATS = [
  { value: "50+", label: "roles supported" },
  { value: "2.5", label: "Gemini Flash model" },
  { value: "∞", label: "practice rounds" },
];

const HeroPreview = () => (
  <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
    <div
      className="absolute -inset-8 -z-10 rounded-[2.5rem] opacity-70 blur-3xl"
      style={{
        background:
          "radial-gradient(50% 50% at 30% 20%, rgba(129,140,248,.55), transparent 70%), radial-gradient(45% 45% at 80% 80%, rgba(217,70,239,.35), transparent 70%)",
      }}
      aria-hidden="true"
    />

    {/* Floating badges */}
    <div className="absolute -top-5 -left-4 z-20 hidden animate-float items-center gap-2 rounded-xl border border-white/20 bg-white/95 px-3 py-2 shadow-lift backdrop-blur sm:flex">
      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-rose-100 text-rose-500">
        <Pin size={12} fill="currentColor" />
      </span>
      <div>
        <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">Pinned</p>
        <p className="text-xs font-semibold text-slate-800">System design</p>
      </div>
    </div>

    <div
      className="absolute -right-3 bottom-16 z-20 hidden animate-float items-center gap-2 rounded-xl border border-white/20 bg-white/95 px-3 py-2 shadow-lift backdrop-blur sm:flex"
      style={{ animationDelay: "1.4s" }}
    >
      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-brand-100 text-brand-600">
        <Sparkles size={12} />
      </span>
      <div>
        <p className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">AI concept</p>
        <p className="text-xs font-semibold text-slate-800">Explanation ready</p>
      </div>
    </div>

    <div className="overflow-hidden rounded-2xl border border-white/15 bg-white shadow-2xl">
      {/* Browser chrome */}
      <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50/80 px-4 py-2.5">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
        </div>
        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-md border border-slate-200 bg-white px-2.5 py-1">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
          <span className="truncate font-mono text-[10px] text-slate-400">
            preppilot.app/interview-prep/senior-frontend
          </span>
        </div>
      </div>

      <div className="p-4 sm:p-5">
        {/* Session header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 text-white shadow-sm">
              <Layers size={18} />
            </div>
            <div>
              <p className="text-[10px] font-semibold tracking-widest text-brand-500 uppercase">
                Prep session
              </p>
              <h3 className="font-display text-sm font-bold text-slate-900 sm:text-base">
                Senior Frontend Engineer
              </h3>
            </div>
          </div>
          <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-semibold text-brand-700">
            12 questions
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {["5+ years", "React", "System design", "Performance"].map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-500"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Open question */}
        <div className="mt-4 rounded-xl border border-brand-200 bg-white shadow-sm">
          <div className="flex items-start gap-2.5 px-3.5 py-3">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-brand-600 text-[10px] font-bold text-white">
              01
            </span>
            <p className="flex-1 text-xs leading-relaxed font-semibold text-slate-800">
              Explain how React reconciliation and the virtual DOM work together.
            </p>
            <Pin size={13} className="mt-0.5 shrink-0 text-rose-500" fill="currentColor" />
          </div>

          <div className="border-t border-slate-100 px-3.5 py-3">
            <p className="text-[11px] leading-relaxed text-slate-500">
              React keeps a lightweight tree of elements in memory. On re-render it diffs the new
              tree against the previous one, then commits only the minimal set of DOM mutations.
            </p>
            <ul className="mt-2 space-y-1">
              {["Same element type → update props in place", "Different type → unmount and remount"].map(
                (item) => (
                  <li key={item} className="flex items-start gap-1.5 text-[11px] text-slate-500">
                    <Check size={11} className="mt-0.5 shrink-0 text-emerald-500" />
                    {item}
                  </li>
                )
              )}
            </ul>

            <div className="mt-3 overflow-hidden rounded-lg border border-slate-800 bg-slate-900">
              <div className="flex items-center justify-between border-b border-white/10 px-2.5 py-1.5">
                <span className="font-mono text-[9px] tracking-wider text-slate-400 uppercase">
                  jsx
                </span>
                <span className="font-mono text-[9px] text-slate-500">copy</span>
              </div>
              <pre className="overflow-hidden px-3 py-2 font-mono text-[10px] leading-relaxed">
                <code>
                  <span className="text-fuchsia-400">const</span>{" "}
                  <span className="text-sky-300">ui</span>{" "}
                  <span className="text-slate-400">=</span>{" "}
                  <span className="text-emerald-300">{"<Profile user={user} />"}</span>
                  {"\n"}
                  <span className="text-slate-500">// reconcile → patch only changed nodes</span>
                </code>
              </pre>
            </div>
          </div>
        </div>

        {/* Collapsed questions */}
        {[
          "Design a rate limiter for a public API.",
          "How would you debug a memory leak in a SPA?",
        ].map((question, index) => (
          <div
            key={question}
            className="mt-2 flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5"
          >
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-slate-100 text-[10px] font-bold text-slate-500">
              {String(index + 2).padStart(2, "0")}
            </span>
            <p className="flex-1 truncate text-[11px] font-medium text-slate-600">{question}</p>
            <ChevronRight size={13} className="text-slate-300" />
          </div>
        ))}

        <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
          <span className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500">
            <RefreshCw size={11} /> Load more questions
          </span>
          <span className="rounded-full bg-white px-2 py-0.5 text-[9px] font-semibold text-slate-400 shadow-sm">
            AI · no duplicates
          </span>
        </div>
      </div>
    </div>
  </div>
);

const LandingPage = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const [authMode, setAuthMode] = useState(null);

  const handleAuthSuccess = () => {
    setAuthMode(null);
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-white">
      {/* ============================ NAV ============================ */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink-950/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo light />

          <nav className="hidden items-center gap-8 md:flex">
            {[
              { label: "Features", href: "#features" },
              { label: "How it works", href: "#how-it-works" },
              { label: "Preview", href: "#preview" },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-slate-300 transition hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => navigate("/dashboard")}
                  className="hidden items-center gap-2 rounded-xl border border-white/15 bg-white/5 py-1.5 pr-3 pl-1.5 text-sm font-medium text-white transition hover:bg-white/10 sm:flex"
                >
                  {user.profileImageUrl ? (
                    <img
                      src={resolveImageUrl(user.profileImageUrl)}
                      alt={user.name}
                      className="h-7 w-7 rounded-lg object-cover"
                    />
                  ) : (
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-500 text-[11px] font-bold">
                      {getInitials(user.name)}
                    </span>
                  )}
                  {user.name.split(" ")[0]}
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/dashboard")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-sm font-semibold text-ink-950 transition hover:bg-slate-100"
                >
                  <LayoutDashboard size={15} /> Dashboard
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setAuthMode("login")}
                  className="rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode("signup")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-ink-950 transition hover:bg-brand-50"
                >
                  Get started <ArrowRight size={15} />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ============================ HERO ============================ */}
      <section className="relative isolate overflow-hidden bg-ink-950 pt-14 pb-20 sm:pt-20 sm:pb-24">
        <div
          className="absolute inset-0 -z-20"
          style={{
            background:
              "radial-gradient(70% 60% at 50% -10%, rgba(79,70,229,.45), transparent 65%), radial-gradient(45% 45% at 90% 20%, rgba(168,85,247,.22), transparent 70%), radial-gradient(40% 40% at 5% 60%, rgba(56,189,248,.14), transparent 70%)",
          }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 -z-10 opacity-[0.055]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.9) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.9) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage: "radial-gradient(ellipse 80% 60% at 50% 30%, black, transparent)",
            WebkitMaskImage: "radial-gradient(ellipse 80% 60% at 50% 30%, black, transparent)",
          }}
          aria-hidden="true"
        />

        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:px-8">
          <div className="animate-fade-in-up min-w-0 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-400/30 bg-brand-500/10 px-3.5 py-1.5 text-xs font-medium text-brand-200 backdrop-blur">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand-300" />
              </span>
              Powered by Gemini 2.5 Flash
            </div>

            <h1 className="mt-6 font-display text-4xl leading-[1.08] font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.65rem]">
              Walk into your next interview{" "}
              <span className="bg-gradient-to-r from-brand-300 via-violet-300 to-sky-300 bg-clip-text text-transparent">
                ready for anything.
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg lg:mx-0">
              PrepPilot turns any role into a personalized prep workspace — tailored questions,
              deep AI concept explanations, and notes that make answers stick.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
              <button
                type="button"
                onClick={() => (user ? navigate("/dashboard") : setAuthMode("signup"))}
                className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-ink-950 shadow-xl transition hover:bg-brand-50 sm:w-auto"
              >
                {user ? "Go to dashboard" : "Start preparing free"}
                <ArrowRight size={16} className="transition group-hover:translate-x-0.5" />
              </button>
              <a
                href="#how-it-works"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/10 sm:w-auto"
              >
                See how it works
                <ChevronRight size={16} />
              </a>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-slate-400 lg:justify-start">
              {["No credit card", "Personal notes stay private", "Built for real interviews"].map(
                (item) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <CheckCircle2 size={13} className="text-emerald-400" /> {item}
                  </span>
                )
              )}
            </div>

            <div className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-white/10 pt-6 lg:mx-0">
              {STATS.map((stat) => (
                <div key={stat.label} className="text-center lg:text-left">
                  <p className="font-display text-2xl font-extrabold text-white">{stat.value}</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div id="preview" className="animate-fade-in-up min-w-0 [animation-delay:150ms]">
            <HeroPreview />
          </div>
        </div>
      </section>

      {/* ============================ FEATURES ============================ */}
      <section id="features" className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
              <Zap size={12} /> Everything in one workspace
            </span>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Stop juggling tabs. Start preparing with intent.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-500">
              Researching questions, writing answers, and finding explanations are three different
              workflows. PrepPilot folds them into one focused session.
            </p>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="group relative rounded-2xl border border-slate-200 bg-white p-6 shadow-soft transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift"
                >
                  <div
                    className={`mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${feature.accent} text-white shadow-sm transition group-hover:scale-105`}
                  >
                    <Icon size={20} />
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================ HOW IT WORKS ============================ */}
      <section id="how-it-works" className="border-y border-slate-100 bg-slate-50/70 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-600 shadow-sm ring-1 ring-slate-200">
                <Compass size={12} /> Three steps
              </span>
              <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                From job description to confident answers in minutes.
              </h2>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-500">
                No blank page, no generic question dumps. Each session is generated for the exact
                role you're targeting and grows as you practice.
              </p>

              <div className="mt-8 rounded-2xl border border-brand-100 bg-white p-5 shadow-soft">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <BrainCircuit size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Built on structured AI output</p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-500">
                      Questions and answers come back as strict JSON, so the workspace never breaks
                      on stray formatting — and code blocks render exactly as intended.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative">
              <div
                className="absolute top-6 bottom-6 left-[1.15rem] hidden w-px bg-gradient-to-b from-brand-300 via-violet-300 to-transparent sm:block"
                aria-hidden="true"
              />
              <div className="space-y-5">
                {STEPS.map((step) => (
                  <div
                    key={step.number}
                    className="relative flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-soft transition hover:border-brand-200 hover:shadow-lift sm:gap-5 sm:p-6"
                  >
                    <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-violet-500 font-display text-xs font-extrabold text-white shadow-md">
                      {step.number}
                    </div>
                    <div>
                      <h3 className="font-display text-base font-bold text-slate-900">{step.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{step.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================ VALUE STRIP ============================ */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: MessagesSquare, title: "Interview-ready answers", text: "150–300 words, structured and specific." },
              { icon: BookOpen, title: "Concept deep dives", text: "The why behind the answer, not just the what." },
              { icon: StickyNote, title: "Your own notes", text: "Turn model answers into answers you'd actually give." },
              { icon: Pin, title: "Weak-spot tracking", text: "Pin and revisit until every topic feels solid." },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <Icon size={18} className="text-brand-600" />
                  <p className="mt-3 text-sm font-semibold text-slate-900">{item.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">{item.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================ CTA ============================ */}
      <section className="pb-20 sm:pb-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-violet-700 px-6 py-14 text-center shadow-glow sm:px-12 sm:py-16">
            <div
              className="absolute inset-0 -z-10 opacity-20"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 20% 20%, white 1px, transparent 1px), radial-gradient(circle at 80% 60%, white 1px, transparent 1px)",
                backgroundSize: "32px 32px",
              }}
              aria-hidden="true"
            />
            <div className="mx-auto max-w-2xl">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-white backdrop-blur">
                <Wand2 size={22} />
              </div>
              <h2 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Your next interview starts with a better prep session.
              </h2>
              <p className="mt-3 text-base text-brand-100">
                Create your first role-based session in under a minute. It's free to get started.
              </p>
              <button
                type="button"
                onClick={() => (user ? navigate("/dashboard") : setAuthMode("signup"))}
                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-brand-700 shadow-xl transition hover:bg-brand-50"
              >
                {user ? "Open my dashboard" : "Create my first session"}
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ============================ FOOTER ============================ */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 py-10 sm:px-6 md:flex-row lg:px-8">
          <div className="flex flex-col items-center gap-3 md:items-start">
            <Logo />
            <p className="max-w-xs text-center text-xs leading-relaxed text-slate-400 md:text-left">
              AI-powered interview preparation. Built with React, Express, MongoDB, and Gemini.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
            <a href="#features" className="transition hover:text-slate-900">
              Features
            </a>
            <a href="#how-it-works" className="transition hover:text-slate-900">
              How it works
            </a>
            <button type="button" onClick={() => setAuthMode("login")} className="transition hover:text-slate-900">
              Sign in
            </button>
            <button type="button" onClick={() => setAuthMode("signup")} className="transition hover:text-slate-900">
              Get started
            </button>
          </div>
        </div>
        <div className="border-t border-slate-100 py-4 text-center text-[11px] text-slate-400">
          © {new Date().getFullYear()} PrepPilot. Practice smart, interview confidently.
        </div>
      </footer>

      {/* ============================ AUTH MODAL ============================ */}
      <Modal
        isOpen={Boolean(authMode)}
        onClose={() => setAuthMode(null)}
        title={authMode === "signup" ? "Create your free account" : "Welcome back"}
        subtitle={
          authMode === "signup"
            ? "Start building your personalized interview workspace."
            : "Sign in to pick up where you left off."
        }
      >
        {authMode === "signup" ? (
          <SignUp onSwitch={() => setAuthMode("login")} onSuccess={handleAuthSuccess} />
        ) : (
          <Login onSwitch={() => setAuthMode("signup")} onSuccess={handleAuthSuccess} />
        )}
      </Modal>
    </div>
  );
};

export default LandingPage;
