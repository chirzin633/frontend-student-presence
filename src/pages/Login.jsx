import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Loader2, School } from "lucide-react";
import z from "zod";
import { useAuth } from "../context/AuthContext";
import { api, errorMessage } from "../lib/api";
import { showToast } from "../lib/alert";

const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email wajib diisi.")
    .email("Format email tidak valid."),
  password: z.string().min(1, "Password wajib diisi."),
});

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [serverError, setServerError] = useState("");
  const [cooldown, setCooldown] = useState(0);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const loginMutation = useMutation({
    mutationFn: async (values) => {
      const { data } = await api.post("/login", values);
      return data;
    },
    onSuccess: (data) => {
      login(data.token, data.user);
      showToast("success", "Login berhasil");

      const rawFrom = location.state?.from?.pathname;
      const isSafeInternalPath =
        typeof rawFrom === "string" &&
        rawFrom.startsWith("/") &&
        !rawFrom.startsWith("//");

      navigate(isSafeInternalPath ? rawFrom : "/dashboard", { replace: true });
    },
    onError: (error) => {
      const status = error?.response?.status;

      if (status === 429) {
        const retryAfter = Number(error?.response?.headers?.["retry-after"]);
        const seconds =
          Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : 60;
        setCooldown(seconds);
        setServerError(
          `Terlalu banyak percobaan login. Coba lagi dalam ${seconds} detik.`,
        );
      } else {
        setServerError(errorMessage(error));
      }
    },
  });

  useEffect(() => {
    if (cooldown <= 0) return;

    const timer = setInterval(() => {
      setCooldown((previous) => previous - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [cooldown]);

  function handleLoginSubmit(values) {
    if (cooldown > 0) return;
    setServerError("");
    loginMutation.mutate(values);
  }

  return (
    <div className="min-h-screen bg-login-bg flex items-center justify-center relative overflow-hidden p-4">
      <div className="relative w-full max-w-100">
        {/* Dekorasi lingkaran */}
        <div className="w-72 h-72 rounded-full bg-gradient-teal absolute -top-28 -right-24 z-0 animate-float-a opacity-90" />
        <div className="w-72 h-72 rounded-full bg-gradient-purple absolute -bottom-28 -left-24 z-0 animate-float-b opacity-90" />
        <div className="w-5 h-5 rounded-full bg-brand-blue absolute top-16 -right-32 z-0 hidden sm:block animate-float-dot-right" />
        <div className="w-5 h-5 rounded-full bg-brand-teal absolute bottom-16 -left-36 z-0 hidden sm:block animate-float-dot-left" />

        {/* Kartu login */}
        <div className="relative z-10 bg-white rounded-md shadow-xl p-8 sm:p-10">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-9 h-9 rounded-lg bg-gradient-teal flex items-center justify-center text-white shadow-sm">
              <School className="w-5 h-5" />
            </div>
            <span className="text-xl text-gray-600 font-normal">
              Presensi Siswa
            </span>
          </div>

          <h2 className="text-xl font-medium text-center text-gray-800 mb-6">
            Login
          </h2>

          {serverError && (
            <div className="mb-4 text-sm text-brand-danger bg-brand-danger/10 border border-brand-danger/30 rounded px-3 py-2">
              {serverError}
            </div>
          )}

          <form
            onSubmit={handleSubmit(handleLoginSubmit)}
            className="space-y-4"
            noValidate
          >
            <div>
              <input
                type="email"
                placeholder="Email Address"
                autoComplete="email"
                {...register("email")}
                className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded focus:outline-none focus:border-brand-blue transition text-gray-700 placeholder-gray-400"
              />
              {errors.email && (
                <p className="text-xs text-brand-danger mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <input
                type="password"
                placeholder="Password"
                autoComplete="current-password"
                {...register("password")}
                className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded focus:outline-none focus:border-brand-blue transition text-gray-700 placeholder-gray-400"
              />
              {errors.password && (
                <p className="text-xs text-brand-danger mt-1">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div className="pt-3 text-center">
              <button
                type="submit"
                disabled={loginMutation.isPending || cooldown > 0}
                className="px-8 py-2.5 bg-brand-blue hover:bg-[#0393d6] disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-medium rounded shadow-md transition inline-flex items-center gap-2"
              >
                {loginMutation.isPending && (
                  <Loader2 className="w-4 h-4 animate-spin" />
                )}
                {cooldown > 0 ? `Tunggu ${cooldown}` : "Login"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
