const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

/** Turn a stored relative upload path into a fully qualified URL. */
export const resolveImageUrl = (url) => {
  if (!url) return "";
  if (/^https?:\/\//i.test(url) || url.startsWith("data:")) return url;
  return `${API_BASE_URL.replace(/\/$/, "")}${url.startsWith("/") ? url : `/${url}`}`;
};

/** Initials for avatar fallbacks. */
export const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

/** Sort questions so pinned items come first, then oldest-first. */
export const sortQuestions = (questions = []) =>
  [...questions].sort((a, b) => {
    if (Boolean(a.isPinned) !== Boolean(b.isPinned)) return a.isPinned ? -1 : 1;
    const byCreatedAt = new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
    if (byCreatedAt !== 0) return byCreatedAt;
    return String(a._id || "").localeCompare(String(b._id || ""));
  });

export const formatRelativeDate = (date) => {
  if (!date) return "";
  return new Date(date).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};
