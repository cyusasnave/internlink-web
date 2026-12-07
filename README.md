# UR InternLink Web

Next.js frontend for **UR InternLink**. It connects School of ICT students at the University of Rwanda with companies offering ICT internships: one profile, many applications, and every status in one place.

The API lives in [internlink-api](https://github.com/cyusasnave/internlink-api) and must be running for the app to work.

## Stack

Next.js 15 (App Router), React 19, TypeScript, and Tailwind CSS on top of the UR InternLink design system (`src/styles/tokens.css` and `src/styles/ds.css`, ported from the design system's tokens and `ui-`/`lp-`/`au-` classes). Icons are Lucide; live chat and notifications use STOMP over WebSocket.

## Run it locally

You need Node 20+.

```bash
cp .env.example .env.local   # point NEXT_PUBLIC_API_URL at the API
npm install
npm run dev                  # http://localhost:3000
```

For a production build: `npm run build && npm start`. With Docker:

```bash
docker build --build-arg NEXT_PUBLIC_API_URL=http://localhost:8080 -t internlink-web .
docker run -p 3000:3000 internlink-web
```

`NEXT_PUBLIC_API_URL` is baked into the build, so rebuild when it changes. The API's `CORS_ALLOWED_ORIGINS` must include this app's address.

## Environment variables

| Variable | Default | What it does |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8080` | Address of the API, as the browser reaches it. WebSocket uses the same host (`ws://…/ws`). |

## What is in it

- **Public**: landing page, internship search with filters (district, pay, duration, work mode, skills) and internship pages, sign in, create account (student or company), password reset and email confirmation.
- **Student** (`/student`): home with recommendations by skill match, Find internships (with Saved), My list and *Review and send*, My applications with the status tracker, withdraw with Undo, Messages, a four-step profile (Personal, Academic, Skills, CV) that saves as you type, and Settings.
- **Company** (`/company`): home, internships (post, edit, close and reopen), applicants with shortlist stars, application page (schedule interview, accept, decline, open CV), Messages, company profile with logo, and Settings.
- **Internship office and super admin** (`/manage`): dashboard, company verification, students, internships, applications, announcements and CSV reports. Super admins also get Users (staff accounts, turn accounts on and off, roles) and the Audit log.
- **Everywhere**: English and French (switch in the top bar or Settings; the choice is saved to the account and used in emails), live notifications, and a "Read this page aloud" audio guide that uses the browser's voice.

## Translations

The English text in the code is the key; French lives in `src/lib/fr.ts`. After adding text with `t("…")`, add its French version there. `npm run check:i18n` lists anything missing, and CI runs it.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server on port 3000 |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |
| `npm run check:i18n` | Checks that every string has French text |
