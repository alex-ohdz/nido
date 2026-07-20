import Link from 'next/link';
import { Icon } from '@/components/ui';
import { iconsMap } from '@/lib';
import { DistribuidorPanel } from '@/features/distribuidor';

export default function FinanzasDistribuidorPage() {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-zinc-100 tracking-tight">Distribuidor</h1>
          <p className="text-xs text-zinc-500 mt-0.5">Distribuye tu ingreso entre categorías y familiares</p>
        </div>
        <Link
          href="/finanzas/ahorros"
          className="flex items-center gap-2 px-3 py-2 border border-zinc-700 text-zinc-400 text-xs font-medium rounded-lg hover:bg-zinc-800 hover:text-zinc-200 transition-colors"
        >
          <Icon name={iconsMap.savings} size={13} />
          Ver objetivos de ahorro
        </Link>
      </div>
      <DistribuidorPanel />
    </div>
  );
}
