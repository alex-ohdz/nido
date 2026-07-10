import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { PartidaRow } from './PartidaRow';
import { toPartidaId } from '../lib/storage';

vi.mock('@/components/ui', () => ({ Icon: () => null }));
vi.mock('@/lib', () => ({ iconsMap: { delete: 'delete' } }));

const partida = {
  id: toPartidaId('p1'),
  nombre: 'Ahorro',
  monto: 200,
  porcentaje: 20,
  tipo: 'categoria' as const,
};

describe('PartidaRow', () => {
  it('muestra nombre y valor en modo monto', () => {
    render(<PartidaRow partida={partida} modoInput="monto" dispatch={vi.fn()} />);
    expect(screen.getByDisplayValue('Ahorro')).toBeInTheDocument();
    expect(screen.getByDisplayValue('200.00')).toBeInTheDocument();
  });

  it('muestra el porcentaje en modo porcentaje', () => {
    render(<PartidaRow partida={partida} modoInput="porcentaje" dispatch={vi.fn()} />);
    expect(screen.getByDisplayValue('20.00')).toBeInTheDocument();
  });

  it('despacha UPDATE_PARTIDA_NOMBRE al editar el nombre', async () => {
    const dispatch = vi.fn();
    const user = userEvent.setup();
    render(<PartidaRow partida={partida} modoInput="monto" dispatch={dispatch} />);
    const input = screen.getByDisplayValue('Ahorro');
    await user.tripleClick(input);
    await user.type(input, 'Ocio');
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'UPDATE_PARTIDA_NOMBRE', id: 'p1' })
    );
  });

  it('despacha UPDATE_PARTIDA_VALOR al salir del campo numérico', async () => {
    const dispatch = vi.fn();
    const user = userEvent.setup();
    render(<PartidaRow partida={partida} modoInput="monto" dispatch={dispatch} />);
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
    render(<PartidaRow partida={partida} modoInput="monto" dispatch={dispatch} />);
    const numInput = screen.getByDisplayValue('200.00');
    await user.click(numInput);
    await user.clear(numInput);
    await user.tab();
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'UPDATE_PARTIDA_VALOR', id: 'p1', valor: 0 })
    );
  });

  it('despacha REMOVE_PARTIDA al pulsar el botón eliminar', async () => {
    const dispatch = vi.fn();
    const user = userEvent.setup();
    render(<PartidaRow partida={partida} modoInput="monto" dispatch={dispatch} />);
    await user.click(screen.getByRole('button', { name: /eliminar/i }));
    expect(dispatch).toHaveBeenCalledWith({ type: 'REMOVE_PARTIDA', id: 'p1' });
  });
});
