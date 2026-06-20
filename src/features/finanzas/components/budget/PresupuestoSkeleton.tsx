"use client";

export function PresupuestoSkeleton() {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="space-y-1.5">
          <div className="h-5 w-32 bg-zinc-800 rounded animate-pulse" />
          <div className="h-3 w-44 bg-zinc-800/60 rounded animate-pulse" />
        </div>
        <div className="flex gap-2">
          <div className="h-8 w-36 bg-zinc-800 rounded-lg animate-pulse" />
          <div className="h-8 w-36 bg-zinc-800 rounded-lg animate-pulse" />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="h-8 w-8 bg-zinc-800 border border-zinc-700 rounded-lg animate-pulse" />
        <div className="h-4 w-40 bg-zinc-800 rounded animate-pulse" />
        <div className="h-8 w-8 bg-zinc-800 border border-zinc-700 rounded-lg animate-pulse" />
      </div>

      <div className="grid grid-cols-3 gap-px bg-zinc-800/40 rounded-xl overflow-hidden max-w-2xl">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-zinc-900 px-5 py-4">
            <div className="h-2.5 w-16 bg-zinc-800 rounded animate-pulse mb-2" />
            <div className="h-7 w-24 bg-zinc-800 rounded animate-pulse" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="bg-zinc-900 border border-zinc-800/60 rounded-xl h-44 animate-pulse" />
        ))}
      </div>
    </div>
  );
}
