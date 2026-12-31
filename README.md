# Local Ledger

[Live application](https://store-rating-jet.vercel.app/)

Local Ledger is a deployed Pune store-rating application built with React, Express and a MySQL-compatible database. The curated guide covers 20 real branches around Baner and Hinjewadi, alongside stores published by registered owners. Customers submit their own ratings, while administrators and owners use dedicated workspaces through one login system.

The website runs on Vercel with persistent TiDB Cloud storage, so it continues working when the developer's laptop is off. Real branch data, source links and attributed published rating snapshots support practical local discovery. This is not a continuously synchronized third-party review feed, and demo owner accounts do not establish affiliation with the listed businesses.

## Run the project

Install Node.js 22.12 or newer and MySQL 8. From the project root:

```powershell
npm.cmd ci
npm.cmd ci --prefix client
Copy-Item .env.example .env
```

Set the database connection and a random JWT secret in `.env`. Configure a MySQL account with schema setup privileges for initialization. Run the following after backing up an existing database. Initialization also updates older store schemas in place.

```powershell
npm.cmd run db:init
npm.cmd run db:seed
npm.cmd run build
npm.cmd start
```

Open [http://localhost:5000](http://localhost:5000). For frontend development, run `npm.cmd run server:dev` and `npm.cmd run client:dev` in separate terminals, then open [http://localhost:5173](http://localhost:5173).

## Live demo access

Open the live site, choose **Sign in**, and select the account's assigned role.

| Role | Login email | Password access |
| --- | --- | --- |
| System Administrator | `admin@example.test` | Project owner's private credential file |
| Store Owner | `owner@example.test` | Project owner's private credential file |
| Normal User | Register your own email through **Join Local Ledger** | Password chosen during signup |

The project owner's existing `.local/cloud-accounts.txt` and `.local/cloud-accounts.json` contain the live demo passwords and are excluded from Git. Ask the project owner for reviewer credentials. Database and hosting credentials are never required to use the website. The demo owner manages Pagdandi; newly registered owners begin without a store.

## Local demo accounts

Run `npm.cmd run db:seed -- --local-demo` against a local development database to create a demo administrator and owner. The command prints generated credentials when it first creates each account. Customers can sign up in the app.

For a regular deployment, create the first account through signup and have a database administrator promote that account to `ADMIN`. Sign in with that account, open **Users → Add User**, choose the role and enter the new account's details. When creating a store owner, select an unassigned store in **Assigned Store**. Sign out and use the new account's email and password to open its workspace. Public registration creates a customer or unassigned store owner according to the selected role.

Account names allow 1–60 characters for customers and administrators. Store owners require 20–60 characters. Choose the assigned role at sign-in. Public signup offers Normal User and Store Owner. New owners can publish their stores directly from the owner dashboard. Stores appear in the public directory and customer and administrator listings immediately. New listings carry a New badge and are featured for seven days. Explicit name and rating sorts remain available. Administrator accounts are created by an existing administrator.

## What each role can do

### System Administrator

- View totals for users, stores and submitted platform ratings, with user counts by role.
- Create normal users, administrators and owners with name, email, address and password. Assign an unclaimed store when creating an owner.
- Search/filter users by name, email, address and role; sort columns and paginate listings.
- Inspect user details, including store information and average platform ratings for owners.
- Create stores and view name, email, address and average rating; search/filter/sort the store listing.
- View account details, change password and sign out.
- Management APIs additionally allow updating/deleting users and stores and deleting ratings. Administrator self-deletion is blocked. Removing an owner preserves their stores as unassigned; removing a store removes its ratings and uploaded photos.

### Normal User

- Register with a short name such as Srajal or A; sign in using **Normal User**.
- Browse all registered stores, search by name/address and sort results.
- See photos, store address, overall Local Ledger average, rating count and their own score.
- Submit an integer rating from 1 to 5 or modify an existing rating. The database enforces one rating per customer/store pair.
- Open store details and photo galleries, view account details, change password and sign out.
- Cannot publish stores, manage store photos or access administrator/owner endpoints.

### Store Owner

- Register using **Store Owner**, then open the owner workspace.
- Choose **List your store** to publish name, email and address directly without administrator approval. The server assigns ownership to the logged-in owner.
- New stores appear in the landing directory and customer/admin listings. They receive a **New** badge and default featured placement for seven days. Explicit name/rating sorts remain available.
- Switch between owned stores; inspect average rating, total ratings, star distribution and customers who rated the selected store. Filter and sort customer ratings.
- Choose **Edit store** to change name, email and address. Editing preserves the listing's original creation date.
- Upload up to five JPEG/PNG/WebP photos, each up to 3 MB and 40 megapixels. Uploads save immediately and independently of the text form's **Save changes** action.
- Photos are resized to fit 1400 × 1400, converted to WebP and stored in the hosted database. The first photo is the landing/customer card cover; removing it promotes the next photo. Store details show a gallery.
- Edit only owned stores/photos, view account details, change password and sign out. Owners cannot submit customer ratings or access administrator management.

### Validation

| Field | Rule |
| --- | --- |
| Normal-user and administrator names | 1–60 characters after trimming |
| Store-owner names | 20–60 characters after trimming |
| New or changed store names | 20–60 characters; unchanged sourced names remain valid |
| Address | Required, 1–400 characters after trimming |
| Email | Standard valid email format; unique within the relevant account/store table |
| Password | 8–16 characters, uppercase letter and special character required |
| Rating | Integer 1–5 |

The name rules reflect the requested role-specific customization of the original challenge. Public signup creates only normal users or owners. The login dropdown checks the existing account role and never grants a different role. API authorization checks the current account; passwords are hashed with bcrypt.

## Public browsing and appearance

Visitors can search, filter by neighbourhood/category/published score, sort results and compare two stores. Store panels link to sources, directions and photo galleries. The footer includes neighbourhood shortcuts, ratings/role explanations, back-to-top navigation and a remembered light/dark/system appearance preference.

## Deployment

Vercel serves the React build and Express API from one project using `vercel.json` and `api/index.js`. TiDB Cloud Starter provides persistent MySQL-compatible storage. Set production database variables from `.env.example`, `DB_SSL=true`, `JWT_SECRET` and `NODE_ENV=production` in Vercel. Configure `ALLOWED_ORIGINS` for a separate frontend origin if needed. Keep database passwords and JWT secrets outside Git.

Initialize the intended database before deploying schema changes and seed the directory. Uploaded photos live in `store_photos`, not Vercel's temporary filesystem. `/api/health` checks the API; `/api/health/db` checks the database connection.

## Project structure

- `client/src`: React pages, role dashboards, shared components, theme and API services.
- `server/controllers`, `server/routes`, `server/middleware`: backend workflows and access control.
- `server/init_db.js`, `server/seed.js`: schema and curated directory registration.
- `shared/pune-stores.json`: real branch information, scores and source/attribution links.
- `client/public/stores`: bundled branch photos.
- `scripts/verify_api.py`: repeatable API regression checks and temporary-record cleanup.

## Verification

The live regression run on **2026-12-31 passed 201 functional checks**, covering all three roles, short-name signup, password changes, access restrictions, user management, owner publishing/editing, multi-store selection, search/filter/sort, rating replacement and averages, photo validation, concurrent upload limits and cover promotion. Temporary accounts, stores, ratings and photos were removed. The production frontend build passed.

To repeat against an intended test deployment, install Python's `requests` package and set `TEST_BASE_URL`, `TEST_ADMIN_EMAIL` and `TEST_ADMIN_PASSWORD` in your shell. Then run:

```powershell
python scripts/verify_api.py
npm.cmd run build
```

The script requires an administrator and creates temporary data, which it removes in a `finally` block. See [verification notes](docs/VERIFICATION.md) for tested scope and operational limits.

## Directory sources

The guide shows published rating snapshots with direct source links. Local Ledger averages and dashboard totals use ratings submitted in the app. The demo owner is a test account. Store email stays blank for sourced listings where a branch contact email was unavailable.

- Pagdandi’s location, storefront photo and score appear in its official listing, LBB’s photo credited to Pagdandi and Justdial. The customer feedback shown in the store panel is a summary of a public Justdial review. [Pagdandi](https://pagdandi.org/aboutus/) · [LBB](https://lbb.in/pune/pagdandi-cafe-91c283/) · [Justdial](https://www.justdial.com/Pune/Pagdandi-Bookstore-Cafe-Baner/020PXX20-XX20-150915121551-G5G7_BZDET)
- The Hinjewadi Lenskart photo is from its official branch page. The published score is a Google review snapshot reported by PageNearby. [Lenskart](https://www.lenskart.com/stores/lenskart-com-hinjewadi-optometrists-hinjewadi-pune-64904/home) · [Google Maps](https://maps.google.com/maps?cid=6025777488594219180) · [PageNearby](https://pagenearby.com/pune/hinjewadi/lenskart-com-at-hinjawadi-first-lens-rep/)
- Third Wave Coffee’s image is from its Baner branch gallery. Its Swiggy score reflects delivery orders. [Third Wave Coffee](https://stores.thirdwavecoffeeroasters.com/store-pages/third-wave-coffee-baner) · [Swiggy](https://www.swiggy.com/city/pune/third-wave-coffee-baner-baner-pune-rest1447483)

The 11 added listings link to their branch photo galleries, published rating snapshots, and customer feedback. The app does not import third-party customer accounts or count published scores in platform averages. Chitale Bandhu's feedback is attributed to PageNearby, and the Croma Hinjewadi review is linked to Croma's branch page.

Six additional branches include a source check date, a link to the branch photo gallery and attributed customer feedback. After pulling a directory update, run `npm.cmd run db:seed` to register the new places in MySQL. The seed preserves existing stores, ownership and ratings.

Visitors can compare two stores across neighbourhoods, filter by published score and sort by rating volume. Owners can select a star row in their dashboard to filter the customer list. The footer links to neighbourhoods, explains account roles and remembers the selected appearance across pages.

The guide takes cues from the search-first browsing and visible rating sources used by review platforms. [Trustpilot](https://www.trustpilot.com/) · [ResellerRatings](https://www.resellerratings.com/) · [MouthShut](https://www.mouthshut.com/index) · [Reviews.io](https://www.reviews.io/) · [Stamped](https://stamped.io/) · [Yotpo](https://www.yotpo.com/)

Store owners can edit their stores and upload up to five JPEG, PNG or WebP photos per store. Files may be up to 3 MB and 40 megapixels. Photos are resized and saved as WebP in the hosted database. The first photo is the cover used in directory cards. Removing the cover promotes the next photo. Store details include a public photo gallery. Run database initialization after pulling this update to create the store_photos table.
