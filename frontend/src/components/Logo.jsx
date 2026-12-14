import { Link } from "react-router-dom";
import { BrainCircuit } from "lucide-react";

const Logo = ({ to = "/", light = false, compact = false }) => {
  return (
    <Link to={to} className="group inline-flex items-center gap-2.5">
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 via-brand-600 to-violet-500 text-white shadow-glow transition group-hover:scale-105">
        <BrainCircuit size={19} strokeWidth={2.2} />
      </span>
      {!compact && (
        <span
          className={`font-display text-[1.15rem] font-extrabold tracking-tight ${
            light ? "text-white" : "text-slate-900"
          }`}
        >
          Prep<span className={light ? "text-brand-300" : "text-brand-600"}>Pilot</span>
        </span>
      )}
    </Link>
  );
};

export default Logo;
