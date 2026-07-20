export default function FinanzasDistribuidorLoading() {
  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <div className="h-6 w-40 rounded bg-zinc-800/60 animate-pulse" />
        <div className="h-3 w-64 rounded bg-zinc-800/40 animate-pulse" />
      </div>
      <div className="space-y-6">
        <div className="rounded-xl border border-zinc-800/60 bg-zinc-900 h-16 animate-pulse" />
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <div className="rounded-xl border border-zinc-800/60 bg-zinc-900 h-48 animate-pulse" />
            <div className="rounded-xl border border-zinc-800/60 bg-zinc-900 h-40 animate-pulse" />
          </div>
          <div className="rounded-xl border border-zinc-800/60 bg-zinc-900 h-72 animate-pulse" />
        </div>
      </div>
    </div>
  );
}
