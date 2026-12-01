import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { after, before, test } from 'node:test';

const baseUrl = 'http://localhost:3100';
const routes = [
  { path: '/', heading: 'Welcome to Acme.' },
  {
    path: '/dashboard',
    heading: 'Dashboard',
    expectedContent: [
      'Collected',
      'Pending',
      'Total Invoices',
      'Total Customers',
      'Recent Revenue',
      'Latest Invoices',
      'Last 12 months',
    ],
    expectedInvoiceImages: 5,
    activeNavigationHref: '/dashboard',
  },
  {
    path: '/dashboard/invoices',
    heading: 'Invoices',
    expectedContent: [
      'Search invoices...',
      'id="search"',
      'Create Invoice',
      'Customer',
      'Email',
    ],
    activeNavigationHref: '/dashboard/invoices',
  },
  {
    path: '/dashboard/customers',
    heading: 'Customers Page',
    activeNavigationHref: '/dashboard/customers',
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

    for (const content of route.expectedContent ?? []) {
      assert.ok(page.includes(content), `Missing dashboard content: ${content}`);
    }

    if (route.expectedInvoiceImages !== undefined) {
      const invoiceImages = page.match(/<img\b[^>]*alt="[^"]*profile picture"/g) ?? [];
      assert.equal(invoiceImages.length, route.expectedInvoiceImages);
    }

    if (route.activeNavigationHref) {
      assert.ok(page.includes('Sign Out'), 'Shared dashboard navigation is missing');

      const activeLink = page.match(
        new RegExp(`<a[^>]*href="${route.activeNavigationHref}"[^>]*>`),
      );
      assert.ok(activeLink, 'Active navigation link is missing');
      assert.ok(activeLink[0].includes('aria-current="page"'));
      assert.ok(activeLink[0].includes('bg-sky-100'));
      assert.ok(activeLink[0].includes('text-blue-600'));
    }
  });
}

test('invoice search filters rows and keeps the query in the search field', async () => {
  const response = await fetch(
    `${baseUrl}/dashboard/invoices?query=${encodeURIComponent('Lee Robinson')}`,
  );
  const page = await response.text();

  assert.equal(response.status, 200);
  assert.ok(page.includes('value="Lee Robinson"'));
  assert.ok(page.includes('Lee Robinson'));
  assert.ok(!page.includes('Evil Rabbit'));
});

test('invoice pagination keeps the search query in page links', async () => {
  const response = await fetch(
    `${baseUrl}/dashboard/invoices?query=paid&page=2`,
  );
  const page = await response.text();

  assert.equal(response.status, 200);
  assert.ok(page.includes('value="paid"'));
  assert.ok(
    page.includes('href="/dashboard/invoices?query=paid&amp;page=1"'),
    'Pagination should preserve the search query when changing pages',
  );
});
