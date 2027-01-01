# MoveMate · Envision

Open MoveMate.html directly in Chrome for an offline demo. Use fictional details. This mode saves only in the current browser when local storage is available.

Owner-only deployment https://movemate-envision-sai.coiledshrimp2048.chatgpt.site

The hosted app serves the same page through worker/index.ts and stores one JSON plan per signed-in user in D1. movemate.mjs is the self-contained compiled Worker. Run node test.mjs with Node 22.13+ for in-memory SQLite integration checks. Deploy only behind the trusted Sites identity gateway that strips caller identity headers and provides authenticated identity. Bind DB and apply the SQL migration. The raw worker must never be exposed directly to untrusted clients.

The ranking combines a priority rating, a penalty for overspending, a direct vote and an inverse-distance weighted average of votes on similar neighbourhoods. Scores are illustrative, not probabilities. The assistant matches words against three intents and calculates answers from the current plan. No generative AI service or live listing feed is connected.

Demo with a Chennai student who has ₹22,000 per month and likes green spaces. Pass on Adyar, choose Anna Nagar and ask how much is left. With sample costs the answer is ₹1,500.
