-- FriendQuiz custom quiz draft schema. Manual review and execution only.
-- No statements in this file have been applied to the production database.
create table if not exists public.custom_quiz_orders (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 title text not null check (char_length(btrim(title)) between 3 and 70),
 topic text not null check (char_length(btrim(topic)) between 2 and 50),
 creator_name text not null check (char_length(btrim(creator_name)) between 2 and 40),
 status text not null default 'draft' check (status in ('draft','awaiting_payment','paid','published','cancelled')),
 base_price_toman integer not null default 100000 check (base_price_toman = 100000),
 public_token text unique,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.custom_quiz_questions (
 id uuid primary key default gen_random_uuid(),
 quiz_id uuid not null references public.custom_quiz_orders(id) on delete cascade,
 position smallint not null check (position between 1 and 10),
 prompt text not null check (char_length(btrim(prompt)) between 1 and 180),
 unique(quiz_id,position),
 unique(id,quiz_id)
);
create table if not exists public.custom_quiz_options (
 id uuid primary key default gen_random_uuid(),
 question_id uuid not null references public.custom_quiz_questions(id) on delete cascade,
 position smallint not null check (position between 1 and 4),
 option_text text not null check (char_length(btrim(option_text)) between 1 and 100),
 unique(question_id,position),
 unique(question_id,id)
);
create table if not exists public.custom_quiz_answers (
 question_id uuid primary key references public.custom_quiz_questions(id) on delete cascade,
 correct_option_id uuid not null,
 foreign key(question_id,correct_option_id)
  references public.custom_quiz_options(question_id,id) on delete cascade
);
create index if not exists custom_quiz_orders_owner_id_idx
  on public.custom_quiz_orders(owner_id);
create index if not exists custom_quiz_answers_question_option_idx
  on public.custom_quiz_answers(question_id,correct_option_id);

alter table public.custom_quiz_orders enable row level security;
alter table public.custom_quiz_questions enable row level security;
alter table public.custom_quiz_options enable row level security;
alter table public.custom_quiz_answers enable row level security;
drop policy if exists "Owners read their custom quiz drafts" on public.custom_quiz_orders;
drop policy if exists "Owners read their custom quiz drafts" on public.custom_quiz_orders;
create policy "Owners read their custom quiz drafts" on public.custom_quiz_orders
 for select to authenticated using(owner_id=auth.uid());
drop policy if exists "Owners create custom quiz drafts" on public.custom_quiz_orders;
drop policy if exists "Owners create custom quiz drafts" on public.custom_quiz_orders;
create policy "Owners create custom quiz drafts" on public.custom_quiz_orders
 for insert to authenticated with check(owner_id=auth.uid() and status='draft' and base_price_toman=100000);
drop policy if exists "Owners update custom quiz drafts" on public.custom_quiz_orders;
drop policy if exists "Owners update custom quiz drafts" on public.custom_quiz_orders;
create policy "Owners update custom quiz drafts" on public.custom_quiz_orders
 for update to authenticated using(owner_id=auth.uid() and status='draft')
 with check(owner_id=auth.uid() and status='draft' and base_price_toman=100000);
drop policy if exists "Owners manage questions in drafts" on public.custom_quiz_questions;
drop policy if exists "Owners manage questions in drafts" on public.custom_quiz_questions;
create policy "Owners manage questions in drafts" on public.custom_quiz_questions for all to authenticated
 using(exists(select 1 from public.custom_quiz_orders q where q.id=quiz_id and q.owner_id=auth.uid() and q.status='draft'))
 with check(exists(select 1 from public.custom_quiz_orders q where q.id=quiz_id and q.owner_id=auth.uid() and q.status='draft'));
drop policy if exists "Owners manage options in drafts" on public.custom_quiz_options;
drop policy if exists "Owners manage options in drafts" on public.custom_quiz_options;
create policy "Owners manage options in drafts" on public.custom_quiz_options for all to authenticated
 using(exists(select 1 from public.custom_quiz_questions p join public.custom_quiz_orders q on q.id=p.quiz_id where p.id=question_id and q.owner_id=auth.uid() and q.status='draft'))
 with check(exists(select 1 from public.custom_quiz_questions p join public.custom_quiz_orders q on q.id=p.quiz_id where p.id=question_id and q.owner_id=auth.uid() and q.status='draft'));
drop policy if exists "Owners manage answers in drafts" on public.custom_quiz_answers;
drop policy if exists "Owners manage answers in drafts" on public.custom_quiz_answers;
create policy "Owners manage answers in drafts" on public.custom_quiz_answers for all to authenticated
 using(exists(select 1 from public.custom_quiz_questions p join public.custom_quiz_orders q on q.id=p.quiz_id where p.id=question_id and q.owner_id=auth.uid() and q.status='draft'))
 with check(exists(select 1 from public.custom_quiz_questions p join public.custom_quiz_orders q on q.id=p.quiz_id where p.id=question_id and q.owner_id=auth.uid() and q.status='draft'));
revoke all on public.custom_quiz_orders,public.custom_quiz_questions,public.custom_quiz_options,public.custom_quiz_answers from anon,authenticated;
grant select,insert,update on public.custom_quiz_orders to authenticated;
grant select,insert,update,delete on public.custom_quiz_questions to authenticated;
grant select,insert,update,delete on public.custom_quiz_options to authenticated;
grant select,insert,update,delete on public.custom_quiz_answers to authenticated;
-- No public read policy or participant API is created. Publication and scoring need
-- a separate server-side implementation that never returns this answer table.
