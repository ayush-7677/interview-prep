import { useState } from "react";
import { Eye, EyeOff, Lock, Mail, TriangleAlert, User } from "lucide-react";
import toast from "react-hot-toast";
import axiosInstance from "../utils/axiosInstance";
import { API_PATHS } from "../utils/apiPaths";
import { useUser } from "../context/UserContext";
import { Spinner } from "./Spinner";
import ProfilePhotoSelector from "./ProfilePhotoSelector";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SignUp = ({ onSwitch, onSuccess }) => {
  const { setSession } = useUser();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [profileImageUrl, setProfileImageUrl] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
    if (error) setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (!EMAIL_REGEX.test(form.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const { data } = await axiosInstance.post(API_PATHS.AUTH.REGISTER, {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        profileImageUrl,
      });

      setSession(data.user, data.token);
      toast.success(`Welcome aboard, ${data.user.name.split(" ")[0]}!`);
      onSuccess?.();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to create your account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <ProfilePhotoSelector imageUrl={profileImageUrl} setImageUrl={setProfileImageUrl} />

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
          <TriangleAlert size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label className="label" htmlFor="signup-name">
          Full name
        </label>
        <div className="relative">
          <User size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400" />
          <input
            id="signup-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Ada Lovelace"
            value={form.name}
            onChange={handleChange}
            className="input-field pl-10"
            disabled={loading}
          />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="signup-email">
          Email address
        </label>
        <div className="relative">
          <Mail size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400" />
          <input
            id="signup-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={handleChange}
            className="input-field pl-10"
            disabled={loading}
          />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="signup-password">
          Password
        </label>
        <div className="relative">
          <Lock size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400" />
          <input
            id="signup-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="At least 6 characters"
            value={form.password}
            onChange={handleChange}
            className="input-field pr-11 pl-10"
            disabled={loading}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </div>

      <button type="submit" className="btn-primary w-full py-3" disabled={loading}>
        {loading ? (
          <>
            <Spinner /> Creating account…
          </>
        ) : (
          "Create free account"
        )}
      </button>

      <p className="pt-1 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <button
          type="button"
          onClick={onSwitch}
          className="font-semibold text-brand-600 transition hover:text-brand-700"
        >
          Sign in
        </button>
      </p>
    </form>
  );
};

export default SignUp;
