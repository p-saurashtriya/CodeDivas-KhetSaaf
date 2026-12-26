import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../App';

describe('Milestone 5 — Booking order vs Our plan comparison', () => {
  it('shows Booking order (1 missed) side-by-side with Our plan (0 missed) and highlights Harpreet', async () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: 'Open planner' })[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Compare both plans' }));

    expect(
      screen.getByRole('heading', { name: 'Booking order vs Our plan' }),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByTestId('compare-booking-missed')).toHaveTextContent('1');
      expect(screen.getByTestId('compare-our-missed')).toHaveTextContent('0');
    });

    expect(screen.getByText('Cleared in Our plan')).toBeInTheDocument();
    expect(screen.getByText('Harpreet Singh')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Use Our plan on dashboard' }));
    expect(screen.getByRole('heading', { name: 'Officer dashboard' })).toBeInTheDocument();
    expect(screen.getByTestId('metric-missed')).toHaveTextContent('0');
  });
});
