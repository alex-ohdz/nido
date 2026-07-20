import Link from "next/link";
import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";

const modules = [
  {
    title: "Finanzas",
    description: "Cuentas, presupuesto y objetivos de ahorro",
    icon: iconsMap.finance,
    href: "/finanzas/dashboard",
    accent: "bg-lime-400",
    accentText: "text-lime-400",
    accentBorder: "hover:border-lime-400/30",
    accentGlow: "hover:shadow-lime-400/10",
    tag: "Activo",
  },
  {
    title: "Cine",
    description: "Colección de películas y series del hogar",
    icon: iconsMap.cinema,
    href: "/cine",
    accent: "bg-violet-500",
    accentText: "text-violet-400",
    accentBorder: "hover:border-violet-400/30",
    accentGlow: "hover:shadow-violet-400/10",
    tag: "Beta",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">
      {/* Header */}
      <header className="flex items-center gap-3 px-8 py-6 border-b border-zinc-900">
        <div className="w-8 h-8 bg-lime-400 rounded-xl flex items-center justify-center">
          <Icon name={iconsMap.home} size={16} className="text-zinc-950" />
        </div>
        <span className="text-sm font-bold tracking-tight text-zinc-100">nido</span>
      </header>

      {/* Main */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-16">
        <div className="w-full max-w-2xl">
          <div className="mb-12">
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-zinc-600 mb-2">
              Panel principal
            </p>
            <h1 className="text-3xl font-black text-zinc-100 tracking-tight">
              ¿A dónde vamos hoy?
            </h1>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {modules.map((mod) => (
              <Link key={mod.href} href={mod.href} className="group">
                <div
                  className={`relative bg-zinc-900 border border-zinc-800 rounded-2xl p-6 transition-all duration-200 ${mod.accentBorder} hover:shadow-xl ${mod.accentGlow} hover:-translate-y-0.5`}
                >
                  {/* Tag */}
                  <div className="flex items-start justify-between mb-8">
                    <div className={`w-11 h-11 ${mod.accent} rounded-xl flex items-center justify-center shrink-0`}>
                      <Icon name={mod.icon} size={20} className="text-zinc-950" />
                    </div>
                    <span className={`text-[10px] font-semibold tracking-widest uppercase px-2 py-1 rounded-md bg-zinc-800 ${mod.accentText}`}>
                      {mod.tag}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h2 className="text-lg font-bold text-zinc-100 group-hover:text-white transition-colors">
                      {mod.title}
                    </h2>
                    <p className="text-xs text-zinc-500 leading-relaxed">{mod.description}</p>
                  </div>

                  <div className={`flex items-center gap-1 mt-5 text-xs font-medium ${mod.accentText} opacity-0 group-hover:opacity-100 transition-opacity`}>
                    Abrir módulo
                    <Icon name="lucide:arrow-right" size={12} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>

      <footer className="px-8 py-5 border-t border-zinc-900">
        <p className="text-xs text-zinc-700 text-center">
          © {new Date().getFullYear()} Nido
        </p>
      </footer>
    </div>
  );
}
