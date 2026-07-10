"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts";
import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";

type Step = "credentials" | "mfa";

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const [step,          setStep]          = useState<Step>("credentials");
  const [email,         setEmail]         = useState("");
  const [password,      setPassword]      = useState("");
  const [code,          setCode]          = useState("");
  const [trustDevice,   setTrustDevice]   = useState(false);
  const [showPassword,  setShowPassword]  = useState(false);
  const [error,         setError]         = useState("");
  const [loading,       setLoading]       = useState(false);

  const { login, verifyMfa } = useAuth();
  const router      = useRouter();
  const searchParams = useSearchParams();
  const returnUrl   = searchParams.get("returnUrl") ?? "/finanzas/dashboard";
  // Sanitize: only allow relative paths to prevent open-redirect attacks
  const safeReturn  = returnUrl.startsWith("/") ? returnUrl : "/finanzas/dashboard";

  const handleCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Completa todos los campos"); return; }
    setLoading(true);

    const result = await login(email, password);
    setLoading(false);

    if (result === "ok")    { router.push(safeReturn); return; }
    if (result === "mfa")   { setStep("mfa"); return; }
    setError("Credenciales inválidas. Verifica tu email y contraseña.");
  };

  const handleMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (code.length !== 6) { setError("El código tiene 6 dígitos"); return; }
    setLoading(true);

    const ok = await verifyMfa(code, trustDevice);
    setLoading(false);

    if (ok) { router.push(safeReturn); return; }
    setError("Código incorrecto o expirado. Inténtalo de nuevo.");
    setCode("");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 p-4">
      <div className="w-full max-w-sm">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-lime-400 rounded-2xl mb-4">
            <Icon name={iconsMap.home} size={28} className="text-zinc-950" />
          </div>
          <h1 className="text-2xl font-bold text-zinc-100 tracking-tight">nido</h1>
          <p className="text-xs text-zinc-500 mt-1">Gestión financiera del hogar</p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800/60 rounded-2xl p-6">

          {step === "credentials" && (
            <>
              <h2 className="text-sm font-semibold text-zinc-300 mb-5">Iniciar sesión</h2>
              <form onSubmit={handleCredentials} className="space-y-4">

                <div>
                  <label className="block text-[11px] font-medium text-zinc-500 uppercase tracking-widest mb-1.5">
                    Email
                  </label>
                  <div className="relative">
                    <Icon name={iconsMap.user} size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" />
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="tu@email.com"
                      autoComplete="email"
                      className="w-full pl-9 pr-4 py-2.5 bg-zinc-800 border border-zinc-700/60 rounded-lg text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-lime-400/60 focus:border-lime-400/40 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-zinc-500 uppercase tracking-widest mb-1.5">
                    Contraseña
                  </label>
                  <div className="relative">
                    <Icon name="lucide:lock" size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      className="w-full pl-9 pr-10 py-2.5 bg-zinc-800 border border-zinc-700/60 rounded-lg text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-lime-400/60 focus:border-lime-400/40 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(p => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-zinc-400"
                    >
                      <Icon name={showPassword ? "lucide:eye-off" : "lucide:eye"} size={15} />
                    </button>
                  </div>
                </div>

                {error && <ErrorBanner message={error} />}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 bg-lime-400 hover:bg-lime-300 disabled:opacity-50 text-zinc-950 text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 mt-1"
                >
                  {loading ? <Spinner /> : <>Entrar <Icon name="lucide:arrow-right" size={15} /></>}
                </button>
              </form>
            </>
          )}

          {step === "mfa" && (
            <>
              <div className="flex items-center gap-2 mb-5">
                <button onClick={() => setStep("credentials")} className="text-zinc-600 hover:text-zinc-400">
                  <Icon name="lucide:arrow-left" size={16} />
                </button>
                <h2 className="text-sm font-semibold text-zinc-300">Verificación en dos pasos</h2>
              </div>

              <div className="flex items-center gap-3 p-3 bg-zinc-800/60 rounded-lg mb-5">
                <div className="p-2 bg-lime-400/10 rounded-lg shrink-0">
                  <Icon name="lucide:smartphone" size={18} className="text-lime-400" />
                </div>
                <div>
                  <p className="text-xs font-medium text-zinc-300">Abre tu app de autenticación</p>
                  <p className="text-[11px] text-zinc-600 mt-0.5">Introduce el código de 6 dígitos</p>
                </div>
              </div>

              <form onSubmit={handleMfa} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-medium text-zinc-500 uppercase tracking-widest mb-1.5">
                    Código TOTP
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="\d{6}"
                    maxLength={6}
                    value={code}
                    onChange={e => setCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="000000"
                    autoComplete="one-time-code"
                    autoFocus
                    className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700/60 rounded-lg text-xl font-mono text-center tracking-[0.4em] text-zinc-100 placeholder:text-zinc-700 focus:outline-none focus:ring-1 focus:ring-lime-400/60 focus:border-lime-400/40 transition-all"
                  />
                </div>

                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={trustDevice}
                    onChange={e => setTrustDevice(e.target.checked)}
                    className="w-4 h-4 rounded border-zinc-600 bg-zinc-800 accent-lime-400"
                  />
                  <span className="text-xs text-zinc-400">
                    Confiar en este dispositivo durante 30 días
                  </span>
                </label>

                {error && <ErrorBanner message={error} />}

                <button
                  type="submit"
                  disabled={loading || code.length !== 6}
                  className="w-full py-2.5 bg-lime-400 hover:bg-lime-300 disabled:opacity-40 text-zinc-950 text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  {loading ? <Spinner /> : <>Verificar <Icon name="lucide:shield-check" size={15} /></>}
                </button>
              </form>
            </>
          )}
        </div>

        <p className="text-center text-[11px] text-zinc-700 mt-6">
          © {new Date().getFullYear()} Nido · Todos los derechos reservados
        </p>
      </div>
    </div>
  );
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-2 p-2.5 bg-red-400/10 border border-red-400/20 rounded-lg">
      <Icon name="lucide:alert-circle" size={14} className="text-red-400 shrink-0" />
      <p className="text-xs text-red-400">{message}</p>
    </div>
  );
}

function Spinner() {
  return <div className="w-4 h-4 border-2 border-zinc-950/30 border-t-zinc-950 rounded-full animate-spin" />;
}
