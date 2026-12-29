# MySQL schema

Run `npm run db:init` from the project root. `server/init_db.js` contains the schema and upgrades for existing installations. Run `npm run db:seed` to register the Pune directory entries.

The `users` table stores account roles and unique emails. The `stores` table supports nullable owner and contact fields. The `ratings` table references both tables, constrains the score to 1–5 and uniquely identifies each customer–store pair. Deleting a user or store removes its associated ratings. Deleting an owner leaves their store unassigned.

Published third-party scores and photo credits are in `shared/pune-stores.json`. App ratings live in MySQL.
