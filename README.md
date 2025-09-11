# Fleet Vehicle Booking

This project was created with [Better-T-Stack](https://github.com/AmanVarshney01/create-better-t-stack), a modern TypeScript stack that combines React, TanStack Start, Convex, and more.

## Features

- **TypeScript** - For type safety and improved developer experience
- **TanStack Start** - SSR framework with TanStack Router
- **TailwindCSS** - Utility-first CSS for rapid UI development
- **shadcn/ui** - Reusable UI components
- **Convex** - Reactive backend-as-a-service platform
- **Husky** - Git hooks for code quality

## Getting Started

First, install the dependencies:

```bash
bun install
```

## Convex Setup

This project uses Convex as a backend. You'll need to set up Convex before running the app:

```bash
bun dev:setup
```

Follow the prompts to create a new Convex project and connect it to your application.

Then, run the development server:

```bash
bun dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser to see the web application.
Your app will connect to the Convex cloud backend automatically.




## Deployment (Alchemy)
- Web dev: cd apps/web && bun dev
- Web deploy: cd apps/web && bun deploy
- Web destroy: cd apps/web && bun destroy


## Project Structure

```
floclok/
├── apps/
│   ├── web/         # Frontend application (React + TanStack Start)
├── packages/
│   └── backend/     # Convex backend functions and schema
```

## Available Scripts

- `bun dev`: Start all applications in development mode
- `bun build`: Build all applications
- `bun dev:web`: Start only the web application
- `bun dev:setup`: Setup and configure your Convex project
- `bun check-types`: Check TypeScript types across all apps

---

## Fleet Booking (Demo) — Quick Start

**Stack**: Bun • TanStack Start • Convex

### Demo Accounts
- **Admin** — `admin@example.com` *(select from user switcher)*
- **Approver L1** — `approver1@example.com`
- **Approver L2** — `approver2@example.com`

> This demo uses an **impersonate user switcher** in the header (no passwords). Pick a user to act as.

### Run locally
```bash
bun install
bun run dev:setup          # initialize Convex project (first time)
bun run dev                # start web (3001) + convex dev
# seed demo data in Convex shell (one-time):
#   npx convex dev (already running) -> open Functions → Run api.users.seedDemo in dashboard
```

### How to use

1. In header, choose **Admin**.
2. **Bookings → New**: pick region, vehicle, driver, set Start/End, Purpose, **choose ≥2 approvers** (ordered), Submit.
3. Switch to **Approver 1**: Approvals → Approve/Reject (add note).
4. Then **Approver 2** decides. If both approve → status **approved**.
5. **Reports**: choose period → **Export Excel** to download `.xlsx`.
6. Activity logs are recorded for create/submit/approve/reject/cancel/export.

### Tech versions

* **Bun** 1.x
* **TanStack Start** (React 19)
* **Convex** 1.25
* Excel export: **xlsx**
