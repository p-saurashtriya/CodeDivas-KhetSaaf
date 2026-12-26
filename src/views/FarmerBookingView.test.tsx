import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../App';

describe('Milestone 6 — Farmer booking & Officer booking', () => {
  it('validates blank name, zero/negative acres, and deadline before harvest', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Book pickup' }));

    fireEvent.change(screen.getByLabelText('Farmer name'), { target: { value: '   ' } });
    fireEvent.change(screen.getByLabelText('Acres'), { target: { value: '0' } });
    fireEvent.change(screen.getByLabelText('Harvest date'), { target: { value: '2026-11-06' } });
    fireEvent.change(screen.getByLabelText('Sowing deadline'), { target: { value: '2026-11-04' } });
    fireEvent.click(screen.getByRole('button', { name: 'Book pickup' }));

    expect(screen.getByText('Please enter the farmer name.')).toBeInTheDocument();
    expect(screen.getByText('Acres must be a number greater than 0.')).toBeInTheDocument();
    expect(
      screen.getByText('Sowing deadline cannot be before the harvest date.'),
    ).toBeInTheDocument();
  });

  it('books Balwinder Singh (PRD Test 6) with date <= 7 Nov and exact PRD §10 bill', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Book pickup' }));

    fireEvent.click(screen.getByRole('button', { name: 'Book pickup' }));
    expect(screen.getByTestId('booking-confirmation')).toBeInTheDocument();
    expect(screen.getByTestId('confirmation-date')).toHaveTextContent('5 Nov');
    expect(screen.getByText('Demo only')).toBeInTheDocument();
    expect(screen.getByTestId('bill-buyer')).toHaveTextContent('₹25,200');
    expect(screen.getByTestId('bill-baling')).toHaveTextContent('₹14,000');
    expect(screen.getByTestId('bill-transport')).toHaveTextContent('₹7,000');
    expect(screen.getByTestId('bill-net')).toHaveTextContent('₹4,200');

    // Return to officer dashboard and confirm Balwinder appears in farm list
    fireEvent.click(screen.getByRole('button', { name: 'View on Officer dashboard' }));
    expect(screen.getByText('Balwinder Singh')).toBeInTheDocument();
  });
});
