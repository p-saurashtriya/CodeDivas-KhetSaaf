import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('Landing page & Role switcher', () => {
  it('renders landing copy, planner-calculated comparison, steps, footer, and CSS-only motion', () => {
    render(<App />);
    expect(screen.getByTestId('landing-sample-badge')).toHaveTextContent('Sample data');
    expect(screen.getByText('HLT-WM-10 · Sustainability')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: /Clear every field before sowing day/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('One plan for balers, trucks and buyers, so straw gets collected instead of burnt.'),
    ).toBeInTheDocument();

    // Planner-calculated comparison card (PRD §9: Booking order 1 missed, Our plan 0 missed)
    expect(screen.getByTestId('landing-booking-missed')).toHaveTextContent('1');
    expect(screen.getByTestId('landing-our-missed')).toHaveTextContent('0');

    // Context line, 3 numbered steps, closing CTA, footer credit
    expect(screen.getByText(/10–25 days to clear straw and sow wheat/i)).toBeInTheDocument();
    expect(screen.getByText('01')).toBeInTheDocument();
    expect(screen.getByText('Book')).toBeInTheDocument();
    expect(screen.getByText('02')).toBeInTheDocument();
    expect(screen.getByText('Plan')).toBeInTheDocument();
    expect(screen.getByText('03')).toBeInTheDocument();
    expect(screen.getByText('Collect')).toBeInTheDocument();
    expect(screen.getByText('Team Divas')).toBeInTheDocument();
    expect(screen.getByText('Photo: Mazhar Arslanoglu / Pexels')).toBeInTheDocument();

    // Hero image uses public/hero.jpg with slow CSS zoom and no button delay
    const heroImg = screen.getByRole('img', { name: /Tractor baling straw/i });
    expect(heroImg).toHaveAttribute('src', '/hero.jpg');
    expect(heroImg).toHaveClass('animate-hero-zoom');
    const buttonGroup = screen.getAllByRole('button', { name: 'Open planner' })[0].parentElement;
    expect(buttonGroup).toHaveClass('animate-fade-up');
    expect(buttonGroup).not.toHaveClass('animate-fade-up-delay');
  });

  it('switches roles without login and displays Sample data badge on app screens', () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: 'Open planner' })[0]);
    expect(screen.getByTestId('sample-data-badge')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Officer dashboard' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Farmer' }));
    expect(screen.getByRole('heading', { name: 'Farmer booking' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Operator' }));
    expect(screen.getByRole('heading', { name: 'Operator jobs' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Buyer' }));
    expect(screen.getByRole('heading', { name: /Buyer receiving/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'KhetSaaf home' }));
    expect(
      screen.getByRole('heading', { level: 1, name: /Clear every field before sowing day/i }),
    ).toBeInTheDocument();
  });

  it('toggles Hindi labels on landing and main app screens', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Switch to Hindi' }));
    expect(screen.getByTestId('landing-sample-badge')).toHaveTextContent('नमूना डेटा');
    expect(screen.getAllByRole('button', { name: 'प्लानर खोलें' }).length).toBeGreaterThan(0);

    fireEvent.click(screen.getAllByRole('button', { name: 'प्लानर खोलें' })[0]);
    expect(screen.getByRole('heading', { name: 'अधिकारी डैशबोर्ड' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'योजना चलाएं' })).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('lang-toggle'));
    expect(screen.getByRole('heading', { name: 'Officer dashboard' })).toBeInTheDocument();
  });
});
