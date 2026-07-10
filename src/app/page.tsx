import { Icon, NavigationCard } from "@/components/ui";
import { iconsMap } from "@/lib";

export default function Home() {
  return (
    <main className="p-6 space-y-8 min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold flex items-center justify-center gap-3 text-slate-900 dark:text-white">
          <Icon name={iconsMap.home} size={40} className="text-emerald-600 dark:text-emerald-500" />
          Nido
        </h1>
        <p className="text-slate-600 dark:text-slate-300">Selecciona una sección para comenzar</p>
      </div>

      <div className="max-w-4xl mx-auto grid gap-4 md:grid-cols-2">
        <NavigationCard
          title="Cine"
          description="Gestiona tu colección de películas y series"
          icon={iconsMap.cinema}
          href="/cine"
          color="text-purple-600"
        />
        <NavigationCard
          title="Finanzas"
          description="Administra tus finanzas personales"
          icon={iconsMap.finance}
          href="/finanzas"
          color="text-emerald-600"
        />
        <NavigationCard
          title="Distribuidor"
          description="Distribuye tu ingreso entre categorías y familiares"
          icon={iconsMap.distribuidor}
          href="/distribuidor"
          color="text-blue-600"
        />
      </div>
    </main>
  );
}
