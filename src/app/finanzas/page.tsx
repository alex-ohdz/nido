import { SectionPage } from "@/components/ui";
import { iconsMap } from "@/lib";
import { getDashboardData, CardGrid, RefreshButton } from "@/features/dashboard";

export default async function FinanzasPage() {
  const data = await getDashboardData();

  return (
    <SectionPage
      icon={iconsMap.finance}
      title="Finanzas"
      iconColor="text-emerald-600"
      action={<RefreshButton />}
    >
      <CardGrid cards={data.cards} />
    </SectionPage>
  );
}
