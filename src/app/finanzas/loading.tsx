import { SectionPage } from "@/components/ui";
import { iconsMap } from "@/lib";

export default function FinanzasLoading() {
  return (
    <SectionPage icon={iconsMap.finance} title="Finanzas" iconColor="text-emerald-600">
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-xl border bg-white p-4 shadow-sm flex items-center gap-3 animate-pulse"
          >
            <div className="size-6 rounded bg-slate-200" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-1/2 rounded bg-slate-200" />
              <div className="h-4 w-1/3 rounded bg-slate-200" />
            </div>
          </div>
        ))}
      </div>
    </SectionPage>
  );
}
