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
  const router       = useRouter();
  const searchParams = useSearchParams();
  const returnUrl    = searchParams.get("returnUrl") ?? "/finanzas/dashboard";
  const safeReturn   = returnUrl.startsWith("/") ? returnUrl : "/finanzas/dashboard";

  const handleCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Completa todos los campos"); return; }
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result === "ok")  { router.push(safeReturn); return; }
    if (result === "mfa") { setStep("mfa"); return; }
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
    <div className="min-h-screen flex bg-zinc-950">
      {/* Brand panel — hidden on mobile */}
      <div className="hidden lg:flex lg:w-[42%] xl:w-[45%] bg-lime-400 flex-col justify-between p-12 relative overflow-hidden">
        {/* Decorative grid */}
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(oklch(0 0 0) 1px, transparent 1px), linear-gradient(90deg, oklch(0 0 0) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        {/* Decorative circles */}
        <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-lime-300/40" />
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-lime-500/30" />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-zinc-950/10 rounded-xl flex items-center justify-center">
              <Icon name={iconsMap.home} size={20} className="text-zinc-950" />
            </div>
            <span className="text-zinc-950 font-bold text-xl tracking-tight">nido</span>
          </div>
        </div>

        <div className="relative z-10 space-y-6">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-zinc-950/50 mb-3">
              Gestión del hogar
            </p>
            <h2 className="text-4xl xl:text-5xl font-black text-zinc-950 leading-[1.1] tracking-tight">
              Todo lo del<br />hogar, en<br />un solo lugar.
            </h2>
          </div>
          <div className="flex flex-col gap-2.5">
            {["Finanzas familiares", "Objetivos de ahorro", "Control de presupuesto"].map((feat) => (
              <div key={feat} className="flex items-center gap-2.5">
                <div className="w-1.5 h-1.5 rounded-full bg-zinc-950/40 shrink-0" />
                <span className="text-sm text-zinc-950/70 font-medium">{feat}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10">
          <p className="text-xs text-zinc-950/40">© {new Date().getFullYear()} Nido</p>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 lg:p-12">
        {/* Mobile logo */}
        <div className="flex flex-col items-center mb-10 lg:hidden">
          <div className="w-12 h-12 bg-lime-400 rounded-2xl flex items-center justify-center mb-3">
            <Icon name={iconsMap.home} size={22} className="text-zinc-950" />
          </div>
          <p className="text-lg font-bold text-zinc-100 tracking-tight">nido</p>
          <p className="text-xs text-zinc-600 mt-0.5">Gestión financiera del hogar</p>
        </div>

        <div className="w-full max-w-sm">
          {/* Desktop label */}
          <div className="hidden lg:block mb-8">
            <p className="text-xs font-medium tracking-widest uppercase text-zinc-600 mb-1">Bienvenido</p>
            <h1 className="text-2xl font-bold text-zinc-100 tracking-tight">Accede a tu cuenta</h1>
          </div>

          {step === "credentials" && (
            <form onSubmit={handleCredentials} className="space-y-4">
              <div>
                <label className="block text-[11px] font-medium text-zinc-500 uppercase tracking-widest mb-1.5">
                  Email
                </label>
                <div className="relative">
                  <Icon name={iconsMap.user} size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" />
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="tu@email.com"
                    autoComplete="email"
                    className="w-full pl-9 pr-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-lg text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-lime-400/50 focus:border-lime-400/40 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-zinc-500 uppercase tracking-widest mb-1.5">
                  Contraseña
                </label>
                <div className="relative">
                  <Icon name="lucide:lock" size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className="w-full pl-9 pr-10 py-2.5 bg-zinc-900 border border-zinc-800 rounded-lg text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-lime-400/50 focus:border-lime-400/40 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(p => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-zinc-400 transition-colors"
                  >
                    <Icon name={showPassword ? "lucide:eye-off" : "lucide:eye"} size={14} />
                  </button>
                </div>
              </div>

              {error && <ErrorBanner message={error} />}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-lime-400 hover:bg-lime-300 disabled:opacity-50 text-zinc-950 text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 mt-2"
              >
                {loading ? <Spinner /> : <>Entrar <Icon name="lucide:arrow-right" size={14} /></>}
              </button>
            </form>
          )}

          {step === "mfa" && (
            <>
              <div className="flex items-center gap-2 mb-6">
                <button
                  onClick={() => setStep("credentials")}
                  className="p-1.5 text-zinc-600 hover:text-zinc-400 hover:bg-zinc-800 rounded-lg transition-colors"
                >
                  <Icon name="lucide:arrow-left" size={15} />
                </button>
                <div>
                  <h2 className="text-sm font-semibold text-zinc-100">Verificación en dos pasos</h2>
                  <p className="text-[11px] text-zinc-600 mt-0.5">Introduce el código de tu app</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3.5 bg-zinc-900 border border-zinc-800 rounded-xl mb-5">
                <div className="p-2 bg-lime-400/10 rounded-lg shrink-0">
                  <Icon name="lucide:smartphone" size={16} className="text-lime-400" />
                </div>
                <div>
                  <p className="text-xs font-medium text-zinc-300">Abre tu app de autenticación</p>
                  <p className="text-[11px] text-zinc-600 mt-0.5">Código de 6 dígitos</p>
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
                    className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-lg text-2xl font-mono text-center tracking-[0.5em] text-zinc-100 placeholder:text-zinc-700 focus:outline-none focus:ring-1 focus:ring-lime-400/50 focus:border-lime-400/40 transition-all"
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
                    Confiar en este dispositivo 30 días
                  </span>
                </label>

                {error && <ErrorBanner message={error} />}

                <button
                  type="submit"
                  disabled={loading || code.length !== 6}
                  className="w-full py-2.5 bg-lime-400 hover:bg-lime-300 disabled:opacity-40 text-zinc-950 text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  {loading ? <Spinner /> : <>Verificar <Icon name="lucide:shield-check" size={14} /></>}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-2 p-2.5 bg-red-400/10 border border-red-400/20 rounded-lg">
      <Icon name="lucide:alert-circle" size={13} className="text-red-400 shrink-0" />
      <p className="text-xs text-red-400">{message}</p>
    </div>
  );
}

function Spinner() {
  return <div className="w-4 h-4 border-2 border-zinc-950/30 border-t-zinc-950 rounded-full animate-spin" />;
}
