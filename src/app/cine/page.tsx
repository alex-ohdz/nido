import { Icon, BackButton } from "@/components/ui";
import { iconsMap } from "@/lib";

export default function CinePage() {
  return (
    <main className="p-6 space-y-6 min-h-screen bg-slate-50 dark:bg-slate-900">
      <BackButton />
      
      <div className="flex items-center gap-3">
        <Icon name={iconsMap.cinema} size={32} className="text-purple-600 dark:text-purple-500" />
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Cine</h1>
      </div>

      <div className="bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-8 shadow-sm">
        <p className="text-slate-600 dark:text-slate-300 text-center">
          Próximamente: Gestión de películas y series
        </p>
      </div>
    </main>
  );
}
