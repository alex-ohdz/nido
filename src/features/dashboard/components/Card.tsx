import { Icon } from "@/components/ui";
import type { DashboardCard } from '../types';

export function Card({ title, value, icon }: DashboardCard) {
  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm flex items-center gap-3">
      <Icon name={icon} className="text-slate-600" />
      <div>
        <div className="text-sm text-slate-500">{title}</div>
        <div className="text-lg font-semibold">{value}</div>
      </div>
    </div>
  );
}
