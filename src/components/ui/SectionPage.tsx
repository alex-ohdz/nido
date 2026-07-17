import type { ReactNode } from 'react';

import { Icon } from './Icon';
import { BackButton } from './BackButton';

interface SectionPageProps {
  icon: string;
  title: string;
  iconColor?: string;
  action?: ReactNode;
  children: ReactNode;
}

export function SectionPage({
  icon,
  title,
  iconColor = 'text-slate-600',
  action,
  children,
}: SectionPageProps) {
  return (
    <main className="w-full max-w-7xl mx-auto p-6 space-y-6">
      <BackButton />

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Icon name={icon} size={32} className={iconColor} />
          <h1 className="text-3xl font-bold">{title}</h1>
        </div>
        {action}
      </div>

      {children}
    </main>
  );
}
