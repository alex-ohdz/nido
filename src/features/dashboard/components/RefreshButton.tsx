'use client';

import { Icon } from '@/components/ui';
import { iconsMap } from '@/lib';
import { useRefetch } from '@/hooks';
import { revalidateDashboard } from '../api';

export function RefreshButton() {
  const { refetch, isPending } = useRefetch();

  async function handleClick() {
    await revalidateDashboard();
    refetch();
  }

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 disabled:opacity-40 transition-colors"
    >
      <Icon
        name={iconsMap.refresh}
        size={15}
        className={isPending ? 'animate-spin' : ''}
      />
      Actualizar
    </button>
  );
}
