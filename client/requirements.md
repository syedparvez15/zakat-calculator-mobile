## Packages
framer-motion | For smooth multi-step wizard transitions and polished UI animations
clsx | Utility for constructing className strings conditionally
tailwind-merge | Utility to merge tailwind classes without style conflicts

## Notes
- The application uses SSE for the AI Chat Assistant (`/api/conversations/:id/messages`)
- The calculator API (`/api/calculate`) expects all numeric values. Empty fields default to 0.
- Currency selection only changes the visual formatting symbol, it does not perform live exchange rate conversions as per requirements.
