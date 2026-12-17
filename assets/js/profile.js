(() => {
  "use strict";
  const CONFIG = window.FRIENDQUIZ_REVIEW_CONFIG || {};
  const COPY = {
    fa: {
      title:"حساب کاربری FriendQuiz", subtitle:"برای مدیریت حساب خود وارد شو.", login:"ورود", signup:"ثبت‌نام",
      email:"ایمیل", password:"رمز عبور", displayName:"نام نمایشی", emailPlaceholder:"name@example.com",
      displayPlaceholder:"مثلاً دوست‌دار کوییز", loginAction:"ورود به حساب", signupAction:"ساخت حساب",
      accountTitle:"پروفایل من", accountSubtitle:"اطلاعات حساب تو", joined:"تاریخ عضویت", save:"ذخیره نام",
      logout:"خروج از حساب", privacy:"ایمیل و اطلاعات ورود خصوصی‌اند؛ نام نمایشی تو هنگام حضور در جدول امتیازات عمومی دیده می‌شود. از نام مستعار استفاده کن.",
      close:"بستن", authUnavailable:"اتصال به سامانه حساب کاربری برقرار نشد. کمی بعد دوباره تلاش کن.",
      invalidLogin:"ایمیل یا رمز عبور درست نیست.", userExists:"این ایمیل قبلاً ثبت‌نام کرده است. وارد حساب شو.",
      weakPassword:"رمز عبور باید حداقل ۶ نویسه داشته باشد.", signupCheck:"حساب ساخته شد. برای تکمیل ثبت‌نام، ایمیلت را بررسی و تأیید کن.",
      signupDone:"حساب با موفقیت ساخته شد.", loginDone:"با موفقیت وارد شدی.", saveDone:"نام نمایشی ذخیره شد.",
      nameError:"نام نمایشی باید بین ۲ تا ۳۰ نویسه باشد.", genericError:"مشکلی پیش آمد. دوباره تلاش کن.",
      working:"در حال انجام…", loggedOut:"ورود / ثبت‌نام", myAccount:"حساب من", passwordHint:"حداقل ۶ نویسه"
    },
    en: {
      title:"FriendQuiz account", subtitle:"Sign in to manage your account.", login:"Log in", signup:"Sign up",
      email:"Email", password:"Password", displayName:"Display name", emailPlaceholder:"name@example.com",
      displayPlaceholder:"Your display name", loginAction:"Log in", signupAction:"Create account",
      accountTitle:"My profile", accountSubtitle:"Your account details", joined:"Joined", save:"Save name",
      logout:"Sign out", privacy:"Your email and sign-in details stay private. Your display name appears on the public leaderboard when you earn coins; use a nickname.",
      close:"Close", authUnavailable:"Could not connect to account services. Please try again later.",
      invalidLogin:"The email or password is incorrect.", userExists:"This email is already registered. Please log in.",
      weakPassword:"Your password must be at least 6 characters.", signupCheck:"Account created. Check your email and confirm your address to finish signing up.",
      signupDone:"Your account was created.", loginDone:"You are now signed in.", saveDone:"Display name saved.",
      nameError:"Display name must be 2–30 characters.", genericError:"Something went wrong. Please try again.",
      working:"Working…", loggedOut:"Log in / Sign up", myAccount:"My account", passwordHint:"At least 6 characters"
    },
    de: {
      title:"FriendQuiz-Konto", subtitle:"Melde dich an, um dein Konto zu verwalten.", login:"Anmelden", signup:"Registrieren",
      email:"E-Mail", password:"Passwort", displayName:"Anzeigename", emailPlaceholder:"name@example.com",
      displayPlaceholder:"Dein Anzeigename", loginAction:"Anmelden", signupAction:"Konto erstellen",
      accountTitle:"Mein Profil", accountSubtitle:"Deine Kontodaten", joined:"Mitglied seit", save:"Namen speichern",
      logout:"Abmelden", privacy:"Deine E-Mail und Anmeldedaten bleiben privat. Dein Anzeigename erscheint in der öffentlichen Rangliste, wenn du Coins sammelst; nutze einen Spitznamen.",
      close:"Schließen", authUnavailable:"Die Kontodienste sind nicht erreichbar. Bitte versuche es später erneut.",
      invalidLogin:"E-Mail oder Passwort ist falsch.", userExists:"Diese E-Mail ist bereits registriert. Bitte melde dich an.",
      weakPassword:"Das Passwort muss mindestens 6 Zeichen haben.", signupCheck:"Konto erstellt. Bitte bestätige deine E-Mail-Adresse.",
      signupDone:"Dein Konto wurde erstellt.", loginDone:"Du bist angemeldet.", saveDone:"Anzeigename gespeichert.",
      nameError:"Der Anzeigename muss 2 bis 30 Zeichen lang sein.", genericError:"Etwas ist schiefgelaufen. Bitte versuche es erneut.",
      working:"Wird ausgeführt…", loggedOut:"Anmelden / Registrieren", myAccount:"Mein Konto", passwordHint:"Mindestens 6 Zeichen"
    },
    es: {
      title:"Cuenta de FriendQuiz", subtitle:"Inicia sesión para administrar tu cuenta.", login:"Iniciar sesión", signup:"Registrarse",
      email:"Correo electrónico", password:"Contraseña", displayName:"Nombre visible", emailPlaceholder:"nombre@example.com",
      displayPlaceholder:"Tu nombre visible", loginAction:"Iniciar sesión", signupAction:"Crear cuenta",
      accountTitle:"Mi perfil", accountSubtitle:"Los datos de tu cuenta", joined:"Se unió", save:"Guardar nombre",
      logout:"Cerrar sesión", privacy:"Tu correo y tus datos de acceso son privados. Tu nombre visible aparece en la clasificación pública cuando consigues monedas; usa un apodo.",
      close:"Cerrar", authUnavailable:"No se pudo conectar con el servicio de cuentas. Inténtalo más tarde.",
      invalidLogin:"El correo o la contraseña no son correctos.", userExists:"Este correo ya está registrado. Inicia sesión.",
      weakPassword:"La contraseña debe tener al menos 6 caracteres.", signupCheck:"Cuenta creada. Revisa tu correo y confirma la dirección para terminar.",
      signupDone:"Tu cuenta se creó correctamente.", loginDone:"Has iniciado sesión.", saveDone:"Nombre visible guardado.",
      nameError:"El nombre visible debe tener entre 2 y 30 caracteres.", genericError:"Se produjo un error. Inténtalo de nuevo.",
      working:"Procesando…", loggedOut:"Iniciar sesión / Registrarse", myAccount:"Mi cuenta", passwordHint:"Al menos 6 caracteres"
    }
  };
  const locale = () => {
    const lang = (document.documentElement.lang || "fa").toLowerCase().slice(0,2);
    return COPY[lang] ? lang : "en";
  };
  const t = (key) => COPY[locale()][key] || COPY.en[key] || key;
  const byId = (id) => document.getElementById(id);
  let client = null, activeUser = null, previousFocus = null, mode = "login";

  const modalMarkup =
    '<div id="fqProfileModal" class="fq-profile-modal" hidden>' +
      '<div class="fq-profile-backdrop" data-fqp-close></div>' +
      '<section class="fq-profile-dialog" role="dialog" aria-modal="true" aria-labelledby="fqProfileTitle" tabindex="-1">' +
        '<button class="fq-profile-close" type="button" data-fqp-close>×</button>' +
        '<header class="fq-profile-heading"><div class="fq-profile-mark" aria-hidden="true">FQ</div>' +
          '<div><h2 id="fqProfileTitle" data-fqp-text="title"></h2><p data-fqp-text="subtitle"></p></div></header>' +
        '<div id="fqAuthPanel">' +
          '<div class="fq-profile-tabs" role="group">' +
            '<button type="button" id="fqLoginTab" class="is-active" data-fqp-text="login" aria-pressed="true"></button>' +
            '<button type="button" id="fqSignupTab" data-fqp-text="signup" aria-pressed="false"></button></div>' +
          '<form id="fqAuthForm" class="fq-profile-form" novalidate>' +
            '<label class="fq-profile-field" id="fqNameField" hidden><span data-fqp-text="displayName"></span>' +
              '<input id="fqDisplayName" type="text" maxlength="30" autocomplete="nickname" data-fqp-placeholder="displayPlaceholder"></label>' +
            '<label class="fq-profile-field"><span data-fqp-text="email"></span>' +
              '<input id="fqEmail" type="email" required maxlength="254" autocomplete="email" inputmode="email" data-fqp-placeholder="emailPlaceholder"></label>' +
            '<label class="fq-profile-field"><span data-fqp-text="password"></span>' +
              '<input id="fqPassword" type="password" required minlength="6" maxlength="72" autocomplete="current-password">' +
              '<small data-fqp-text="passwordHint"></small></label>' +
            '<button id="fqAuthSubmit" class="fq-profile-primary" type="submit" data-fqp-text="loginAction"></button></form>' +
          '<p id="fqAuthStatus" class="fq-profile-status" role="status" aria-live="polite"></p></div>' +
        '<div id="fqAccountPanel" hidden>' +
          '<div class="fq-profile-user"><div class="fq-profile-avatar" id="fqProfileAvatar" aria-hidden="true">F</div>' +
            '<div class="fq-profile-user-copy"><h3 data-fqp-text="accountTitle"></h3><p data-fqp-text="accountSubtitle"></p></div></div>' +
          '<div class="fq-profile-email"><span data-fqp-text="email"></span><strong id="fqProfileEmail"></strong></div>' +
          '<div class="fq-profile-joined"><span data-fqp-text="joined"></span><strong id="fqProfileJoined">—</strong></div>' +
          '<form id="fqNameForm" class="fq-profile-form"><label class="fq-profile-field"><span data-fqp-text="displayName"></span>' +
            '<input id="fqProfileName" type="text" maxlength="30" autocomplete="nickname"></label>' +
            '<button class="fq-profile-primary" type="submit" data-fqp-text="save"></button></form>' +
          '<p id="fqAccountStatus" class="fq-profile-status" role="status" aria-live="polite"></p>' +
          '<button id="fqLogout" type="button" class="fq-profile-logout" data-fqp-text="logout"></button></div>' +
        '<p class="fq-profile-privacy" data-fqp-text="privacy"></p></section></div>';

  function applyCopy() {
    const root = byId("fqProfileModal");
    if (!root) return;
    root.querySelectorAll("[data-fqp-text]").forEach((node) => { node.textContent = t(node.dataset.fqpText); });
    root.querySelectorAll("[data-fqp-placeholder]").forEach((node) => { node.placeholder = t(node.dataset.fqpPlaceholder); });
    const close = root.querySelector(".fq-profile-close");
    if (close) close.setAttribute("aria-label", t("close"));
    const pass = byId("fqPassword");
    if (pass) pass.autocomplete = mode === "signup" ? "new-password" : "current-password";
    updateModeUI();
    updateNav();
  }
  function setStatus(id, message, type) {
    const node = byId(id);
    if (!node) return;
    node.textContent = message || "";
    node.className = "fq-profile-status" + (type ? " " + type : "");
  }
  function updateNav() {
    const button = byId("profileBtn"), small = byId("profileBtnStatus");
    const avatar = button && button.querySelector(".profile-avatar");
    if (!button || !small) return;
    small.textContent = activeUser ? t("myAccount") : t("loggedOut");
    const name = activeUser && activeUser.user_metadata && activeUser.user_metadata.display_name;
    if (avatar) avatar.textContent = name ? String(name).trim().charAt(0).toLocaleUpperCase() : (activeUser ? "✓" : "👤");
    button.setAttribute("aria-label", activeUser ? t("myAccount") : t("loggedOut"));
  }
  function updateModeUI() {
    const loginTab = byId("fqLoginTab"), signupTab = byId("fqSignupTab");
    const nameField = byId("fqNameField"), submit = byId("fqAuthSubmit");
    if (!loginTab || !signupTab || !nameField || !submit) return;
    const signup = mode === "signup";
    nameField.hidden = !signup;
    loginTab.classList.toggle("is-active", !signup);
    signupTab.classList.toggle("is-active", signup);
    loginTab.setAttribute("aria-pressed", String(!signup));
    signupTab.setAttribute("aria-pressed", String(signup));
    submit.textContent = t(signup ? "signupAction" : "loginAction");
  }
  function showAuthPanel() {
    byId("fqAuthPanel").hidden = false;
    byId("fqAccountPanel").hidden = true;
    setStatus("fqAuthStatus", "", "");
    applyCopy();
  }
  function showAccountPanel(user) {
    activeUser = user || activeUser;
    byId("fqAuthPanel").hidden = true;
    byId("fqAccountPanel").hidden = false;
    const metadata = activeUser && activeUser.user_metadata || {};
    const displayName = String(metadata.display_name || "").trim();
    byId("fqProfileName").value = displayName;
    byId("fqProfileEmail").textContent = activeUser && activeUser.email ? activeUser.email : "—";
    byId("fqProfileAvatar").textContent = displayName ? displayName.charAt(0).toLocaleUpperCase() : "👤";
    const created = activeUser && activeUser.created_at ? new Date(activeUser.created_at) : null;
    const dateLocale = locale() === "fa" ? "fa-IR" : locale() === "de" ? "de-DE" : locale() === "es" ? "es-ES" : "en-US";
    byId("fqProfileJoined").textContent = created && !Number.isNaN(created.getTime())
      ? new Intl.DateTimeFormat(dateLocale, { dateStyle: "medium" }).format(created) : "—";
    setStatus("fqAccountStatus", "", "");
    applyCopy();
  }
  function openModal() {
    previousFocus = document.activeElement;
    const modal = byId("fqProfileModal");
    modal.hidden = false;
    document.body.classList.add("fq-profile-open");
    applyCopy();
    if (!client) {
      showAuthPanel();
      setStatus("fqAuthStatus", t("authUnavailable"), "error");
      return;
    }
    client.auth.getSession().then(({ data, error }) => {
      if (error) {
        showAuthPanel();
        setStatus("fqAuthStatus", t("genericError"), "error");
      } else if (data && data.session && data.session.user) showAccountPanel(data.session.user);
      else showAuthPanel();
    }).catch(() => {
      showAuthPanel();
      setStatus("fqAuthStatus", t("genericError"), "error");
    });
    const close = modal.querySelector(".fq-profile-close");
    if (close) close.focus();
  }
  function closeModal() {
    const modal = byId("fqProfileModal");
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("fq-profile-open");
    if (previousFocus && typeof previousFocus.focus === "function") previousFocus.focus();
  }
  function friendlyError(error) {
    const message = String(error && error.message || "").toLowerCase();
    if (message.includes("invalid login credentials")) return t("invalidLogin");
    if (message.includes("already registered") || message.includes("user already exists")) return t("userExists");
    if (message.includes("password") && (message.includes("at least") || message.includes("short"))) return t("weakPassword");
    return t("genericError");
  }
  async function submitAuth(event) {
    event.preventDefault();
    if (!client) { setStatus("fqAuthStatus", t("authUnavailable"), "error"); return; }
    const email = byId("fqEmail").value.trim(), password = byId("fqPassword").value;
    const displayName = byId("fqDisplayName").value.trim();
    if (!email || !password) return;
    if (mode === "signup" && (displayName.length < 2 || displayName.length > 30)) {
      setStatus("fqAuthStatus", t("nameError"), "error"); return;
    }
    if (password.length < 6) { setStatus("fqAuthStatus", t("weakPassword"), "error"); return; }
    const submit = byId("fqAuthSubmit");
    submit.disabled = true;
    submit.textContent = t("working");
    setStatus("fqAuthStatus", "", "");
    try {
      if (mode === "signup") {
        const { data, error } = await client.auth.signUp({
          email, password, options: { data: { display_name: displayName } }
        });
        if (error) throw error;
        if (data && data.session && data.user) {
          showAccountPanel(data.user);
          setStatus("fqAccountStatus", t("signupDone"), "success");
        } else setStatus("fqAuthStatus", t("signupCheck"), "success");
      } else {
        const { data, error } = await client.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (data && data.user) {
          showAccountPanel(data.user);
          setStatus("fqAccountStatus", t("loginDone"), "success");
        }
      }
    } catch (error) {
      setStatus("fqAuthStatus", friendlyError(error), "error");
    } finally {
      submit.disabled = false;
      updateModeUI();
    }
  }
  async function saveName(event) {
    event.preventDefault();
    const name = byId("fqProfileName").value.trim();
    if (name.length < 2 || name.length > 30) { setStatus("fqAccountStatus", t("nameError"), "error"); return; }
    const submit = byId("fqNameForm").querySelector('button[type="submit"]');
    submit.disabled = true;
    setStatus("fqAccountStatus", t("working"), "");
    try {
      const { data, error } = await client.auth.updateUser({ data: { display_name: name } });
      if (error) throw error;
      activeUser = data.user;
      showAccountPanel(activeUser);
      setStatus("fqAccountStatus", t("saveDone"), "success");
      updateNav();
    } catch (error) {
      setStatus("fqAccountStatus", friendlyError(error), "error");
    } finally { submit.disabled = false; }
  }
  async function logout() {
    if (!client) return;
    const button = byId("fqLogout");
    button.disabled = true;
    try {
      const { error } = await client.auth.signOut({ scope: "local" });
      if (error) throw error;
      activeUser = null;
      showAuthPanel();
      updateNav();
    } catch (_) {
      setStatus("fqAccountStatus", t("genericError"), "error");
    } finally { button.disabled = false; }
  }
  function init() {
    const navButton = byId("profileBtn");
    if (!navButton) return;
    document.body.insertAdjacentHTML("beforeend", modalMarkup);
    navButton.addEventListener("click", openModal);
    byId("fqLoginTab").addEventListener("click", () => { mode = "login"; showAuthPanel(); });
    byId("fqSignupTab").addEventListener("click", () => { mode = "signup"; showAuthPanel(); });
    byId("fqAuthForm").addEventListener("submit", submitAuth);
    byId("fqNameForm").addEventListener("submit", saveName);
    byId("fqLogout").addEventListener("click", logout);
    byId("fqProfileModal").addEventListener("click", (event) => {
      if (event.target.closest("[data-fqp-close]")) closeModal();
    });
    document.addEventListener("keydown", (event) => {
      const modal = byId("fqProfileModal");
      if (!modal || modal.hidden) return;
      if (event.key === "Escape") { closeModal(); return; }
      if (event.key === "Tab") {
        const items = Array.from(modal.querySelectorAll("button:not(:disabled), input:not(:disabled)"))
          .filter((node) => !node.closest("[hidden]"));
        if (!items.length) return;
        const first = items[0], last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    });
    try {
      const validUrl = new URL(String(CONFIG.supabaseUrl || ""));
      const validKey = typeof CONFIG.supabaseAnonKey === "string" && CONFIG.supabaseAnonKey.trim().length > 20;
      if (validUrl.protocol === "https:" && validKey && window.supabase && typeof window.supabase.createClient === "function") {
        client = window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey, {
          auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true }
        });
      }
    } catch (_) { client = null; }
    if (client) {
      client.auth.onAuthStateChange((event, session) => {
        activeUser = session && session.user ? session.user : null;
        updateNav();
        const modal = byId("fqProfileModal");
        if (modal && !modal.hidden) {
          if (activeUser) showAccountPanel(activeUser);
          else if (event === "SIGNED_OUT") showAuthPanel();
        }
      });
      client.auth.getSession().then(({ data }) => {
        activeUser = data && data.session ? data.session.user : null;
        updateNav();
      }).catch(() => updateNav());
    } else updateNav();
    new MutationObserver(() => applyCopy()).observe(document.documentElement, {
      attributes: true, attributeFilter: ["lang"]
    });
    applyCopy();
    const params = new URLSearchParams(window.location.search);
    if (params.get("profile") === "1") {
      // The coin-game leaderboard can link here to open the existing account dialog.
      window.history.replaceState(null, "", window.location.pathname + window.location.hash);
      window.setTimeout(openModal, 0);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();