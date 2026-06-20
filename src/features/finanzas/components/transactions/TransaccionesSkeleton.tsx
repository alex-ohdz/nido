"use client";

export function TransaccionesSkeleton() {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="space-y-1.5">
          <div className="h-5 w-32 bg-zinc-800 rounded animate-pulse" />
          <div className="h-3 w-44 bg-zinc-800/60 rounded animate-pulse" />
        </div>
        <div className="flex gap-2">
          <div className="h-8 w-28 bg-zinc-800 rounded-lg animate-pulse" />
          <div className="h-8 w-36 bg-zinc-800 rounded-lg animate-pulse" />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-px bg-zinc-800/40 rounded-xl overflow-hidden max-w-2xl">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-zinc-900 px-5 py-4">
            <div className="h-2.5 w-16 bg-zinc-800 rounded animate-pulse mb-2" />
            <div className="h-7 w-24 bg-zinc-800 rounded animate-pulse" />
          </div>
        ))}
      </div>

      <div className="h-10 bg-zinc-900 border border-zinc-800/60 rounded-xl animate-pulse" />

      <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-zinc-800/60">
          <div className="h-3.5 w-40 bg-zinc-800 rounded animate-pulse mb-1.5" />
          <div className="h-2.5 w-28 bg-zinc-800/60 rounded animate-pulse" />
        </div>
        {[...Array(8)].map((_, i) => (
          <div key={i} className="flex gap-4 px-5 py-3.5 border-b border-zinc-800/40 last:border-0">
            <div className="h-3 w-20 bg-zinc-800 rounded animate-pulse" />
            <div className="h-3 flex-1 bg-zinc-800/60 rounded animate-pulse" />
            <div className="h-3 w-16 bg-zinc-800 rounded animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}
