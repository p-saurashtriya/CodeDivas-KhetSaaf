import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../App';

describe('Milestone 4 — Break a baler & Replan', () => {
  it('breaks Baler B (moved 3, unchanged 1, missed 0) and breaks both balers (missed 4)', async () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: 'Open planner' })[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Run plan' }));

    // Open replan screen (defaults to breaking Baler B)
    fireEvent.click(screen.getByRole('button', { name: 'Break a baler' }));
    expect(screen.getByRole('heading', { name: /Break a baler/i })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByTestId('replan-moved')).toHaveTextContent('3');
      expect(screen.getByTestId('replan-unchanged')).toHaveTextContent('1');
      expect(screen.getByTestId('replan-missed')).toHaveTextContent('0');
    });

    // Attempting to break Baler A (the last working baler) asks for confirmation first
    fireEvent.click(screen.getByRole('button', { name: /Baler A/i }));
    expect(screen.getByText(/all pending farms will be marked Missed/i)).toBeInTheDocument();
    expect(screen.getByTestId('replan-missed')).toHaveTextContent('0');

    // Confirm breaking the last baler -> all 4 missed, no crash
    fireEvent.click(screen.getByRole('button', { name: 'Break last baler' }));
    await waitFor(() => {
      expect(screen.getByTestId('replan-missed')).toHaveTextContent('4');
    });

    // Restore Baler A and apply Baler B breakdown plan
    fireEvent.click(screen.getByRole('button', { name: /Baler A/i }));
    await waitFor(() => {
      expect(screen.getByTestId('replan-moved')).toHaveTextContent('3');
    });

    fireEvent.click(screen.getByRole('button', { name: 'Apply new plan' }));
    expect(screen.getByRole('heading', { name: 'Officer dashboard' })).toBeInTheDocument();
    expect(screen.getByText(/1 of 2 balers working/i)).toBeInTheDocument();
  }, 15000);
});
