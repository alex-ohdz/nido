"use client";

export function DashboardSkeleton() {
  return (
    <div className="flex flex-col h-[calc(100vh-7rem)]">
      <div className="grid grid-cols-3 gap-px bg-zinc-800/40 rounded-xl overflow-hidden shrink-0 w-full">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-zinc-900 h-14 animate-pulse" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 flex-1 min-h-0 mt-3">
        <div className="bg-zinc-900 rounded-xl animate-pulse min-h-80" />
        <div className="bg-zinc-900 rounded-xl animate-pulse min-h-80" />
        <div className="bg-zinc-900 rounded-xl animate-pulse min-h-80" />
      </div>
    </div>
  );
}
