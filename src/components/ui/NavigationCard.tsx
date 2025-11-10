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
      <div className="group rounded-xl border bg-slate-50 p-6 shadow-sm hover:shadow-md transition-all duration-200 hover:scale-[1.02] cursor-pointer h-28 w-64 items-center">
        <div className="flex items-start gap-4 ">
          <div className={`p-3 rounded-lg bg-slate-50 group-hover:bg-slate-200 transition-colors`}>
            <Icon name={icon} size={32} className={color} />
          </div>
          <div className="flex-1">
            <h3 className="text-xl text-slate-800 font-semibold mb-1 group-hover:text-slate-900 transition-colors">
              {title}
            </h3>
            {/* <p className="text-sm text-slate-700">{description}</p> */}
          </div>
          <Icon name="lucide:chevron-right" className="text-slate-500 group-hover:text-slate-900 transition-colors" />
        </div>
      </div>
    </Link>
  );
}
