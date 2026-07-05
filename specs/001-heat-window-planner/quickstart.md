# Quickstart: Heat-Aware Maintenance Window Planner

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

## Prerequisites

- Node.js ≥20.19, `npm install` completed
- Access to **jp-demo** on **cog-japan** Fusion
- `npm run setup-https` completed (trusted local dev cert)
- Temperature time series configured in `src/features/heat-window-planner/config/cdf-bindings.ts`

## Configure your data source

Edit `src/features/heat-window-planner/config/cdf-bindings.ts` and add each jp-demo temperature time series:

```typescript
temperatureSeries: [
  { name: 'Tokyo Temperature', externalId: '<paste-external-id>' },
  { name: 'Osaka Temperature', externalId: '<paste-external-id>' },
  { name: 'Nagoya Temperature', externalId: '<paste-external-id>' },
],
```

In Fusion: **Resource management → Time series** → open a series → copy **Name** and **External ID** from Properties.

## Run locally

```powershell
npm start
```

Open the Fusion URL printed in the terminal (not `localhost` directly). Use a URL with `workspace=flows` and the `custom-apps/development/mw-planner/3001` path.

## Manual validation checklist

### P1 — Recommendations

1. Select each configured temperature time series from the picker
2. Confirm default horizon is **12 months** forward
3. For a series with ≥2 years of data, verify the **historical chart** and **forecast chart** with highlighted recommended windows
4. Select a series with <2 years data — verify **blocked** message (no fake recommendations)

### P2 — Proposed date warning

1. Select a series and enter a summer date — verify heat-risk assessment
2. Enter a date in an extreme-heat week — verify warning and alternative suggestions

### P3 — Comparison

1. Add two recommendation cards to comparison — verify side-by-side view
2. Remove one — verify the other remains
