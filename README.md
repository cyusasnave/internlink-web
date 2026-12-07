# UR InternLink Web

> **Human-Centred Design course project** · School of ICT, University of Rwanda. See [How we designed it](#human-centred-design) below and the in-app page at `/about`.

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
docker build --build-arg NEXT_PUBLIC_WS_URL=ws://localhost:8080/ws -t internlink-web .
docker run -p 3000:3000 -e API_URL=http://host.docker.internal:8080 internlink-web
```

The browser only talks to this app: `/api/*` is forwarded to the API by `src/app/api/[...path]/route.ts`, so there is no cross-origin setup. Only live updates connect straight to the API's WebSocket, so the API's `CORS_ALLOWED_ORIGINS` must still include this app's address.

## Environment variables

| Variable | Default | What it does |
| --- | --- | --- |
| `API_URL` | `http://localhost:8080` | Address of the API, as this app's server reaches it (read at runtime). |
| `NEXT_PUBLIC_WS_URL` | `ws://localhost:8080/ws` | WebSocket for live chat and notifications, as the browser reaches it (baked in at build). |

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

## Human-centred design

UR InternLink was built for the **Human-Centred Design course** at the School of ICT, University of Rwanda. It follows the process in ISO 9241-210 (understand the context of use, specify requirements, design, evaluate with users, repeat) and was checked against Nielsen's ten usability heuristics, WCAG 2.2 level AA, and Apple's Human Interface Guidelines (applied to the web).

**Who it is for and where.** School of ICT students, mostly on phones and often on costly mobile data; company recruiters at a desk; the internship office. This drove a phone-first layout, light pages, pick lists instead of typing, and English and French.

| Principle | Where it shows in the app |
| --- | --- |
| Visibility of system status | Status tracker on each application, live notifications, "Saving… / Saved" on the profile, an offline notice |
| Match with the real world | Students' and recruiters' own words, Rwandan districts, RWF, English and French |
| User control and freedom | Undo after removing from My list, withdrawing, closing an internship or deleting an announcement; Back links |
| Consistency and standards | One design system; an action keeps its name through a flow ("Review and send" → "2 applications sent"); a Help link in the same place on every screen (WCAG 3.2.6) |
| Error prevention | Pick lists, inline checks, a warning before leaving unsaved changes, confirmation on the page instead of pop-ups |
| Recognition rather than recall | Skills, districts, departments and years are chosen from lists; one profile fills every application |
| Flexibility and efficiency | Send many applications at once, filters, search, keyboard use |
| Aesthetic and minimalist design | One primary action per screen, at most four colours, seven or fewer menu items, at most five tabs on phones |
| Recover from errors | Messages say what happened and how to fix it ("Student numbers have 9 digits. You typed 8.") |
| Help and documentation | Hints under fields, Get help link, read-aloud audio guide |

**Accessibility and responsiveness (WCAG 2.2 AA + HIG).** Text contrast ≥ 4.5:1 and 16 px body text; touch targets ≥ 44 × 44 px on touch screens and ≥ 24 px everywhere; visible keyboard focus that is never hidden behind sticky bars; status always shown with an icon and a word; show/hide on password fields; reduced motion and reduced transparency respected. Layouts were checked at 375, 768, 1024, 1280, 1440 and 1920 px for every role: phones get a bottom tab bar within thumb reach and an account menu, tablets and laptops get a sidebar, wide screens keep a readable content width, and tables drop secondary columns instead of overflowing.
