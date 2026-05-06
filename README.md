# FlyGamma

FlyGamma is being rebuilt as a production-shaped travel platform with:

- `Next.js` for the web app and Node.js backend routes
- `TypeScript` for safer application code
- `Prisma ORM` for data access
- `PostgreSQL` for the primary database
- `Tailwind CSS` for the current marketing UI

## Current status

The project now has a professional application foundation in place while keeping the existing landing-page design intact. The next feature implementation step is the real flight-tracking flow powered by `aviationstack`.

## Stack choices

- Backend runtime: Node.js via Next.js server routes and server components
- ORM: Prisma ORM (free to use)
- Database: PostgreSQL
- Low-cost managed database options: Supabase Free, Neon Free, or Prisma Postgres Free

## Local development

1. Install dependencies:

```bash
npm install
```

2. Copy environment variables:

```bash
cp .env.example .env
```

3. Add values for:

- `DATABASE_URL`
- `AVIATIONSTACK_API_KEY`

4. Generate the Prisma client:

```bash
npm run db:generate
```

5. Start the development server:

```bash
npm run dev
```

## Scripts

- `npm run dev` starts Next.js locally
- `npm run build` creates the production build
- `npm run start` runs the production server
- `npm run lint` runs ESLint
- `npm run db:generate` generates the Prisma client
- `npm run db:push` pushes the Prisma schema to the connected database

## Project structure

- `app/` Next.js app router pages and route handlers
- `components/` UI components
- `lib/db/` Prisma client setup
- `lib/env.ts` server environment validation
- `lib/integrations/` external provider integrations
- `prisma/` database schema

## Architecture direction

The build strategy is:

1. Establish the full app foundation first.
2. Keep the current landing page stable during migration.
3. Add flight tracking as the first real product feature.
4. Add affiliations after tracking is stable and well-structured.
