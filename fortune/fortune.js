(() => {
  "use strict";

  const root = document.querySelector("[data-friendquiz-fortune]");
  if (!root) return;

  const $ = (selector) => root.querySelector(selector);
  const book = $("#fq-book");
  const tapButton = $("#fq-tap");
  const statusEl = $("#fq-status");
  const countdownEl = $("#fq-countdown");
  const resultEl = $("#fq-result");
  const fortuneTextEl = $("#fq-fortune-text");
  const yearEl = $("#fq-year");
  const resultYearEl = $("#fq-result-year");
  const languageSelect = $("#fq-language");
  const themeButton = $("#fq-theme");
  const cardCanvas = $("#fq-card");
  const copyButton = $("#fq-copy");
  const shareButton = $("#fq-share");
  const downloadButton = $("#fq-download");
  const dots = Array.from(root.querySelectorAll(".fq-tap-dot"));

  const LANGS = ["fa", "en", "de", "es"];
  const LOCALES = { fa: "fa-IR", en: "en-US", de: "de-DE", es: "es-ES" };
  const COPY = {
    fa: {
      title:"فال دوستی شب یلدا", subtitle:"در بلندترین شب سال، یک پیام روشن برای دوستی‌هایت دریافت کن.",
      back:"بازگشت به FriendQuiz", languageLabel:"زبان", season:"ویژه شب یلدا",
      panelTitle:"کتاب فال دوستی", instruction:"برای دریافت فال، در زمان فعال بودن برنامه سه بار روی کتاب بزن.",
      bookInside:"یک پیام خوب در انتظار توست", bookTitle:"فال دوستی", yalda:"شب یلدا",
      percent:"۱۰۰٪ دوستی", fortuneLabel:"پیام دوستی تو",
      symbolNote:"نشان ۱۰۰٪ دوستی فقط یک نماد گرافیکی مثبت است و معیار واقعی یا علمیِ دوستی نیست.",
      share:"اشتراک‌گذاری", copy:"کپی متن فال", download:"دریافت کارت تصویری",
      annualRule:"هر شناسه فقط یک فال در هر سال یلدایی دریافت می‌کند. پس از ثبت، همان فال با بارگذاری دوباره صفحه نمایش داده می‌شود.",
      guestNote:"در نسخه فعلی، محدودیت مهمان به شناسه همین مرورگر وابسته است؛ پاک‌کردن داده‌های مرورگر یا استفاده از دستگاه دیگر می‌تواند شناسه مهمان را عوض کند.",
      home:"صفحه اصلی FriendQuiz", loading:"در حال بررسی زمان یلدا…", loadingStatus:"اتصال به سامانه فال یلدا…",
      tap:"یک بار دیگر روی کتاب بزن", tapCount:n=>"یک بار دیگر روی کتاب بزن ("+n+"/3)",
      tapReady:"سه بار روی کتاب بزن", wait:"فال یلدایی هنوز فعال نشده است.",
      countdown:"زمان فعال‌شدن بعدی", openNow:"سامانه فال یلدا فعال است؛ سه بار روی کتاب بزن.",
      saving:"در حال ثبت فال سالانه تو…", saved:"فال یلدایی تو با موفقیت ثبت شد.",
      already:"فال امسال تو از قبل ثبت شده است؛ همان فال را می‌بینی.",
      closed:"بازه دریافت فال به پایان رسیده است.", setup:"اتصال امن فال یلدا هنوز در Supabase راه‌اندازی نشده است. فایل راهنمای SQL در مخزن قرار دارد.",
      error:"ارتباط با سامانه فال برقرار نشد. اتصال اینترنت را بررسی و صفحه را دوباره بارگذاری کن.",
      fortuneError:"متن‌های فال بارگذاری نشدند. صفحه را دوباره بارگذاری کن.",
      copied:"متن فال کپی شد.", copyFail:"کپی خودکار در این مرورگر در دسترس نیست.",
      shared:"گزینه‌های اشتراک‌گذاری باز شد.", downloaded:"کارت تصویری آماده شد.",
      shareTitle:"فال دوستی شب یلدا | FriendQuiz", shareCaption:"فال دوستی من برای سال یلدایی ",
      nextTime:"شروع بازه بعدی: ", timeLeft:"مانده تا شروع: ", day:"روز", hour:"ساعت", minute:"دقیقه", second:"ثانیه",
      year:"سال یلدایی ", noStorage:"ذخیره‌سازی مرورگر در دسترس نیست؛ برای حفظ نتیجه از حالت خصوصی خارج شو.",
      tapBook:"کتاب فال دوستی را سه بار لمس کن."
    },
    en: {
      title:"Yalda Friendship Fortune", subtitle:"On the longest night of the year, receive a bright message for your friendships.",
      back:"Back to FriendQuiz", languageLabel:"Language", season:"Yalda special",
      panelTitle:"The Friendship Fortune Book", instruction:"When the Yalda window is open, tap the book three times to receive your fortune.",
      bookInside:"A kind message is waiting for you", bookTitle:"Friendship Fortune", yalda:"Yalda Night",
      percent:"100% FRIENDSHIP", fortuneLabel:"Your friendship message",
      symbolNote:"The 100% Friendship seal is a positive visual symbol, not a real or scientific measure of friendship.",
      share:"Share", copy:"Copy fortune text", download:"Create fortune card",
      annualRule:"Each identifier can receive one fortune per Yalda year. Once saved, the same fortune appears again when the page is reloaded.",
      guestNote:"Guest access is currently tied to this browser. Clearing browser data or switching devices can create a different guest identity.",
      home:"FriendQuiz home", loading:"Checking the Yalda schedule…", loadingStatus:"Connecting to the Yalda fortune service…",
      tap:"Tap the book once more", tapCount:n=>"Tap once more ("+n+"/3)",
      tapReady:"Tap the book three times", wait:"The Yalda fortune window is not open yet.",
      countdown:"Next opening", openNow:"The Yalda fortune service is open. Tap the book three times.",
      saving:"Saving your annual fortune…", saved:"Your Yalda fortune has been saved.",
      already:"Your fortune for this Yalda year was already saved. Here it is.",
      closed:"The fortune window has ended.", setup:"The secure Yalda service has not yet been set up in Supabase. The SQL setup file is available in the repository.",
      error:"Could not connect to the fortune service. Check your connection and reload the page.",
      fortuneError:"Fortune texts could not be loaded. Please reload the page.",
      copied:"Fortune text copied.", copyFail:"Automatic copying is unavailable in this browser.",
      shared:"Sharing options opened.", downloaded:"Your fortune card is ready.",
      shareTitle:"Yalda Friendship Fortune | FriendQuiz", shareCaption:"My friendship fortune for Yalda year ",
      nextTime:"Next opening: ", timeLeft:"Time until opening: ", day:"days", hour:"hours", minute:"minutes", second:"seconds",
      year:"Yalda year ", noStorage:"Browser storage is unavailable. Leave private browsing mode to keep your result.",
      tapBook:"Tap the Friendship Fortune book three times."
    },
    de: {
      title:"Freundschaftsorakel zur Yalda-Nacht", subtitle:"Erhalte in der längsten Nacht des Jahres eine positive Botschaft für deine Freundschaften.",
      back:"Zurück zu FriendQuiz", languageLabel:"Sprache", season:"Yalda-Special",
      panelTitle:"Das Buch der Freundschaft", instruction:"Tippe während des Yalda-Zeitraums dreimal auf das Buch, um dein Orakel zu erhalten.",
      bookInside:"Eine schöne Botschaft wartet auf dich", bookTitle:"Freundschaftsorakel", yalda:"Yalda-Nacht",
      percent:"100 % FREUNDSCHAFT", fortuneLabel:"Deine Freundschaftsbotschaft",
      symbolNote:"Das 100-%-Siegel ist ein positives grafisches Symbol und keine echte oder wissenschaftliche Messung von Freundschaft.",
      share:"Teilen", copy:"Orakeltext kopieren", download:"Bildkarte erstellen",
      annualRule:"Jede Kennung kann pro Yalda-Jahr nur ein Orakel erhalten. Nach dem Speichern wird dasselbe Ergebnis auch nach erneutem Laden angezeigt.",
      guestNote:"Der Gastzugang ist derzeit an diesen Browser gebunden. Wenn du Browserdaten löschst oder ein anderes Gerät verwendest, kann eine neue Gastkennung entstehen.",
      home:"FriendQuiz-Startseite", loading:"Yalda-Zeit wird geprüft…", loadingStatus:"Verbindung zum Yalda-Orakel…",
      tap:"Tippe noch einmal auf das Buch", tapCount:n=>"Noch einmal tippen ("+n+"/3)",
      tapReady:"Tippe dreimal auf das Buch", wait:"Das Yalda-Zeitfenster ist noch nicht geöffnet.",
      countdown:"Nächste Öffnung", openNow:"Das Yalda-Orakel ist geöffnet. Tippe dreimal auf das Buch.",
      saving:"Dein Jahresorakel wird gespeichert…", saved:"Dein Yalda-Orakel wurde gespeichert.",
      already:"Dein Orakel für dieses Yalda-Jahr wurde bereits gespeichert. Hier ist es.",
      closed:"Das Zeitfenster für das Orakel ist beendet.", setup:"Der sichere Yalda-Dienst wurde in Supabase noch nicht eingerichtet. Die SQL-Datei zur Einrichtung liegt im Repository.",
      error:"Der Orakel-Dienst ist nicht erreichbar. Prüfe deine Verbindung und lade die Seite erneut.",
      fortuneError:"Die Orakeltexte konnten nicht geladen werden. Bitte lade die Seite erneut.",
      copied:"Orakeltext kopiert.", copyFail:"Automatisches Kopieren ist in diesem Browser nicht verfügbar.",
      shared:"Teilen wurde geöffnet.", downloaded:"Deine Bildkarte ist fertig.",
      shareTitle:"Yalda-Freundschaftsorakel | FriendQuiz", shareCaption:"Mein Freundschaftsorakel für das Yalda-Jahr ",
      nextTime:"Nächste Öffnung: ", timeLeft:"Zeit bis zur Öffnung: ", day:"Tage", hour:"Stunden", minute:"Minuten", second:"Sekunden",
      year:"Yalda-Jahr ", noStorage:"Der Browserspeicher ist nicht verfügbar. Verlasse den privaten Modus, um dein Ergebnis zu behalten.",
      tapBook:"Tippe dreimal auf das Buch der Freundschaft."
    },
    es: {
      title:"Fortuna de amistad de Yalda", subtitle:"En la noche más larga del año, recibe un mensaje positivo para tus amistades.",
      back:"Volver a FriendQuiz", languageLabel:"Idioma", season:"Edición especial de Yalda",
      panelTitle:"El libro de la amistad", instruction:"Cuando se abra el periodo de Yalda, toca el libro tres veces para recibir tu fortuna.",
      bookInside:"Hay un bonito mensaje esperándote", bookTitle:"Fortuna de amistad", yalda:"Noche de Yalda",
      percent:"100 % AMISTAD", fortuneLabel:"Tu mensaje de amistad",
      symbolNote:"El sello 100 % Amistad es un símbolo gráfico positivo, no una medida real ni científica de la amistad.",
      share:"Compartir", copy:"Copiar el texto", download:"Crear tarjeta de imagen",
      annualRule:"Cada identificador puede recibir una sola fortuna por año de Yalda. Una vez guardada, la misma fortuna aparecerá al volver a cargar la página.",
      guestNote:"Por ahora, el acceso de invitado está vinculado a este navegador. Si borras sus datos o cambias de dispositivo, puede generarse otra identidad de invitado.",
      home:"Inicio de FriendQuiz", loading:"Comprobando el calendario de Yalda…", loadingStatus:"Conectando con el servicio de fortuna de Yalda…",
      tap:"Toca el libro una vez más", tapCount:n=>"Toca una vez más ("+n+"/3)",
      tapReady:"Toca el libro tres veces", wait:"El periodo para recibir la fortuna de Yalda aún no está abierto.",
      countdown:"Próxima apertura", openNow:"El servicio de Yalda está abierto. Toca el libro tres veces.",
      saving:"Guardando tu fortuna anual…", saved:"Tu fortuna de Yalda se ha guardado.",
      already:"Tu fortuna de este año de Yalda ya estaba guardada. Aquí la tienes.",
      closed:"El periodo para recibir la fortuna ha terminado.", setup:"El servicio seguro de Yalda todavía no está configurado en Supabase. El archivo SQL de configuración está en el repositorio.",
      error:"No se pudo conectar con el servicio de fortuna. Comprueba tu conexión y vuelve a cargar la página.",
      fortuneError:"No se han podido cargar los textos de las fortunas. Vuelve a cargar la página.",
      copied:"Texto copiado.", copyFail:"La copia automática no está disponible en este navegador.",
      shared:"Se han abierto las opciones para compartir.", downloaded:"Tu tarjeta de imagen está lista.",
      shareTitle:"Fortuna de amistad de Yalda | FriendQuiz", shareCaption:"Mi fortuna de amistad para el año de Yalda ",
      nextTime:"Próxima apertura: ", timeLeft:"Tiempo hasta la apertura: ", day:"días", hour:"horas", minute:"minutos", second:"segundos",
      year:"Año de Yalda ", noStorage:"El almacenamiento del navegador no está disponible. Sal del modo privado para conservar tu resultado.",
      tapBook:"Toca el libro de la amistad tres veces."
    }
  };

  let locale = getInitialLocale();
  let fortunes = [];
  let fortuneRecord = null;
  let serviceReady = false;
  let isOpen = false;
  let nextOpenAt = null;
  let taps = 0;
  let busy = false;
  let supabase = null;
  let guestToken = null;
  let storageAvailable = true;
  let activeUser = null;

  function getInitialLocale() {
    let query = new URLSearchParams(window.location.search).get("lang");
    let saved = null;
    try { saved = localStorage.getItem("friendQuizLang"); } catch (_) {}
    const value = (query || saved || document.documentElement.lang || "fa").toLowerCase().slice(0, 2);
    return LANGS.includes(value) ? value : "fa";
  }

  function tr(key) {
    return (COPY[locale] && COPY[locale][key]) || COPY.en[key] || key;
  }

  function applyLocale(next) {
    locale = LANGS.includes(next) ? next : "fa";
    const rtl = locale === "fa";
    root.dataset.lang = locale;
    document.documentElement.lang = locale;
    document.documentElement.dir = rtl ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const value = COPY[locale][el.dataset.i18n];
      if (typeof value === "string") el.textContent = value;
    });
    document.title = tr("title") + " | FriendQuiz";
    const description = document.querySelector('meta[name="description"]');
    if (description) description.content = tr("subtitle");
    languageSelect.value = locale;
    try { localStorage.setItem("friendQuizLang", locale); } catch (_) {}
    updateYearLabels();
    updateStatus();
    if (fortuneRecord) renderFortune(fortuneRecord);
    if (isOpen && !fortuneRecord) tapButton.textContent = tr("tapReady");
  }

  function guestIdentity() {
    try {
      let value = localStorage.getItem("fq-yalda-guest-v1");
      if (value && /^[0-9a-f-]{36}$/i.test(value)) return value;
      if (!window.crypto || !window.crypto.getRandomValues) throw new Error("Secure random unavailable");
      if (typeof window.crypto.randomUUID === "function") value = window.crypto.randomUUID();
      else {
        const bytes = new Uint8Array(16);
        window.crypto.getRandomValues(bytes);
        bytes[6] = (bytes[6] & 15) | 64;
        bytes[8] = (bytes[8] & 63) | 128;
        value = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
        value = value.slice(0,8)+"-"+value.slice(8,12)+"-"+value.slice(12,16)+"-"+value.slice(16,20)+"-"+value.slice(20);
      }
      localStorage.setItem("fq-yalda-guest-v1", value);
      return value;
    } catch (error) {
      storageAvailable = false;
      return null;
    }
  }

  function setStatus(message, kind) {
    statusEl.textContent = message;
    statusEl.classList.remove("error", "success");
    if (kind) statusEl.classList.add(kind);
  }

  function jalaliYearLabel() {
    try {
      const parts = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", {
        timeZone:"Asia/Tehran", year:"numeric"
      }).formatToParts(new Date());
      const year = parts.find((part) => part.type === "year");
      return year ? year.value : "";
    } catch (_) { return ""; }
  }

  function updateYearLabels() {
    const y = jalaliYearLabel();
    yearEl.textContent = tr("year") + (y || "");
    if (fortuneRecord && fortuneRecord.yalda_year) resultYearEl.textContent = tr("year") + fortuneRecord.yalda_year;
  }

  function formatNextTime(value) {
    try {
      return new Intl.DateTimeFormat(LOCALES[locale], {
        timeZone:"Asia/Tehran", year:"numeric", month:"long", day:"numeric",
        hour:"2-digit", minute:"2-digit"
      }).format(new Date(value));
    } catch (_) { return value; }
  }

  function updateCountdown() {
    if (!nextOpenAt || isOpen) {
      countdownEl.hidden = true;
      return;
    }
    const diff = new Date(nextOpenAt).getTime() - Date.now();
    if (!Number.isFinite(diff) || diff <= 0) {
      countdownEl.textContent = tr("wait");
      countdownEl.hidden = false;
      return;
    }
    let seconds = Math.floor(diff / 1000);
    const days = Math.floor(seconds / 86400); seconds %= 86400;
    const hours = Math.floor(seconds / 3600); seconds %= 3600;
    const minutes = Math.floor(seconds / 60); seconds %= 60;
    const remaining = [];
    if (days) remaining.push(days + " " + tr("day"));
    remaining.push(hours + " " + tr("hour"));
    remaining.push(minutes + " " + tr("minute"));
    remaining.push(seconds + " " + tr("second"));
    countdownEl.textContent = tr("nextTime") + formatNextTime(nextOpenAt) + " · " + tr("timeLeft") + remaining.join("، ");
    countdownEl.hidden = false;
  }

  function updateStatus() {
    if (!serviceReady) return;
    if (fortuneRecord) {
      const already = fortuneRecord.already_claimed === true || fortuneRecord.status === "claimed";
      setStatus(already ? tr("already") : tr("saved"), "success");
      return;
    }
    if (isOpen) {
      setStatus(tr("openNow"));
      countdownEl.hidden = true;
      tapButton.disabled = false;
      book.disabled = false;
      tapButton.textContent = taps ? tr("tapCount")(3 - taps) : tr("tapReady");
      return;
    }
    setStatus(tr("wait"));
    tapButton.disabled = true;
    book.disabled = true;
    tapButton.textContent = tr("wait");
    updateCountdown();
  }

  function findFortune(id) {
    return fortunes.find((item) => Number(item.id) === Number(id));
  }

  function renderFortune(record) {
    const item = findFortune(record.fortune_id);
    if (!item) {
      setStatus(tr("fortuneError"), "error");
      return;
    }
    fortuneRecord = record;
    fortuneTextEl.textContent = item[locale] || item.fa;
    resultYearEl.textContent = tr("year") + record.yalda_year;
    resultEl.hidden = false;
    book.classList.add("is-open");
    book.disabled = true;
    tapButton.disabled = true;
    tapButton.hidden = true;
    dots.forEach((dot) => dot.classList.add("on"));
    updateStatus();
  }

  function getSupabaseClient() {
    const config = window.FRIENDQUIZ_REVIEW_CONFIG || {};
    if (!window.supabase || typeof window.supabase.createClient !== "function") return null;
    if (!config.supabaseUrl || !config.supabaseAnonKey) return null;
    return window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey, {
      auth: { persistSession:true, autoRefreshToken:true, detectSessionInUrl:true }
    });
  }

  async function refreshState() {
    const [fortuneResponse, sessionResponse] = await Promise.all([
      fetch(new URL("./fortunes.json", window.location.href), { cache:"no-store" }),
      supabase.auth.getSession()
    ]);
    if (!fortuneResponse.ok) throw new Error("fortunes.json request failed");
    const data = await fortuneResponse.json();
    if (!Array.isArray(data) || data.length !== 50) throw new Error("Fortune library must contain 50 items");
    fortunes = data;
    activeUser = sessionResponse && sessionResponse.data && sessionResponse.data.session
      ? sessionResponse.data.session.user : null;

    const response = await supabase.rpc("friendquiz_get_yalda_fortune", {
      p_guest_token: guestToken
    });
    if (response.error) {
      console.error("FriendQuiz Yalda state:", response.error);
      const message = String(response.error.message || "");
      if (/function.*not found|schema cache|does not exist/i.test(message)) {
        throw new Error("SETUP_REQUIRED");
      }
      throw response.error;
    }
    const state = response.data || {};
    nextOpenAt = state.next_open_at || null;
    isOpen = state.is_open === true;
    serviceReady = true;
    updateYearLabels();
    if (state.status === "claimed" && state.fortune_id) {
      renderFortune(state);
    } else {
      resultEl.hidden = true;
      tapButton.hidden = false;
      tapButton.disabled = !isOpen;
      book.disabled = !isOpen;
      updateStatus();
    }
  }

  async function claimFortune() {
    if (busy || !isOpen || fortuneRecord) return;
    busy = true;
    tapButton.disabled = true;
    book.disabled = true;
    setStatus(tr("saving"));
    tapButton.textContent = tr("saving");

    try {
      const response = await supabase.rpc("friendquiz_claim_yalda_fortune", {
        p_guest_token: guestToken,
        p_locale: locale
      });
      if (response.error) {
        console.error("FriendQuiz Yalda claim:", response.error);
        const message = String(response.error.message || "");
        if (/function.*not found|schema cache|does not exist/i.test(message)) {
          throw new Error("SETUP_REQUIRED");
        }
        throw response.error;
      }
      const record = response.data || {};
      if (record.status === "closed") {
        isOpen = false;
        nextOpenAt = record.next_open_at || nextOpenAt;
        taps = 0;
        dots.forEach((dot) => dot.classList.remove("on"));
        book.classList.remove("is-open");
        busy = false;
        updateStatus();
        return;
      }
      if (!record.fortune_id) throw new Error("The server did not return a fortune");
      record.already_claimed = record.already_claimed === true;
      renderFortune(record);
    } catch (error) {
      console.error("FriendQuiz Yalda:", error);
      setStatus(error && error.message === "SETUP_REQUIRED" ? tr("setup") : tr("error"), "error");
      tapButton.disabled = !isOpen;
      book.disabled = !isOpen;
      tapButton.textContent = tr("tapReady");
    } finally {
      busy = false;
    }
  }

  function tapBook() {
    if (!isOpen || busy || fortuneRecord || !serviceReady) return;
    taps = Math.min(3, taps + 1);
    dots.forEach((dot, index) => dot.classList.toggle("on", index < taps));
    if (taps < 3) {
      tapButton.textContent = tr("tapCount")(3 - taps);
      return;
    }
    book.classList.add("is-open");
    tapButton.disabled = true;
    book.disabled = true;
    window.setTimeout(claimFortune, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 20 : 880);
  }

  function fortuneMessage() {
    const text = fortuneTextEl.textContent;
    const year = fortuneRecord ? fortuneRecord.yalda_year : "";
    return tr("shareCaption") + year + "\n\n" + text + "\n\nFriendQuiz · https://friendquiz.ir/fortune/";
  }

  function roundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawCard() {
    const ctx = cardCanvas.getContext("2d");
    if (!ctx) throw new Error("Canvas is not supported");
    const w = cardCanvas.width, h = cardCanvas.height;
    const gradient = ctx.createLinearGradient(0, 0, w, h);
    gradient.addColorStop(0, "#24172f");
    gradient.addColorStop(.55, "#493052");
    gradient.addColorStop(1, "#1d1a32");
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, w, h);
    const glow = ctx.createRadialGradient(w/2, 160, 15, w/2, 160, 550);
    glow.addColorStop(0, "#e8bd7040"); glow.addColorStop(1, "#e8bd7000");
    ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#e7c779"; ctx.lineWidth = 4;
    roundedRect(ctx, 42, 42, w-84, h-84, 34); ctx.stroke();
    ctx.strokeStyle = "#e7c77988"; ctx.lineWidth = 1.5;
    roundedRect(ctx, 62, 62, w-124, h-124, 25); ctx.stroke();

    ctx.textAlign = "center"; ctx.direction = locale === "fa" ? "rtl" : "ltr";
    ctx.fillStyle = "#f4d48b"; ctx.font = "900 34px Georgia, serif";
    ctx.fillText("FRIENDQUIZ", w/2, 155);
    ctx.fillStyle = "#ffffff"; ctx.font = "800 52px " + (locale === "fa" ? "Tahoma, sans-serif" : "Georgia, serif");
    ctx.fillText(tr("title"), w/2, 250, w-150);
    ctx.fillStyle = "#e9c56e"; ctx.font = "800 30px " + (locale === "fa" ? "Tahoma, sans-serif" : "Arial, sans-serif");
    ctx.fillText(tr("percent"), w/2, 365);

    const message = fortuneTextEl.textContent;
    const font = "700 48px " + (locale === "fa" ? "Tahoma, sans-serif" : "Georgia, serif");
    ctx.font = font; ctx.fillStyle = "#fff7e8";
    const words = message.split(/\s+/); const lines = []; let line = "";
    const maxWidth = w - 190;
    words.forEach((word) => {
      const test = line ? line + " " + word : word;
      if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = word; }
      else line = test;
    });
    if (line) lines.push(line);
    const lineHeight = 76;
    let y = Math.max(560, (h - (lines.length * lineHeight))/2 + 110);
    lines.slice(0, 7).forEach((part) => { ctx.fillText(part, w/2, y, maxWidth); y += lineHeight; });

    ctx.fillStyle = "#e9d6ad"; ctx.font = "700 26px Arial, sans-serif";
    ctx.fillText(tr("year") + (fortuneRecord ? fortuneRecord.yalda_year : ""), w/2, 1150);
    ctx.fillStyle = "#d8bfd5"; ctx.font = "22px Arial, sans-serif";
    ctx.fillText("friendquiz.ir", w/2, 1200);
    return cardCanvas;
  }

  function canvasBlob() {
    return new Promise((resolve, reject) => {
      cardCanvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Could not render card")), "image/png");
    });
  }

  async function copyFortune() {
    const message = fortuneMessage();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(message);
        setStatus(tr("copied"), "success");
      } else {
        throw new Error("Clipboard unavailable");
      }
    } catch (_) {
      setStatus(tr("copyFail"), "error");
    }
  }

  async function downloadCard() {
    try {
      drawCard();
      const blob = await canvasBlob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "friendquiz-yalda-fortune.png";
      document.body.appendChild(anchor); anchor.click(); anchor.remove();
      URL.revokeObjectURL(url);
      setStatus(tr("downloaded"), "success");
    } catch (error) {
      console.error("FriendQuiz card:", error);
      setStatus(tr("error"), "error");
    }
  }

  async function shareFortune() {
    try {
      drawCard();
      const blob = await canvasBlob();
      const file = new File([blob], "friendquiz-yalda-fortune.png", { type:"image/png" });
      const message = fortuneMessage();
      if (navigator.canShare && navigator.canShare({ files:[file] }) && navigator.share) {
        await navigator.share({ title:tr("shareTitle"), text:message, files:[file] });
        return;
      }
      if (navigator.share) {
        await navigator.share({ title:tr("shareTitle"), text:message, url:"https://friendquiz.ir/fortune/" });
        return;
      }
      await copyFortune();
    } catch (error) {
      if (error && error.name === "AbortError") return;
      console.error("FriendQuiz share:", error);
      await copyFortune();
    }
  }

  function initTheme() {
    let theme = "light";
    try { theme = localStorage.getItem("friendQuizTheme") || localStorage.getItem("fq-fortune-theme") || "light"; } catch (_) {}
    if (theme !== "dark" && theme !== "light") theme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    themeButton.textContent = theme === "dark" ? "☀" : "☾";
    themeButton.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      themeButton.textContent = next === "dark" ? "☀" : "☾";
      try { localStorage.setItem("friendQuizTheme", next); } catch (_) {}
    });
  }

  languageSelect.addEventListener("change", () => applyLocale(languageSelect.value));
  book.addEventListener("click", tapBook);
  tapButton.addEventListener("click", tapBook);
  copyButton.addEventListener("click", copyFortune);
  downloadButton.addEventListener("click", downloadCard);
  shareButton.addEventListener("click", shareFortune);

  initTheme();
  applyLocale(locale);
  guestToken = guestIdentity();

  if (!guestToken) {
    setStatus(tr("noStorage"), "error");
    tapButton.disabled = true;
    book.disabled = true;
  } else {
    try {
      supabase = getSupabaseClient();
      if (!supabase) throw new Error("Supabase client or public configuration unavailable");
      refreshState().catch((error) => {
        console.error("FriendQuiz Yalda initialization:", error);
        setStatus(error && error.message === "SETUP_REQUIRED" ? tr("setup") : tr("error"), "error");
        tapButton.disabled = true; book.disabled = true;
      });
    } catch (error) {
      console.error("FriendQuiz Yalda configuration:", error);
      setStatus(tr("error"), "error");
      tapButton.disabled = true; book.disabled = true;
    }
  }

  window.setInterval(updateCountdown, 1000);
})();