# MoveMate • Envision

A lifestyle-first relocation planner for students, professionals and travellers moving to Chennai, Bengaluru or Hyderabad.

## Run without setup

Download MoveMate.html and open the file directly in Chrome or Edge. Select Plan my move for a personal profile or Explore demo for a sample student. The offline edition uses browser storage where available and local intent matching. Map links and transit operator websites need internet. Keep exports private.

## Hosted app

https://movemate-envision-sai.coiledshrimp2048.chatgpt.site

The hosted edition uses ChatGPT sign-in and an owner-private audience. D1 stores one plan per signed-in identity. Use only behind the Sites gateway that removes user-supplied authentication headers and injects verified user IDs. Never expose the Worker on its own directly to public requests. Bind DB and run drizzle/0000_petite_saracen.sql once for a new database. The existing deployment already has this table. Do not share access broadly without reviewing provider quotas, abuse prevention and user-data handling.

## Optional integrations

Set GEMINI_API_KEY and GOOGLE_PLACES_API_KEY as server-side secrets through the site's environment settings, then deploy. Gemini requires a Gemini API project. Set GEMINI_MODEL to an available text model identifier if needed. Otherwise the app discovers stable Flash models. Live results require Google Places API (New) access. Restrict keys to their corresponding APIs and review quotas and billing. Never paste a key into source, the HTML or a support chat. No keys are distributed in this project.

Without keys, the app keeps the on-device guide and Google Maps links. Gemini requires explicit session opt-in. Queries include a short plan summary, not your private notes or custom tasks. Live place searches send a category, area, city and relevant search preferences only when requested. The app does not persist provider responses. Opening external links sends the query to that service.

## Source and tests

Use Node 22.13 or later. The GitHub edition includes a prebuilt movemate.mjs module. Run node --test test.mjs to test it without dependencies. To rebuild from the client and worker directories in the GitHub checkout, run npm install, npm run build, then npm test. The managed Sites checkout uses its own build and packaging tools. No database files, login credentials or deployed secrets belong in source control.

## Matching

Ten sample areas per city have illustrative rent and six attribute scores. The score combines weighted preferences, spending headroom, explicit saves and ratings, and inverse-distance weighting over previously rated neighbourhoods. The shortlist prioritizes affordable areas and moves skipped areas down. The match percentage is a heuristic, not a calibrated prediction. Actual rentals, commute duration, accessibility and venue availability need independent verification. Local tips are private user notes, not verified community reviews.

## Demo

Choose a Chennai student moving to Bengaluru with ₹22,000, quiet streets and public transport. Save Jayanagar, skip Basavanagudi as too crowded, choose Jayanagar and review the ₹1,500 remaining. Edit the first week, try the savings question and open the food guide. Use Profile to export or delete your plan.
