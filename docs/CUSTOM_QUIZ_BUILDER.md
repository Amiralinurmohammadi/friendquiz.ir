# Custom quiz builder

The four custom-quiz pages contain a local-only editor for title, topic, creator, exactly 10 questions, four options per question, correct-answer selection, preview, summary and local save/load.

This prototype does not upload data to Supabase, create orders or public links, or enable payment. The existing noindex and disabled payment states remain unchanged.

The accompanying migration is for manual review only. It creates private owner-scoped tables and separates correct answers from questions/options. It has not been run. Public quiz access, scoring and payment verification still require separate server-side functions before production use.
