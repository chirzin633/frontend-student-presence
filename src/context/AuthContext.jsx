import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { clearToken, getToken, setToken } from "../lib/auth";
import { api } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);

  const [status, setStatus] = useState(getToken() ? "booting" : "ready");
  const [bootError, setBootError] = useState(null);

  const fetchProfile = useCallback(async (isCancelled = () => false) => {
    if (!getToken()) {
      setStatus("ready");
      return;
    }

    setBootError(null);
    setStatus("booting");

    try {
      const { data } = await api.get("/profile");
      if (isCancelled()) return;
      setUser(data.data);
      setStatus("ready");
    } catch (error) {
      if (isCancelled()) return;
      if (error?.response?.status === 401) {
        setUser(null);
        setStatus("ready");
      } else {
        setBootError(error);
        setStatus("error");
      }
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchProfile(() => cancelled);
    return () => {
      cancelled = true;
    };
  }, [fetchProfile]);

  const login = useCallback((token, userData) => {
    setToken(token);
    setUser(userData);
    setStatus("ready");
    setBootError(null);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/logout");
    } catch {
      // Abaikan error (mis. token sudah tidak valid / sesi diganti login lain)
    } finally {
      clearToken();
      setUser(null);
      setBootError(null);
      queryClient.clear();
    }
  }, [queryClient]);

  const retryBoot = useCallback(() => {
    fetchProfile();
  }, [fetchProfile]);

  const value = {
    user,
    setUser,
    status,
    bootError,
    retryBoot,
    login,
    logout,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === "admin",
    isTeacher: user?.role === "teacher",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth harus dipakai di dalam AuthProvider");
  }
  return ctx;
}
