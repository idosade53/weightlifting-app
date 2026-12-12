import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { IDBFactory } from 'fake-indexeddb';
import { App } from './App';
import { bundledContent } from './content';
import { getSetting, resetDbConnection, sessionsSince, setMax, setSetting } from './db';

const now = () => new Date(2026, 11, 12, 10, 0); // Saturday, week of Mon 7 Dec

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
  resetDbConnection();
  window.location.hash = '';
});
afterEach(() => cleanup());

const go = async (hash: string) =>
  act(async () => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });

async function onboarded() {
  for (const [k, v] of Object.entries({ snatch: 80, clean_and_jerk: 100, clean: 105, jerk: 102, front_squat: 120, back_squat: 140 })) {
    await setMax(k, v);
  }
  await setSetting('program', { programId: 'p_oly_1x_week', startMonday: '2026-12-07' });
}

describe('App', () => {
  it('lists the programs from the database', async () => {
    render(<App showUpdateBanner={false} now={now} />);
    await go('#/programs');
    const list = await screen.findByRole('list', { name: 'Programs' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(bundledContent.programs.filter((p) => !p.retired).length);
  });

  it('onboards: maxes, then program and week', async () => {
    render(<App showUpdateBanner={false} now={now} />);
    expect(await screen.findByRole('heading', { name: 'Your current maxes' })).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Snatch max in kg'), { target: { value: '80' } });
    fireEvent.change(screen.getByLabelText('Clean & jerk max in kg'), { target: { value: '100' } });
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Next' })));
    expect(await screen.findByRole('heading', { name: 'Program' })).toBeTruthy();
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Start program' })));
    expect(await screen.findByRole('heading', { name: 'This week' })).toBeTruthy();
    expect(await getSetting('program')).toEqual({ programId: 'p_oly_1x_week', startMonday: '2026-12-07' });
  });

  it('runs a session start to finish and saves it', async () => {
    await onboarded();
    render(<App showUpdateBanner={false} now={now} />);
    expect(await screen.findByText('Snatch week')).toBeTruthy();
    expect(screen.getByText('Week 1 of 8 · Base')).toBeTruthy();
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Start session' })));
    await go('#/session');
    expect(await screen.findByRole('heading', { name: 'Snatch week · Week 1' })).toBeTruthy();

    // one tap logs the prescribed set; rest timer and plates show
    const first = screen.getAllByRole('button', { name: /^Set 1: 58 kg × 2/ })[0];
    expect(screen.getByText('Plates: 15 + 2.5 + 0.5 + 0.5 + 0.5 per side')).toBeTruthy();
    await act(async () => fireEvent.click(first));
    expect(screen.getByRole('timer', { name: 'Rest timer' })).toBeTruthy();
    expect(screen.getByText(/1 of \d+ sets/)).toBeTruthy();

    // the in-progress session survives a reload
    expect(await getSetting('activeSession')).toBeTruthy();

    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Made it' })));
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Finish session' })));
    expect(await screen.findByRole('heading', { name: 'Nice work' })).toBeTruthy();

    const logs = await sessionsSince('2026-12-07');
    expect(logs).toHaveLength(1);
    expect(logs[0]).toMatchObject({ workoutId: 'ow_snatch', week: 1, challenge: 'made' });
    expect(logs[0].sets[0]).toMatchObject({ exerciseId: 'snatch', kg: 58, reps: 2, made: true });
    expect(await getSetting('activeSession')).toBeUndefined();

    await go('#/');
    expect(await screen.findByText('Done')).toBeTruthy();
  });
});
