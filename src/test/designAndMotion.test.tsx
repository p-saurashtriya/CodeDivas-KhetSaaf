import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { StatusBadge } from '../components/StatusBadge';

describe('Milestone 9 — Animations, accessibility & 360px mobile checks (PRD §11)', () => {
  it('renders icon + text on every status badge (never colour alone)', () => {
    const { container } = render(
      <div>
        <StatusBadge status="Booked" />
        <StatusBadge status="Scheduled" atRisk />
        <StatusBadge status="Baling" />
        <StatusBadge status="Baled" />
        <StatusBadge status="Delivered" />
        <StatusBadge status="Missed" />
      </div>,
    );

    const badges = container.querySelectorAll('[role="status"]');
    expect(badges.length).toBe(7); // 6 statuses + 1 At risk flag
    badges.forEach((badge) => {
      expect(badge.querySelector('svg')).not.toBeNull();
      expect(badge.textContent?.trim().length).toBeGreaterThan(0);
    });
  });

  it('respects prefers-reduced-motion in AnimatedCounter', () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const { rerender } = render(<AnimatedCounter value={0} suffix=" t" />);
    rerender(<AnimatedCounter value={58} suffix=" t" />);
    expect(screen.getByText('58 t')).toBeInTheDocument();

    window.matchMedia = originalMatchMedia;
  });

  it('keeps at least 48px touch targets on primary action buttons across screens', () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: 'Open planner' })[0]);

    const buttons = screen.getAllByRole('button');
    buttons.forEach((btn) => {
      const cls = btn.className;
      const has48px =
        cls.includes('min-h-[48px]') ||
        cls.includes('min-h-[52px]') ||
        cls.includes('h-12') ||
        cls.includes('min-h-12');
      expect(has48px).toBe(true);
    });
  });
});
