# Project Assignment: React and Next.js

This project follows the [Next.js Dashboard App course](https://nextjs.org/learn/dashboard-app). This README collects the assignment requirements and project progress in one place.

## Assignment requirements

Build a simplified financial dashboard using the ACME Next.js project template. The finished application should include:

- [x] A public home page.
- [x] A login page.
- [x] Dashboard pages protected by authentication.
- [x] The ability to add, edit, and delete invoices.
- [x] A database connected to the application.
- [x] Application logic and data so the demo website works, not just a static design.
- [ ] A deployed website that is ready to share.

The assignment also asks us to use the pre-styled components and follow Next.js conventions and patterns.

## Run the app locally

### What you need

- Node.js 20.9 or newer.
- pnpm. If it is not installed, install Node.js first, then run `npm install --global pnpm`.
- A PostgreSQL database connection. This project uses the Supabase database set up in Stage 7.

### First-time setup

1. Open a terminal in this project folder, the one containing `package.json`.
2. Install the project packages:

   ```sh
   pnpm install
   ```

3. Create your local environment file:

   macOS/Linux:

   ```sh
   cp .env.example .env.local
   ```

   Windows PowerShell:

   ```powershell
   Copy-Item .env.example .env.local
   ```

4. Open `.env.local` in a text editor and set:
   - `POSTGRES_URL` to your PostgreSQL connection string from Supabase. The dashboard needs this database and its seeded sample data.
   - `AUTH_SECRET` to a new random value. You can generate one by running `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"` in a terminal and copying its output.
   - Leave `AUTH_URL` and `NEXT_PUBLIC_SITE_URL` at their local defaults unless you changed the port.

   Keep `.env.local` private; never commit or share its contents.

### Start the app

From the project folder, run:

```sh
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. If port 3000 is already in use, Next.js will print the alternate local URL in the terminal. Use the [demo login](#local-demo-login) to sign in and open the dashboard.

To stop the development server, return to the terminal and press **Ctrl+C**.

### Run the checks

With the database connection set up, you can run the test suite and production build:

```sh
pnpm test
pnpm build
```

## Project stages

We will do one stage at a time, explain and test the work, and update this README. Changes will be committed and pushed when requested.

1. [x] Set up the local environment, install the course starter, run the app, and push the initial commit.
2. [x] Getting Started: explore the project folders, placeholder data, and TypeScript types.
3. [x] CSS Styling.
4. [x] Optimizing Fonts and Images.
5. [x] Creating Layouts and Pages.
6. [x] Navigating Between Pages.
7. [x] Setting Up the Database.
8. [x] Fetching Data.
9. [x] Static and Dynamic Rendering.
10. [x] Streaming.
11. [x] Adding Search and Pagination.
12. [x] Mutating Data.
13. [x] Handling Errors.
14. [x] Improving Accessibility.
15. [x] Adding Authentication.
16. [x] Adding Metadata.

Stage 1 is complete in commit `4bed49a`. The app has already been scaffolded and run, so Stage 2 built on that setup by exploring the starter structure and data instead of creating the app again.

Stage 2 is complete. No feature code was changed; this stage was about understanding the starter before building on it.

Stage 3 is complete. Tailwind is connected through `app/ui/global.css`, and the stylesheet is imported in the root layout. The existing invoice status component already demonstrates conditional Tailwind classes with `clsx`.

Stage 4 is complete. The landing page now displays the provided desktop and mobile dashboard previews with Next.js `Image`, switching between them at the medium breakpoint. The ACME logo is visible in the header. The shared Inter and Lusitana fonts are loaded through `next/font/google` with the Latin subset and required Lusitana weights.

Stage 5 is complete. The dashboard now has a shared layout with the existing side navigation, plus placeholder pages for the dashboard overview, invoices, and customers. The pages are intentionally simple at this stage; later stages add navigation and real data.

Stage 6 is complete. Dashboard navigation uses Next.js `Link` for client-side page changes. The current section is highlighted with `usePathname`, and the active link is identified with `aria-current`.

Stage 7 is complete. A Supabase PostgreSQL project is connected through the local `POSTGRES_URL` environment variable. The sample users, customers, invoices, and revenue were seeded and verified. The one-time seed route was removed after setup.

Stage 8 is complete. The dashboard overview now fetches revenue, the five latest invoices, and summary-card totals from PostgreSQL using server components. The existing card query runs its three SQL statements in parallel with `Promise.all`. All four route smoke tests and the production build passed.

Stage 9 is complete. The dashboard uses Next.js `connection()` so its database-backed content is rendered at request time instead of being fixed at build time. A three-second revenue delay and log messages run only in development to demonstrate how a slow request blocks the page.

Stage 10 is complete. The dashboard overview now streams its cards, revenue chart, and latest invoices behind separate Suspense boundaries with matching skeletons. The overview's route-group loading page is isolated from the invoices and customers pages. All four route tests and the production build passed, and a live stream check confirmed the skeleton appears before the delayed revenue data.

Stage 11 is complete. The invoices page now reads search and page values from URL search parameters, filters invoice rows through the existing PostgreSQL query, and paginates six results at a time. Search updates are debounced and reset pagination to page 1; pagination links preserve the search query. The invoice table streams behind its existing skeleton, and route tests cover filtering and query-preserving page links.

Stage 12 is complete. Invoice creation, editing, and deletion now use React Server Actions with Zod validation and parameterized PostgreSQL queries. The create and edit routes reuse the existing forms and breadcrumbs; successful mutations refresh the invoice list and dashboard overview, and missing edit/delete records are surfaced explicitly. A temporary invoice was created, edited, and deleted in the browser to verify the full flow, then removed from the database.

Stage 13 is complete. Database failures in invoice Server Actions are logged and surfaced as safe errors, and the invoice route has a retryable error boundary. Missing invoices display a dedicated 404 page instead of the generic error UI. All nine route tests and the production build passed; a browser check confirmed a rejected invoice action shows the safe retry UI without writing data.

Stage 14 is complete. Invoice creation and editing now return server-side Zod validation errors through React's `useActionState`. Field errors are announced through live regions and associated with their controls using ARIA descriptions and invalid states. All ten route tests and the production build passed, and browser checks confirmed invalid create and edit submissions show accessible errors without changing invoice data. The tutorial's optional ESLint accessibility setup was skipped to avoid refreshing the existing dependency versions.

Stage 15 is complete. Auth.js Credentials authentication now checks submitted credentials against the existing PostgreSQL users table, validates them with Zod, and compares passwords with bcrypt. Dashboard routes redirect unauthenticated visitors to `/login`; the public home page remains accessible, and signed-in users are redirected from the login page to the dashboard. The SideNav sign-out button now clears the session and returns to the home page. All 13 route tests and the production build passed. Browser checks verified a successful login, an invalid-password error, and sign-out. `AUTH_SECRET` is configured only in the ignored local `.env.local` file; no secret is committed.

### Local demo login

Use the seeded sample account to test the app locally:

- Email/username: `user@nextmail.com`
- Password: `123456`

These are tutorial/demo credentials only. Do not use them in production or on a publicly accessible deployment.

Stage 16 is complete. The root layout now provides a shared title template and page description, and each application page has a route-specific title. The favicon and Open Graph image use Next.js file-based metadata conventions from the `app/` directory. `NEXT_PUBLIC_SITE_URL` configures the Open Graph base URL and defaults to `http://localhost:3000`; set it to the deployed app's origin before publishing. All 14 route tests and the production build passed.

## Final submission tasks

- [x] Test the completed application.
- [ ] Deploy the application on Render and replace the URL placeholder below.
- [ ] Complete the project report and record the demo video.

## Planned deployment

Yes, Render supports Next.js applications. This project needs a Render **Web Service**, not a Static Site, because it uses server-side rendering, authentication, Server Actions, and a database connection. See Render's [Next.js deployment guide](https://render.com/docs/deploy-nextjs-app).

- **Render URL:** `https://your-service-name.onrender.com` *(replace this placeholder after deployment)*
- **Build:** install dependencies with pnpm, then run `pnpm build`.
- **Start:** `pnpm start`.
- **Environment variables:** configure `POSTGRES_URL`, `AUTH_SECRET`, `AUTH_URL`, and `NEXT_PUBLIC_SITE_URL` in the Render service settings. Use the deployed service URL for `AUTH_URL` and `NEXT_PUBLIC_SITE_URL`.

## What to submit

Submit a project report using the provided report template. It asks for:

- [ ] Project overview.
- [ ] Technologies and key features.
- [ ] Application design and structure.
- [ ] Reflection on the work and learning (including what went well, what could improve, what was learned, and a self-assessment score).
- [ ] Feedback on the course and teaching.
- [ ] An honest description of whether AI tools were used, which tools, and how and why they were used.
- [ ] References.
- [ ] Links to the deployed application, GitHub repository, and project demo video.

The assignment page lists the deadline as **December 9 at 11:59 PM**. It says late submissions receive a 10-point deduction and submissions more than one week late receive no grade. Check Canvas for any updates.

## Notes for the report

- The project uses Next.js, React, and TypeScript.
- The starter includes example pages, UI components, and placeholder data.
- `app/` contains the routes and root layout; `app/ui/` contains reusable screen components; `app/lib/` contains data, types, and helper functions.
- `app/lib/placeholder-data.ts` contains sample users, customers, invoices, and revenue. `app/lib/definitions.ts` describes their TypeScript shapes.
- `app/lib/data.ts` contains database queries and uses `POSTGRES_URL`, configured locally in the ignored `.env.local` file during Stage 7.
- The root page in `app/page.tsx` is an early landing-page version; later stages add its logo and hero image and build the dashboard pages.
- Installed the starter dependencies with pnpm and checked the local app at [http://localhost:3000](http://localhost:3000).
- Stage 3 used Tailwind CSS and global styles from `app/ui/global.css`, imported once in the root layout.
- Stage 3 verified the project with `pnpm build` and the local development server; the home page returned HTTP 200.
- Stage 3 learned about conditional Tailwind classes and the difference between global CSS and component-specific utility classes.
- Stage 3 also established the shared font configuration in `app/ui/fonts.ts`, so components can use Inter and Lusitana consistently.
- Stage 4 used `next/image` to serve responsive desktop/mobile hero images and `next/font/google` to load only the Latin font subset. The provided image dimensions preserve their proportions, and meaningful alt text describes each preview.
- Stage 4 verified with a production build and a successful local home-page response.
- Stage 5 uses Next.js nested folders to create `/dashboard`, `/dashboard/invoices`, and `/dashboard/customers`. The dashboard layout is shared by all three routes, so the existing side navigation appears consistently.
- Stage 5 adds route smoke tests with Node's built-in test runner, so no additional test packages are required. All four route checks passed, and `pnpm build` completed successfully.
- Stage 6 replaced the dashboard navigation's standard anchors with Next.js `Link` components. `usePathname` highlights the active page, and the active link receives `aria-current="page"`.
- Stage 6 passed the route tests and production build. I also used the local browser to navigate to Invoices and verify that the page heading, active styling, and `aria-current` update correctly.
- Stage 7 connected the app to Supabase-hosted PostgreSQL using `POSTGRES_URL` in the ignored local `.env.local` file. The database connection test passed; seeding created 1 user, 6 customers, 13 invoices, and 12 revenue rows. Automatic Data API exposure for new tables was disabled before seeding, and the seed route was removed after its one-time use.
- Stage 8 uses async server components to fetch the dashboard's revenue chart, latest five invoices, and four summary cards from PostgreSQL. SQL aggregation keeps the card queries focused, and `Promise.all` runs those independent card queries in parallel. The route smoke test checks that the overview content and five invoice images render; all four route tests and the production build passed.
- Stage 9 uses Next.js `connection()` to opt the dashboard out of build-time prerendering, so its PostgreSQL queries run for each request. The revenue query has an intentional three-second development-only delay with console messages to demonstrate how a slow request blocks the page; production is not delayed. The production build marks `/dashboard` as dynamically rendered.
- Stage 10 streams the dashboard overview using component-level Suspense fallbacks for its cards, revenue chart, and latest invoices. The page-level `loading.tsx` and dashboard page live in a route group so invoices and customers don't inherit the dashboard loading skeleton. All four route tests and the production build passed; the live stream check confirmed the fallback appears before the slow revenue request completes.
- Stage 11 uses URL search parameters to keep invoice search and pagination shareable and bookmarkable. The client search input uses Next.js navigation hooks and a 300 ms debounce, while the server page reads the search parameters and calls the existing filtered-invoice and page-count database queries. The table remains a server component and streams behind `InvoicesTableSkeleton`. Tests cover the invoices page, query filtering, and pagination links retaining the active search query.
- Stage 12 uses Server Actions to create, update, and delete invoices in PostgreSQL. Zod validates customer IDs, statuses, and amounts; amounts are stored in cents, and parameterized queries avoid building SQL from user input. Successful writes revalidate the invoice list and dashboard totals/latest invoices; the existing forms and breadcrumb components are reused. The route tests verify the create form and that existing invoices open pre-populated edit forms, while a missing invoice route returns 404. A browser check exercised the complete create/edit/delete flow with a temporary invoice and confirmed it was removed afterward.
- Stage 13 catches database failures from invoice mutations, logs the underlying error on the server, and throws a safe message for the invoice route error boundary. The boundary offers a retry action, while an unknown invoice ID renders a dedicated 404 page with a link back to the invoice list. All nine route tests and the production build passed; a browser check confirmed the retry UI appears after a rejected invoice action without writing data.
- Stage 14 uses `useActionState` with server-side Zod `safeParse` validation for both create and edit forms. Field errors are linked to inputs with `aria-describedby`, reflected with `aria-invalid`, and announced via `aria-live`; database failures return a safe form-level message while still being logged server-side. The optional `eslint-plugin-jsx-a11y` setup was not added, keeping the existing dependency versions intact. All ten route tests and the production build passed, and browser checks confirmed invalid submissions show the field errors without changing database records.
- Stage 15 uses Auth.js with a Credentials provider, Zod input checks, bcrypt password comparison, and the existing PostgreSQL `users` table. An Edge-safe authorization config protects `/dashboard` and its descendants while leaving `/` public. The login form reports failed credentials accessibly, and the SideNav sign-out action returns users to the public home page. Route tests cover login/home availability, authenticated dashboard pages, and both redirect cases; browser checks verified successful and unsuccessful login plus sign-out. The local `AUTH_SECRET` is kept out of source control.
- Stage 16 adds a shared title template and description in the root layout, with specific titles for login, dashboard, invoice, and customer pages. The existing favicon and Open Graph image were moved into `app/` so Next.js includes them in generated metadata. `NEXT_PUBLIC_SITE_URL` controls the metadata base; it defaults to localhost for development and should be set to the deployed origin before launch. The route suite checks page titles, descriptions, metadata tags, and image endpoints.
- Pushed the initial project to GitHub in commit `4bed49a`.
- Add short notes here as each stage is completed, including what I learned and any problems I solved.

## Course links

- [React Foundations](https://nextjs.org/learn/react-foundations)
- [Next.js Dashboard App](https://nextjs.org/learn/dashboard-app)

## AI assistance disclaimer

The student is the main author of this assignment and made the final decisions about the code and content. AI assistance was used to help understand the requirements, review the implementation, troubleshoot deployment, and improve the documentation. AI also helped with writing down what was done and kept track of the project stages, what was later used for the report writing.