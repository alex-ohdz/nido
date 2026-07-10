"use client";

import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";

interface ConfirmDialogProps {
  isOpen:       boolean;
  onClose:      () => void;
  onConfirm:    () => void;
  title:        string;
  message:      string;
  confirmText?: string;
  cancelText?:  string;
  type?:        "danger" | "warning" | "info";
}

export function ConfirmDialog({
  isOpen, onClose, onConfirm, title, message,
  confirmText = "Confirmar", cancelText = "Cancelar", type = "danger",
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  const cfg = {
    danger:  {
      icon:    iconsMap.alertTriangle,
      iconCls: "bg-red-400/10 text-red-400",
      btnCls:  "bg-red-400/10 border border-red-400/20 text-red-400 hover:bg-red-400/20",
    },
    warning: {
      icon:    iconsMap.warning,
      iconCls: "bg-amber-400/10 text-amber-400",
      btnCls:  "bg-amber-400/10 border border-amber-400/20 text-amber-400 hover:bg-amber-400/20",
    },
    info:    {
      icon:    iconsMap.info,
      iconCls: "bg-zinc-700/60 text-zinc-400",
      btnCls:  "bg-lime-400 hover:bg-lime-300 text-zinc-950",
    },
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

        <div className="flex gap-2 px-5 pb-5">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 border border-zinc-700 text-zinc-400 text-sm rounded-lg hover:bg-zinc-800 hover:text-zinc-200 transition-colors"
          >
            {cancelText}
          </button>
          <button
            onClick={() => { onConfirm(); onClose(); }}
            className={`flex-1 px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors ${cfg.btnCls}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
