(() => {
  "use strict";
  const root = document.querySelector("[data-friendquiz-fortune]");
  if (!root) return;
  const book = root.querySelector(".fq-book");
  const button = root.querySelector(".fq-open");
  const result = root.querySelector(".fq-result");
  const text = root.querySelector(".fq-fortune-text");
  const badge = root.querySelector(".fq-percent");
  const share = root.querySelector(".fq-share");
  const lang = (root.dataset.lang || document.documentElement.lang || "fa").toLowerCase().slice(0,2);
  const supported = ["fa","en","de","es"];
  const locale = supported.includes(lang) ? lang : "fa";
  const labels = {
    fa: {open:"سه بار روی کتاب بزن",again:"دوباره فال بگیر",share:"اشتراک‌گذاری فال",copied:"متن فال کپی شد",badge:"۱۰۰٪ دوستی"},
    en: {open:"Tap the book three times",again:"Try another fortune",share:"Share this fortune",copied:"Fortune copied",badge:"100% FRIENDSHIP"},
    de: {open:"Tippe dreimal auf das Buch",again:"Noch ein Spruch",share:"Spruch teilen",copied:"Spruch kopiert",badge:"100 % FREUNDSCHAFT"},
    es: {open:"Toca el libro tres veces",again:"Ver otra fortuna",share:"Compartir fortuna",copied:"Fortuna copiada",badge:"100 % AMISTAD"}
  };
  const L = labels[locale];
  button.textContent = L.open;
  if (badge) badge.textContent = L.badge;
  let taps = 0, fortunes = [];
  fetch(new URL("fortunes.json", document.currentScript.src), {cache:"no-store"})
    .then(r => { if (!r.ok) throw new Error("fortunes.json not found"); return r.json(); })
    .then(items => { fortunes = items; })
    .catch(() => { text.textContent = "خطا در بارگذاری فال‌ها؛ فایل fortunes.json را کنار فایل‌های بخش فال قرار بده."; });
  function reveal() {
    if (!fortunes.length) return;
    const item = fortunes[Math.floor(Math.random() * fortunes.length)];
    text.textContent = item[locale] || item.fa;
    book.classList.add("is-open");
    result.hidden = false;
    button.textContent = L.again;
    taps = 0;
  }
  button.addEventListener("click", () => {
    if (result.hidden) {
      taps++;
      book.classList.remove("is-open");
      book.style.setProperty("--tap", taps);
      if (taps >= 3) reveal();
    } else {
      result.hidden = true;
      book.classList.remove("is-open");
      button.textContent = L.open;
      taps = 0;
    }
  });
  async function shareFortune() {
    const value = text.textContent;
    if (navigator.share) {
      try { await navigator.share({title:"FriendQuiz - Friendship Fortune", text:value, url:location.href}); return; } catch(e) {}
    }
    try { await navigator.clipboard.writeText(value + "\n" + location.href); share.textContent = L.copied; }
    catch(e) { share.textContent = value; }
  }
  share.addEventListener("click", shareFortune);
})();