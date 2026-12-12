import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within, fireEvent, act } from '@testing-library/react';
import { App } from './App';
import { bundledContent } from './content';

afterEach(() => {
  cleanup();
  window.location.hash = '';
});

describe('App', () => {
  it('lists the programs from the database', () => {
    render(<App showUpdateBanner={false} />);
    const list = screen.getByRole('list', { name: 'Programs' });
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(bundledContent.programs.filter((p) => !p.retired).length);
    for (const p of bundledContent.programs) expect(screen.getByText(p.name)).toBeTruthy();
    expect(screen.getByText(new RegExp(bundledContent.content_version))).toBeTruthy();
  });

  it('opens a program and switches weeks', async () => {
    const p = bundledContent.programs[0];
    render(<App showUpdateBanner={false} />);
    await act(async () => {
      window.location.hash = `#/program/${p.id}`;
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(p.name);
    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(p.cycle_weeks);
    fireEvent.click(tabs[1]);
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
  });
});
