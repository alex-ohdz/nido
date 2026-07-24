"use client";

export function AhorrosSkeleton() {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="space-y-1.5">
          <div className="h-5 w-24 bg-zinc-800 rounded animate-pulse" />
          <div className="h-3 w-52 bg-zinc-800/60 rounded animate-pulse" />
        </div>
        <div className="flex gap-2">
          <div className="h-8 w-36 bg-zinc-800 rounded-lg animate-pulse" />
          <div className="h-8 w-32 bg-zinc-800 rounded-lg animate-pulse" />
        </div>
      </div>

      {/* Stats bar — 4 cols matching the real page */}
      <div className="grid grid-cols-4 gap-px bg-zinc-800/40 rounded-xl overflow-hidden max-w-3xl">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-zinc-900 px-5 py-4">
            <div className="h-2.5 w-16 bg-zinc-800 rounded animate-pulse mb-2" />
            <div className="h-7 w-24 bg-zinc-800 rounded animate-pulse" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-zinc-900 border border-zinc-800/60 rounded-xl h-56 animate-pulse" />
        ))}
      </div>
    </div>
  );
}
