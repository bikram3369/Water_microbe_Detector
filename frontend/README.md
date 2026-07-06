# PathoWatch AI - React 19 Frontend

This folder contains the React 19 TypeScript + Vite single page application for PathoWatch AI water quality monitoring dashboard.

## Tech Stack Overview

-   **Framework**: React 19 (for high speed DOM rendering)
-   **Bundler**: Vite
-   **Routing**: React Router DOM v6
-   **Styling**: TailwindCSS (v3 configuration)
-   **Icons**: Lucide React
-   **Telemetry Charts**: Chart.js / React-Chartjs-2
-   **State & Querying**: TanStack React Query (Axios-based API client)
-   **Animations**: Framer Motion

## Directory Breakdown

```
frontend/
├── package.json              # Web dependencies
├── vite.config.ts            # Vite proxy and path alias configs
├── tsconfig.json             # TypeScript configurations
├── tailwind.config.js        # Core Tailwind CSS branding extensions
├── index.html                # Entry HTML preloading Outfit and Inter fonts
│
└── src/                      # Source code
    ├── main.tsx              # Application mount loader
    ├── App.tsx               # Root container providing theme/route/cache instances
    │
    ├── components/           # Reusable UI widgets (SensorCards, Gauges, Tables, Modals)
    ├── layout/               # Layout components (Navbar, Sidebar, ProtectedRoute, PageWrapper)
    ├── pages/                # Screen routers (Dashboard, Predictions, Sensors, Settings)
    ├── hooks/                # Custom React hook helpers
    ├── contexts/             # Global Theme contexts
    ├── services/             # Firebase SDK and Axios endpoints abstractions
    ├── routes/               # AppRoutes page mappings
    └── styles/               # Global index.css importing Tailwind base directives
```

## Running Locally

### 1. Install Node modules
```bash
npm install
```

### 2. Startup Dev server
```bash
npm run dev
```

The web server will spin up on `http://localhost:3000`.
