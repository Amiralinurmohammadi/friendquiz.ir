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
  const dayLabel = root.querySelector("#fq-day");

  const supported = ["fa", "en", "de", "es"];
  const lang = (root.dataset.lang || document.documentElement.lang || "fa").toLowerCase().slice(0, 2);
  const locale = supported.includes(lang) ? lang : "fa";
  const labels = {
    fa: { open: "سه بار روی کتاب بزن", tap: n => "یک بار دیگر روی کتاب بزن (" + n + "/3)", share: "اشتراک‌گذاری فال", copied: "متن فال کپی شد", badge: "۱۰۰٪ دوستی", day: "فال امروز" },
    en: { open: "Tap the book three times", tap: n => "Tap once more (" + n + "/3)", share: "Share this fortune", copied: "Fortune copied", badge: "100% FRIENDSHIP", day: "Today's fortune" },
    de: { open: "Tippe dreimal auf das Buch", tap: n => "Noch einmal tippen (" + n + "/3)", share: "Spruch teilen", copied: "Spruch kopiert", badge: "100 % FREUNDSCHAFT", day: "Dein Tagesorakel" },
    es: { open: "Toca el libro tres veces", tap: n => "Toca una vez más (" + n + "/3)", share: "Compartir fortuna", copied: "Fortuna copiada", badge: "100 % AMISTAD", day: "Fortuna de hoy" }
  };
  const L = labels[locale];
  button.textContent = L.open;
  share.textContent = L.share;
  badge.textContent = L.badge;
  dayLabel.textContent = L.day;

  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now - start) / 86400000);
  const dateKey = now.getFullYear() + "-" + dayOfYear;
  let fortunes = [];
  let taps = 0;
  let todaysFortune = null;

  fetch(new URL("fortunes.json", document.currentScript.src), { cache: "force-cache" })
    .then(response => {
      if (!response.ok) throw new Error("Could not load fortunes.json");
      return response.json();
    })
    .then(items => {
      if (!Array.isArray(items) || !items.length) throw new Error("No fortunes available");
      fortunes = items;
      // Stable daily selection: everyone receives the same daily fortune.
      const index = (dayOfYear * 7 + Math.floor(dayOfYear / 3)) % fortunes.length;
      todaysFortune = fortunes[index];
      const savedDate = localStorage.getItem("fq-fortune-opened-date");
      const savedId = localStorage.getItem("fq-fortune-opened-id");
      if (savedDate === dateKey && String(todaysFortune.id) === savedId) {
        reveal(false);
      }
    })
    .catch(error => {
      console.error("FriendQuiz fortune:", error);
      text.textContent = locale === "fa" ? "بارگذاری فال با مشکل روبه‌رو شد. صفحه را دوباره بارگذاری کن." : "The fortune could not be loaded. Please refresh the page.";
      result.hidden = false;
      button.disabled = true;
    });

  function reveal(save = true) {
    if (!todaysFortune) return;
    text.textContent = todaysFortune[locale] || todaysFortune.fa;
    book.classList.add("is-open");
    result.hidden = false;
    button.hidden = true;
    if (save) {
      localStorage.setItem("fq-fortune-opened-date", dateKey);
      localStorage.setItem("fq-fortune-opened-id", String(todaysFortune.id));
    }
  }

  button.addEventListener("click", () => {
    if (!todaysFortune || !result.hidden) return;
    taps += 1;
    book.style.setProperty("--tap", String(taps));
    if (taps >= 3) reveal(true);
    else button.textContent = L.tap(3 - taps);
  });

  async function shareFortune() {
    const value = text.textContent;
    const message = value + "\n\nhttps://friendquiz.ir/fortune/";
    if (navigator.share) {
      try {
        await navigator.share({ title: "FriendQuiz - Friendship Fortune", text: message });
        return;
      } catch (error) {
        if (error && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(message);
      share.textContent = L.copied;
    } catch (error) {
      share.textContent = message;
    }
  }
  share.addEventListener("click", shareFortune);
})();