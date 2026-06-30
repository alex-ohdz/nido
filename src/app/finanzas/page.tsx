import { Icon, BackButton } from "@/components/ui";
import { iconsMap } from "@/lib";
import { getDashboardData, CardGrid, RefreshButton } from "@/features/dashboard";

export default async function FinanzasPage() {
  const data = await getDashboardData();

  return (
    <main className="p-6 space-y-6">
      <BackButton />

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Icon name={iconsMap.finance} size={32} className="text-emerald-600" />
          <h1 className="text-3xl font-bold">Finanzas</h1>
        </div>
        <RefreshButton />
      </div>

      <CardGrid cards={data.cards} />
    </main>
  );
}
