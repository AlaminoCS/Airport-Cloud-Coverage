import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App welcome (RF-01)', () => {
  it('renders welcome and side length form', () => {
    render(<App />);
    expect(screen.getByText('Airport Cloud Coverage')).toBeInTheDocument();
    expect(screen.getByText(/Bem-vindo/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Lado do mapa/i)).toHaveValue(40);
    expect(
      screen.getByRole('button', { name: /Iniciar simulação/i }),
    ).toBeInTheDocument();
  });
});
