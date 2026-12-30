-- Grant only the API operations required by the existing review UI.
-- Existing RLS policies continue to restrict row visibility and owner-bound inserts.
GRANT SELECT ON TABLE public.friendquiz_reviews TO anon, authenticated;
GRANT INSERT ON TABLE public.friendquiz_reviews TO authenticated;
