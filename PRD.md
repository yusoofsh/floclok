# PRD — Fleet Vehicle Booking

## 0) Repo baseline (what you already have)

```
apps/web/ (TanStack Start + Vite + Tailwind 4)
  src/router.tsx (Convex React client wired via @convex-dev/react-query)
  src/routes/__root.tsx, index.tsx (home), todos.tsx (example)
packages/backend/convex/ (Convex)
  schema.ts (currently: todos table)
  todos.ts, healthCheck.ts (examples)
```

Deploy helpers: **alchemy + Cloudflare module** plumbing is present (keep it). TanStack Start can target multiple runtimes; current config aims at Cloudflare Module. ([TanStack][1])

---

## 1) Product goals & roles (unchanged)

* **Admin**: CRUD master (region/vehicle/driver), create booking, pick driver & **≥2 approver levels**, submit/cancel, dashboard, reports (Excel).
* **Approver**: See tasks at their level, **approve/reject** with note.
* **Constraints**: No double-booking (vehicle/driver overlap). Approval is **sequential**. Timezone **Asia/Jakarta**.

---

## 2) Navigation & screens (TanStack Start routes)

Add these file routes under `apps/web/src/routes`:

* `/` — Dashboard (charts: usage/time, top vehicles)
* `/bookings` — list
* `/bookings/new` — create & submit
* `/bookings/$id` — detail + approval timeline
* `/approvals` — approver inbox (only items at user’s current level)
* `/reports` — filters + **Export Excel**

> Keep your `todos` as a smoke test; remove later if desired.

**Responsive UX**: simple tables/cards; sticky primary actions on mobile; form validation; empty states.

---

## 3) Data model (Convex physical model)

Update `packages/backend/convex/schema.ts` to add:

* `regions { name, code }`
* `vehicles { regionId, plateNumber (unique index), type("passenger"|"cargo"), ownership("company"|"rented"), vendorName?, brand?, model?, fuelType?, capacity?, serviceIntervalKm?, nextServiceOdometer?, nextServiceDate?, status("active"|"maintenance"|"inactive") }`
* `drivers { regionId, name, phone, licenseNumber, status("active"|"inactive") }`
* `users { name, email, role("admin"|"approver"), regionId? }` *(demo/impersonate or wire real auth later)*
* `bookings { code, regionId, vehicleId, driverId, requestedBy, startAt number(ms), endAt number(ms), origin?, destination?, purpose, passengersCount?, status("draft"|"pending"|"approved"|"rejected"|"cancelled"|"completed"), currentLevel number }`

  * Indexes: `by_vehicle_start(vehicleId,startAt)`, `by_driver_start(driverId,startAt)`
* `bookingApprovals { bookingId, level, approverId, status("pending"|"approved"|"rejected"), note?, decidedAt? }`

  * Index: `by_booking_level(bookingId,level)`
* `activityLogs { module, refId?, userId?, action, beforeData?, afterData?, ua?, ip?, at number }`

Why Convex tables/queries/mutations/actions: that’s the prescribed building model (queries for reads, mutations for writes, **actions** for Node/third-party/file work). ([Convex Developer Hub][2])

---

## 4) Core business rules

1. **≥2 approver levels** required to submit.
2. **Sequential** approvals: only current level can decide; when last level approves → booking becomes **approved**.
3. **No overlap** for vehicle **or** driver against `pending|approved` bookings where ranges intersect.
4. Status flow: `draft → pending(L1..N) → approved → completed` or `rejected/cancelled`.
5. **Auto-complete**: cron turns `approved` into `completed` when `endAt` has passed. (Use **Convex cron**.) ([Convex Developer Hub][4])

---

## 5) Activity diagram (booking & approval)

```mermaid
flowchart TD
  A[Admin creates Draft] --> B[Fill vehicle, driver, time, purpose, approvers ≥2]
  B --> C{Overlap checks for vehicle & driver}
  C -- fail --> Cx[Fix inputs]
  C -- ok --> D[Submit → pending L1; currentLevel=1]
  D --> E{Approver L1 decides}
  E -- Reject --> R[Status: rejected + log]
  E -- Approve --> F{Next level exists?}
  F -- Yes --> G[currentLevel++ → pending next]
  G --> E
  F -- No --> H[Status: approved + log]
  H --> I[Cron marks completed after endAt]
```

---

## 6) Backend API (Convex) — files & functions

Create new modules under `packages/backend/convex`:

### Masters

* **`masters.ts`**: `regions()`, `vehicles({regionId?})`, `drivers({regionId?})` (queries)

### Users (demo)

* **`users.ts`**: `list()` (for user switcher/assignee), plus a `seedDemo()` mutation to populate regions/users/vehicles/drivers quickly.

### Bookings

* **`bookings.ts`**

  * `list(filters)` (query)
  * `detail({id})` (query → booking + approvals)
  * `createDraft({asUserId, payload})` (mutation) — re-check overlaps
  * `setApprovers({asUserId, bookingId, approverIds[]})` (mutation) — enforce ≥2
  * `submit({asUserId, bookingId})` (mutation) — set `pending` & `currentLevel=1`
  * `cancel({asUserId, bookingId})` (mutation) — if not final

> Reads/writes are via **queries/mutations**; use Convex patterns. ([Convex Developer Hub][2])

### Approvals

* **`approvals.ts`**

  * `myInbox({asUserId})` (query) — pending approvals where `currentLevel == level`
  * `decide({asUserId, bookingApprovalId, decision, note?})` (mutation)

### Reports

* **`reports.ts`**

  * `search({from,to,regionId?,vehicleId?,status?})` (query)
  * `exportXlsx({...})` (**action**) → build workbook with **SheetJS** (`XLSX.write(wb, {type:"buffer", bookType:"xlsx"})`), store via **Convex Storage**, return `url`. ([docs.sheetjs.com][3])

> Use **Actions** for Node/file work (Excel) and to call back into queries/mutations as needed. ([Convex Developer Hub][5])

### Activity log

* **`activity.ts`** — `log({...})` (mutation).
  Wrap important mutations with an audit write.

### Cron

* **`crons.ts`** — `completeExpiredApprovedBookings` (mutation) scheduled to run every 30–60 minutes via Convex cron UI/config. ([Convex Developer Hub][4])

---

## 7) Frontend (TanStack Start) — routes & wiring

Create these routes in `apps/web/src/routes`:

* **`/bookings/index.tsx`** — table of bookings (link to detail)
* **`/bookings/new.tsx`** — form: region → vehicle/driver (filtered), start/end, purpose, destination, passengers, **multi-select approvers** (ordered), **Submit** → calls `createDraft` → `setApprovers` → `submit`.
* **`/bookings/$id.tsx`** — details & approval timeline
* **`/approvals/index.tsx`** — approver inbox; approve/reject with note
* **`/reports/index.tsx`** — filters + **Export Excel** (opens returned storage URL)

Keep the existing `ConvexQueryClient` + React Query glue in `router.tsx`; it’s consistent with TanStack + Convex patterns. ([TanStack][1])

**User switching (demo)**: add a small header dropdown to pick one of the seeded users (impersonation). Replace later with real auth; Convex supports auth integrations, but actions/queries/mutations structure remains identical. ([Convex Developer Hub][2])

---

## 8) Validation rules (server-side)

* **Overlap**: For both `vehicleId` and `driverId`, query by `...by_*_start` index with `startAt < newEndAt`, then filter where `endAt > newStartAt` for statuses in `["pending","approved"]`.
* **Approver list**: enforce unique IDs, length ≥ 2, levels are 1..N.
* **Submit** only allowed from `draft`. **Cancel** disallowed once `approved|completed|rejected`.

---

## 9) Dashboard KPIs (initial)

* **Usage series**: bookings count grouped by day/week between `{from,to}`.
* **Top vehicles**: by booking count/duration, top 5.
  Implement as Convex **queries** feeding simple charts.

---

## 10) Logs / audit trail

Every mutation/action should write to `activityLogs`:
`module` (`booking|approval|master|report`), `action` (`created|set_approvers|submitted|approved|rejected|cancelled|export`), `refId`, `userId`, `beforeData/afterData`, `ua`, `ip`, `at`.

---

## 11) Reporting & Excel

* Columns (first pass): `Kode, Tgl Mulai, Tgl Selesai, Region, Kendaraan, Driver, Tujuan, Status, Level Aktif`.
* Implementation: in `reports.exportXlsx` **action**, build workbook with **SheetJS** (`XLSX.write(wb, { type: "buffer", bookType: "xlsx" })`), store to Convex storage, return file URL via `storage.getUrl(id)`. ([docs.sheetjs.com][3])

---

## 12) Acceptance criteria (UAT)

1. Booking with <2 approvers → **blocked** at submit (message shown).
2. Overlap (vehicle or driver) with `pending|approved` → **blocked**.
3. L1 approve then L2 reject → status `rejected`.
4. L1 approve then L2 approve → status `approved`; when `endAt` passes and cron runs → `completed`. ([Convex Developer Hub][4])
5. Reports export for a given period returns downloadable `.xlsx` and logs an `export` event. ([docs.sheetjs.com][3])

---

## 13) README changes (append)

* **Demo users** (no passwords; picked via header switcher):

  * Admin — `admin@example.com`
  * Approver L1 — `approver1@example.com`
  * Approver L2 — `approver2@example.com`
* **Run**

  ```bash
  bun install
  bun run dev:setup       # convex init (first run)
  bun run dev             # web (3001) + backend
  # seed demo:
  # open Convex dashboard and run api.users.seedDemo once
  ```
* **How to use** (short flow): Admin creates booking → picks **≥2** approvers → submit → Approver 1 decides → Approver 2 decides → Reports → Export Excel.
* **Tech versions**: Bun 1.x, TanStack Start (React 19), Convex 1.25, xlsx.

(These align with how Start/Convex apps are typically set up and deployed. ([TanStack][6]))

---

## 14) Out of scope (v1)

* Real SSO/Email login (use demo switcher now; swap to real auth later).
* Advanced BBM/service scheduling screens (we’ve reserved fields; UX to follow).
* Notifications (email/WA) and calendar views.
* Multi-tenant organizations.

---

## 15) Definition of Done

* Data model & indexes in `convex/schema.ts` created and **type-checks**. ([Convex Developer Hub][7])
* All listed Convex modules implemented; mutations/queries covered by basic tests or manual flows.
* Routes render and perform the full happy path (create → approve L1 → approve L2 → export).
* Logs visible in DB for each major action.
* Cron registered and observed to complete expired bookings. ([Convex Developer Hub][4])

---

[1]: https://tanstack.com/start/latest/docs/framework/react/overview?utm_source=chatgpt.com "TanStack Start Overview | TanStack Start React Docs"
[2]: https://docs.convex.dev/functions/query-functions?utm_source=chatgpt.com "Queries | Convex Developer Hub"
[3]: https://docs.sheetjs.com/docs/api/write-options/?utm_source=chatgpt.com "Writing Files | SheetJS Community Edition"
[4]: https://docs.convex.dev/scheduling/cron-jobs?utm_source=chatgpt.com "Cron Jobs | Convex Developer Hub"
[5]: https://docs.convex.dev/functions/actions?utm_source=chatgpt.com "Actions | Convex Developer Hub"
[6]: https://tanstack.com/start/latest/docs/framework/react/getting-started?utm_source=chatgpt.com "Getting Started | TanStack Start React Docs"
[7]: https://docs.convex.dev/api/modules/server?utm_source=chatgpt.com "Module: server | Convex Developer Hub"
