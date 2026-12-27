import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../App';

describe('Milestone 7 — Operator status tracking', () => {
  it('switches balers, gates Start to only the next job, and advances Scheduled -> Baling -> Baled', () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: 'Open planner' })[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Run plan' }));

    fireEvent.click(screen.getByRole('button', { name: 'Operator' }));
    expect(screen.getByRole('heading', { name: 'Operator jobs' })).toBeInTheDocument();

    // Switch to All days on Baler A so two sequential jobs are visible (Harpreet 4 Nov, Manjit 5 Nov)
    fireEvent.click(screen.getByRole('button', { name: 'All days' }));

    const harpreetCard = screen.getByTestId('operator-job-farm-harpreet');
    const manjitCard = screen.getByTestId('operator-job-farm-manjit');

    // Only Harpreet (next job) has an active Start; Manjit's Start is disabled
    expect(within(harpreetCard).getByRole('button', { name: 'Start' })).toBeEnabled();
    expect(within(harpreetCard).getByRole('button', { name: 'Done' })).toBeDisabled();
    expect(within(manjitCard).getByRole('button', { name: 'Start' })).toBeDisabled();

    // Tap Start on Harpreet -> Baling, Done enabled
    fireEvent.click(within(harpreetCard).getByRole('button', { name: 'Start' }));
    expect(within(harpreetCard).getByText('Baling')).toBeInTheDocument();
    expect(within(harpreetCard).getByRole('button', { name: 'Done' })).toBeEnabled();
    expect(within(manjitCard).getByRole('button', { name: 'Start' })).toBeDisabled();

    // Tap Done on Harpreet -> Baled, and now Manjit's Start becomes active!
    fireEvent.click(within(harpreetCard).getByRole('button', { name: 'Done' }));
    expect(within(harpreetCard).getByText('Baled')).toBeInTheDocument();
    expect(within(manjitCard).getByRole('button', { name: 'Start' })).toBeEnabled();

    // Baler selector switches to Baler B
    fireEvent.click(screen.getByRole('button', { name: 'Baler B' }));
    expect(screen.getByTestId('operator-job-farm-gurmeet')).toBeInTheDocument();
  });
});
