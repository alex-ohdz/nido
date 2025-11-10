import { Icon, BackButton } from "@/components/ui";
import { iconsMap } from "@/lib";
import { Account } from "@/features/finanzas";

export default function FinanzasPage() {
  return (
    <main
      className="flex bg-slate-700 min-h-screen
    "
    >
      <div className="bg-gray-950 w-54">
        <div className="flex items-center gap-3 p-4 border-b border-gray-800 justify-between">
          <h1 className="text-2xl font-bold text-white">Finanzas</h1>
          {/* <BackButton /> */}
          <Icon
            name={iconsMap.chevronLeft}
            size={32}
            className="hover:bg-sky-950 text-white rounded-xl p-1 cursor-pointer"
          />
        </div>
      </div>

      {/* <Account /> */}

      {/* <div className="flex items-center gap-3">
        <Icon name={iconsMap.finance} size={32} className="text-emerald-600" />
    
      </div> */}

      <div className=""></div>
    </main>
  );
}
