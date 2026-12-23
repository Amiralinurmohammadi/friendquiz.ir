# FriendQuiz

FriendQuiz is a multilingual web platform for friendship quizzes, social games, and practical guides about friendship and communication.

**Live website:** https://friendquiz.ir

## Languages

- Persian: https://friendquiz.ir/
- English: https://friendquiz.ir/en/
- German: https://friendquiz.ir/de/
- Spanish: https://friendquiz.ir/es/

## Project capabilities

- Friendship quiz experience and shareable friendship certificates.
- Friend Coin, a virtual entertainment-points feature. FQ Coins have no cash or cryptocurrency value.
- Jungle Snakes & Ladders, with optional player-created challenges.
- Friendship guides and articles in the published language editions.
- Seasonal Friendship Fortune experience.
- FQ Helper, with multilingual local FAQ responses. Metered AI requests are disabled by default.
- Custom Quiz information page. Online ordering and payment are not currently active.

Feature availability can change; check the relevant page and repository configuration before relying on a feature.

## Technology

- Static HTML, CSS, and JavaScript.
- GitHub Pages for website hosting.
- GitHub Actions for deployment and automated quality checks.
- Supabase for selected account, data, and Edge Function capabilities.

## Repository map

- `assets/css/` and `assets/js/`: shared styles and browser-side modules.
- `assets/data/`: site data and content resources.
- `en/`, `de/`, and `es/`: language-specific page editions.
- `university/`: friendship guides and articles.
- `games/`: interactive game pages.
- `supabase/`: SQL, migrations, Edge Functions, and setup notes.
- `tests/`: project quality checks.
- `docs/seo-geo/`: keyword mapping and AI-search visibility test plans.

## Run locally

The site is static and does not require a build step for a basic local preview. From the repository root, run:

    python -m http.server 8000

Then open `http://localhost:8000` in a browser. Some account and database features require the configured Supabase project and will not be fully functional in a disconnected local preview.

## Run quality checks

Use Node.js 22 or a compatible recent Node.js release:

    node --check assets/js/fq-helper.js
    node tests/quality-check.mjs

The GitHub Actions quality workflow runs project checks on feature branches and pull requests targeting `main`. The live browser smoke test is a separate workflow.

## Deployment

The `main` branch is the production source for GitHub Pages. Work on a separate feature branch, run the checks, and submit a pull request before merging. Review the deployment and browser-test workflow results after a merge.

## Security and privacy

- Treat all browser-delivered files as public.
- Only Supabase publishable/anon keys belong in public browser configuration; never put service-role keys or other secrets in HTML or JavaScript.
- Store server secrets in the appropriate server-side secret manager.
- Do not run destructive database migrations or change Row Level Security policies without reviewing dependencies, access rules, and a rollback plan.
- FQ Helper's paid AI mode is intentionally disabled by default. Do not enable metered services without explicit authorization, adult oversight where required, and a defined usage budget.
- Do not submit passwords, verification codes, payment details, or other people's private information to chat or issue trackers.

## SEO and GEO documentation

See `docs/seo-geo/KEYWORD_MAP.md` for the current Search Console-based keyword map and `docs/seo-geo/AI_VISIBILITY_PROMPTS.md` for the manual AI-search visibility test plan. These documents distinguish measured data from hypotheses and unrun tests.