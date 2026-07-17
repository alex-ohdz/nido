import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { PartidaRow } from './PartidaRow';
import { toPartidaId } from '../types';
import type { Category } from '@/features/finanzas/types';

vi.mock('@/components/ui', () => ({ Icon: () => null }));
vi.mock('@/lib', () => ({ iconsMap: { delete: 'delete', add: 'add', remove: 'remove' } }));

const partida = {
  id: toPartidaId('p1'),
  categoryId: 'cat-ahorro',
  monto: 200,
  porcentaje: 20,
  tipo: 'categoria' as const,
};

const categories = [
  { id: 'cat-ahorro', name: 'Ahorro' },
  { id: 'cat-ocio', name: 'Ocio' },
] as Category[];

describe('PartidaRow', () => {
  it('muestra la categoría elegida y el valor en modo monto', () => {
    render(<PartidaRow partida={partida} categories={categories} usedCategoryIds={new Set(['cat-ahorro'])} modoInput="monto" dispatch={vi.fn()} recentAmounts={[]} onAmountCommit={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByRole('combobox')).toHaveValue('cat-ahorro');
    expect(screen.getByDisplayValue('200.00')).toBeInTheDocument();
  });

  it('muestra el porcentaje en modo porcentaje', () => {
    render(<PartidaRow partida={partida} categories={categories} usedCategoryIds={new Set(['cat-ahorro'])} modoInput="porcentaje" dispatch={vi.fn()} recentAmounts={[]} onAmountCommit={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.getByDisplayValue('20.00')).toBeInTheDocument();
  });

  it('despacha SET_PARTIDA_CATEGORIA al elegir otra categoría', async () => {
    const dispatch = vi.fn();
    const user = userEvent.setup();
    render(<PartidaRow partida={partida} categories={categories} usedCategoryIds={new Set(['cat-ahorro'])} modoInput="monto" dispatch={dispatch} recentAmounts={[]} onAmountCommit={vi.fn()} onDelete={vi.fn()} />);
    await user.selectOptions(screen.getByRole('combobox'), 'cat-ocio');
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_PARTIDA_CATEGORIA', id: 'p1', categoryId: 'cat-ocio' });
  });

  it('oculta categorías ya usadas por otras partidas', () => {
    render(<PartidaRow partida={partida} categories={categories} usedCategoryIds={new Set(['cat-ahorro', 'cat-ocio'])} modoInput="monto" dispatch={vi.fn()} recentAmounts={[]} onAmountCommit={vi.fn()} onDelete={vi.fn()} />);
    expect(screen.queryByRole('option', { name: 'Ocio' })).not.toBeInTheDocument();
  });

  it('despacha UPDATE_PARTIDA_VALOR al salir del campo numérico', async () => {
    const dispatch = vi.fn();
    const user = userEvent.setup();
    render(<PartidaRow partida={partida} categories={categories} usedCategoryIds={new Set(['cat-ahorro'])} modoInput="monto" dispatch={dispatch} recentAmounts={[]} onAmountCommit={vi.fn()} onDelete={vi.fn()} />);
    const numInput = screen.getByDisplayValue('200.00');
    await user.click(numInput);
    await user.clear(numInput);
    await user.type(numInput, '350');
    await user.tab();
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'UPDATE_PARTIDA_VALOR', id: 'p1', valor: 350 })
    );
  });

  it('despacha valor 0 para entrada vacía al perder el foco', async () => {
    const dispatch = vi.fn();
    const user = userEvent.setup();
    render(<PartidaRow partida={partida} categories={categories} usedCategoryIds={new Set(['cat-ahorro'])} modoInput="monto" dispatch={dispatch} recentAmounts={[]} onAmountCommit={vi.fn()} onDelete={vi.fn()} />);
    const numInput = screen.getByDisplayValue('200.00');
    await user.click(numInput);
    await user.clear(numInput);
    await user.tab();
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'UPDATE_PARTIDA_VALOR', id: 'p1', valor: 0 })
    );
  });

  it('llama a onDelete al pulsar el botón eliminar', async () => {
    const onDelete = vi.fn();
    const user = userEvent.setup();
    render(<PartidaRow partida={partida} categories={categories} usedCategoryIds={new Set(['cat-ahorro'])} modoInput="monto" dispatch={vi.fn()} recentAmounts={[]} onAmountCommit={vi.fn()} onDelete={onDelete} />);
    await user.click(screen.getByRole('button', { name: /eliminar/i }));
    expect(onDelete).toHaveBeenCalledTimes(1);
  });
});
