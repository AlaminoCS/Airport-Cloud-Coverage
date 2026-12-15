import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { WelcomeView } from './WelcomeView';

describe('WelcomeView', () => {
  it('submits via form and updates side length', () => {
    const onSubmit = vi.fn();
    const onSideLengthChange = vi.fn();
    render(
      <WelcomeView
        sideLengthInput="40"
        loading={false}
        error={null}
        onSideLengthChange={onSideLengthChange}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.change(screen.getByLabelText(/Lado do mapa/i), {
      target: { value: '20' },
    });
    expect(onSideLengthChange).toHaveBeenCalledWith('20');

    fireEvent.submit(screen.getByLabelText(/Lado do mapa/i).closest('form')!);
    expect(onSubmit).toHaveBeenCalled();
  });

  it('shows error and loading state', () => {
    render(
      <WelcomeView
        sideLengthInput="40"
        loading
        error="Falha ao criar"
        onSideLengthChange={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent(/Falha ao criar/);
    expect(screen.getByRole('button', { name: /Criando/i })).toBeDisabled();
  });
});
