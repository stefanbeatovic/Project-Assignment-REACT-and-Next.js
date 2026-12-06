# ACME Financial Dashboard

A full-stack financial dashboard built with the Next.js Dashboard App course starter. It includes a public home page, sign-in, a protected dashboard, and database-backed invoice management.

## Live Demo

- **Deployed application:** [Open the ACME dashboard](https://acme-dashboard-rgjm.onrender.com/)
- **Demo video:** [Watch the project demo](https://laureauas-my.sharepoint.com/personal/stb00003_laurea_fi/_layouts/15/stream.aspx?uniqueId=3c9476af%2D948d%2D46bf%2Dab31%2Dc04757a05017&referrer=StreamWebApp%2EWeb&referrerScenario=AddressBarCopied%2Eview%2Ea9779600%2D975d%2D47fa%2Daaea%2D8baa6cf4bfb9)
- **GitHub repository:** [Project-Assignment-REACT-and-Next.js](https://github.com/stefanbeatovic/Project-Assignment-REACT-and-Next.js)

> The live application uses Render's free plan. It may take around 50 seconds or longer to respond after a period of inactivity.
> The demo video is hosted on SharePoint and may require a Laurea account to view.

## Assignment Requirements

- [x] Public home page.
- [x] Login page.
- [x] Dashboard pages protected by authentication.
- [x] Add, edit, and delete invoices.
- [x] PostgreSQL database connected to the application.
- [x] Application logic and data for a working demo website.
- [x] Deployed website ready to share.
- [x] Demo video recorded, uploaded, and linked.
- [x] Use the supplied styled components and follow Next.js conventions.

## Features

- Dashboard overview with revenue, summary cards, and recent invoices.
- Invoice list with search and pagination.
- Forms to create and edit invoices, and an option to delete them.
- The Customers route is intentionally a simple placeholder. Customer management was not added because the assignment specifically requires invoice management; customer records remain part of the database data used by invoices and the dashboard.
- Form validation, accessible error messages, and not-found handling.
- Authentication, protected dashboard routes, and sign-out.
- Responsive page layouts and page metadata.

## Technologies

- Next.js, React, and TypeScript
- Tailwind CSS
- PostgreSQL hosted by Supabase
- Auth.js and bcrypt
- Zod
- pnpm
- Render

## Run Locally

### Requirements

- Node.js 20.9 or newer.
- pnpm package manager.
- A PostgreSQL database set up with the tables and sample data used by the dashboard.

### Install pnpm

If pnpm is not installed, open a terminal and run:

```sh
npm install --global pnpm
```

Check that it is available:

```sh
pnpm --version
```

### Set up the database

The app expects an existing PostgreSQL database with the `users`, `customers`, `invoices`, and `revenue` tables and sample data. Creating `.env.local` does not create these tables or fill them with data.

For a new local database:

1. Create your own PostgreSQL database, for example with Supabase.
2. Follow the [Next.js course database setup](https://nextjs.org/learn/dashboard-app/setting-up-your-database#create-a-postgres-database) to create and seed the tables with sample data.
3. Use that database's connection string as `POSTGRES_URL` in `.env.local`.

Keep the database connection string private. Do not copy credentials from someone else's environment or commit them to the repository. Avoid putting private or real customer data in a public demo.

### First-time setup

1. Open a terminal in the folder containing this project's `package.json`.
2. Install the dependencies:

   ```sh
   pnpm install
   ```

3. Create a local environment file:

   macOS/Linux:

   ```sh
   cp .env.example .env.local
   ```

   Windows PowerShell:

   ```powershell
   Copy-Item .env.example .env.local
   ```

4. Open `.env.local` and set:
   - `POSTGRES_URL` to the connection string for the database set up above.
   - `AUTH_SECRET` to a new random value. Generate one with:

     ```sh
     node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
     ```

   Keep `.env.local` private. Do not commit or share its contents.

### Start the app

From the project folder, run:

```sh
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). If the terminal reports that port 3000 is already in use, use the alternate local URL it prints. Stop the development server by pressing **Ctrl+C** in the terminal.

### Demo login

The database includes this seeded sample account:

- **Email:** `user@nextmail.com`
- **Password:** `123456`

These are demo credentials only. Do not reuse the password for other accounts or enter private information into the public demo.

### Run tests and build

With the database connection configured, run:

```sh
pnpm test
pnpm build
```

The completed project passed all 14 route tests and a production build.

## Project Stages

All 16 stages of the Next.js Dashboard App course project are complete:

1. [x] Set up the local environment.
2. [x] Explore the starter project, folders, sample data, and TypeScript types.
3. [x] Style the application with CSS and Tailwind.
4. [x] Optimize fonts and images.
5. [x] Create layouts and pages.
6. [x] Add page navigation.
7. [x] Connect the PostgreSQL database.
8. [x] Fetch and display database data.
9. [x] Use static and dynamic rendering.
10. [x] Stream page sections with loading placeholders.
11. [x] Add invoice search and pagination.
12. [x] Add invoice creation, editing, and deletion.
13. [x] Handle application errors.
14. [x] Improve form accessibility.
15. [x] Add authentication.
16. [x] Add page metadata.

## Deployment

The application is deployed as a Render **Web Service** because it uses server-rendered pages, authentication, server actions, and a database. The production service needs the following environment variables in Render:

- `POSTGRES_URL`
- `AUTH_SECRET`
- `AUTH_URL`
- `NEXT_PUBLIC_SITE_URL`

Use the deployed application's URL for `AUTH_URL` and `NEXT_PUBLIC_SITE_URL`. Never add secrets to the repository or share them publicly.

## Course Resources

- [Next.js Dashboard App course](https://nextjs.org/learn/dashboard-app)
- [React Foundations course](https://nextjs.org/learn/react-foundations)
- [Render's Next.js deployment guide](https://render.com/docs/deploy-nextjs-app)

## AI Assistance

GitHub Copilot in VS Code was used as an AI assistant to help understand the assignment and code, review and implement changes, troubleshoot testing and deployment, and prepare project documentation. The student reviewed the suggestions, ran tests and builds, and made the final decisions about the project.
