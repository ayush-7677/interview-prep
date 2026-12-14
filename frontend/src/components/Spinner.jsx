import { Loader2 } from "lucide-react";

export const Spinner = ({ size = 16, className = "" }) => (
  <Loader2 size={size} className={`animate-spin ${className}`} />
);

const FullPageLoader = ({ label = "Loading your workspace…" }) => (
  <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50">
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-500 text-white shadow-glow">
      <Loader2 size={24} className="animate-spin" />
    </div>
    <p className="text-sm font-medium text-slate-500">{label}</p>
  </div>
);

export default FullPageLoader;
