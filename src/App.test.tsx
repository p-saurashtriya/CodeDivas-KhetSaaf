import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('Milestone 1 — Landing & Role switcher', () => {
  it('renders PRD landing copy, actions, and three steps', () => {
    render(<App />);
    expect(screen.getByText('HLT-WM-10 · Sustainability')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Clear every field before sowing day' })).toBeInTheDocument();
    expect(
      screen.getByText('One plan for balers, trucks and buyers, so straw gets collected instead of burnt.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open planner' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Book pickup' })).toBeInTheDocument();
    expect(screen.getByText('Book')).toBeInTheDocument();
    expect(screen.getByText('Plan')).toBeInTheDocument();
    expect(screen.getByText('Collect')).toBeInTheDocument();

    const heroImg = screen.getByRole('img', { name: /harvested paddy field/i });
    expect(heroImg).toHaveClass('animate-hero-zoom');
    const buttonGroup = screen.getByRole('button', { name: 'Open planner' }).parentElement;
    expect(buttonGroup).toHaveClass('animate-fade-up');
    expect(buttonGroup).not.toHaveClass('animate-fade-up-delay');
  });

  it('switches roles without login and displays Sample data badge on app screens', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Open planner' }));
    expect(screen.getByTestId('sample-data-badge')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Officer dashboard' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Farmer' }));
    expect(screen.getByRole('heading', { name: 'Farmer booking' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Operator' }));
    expect(screen.getByRole('heading', { name: 'Operator jobs' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Buyer' }));
    expect(screen.getByRole('heading', { name: 'Buyer receiving' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'KhetSaaf home' }));
    expect(screen.getByRole('heading', { name: 'Clear every field before sowing day' })).toBeInTheDocument();
  });
});
