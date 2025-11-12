"use client";

import Link from "next/link";
import { Icon } from "./Icon";

interface BackButtonProps {
  href?: string;
  label?: string;
}

export function BackButton({ href = "/", label = "Volver" }: BackButtonProps) {
  return (
    <Link href={href}>
      <button className="flex items-center gap-2 text-slate-700 dark:text-slate-100 hover:text-slate-900 dark:hover:text-slate-300 transition-colors">
        <Icon name="lucide:arrow-left" size={20} />
        <span className="text-sm font-medium">{label}</span>
      </button>
    </Link>
  );
}
