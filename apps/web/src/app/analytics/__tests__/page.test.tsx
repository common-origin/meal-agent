import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReactElement } from 'react';
import { act, screen } from '@testing-library/react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { setOptOut } from '@/lib/analytics';
import AnalyticsPage from '../page';
import DebugPage from '../../admin/debug/page';

let root: Root | undefined;
let container: HTMLElement;

/** The server's HTML (which has no window), hydrated in the browser. Returns the HTML and React's recoverable errors. */
async function load(page: ReactElement) {
  vi.stubGlobal('window', undefined);
  const html = renderToString(page);
  vi.unstubAllGlobals();
  container.innerHTML = html;
  const onRecoverableError = vi.fn();
  await act(async () => {
    root = hydrateRoot(container, page, { onRecoverableError });
  });
  return { html, onRecoverableError };
}

beforeEach(() => {
  localStorage.clear();
  container = document.body.appendChild(document.createElement('div'));
});

afterEach(() => {
  act(() => root?.unmount());
  container.remove();
  vi.restoreAllMocks();
});

describe('pages that read analytics from localStorage hydrate cleanly', () => {
  it('/analytics shows the dashboard, and the server never says analytics is disabled', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { html, onRecoverableError } = await load(<AnalyticsPage />);
    expect(html).not.toContain('Analytics Disabled');
    expect(screen.getByRole('button', { name: 'Disable Analytics' })).toBeInTheDocument();
    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(consoleError).not.toHaveBeenCalled();
  });

  it('/analytics shows the opted-out page to someone who opted out', async () => {
    setOptOut(true);
    const { onRecoverableError } = await load(<AnalyticsPage />);
    expect(screen.getByRole('button', { name: 'Enable Analytics' })).toBeInTheDocument();
    expect(onRecoverableError).not.toHaveBeenCalled();
  });

  it('/admin/debug shows the saved setting', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { onRecoverableError } = await load(<DebugPage />);
    expect(screen.getByRole('checkbox', { name: /Opt out of analytics/ })).not.toBeChecked();
    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(consoleError).not.toHaveBeenCalled();
  });
});
