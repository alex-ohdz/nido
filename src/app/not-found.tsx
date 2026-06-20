"use client";

import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-4">
      <div className="w-full max-w-sm text-center space-y-6">

        <div>
          <span className="text-2xl font-bold text-lime-400 tracking-tight">nido</span>
        </div>

        <div className="bg-zinc-900 border border-zinc-800/60 rounded-2xl p-10 space-y-5">
          <div className="space-y-1">
            <p className="text-6xl font-black text-zinc-800 tabular-nums leading-none">404</p>
            <p className="text-sm font-semibold text-zinc-200 mt-3">Página no encontrada</p>
            <p className="text-xs text-zinc-500 leading-relaxed mt-1">
              La ruta que buscas no existe o fue movida.
            </p>
          </div>

          <div className="flex flex-col gap-2 pt-2">
            <Link
              href="/finanzas/dashboard"
              className="w-full px-4 py-2.5 bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-semibold rounded-xl transition-colors text-center block"
            >
              Ir al dashboard
            </Link>
            <Link
              href="/login"
              className="w-full px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700/60 text-zinc-300 text-xs font-medium rounded-xl transition-colors text-center block"
            >
              Iniciar sesión
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
