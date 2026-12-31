# Verification record

Date: 2026-12-31

Target: https://store-rating-jet.vercel.app/

## Automated checks

201 functional API checks passed against the live application, followed by cleanup of temporary records. The suite is committed in `scripts/verify_api.py` and obtains credentials from environment variables.

- API and database health.
- Administrator, normal-user and owner login; wrong passwords and wrong selected roles.
- Short normal-user names, owner signup, duplicate emails and invalid registration fields.
- Password changes for temporary accounts across all three roles, including incorrect current passwords and weak new passwords.
- Cross-role endpoint permissions and private profile access.
- Administrator user creation and user profile updates.
- Owner store publishing, forced ownership, editing, multi-store selection and New flag.
- Search, filters, pagination requests and ascending/descending sort requests.
- Rating boundaries, creation, replacement, modification, deletion, averages and owner distribution.
- Photo authentication/ownership, invalid files, unsupported types and size limits.
- Six concurrent uploads accept five photos and reject the sixth; WebP delivery, cover selection and cover promotion.
- Store/user cleanup and rejection of a deleted account's token.

The frontend production build passed. GitHub repository visibility was confirmed private.

## Browser coverage

Live landing search, the two-store comparison panel, administrator login/dashboard/user listing/profile, owner login/dashboard/edit-photo form, logout and footer role guidance were exercised in this audit. All 15 landing-page images loaded without errors. The preceding photo release also received live browser checks for owner editing/upload, landing cover/gallery and normal-user cover/gallery. API coverage does not substitute for testing every viewport, browser or assistive technology.

## Data and operating limits

The curated guide contains sourced real Pune branches, with third-party rating snapshots kept separate from ratings submitted to this application. Source links may change; the guide does not continuously refresh external reviews. New owner listings are published immediately and ownership is not independently verified. Demo accounts are evaluation accounts, not proof of a business relationship.

This audit is functional regression testing, not load testing or a guarantee of uninterrupted hosting. Free hosting/database quotas still apply. Email verification, password-reset email and moderation workflows are not implemented. Uploaded photos are public listing content. Logout clears the client session; already-issued tokens retain their normal expiry unless the account is removed.
