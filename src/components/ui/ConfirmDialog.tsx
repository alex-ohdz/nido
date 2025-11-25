"use client";

import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: "danger" | "warning" | "info";
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  type = "danger",
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  const typeStyles = {
    danger: {
      icon: iconsMap.alertTriangle,
      iconBg: "bg-red-100 dark:bg-red-900/30",
      iconColor: "text-red-600 dark:text-red-400",
      button: "bg-red-600 hover:bg-red-700",
      borderColor: "border-red-200 dark:border-red-900/50",
    },
    warning: {
      icon: iconsMap.warning,
      iconBg: "bg-yellow-100 dark:bg-yellow-900/30",
      iconColor: "text-yellow-600 dark:text-yellow-400",
      button: "bg-yellow-600 hover:bg-yellow-700",
      borderColor: "border-yellow-200 dark:border-yellow-900/50",
    },
    info: {
      icon: iconsMap.info,
      iconBg: "bg-blue-100 dark:bg-blue-900/30",
      iconColor: "text-blue-600 dark:text-blue-400",
      button: "bg-blue-600 hover:bg-blue-700",
      borderColor: "border-blue-200 dark:border-blue-900/50",
    },
  };

  const style = typeStyles[type];

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className={`bg-white dark:bg-slate-800 rounded-xl max-w-md w-full shadow-2xl border-2 ${style.borderColor} animate-in zoom-in-95 duration-200`}>
        {/* Icon */}
        <div className="flex justify-center pt-8 pb-4">
          <div className={`${style.iconBg} rounded-full p-4 shadow-lg animate-pulse`}>
            <Icon name={style.icon} size={40} className={style.iconColor} />
          </div>
        </div>

        {/* Content */}
        <div className="px-6 pb-6">
          {/* Title */}
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white text-center mb-4">
            {title}
          </h2>

          {/* Message */}
          <div className="text-slate-600 dark:text-slate-400 text-center mb-6 whitespace-pre-line leading-relaxed">
            {message}
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3">
            <button
              onClick={handleConfirm}
              className={`w-full py-3 px-4 ${style.button} rounded-lg font-semibold text-white transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg`}
            >
              {confirmText}
            </button>
            <button
              onClick={onClose}
              className="w-full py-3 px-4 border-2 border-slate-300 dark:border-slate-600 rounded-lg font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              {cancelText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
