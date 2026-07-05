## Package audit: Maintenance Window Planner

### Dependencies

| Package | Used version | Latest | Deprecated | CVEs | Health |
| ------- | ------------ | ------ | ---------- | ---- | ------ |
| @cognite/aura | ^0.3.2 (0.3.2) | (not in outdated) | No | 0 | Pass |
| @cognite/sdk | ^10.10.0 | (not in outdated) | No | 0 | Pass |
| @cognite/app-sdk | ^0.8.0 | (not in outdated) | No | 0 | Pass |
| @tanstack/react-query | ^5.90.10 | (not in outdated) | No | 0 | Pass |
| react | ^18.3.1 (18.3.1) | 19.2.7 | No | 0 | Pass |
| react-dom | ^18.3.1 (18.3.1) | 19.2.7 | No | 0 | Pass |

### Dev dependencies (selected)

| Package | Used version | Latest | Health |
| ------- | ------------ | ------ | ------ |
| vite | 7.3.6 | 8.1.3 | Pass |
| vitest | 4.1.8 | 4.1.9 | Pass |
| typescript | 5.9.3 | 6.0.3 | Pass |
| eslint | 9.39.4 | 10.6.0 | Pass |

### Security audit

| Severity | Count |
| -------- | ----- |
| Critical | 0 |
| High | 0 |
| Moderate | 0 |
| Low | 0 |

#### Vulnerabilities

None reported by `npm audit`.

### Notes

- Production `dependencies` are current on pinned majors (Aura 0.3.x, SDK 10, React 18). React 19 and Vite 8 are available but only in dev/tooling outdated output — not flagged for production deps.
- Unused packages (`clsx`, `tailwind-merge`, `@tabler/icons-react`) removed since round 1.
