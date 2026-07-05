## Package audit: Maintenance Window Planner

### Dependencies

| Package | Used version | Latest | Deprecated | CVEs | Health |
| ------- | ------------ | ------ | ---------- | ---- | ------ |
| @cognite/aura | ^0.2.0 (0.2.0) | 0.3.2 | No | 0 | Pass |
| @cognite/sdk | ^10.10.0 | (not in outdated) | No | 0 | Pass |
| @cognite/app-sdk | ^0.8.0 | (not in outdated) | No | 0 | Pass |
| @tabler/icons-react | ^3.35.0 | (not in outdated) | No | 0 | Warn |
| @tanstack/react-query | ^5.90.10 | (not in outdated) | No | 0 | Pass |
| clsx | ^2.1.1 | (not in outdated) | No | 0 | Warn |
| react | ^18.3.1 | 19.2.7 | No | 0 | Pass |
| react-dom | ^18.3.1 | 19.2.7 | No | 0 | Pass |
| tailwind-merge | ^3.4.0 | (not in outdated) | No | 0 | Warn |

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

- `@tabler/icons-react`, `clsx`, and `tailwind-merge` are listed in `dependencies` but are not imported from `src/` production code (`clsx`/`tailwind-merge` only appear in unused `src/lib/utils.ts`). Consider removing or moving to devDependencies if unused after cleanup (1.5).
