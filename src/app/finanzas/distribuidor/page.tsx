import { DistribuidorPanel } from '@/features/distribuidor';

export default function FinanzasDistribuidorPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-zinc-100 tracking-tight">Distribuidor</h1>
        <p className="text-xs text-zinc-500 mt-0.5">Distribuye tu ingreso entre categorías y familiares</p>
      </div>
      <DistribuidorPanel />
    </div>
  );
}
