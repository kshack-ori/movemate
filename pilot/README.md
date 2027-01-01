# MoveMate • Chennai to Bengaluru

Bring the routines you love into your first three days in Jayanagar. Pick a familiar meal, test a commute, save essentials and find a local version of your favourite habit.

## Jury demo

1. Choose the ₹20,000 student example on a fresh browser. Morning walk maps to Madhavan Park.
2. Open Test a lower budget. At ₹15,000 the original plan is ₹700 over.
3. Keep the walk and breakfast. The planner considers only the allowed travel modes and food choices. Switching 40 rides from ₹40 to ₹20 saves ₹800 and leaves ₹100.
4. Apply the change. Open First 3 days and show the BMTC bus in both the orientation and commute checklist. Prices are sample assumptions. Check travel feasibility in Maps.

## Build

Use this pilot directory as the Next.js application root. With Node 22.18+ run npm install, npm test, npm run build and npm start. This directory can also be selected as a Vercel root. The live demo currently uses private ChatGPT Sites hosting. Classic is a separate legacy version.

## How matching works

One form collects the origin, role, diet, interests, ritual, budget and monthly frequencies. The local matcher weights compatibility and cost. The budget tool searches meal and travel combinations while preserving the chosen activity and essentials. It minimizes overspend first, then the number of substitutions. The checklist derives from the same choices.

Optional Gemini matching runs through app/api/plan/route.ts only when the user opts in. Configure GEMINI_API_KEY and an available GEMINI_MODEL in server environment settings. Keep credentials out of Git and chat. Before enabling a paid key on a public host, add rate limits and billing controls. Input is validated and model outputs are limited to catalogue IDs. Invalid responses, missing keys and timeouts fall back to local matching. No model-generated business details are displayed.

## Scope

This is a Jayanagar pilot. Changing the origin does not retrieve a separate origin dataset. The user describes their own habits. Named places link to references. Category searches require user verification. The diagram is schematic. The street map opens an OpenStreetMap view around the metro station. All prices are illustrative. Plans and bookmarks stay in the browser. No booking, live fares or account creation.
