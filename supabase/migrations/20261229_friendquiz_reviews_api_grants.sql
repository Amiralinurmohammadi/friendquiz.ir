-- Give the browser client only the table privileges required by the existing review API.
-- Row visibility and insert ownership remain enforced by the existing RLS policies.
-- Deliberately do not grant anonymous INSERT or authenticated UPDATE/DELETE.
GRANT SELECT ON TABLE public.friendquiz_reviews TO anon, authenticated;
GRANT INSERT ON TABLE public.friendquiz_reviews TO authenticated;
