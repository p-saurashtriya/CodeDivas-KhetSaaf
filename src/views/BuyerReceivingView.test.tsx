import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../App';

describe('Milestone 8 — Buyer receiving, truck loads, depot, cost screen', () => {
  it('routes 20 t to buyer and 8 t to depot on 4 Nov when buyer capacity is 20 t, and shows negative net if price drops', async () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: 'Open planner' })[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Run plan' }));

    fireEvent.click(screen.getByRole('button', { name: 'Buyer' }));
    expect(screen.getByRole('heading', { name: /Buyer receiving/i })).toBeInTheDocument();

    // Set buyer capacity to 20 t and price to 1200/t (costs 1500/t -> negative net -4,200 for 7 acres)
    fireEvent.change(screen.getByLabelText('Daily capacity (t/day)'), { target: { value: '20' } });
    fireEvent.change(screen.getByLabelText('Price per tonne (₹)'), { target: { value: '1200' } });
    fireEvent.click(screen.getByRole('button', { name: 'Update buyer terms' }));

    await waitFor(() => {
      expect(screen.getByTestId('buyer-day-tonnes')).toHaveTextContent('20 t');
      expect(screen.getByTestId('depot-tonnes')).toHaveTextContent('8 t');
    });

    expect(screen.getByTestId('cost-screen-net')).toHaveTextContent('-₹4,200');
    expect(screen.getByText(/Sent to village depot/i)).toBeInTheDocument();
  });
});
