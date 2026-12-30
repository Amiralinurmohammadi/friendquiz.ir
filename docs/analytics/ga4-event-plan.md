# GA4 event plan

Status: design only. Do not initialize GA4 or send events until a valid Measurement ID is supplied, ownership is verified, and the site's consent/privacy requirements are reviewed.

## Event catalogue

| Event | Trigger | Safe parameters |
|---|---|---|
| `sign_up` | Authentication reports a successful new account creation | `method` (`email` or `phone`, only if supported), `language` |
| `login` | Authentication reports a successful sign-in | `method`, `language` |
| `quiz_start` | Visitor explicitly starts the demo friendship quiz | `quiz_type` (`demo`), `question_count`, `language` |
| `quiz_complete` | The quiz result screen is reached | `quiz_type`, `question_count`, `language`, optional coarse `score_band` |
| `game_start` | First meaningful interaction with a game in a page session | `game_name` (`friend_coin`, `snakes_and_ladders`, or `fortune`), `language` |
| `game_complete` | A game reaches its defined completion state | `game_name`, `language` |
| `fq_helper_open` | Visitor opens the FQ Helper panel | `language` |
| `fq_helper_message_sent` | Visitor submits a message to FQ Helper | `language`, optional `message_length_bucket` (`short`, `medium`, `long`) |
| `custom_quiz_cta_click` | Visitor opens the custom-quiz information page | `language`, `source_page` |

## Implementation rules

1. Use GA4's recommended `sign_up` and `login` event names for authentication. Fire events only after the operation succeeds; do not record failed attempts as successful conversions.
2. Fire quiz start once per quiz attempt and quiz completion once when the result is actually displayed. Do not send question text, selected answers, friend names, certificate recipient names, or free-text input.
3. For games, record session-level starts and genuine completions. Do not emit an analytics event for every coin tap or board movement; high-frequency events add noise and unnecessary collection.
4. For FQ Helper, never send the message text, conversation history, inferred sensitive topics, or AI prompt/response content. A length bucket is optional and should be omitted unless it has a clear reporting use.
5. Keep parameters to a small, documented set. Use the existing page language code (`fa`, `en`, `de`, `es`) and stable values from the catalogue.
6. Do not send email addresses, phone numbers, display names, account IDs, authentication tokens, raw IP addresses, review content, friend data, or any other directly identifying or free-form user content. Do not configure GA4 User-ID.
7. Do not track payment or revenue events while custom quiz ordering/payment is inactive. Do not imply that FQ Coins have monetary value.
8. Respect the site's reviewed consent and privacy controls before loading analytics. Keep the site fully usable when analytics is declined or blocked.

## Activation checklist

- Obtain and verify the GA4 Measurement ID for the correct FriendQuiz property.
- Review privacy notice, consent flow, retention and audience settings for the site's actual visitor age groups and target regions.
- Implement a small, centralized event helper with an allowlist of event names and parameters.
- Add an explicit development/staging validation step; never use fabricated production events.
- Verify events in GA4 DebugView and confirm that no prohibited fields are transmitted.
- Add regression tests for duplicate suppression, consent denial and the absence of free-text/identity fields.

Until those prerequisites are met, analytics remains unconfigured. This document does not add a GA tag, consent SDK, cookie, external dependency or network request.
