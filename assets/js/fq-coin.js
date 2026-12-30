(() => {
  "use strict";

  const COIN_KEY = "friendQuizFQCoinBalanceV1";
  const LANG_KEY = "friendQuizLang";
  const THEME_KEY = "friendQuizTheme";
  const MAX_BALANCE = Number.MAX_SAFE_INTEGER;
  const $ = (id) => document.getElementById(id);
  const CONFIG = window.FRIENDQUIZ_REVIEW_CONFIG || {};

  const COPY = {
    fa: {
      back:"بازگشت به بازی‌های مخصوص", language:"زبان", theme:"تغییر حالت روشن و تاریک",
      gameLabel:"بازی کوین دوستی", progressLabel:"پیشرفت تا هدف بعدی",
      title:"کوین دوستی", intro:"روی سکه بزن و با هر بار لمس دقیقاً یک FQ Coin مجازی جمع کن. با حساب کاربری در جدول جهانی رقابت کن.",
      balanceLabel:"موجودی تو", tapHint:"برای دریافت کوین، سکه را لمس کن",
      tapLabel:"FQ FRIEND COIN. برای دریافت دقیقاً یک FQ Coin روی سکه بزن",
      nextMilestone:"هدف بعدی", milestoneNote:"تا هدف بعدی {remaining} کوین مانده است.",
      guestLocal:"حالت مهمان: این سکه‌ها فقط روی همین دستگاه ذخیره می‌شوند و در رتبه‌بندی حساب نمی‌شوند.",
      storageUnavailable:"ذخیره‌سازی مرورگر در دسترس نیست؛ موجودی مهمان فقط تا پایان این نشست باقی می‌ماند.",
      serverSaved:"سکه به موجودی حساب تو اضافه می‌شود و در جدول رتبه‌بندی ثبت می‌شود.",
      serverConnecting:"در حال همگام‌سازی موجودی حساب…",
      coinSyncing:"در حال ثبت سکه در حساب…",
      tooFast:"این لمس ثبت نشد؛ محدودیت دریافت سکه به سرور رسیده است.",
      serverError:"این سکه ثبت نشد. اتصال را بررسی کن و دوباره بزن.",
      signInToRank:"ورود و ثبت‌نام برای شرکت در رتبه‌بندی",
      rankTitle:"جدول برترین‌های FQ", rankSubtitle:"۱۰ جمع‌آورندهٔ برتر سکه در FriendQuiz",
      rankRefresh:"به‌روزرسانی", rankLoading:"در حال دریافت رتبه‌بندی…",
      rankEmpty:"هنوز امتیازی ثبت نشده؛ اولین نفر باش!",
      rankError:"دریافت جدول امتیازات ممکن نیست. دوباره تلاش کن.",
      rankPublicNote:"نام نمایشی حساب در جدول عمومی دیده می‌شود؛ از نام مستعار استفاده کن، نه نام واقعی یا اطلاعات شخصی.",
      rankGuestNote:"برای ثبت سکه در جدول جهانی، وارد حساب کاربری شو. سکه‌های حالت مهمان به رتبه‌بندی منتقل نمی‌شوند.",
      rankYou:"تو", rankCoins:"سکه", rankTop:"۱۰ نفر برتر",
      virtualHeading:"امتیاز مجازی داخل بازی",
      virtualDescription:"FQ Coin فقط امتیاز سرگرمی در FriendQuiz است؛ ارز دیجیتال، پول قابل برداشت یا دارایی مالی نیست و ارزش نقدی ندارد.",
      howTitle:"چطور بازی کنیم؟",
      howDescription:"هر بار که روی سکه کلیک یا لمس کنی، دقیقاً یک کوین به موجودی اضافه می‌شود. برای رقابت در جدول امتیازات، با حساب کاربری وارد شو.",
      footerBack:"بازگشت به همه بازی‌های FriendQuiz", limitReached:"به سقف شمارش این نسخه رسیدی.",
      batchTitle:"ثبت گروهی سکه‌ها", batchPending:"{count} سکه آماده ثبت است.",
      batchConfirm:"ثبت {count} سکه", batchSending:"در حال ثبت {count} سکه…",
      batchSuccess:"{count} سکه یک‌جا ثبت شد.", batchPartial:"{count} سکه ثبت شد؛ {remaining} سکه باقی مانده است.",
      batchEmpty:"برای جمع‌کردن سکه، روی سکه بزن.", batchHint:"تعداد لمس‌ها را جمع کن و همه را با یک بار تأیید ثبت کن.",
      batchDailyLimit:"سقف روزانهٔ ۵۰۰ سکه تکمیل شده است.", batchTryAgain:"درخواست سریع بود؛ چند لحظه بعد دوباره ثبت کن.",
      batchError:"ثبت گروهی انجام نشد. دوباره تلاش کن؛ سکه‌های ثبت‌نشده محفوظ‌اند."
    },
    en: {
      back:"Back to special games", language:"Language", theme:"Toggle light and dark mode",
      gameLabel:"Friend Coin game", progressLabel:"Progress to next milestone",
      title:"Friend Coin", intro:"Tap the coin to collect one virtual FQ Coin. Sign in to compete on the global leaderboard.",
      balanceLabel:"Your balance", tapHint:"Tap the coin to collect a coin",
      tapLabel:"FQ FRIEND COIN. Tap the coin to receive exactly one FQ Coin",
      nextMilestone:"Next milestone", milestoneNote:"{remaining} coins left to the next milestone.",
      guestLocal:"Guest mode: these coins are saved only on this device and do not count toward rankings.",
      storageUnavailable:"Browser storage is unavailable. Guest balance lasts only for this session.",
      serverSaved:"Coins are added to your account balance and counted on the leaderboard.",
      serverConnecting:"Syncing your account balance…", coinSyncing:"Saving coin to your account…",
      tooFast:"This tap was not counted because a server-side coin limit was reached.",
      serverError:"This coin was not recorded. Check your connection and try again.",
      signInToRank:"Log in or sign up to join the rankings",
      rankTitle:"FQ Leaderboard", rankSubtitle:"The top 10 FQ Coin collectors on FriendQuiz",
      rankRefresh:"Refresh", rankLoading:"Loading leaderboard…",
      rankEmpty:"No scores yet. Be the first!", rankError:"Could not load scores. Please try again.",
      rankPublicNote:"Your account display name appears on the public leaderboard. Use a nickname, not your real name or personal information.",
      rankGuestNote:"Sign in to count coins on the global leaderboard. Guest coins are not transferred to rankings.",
      rankYou:"You", rankCoins:"coins", rankTop:"Top 10",
      virtualHeading:"In-game virtual points",
      virtualDescription:"FQ Coin is only a fun score inside FriendQuiz. It is not cryptocurrency, cash, a withdrawable balance, or a financial asset, and has no cash value.",
      howTitle:"How to play", howDescription:"Each tap adds exactly one coin. Sign in to compete on the shared leaderboard.",
      footerBack:"Back to all FriendQuiz games", limitReached:"You have reached this version's counting limit.",
      batchTitle:"Confirm coins together", batchPending:"{count} coins are ready to be saved.",
      batchConfirm:"Save {count} coins", batchSending:"Saving {count} coins…",
      batchSuccess:"{count} coins saved together.", batchPartial:"{count} coins saved; {remaining} remain pending.",
      batchEmpty:"Tap the coin to collect coins.", batchHint:"Collect your taps, then confirm them all at once.",
      batchDailyLimit:"The daily limit of 500 coins has been reached.", batchTryAgain:"That was too fast. Please try again in a moment.",
      batchError:"The batch could not be saved. Try again; your pending coins are safe."
    },
    es: {
      back:"Volver a los juegos", language:"Idioma", theme:"Cambiar entre modo claro y oscuro",
      gameLabel:"Juego Friend Coin", progressLabel:"Progreso hacia el siguiente objetivo",
      title:"Moneda de la amistad", intro:"Toca la moneda para conseguir una FQ Coin virtual. Inicia sesión para competir en la clasificación global.",
      balanceLabel:"Tu saldo", tapHint:"Toca la moneda para conseguir una moneda",
      tapLabel:"FQ FRIEND COIN. Toca la moneda para recibir exactamente una FQ Coin",
      nextMilestone:"Siguiente objetivo", milestoneNote:"Te faltan {remaining} monedas para el siguiente objetivo.",
      guestLocal:"Modo invitado: estas monedas solo se guardan en este dispositivo y no cuentan para la clasificación.",
      storageUnavailable:"El almacenamiento del navegador no está disponible. El saldo de invitado solo durará esta sesión.",
      serverSaved:"Las monedas se añaden a tu cuenta y cuentan en la clasificación.",
      serverConnecting:"Sincronizando el saldo de tu cuenta…", coinSyncing:"Guardando la moneda en tu cuenta…",
      tooFast:"Este toque no se contó porque se alcanzó un límite de monedas del servidor.",
      serverError:"No se registró esta moneda. Comprueba tu conexión e inténtalo de nuevo.",
      signInToRank:"Inicia sesión o regístrate para competir",
      rankTitle:"Clasificación FQ", rankSubtitle:"Los 10 mayores coleccionistas de FQ Coin",
      rankRefresh:"Actualizar", rankLoading:"Cargando clasificación…",
      rankEmpty:"Aún no hay puntuaciones. ¡Sé el primero!",
      rankError:"No se pudo cargar la clasificación. Inténtalo de nuevo.",
      rankPublicNote:"Tu nombre visible aparece en la clasificación pública. Usa un apodo, no tu nombre real ni datos personales.",
      rankGuestNote:"Inicia sesión para contar monedas en la clasificación global. Las monedas de invitado no se transfieren.",
      rankYou:"Tú", rankCoins:"monedas", rankTop:"Top 10",
      virtualHeading:"Puntos virtuales del juego",
      virtualDescription:"FQ Coin es solo una puntuación divertida dentro de FriendQuiz. No es una criptomoneda, dinero en efectivo, un saldo retirable ni un activo financiero; no tiene valor monetario.",
      howTitle:"¿Cómo se juega?", howDescription:"Cada toque añade exactamente una moneda. Inicia sesión para competir en la clasificación compartida.",
      footerBack:"Volver a todos los juegos de FriendQuiz", limitReached:"Has alcanzado el límite de recuento de esta versión.",
      batchTitle:"Confirmar monedas juntas", batchPending:"Hay {count} monedas listas para guardar.",
      batchConfirm:"Guardar {count} monedas", batchSending:"Guardando {count} monedas…",
      batchSuccess:"Se guardaron {count} monedas a la vez.", batchPartial:"Se guardaron {count}; quedan {remaining} pendientes.",
      batchEmpty:"Toca la moneda para recoger monedas.", batchHint:"Acumula tus toques y confírmalos todos de una vez.",
      batchDailyLimit:"Se alcanzó el límite diario de 500 monedas.", batchTryAgain:"Demasiado rápido. Inténtalo de nuevo en un momento.",
      batchError:"No se pudo guardar el lote. Inténtalo de nuevo; tus monedas pendientes siguen guardadas."
    },
    de: {
      back:"Zurück zu den Spezialspielen", language:"Sprache", theme:"Hell- und Dunkelmodus wechseln",
      gameLabel:"Freundschafts-Coin-Spiel", progressLabel:"Fortschritt bis zum nächsten Ziel",
      title:"Freundschafts-Coin", intro:"Tippe auf die Münze und sammle virtuelle FQ Coins. Melde dich an, um in der globalen Rangliste mitzuspielen.",
      balanceLabel:"Dein Guthaben", tapHint:"Tippe auf die Münze, um einen Coin zu erhalten",
      tapLabel:"FQ FRIEND COIN. Tippe auf die Münze, um genau einen FQ Coin zu erhalten",
      nextMilestone:"Nächstes Ziel", milestoneNote:"Noch {remaining} Coins bis zum nächsten Ziel.",
      guestLocal:"Gastmodus: Diese Coins werden nur auf diesem Gerät gespeichert und zählen nicht für die Rangliste.",
      storageUnavailable:"Der Browserspeicher ist nicht verfügbar. Das Gastguthaben bleibt nur für diese Sitzung erhalten.",
      serverSaved:"Coins werden deinem Konto gutgeschrieben und in der Rangliste gezählt.",
      serverConnecting:"Kontostand wird synchronisiert…", coinSyncing:"Coin wird deinem Konto gutgeschrieben…",
      tooFast:"Dieser Klick wurde aufgrund eines serverseitigen Coin-Limits nicht gezählt.",
      serverError:"Dieser Coin wurde nicht gespeichert. Prüfe deine Verbindung und versuche es erneut.",
      signInToRank:"Anmelden oder registrieren, um mitzuspielen",
      rankTitle:"FQ-Rangliste", rankSubtitle:"Die 10 größten FQ-Coin-Sammler bei FriendQuiz",
      rankRefresh:"Aktualisieren", rankLoading:"Rangliste wird geladen…",
      rankEmpty:"Noch keine Punkte. Sei die erste Person!",
      rankError:"Die Rangliste konnte nicht geladen werden. Bitte erneut versuchen.",
      rankPublicNote:"Dein Anzeigename erscheint in der öffentlichen Rangliste. Verwende einen Spitznamen, nicht deinen echten Namen oder persönliche Daten.",
      rankGuestNote:"Melde dich an, damit Coins in der globalen Rangliste zählen. Gast-Coins werden nicht übertragen.",
      rankYou:"Du", rankCoins:"Coins", rankTop:"Top 10",
      virtualHeading:"Virtuelle Spielpunkte",
      virtualDescription:"FQ Coin ist nur ein Spielpunkt innerhalb von FriendQuiz. Es handelt sich nicht um Kryptowährung, auszahlbares Geld oder einen finanziellen Vermögenswert und hat keinen Geldwert.",
      howTitle:"So funktioniert es", howDescription:"Jeder Tipp fügt genau einen Coin hinzu. Melde dich an, um in der gemeinsamen Rangliste mitzuspielen.",
      footerBack:"Zurück zu allen FriendQuiz-Spielen", limitReached:"Du hast die Zählgrenze dieser Version erreicht.",
      batchTitle:"Coins gemeinsam bestätigen", batchPending:"{count} Coins sind zum Speichern bereit.",
      batchConfirm:"{count} Coins speichern", batchSending:"{count} Coins werden gespeichert…",
      batchSuccess:"{count} Coins wurden zusammen gespeichert.", batchPartial:"{count} Coins gespeichert; {remaining} bleiben ausstehend.",
      batchEmpty:"Tippe auf die Münze, um Coins zu sammeln.", batchHint:"Sammle deine Tipps und bestätige sie alle auf einmal.",
      batchDailyLimit:"Das Tageslimit von 500 Coins wurde erreicht.", batchTryAgain:"Das ging zu schnell. Bitte versuche es gleich erneut.",
      batchError:"Das Paket konnte nicht gespeichert werden. Versuche es erneut; ausstehende Coins bleiben erhalten."
    }
  };

  let language = "fa";
  let balance = 0;
  let storageAvailable = true;
  let client = null;
  let accountUser = null;
  let serverReady = false;
  let pendingCoins = 0;
  let batchRequestPending = false;
  let authRequestVersion = 0;
  let balanceRequestSequence = 0;
  let batchControls = null;
  let batchStatusMessage = "";
  let noteOverride = "";

  function safeGet(key) {
    try { return localStorage.getItem(key); } catch (_) { return null; }
  }
  function safeSet(key, value) {
    try { localStorage.setItem(key, String(value)); return true; }
    catch (_) { return false; }
  }
  function canUseStorage() {
    try {
      const key = "__friendquiz_coin_storage_test__";
      localStorage.setItem(key, "1");
      localStorage.removeItem(key);
      return true;
    } catch (_) { return false; }
  }
  function readBalance() {
    const raw = safeGet(COIN_KEY);
    const value = raw === null ? 0 : Number(raw);
    return Number.isSafeInteger(value) && value >= 0 ? value : 0;
  }
  function formatNumber(value) {
    try {
      const locale = language === "fa" ? "fa-IR" : language;
      return new Intl.NumberFormat(locale).format(value);
    } catch (_) { return String(value); }
  }
  function t(key) { return COPY[language][key] || COPY.fa[key] || ""; }

  function updateBalance() {
    $("balance").textContent = accountUser && !serverReady ? "—" : formatNumber(accountUser ? balance + pendingCoins : balance);
    const next = (Math.floor(balance / 100) + 1) * 100;
    const progress = balance % 100;
    $("nextTarget").textContent = formatNumber(next);
    $("progressFill").style.width = progress + "%";
    $("progressTrack").setAttribute("aria-valuenow", String(progress));
    $("progressTrack").setAttribute("aria-valuetext", formatNumber(progress) + "%");
    $("milestoneNote").textContent = t("milestoneNote").replace("{remaining}", formatNumber(next - balance));
    const note = noteOverride || (accountUser
      ? (serverReady ? t("serverSaved") : t("serverConnecting"))
      : (storageAvailable ? t("guestLocal") : t("storageUnavailable")));
    $("storageNote").textContent = note;
    $("coinButton").disabled = !!accountUser && !serverReady;
    updateBatchControls();
  }

  function updateBatchControls() {
    if (!batchControls) return;
    batchControls.section.hidden = !accountUser;
    batchControls.heading.textContent = t("batchTitle");
    const count = pendingCoins;
    batchControls.summary.textContent = t("batchPending").replace("{count}", formatNumber(count));
    batchControls.button.textContent = t("batchConfirm").replace("{count}", formatNumber(count));
    batchControls.button.disabled = batchRequestPending || !serverReady || count < 1;
    batchControls.status.textContent = batchStatusMessage || t(count > 0 ? "batchHint" : "batchEmpty");
  }

  function initBatchControls() {
    const panel = document.querySelector(".game-panel");
    if (!panel || batchControls) return;

    const section = document.createElement("section");
    section.className = "coin-batch-controls";
    section.hidden = true;
    const heading = document.createElement("h2");
    heading.className = "coin-batch-title";
    const summary = document.createElement("p");
    summary.className = "coin-batch-summary";
    const button = document.createElement("button");
    button.className = "coin-batch-button";
    button.type = "button";
    button.addEventListener("click", confirmPendingCoins);
    const status = document.createElement("p");
    status.className = "coin-batch-status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    section.append(heading, summary, button, status);
    const virtualNote = panel.querySelector(".virtual-note");
    if (virtualNote) panel.insertBefore(section, virtualNote);
    else panel.appendChild(section);
    batchControls = { section, heading, summary, button, status };
    updateBatchControls();
  }

  function setBatchStatus(key, values) {
    let message = t(key);
    Object.entries(values || {}).forEach(([name, value]) => {
      message = message.replace("{" + name + "}", formatNumber(value));
    });
    batchStatusMessage = message;
    updateBatchControls();
  }

  function setLeaderboardStatus(message, kind) {
    const node = $("leaderboardStatus");
    if (!node) return;
    node.textContent = message;
    node.className = "leaderboard-status" + (kind ? " " + kind : "");
  }

  function renderLeaderboard(rows) {
    const list = $("leaderboardList");
    list.replaceChildren();
    if (!Array.isArray(rows) || rows.length === 0) {
      setLeaderboardStatus(t("rankEmpty"), "empty");
      return;
    }
    setLeaderboardStatus("", "");
    rows.forEach((row, index) => {
      const item = document.createElement("li");
      const position = Number(row.position) || index + 1;
      item.className = "leaderboard-row" +
        (position <= 3 ? " rank-" + position : "") +
        (row.is_you ? " is-you" : "");

      const rank = document.createElement("span");
      rank.className = "leaderboard-rank";
      rank.textContent = position === 1 ? "🥇" : position === 2 ? "🥈" : position === 3 ? "🥉" : formatNumber(position);

      const identity = document.createElement("span");
      identity.className = "leaderboard-player";
      const name = document.createElement("strong");
      name.textContent = String(row.player_name || "FriendQuiz Player").slice(0, 30);
      identity.appendChild(name);
      if (row.is_you) {
        const you = document.createElement("small");
        you.className = "leaderboard-you";
        you.textContent = t("rankYou");
        identity.appendChild(you);
      }

      const score = document.createElement("span");
      score.className = "leaderboard-score";
      const amount = document.createElement("strong");
      amount.textContent = formatNumber(Number(row.total_coins) || 0);
      const unit = document.createElement("small");
      unit.textContent = "FQ";
      score.append(amount, unit);
      item.append(rank, identity, score);
      list.appendChild(item);
    });
  }

  async function refreshLeaderboard() {
    if (!client) {
      setLeaderboardStatus(t("rankError"), "error");
      return;
    }
    const requestVersion = authRequestVersion;
    const requestUserId = accountUser ? accountUser.id : null;
    setLeaderboardStatus(t("rankLoading"), "loading");
    try {
      const { data, error } = await client.rpc("get_fq_coin_leaderboard");
      if (error) throw error;
      if (requestVersion !== authRequestVersion ||
          (accountUser ? accountUser.id : null) !== requestUserId) return;
      renderLeaderboard(data || []);
    } catch (error) {
      console.warn("FQ leaderboard could not be loaded:", error);
      if (requestVersion === authRequestVersion &&
          (accountUser ? accountUser.id : null) === requestUserId) {
        $("leaderboardList").replaceChildren();
        setLeaderboardStatus(t("rankError"), "error");
      }
    }
  }

  async function loadAccountBalance(requestVersion, userId) {
    if (!client || !accountUser || accountUser.id !== userId) return;
    const requestId = ++balanceRequestSequence;
    const isCurrentRequest = () =>
      requestVersion === authRequestVersion &&
      requestId === balanceRequestSequence &&
      accountUser && accountUser.id === userId;

    serverReady = false;
    noteOverride = "";
    updateBalance();
    try {
      const { data, error } = await client.rpc("get_my_fq_coin_balance");
      if (error) throw error;
      if (!isCurrentRequest()) return;
      const value = Number(data);
      balance = Number.isSafeInteger(value) && value >= 0 ? value : 0;
      serverReady = true;
      noteOverride = "";
      updateBalance();
    } catch (error) {
      console.warn("FQ account balance could not be loaded:", error);
      if (!isCurrentRequest()) return;
      noteOverride = t("serverError");
      updateBalance();
    }
  }

  async function handleAuth(session) {
    const nextUser = session && session.user ? session.user : null;
    const changed = (accountUser && accountUser.id) !== (nextUser && nextUser.id);
    accountUser = nextUser;
    if (changed) {
      authRequestVersion += 1;
      pendingCoins = 0;
      batchStatusMessage = "";
      // Do not display another account's balance while this account is loading.
      balance = nextUser ? 0 : readBalance();
    }
    serverReady = false;
    noteOverride = "";
    $("leaderboardLogin").hidden = !!accountUser;
    updateBalance();
    if (accountUser) {
      await loadAccountBalance(authRequestVersion, accountUser.id);
    } else {
      balance = readBalance();
      updateBalance();
    }
    if (changed || $("leaderboardList").children.length === 0) refreshLeaderboard();
  }

  function applyLanguage(code, persist) {
    language = Object.prototype.hasOwnProperty.call(COPY, code) ? code : "fa";
    document.documentElement.lang = language;
    document.documentElement.dir = language === "fa" ? "rtl" : "ltr";
    $("language").value = language;
    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.dataset.i18n;
      if (COPY[language][key]) node.textContent = COPY[language][key];
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((node) => {
      const key = node.dataset.i18nAria;
      if (COPY[language][key]) node.setAttribute("aria-label", COPY[language][key]);
    });
    $("leaderboardLogin").textContent = t("signInToRank");
    document.title = language === "fa" ? "کوین دوستی | FriendQuiz" :
      language === "de" ? "Freundschafts-Coin | FriendQuiz" :
      language === "es" ? "Moneda de la amistad | FriendQuiz" : "Friend Coin | FriendQuiz";
    const descriptions = {
      fa:"در بازی کوین دوستی FriendQuiz سکه مجازی جمع کن و با حساب کاربری در جدول رتبه‌بندی جهانی رقابت کن.",
      en:"Collect virtual FQ Coins and compete on the FriendQuiz global leaderboard.",
      de:"Sammle virtuelle FQ Coins und tritt in der globalen FriendQuiz-Rangliste an.",
      es:"Consigue FQ Coins virtuales y compite en la clasificación global de FriendQuiz."
    };
    const description = document.querySelector('meta[name="description"]');
    if (description) description.content = descriptions[language];
    const setMeta = (selector, value) => {
      const node = document.querySelector(selector);
      if (node) node.setAttribute("content", value);
    };
    setMeta('meta[property="og:title"]', document.title);
    setMeta('meta[property="og:description"]', descriptions[language]);
    setMeta('meta[name="twitter:title"]', document.title);
    setMeta('meta[name="twitter:description"]', descriptions[language]);
    setMeta('meta[property="og:locale"]', language === "fa" ? "fa_IR" :
      language === "de" ? "de_DE" : language === "es" ? "es_ES" : "en_US");
    if (persist) safeSet(LANG_KEY, language);
    updateBalance();
  }

  function applyTheme(theme, persist) {
    const selected = theme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = selected === "dark" ? "dark" : "";
    $("themeToggle").textContent = selected === "dark" ? "☀" : "☾";
    $("themeToggle").setAttribute("aria-label", t("theme"));
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.content = selected === "dark" ? "#1d171e" : "#f8f3f6";
    if (persist) safeSet(THEME_KEY, selected);
  }

  function showFloat() {
    const active = $("coinStage").querySelectorAll(".float-coin");
    if (active.length >= 5) active[0].remove();
    const floater = document.createElement("span");
    floater.className = "float-coin";
    floater.setAttribute("aria-hidden", "true");
    floater.textContent = "+" + formatNumber(1);
    $("coinStage").appendChild(floater);
    floater.addEventListener("animationend", () => floater.remove(), { once:true });
  }

  function animateCoin() {
    const button = $("coinButton");
    button.classList.remove("is-pressed");
    void button.offsetWidth;
    button.classList.add("is-pressed");
    showFloat();
  }

  async function confirmPendingCoins() {
    if (!accountUser || !client || !serverReady || batchRequestPending || pendingCoins < 1) return;
    const requestedCount = Math.min(500, pendingCoins);
    const requestVersion = authRequestVersion;
    const requestUserId = accountUser.id;
    const isCurrentUser = () =>
      requestVersion === authRequestVersion &&
      accountUser && accountUser.id === requestUserId;
    batchRequestPending = true;
    setBatchStatus("batchSending", { count: requestedCount });
    updateBalance();

    try {
      const { data, error } = await client.rpc("collect_fq_coins", {
        p_requested_count: requestedCount
      });
      if (error) throw error;
      if (!isCurrentUser()) return;
      const result = Array.isArray(data) ? data[0] : data;
      if (!result) throw new Error("Empty batch coin response");

      const nextBalance = Number(result.total_coins);
      const awardedCount = Number(result.awarded_count);
      if (!Number.isSafeInteger(nextBalance) || nextBalance < 0 ||
          !Number.isSafeInteger(awardedCount) || awardedCount < 0 || awardedCount > requestedCount) {
        throw new Error("Invalid batch coin response");
      }

      balance = nextBalance;
      if (awardedCount > 0) {
        pendingCoins = Math.max(0, pendingCoins - awardedCount);
        animateCoin();
        refreshLeaderboard();
      }
      if (result.daily_limit_reached) {
        pendingCoins = 0;
        setBatchStatus("batchDailyLimit");
      } else if (awardedCount > 0 && pendingCoins > 0) {
        setBatchStatus("batchPartial", { count: awardedCount, remaining: pendingCoins });
      } else if (awardedCount > 0) {
        setBatchStatus("batchSuccess", { count: awardedCount });
      } else {
        setBatchStatus("batchTryAgain");
      }
    } catch (error) {
      console.warn("FQ coins could not be confirmed as a batch:", error);
      if (isCurrentUser()) setBatchStatus("batchError");
    } finally {
      batchRequestPending = false;
      updateBalance();
    }
  }

  async function collectOneCoin() {
    if (accountUser) {
      if (!client || !serverReady) {
        noteOverride = t("serverConnecting");
        updateBalance();
        return;
      }
      if (pendingCoins >= 500) {
        setBatchStatus("batchDailyLimit");
        return;
      }
      pendingCoins += 1;
      batchStatusMessage = "";
      noteOverride = "";
      updateBalance();
      animateCoin();
      return;
    }

    if (balance >= MAX_BALANCE) {
      noteOverride = t("limitReached");
      updateBalance();
      return;
    }
    balance += 1;
    storageAvailable = safeSet(COIN_KEY, balance);
    noteOverride = "";
    updateBalance();
    animateCoin();
  }

  function initSupabase() {
    try {
      const validUrl = new URL(String(CONFIG.supabaseUrl || ""));
      const validKey = typeof CONFIG.supabaseAnonKey === "string" && CONFIG.supabaseAnonKey.trim().length > 20;
      if (validUrl.protocol === "https:" && validKey && window.supabase && typeof window.supabase.createClient === "function") {
        client = window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey, {
          auth: { autoRefreshToken:true, persistSession:true, detectSessionInUrl:true }
        });
      }
    } catch (error) {
      console.warn("FQ Coin Supabase configuration is invalid:", error);
      client = null;
    }

    if (!client) {
      setLeaderboardStatus(t("rankError"), "error");
      return;
    }

    client.auth.onAuthStateChange((event, session) => {
      window.setTimeout(() => handleAuth(session), 0);
    });
    client.auth.getSession().then(({ data, error }) => {
      if (error) throw error;
      handleAuth(data ? data.session : null);
    }).catch((error) => {
      console.warn("FQ Coin auth session could not be loaded:", error);
      setLeaderboardStatus(t("rankError"), "error");
    });
  }

  $("coinButton").addEventListener("click", collectOneCoin);
  $("language").addEventListener("change", (event) => {
    const nextLanguage = event.target.value;
    const destination = nextLanguage === "fa" ? "/games/friend-coin/" : "/" + nextLanguage + "/games/friend-coin/";
    window.location.assign(destination);
  });
  $("themeToggle").addEventListener("click", () => {
    const isDark = document.documentElement.dataset.theme === "dark";
    applyTheme(isDark ? "light" : "dark", true);
  });
  $("leaderboardRefresh").addEventListener("click", refreshLeaderboard);
  $("leaderboardLogin").textContent = t("signInToRank");

  window.addEventListener("storage", (event) => {
    if (event.key === COIN_KEY && !accountUser) {
      balance = readBalance();
      updateBalance();
    }
    if (event.key === LANG_KEY && COPY[event.newValue]) applyLanguage(event.newValue, false);
    if (event.key === THEME_KEY) applyTheme(event.newValue, false);
  });

  initBatchControls();
  storageAvailable = canUseStorage();
  balance = readBalance();
  const savedLanguage = safeGet(LANG_KEY);
  const routeLanguage = /^\/(en|de|es)\//.exec(window.location.pathname);
  applyLanguage(routeLanguage ? routeLanguage[1] : "fa", false);
  applyTheme(safeGet(THEME_KEY) || "light", false);
  refreshLeaderboard();
  initSupabase();
})();