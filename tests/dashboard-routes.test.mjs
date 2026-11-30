import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { after, before, test } from 'node:test';

const baseUrl = 'http://localhost:3100';
const routes = [
  { path: '/', heading: 'Welcome to Acme.' },
  { path: '/dashboard', heading: 'Dashboard Page', hasSideNav: true },
  {
    path: '/dashboard/invoices',
    heading: 'Invoices Page',
    hasSideNav: true,
  },
  {
    path: '/dashboard/customers',
    heading: 'Customers Page',
    hasSideNav: true,
  },
];

let devServer;

before(async () => {
  devServer = spawn(
    'pnpm',
    ['exec', 'next', 'dev', '--turbopack', '--port', '3100'],
    { stdio: 'ignore' },
  );

  const readyBy = Date.now() + 60_000;
  let lastError;

  while (Date.now() < readyBy) {
    if (devServer.exitCode !== null) {
      throw new Error(`Development server exited with ${devServer.exitCode}.`);
    }

    try {
      const response = await fetch(baseUrl, {
        signal: AbortSignal.timeout(1_000),
      });
      if (response.ok) return;
    } catch (error) {
      lastError = error;
    }

    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  throw new Error(`Development server did not start: ${lastError}`);
});

after(async () => {
  if (!devServer || devServer.exitCode !== null) return;

  const exited = once(devServer, 'exit');
  devServer.kill('SIGTERM');
  await exited;
});

for (const route of routes) {
  test(`${route.path} responds with its page`, async () => {
    const response = await fetch(`${baseUrl}${route.path}`);
    const page = await response.text();

    assert.equal(response.status, 200);
    assert.ok(page.includes(route.heading), `Missing heading: ${route.heading}`);

    if (route.hasSideNav) {
      assert.ok(page.includes('Sign Out'), 'Shared dashboard navigation is missing');
    }
  });
}
