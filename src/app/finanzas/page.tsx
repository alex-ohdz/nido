import { Icon, BackButton } from "@/components/ui";
import { iconsMap } from "@/lib";

export default function FinanzasPage() {
  return (
    <main className="p-6 space-y-6">
      <BackButton />
      
      <div className="flex items-center gap-3">
        <Icon name={iconsMap.finance} size={32} className="text-emerald-600" />
        <h1 className="text-3xl font-bold">Finanzas</h1>
      </div>

      <div className="bg-white rounded-xl border p-8 shadow-sm">
        <p className="text-slate-600 text-center">
          Próximamente: Gestión de finanzas personales
        </p>
      </div>
    </main>
  );
}
