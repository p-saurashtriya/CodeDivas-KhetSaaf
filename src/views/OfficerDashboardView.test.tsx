import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../App';

describe('Milestone 3 — Officer dashboard', () => {
  it('shows plan-not-run state, runs Our plan and Booking order, and calculates metrics', async () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: 'Open planner' })[0]);

    expect(screen.getByRole('heading', { name: 'Officer dashboard' })).toBeInTheDocument();
    expect(screen.getByTestId('sample-data-badge')).toBeInTheDocument();
    expect(screen.getByTestId('demo-hint')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss demo hint' }));
    expect(screen.queryByTestId('demo-hint')).not.toBeInTheDocument();
    expect(screen.getByText(/Plan has not been run yet/i)).toBeInTheDocument();

    // Run Our plan
    fireEvent.click(screen.getByRole('button', { name: 'Run plan' }));
    expect(screen.getByTestId('metric-missed')).toHaveTextContent('0');
    expect(screen.getByTestId('metric-tonnes')).toHaveTextContent('58 t');
    expect(screen.getByTestId('metric-km')).not.toHaveTextContent('—');

    // Toggle to Booking order
    fireEvent.click(screen.getByRole('tab', { name: 'Booking order' }));
    await waitFor(() => {
      expect(screen.getByTestId('metric-missed')).toHaveTextContent('1');
    });
    expect(screen.getByText('No baler free before the sowing deadline')).toBeInTheDocument();

    // Approve button works
    fireEvent.click(screen.getByRole('button', { name: 'Approve' }));
    expect(screen.getByText('Plan approved')).toBeInTheDocument();

    // Reset sample data requires confirm step and restores 4 farms, 2 balers, buyer 30 t & 1800
    fireEvent.click(screen.getByRole('button', { name: 'Buyer' }));
    fireEvent.change(screen.getByLabelText('Daily capacity (t/day)'), { target: { value: '20' } });
    fireEvent.change(screen.getByLabelText('Price per tonne (₹)'), { target: { value: '1200' } });
    fireEvent.click(screen.getByRole('button', { name: 'Update buyer terms' }));

    fireEvent.click(screen.getByRole('button', { name: 'Officer' }));
    fireEvent.click(screen.getByRole('button', { name: 'Reset sample data' }));
    expect(screen.getByText('Restore PRD sample data?')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Confirm reset' }));
    expect(screen.getByText(/Plan has not been run yet/i)).toBeInTheDocument();
    expect(screen.getByText(/2 of 2 balers working/i)).toBeInTheDocument();
    expect(screen.getByText(/(Our plan|Booking order) \(4\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Buyer' }));
    expect(screen.getByLabelText('Daily capacity (t/day)')).toHaveValue(30);
    expect(screen.getByLabelText('Price per tonne (₹)')).toHaveValue(1800);
  });
});
