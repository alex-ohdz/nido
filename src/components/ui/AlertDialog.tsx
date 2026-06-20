"use client";

import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";

interface AlertDialogProps {
  isOpen:       boolean;
  onClose:      () => void;
  title:        string;
  message:      string;
  buttonText?:  string;
  type?:        "success" | "error" | "warning" | "info";
}

export function AlertDialog({
  isOpen, onClose, title, message,
  buttonText = "Aceptar", type = "info",
}: AlertDialogProps) {
  if (!isOpen) return null;

  const cfg = {
    success: { icon: iconsMap.checkCircle, iconCls: "bg-lime-400/10 text-lime-400"    },
    error:   { icon: iconsMap.alertCircle, iconCls: "bg-red-400/10 text-red-400"      },
    warning: { icon: iconsMap.warning,     iconCls: "bg-amber-400/10 text-amber-400"  },
    info:    { icon: iconsMap.info,        iconCls: "bg-zinc-700/60 text-zinc-400"    },
  }[type];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-zinc-900 border border-zinc-800/60 rounded-xl shadow-2xl w-full max-w-sm mx-4">

        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800/60">
          <div className="flex items-center gap-2.5">
            <div className={`p-1.5 rounded-lg ${cfg.iconCls}`}>
              <Icon name={cfg.icon} size={13} />
            </div>
            <h2 className="text-sm font-semibold text-zinc-100">{title}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-zinc-800 rounded-lg transition-colors"
          >
            <Icon name={iconsMap.close} size={15} className="text-zinc-500" />
          </button>
        </div>

        <div className="px-5 py-4">
          <p className="text-xs text-zinc-400 whitespace-pre-line leading-relaxed">{message}</p>
        </div>

        <div className="px-5 pb-5">
          <button
            onClick={onClose}
            className="w-full px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-sm font-medium rounded-lg transition-colors"
          >
            {buttonText}
          </button>
        </div>
      </div>
    </div>
  );
}
