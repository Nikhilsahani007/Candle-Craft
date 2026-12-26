# CandleCraft

An interactive trading academy. Don't just learn trading. Practice it.

This is the Phase 1 foundation: the website shell, accounts, and the admin panel. It is one
[Next.js](https://nextjs.org) app with [Payload](https://payloadcms.com) as the admin panel,
[Better Auth](https://better-auth.com) for sign-in, and Postgres.

## Run it on your computer

You need Node 22, pnpm and a Postgres database.

```sh
pnpm install
cp .env.example .env     # then fill in DATABASE_URL and the two secrets
pnpm db:migrate          # creates the tables
pnpm dev                 # http://localhost:3000
```

Without `SMTP_URL`, emails such as "confirm your email" are printed in the terminal.

## Get into the admin panel

1. Sign up on the site and confirm your email.
2. Run `pnpm staff:grant you@example.com admin`.
3. Open `/admin`. It asks you to set up two-step login once.

After that, admins can change other people's roles and plans under Members. Editors can manage
content but not people.

## Access rules

- Accounts, passwords and sessions are in the `auth_*` tables. Roles and plans are in `users`.
- Staff rights apply only to a session opened with a password and a code. Google sign-in skips the
  code, so it never opens the admin panel.
- `src/lib/access.ts` decides who may open free and premium content.

## Change the database

The database only changes through the files in `src/migrations`.

- After changing a collection or global: `pnpm db:migration <name>`, then `pnpm generate`.
- After changing tables in `src/lib/auth.ts`: write the migration by hand. A test fails until the
  tables match.

Run `pnpm db:migrate` on each deployment before the new version starts.

## Tests

```sh
pnpm test                       # rules and accounts; set TEST_DATABASE_URL
pnpm build && pnpm test:e2e     # whole journeys in a browser; set E2E_DATABASE_URL
```

Both databases must exist and are only for tests.
