(() => {
  "use strict";
  const config = window.FRIENDQUIZ_REVIEW_CONFIG || {};
  const login = document.getElementById("navLoginLink");
  const signup = document.getElementById("navSignupLink");
  const profile = document.getElementById("navProfileLink");
  const nav = document.querySelector(".primary-nav");
  if (!login || !signup || !profile) return;

  function setSignedIn(signedIn) {
    login.hidden = !!signedIn;
    signup.hidden = !!signedIn;
    profile.hidden = !signedIn;
    if (nav) nav.classList.toggle("has-session", !!signedIn);
  }
  setSignedIn(false);

  try {
    const endpoint = new URL(String(config.supabaseUrl || ""));
    const configured = endpoint.protocol === "https:" &&
      typeof config.supabaseAnonKey === "string" && config.supabaseAnonKey.trim().length > 20;
    if (!configured || !window.supabase || typeof window.supabase.createClient !== "function") return;

    const client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, {
      auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true }
    });
    client.auth.getSession().then((result) => {
      setSignedIn(!!(result.data && result.data.session));
    }).catch(() => setSignedIn(false));
    client.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED" || event === "INITIAL_SESSION") {
        setSignedIn(!!session);
      } else if (event === "SIGNED_OUT") {
        setSignedIn(false);
      }
    });
  } catch (error) {
    setSignedIn(false);
  }
})();