# Growth Store | Sales Overview & Transaction Details Modal (`v3`)

Responsive React + Vite dashboard for **Growth Ecommerce Store Global**, featuring the expanded **Sales Overview** layout (KPI cards with trend indicators & sparklines, **Revenue & Order Analytics** dual-series SVG chart, **Top Selling Products** breakdown) and an interactive **Transaction Details Modal**, powered by the supplied `metrics.json` and `transactions.json`.

## Tech Stack & Dependencies

- **Runtime**: Node.js 20+ (verified on Node.js v22.12.0, npm 10.9.0)
- **Production dependencies**: `react` (`18.3.1`), `react-dom` (`18.3.1`)
- **Development dependencies**: `vite` (`5.4.19`), `vitest` (`2.1.8`), `@testing-library/react` (`16.3.0`), `@testing-library/jest-dom` (`6.6.3`), `jsdom` (`25.0.1`)
- **Styling & Charts**: Pure modular CSS (`src/base.css`) and hand-crafted responsive SVG charts (zero external UI or charting libraries).

## Setup & Commands

```bash
npm install
npm run dev
npm test
npm run build
npm run preview
```

## Component Structure

- `src/utils/analytics.js` — Computes daily revenue/order series, ranked product revenue shares, and deterministic customer/payment/GST breakdowns from `transactions.json`.
- `src/components/DashboardLayout.jsx` — Persistent `232px` desktop sidebar (`>= 1024px`), compact sticky header with keyboard-operable `Menu` toggle (`< 1024px`), and scroll-synced active navigation.
- `src/components/MetricCard.jsx` — Static KPI cards (`Paid revenue`, `Total orders`, `Paid orders`, `Pending orders`) with icon badge, trend delta, and sparkline SVG.
- `src/components/RevenueAnalyticsCard.jsx` — Interactive period tabs (`All 8 days`, `Last 5 days`, `Last 3 days`), period totals, and dual-axis smooth SVG chart (`Revenue (INR)` and `Orders`).
- `src/components/TopProductsCard.jsx` — Ranked top-selling products with category, units sold, share percentage bars, and expandable catalog toggle.
- `src/components/TransactionTable.jsx` — Searchable, status-filterable, and sortable 24-row table with row click & `Details` button triggers.
- `src/components/TransactionModal.jsx` — Accessible `role="dialog"` modal showing Order ID, status badge, Customer, Payment & Fulfillment stage, Order Item SKU/Qty, GST (18% Included) breakdown, `Copy Order ID`, and `Done` / `Escape` close controls.
