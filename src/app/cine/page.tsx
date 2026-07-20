import { SectionPage } from "@/components/ui";
import { iconsMap } from "@/lib";

export default function CinePage() {
  return (
    <SectionPage icon={iconsMap.cinema} title="Cine" iconColor="text-purple-600">
      <div className="bg-white rounded-xl border p-8 shadow-sm">
        <p className="text-slate-600 text-center">
          Próximamente: Gestión de películas y series
        </p>
      </div>
    </SectionPage>
  );
}
