/*
 * FriendQuiz public reviews configuration.
 *
 * Create a Supabase project, run supabase/reviews.sql in its SQL Editor,
 * then paste your Project URL and the PUBLIC anon/publishable key below.
 *
 * IMPORTANT:
 * - This file is public. Use only the anon/publishable key.
 * - NEVER put a service_role or secret key in this file.
 * - Row Level Security in supabase/reviews.sql protects pending reviews.
 */
window.FRIENDQUIZ_REVIEW_CONFIG = {
  supabaseUrl: "https://klmbahwnrrnraxftfkhk.supabase.co",
  supabaseAnonKey: "sb_publishable_JwrJ1RbRRXQWXof_bfEimA_QTGcR_HJ",
  // Show the widget; the client uses multilingual FAQ replies until server secrets are ready.
  fqHelperEnabled: true,
  // AI API requests stay off until the owner explicitly enables metered OpenAI usage.
  fqHelperAiEnabled: false
};
