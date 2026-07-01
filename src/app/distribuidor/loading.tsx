import { SectionPage } from '@/components/ui';
import { iconsMap } from '@/lib';

export default function DistribuidorLoading() {
  return (
    <SectionPage icon={iconsMap.distribuidor} title="Distribuidor" iconColor="text-blue-600">
      <div className="space-y-6">
        <div className="rounded-xl border bg-white p-4 shadow-sm h-16 animate-pulse bg-slate-100" />
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <div className="rounded-xl border bg-white p-4 shadow-sm h-48 animate-pulse bg-slate-100" />
            <div className="rounded-xl border bg-white p-4 shadow-sm h-40 animate-pulse bg-slate-100" />
          </div>
          <div className="rounded-xl border bg-white p-4 shadow-sm h-72 animate-pulse bg-slate-100" />
        </div>
      </div>
    </SectionPage>
  );
}
