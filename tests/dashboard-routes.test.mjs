import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { after, before, test } from 'node:test';
import { encode } from 'next-auth/jwt';

const baseUrl = 'http://localhost:3100';
const metaDescription =
  'Manage customers, invoices, and revenue in the Acme financial dashboard.';
const routes = [
  {
    path: '/',
    heading: 'Welcome to Acme.',
    pageTitle: 'Acme Dashboard',
  },
  {
    path: '/login',
    heading: 'Please log in to continue.',
    pageTitle: 'Log in | Acme Dashboard',
    expectedContent: ['name="email"', 'name="password"'],
  },
  {
    path: '/dashboard',
    authenticated: true,
    heading: 'Dashboard',
    pageTitle: 'Dashboard | Acme Dashboard',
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
    authenticated: true,
    heading: 'Invoices',
    pageTitle: 'Invoices | Acme Dashboard',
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
    path: '/dashboard/invoices/create',
    authenticated: true,
    heading: 'Create Invoice',
    pageTitle: 'Create Invoice | Acme Dashboard',
    expectedContent: [
      'Choose customer',
      'Enter USD amount',
      'Set the invoice status',
    ],
  },
  {
    path: '/dashboard/customers',
    authenticated: true,
    heading: 'Customers Page',
    pageTitle: 'Customers | Acme Dashboard',
    activeNavigationHref: '/dashboard/customers',
  },
];

let devServer;
let sessionCookie;

async function authenticatedFetch(path, options = {}) {
  return fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      ...options.headers,
      cookie: sessionCookie,
    },
  });
}

before(async () => {
  const authSecret = randomBytes(32).toString('base64url');

  const sessionToken = await encode({
    token: {
      sub: '410544b2-4001-4271-9855-fec4b6a6442a',
      name: 'User',
      email: 'user@nextmail.com',
    },
    secret: authSecret,
    salt: 'authjs.session-token',
  });
  sessionCookie = `authjs.session-token=${sessionToken}`;

  devServer = spawn(
    'pnpm',
    ['exec', 'next', 'dev', '--turbopack', '--port', '3100'],
    {
      stdio: 'ignore',
      env: {
        ...process.env,
        AUTH_SECRET: authSecret,
        NEXT_PUBLIC_SITE_URL: baseUrl,
      },
    },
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
    const response = route.authenticated
      ? await authenticatedFetch(route.path)
      : await fetch(`${baseUrl}${route.path}`);
    const page = await response.text();

    assert.equal(response.status, 200);
    assert.ok(page.includes(route.heading), `Missing heading: ${route.heading}`);
    assert.ok(
      page.includes(`<title>${route.pageTitle}</title>`),
      `Missing page title: ${route.pageTitle}`,
    );
    assert.ok(
      page.includes(`<meta name="description" content="${metaDescription}"`),
      'Missing shared page description',
    );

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

test('unauthenticated dashboard requests redirect to the login page', async () => {
  const response = await fetch(`${baseUrl}/dashboard/invoices`, {
    redirect: 'manual',
  });
  const location = response.headers.get('location');

  assert.ok(response.status >= 300 && response.status < 400);
  assert.ok(location, 'The dashboard redirect should include a login URL');

  const loginUrl = new URL(location, baseUrl);
  assert.equal(loginUrl.pathname, '/login');
  assert.equal(
    loginUrl.searchParams.get('callbackUrl'),
    `${baseUrl}/dashboard/invoices`,
  );
});

test('authenticated users are redirected away from the login page', async () => {
  const response = await authenticatedFetch('/login', { redirect: 'manual' });
  const location = response.headers.get('location');

  assert.ok(response.status >= 300 && response.status < 400);
  assert.ok(location, 'The login redirect should include the dashboard URL');
  assert.equal(new URL(location, baseUrl).pathname, '/dashboard');
});

test('favicon and Open Graph image metadata assets are available', async () => {
  const homeResponse = await fetch(`${baseUrl}/`);
  const homePage = await homeResponse.text();

  assert.ok(
    homePage.includes('rel="icon"'),
    'Favicon metadata is missing',
  );
  assert.ok(
    homePage.includes('property="og:image"'),
    'Open Graph image metadata is missing',
  );
  assert.ok(homePage.includes(`${baseUrl}/opengraph-image.png`));

  for (const assetPath of ['/favicon.ico', '/opengraph-image.png']) {
    const response = await fetch(`${baseUrl}${assetPath}`);

    assert.equal(response.status, 200, `${assetPath} should be available`);
    assert.match(
      response.headers.get('content-type') ?? '',
      /^image\//,
      `${assetPath} should be served as an image`,
    );
  }
});

test('existing invoices link to pre-populated edit forms', async () => {
  const invoicesResponse = await authenticatedFetch('/dashboard/invoices');
  const invoicesPage = await invoicesResponse.text();
  const editLink = invoicesPage.match(
    /href="(\/dashboard\/invoices\/[0-9a-f-]+\/edit)"/i,
  );

  assert.equal(invoicesResponse.status, 200);
  assert.ok(editLink, 'Invoice table should contain an edit link');

  const editResponse = await authenticatedFetch(editLink[1]);
  const editPage = await editResponse.text();

  assert.equal(editResponse.status, 200);
  assert.ok(editPage.includes('Edit Invoice'));
  assert.ok(
    editPage.includes('<title>Edit Invoice | Acme Dashboard</title>'),
  );
  assert.ok(editPage.includes('Choose customer'));
  assert.ok(editPage.includes('name="customerId"'));
  assert.ok(editPage.includes('name="amount"'));
});

test('create and edit forms associate their validation messages with controls', async () => {
  const createResponse = await authenticatedFetch('/dashboard/invoices/create');
  const createPage = await createResponse.text();
  const invoicesResponse = await authenticatedFetch('/dashboard/invoices');
  const invoicesPage = await invoicesResponse.text();
  const editLink = invoicesPage.match(
    /href="(\/dashboard\/invoices\/[0-9a-f-]+\/edit)"/i,
  );

  assert.equal(createResponse.status, 200);
  assert.ok(editLink, 'Invoice table should contain an edit link');

  const editResponse = await authenticatedFetch(editLink[1]);
  const editPage = await editResponse.text();

  assert.equal(editResponse.status, 200);

  for (const page of [createPage, editPage]) {
    for (const field of ['customer', 'amount', 'status']) {
      assert.ok(
        page.includes(`aria-describedby="${field}-error"`),
        `Missing error description for ${field}`,
      );
      assert.ok(
        page.includes(
          `id="${field}-error" aria-live="polite" aria-atomic="true"`,
        ),
        `Missing live validation message for ${field}`,
      );
    }

    assert.equal(
      (page.match(/aria-describedby="status-error"/g) ?? []).length,
      2,
      'Both status options should describe the status error',
    );
    assert.ok(page.includes('id="form-message" aria-live="polite"'));
  }
});

test('a missing invoice edit route returns 404', async () => {
  const response = await authenticatedFetch(
    '/dashboard/invoices/00000000-0000-4000-8000-000000000000/edit',
  );
  const page = await response.text();

  assert.equal(response.status, 404);
  assert.ok(page.includes('Could not find the requested invoice.'));
  assert.ok(page.includes('Go Back'));
});

test('invoice search filters rows and keeps the query in the search field', async () => {
  const response = await authenticatedFetch(
    `/dashboard/invoices?query=${encodeURIComponent('Lee Robinson')}`,
  );
  const page = await response.text();

  assert.equal(response.status, 200);
  assert.ok(page.includes('value="Lee Robinson"'));
  assert.ok(page.includes('Lee Robinson'));
  assert.ok(!page.includes('Evil Rabbit'));
});

test('invoice pagination keeps the search query in page links', async () => {
  const response = await authenticatedFetch('/dashboard/invoices?query=paid&page=2');
  const page = await response.text();

  assert.equal(response.status, 200);
  assert.ok(page.includes('value="paid"'));
  assert.ok(
    page.includes('href="/dashboard/invoices?query=paid&amp;page=1"'),
    'Pagination should preserve the search query when changing pages',
  );
});
