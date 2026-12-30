# FriendQuiz account deletion and data-retention map

**Review date:** 30 December 2026  
**Scope:** Read-only inspection of Supabase Production (`klmbahwnrrnraxftfkhk`) and Staging (`vipafvppffcdrpooejbm`), repository code, and the published privacy pages.  
**Changes made by this review:** No database rows, accounts, Storage objects, policies, or functions were modified or deleted.

## Current user-facing capability

- The profile does not currently have a self-service account deletion button.
- No account-deletion Edge Function or end-user deletion API was found in the repository.
- The privacy pages route requests to the existing FriendQuiz contact channel and state that identity must be checked before manual handling.
- This review did not delete an account or simulate deletion against a real user.

## Production data relationships

The current Production project exposes these FriendQuiz application tables:

| Table | Link to account | Delete behavior observed |
|---|---|---|
| `public.fq_coin_scores` | `user_id → auth.users.id` | `ON DELETE CASCADE`: account-linked virtual coin score is removed with the Auth user. |
| `public.friendquiz_reviews` | `user_id → auth.users.id` | `ON DELETE SET NULL`: the account link is removed, but the review row, display name, rating, and comment remain. A separate moderation/privacy decision is required to remove or anonymise review content. |
| `public.fq_helper_rate_limits` | Visitor hash, not Auth user ID | No direct account foreign key was found. It is not possible to promise user-specific deletion of a record using the current schema. |

Supabase Auth's own identity/session records use database cascades from `auth.users`. This does not by itself establish the removal of all objects stored outside the database.

## Profile photos and browser-local information

- Production has a public `avatars` Storage bucket. The bucket is configured for WebP files with a 2 MiB limit. Existing object policies allow an authenticated user to insert, read for upsert, and update their own `<user-id>/avatar.webp` object.
- The inspected Production Storage policies do not include an owner-scoped `DELETE` policy. A user cannot be told that account deletion automatically removes the avatar file. A privileged, separately reviewed cleanup path is required.
- FQ Helper chat history (up to 500 messages) and guest FQ Coin balance are stored in the user's browser, not in the account tables. Removing an Auth account cannot erase data from a device the site cannot access. Users can clear chat history inside FQ Helper and remove other site data through browser settings.

## Staging-only custom quiz schema

Staging includes `custom_quiz_orders`, `custom_quiz_questions`, `custom_quiz_options`, and `custom_quiz_answers`; all inspected tables have RLS enabled. The order's `owner_id` references `auth.users.id` with `ON DELETE CASCADE`, and child question/option/answer rows are connected by cascading foreign keys.

These four tables were not present in the Production public-table listing at the time of this review. The live custom-quiz page still describes its builder as a local browser draft and says orders, public links, and payments are inactive. Do not describe Staging-only schema as a live Production feature.

## Required safeguards before implementing self-service deletion

1. Confirm ownership using a secure, expiring verification flow. Never accept a password or one-time code through Telegram or ordinary support messages.
2. Show the user exactly which account-linked items will be removed and which items, such as a review whose foreign key becomes null, need a separate explicit choice.
3. Add a dedicated, authenticated server-side deletion workflow; never expose a Supabase service-role key in the browser.
4. Handle Auth deletion and the avatar Storage object in a controlled sequence, with idempotent retry and an auditable completion result.
5. Define retention/legal exceptions before promising that a review or other record will be erased. Do not silently erase moderated public content.
6. Test only with a dedicated Staging test account and synthetic data; verify the result and Storage cleanup before considering Production release.

## Current status

**PARTIAL / NOT IMPLEMENTED:** The data relationships and current limitations are documented, and the four privacy pages now explain the support request route and the distinction between server records and browser-local data. A secure self-service deletion API, authenticated ownership proof, avatar cleanup operation, and end-to-end deletion test have not been implemented. Production remains unchanged.
