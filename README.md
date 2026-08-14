# HomeKeep — Home Maintenance (HotPocket) Frontend

This is a **React + TypeScript + Vite + Tailwind** frontend for the **Home Maintenance Management System** HotPocket smart contract.

## Why this is not a classic REST/OpenAPI client
The uploaded backend is a **HotPocket contract** that communicates via **HotPocket messages**:

```json
{ "Service": "Households", "Action": "List", "data": { "accessToken": "..." } }
```

The repository also includes an **optional dev-only HTTP gateway** (`api-gateway/server.js`) that maps REST-like calls to HotPocket messages, but it is not part of the deployed contract. Therefore, this frontend connects **directly to HotPocket** for production on Evernode.

If you deploy a real HTTP gateway + SSE, you can replace the transport layer (ApiService) without changing most UI.

## Features in this baseline
- Auth pages: **Login / Register / Password Reset**
- Household context: household switcher + selected household persisted
- Core screens: **Dashboard, Households, Rooms, Assets, Tasks, Records, Analytics, Notifications, Search, Audit, Settings**
- Performance patterns: **cursor pagination + virtualization** for Assets & Tasks
- Contract notifications: **polling** (HotPocket cannot do SSE over HTTP)
- Tests: **Jest + React Testing Library** (unit) and **Playwright** (smoke)

## Environment
Create `.env`:

```bash
VITE_MOCK_MODE=true
VITE_CONTRACT_URLS=ws://localhost:8081
VITE_NOTIF_POLL_MS=15000
```

- `VITE_MOCK_MODE=true` runs the UI without HotPocket servers.
- Set `VITE_MOCK_MODE=false` to connect to a real node.

## Run
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
npm run preview
```

## Tests
```bash
npm test
npm run test:e2e
```

## Sample data
The contract seeds demo data in its SQLite migrations (see `src/Data.Deploy/Scripts/Sprint_01/02_seed_demo_data.sql` on the contract side).
For realistic usage, register a user via the UI and then create a household.

## Notes / Next steps
The backend currently lacks actions for:
- Updating assets (only Create/List/MaintenanceSchedule exist)
- Listing attachments by owner (only Upload/DownloadMeta/DownloadContent exist)
- Updating notification preferences (schema exists, actions not exposed)
- True SSE (HotPocket limitation)

To fully match your requested UX (Kanban, Calendar drag/drop, bulk actions, attachment browsing per entity, role-driven UI controls), add UI on top of the existing actions and/or extend the contract to expose missing endpoints.
