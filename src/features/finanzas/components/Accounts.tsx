import { Icon } from "@/components";
import { iconsMap } from "@/lib";
import { Button } from "@/components/ui/button";

export function Account() {
  return (
    <div className="rounded-xl border bg-gray-700 p-4 shadow-sm flex flex-col gap-3 w-xs items-center select-none">
      <div className="flex gap-1">
        <Icon name={iconsMap.user} size={20} className="text-slate-200" />
        <p className="text-slate-200 font-bold">Cuentas</p>
      </div>
      <div className="flex flex-col gap-2 w-48">
        <Button className="hover:bg-lime-800">
          <Icon name={iconsMap.add} size={20} className="text-slate-200" />
          Agregar Cuenta
        </Button>
		    <Button className="hover:bg-red-900">
          <Icon name={iconsMap.remove} size={20} className="text-slate-200" />
          Eliminar Cuenta
        </Button>
      </div>
    </div>
  );
}
