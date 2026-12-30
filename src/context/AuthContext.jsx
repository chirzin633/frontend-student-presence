import { createContext, useContext, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { clearToken, getToken, setToken } from "../lib/auth";
import { api } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(getToken() ? "booting" : "ready");
  const [bootError, setBootError] = useState(null);
  const [bootAttempt, setBootAttempt] = useState(0);

  useEffect(() => {
    let isCancelled = false;

    async function loadProfile() {
      if (!getToken()) {
        setStatus("ready");
        return;
      }

      setBootError(null);
      setStatus("booting");

      try {
        const { data } = await api.get("/profile");
        if (isCancelled) return;
        setUser(data.data);
        setStatus("ready");
      } catch (error) {
        if (isCancelled) return;
        if (error?.response?.status === 401) {
          clearToken();
          setUser(null);
          setStatus("ready");
        } else {
          setBootError(error);
          setStatus("error");
        }
      }
    }

    loadProfile();

    return () => {
      isCancelled = true;
    };
  }, [bootAttempt]);

  function login(token, userData) {
    setToken(token);
    setUser(userData);
    setStatus("ready");
    setBootError(null);
  }

  async function logout() {
    try {
      await api.post("/logout");
    } catch {
      // Abaikan error jika token sudah tidak valid atau sesi diganti login lain
    } finally {
      clearToken();
      setUser(null);
      setBootError(null);
      queryClient.clear();
    }
  }

  function retryBoot() {
    setBootAttempt((previous) => previous + 1);
  }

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

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth harus dipakai di dalam AuthProvider");
  }
  return context;
}
