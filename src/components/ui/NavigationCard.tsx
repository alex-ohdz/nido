"use client";

import Link from "next/link";
import { Icon } from "./Icon";

interface NavigationCardProps {
  title: string;
  description: string;
  icon: string;
  href: string;
  color?: string;
}

export function NavigationCard({
  title,
  description,
  icon,
  href,
  color = "text-slate-600",
}: NavigationCardProps) {
  return (
    <Link href={href}>
      <div className="group w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-6 shadow-sm hover:shadow-md transition-all duration-200 hover:scale-[1.02] cursor-pointer h-28 items-center">
        <div className="flex items-start gap-4 ">
          <div className={`p-3 rounded-lg bg-slate-50 dark:bg-slate-700 group-hover:bg-slate-200 dark:group-hover:bg-slate-600 transition-colors`}>
            <Icon name={icon} size={32} className={color} />
          </div>
          <div className="flex-1">
            <h3 className="text-xl text-slate-900 dark:text-slate-100 font-semibold mb-1 group-hover:text-slate-950 dark:group-hover:text-white transition-colors">
              {title}
            </h3>
            {/* <p className="text-sm text-slate-700">{description}</p> */}
          </div>
          <Icon name="lucide:chevron-right" className="text-slate-500 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-100 transition-colors" />
        </div>
      </div>
    </Link>
  );
}
