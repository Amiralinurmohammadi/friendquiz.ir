# FriendQuiz quality checks

Run locally from the repository root:

```bash
node tests/quality-check.mjs
```

The check uses only Node.js built-ins. It validates JavaScript syntax (including inline scripts), duplicate HTML IDs, local asset/page references, Spanish translation-key coverage against the Persian base dictionaries, the Snakes & Ladders sitemap entry, and the intentional `noindex` state of custom-quiz information pages.

The script reports unresolved local references as warnings so that legacy or intentionally external navigation can be reviewed without hiding the result. It does not replace a standards-based HTML validator, a browser/device test, a penetration test, a Supabase RLS test against a real project, or a production payment verification.

GitHub Actions runs the checks on feature branches and pull requests targeting `main`. No deployment or production database operation is performed by this workflow.
