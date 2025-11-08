import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";
import { Card } from "@/features/dashboard";

export default function Home() {
  return (
    <main className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold flex items-center gap-2">
        <Icon name={iconsMap.home} className="text-emerald-600" />
        Panel principal
      </h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card title="Ingresos" value="€ 2.500" icon={iconsMap.income} />
        <Card title="Gastos" value="€ 1.300" icon={iconsMap.expense} />
        <Card title="Ahorro" value="€ 1.200" icon={iconsMap.savings} />
        <Card title="Objetivos" value="3 activos" icon={iconsMap.goal} />
      </div>
    </main>
  );
}
