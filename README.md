# SubSync — Subcontractor Insurance & Compliance Tracker

The simplest way for general contractors to track subcontractor insurance and compliance documents.

## Features

- **Subcontractor Registry** — Add and manage subcontractors with company info, trade, contact details
- **Compliance Dashboard** — Color-coded status grid (green/yellow/red) for COI, license, W-9, lien waiver tracking
- **Expiration Alerts** — Visual alerts with click-to-send mailto: reminder emails, 30/14/7 day windows
- **Compliance Reports** — Professional print-to-PDF compliance report for project owners and auditors
- **Data Portability** — JSON export/import for backup and migration

## Tech Stack

- Next.js 16 + TypeScript + Tailwind CSS
- Browser localStorage (no backend required)
- Email via mailto: links (no server-side email)
- Print-to-PDF via CSS @media print styles

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Demo Data

The app auto-seeds with 6 demo subcontractors on first load, including various compliance states (valid, expiring, expired, missing documents).

## Usage

1. **Dashboard** — Overview of all subs and their compliance status
2. **Subcontractors** — CRUD management of subcontractor records
3. **Documents** — Manage compliance documents with expiration tracking
4. **Alerts** — Review expiring documents and send reminder emails
5. **Reports** — Generate and print compliance status reports
6. **Settings** — Company info, export/import data

## Architecture

```
src/
├── app/
│   ├── page.tsx          — Main dashboard
│   ├── subs/page.tsx     — Subcontractor management
│   ├── docs/page.tsx     — Compliance documents
│   ├── alerts/page.tsx   — Alert center
│   ├── reports/page.tsx  — Print-friendly compliance report
│   └── settings/page.tsx — Company settings + data management
├── components/
│   ├── Sidebar.tsx
│   ├── SubcontractorForm.tsx
│   └── ComplianceDocForm.tsx
├── context/
│   └── AppContext.tsx     — Global state management
└── lib/
    ├── types.ts          — TypeScript interfaces
    ├── utils.ts          — Status helpers, date formatting, mailto builder
    └── storage.ts        — localStorage CRUD + seed data
```

## License

MIT