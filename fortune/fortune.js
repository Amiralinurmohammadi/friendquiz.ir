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
      title:"فال دوستی شب یلدا", subtitle:"در بلندترین شب سال، یک پیام روشن برای دوستی‌هایت دریافت کن.", description:"۵۰ فال مثبت و پیام کوتاه برای دوستی در شب یلدا؛ این بخش هر سال فقط در بازهٔ زمانی مشخص به وقت تهران فعال است.",
      back:"بازگشت به FriendQuiz", languageLabel:"زبان", season:"ویژه شب یلدا",
      panelTitle:"کتاب فال دوستی", instruction:"در شب یلدا، از ساعت ۱۶ تا ۸ صبح به وقت تهران، فقط یک بار روی کتاب یا دکمه زیر بزن.",
      bookInside:"یک پیام خوب در انتظار توست", bookTitle:"فال دوستی", yalda:"شب یلدا",
      percent:"۱۰۰٪ دوستی", fortuneLabel:"پیام دوستی تو",
      symbolNote:"نشان ۱۰۰٪ دوستی فقط یک نماد گرافیکی مثبت است و معیار واقعی یا علمیِ دوستی نیست.",
      share:"اشتراک‌گذاری", copy:"کپی متن فال", download:"دریافت کارت تصویری",
      annualRule:"هر نفر در هر شب یلدا فقط یک فال می‌گیرد. فال روی همین مرورگر ذخیره می‌شود و با بارگذاری دوباره صفحه تغییر نمی‌کند.",
      guestNote:"این بخش بدون حساب کاربری، پایگاه داده یا اتصال به Supabase کار می‌کند. محدودیت یک‌بار با حافظه همین مرورگر اعمال می‌شود؛ پاک‌کردن داده‌ها یا استفاده از دستگاه دیگر می‌تواند آن را دور بزند.",
      home:"صفحه اصلی FriendQuiz", loading:"آماده‌سازی فال‌ها…", loadingStatus:"در حال آماده‌سازی ۵۰ فال دوستی…",
      tap:"یک بار دیگر روی کتاب بزن", tapCount:n=>"یک بار دیگر روی کتاب بزن ("+n+"/3)",
      tapReady:"گرفتن فال دوستی", wait:"فال فقط در شب یلدا از ساعت ۱۶ تا ۸ صبح به وقت تهران فعال است.",
      countdown:"زمان فعال‌شدن بعدی", openNow:"شب یلداست! برای دریافت فال فقط یک بار روی کتاب یا دکمه زیر بزن.",
      saving:"در حال باز شدن فال تو…", saved:"فال دوستی تو آماده است. این فال تا یلدای بعدی در همین مرورگر ذخیره می‌شود.",
      already:"امسال یک بار فال گرفته‌ای؛ این همان فال یلدایی توست.",
      closed:"بازه دریافت فال به پایان رسیده است.", setup:"این قابلیت به راه‌اندازی پایگاه داده نیاز ندارد.",
      error:"مشکلی پیش آمد. لطفاً دوباره تلاش کن.",
      fortuneError:"بارگذاری فهرست ۵۰ فال ممکن نشد. صفحه را دوباره بارگذاری کن.",
      copied:"متن فال کپی شد.", copyFail:"کپی خودکار در این مرورگر در دسترس نیست.",
      shared:"گزینه‌های اشتراک‌گذاری باز شد.", downloaded:"کارت تصویری آماده شد.",
      shareTitle:"فال دوستی شب یلدا | FriendQuiz", shareCaption:"فال دوستی من برای سال یلدایی ",
      nextTime:"شروع بازه بعدی: ", timeLeft:"مانده تا شروع: ", day:"روز", hour:"ساعت", minute:"دقیقه", second:"ثانیه",
      year:"سال یلدایی ", noStorage:"ذخیره‌سازی مرورگر در دسترس نیست؛ برای ثبت فقط یک فال در این شب، حالت خصوصی را خاموش کن.",
      tapBook:"برای دریافت تنها فال امسال، یک بار کتاب را باز کن."
    },
    en: {
      title:"Yalda Friendship Fortune", subtitle:"On the longest night of the year, receive a bright message for your friendships.", description:"Explore 50 positive friendship messages for Yalda Night. The seasonal feature is available during a limited Tehran-time window each year.",
      back:"Back to FriendQuiz", languageLabel:"Language", season:"Yalda special",
      panelTitle:"The Friendship Fortune Book", instruction:"On Yalda Night, from 16:00 to 08:00 Tehran time, tap the book or button once. You can receive one fortune per Yalda night.",
      bookInside:"A kind message is waiting for you", bookTitle:"Friendship Fortune", yalda:"Yalda Night",
      percent:"100% FRIENDSHIP", fortuneLabel:"Your friendship message",
      symbolNote:"The 100% Friendship seal is a positive visual symbol, not a real or scientific measure of friendship.",
      share:"Share", copy:"Copy fortune text", download:"Create fortune card",
      annualRule:"You can receive only one fortune each Yalda Night. It is saved in this browser and stays the same when you reload the page.",
      guestNote:"This feature works without an account, database, or Supabase connection. The one-time limit is stored in this browser; clearing browser data or using another device can reset it.",
      home:"FriendQuiz home", loading:"Preparing the fortunes…", loadingStatus:"Preparing 50 friendship fortunes…",
      tap:"Tap the book once more", tapCount:n=>"Tap once more ("+n+"/3)",
      tapReady:"Reveal my friendship fortune", wait:"Fortune access is available only on Yalda Night, from 16:00 to 08:00 Tehran time.",
      countdown:"Next opening", openNow:"It is Yalda Night! Tap the book or button once to receive your fortune.",
      saving:"Opening your fortune…", saved:"Your friendship fortune is ready. It is saved in this browser until next Yalda.",
      already:"You have already received a fortune this Yalda Night. Here is your saved one.",
      closed:"The fortune window has ended.", setup:"This feature does not require a database setup.",
      error:"Something went wrong. Please try again.",
      fortuneError:"The list of 50 fortunes could not be loaded. Please reload the page.",
      copied:"Fortune text copied.", copyFail:"Automatic copying is unavailable in this browser.",
      shared:"Sharing options opened.", downloaded:"Your fortune card is ready.",
      shareTitle:"Yalda Friendship Fortune | FriendQuiz", shareCaption:"My friendship fortune for Yalda year ",
      nextTime:"Next opening: ", timeLeft:"Time until opening: ", day:"days", hour:"hours", minute:"minutes", second:"seconds",
      year:"Yalda year ", noStorage:"Browser storage is unavailable. Turn off private browsing to save your one fortune for this night.",
      tapBook:"Open the book once to receive your only fortune this year."
    },
    de: {
      title:"Freundschaftsorakel zur Yalda-Nacht", subtitle:"Erhalte in der längsten Nacht des Jahres eine positive Botschaft für deine Freundschaften.", description:"Entdecke 50 positive Freundschaftsbotschaften zur Yalda-Nacht. Das saisonale Angebot ist jedes Jahr nur in einem begrenzten Zeitraum verfügbar.",
      back:"Zurück zu FriendQuiz", languageLabel:"Sprache", season:"Yalda-Special",
      panelTitle:"Das Buch der Freundschaft", instruction:"In der Yalda-Nacht, von 16:00 bis 08:00 Uhr Teheraner Zeit, kannst du einmal auf das Buch oder die Schaltfläche tippen.",
      bookInside:"Eine schöne Botschaft wartet auf dich", bookTitle:"Freundschaftsorakel", yalda:"Yalda-Nacht",
      percent:"100 % FREUNDSCHAFT", fortuneLabel:"Deine Freundschaftsbotschaft",
      symbolNote:"Das 100-%-Siegel ist ein positives grafisches Symbol und keine echte oder wissenschaftliche Messung von Freundschaft.",
      share:"Teilen", copy:"Orakeltext kopieren", download:"Bildkarte erstellen",
      annualRule:"Du kannst in jeder Yalda-Nacht nur ein Orakel erhalten. Es wird in diesem Browser gespeichert und bleibt auch nach dem Neuladen gleich.",
      guestNote:"Diese Funktion benötigt weder ein Konto noch eine Datenbank oder eine Supabase-Verbindung. Die Einmal-Beschränkung wird in diesem Browser gespeichert; das Löschen der Browserdaten oder ein anderes Gerät kann sie zurücksetzen.",
      home:"FriendQuiz-Startseite", loading:"Die Orakel werden vorbereitet…", loadingStatus:"50 Freundschafts-Orakel werden vorbereitet…",
      tap:"Tippe noch einmal auf das Buch", tapCount:n=>"Noch einmal tippen ("+n+"/3)",
      tapReady:"Mein Freundschaftsorakel öffnen", wait:"Das Orakel ist nur in der Yalda-Nacht von 16:00 bis 08:00 Uhr Teheraner Zeit verfügbar.",
      countdown:"Nächste Öffnung", openNow:"Es ist Yalda-Nacht! Tippe einmal auf das Buch oder die Schaltfläche.",
      saving:"Dein Orakel wird geöffnet…", saved:"Dein Freundschaftsorakel ist bereit und bleibt bis zur nächsten Yalda-Nacht in diesem Browser gespeichert.",
      already:"Du hast in dieser Yalda-Nacht bereits ein Orakel erhalten. Hier ist dein gespeichertes Ergebnis.",
      closed:"Das Zeitfenster für das Orakel ist beendet.", setup:"Für diese Funktion ist keine Datenbankeinrichtung erforderlich.",
      error:"Es ist ein Fehler aufgetreten. Bitte versuche es erneut.",
      fortuneError:"Die Liste der 50 Orakel konnte nicht geladen werden. Bitte lade die Seite erneut.",
      copied:"Orakeltext kopiert.", copyFail:"Automatisches Kopieren ist in diesem Browser nicht verfügbar.",
      shared:"Teilen wurde geöffnet.", downloaded:"Deine Bildkarte ist fertig.",
      shareTitle:"Yalda-Freundschaftsorakel | FriendQuiz", shareCaption:"Mein Freundschaftsorakel für das Yalda-Jahr ",
      nextTime:"Nächste Öffnung: ", timeLeft:"Zeit bis zur Öffnung: ", day:"Tage", hour:"Stunden", minute:"Minuten", second:"Sekunden",
      year:"Yalda-Jahr ", noStorage:"Der Browserspeicher ist nicht verfügbar. Deaktiviere den privaten Modus, damit dein einmaliges Orakel gespeichert werden kann.",
      tapBook:"Öffne das Buch einmal, um dein einziges Orakel für dieses Jahr zu erhalten."
    },
    es: {
      title:"Fortuna de amistad de Yalda", subtitle:"En la noche más larga del año, recibe un mensaje positivo para tus amistades.", description:"Descubre 50 mensajes positivos sobre la amistad para la noche de Yalda. Esta función estacional solo está disponible durante un horario limitado.",
      back:"Volver a FriendQuiz", languageLabel:"Idioma", season:"Edición especial de Yalda",
      panelTitle:"El libro de la amistad", instruction:"En la noche de Yalda, de 16:00 a 08:00 (hora de Teherán), toca el libro o el botón una sola vez para recibir tu fortuna.",
      bookInside:"Hay un bonito mensaje esperándote", bookTitle:"Fortuna de amistad", yalda:"Noche de Yalda",
      percent:"100 % AMISTAD", fortuneLabel:"Tu mensaje de amistad",
      symbolNote:"El sello 100 % Amistad es un símbolo gráfico positivo, no una medida real ni científica de la amistad.",
      share:"Compartir", copy:"Copiar el texto", download:"Crear tarjeta de imagen",
      annualRule:"Solo puedes recibir una fortuna cada noche de Yalda. Se guarda en este navegador y no cambia al volver a cargar la página.",
      guestNote:"Esta función no necesita cuenta, base de datos ni conexión con Supabase. El límite de un uso se guarda en este navegador; borrar sus datos o usar otro dispositivo puede restablecerlo.",
      home:"Inicio de FriendQuiz", loading:"Preparando las fortunas…", loadingStatus:"Preparando 50 fortunas de amistad…",
      tap:"Toca el libro una vez más", tapCount:n=>"Toca una vez más ("+n+"/3)",
      tapReady:"Revelar mi fortuna de amistad", wait:"La fortuna solo está disponible la noche de Yalda, de 16:00 a 08:00 (hora de Teherán).",
      countdown:"Próxima apertura", openNow:"¡Es la noche de Yalda! Toca el libro o el botón una sola vez.",
      saving:"Abriendo tu fortuna…", saved:"Tu fortuna de amistad está lista. Se guardará en este navegador hasta la próxima Yalda.",
      already:"Ya has recibido una fortuna esta noche de Yalda. Aquí tienes la que guardaste.",
      closed:"El periodo para recibir la fortuna ha terminado.", setup:"Esta función no necesita configurar ninguna base de datos.",
      error:"Ha ocurrido un error. Inténtalo de nuevo.",
      fortuneError:"No se pudo cargar la lista de 50 fortunas. Vuelve a cargar la página.",
      copied:"Texto copiado.", copyFail:"La copia automática no está disponible en este navegador.",
      shared:"Se han abierto las opciones para compartir.", downloaded:"Tu tarjeta de imagen está lista.",
      shareTitle:"Fortuna de amistad de Yalda | FriendQuiz", shareCaption:"Mi fortuna de amistad para el año de Yalda ",
      nextTime:"Próxima apertura: ", timeLeft:"Tiempo hasta la apertura: ", day:"días", hour:"horas", minute:"minutos", second:"segundos",
      year:"Año de Yalda ", noStorage:"El almacenamiento del navegador no está disponible. Desactiva la navegación privada para guardar tu única fortuna de esta noche.",
      tapBook:"Abre el libro una vez para recibir tu única fortuna de este año."
    }
  };

  let locale = getInitialLocale();
  let fortunes = [];
  let fortuneRecord = null;
  let isOpen = false;
  let busy = false;
  let storageAvailable = true;

  function fortunePath(value) {
    return value === "fa" ? "/fortune/" : "/" + value + "/fortune/";
  }

  function getInitialLocale() {
    const route = /^\/(en|de|es)\/fortune\/?$/.exec(window.location.pathname);
    if (route) return route[1];
    const query = new URLSearchParams(window.location.search).get("lang");
    const legacy = query ? query.toLowerCase().slice(0, 2) : "";
    if (LANGS.includes(legacy) && legacy !== "fa") {
      window.location.replace(fortunePath(legacy));
      return legacy;
    }
    return "fa";
  }

  function tr(key) {
    return (COPY[locale] && COPY[locale][key]) || COPY.en[key] || key;
  }

  function tehranCalendarParts(date) {
    try {
      const parts = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", {
        timeZone:"Asia/Tehran", year:"numeric", month:"numeric", day:"numeric",
        hour:"2-digit", minute:"2-digit", hourCycle:"h23"
      }).formatToParts(date || new Date());
      const value = (type) => Number(parts.find((part) => part.type === type)?.value);
      const year=value("year"), month=value("month"), day=value("day");
      const hour=value("hour"), minute=value("minute");
      if (![year,month,day,hour,minute].every(Number.isFinite)) return null;
      return {year,month,day,minuteOfDay:hour*60+minute};
    } catch (_) { return null; }
  }

  function yaldaAccessState() {
    const p=tehranCalendarParts(new Date());
    if(!p)return {year:"",open:false};
    const open=(p.month===9&&p.day===30&&p.minuteOfDay>=960)||(p.month===10&&p.day===1&&p.minuteOfDay<480);
    return {year:p.year,open};
  }

  function jalaliYearLabel() {
    const p=tehranCalendarParts(new Date());
    return p?String(p.year):"";
  }

  function updateYearLabels(year) {
    const y=year||jalaliYearLabel();
    yearEl.textContent=tr("year")+(y||"");
    if(fortuneRecord&&fortuneRecord.yalda_year)resultYearEl.textContent=tr("year")+fortuneRecord.yalda_year;
  }

  function fortuneStorageKey(year) {
    return "fq-yalda-fortune-v2-"+String(year);
  }

  function readSavedFortune(year) {
    try {
      const raw=localStorage.getItem(fortuneStorageKey(year));
      if(!raw)return null;
      const r=JSON.parse(raw);
      if(!r||Number(r.yalda_year)!==Number(year)||!Number.isInteger(Number(r.fortune_id))||Number(r.fortune_id)<1||Number(r.fortune_id)>50)return null;
      return {yalda_year:Number(r.yalda_year),fortune_id:Number(r.fortune_id),claimed_at:r.claimed_at||"",already_claimed:true};
    } catch (_) { storageAvailable=false; return null; }
  }

  function setStatus(message,kind) {
    statusEl.textContent=message;
    statusEl.classList.remove("error","success");
    if(kind)statusEl.classList.add(kind);
  }

  function findFortune(id) {
    return fortunes.find((item)=>Number(item.id)===Number(id));
  }

  function renderFortune(record) {
    const item=findFortune(record.fortune_id);
    if(!item){setStatus(tr("fortuneError"),"error");return;}
    fortuneRecord=record;
    fortuneTextEl.textContent=item[locale]||item.fa;
    resultYearEl.textContent=tr("year")+record.yalda_year;
    resultEl.hidden=false;
    book.classList.remove("is-opening");
    book.classList.add("is-open");
    book.disabled=true;
    tapButton.disabled=true;
    tapButton.hidden=true;
    setStatus(record.already_claimed?tr("already"):tr("saved"),"success");
  }

  function updateAvailability() {
    const state=yaldaAccessState();
    isOpen=state.open;
    updateYearLabels(state.year);
    countdownEl.hidden=true;
    if(!isOpen){
      fortuneRecord=null;
      resultEl.hidden=true;
      book.classList.remove("is-open","is-opening");
      book.disabled=true;
      tapButton.hidden=false;
      tapButton.disabled=true;
      tapButton.textContent=tr("wait");
      setStatus(tr("wait"));
      return;
    }
    const saved=readSavedFortune(state.year);
    if(saved){renderFortune(saved);return;}
    fortuneRecord=null;
    resultEl.hidden=true;
    book.classList.remove("is-open","is-opening");
    tapButton.hidden=false;
    tapButton.disabled=!storageAvailable||!fortunes.length;
    book.disabled=!storageAvailable||!fortunes.length;
    if(!storageAvailable){tapButton.textContent=tr("wait");setStatus(tr("noStorage"),"error");return;}
    tapButton.textContent=tr("tapReady");
    setStatus(tr("openNow"));
  }

  async function loadFortunes() {
    try {
      const response=await fetch(new URL("./fortunes.json",window.location.href),{cache:"no-store"});
      if(!response.ok)throw new Error("Fortune list request failed: "+response.status);
      const data=await response.json();
      if(!Array.isArray(data)||data.length!==50)throw new Error("Fortune list must contain exactly 50 items");
      fortunes=data;
      updateAvailability();
    } catch(error) {
      console.error("FriendQuiz Yalda fortune list:",error);
      setStatus(tr("fortuneError"),"error");
      tapButton.disabled=true;
      book.disabled=true;
    }
  }

  function claimFortune() {
    const state=yaldaAccessState();
    if(!state.open){busy=false;updateAvailability();return;}
    const saved=readSavedFortune(state.year);
    if(saved){busy=false;renderFortune(saved);return;}
    if(!storageAvailable||fortunes.length!==50){busy=false;setStatus(tr("noStorage"),"error");updateAvailability();return;}
    const selected=fortunes[Math.floor(Math.random()*fortunes.length)];
    const record={yalda_year:state.year,fortune_id:Number(selected.id),claimed_at:new Date().toISOString()};
    try { localStorage.setItem(fortuneStorageKey(state.year),JSON.stringify(record)); }
    catch(_){storageAvailable=false;busy=false;setStatus(tr("noStorage"),"error");updateAvailability();return;}
    busy=false;
    renderFortune({...record,already_claimed:false});
  }

  function tapBook() {
    if(!isOpen||busy||fortuneRecord||!storageAvailable||fortunes.length!==50)return;
    busy=true;
    tapButton.disabled=true;
    book.disabled=true;
    book.classList.add("is-opening");
    setStatus(tr("saving"));
    const reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(claimFortune,reduced?20:620);
  }

  function applyLocale(next) {
    locale=LANGS.includes(next)?next:"fa";
    const rtl=locale==="fa";
    root.dataset.lang=locale;
    document.documentElement.lang=locale;
    document.documentElement.dir=rtl?"rtl":"ltr";
    document.querySelectorAll("[data-i18n]").forEach((el)=>{
      const value=COPY[locale][el.dataset.i18n];
      if(typeof value==="string")el.textContent=value;
    });
    document.title=tr("title")+" | FriendQuiz";
    const description=document.querySelector('meta[name="description"]');
    if(description)description.content=tr("description");
    const backLink=root.querySelector('a[data-i18n="back"]');
    if(backLink)backLink.href=locale==="fa"?"/":"/"+locale+"/";
    const setMeta=(selector,value)=>{const node=document.querySelector(selector);if(node)node.setAttribute("content",value);};
    setMeta('meta[property="og:title"]',tr("title")+" | FriendQuiz");
    setMeta('meta[property="og:description"]',tr("description"));
    setMeta('meta[name="twitter:title"]',tr("title")+" | FriendQuiz");
    setMeta('meta[name="twitter:description"]',tr("description"));
    setMeta('meta[property="og:locale"]',({fa:"fa_IR",en:"en_US",de:"de_DE",es:"es_ES"})[locale]);
    setMeta('meta[property="og:url"]',"https://friendquiz.ir"+fortunePath(locale));
    const canonical=document.querySelector('link[rel="canonical"]');
    if(canonical)canonical.href="https://friendquiz.ir"+fortunePath(locale);
    languageSelect.value=locale;
    try{localStorage.setItem("friendQuizLang",locale);}catch(_){}
    updateYearLabels();
    if(fortuneRecord)renderFortune(fortuneRecord);
    else if(fortunes.length)updateAvailability();
  }

  function fortuneMessage() {
    const text = fortuneTextEl.textContent;
    const year = fortuneRecord ? fortuneRecord.yalda_year : "";
    return tr("shareCaption") + year + "\n\n" + text + "\n\nFriendQuiz · https://friendquiz.ir"+fortunePath(locale)+"";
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

  languageSelect.addEventListener("change", () => {
    const next=LANGS.includes(languageSelect.value)?languageSelect.value:"fa";
    try{localStorage.setItem("friendQuizLang",next);}catch(_){}
    window.location.assign(fortunePath(next));
  });
  book.addEventListener("click", tapBook);
  tapButton.addEventListener("click", tapBook);
  copyButton.addEventListener("click", copyFortune);
  downloadButton.addEventListener("click", downloadCard);
  shareButton.addEventListener("click", shareFortune);


  initTheme();
  applyLocale(locale,false);
  try {
    const probe="fq-yalda-storage-check";
    localStorage.setItem(probe,"1");
    localStorage.removeItem(probe);
  } catch (_) {
    storageAvailable=false;
  }
  loadFortunes();
  window.setInterval(() => {
    const next=yaldaAccessState();
    if(next.open!==isOpen)updateAvailability();
  },15000);

})();