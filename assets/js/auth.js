(() => {
  "use strict";

  const CONFIG = window.FRIENDQUIZ_REVIEW_CONFIG || {};
  const LANG_KEY = "friendQuizLang";
  const THEME_KEY = "friendQuizTheme";
  const USERNAME_RE = /^[a-z0-9_]{3,24}$/;
  const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
  const $ = (id) => document.getElementById(id);
  const state = { client: null, user: null, profile: null, pendingEmail: "", lang: "fa", busy: false, recovery: false };

  const COPY = {
    fa: {
      brandSubtitle:"حساب کاربری",languageLabel:"زبان",eyebrow:"حساب FriendQuiz",pageHeading:"به فضای کاربری FriendQuiz خوش آمدی",pageIntro:"یک حساب بساز تا بتوانی پروفایل خودت را مدیریت کنی. برای شرکت در آزمون دوستی همچنان به حساب نیاز نداری.",
      setupTitle:"اتصال حساب کاربری هنوز کامل نشده است",setupText:"برای فعال‌شدن ثبت‌نام و ورود، مدیر سایت باید پروژه Supabase را در فایل تنظیمات عمومی و داشبورد آن پیکربندی کند. در این وضعیت هیچ حسابی ساخته نمی‌شود.",setupGuide:"راهنمای راه‌اندازی برای مدیر سایت",
      loginTab:"ورود",signupTab:"ثبت‌نام",loginHeading:"ورود به حساب",loginIntro:"با ایمیل و رمز عبورت وارد شو.",signupHeading:"ساخت حساب جدید",signupIntro:"فقط اطلاعات ضروری حساب را وارد کن.",
      emailLabel:"ایمیل",emailPlaceholder:"name@example.com",passwordLabel:"رمز عبور",showPassword:"نمایش",hidePassword:"مخفی",forgotPassword:"رمز عبور را فراموش کرده‌ام",loginSubmit:"ورود",displayNameLabel:"نام نمایشی",displayNamePlaceholder:"نامی که نمایش داده می‌شود",usernameLabel:"نام کاربری یکتا",usernameHelp:"۳ تا ۲۴ نویسه؛ فقط حروف انگلیسی کوچک، عدد و زیرخط.",passwordHelp:"حداقل ۱۰ نویسه و ترکیبی از حروف و عدد انتخاب کن.",confirmPasswordLabel:"تکرار رمز عبور",privacyNote:"ایمیل خصوصی می‌ماند. برای نام نمایشی بهتر است از نام مستعار استفاده کنی و اطلاعات شخصی اضافه وارد نکنی.",signupSubmit:"ساخت حساب",
      forgotHeading:"بازیابی رمز عبور",forgotIntro:"ایمیل حسابت را وارد کن تا در صورت وجود حساب، راهنمای بازیابی برایت ارسال شود.",sendResetLink:"ارسال لینک بازیابی",backToLogin:"بازگشت به ورود",newPasswordHeading:"انتخاب رمز عبور جدید",newPasswordIntro:"رمز عبور تازه‌ای برای حسابت انتخاب کن.",saveNewPassword:"ذخیره رمز جدید",confirmTitle:"ایمیلت را تأیید کن",confirmText:"برای فعال‌شدن حساب، پیوند تأیید ارسال‌شده به ایمیلت را باز کن.",resendConfirmation:"ارسال دوباره ایمیل تأیید",
      authFootnote:"نشست حساب از طریق Supabase مدیریت می‌شود. رمز عبور در کد یا دیتابیس عمومی FriendQuiz ذخیره نمی‌شود.",dashboardEyebrow:"فضای شخصی",dashboardTitle:"پروفایل من",dashboardIntro:"اطلاعات قابل‌نمایش حساب خودت را مدیریت کن.",signOut:"خروج از حساب",avatarLabel:"تصویر پروفایل (اختیاری)",avatarHelp:"PNG، JPG یا WebP؛ حداکثر ۲ مگابایت.",saveProfile:"ذخیره تغییرات",memberSince:"عضویت از:",settingsTitle:"تنظیمات حساب",settingsIntro:"برای امنیت بیشتر، هر از گاهی رمز عبورت را به‌روزرسانی کن.",newPasswordLabel:"رمز عبور جدید",changePassword:"تغییر رمز عبور",backHome:"بازگشت به FriendQuiz",footerNote:"آزمون دوستی همچنان بدون ثبت‌نام قابل استفاده است.",
      usernameChecking:"در حال بررسی نام کاربری…",usernameAvailable:"این نام کاربری آزاد است.",usernameTaken:"این نام کاربری قبلاً انتخاب شده است.",usernameInvalid:"نام کاربری باید ۳ تا ۲۴ نویسه و شامل حروف کوچک انگلیسی، عدد یا زیرخط باشد.",passwordWeak:"رمز عبور باید حداقل ۱۰ نویسه و شامل حرف و عدد باشد.",passwordMismatch:"رمزهای عبور یکسان نیستند.",genericError:"انجام عملیات ممکن نشد. دوباره تلاش کن.",configMissing:"اتصال Supabase تنظیم نشده است.",schemaMissing:"ساختار احراز هویت در Supabase هنوز نصب نشده است. مدیر سایت باید فایل SQL راه‌اندازی را اجرا کند.",loginFailed:"ایمیل یا رمز عبور درست نیست؛ اگر ایمیلت تأیید نشده، ابتدا آن را تأیید کن.",emailNotConfirmed:"ایمیل هنوز تأیید نشده است. ایمیل تأیید را بررسی یا دوباره ارسال کن.",signupSuccess:"حساب ساخته شد. برای فعال‌سازی، ایمیل تأیید را باز کن.",signupError:"ثبت‌نام انجام نشد. اطلاعات را بررسی کن و دوباره تلاش کن.",resetSent:"اگر حسابی با این ایمیل وجود داشته باشد، راهنمای بازیابی برای آن ارسال می‌شود.",passwordUpdated:"رمز عبور با موفقیت تغییر کرد.",profileSaved:"تغییرات پروفایل ذخیره شد.",profileLoaded:"پروفایل بارگذاری شد.",signedOut:"از حساب خارج شدی.",verificationVerified:"ایمیل تأیید شده است.",verificationPending:"ایمیل هنوز تأیید نشده است.",memberDateUnknown:"نامشخص",avatarUploaded:"تصویر پروفایل به‌روزرسانی شد.",avatarTooLarge:"حجم تصویر باید حداکثر ۲ مگابایت باشد.",avatarInvalid:"فقط تصویر PNG، JPG یا WebP مجاز است.",resendSent:"در صورت امکان، ایمیل تأیید دوباره ارسال شد.",passwordStrength0:"قدرت رمز: ضعیف",passwordStrength1:"قدرت رمز: متوسط",passwordStrength2:"قدرت رمز: خوب",passwordStrength3:"قدرت رمز: قوی",setupDone:"پیکربندی آماده است.",confirmPasswordLabel2:"تکرار رمز عبور"
    },
    en: {
      brandSubtitle:"Account",languageLabel:"Language",eyebrow:"FriendQuiz account",pageHeading:"Welcome to your FriendQuiz account",pageIntro:"Create an account to manage your profile. You can still take the friendship quiz without signing up.",
      setupTitle:"Account connection is not configured yet",setupText:"The site owner must configure the Supabase project in the public settings file and dashboard before registration and sign-in can work. No account will be created in this state.",setupGuide:"Setup guide for the site owner",
      loginTab:"Sign in",signupTab:"Create account",loginHeading:"Sign in to your account",loginIntro:"Use your email and password.",signupHeading:"Create a new account",signupIntro:"Only enter the information needed for your account.",
      emailLabel:"Email",emailPlaceholder:"name@example.com",passwordLabel:"Password",showPassword:"Show",hidePassword:"Hide",forgotPassword:"Forgot password?",loginSubmit:"Sign in",displayNameLabel:"Display name",displayNamePlaceholder:"Name shown on your profile",usernameLabel:"Unique username",usernameHelp:"3–24 characters; lowercase English letters, numbers and underscores only.",passwordHelp:"Use at least 10 characters with a mix of letters and numbers.",confirmPasswordLabel:"Confirm password",privacyNote:"Your email stays private. Consider using a nickname and do not add unnecessary personal details.",signupSubmit:"Create account",
      forgotHeading:"Reset your password",forgotIntro:"Enter your email. If an account matches, reset instructions will be sent.",sendResetLink:"Send reset link",backToLogin:"Back to sign in",newPasswordHeading:"Choose a new password",newPasswordIntro:"Set a new password for your account.",saveNewPassword:"Save new password",confirmTitle:"Verify your email",confirmText:"Open the verification link sent to your email to activate your account.",resendConfirmation:"Resend verification email",
      authFootnote:"Supabase manages the account session. Your password is never stored in FriendQuiz code or its public database.",dashboardEyebrow:"Personal space",dashboardTitle:"My profile",dashboardIntro:"Manage the profile information associated with your account.",signOut:"Sign out",avatarLabel:"Profile picture (optional)",avatarHelp:"PNG, JPG or WebP; up to 2 MB.",saveProfile:"Save changes",memberSince:"Member since:",settingsTitle:"Account settings",settingsIntro:"For better security, update your password from time to time.",newPasswordLabel:"New password",changePassword:"Change password",backHome:"Back to FriendQuiz",footerNote:"The friendship quiz remains available without an account.",
      usernameChecking:"Checking username…",usernameAvailable:"This username is available.",usernameTaken:"This username is already taken.",usernameInvalid:"Use 3–24 lowercase English letters, numbers or underscores.",passwordWeak:"Use at least 10 characters including letters and numbers.",passwordMismatch:"The passwords do not match.",genericError:"The operation could not be completed. Please try again.",configMissing:"Supabase is not configured.",schemaMissing:"The Supabase authentication schema has not been installed. The site owner must run the setup SQL file.",loginFailed:"Email or password is incorrect. If your email is not verified, verify it first.",emailNotConfirmed:"Your email is not verified yet. Check or resend the confirmation email.",signupSuccess:"Your account was created. Open the verification email to activate it.",signupError:"Sign-up could not be completed. Check your details and try again.",resetSent:"If an account matches this email, password reset instructions will be sent.",passwordUpdated:"Your password has been updated.",profileSaved:"Your profile changes have been saved.",profileLoaded:"Profile loaded.",signedOut:"You have signed out.",verificationVerified:"Email verified.",verificationPending:"Email not verified yet.",memberDateUnknown:"Unknown",avatarUploaded:"Profile picture updated.",avatarTooLarge:"The image must be no larger than 2 MB.",avatarInvalid:"Only PNG, JPG or WebP images are allowed.",resendSent:"A confirmation email was resent when possible.",passwordStrength0:"Password strength: weak",passwordStrength1:"Password strength: fair",passwordStrength2:"Password strength: good",passwordStrength3:"Password strength: strong",setupDone:"Configuration is ready.",confirmPasswordLabel2:"Confirm password"
    },
    de: {
      brandSubtitle:"Benutzerkonto",languageLabel:"Sprache",eyebrow:"FriendQuiz-Konto",pageHeading:"Willkommen bei deinem FriendQuiz-Konto",pageIntro:"Erstelle ein Konto, um dein Profil zu verwalten. Das Freundschaftsquiz kannst du weiterhin ohne Registrierung nutzen.",
      setupTitle:"Die Kontoverbindung ist noch nicht eingerichtet",setupText:"Der Website-Inhaber muss das Supabase-Projekt in der öffentlichen Konfigurationsdatei und im Dashboard einrichten. In diesem Zustand wird kein Konto erstellt.",setupGuide:"Einrichtungsanleitung für den Website-Inhaber",
      loginTab:"Anmelden",signupTab:"Registrieren",loginHeading:"Bei deinem Konto anmelden",loginIntro:"Verwende deine E-Mail-Adresse und dein Passwort.",signupHeading:"Neues Konto erstellen",signupIntro:"Gib nur die für dein Konto notwendigen Angaben ein.",
      emailLabel:"E-Mail",emailPlaceholder:"name@example.com",passwordLabel:"Passwort",showPassword:"Anzeigen",hidePassword:"Verbergen",forgotPassword:"Passwort vergessen?",loginSubmit:"Anmelden",displayNameLabel:"Anzeigename",displayNamePlaceholder:"Name in deinem Profil",usernameLabel:"Eindeutiger Benutzername",usernameHelp:"3–24 Zeichen; nur kleine englische Buchstaben, Zahlen und Unterstriche.",passwordHelp:"Mindestens 10 Zeichen mit einer Mischung aus Buchstaben und Zahlen.",confirmPasswordLabel:"Passwort bestätigen",privacyNote:"Deine E-Mail bleibt privat. Verwende am besten einen Spitznamen und gib keine unnötigen persönlichen Daten an.",signupSubmit:"Konto erstellen",
      forgotHeading:"Passwort zurücksetzen",forgotIntro:"Gib deine E-Mail ein. Falls ein Konto dazu passt, werden Anweisungen gesendet.",sendResetLink:"Link senden",backToLogin:"Zur Anmeldung",newPasswordHeading:"Neues Passwort wählen",newPasswordIntro:"Lege ein neues Passwort für dein Konto fest.",saveNewPassword:"Neues Passwort speichern",confirmTitle:"E-Mail bestätigen",confirmText:"Öffne den Bestätigungslink in deiner E-Mail, um dein Konto zu aktivieren.",resendConfirmation:"Bestätigungs-E-Mail erneut senden",
      authFootnote:"Supabase verwaltet die Kontositzung. Dein Passwort wird weder im FriendQuiz-Code noch in einer öffentlichen Datenbank gespeichert.",dashboardEyebrow:"Persönlicher Bereich",dashboardTitle:"Mein Profil",dashboardIntro:"Verwalte die Profilangaben deines Kontos.",signOut:"Abmelden",avatarLabel:"Profilbild (optional)",avatarHelp:"PNG, JPG oder WebP; maximal 2 MB.",saveProfile:"Änderungen speichern",memberSince:"Mitglied seit:",settingsTitle:"Kontoeinstellungen",settingsIntro:"Aktualisiere dein Passwort regelmäßig, um dein Konto besser zu schützen.",newPasswordLabel:"Neues Passwort",changePassword:"Passwort ändern",backHome:"Zurück zu FriendQuiz",footerNote:"Das Freundschaftsquiz bleibt ohne Konto nutzbar.",
      usernameChecking:"Benutzername wird geprüft…",usernameAvailable:"Dieser Benutzername ist verfügbar.",usernameTaken:"Dieser Benutzername ist bereits vergeben.",usernameInvalid:"Verwende 3–24 kleine englische Buchstaben, Zahlen oder Unterstriche.",passwordWeak:"Mindestens 10 Zeichen mit Buchstaben und Zahlen verwenden.",passwordMismatch:"Die Passwörter stimmen nicht überein.",genericError:"Der Vorgang konnte nicht abgeschlossen werden. Bitte erneut versuchen.",configMissing:"Supabase ist nicht konfiguriert.",schemaMissing:"Das Supabase-Authentifizierungsschema wurde noch nicht installiert. Der Website-Inhaber muss die SQL-Einrichtung ausführen.",loginFailed:"E-Mail oder Passwort ist falsch. Falls deine E-Mail nicht bestätigt ist, bestätige sie zuerst.",emailNotConfirmed:"Deine E-Mail ist noch nicht bestätigt. Prüfe oder sende die Bestätigung erneut.",signupSuccess:"Dein Konto wurde erstellt. Öffne die Bestätigungs-E-Mail, um es zu aktivieren.",signupError:"Die Registrierung war nicht erfolgreich. Prüfe deine Angaben und versuche es erneut.",resetSent:"Falls ein Konto zu dieser E-Mail passt, werden Anweisungen zum Zurücksetzen gesendet.",passwordUpdated:"Dein Passwort wurde aktualisiert.",profileSaved:"Deine Profiländerungen wurden gespeichert.",profileLoaded:"Profil geladen.",signedOut:"Du hast dich abgemeldet.",verificationVerified:"E-Mail bestätigt.",verificationPending:"E-Mail noch nicht bestätigt.",memberDateUnknown:"Unbekannt",avatarUploaded:"Profilbild aktualisiert.",avatarTooLarge:"Das Bild darf höchstens 2 MB groß sein.",avatarInvalid:"Nur PNG, JPG oder WebP sind erlaubt.",resendSent:"Eine Bestätigungs-E-Mail wurde, sofern möglich, erneut gesendet.",passwordStrength0:"Passwortstärke: schwach",passwordStrength1:"Passwortstärke: mittel",passwordStrength2:"Passwortstärke: gut",passwordStrength3:"Passwortstärke: stark",setupDone:"Konfiguration ist bereit.",confirmPasswordLabel2:"Passwort bestätigen"
    }
  };

  function t(key) { return (COPY[state.lang] && COPY[state.lang][key]) || COPY.fa[key] || key; }
  function showStatus(message, kind) {
    const node = $("globalStatus");
    if (!node) return;
    node.textContent = message || "";
    node.className = "status-message" + (kind ? " " + kind : "");
    node.hidden = !message;
  }
  function validConfig() {
    try {
      const url = new URL(String(CONFIG.supabaseUrl || ""));
      return url.protocol === "https:" && !!url.hostname &&
        typeof CONFIG.supabaseAnonKey === "string" && CONFIG.supabaseAnonKey.trim().length > 20;
    } catch (error) { return false; }
  }
  function renderLanguage() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "fa" ? "rtl" : "ltr";
    document.title = t("pageHeading") + " | FriendQuiz";
    document.querySelectorAll("[data-t]").forEach((el) => { el.textContent = t(el.dataset.t); });
    document.querySelectorAll("[data-ph]").forEach((el) => { el.placeholder = t(el.dataset.ph); });
    document.querySelectorAll(".password-toggle").forEach((el) => {
      const target = $(el.dataset.target);
      el.textContent = target && target.type === "text" ? t("hidePassword") : t("showPassword");
    });
    const picker = $("languagePicker");
    if (picker) picker.value = state.lang;
    updatePasswordStrength();
  }
  function applyTheme() {
    let theme = "light";
    try { theme = localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light"; } catch (error) {}
    document.documentElement.dataset.theme = theme;
    const button = $("themeToggle");
    if (button) button.textContent = theme === "dark" ? "☀" : "◐";
  }
  function setMode(mode) {
    const modes = ["login", "signup", "forgot", "recovery", "confirmation"];
    modes.forEach((name) => {
      const form = $(name === "confirmation" ? "confirmationPanel" : name + (name === "login" || name === "signup" ? "Form" : "Form"));
      if (form) form.hidden = name !== mode;
    });
    $("authTabs").hidden = mode === "forgot" || mode === "recovery" || mode === "confirmation";
    $("loginTab").classList.toggle("active", mode === "login");
    $("signupTab").classList.toggle("active", mode === "signup");
    $("loginTab").setAttribute("aria-selected", mode === "login" ? "true" : "false");
    $("signupTab").setAttribute("aria-selected", mode === "signup" ? "true" : "false");
    $("authWorkspace").hidden = false;
    $("dashboard").hidden = true;
  }
  function setBusy(form, busy) {
    if (!form) return;
    form.querySelectorAll("button[type=submit]").forEach((button) => {
      button.disabled = !!busy;
      button.setAttribute("aria-busy", busy ? "true" : "false");
    });
  }
  function passwordIsStrong(value) {
    return value.length >= 10 && /[A-Za-z]/.test(value) && /[0-9]/.test(value);
  }
  function usernameIsValid(value) { return USERNAME_RE.test(value); }
  function updatePasswordStrength() {
    const input = $("signupPassword");
    const bar = $("passwordStrengthBar");
    if (!input || !bar) return;
    const value = input.value || "";
    let score = 0;
    if (value.length >= 10) score++;
    if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score++;
    if (/[0-9]/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;
    const width = value ? Math.max(12, score * 25) : 0;
    bar.style.width = width + "%";
    bar.style.background = score <= 1 ? "#c8424a" : score === 2 ? "#d29a31" : "#16885a";
    bar.setAttribute("aria-label", t(score <= 1 ? "passwordStrength0" : score === 2 ? "passwordStrength1" : score === 3 ? "passwordStrength2" : "passwordStrength3"));
  }
  function validEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) && value.length <= 254;
  }
  function isSchemaError(error) {
    const message = String(error && (error.message || error.details) || "").toLowerCase();
    return !!error && (error.code === "PGRST202" || error.code === "42P01" || message.includes("is_username_available") || message.includes("profiles"));
  }
  async function usernameAvailable(username) {
    if (!state.client) return false;
    const result = await state.client.rpc("is_username_available", { candidate: username });
    if (result.error) {
      if (isSchemaError(result.error)) throw new Error("AUTH_SCHEMA_MISSING");
      throw result.error;
    }
    return result.data === true;
  }
  function showSchemaError() {
    showStatus(t("schemaMissing"), "error");
  }
  function mapAuthError(error, context) {
    const code = String(error && error.code || "").toLowerCase();
    const message = String(error && error.message || "").toLowerCase();
    if (code === "email_not_confirmed" || message.includes("email not confirmed")) return t("emailNotConfirmed");
    if (context === "login") return t("loginFailed");
    if (context === "signup" && (error && error.code === "23505" || message.includes("duplicate key") || message.includes("already taken"))) return t("usernameTaken");
    if (isSchemaError(error)) return t("schemaMissing");
    return context === "signup" ? t("signupError") : t("genericError");
  }
  function safeAvatarUrl(url) {
    try {
      const parsed = new URL(String(url || ""));
      const base = new URL(String(CONFIG.supabaseUrl || ""));
      return parsed.protocol === "https:" && parsed.origin === base.origin &&
        parsed.pathname.includes("/storage/v1/object/public/friendquiz-avatars/") ? parsed.href : "";
    } catch (error) { return ""; }
  }
  function initials(value) {
    const words = String(value || "FQ").trim().split(/\s+/).slice(0, 2);
    return words.map((part) => part.charAt(0)).join("").toUpperCase() || "FQ";
  }
  function formatDate(value) {
    if (!value) return t("memberDateUnknown");
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return t("memberDateUnknown");
    const locale = state.lang === "fa" ? "fa-IR" : state.lang === "de" ? "de-DE" : "en-US";
    try { return new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(date); }
    catch (error) { return date.toLocaleDateString(); }
  }
  function renderProfile(profile, user) {
    state.profile = profile;
    state.user = user;
    $("summaryName").textContent = profile.display_name || t("dashboardTitle");
    $("summaryUsername").textContent = "@" + (profile.username || "");
    $("profileDisplayName").value = profile.display_name || "";
    $("profileUsername").value = profile.username || "";
    $("profileEmail").value = user.email || "";
    $("memberSinceDate").textContent = formatDate(profile.created_at || user.created_at);
    $("verificationStatus").textContent = user.email_confirmed_at ? t("verificationVerified") : t("verificationPending");
    const avatar = safeAvatarUrl(profile.avatar_url);
    const image = $("avatarImage");
    const fallback = $("avatarFallback");
    if (avatar) {
      image.src = avatar;
      image.hidden = false;
      fallback.hidden = true;
    } else {
      image.removeAttribute("src");
      image.hidden = true;
      fallback.hidden = false;
      fallback.textContent = initials(profile.display_name || profile.username);
    }
  }
  async function loadProfile(user) {
    if (!state.client || !user) return;
    const result = await state.client.from("profiles")
      .select("id,username,display_name,avatar_url,created_at")
      .eq("id", user.id)
      .single();
    if (result.error || !result.data) {
      if (isSchemaError(result.error)) showSchemaError();
      else showStatus(t("schemaMissing"), "error");
      return;
    }
    renderProfile(result.data, user);
    $("authWorkspace").hidden = true;
    $("dashboard").hidden = false;
  }
  async function showDashboard(user) {
    if (!user || !state.client) return;
    state.user = user;
    await loadProfile(user);
  }
  function openLoggedOut(mode) {
    state.user = null;
    state.profile = null;
    $("dashboard").hidden = true;
    $("authWorkspace").hidden = false;
    setMode(mode || "login");
  }
  async function handleSignUp(event) {
    event.preventDefault();
    if (!state.client) return;
    const form = event.currentTarget;
    const displayName = $("displayName").value.trim();
    const username = $("username").value.trim().toLowerCase();
    const email = $("signupEmail").value.trim().toLowerCase();
    const password = $("signupPassword").value;
    const confirmation = $("confirmPassword").value;
    if (displayName.length < 2 || displayName.length > 40 || !validEmail(email)) {
      showStatus(t("signupError"), "error"); return;
    }
    if (!usernameIsValid(username)) { showStatus(t("usernameInvalid"), "error"); return; }
    if (!passwordIsStrong(password)) { showStatus(t("passwordWeak"), "error"); return; }
    if (password !== confirmation) { showStatus(t("passwordMismatch"), "error"); return; }
    setBusy(form, true);
    showStatus(t("usernameChecking"));
    try {
      const available = await usernameAvailable(username);
      if (!available) { showStatus(t("usernameTaken"), "error"); return; }
      const result = await state.client.auth.signUp({
        email: email,
        password: password,
        options: {
          data: { username: username, display_name: displayName },
          emailRedirectTo: new URL("/account/", window.location.origin).href
        }
      });
      if (result.error) throw result.error;
      state.pendingEmail = email;
      $("confirmationEmail").textContent = email;
      showStatus(t("signupSuccess"), "success");
      if (result.data && result.data.session && result.data.user) {
        await showDashboard(result.data.user);
      } else {
        setMode("confirmation");
      }
    } catch (error) {
      if (error && error.message === "AUTH_SCHEMA_MISSING") showSchemaError();
      else showStatus(mapAuthError(error, "signup"), "error");
    } finally { setBusy(form, false); }
  }
  async function handleLogin(event) {
    event.preventDefault();
    if (!state.client) return;
    const form = event.currentTarget;
    const email = $("loginEmail").value.trim().toLowerCase();
    const password = $("loginPassword").value;
    if (!validEmail(email) || !password) { showStatus(t("loginFailed"), "error"); return; }
    setBusy(form, true);
    $("loginResendConfirmation").hidden = true;
    try {
      const result = await state.client.auth.signInWithPassword({ email: email, password: password });
      if (result.error) throw result.error;
      showStatus("", "");
      await showDashboard(result.data.user);
    } catch (error) {
      const code = String(error && error.code || "").toLowerCase();
      const message = String(error && error.message || "").toLowerCase();
      if (code === "email_not_confirmed" || message.includes("email not confirmed")) {
        state.pendingEmail = email;
        $("loginResendConfirmation").hidden = false;
      }
      showStatus(mapAuthError(error, "login"), "error");
    } finally { setBusy(form, false); }
  }
  async function handleForgot(event) {
    event.preventDefault();
    if (!state.client) return;
    const email = $("forgotEmail").value.trim().toLowerCase();
    if (!validEmail(email)) { showStatus(t("genericError"), "error"); return; }
    const form = event.currentTarget;
    setBusy(form, true);
    try {
      const result = await state.client.auth.resetPasswordForEmail(email, {
        redirectTo: new URL("/account/?mode=recovery", window.location.origin).href
      });
      if (result.error) throw result.error;
      showStatus(t("resetSent"), "success");
    } catch (error) {
      showStatus(t("genericError"), "error");
    } finally { setBusy(form, false); }
  }
  async function handleRecovery(event) {
    event.preventDefault();
    if (!state.client) return;
    const password = $("newPassword").value;
    const confirm = $("newPasswordConfirm").value;
    if (!passwordIsStrong(password)) { showStatus(t("passwordWeak"), "error"); return; }
    if (password !== confirm) { showStatus(t("passwordMismatch"), "error"); return; }
    const form = event.currentTarget;
    setBusy(form, true);
    try {
      const result = await state.client.auth.updateUser({ password: password });
      if (result.error) throw result.error;
      state.recovery = false;
      window.history.replaceState({}, document.title, "/account/");
      showStatus(t("passwordUpdated"), "success");
      openLoggedOut("login");
    } catch (error) {
      showStatus(t("genericError"), "error");
    } finally { setBusy(form, false); }
  }
  async function handleResend(buttonId) {
    if (!state.client || !state.pendingEmail) return;
    const button = $(buttonId);
    if (!button) return;
    button.disabled = true;
    try {
      const result = await state.client.auth.resend({
        type: "signup",
        email: state.pendingEmail,
        options: { emailRedirectTo: new URL("/account/", window.location.origin).href }
      });
      if (result.error) throw result.error;
      showStatus(t("resendSent"), "success");
    } catch (error) {
      showStatus(t("genericError"), "error");
    } finally { button.disabled = false; }
  }
  async function handleProfileSave(event) {
    event.preventDefault();
    if (!state.client || !state.user) return;
    const displayName = $("profileDisplayName").value.trim();
    const username = $("profileUsername").value.trim().toLowerCase();
    const form = event.currentTarget;
    if (displayName.length < 2 || displayName.length > 40) { showStatus(t("genericError"), "error"); return; }
    if (!usernameIsValid(username)) { showStatus(t("usernameInvalid"), "error"); return; }
    setBusy(form, true);
    try {
      if (username !== state.profile.username) {
        const available = await usernameAvailable(username);
        if (!available) { showStatus(t("usernameTaken"), "error"); return; }
      }
      const result = await state.client.from("profiles")
        .update({ username: username, display_name: displayName })
        .eq("id", state.user.id)
        .select("id,username,display_name,avatar_url,created_at")
        .single();
      if (result.error) throw result.error;
      renderProfile(result.data, state.user);
      showStatus(t("profileSaved"), "success");
    } catch (error) {
      if (isSchemaError(error)) showSchemaError();
      else if (error && (error.code === "23505" || String(error.message || "").toLowerCase().includes("duplicate"))) showStatus(t("usernameTaken"), "error");
      else showStatus(t("genericError"), "error");
    } finally { setBusy(form, false); }
  }
  async function handleAvatarUpload() {
    if (!state.client || !state.user || !state.profile) return;
    const input = $("avatarFile");
    const file = input.files && input.files[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) { showStatus(t("avatarInvalid"), "error"); input.value = ""; return; }
    if (file.size > MAX_AVATAR_BYTES) { showStatus(t("avatarTooLarge"), "error"); input.value = ""; return; }
    const extension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const path = state.user.id + "/avatar." + extension;
    input.disabled = true;
    try {
      const upload = await state.client.storage.from("friendquiz-avatars").upload(path, file, {
        cacheControl: "3600", upsert: true, contentType: file.type
      });
      if (upload.error) throw upload.error;
      const publicResult = state.client.storage.from("friendquiz-avatars").getPublicUrl(path);
      const avatarUrl = publicResult && publicResult.data && publicResult.data.publicUrl;
      const update = await state.client.from("profiles").update({ avatar_url: avatarUrl }).eq("id", state.user.id)
        .select("id,username,display_name,avatar_url,created_at").single();
      if (update.error) throw update.error;
      renderProfile(update.data, state.user);
      showStatus(t("avatarUploaded"), "success");
    } catch (error) {
      showStatus(t("genericError"), "error");
    } finally { input.disabled = false; input.value = ""; }
  }
  async function handlePasswordChange(event) {
    event.preventDefault();
    if (!state.client) return;
    const password = $("changePassword").value;
    const confirmation = $("changePasswordConfirm").value;
    const form = event.currentTarget;
    if (!passwordIsStrong(password)) { showStatus(t("passwordWeak"), "error"); return; }
    if (password !== confirmation) { showStatus(t("passwordMismatch"), "error"); return; }
    setBusy(form, true);
    try {
      const result = await state.client.auth.updateUser({ password: password });
      if (result.error) throw result.error;
      form.reset();
      showStatus(t("passwordUpdated"), "success");
    } catch (error) { showStatus(t("genericError"), "error"); }
    finally { setBusy(form, false); }
  }
  async function signOut() {
    if (!state.client) return;
    $("signOutButton").disabled = true;
    try {
      const result = await state.client.auth.signOut();
      if (result.error) throw result.error;
      openLoggedOut("login");
      showStatus(t("signedOut"), "success");
    } catch (error) { showStatus(t("genericError"), "error"); }
    finally { $("signOutButton").disabled = false; }
  }
  async function checkUsernameField() {
    const input = $("username");
    const status = $("usernameStatus");
    const value = input.value.trim().toLowerCase();
    input.value = value;
    status.className = "field-status";
    status.textContent = "";
    if (!value) return;
    if (!usernameIsValid(value)) {
      status.textContent = t("usernameInvalid"); status.classList.add("bad"); return;
    }
    if (!state.client) return;
    status.textContent = t("usernameChecking");
    try {
      const available = await usernameAvailable(value);
      if (input.value.trim().toLowerCase() !== value) return;
      status.textContent = t(available ? "usernameAvailable" : "usernameTaken");
      status.classList.add(available ? "good" : "bad");
    } catch (error) {
      status.textContent = t("schemaMissing");
      status.classList.add("bad");
    }
  }
  function bindEvents() {
    document.querySelectorAll("[data-mode]").forEach((button) => button.addEventListener("click", () => {
      showStatus("", "");
      setMode(button.dataset.mode);
    }));
    $("loginForm").addEventListener("submit", handleLogin);
    $("signupForm").addEventListener("submit", handleSignUp);
    $("forgotForm").addEventListener("submit", handleForgot);
    $("recoveryForm").addEventListener("submit", handleRecovery);
    $("profileForm").addEventListener("submit", handleProfileSave);
    $("changePasswordForm").addEventListener("submit", handlePasswordChange);
    $("showForgot").addEventListener("click", () => { showStatus("", ""); $("forgotEmail").value = $("loginEmail").value; setMode("forgot"); });
    $("backToLoginFromForgot").addEventListener("click", () => setMode("login"));
    $("backToLoginFromConfirm").addEventListener("click", () => setMode("login"));
    $("resendConfirmation").addEventListener("click", () => handleResend("resendConfirmation"));
    $("loginResendConfirmation").addEventListener("click", () => handleResend("loginResendConfirmation"));
    $("loginEmail").addEventListener("input", () => { $("loginResendConfirmation").hidden = true; });
    $("signOutButton").addEventListener("click", signOut);
    $("avatarFile").addEventListener("change", handleAvatarUpload);
    $("username").addEventListener("blur", checkUsernameField);
    $("signupPassword").addEventListener("input", updatePasswordStrength);
    document.querySelectorAll(".password-toggle").forEach((button) => button.addEventListener("click", () => {
      const input = $(button.dataset.target);
      if (!input) return;
      input.type = input.type === "password" ? "text" : "password";
      button.textContent = t(input.type === "text" ? "hidePassword" : "showPassword");
    }));
    $("languagePicker").addEventListener("change", (event) => {
      state.lang = ["fa", "en", "de"].includes(event.target.value) ? event.target.value : "fa";
      try { localStorage.setItem(LANG_KEY, state.lang); } catch (error) {}
      renderLanguage();
    });
    $("themeToggle").addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem(THEME_KEY, next); } catch (error) {}
      $("themeToggle").textContent = next === "dark" ? "☀" : "◐";
    });
  }
  async function initialize() {
    try {
      const savedLang = localStorage.getItem(LANG_KEY);
      state.lang = ["fa", "en", "de"].includes(savedLang) ? savedLang : "fa";
    } catch (error) { state.lang = "fa"; }
    renderLanguage();
    applyTheme();
    bindEvents();

    const configured = validConfig() && window.supabase && typeof window.supabase.createClient === "function";
    $("setupNotice").hidden = configured;
    $("authWorkspace").hidden = false;
    if (!configured) {
      document.querySelectorAll("#authWorkspace input,#authWorkspace button").forEach((el) => { el.disabled = true; });
      showStatus(t("configMissing"), "error");
      return;
    }
    state.client = window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey, {
      auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true, flowType: "pkce" }
    });
    state.client.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") {
        state.recovery = true;
        setMode("recovery");
      } else if (event === "SIGNED_OUT") {
        openLoggedOut("login");
      } else if (event === "SIGNED_IN" && session && session.user && !state.recovery) {
        Promise.resolve().then(() => showDashboard(session.user));
      } else if (event === "TOKEN_REFRESHED" && session && session.user) {
        state.user = session.user;
      }
    });
    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "recovery" || params.get("type") === "recovery") {
      state.recovery = true;
      setMode("recovery");
    } else if (params.get("mode") === "signup") {
      setMode("signup");
    } else {
      setMode("login");
    }
    const sessionResult = await state.client.auth.getSession();
    if (sessionResult.error) showStatus(t("genericError"), "error");
    else if (sessionResult.data.session && !state.recovery) {
      await showDashboard(sessionResult.data.session.user);
    } else if (state.recovery) {
      setMode("recovery");
    }
  }

  initialize().catch(() => showStatus(t("genericError"), "error"));
})();