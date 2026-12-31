# Local Ledger

Local Ledger is a Pune store-rating app built with React, Express and MySQL 8. The public guide covers 20 branches in Baner and Hinjewadi. Customers use one account to rate stores, and the same sign-in routes administrators and store owners to their dashboards.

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

## Demo accounts

Run `npm.cmd run db:seed -- --local-demo` against a local development database to create a demo administrator and owner. The command prints generated credentials when it first creates each account. Customers can sign up in the app.

For a regular deployment, create the first account through signup and have a database administrator promote that account to `ADMIN`. Sign in with that account, open **Users → Add User**, choose the role and enter the new account's details. When creating a store owner, select an unassigned store in **Assigned Store**. Sign out and use the new account's email and password to open its workspace. Public registration creates a customer or unassigned store owner according to the selected role.

Account names allow 1–60 characters for customers and administrators. Store owners require 20–60 characters. Choose the assigned role at sign-in. Public signup offers Normal User and Store Owner. New owners can publish their stores directly from the owner dashboard. Stores appear in the public directory and customer and administrator listings immediately. New listings carry a New badge and are featured for seven days. Explicit name and rating sorts remain available. Administrator accounts are created by an existing administrator.

## What each role can do

| Role | Capabilities |
| --- | --- |
| Administrator | View totals, create users and stores, search and sort listings, inspect user details and owner ratings, assign unclaimed stores when creating owners, change password |
| Customer | Register, search stores by name or address, see the app average and personal rating, submit or modify a 1–5 rating, change password |
| Store owner | Switch between assigned stores, see app ratings and their distribution, filter and sort the customer list, change password |

MySQL enforces one rating per customer and store. The API verifies the current account role for protected requests. Existing store records survive an owner account deletion and become unassigned.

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
