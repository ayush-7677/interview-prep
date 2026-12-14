import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import axiosInstance from "../utils/axiosInstance";
import { API_PATHS } from "../utils/apiPaths";

const UserContext = createContext(null);

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(readStoredUser);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem("token")));

  // Refresh the profile on load so name/avatar changes stay in sync.
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    const refreshProfile = async () => {
      try {
        const { data } = await axiosInstance.get(API_PATHS.AUTH.PROFILE);
        if (!cancelled && data?.user) {
          setUser(data.user);
          localStorage.setItem("user", JSON.stringify(data.user));
        }
      } catch {
        // 401s are handled by the axios interceptor; network errors keep cached data.
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    refreshProfile();

    return () => {
      cancelled = true;
    };
  }, []);

  const updateUser = useCallback((userData) => {
    setUser((prev) => {
      const merged = { ...(prev || {}), ...userData };
      localStorage.setItem("user", JSON.stringify(merged));
      return merged;
    });
  }, []);

  const setSession = useCallback((userData, token) => {
    if (token) localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  }, []);

  const clearUser = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, updateUser, setSession, clearUser }),
    [user, loading, updateUser, setSession, clearUser]
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
};

export default UserContext;
