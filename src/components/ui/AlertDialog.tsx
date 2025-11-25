"use client";

import { Icon } from "@/components/ui";
import { iconsMap } from "@/lib";

interface AlertDialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  buttonText?: string;
  type?: "success" | "error" | "warning" | "info";
}

export function AlertDialog({
  isOpen,
  onClose,
  title,
  message,
  buttonText = "Aceptar",
  type = "info",
}: AlertDialogProps) {
  if (!isOpen) return null;

  const typeStyles = {
    success: {
      icon: iconsMap.checkCircle,
      iconBg: "bg-green-100 dark:bg-green-900/30",
      iconColor: "text-green-600 dark:text-green-400",
      button: "bg-green-600 hover:bg-green-700",
    },
    error: {
      icon: iconsMap.alertCircle,
      iconBg: "bg-red-100 dark:bg-red-900/30",
      iconColor: "text-red-600 dark:text-red-400",
      button: "bg-red-600 hover:bg-red-700",
    },
    warning: {
      icon: iconsMap.warning,
      iconBg: "bg-yellow-100 dark:bg-yellow-900/30",
      iconColor: "text-yellow-600 dark:text-yellow-400",
      button: "bg-yellow-600 hover:bg-yellow-700",
    },
    info: {
      icon: iconsMap.info,
      iconBg: "bg-blue-100 dark:bg-blue-900/30",
      iconColor: "text-blue-600 dark:text-blue-400",
      button: "bg-blue-600 hover:bg-blue-700",
    },
  };

  const style = typeStyles[type];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-800 rounded-lg max-w-md w-full p-6 shadow-xl">
        {/* Icon */}
        <div className="flex justify-center mb-4">
          <div className={`${style.iconBg} rounded-full p-3`}>
            <Icon name={style.icon} size={32} className={style.iconColor} />
          </div>
        </div>

        {/* Title */}
        <h2 className="text-xl font-bold text-slate-900 dark:text-white text-center mb-3">
          {title}
        </h2>

        {/* Message */}
        <p className="text-slate-600 dark:text-slate-400 text-center mb-6 whitespace-pre-line">
          {message}
        </p>

        {/* Action */}
        <button
          onClick={onClose}
          className={`w-full py-2.5 px-4 ${style.button} rounded-lg font-medium text-white transition-colors`}
        >
          {buttonText}
        </button>
      </div>
    </div>
  );
}
