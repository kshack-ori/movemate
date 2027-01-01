# MoveMate 4 · A new city with familiar routines

The pilot matches existing routines to five illustrative Bengaluru neighbourhoods. Jayanagar includes named places and sources. Other bases use local search queries. The website uses the same plan across the dashboard, simulator, map and 72-hour missions.

## One-minute Envision demo

Select **Try the ₹20,000 demo**. This practice session leaves the browser’s saved plan alone. Show Anna Nagar Tower Park becoming a walk in Madhavan Park in Lifestyle DNA. Open the simulator and reduce the limit to ₹15,000. The original estimate is ₹15,700. Moving 40 rides from metro to bus saves ₹800, leaving ₹100 without giving up breakfast or the walk. Apply it and view the updated first two days. All prices are examples.

Use Tools to adjust quiet and social priorities together, resolve the conflict, compare rent, check which services are within 15 minutes and see how a refundable deposit changes the cash needed in month one. Try a phrase in Kannada, then open Comfort Zone to progress from familiar routines to local activities over four weeks.

## How it works

- Lifestyle DNA counts five explicit checks against your selected cuisine, travel modes, ritual, interests and monthly limit. Personal labels describe your original habits. They do not retrieve your private history.
- The neighbourhood search sorts by the number of unmet constraints, then weighted fit and cost. Rent, social ratings, commute and walking times in this comparison are examples. The commute uses a sample destination.
- The simulator tests allowed meal and transport combinations. It protects the chosen leisure category and essential, minimises overspending and then changes as few choices as possible. It reports an infeasible limit instead of hiding a shortfall.
- Move-in costs separate recurring expenses, one-off costs and the deposit. Fixed spending includes rent. Replace rather than add rent when switching base.
- The 72-hour checklist, bookmarks and preferences use browser storage. Switching areas resets area-specific bookmarks and checklist progress. The phrasebook uses device speech where available and offers an external listening link. Local phrases are practice aids.
- Live walking results are one-off estimates from a user-entered public landmark. Google Maps opens separately for directions. Named listings link to sources and need current availability checks.

## Development

Use this pilot directory as the application root with Node 22.18 or newer. Run npm install, npm test, npm run build and npm start. The private deployment uses ChatGPT Sites. The Next.js directory can be independently built. make-offline.mjs bundles the React interface after the Next build. Set MOVEMATE_OUTPUT to choose the destination. No live services are required for offline scenario calculations.

- POST /api/evaluate validates preferences and returns deterministic analysis, milestones and discoveries. The browser has the same local logic. Free-text home labels are omitted from this evaluation.
- POST /api/plan supports optional Gemini catalogue matching with GEMINI_API_KEY and GEMINI_MODEL. The user must opt in. Missing keys, unsupported model output, invalid IDs, timeouts and dietary conflicts fall back to the local matcher.
- POST /api/walk uses GOOGLE_PLACES_API_KEY for Places API (New) Text Search and routing summaries. Only a requested public landmark, category and area are used. No GPS is collected. A search can make two billable provider requests. Keep the server private and review provider terms, quotas and abuse controls before enabling live keys. Never put secrets in the browser bundle, a commit or chat.

No rental inventory, live price feeds, route guarantees or trained lifestyle model are implied.
