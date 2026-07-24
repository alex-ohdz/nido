"use client";

export function DashboardSkeleton() {
  return (
    <div className="flex flex-col h-[calc(100vh-7rem)]">
      <div className="flex items-start gap-3 shrink-0 flex-wrap w-full">
        <div className="grid grid-cols-3 gap-px bg-zinc-800/40 rounded-xl overflow-hidden flex-1 min-w-0">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-zinc-900 h-14 animate-pulse" />
          ))}
        </div>
        <div className="h-14 w-36 bg-zinc-900 rounded-xl animate-pulse shrink-0" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-3 flex-1 min-h-0 mt-3 w-full">
        <div className="bg-zinc-900 rounded-xl animate-pulse min-h-80 lg:col-span-2" />
        <div className="bg-zinc-900 rounded-xl animate-pulse min-h-80 lg:col-span-1" />
        <div className="bg-zinc-900 rounded-xl animate-pulse min-h-80 lg:col-span-1" />
        <div className="bg-zinc-900 rounded-xl animate-pulse min-h-80 lg:col-span-1" />
      </div>
    </div>
  );
}
