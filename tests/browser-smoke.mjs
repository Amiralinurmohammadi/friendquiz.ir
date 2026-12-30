import { chromium } from "playwright";

const baseUrl = process.env.FRIENDQUIZ_BASE_URL || "http://127.0.0.1:4173";
const browser = await chromium.launch({ headless: true });
const failures = [];
const record = (name, error) => failures.push({ name, error: String(error?.stack || error) });

try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  // These browser journeys must never make authenticated or data-changing requests to production.
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === "127.0.0.1" || url.hostname === "localhost") return route.continue();
    return route.abort();
  });
  page.on("pageerror", (error) => failures.push({ name: "browser page error", error: error.message }));

  try {
    await page.goto(baseUrl + "/", { waitUntil: "domcontentloaded" });
    await page.locator("#startBtn").click();
    await page.waitForURL(/mode=quiz/);
    await page.locator("#quiz.active").waitFor({ state: "visible" });

    for (let question = 0; question < 10; question += 1) {
      const option = page.locator("#options .option").first();
      await option.waitFor({ state: "visible" });
      await option.click();
      const next = page.locator("#nextBtn");
      await next.waitFor({ state: "visible" });
      await next.click();
    }

    await page.locator("#result.active").waitFor({ state: "visible" });
    const finalScore = (await page.locator("#finalScore").innerText()).trim();
    if (!finalScore) throw new Error("The result screen did not show a score.");
    await page.locator("#restartBtn").click();
    await page.locator("#quiz.active").waitFor({ state: "visible" });
    console.log("PASS: demo quiz completed all 10 questions, showed a result, and restarted.");
  } catch (error) {
    record("demo quiz flow", error);
  }

  try {
    await page.clock.install({ time: new Date("2026-12-29T21:00:00.000Z") });
    for (const [route, language] of [["/", "fa"], ["/en/", "en"], ["/de/", "de"], ["/es/", "es"]]) {
      await page.goto(baseUrl + route, { waitUntil: "domcontentloaded" });
      await page.waitForFunction(() => {
        const node = document.querySelector("#dailyActivityDate");
        return !!node && !!node.textContent.trim();
      }, null, { timeout: 10000 });
      const displayedDate = (await page.locator("#dailyActivityDate").innerText()).trim();
      if (language === "fa") {
        if (!displayedDate.includes("۱۴۰۵") || displayedDate.includes("2026")) {
          throw new Error("Persian daily date must use the Persian calendar: " + displayedDate);
        }
      } else if (!displayedDate.includes("2026") || !displayedDate.includes("30")) {
        throw new Error(language + " daily date must use the Gregorian Tehran date (30 Dec 2026): " + displayedDate);
      }
    }
    await page.clock.setFixedTime(new Date("2026-03-21T00:00:00.000Z"));
    await page.goto(baseUrl + "/", { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => !!document.querySelector("#dailyActivityDate")?.textContent?.trim());
    const persianNewYearDate = (await page.locator("#dailyActivityDate").innerText()).trim();
    if (!persianNewYearDate.includes("۱۴۰۵")) {
      throw new Error("Persian daily calendar should use year 1405 after the Nowruz boundary: " + persianNewYearDate);
    }
    console.log("PASS: daily activity dates use the Persian calendar for fa and Gregorian dates for en/de/es in Tehran time.");
  } catch (error) {
    record("Daily activity date localization and Tehran timezone", error);
  }

  try {
    for (const width of [320, 360, 390, 430]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(baseUrl + "/?fq-responsive-check=" + width, { waitUntil: "domcontentloaded" });
      const launcher = page.locator("#fq-helper-launcher");
      await launcher.waitFor({ state: "visible", timeout: 10000 });
      const bounds = await launcher.boundingBox();
      const label = await launcher.getAttribute("aria-label");
      const controls = await launcher.getAttribute("aria-controls");
      if (!bounds || bounds.x < 0 || bounds.x + bounds.width > width ||
          label !== "FQ CHAT" ||
          controls !== "fq-helper-panel") {
        throw new Error("FQ Helper launcher is clipped or inaccessible at " + width + "px.");
      }

      await launcher.click();
      const panel = page.locator("#fq-helper-panel.fq-open");
      await panel.waitFor({ state: "visible", timeout: 5000 });
      const panelBounds = await panel.boundingBox();
      const labelledBy = await panel.getAttribute("aria-labelledby");
      if (!panelBounds || panelBounds.x < 0 || panelBounds.x + panelBounds.width > width ||
          panelBounds.y < 0 || panelBounds.y + panelBounds.height > 844 ||
          labelledBy !== "fq-helper-title") {
        throw new Error("FQ Helper panel is outside the viewport or lacks its accessible heading at " + width + "px.");
      }
      console.log("PASS: FQ Helper launcher and panel fit " + width + "px.");
    }
  } catch (error) {
    record("FQ Helper responsive and accessible launcher", error);
  }

  try {
    await page.goto(baseUrl + "/fortune/", { waitUntil: "domcontentloaded" });
    if (await page.locator("html").getAttribute("lang") !== "fa") throw new Error("Persian fortune route must declare fa.");
    const fortuneCanonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    if (fortuneCanonical !== "https://friendquiz.ir/fortune/") throw new Error("Persian fortune canonical is incorrect.");
    await page.locator("#fq-language").selectOption("en");
    await page.waitForURL(/\/en\/fortune\/$/);
    if (await page.locator("html").getAttribute("lang") !== "en" ||
        await page.locator('link[rel="canonical"]').getAttribute("href") !== "https://friendquiz.ir/en/fortune/") {
      throw new Error("English fortune route or canonical is incorrect.");
    }
    await page.goto(baseUrl + "/de/fortune/", { waitUntil: "domcontentloaded" });
    if (await page.locator("html").getAttribute("lang") !== "de") throw new Error("German fortune route did not override stored language.");
    const fortuneAlternates = await page.locator('link[rel="alternate"][hreflang]').count();
    if (fortuneAlternates !== 5) throw new Error("Fortune pages must expose four language alternates and x-default.");
    console.log("PASS: Yalda Fortune has independent, canonical locale routes with reciprocal hreflang.");
  } catch (error) {
    record("Yalda Fortune localized routes", error);
  }

  try {
    await page.goto(baseUrl + "/games/snakes-and-ladders/", { waitUntil: "domcontentloaded" });
    if (await page.locator("html").getAttribute("lang") !== "fa") throw new Error("Persian Snakes & Ladders route must declare fa.");
    await page.locator("#language").selectOption("de");
    await page.waitForURL(/\/de\/games\/snakes-and-ladders\/$/);
    if (await page.locator("html").getAttribute("lang") !== "de" ||
        await page.locator('link[rel="canonical"]').getAttribute("href") !== "https://friendquiz.ir/de/games/snakes-and-ladders/") {
      throw new Error("German Snakes & Ladders route or canonical is incorrect.");
    }
    if (await page.locator(".brand").getAttribute("href") !== "/de/") {
      throw new Error("German Snakes & Ladders brand link must point to the German homepage.");
    }
    await page.goto(baseUrl + "/es/games/snakes-and-ladders/", { waitUntil: "domcontentloaded" });
    if (await page.locator("html").getAttribute("lang") !== "es") throw new Error("Spanish Snakes & Ladders route must override saved language.");
    if (await page.locator(".brand").getAttribute("href") !== "/es/") {
      throw new Error("Spanish Snakes & Ladders brand link must point to the Spanish homepage.");
    }
    const gameAlternates = await page.locator('link[rel="alternate"][hreflang]').count();
    if (gameAlternates !== 5) throw new Error("Snakes & Ladders pages must expose four language alternates and x-default.");
    console.log("PASS: Snakes & Ladders has independent, canonical locale routes with reciprocal hreflang.");
  } catch (error) {
    record("Snakes & Ladders localized routes", error);
  }

  try {
    await page.goto(baseUrl + "/games/snakes-and-ladders/", { waitUntil: "domcontentloaded" });
    await page.locator("#setup").waitFor({ state: "visible" });
    await page.locator("#count").selectOption("2");
    await page.locator("#start").click();
    await page.locator("#setup.hidden").waitFor({ state: "attached" });
    await page.locator("#status").waitFor();
    await page.locator("#roll").click();
    await page.waitForFunction(() => {
      const current = document.querySelector("#turnName")?.textContent?.trim() || "";
      const status = document.querySelector("#status")?.textContent?.trim() || "";
      return current.includes("بازیکن ۲") && status === "نوبت توست!";
    }, null, { timeout: 12000 });
    console.log("PASS: Snakes & Ladders started with two players and passed the turn after a dice roll.");
  } catch (error) {
    record("Snakes & Ladders flow", error);
  }

  try {
    await page.goto(baseUrl + "/games/snakes-and-ladders/", { waitUntil: "domcontentloaded" });
    await page.locator("#count").selectOption("4");
    await page.locator("#start").click();
    const playerRows = page.locator("#players .player");
    await playerRows.first().waitFor({ state: "visible" });
    if (await playerRows.count() !== 4) throw new Error("Four-player mode did not create exactly four player rows.");
    await page.goto(baseUrl + "/games/snakes-and-ladders/", { waitUntil: "domcontentloaded" });
    await page.locator("#count").selectOption("2");
    await page.locator("#challengeSquare").selectOption("2");
    await page.locator("#challengeText").fill("Optional local test challenge");
    await page.locator("#addChallenge").click();
    await page.evaluate(() => { Math.random = () => 0; });
    await page.locator("#start").click();
    await page.locator("#roll").click();
    const challengeModal = page.locator("#challengeModal:not(.hidden)");
    await challengeModal.waitFor({ state: "visible", timeout: 10000 });
    if (!(await page.locator("#challengeTask").innerText()).includes("Optional local test challenge")) {
      throw new Error("The selected optional challenge was not displayed.");
    }
    await page.locator("#challengeSkip").click();
    await page.waitForFunction(() => {
      const current = document.querySelector("#turnName")?.textContent?.trim() || "";
      return current.includes("بازیکن ۲");
    }, null, { timeout: 5000 });
    console.log("PASS: Snakes & Ladders supports four players and a player can skip an optional challenge.");
  } catch (error) {
    record("Snakes & Ladders player count and optional challenge", error);
  }

  try {
    await page.goto(baseUrl + "/games/snakes-and-ladders/", { waitUntil: "domcontentloaded" });
    await page.locator("#count").selectOption("3");
    await page.locator("#start").click();
    if (await page.locator("#players .player").count() !== 3) {
      throw new Error("Three-player mode did not create exactly three player rows.");
    }
    await page.goto(baseUrl + "/games/snakes-and-ladders/", { waitUntil: "domcontentloaded" });
    await page.locator("#count").selectOption("2");
    await page.locator('.mode[data-mode="ai"]').click();
    await page.evaluate(() => { Math.random = () => 0; });
    await page.locator("#start").click();
    await page.locator("#roll").click();
    await page.waitForFunction(() => {
      const current = document.querySelector("#turnName")?.textContent?.trim() || "";
      const status = document.querySelector("#status")?.textContent?.trim() || "";
      return current.includes("بازیکن ۱") && status === "نوبت توست!";
    }, null, { timeout: 10000 });
    console.log("PASS: Snakes & Ladders supports three players and completes an AI turn.");
  } catch (error) {
    record("Snakes & Ladders three-player and AI modes", error);
  }

  try {
    await page.goto(baseUrl + "/games/friend-coin/", { waitUntil: "domcontentloaded" });
    const before = await page.evaluate(() => Number(localStorage.getItem("friendQuizFQCoinBalanceV1") || "0"));
    await page.locator("#coinButton").click();
    await page.waitForFunction((previous) =>
      Number(localStorage.getItem("friendQuizFQCoinBalanceV1") || "0") === previous + 1,
      before, { timeout: 5000 });
    const rankStatus = page.locator("#leaderboardStatus");
    await rankStatus.waitFor({ state: "visible" });
    console.log("PASS: guest FQ Coin records one local point without requiring Supabase.");
  } catch (error) {
    record("FQ Coin guest mode", error);
  }

  try {
    await page.goto(baseUrl + "/custom-quiz/", { waitUntil: "domcontentloaded" });
    await page.locator("#fqName").waitFor({ state: "visible" });
    await page.locator("#fqName").fill("Browser test draft");
    await page.locator("#fqTopic").fill("Friendship");
    await page.locator("#fqCreator").fill("Local test");
    await page.locator("#fqSave").click();
    await page.locator("#fqMessage").waitFor({ state: "visible" });
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.locator("#fqLoad").click();
    await page.locator("#fqName").waitFor();
    const restored = await page.locator("#fqName").inputValue();
    if (restored !== "Browser test draft") throw new Error("The local draft did not restore after reload.");
    await page.evaluate(() => {
      for (const key of Object.keys(localStorage)) {
        if (key.toLowerCase().includes("custom") || key.toLowerCase().includes("quiz")) localStorage.removeItem(key);
      }
    });
    console.log("PASS: custom quiz draft saved locally, restored after reload, and test storage was cleared.");
  } catch (error) {
    record("custom quiz local draft", error);
  }

  if (failures.length) {
    for (const failure of failures) console.error("FAIL:", failure.name, failure.error);
    process.exitCode = 1;
  }
} finally {
  await browser.close();
}
