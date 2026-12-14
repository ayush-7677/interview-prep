import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import toast from "react-hot-toast";
import Logo from "./Logo";
import { useUser } from "../context/UserContext";
import { getInitials, resolveImageUrl } from "../utils/helper";

const Navbar = () => {
  const navigate = useNavigate();
  const { user, clearUser } = useUser();

  const handleLogout = () => {
    clearUser();
    toast.success("Signed out. See you next time!");
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo to={user ? "/dashboard" : "/"} />

        <div className="flex items-center gap-2 sm:gap-3">
          {user && (
            <div className="flex items-center gap-2.5 rounded-xl py-1 pr-2 pl-1">
              {user.profileImageUrl ? (
                <img
                  src={resolveImageUrl(user.profileImageUrl)}
                  alt={user.name}
                  className="h-9 w-9 rounded-xl object-cover ring-1 ring-slate-200"
                />
              ) : (
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 text-xs font-bold text-white shadow-sm">
                  {getInitials(user.name)}
                </span>
              )}
              <div className="hidden leading-tight sm:block">
                <p className="max-w-[12rem] truncate text-sm font-semibold text-slate-800">
                  {user.name}
                </p>
                <p className="max-w-[12rem] truncate text-[11px] text-slate-400">{user.email}</p>
              </div>
            </div>
          )}

          <div className="hidden h-6 w-px bg-slate-200 sm:block" />

          <button
            type="button"
            onClick={handleLogout}
            className="btn-ghost"
            title="Sign out"
          >
            <LogOut size={16} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
