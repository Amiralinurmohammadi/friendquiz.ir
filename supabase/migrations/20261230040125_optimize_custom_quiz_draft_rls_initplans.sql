-- Optimize custom quiz draft RLS policies without changing ownership or status checks.
-- Replacing auth.uid() with (select auth.uid()) lets PostgreSQL evaluate it once per statement.
-- These draft tables are present only in Staging at the time this migration was tested.
ALTER POLICY "Owners manage answers in drafts"
ON public.custom_quiz_answers
USING (
  EXISTS (
    SELECT 1
    FROM public.custom_quiz_questions p
    JOIN public.custom_quiz_orders q ON q.id = p.quiz_id
    WHERE p.id = custom_quiz_answers.question_id
      AND q.owner_id = (SELECT auth.uid())
      AND q.status = 'draft'::text
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.custom_quiz_questions p
    JOIN public.custom_quiz_orders q ON q.id = p.quiz_id
    WHERE p.id = custom_quiz_answers.question_id
      AND q.owner_id = (SELECT auth.uid())
      AND q.status = 'draft'::text
  )
);

ALTER POLICY "Owners manage options in drafts"
ON public.custom_quiz_options
USING (
  EXISTS (
    SELECT 1
    FROM public.custom_quiz_questions p
    JOIN public.custom_quiz_orders q ON q.id = p.quiz_id
    WHERE p.id = custom_quiz_options.question_id
      AND q.owner_id = (SELECT auth.uid())
      AND q.status = 'draft'::text
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.custom_quiz_questions p
    JOIN public.custom_quiz_orders q ON q.id = p.quiz_id
    WHERE p.id = custom_quiz_options.question_id
      AND q.owner_id = (SELECT auth.uid())
      AND q.status = 'draft'::text
  )
);

ALTER POLICY "Owners create custom quiz drafts"
ON public.custom_quiz_orders
WITH CHECK (
  owner_id = (SELECT auth.uid())
  AND status = 'draft'::text
  AND base_price_toman = 100000
);

ALTER POLICY "Owners read their custom quiz drafts"
ON public.custom_quiz_orders
USING (owner_id = (SELECT auth.uid()));

ALTER POLICY "Owners update custom quiz drafts"
ON public.custom_quiz_orders
USING (
  owner_id = (SELECT auth.uid())
  AND status = 'draft'::text
)
WITH CHECK (
  owner_id = (SELECT auth.uid())
  AND status = 'draft'::text
  AND base_price_toman = 100000
);

ALTER POLICY "Owners manage questions in drafts"
ON public.custom_quiz_questions
USING (
  EXISTS (
    SELECT 1
    FROM public.custom_quiz_orders q
    WHERE q.id = custom_quiz_questions.quiz_id
      AND q.owner_id = (SELECT auth.uid())
      AND q.status = 'draft'::text
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.custom_quiz_orders q
    WHERE q.id = custom_quiz_questions.quiz_id
      AND q.owner_id = (SELECT auth.uid())
      AND q.status = 'draft'::text
  )
);
