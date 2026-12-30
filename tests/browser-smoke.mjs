import { chromium } from "playwright";
import { readdir } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const axe = require("axe-core");

const baseUrl = process.env.FRIENDQUIZ_BASE_URL || "http://127.0.0.1:4173";
const browser = await chromium.launch({ headless: true });
const failures = [];
const record = (name, error) => failures.push({ name, error: String(error?.stack || error) });

async function collectHtmlRoutes(directory = process.cwd(), prefix = "") {
  const routes = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if ([".git", "node_modules", ".next", "dist"].includes(entry.name)) continue;
    const relative = prefix ? prefix + "/" + entry.name : entry.name;
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) routes.push(...await collectHtmlRoutes(fullPath, relative));
    else if (entry.isFile() && entry.name.endsWith(".html")) {
      const route = relative === "index.html" ? "/" :
        relative.endsWith("/index.html") ? "/" + relative.slice(0, -"index.html".length) :
        "/" + relative;
      routes.push(route);
    }
  }
  return routes.sort();
}

try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  // These browser journeys must never make authenticated or data-changing requests to production.
  const mockedExternalRequests = [];
  const mockedSupabaseRequests = [];
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === "127.0.0.1" || url.hostname === "localhost") return route.continue();
    if (url.hostname.endsWith(".supabase.co")) {
      mockedSupabaseRequests.push({ url: url.href, method: route.request().method() });
      if (route.request().method() === "GET" && url.pathname === "/rest/v1/friendquiz_reviews") {
        return route.fulfill({ status: 200, contentType: "application/json", body: "[]" });
      }
      return route.abort();
    }
    if (url.hostname === "cdn.jsdelivr.net" && url.pathname.startsWith("/npm/@supabase/supabase-js@2")) {
      mockedExternalRequests.push(url.href);
      return route.fulfill({
        status: 200,
        contentType: "application/javascript",
        body: "window.__fqAuthLifecycle = { created: 0, disposed: 0, listeners: 0, activeListeners: 0, sessionReads: 0 }; window.__fqLifecycleSession = { access_token: 'mock-lifecycle-access-token', token_type: 'bearer', user: { id: '00000000-0000-4000-8000-000000000789', email: 'lifecycle-test@example.invalid', user_metadata: { display_name: 'Lifecycle Test Player' } } }; window.supabase = { createClient: function () { window.__fqAuthLifecycle.created += 1; return { auth: { onAuthStateChange: function () { window.__fqAuthLifecycle.listeners += 1; window.__fqAuthLifecycle.activeListeners += 1; return { data: { subscription: { unsubscribe: function () { window.__fqAuthLifecycle.activeListeners = Math.max(0, window.__fqAuthLifecycle.activeListeners - 1); } } } }; }, getSession: function () { window.__fqAuthLifecycle.sessionReads += 1; return new Promise(function (resolve) { setTimeout(function () { resolve({ data: { session: window.__fqLifecycleSession }, error: null }); }, 80); }); }, dispose: async function () { window.__fqAuthLifecycle.disposed += 1; window.__fqAuthLifecycle.activeListeners = 0; await new Promise(function (resolve) { setTimeout(resolve, 100); }); } } }; } };"
      });
    }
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
      await page.keyboard.press("Escape");
      await page.locator("#fq-helper-panel").waitFor({ state: "hidden" });
      if (await page.evaluate(() => document.activeElement?.id) !== "fq-helper-launcher") {
        throw new Error("Closing FQ Helper with Escape must return keyboard focus to the launcher.");
      }
      if (width === 320) {
        await launcher.click();
        await panel.waitFor({ state: "visible", timeout: 5000 });
        await page.locator(".fq-input").fill("How do FQ Coins work?");
        await page.locator(".fq-send").click();
        await page.waitForFunction(() => {
          const replies = [...document.querySelectorAll("#fq-helper-panel .fq-message.fq-assistant")];
          return replies.some(node => /FQ Coin|کوین/i.test(node.textContent || ""));
        }, null, { timeout: 5000 });
        await page.locator(".fq-close").click();
        await page.locator("#fq-helper-panel").waitFor({ state: "hidden" });
      }

      await page.setViewportSize({ width, height: 390 });
      await launcher.click();
      await panel.waitFor({ state: "visible", timeout: 5000 });
      const shortPanelBounds = await panel.boundingBox();
      if (!shortPanelBounds || shortPanelBounds.y < 0 ||
          shortPanelBounds.y + shortPanelBounds.height > 390) {
        throw new Error("FQ Helper panel is clipped in a short mobile viewport at " + width + "px.");
      }
      await page.keyboard.press("Escape");
      await page.setViewportSize({ width, height: 844 });
      console.log("PASS: FQ Helper launcher/panel fit " + width + "px, support Escape, restore focus, and fit a short viewport.");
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
    const coinPage = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await coinPage.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (url.hostname === "127.0.0.1" || url.hostname === "localhost") return route.continue();
      return route.abort();
    });
    await coinPage.addInitScript(() => {
      const state = { balance: 5, calls: [] };
      const session = {
        user: {
          id: "00000000-0000-4000-8000-000000000321",
          email: "coin-browser-test@example.invalid",
          user_metadata: { display_name: "Browser Test Player" }
        }
      };
      window.__fqMockCoin = state;
      window.supabase = {
        createClient() {
          return {
            auth: {
              onAuthStateChange() { return { data: { subscription: { unsubscribe() {} } } }; },
              getSession() { return Promise.resolve({ data: { session }, error: null }); }
            },
            rpc(name, args) {
              state.calls.push({ name, args: args || null });
              if (name === "get_my_fq_coin_balance") {
                return Promise.resolve({ data: state.balance, error: null });
              }
              if (name === "get_fq_coin_leaderboard") {
                return Promise.resolve({ data: [
                  { position: 1, player_name: "Demo Leader", total_coins: 99, is_you: false },
                  { position: 2, player_name: "Browser Test Player", total_coins: state.balance, is_you: true }
                ], error: null });
              }
              if (name === "collect_fq_coins") {
                const count = Number(args?.p_requested_count) || 0;
                state.balance += count;
                return Promise.resolve({ data: [{
                  total_coins: state.balance,
                  accepted: true,
                  awarded_count: count,
                  daily_limit_reached: false
                }], error: null });
              }
              return Promise.resolve({ data: null, error: { message: "Unexpected test RPC: " + name } });
            }
          };
        }
      };
    });
    await coinPage.goto(baseUrl + "/games/friend-coin/", { waitUntil: "domcontentloaded" });
    await coinPage.locator("#coinButton").waitFor({ state: "visible" });
    await coinPage.waitForFunction(() =>
      window.__fqMockCoin.calls.some(call => call.name === "get_my_fq_coin_balance") &&
      document.querySelectorAll("#leaderboardList .leaderboard-row").length === 2
    , null, { timeout: 10000 });
    if ((await coinPage.locator("#leaderboardList").innerText()).includes("coin-browser-test@example.invalid")) {
      throw new Error("The leaderboard must not reveal an account email address.");
    }
    await coinPage.locator("#coinButton").click();
    const batchButton = coinPage.locator(".coin-batch-button");
    await batchButton.waitFor({ state: "visible" });
    await batchButton.click();
    await coinPage.waitForFunction(() => window.__fqMockCoin.balance === 6, null, { timeout: 10000 });
    const coinCalls = await coinPage.evaluate(() => window.__fqMockCoin.calls.map(call => call.name));
    if (!coinCalls.includes("collect_fq_coins")) {
      throw new Error("The signed-in flow should confirm pending coins with the batch RPC.");
    }
    if (!(await coinPage.locator("#leaderboardList").innerText()).includes("Browser Test Player")) {
      throw new Error("The leaderboard should display the mock public display name.");
    }
    console.log("PASS: signed-in FQ Coin UI loads an account balance, queues a tap, confirms one batch RPC, and displays only public leaderboard names (mock client; no Supabase data changed).");
    await coinPage.close();
  } catch (error) {
    record("FQ Coin signed-in batch mode with isolated mock", error);
  }

  try {
    async function runCoinApiState(scenario) {
      const coinStatePage = await browser.newPage({ viewport: { width: 390, height: 844 } });
      await coinStatePage.route("**/*", (route) => {
        const url = new URL(route.request().url());
        if (url.hostname === "127.0.0.1" || url.hostname === "localhost") return route.continue();
        return route.abort();
      });
      await coinStatePage.addInitScript((mode) => {
        const state = { calls: [] };
        const session = {
          user: {
            id: "00000000-0000-4000-8000-000000000654",
            email: "coin-status-test@example.invalid",
            user_metadata: { display_name: "Status Test Player" }
          }
        };
        window.__fqCoinStatus = state;
        window.supabase = {
          createClient() {
            return {
              auth: {
                onAuthStateChange() { return { data: { subscription: { unsubscribe() {} } } }; },
                getSession() { return Promise.resolve({ data: { session }, error: null }); }
              },
              rpc(name) {
                state.calls.push(name);
                if (name === "get_my_fq_coin_balance") {
                  return mode === "error"
                    ? Promise.resolve({ data: null, error: { message: "mock balance unavailable" } })
                    : Promise.resolve({ data: 0, error: null });
                }
                if (name === "get_fq_coin_leaderboard") {
                  return mode === "error"
                    ? Promise.resolve({ data: null, error: { message: "mock leaderboard unavailable" } })
                    : Promise.resolve({ data: [], error: null });
                }
                return Promise.resolve({ data: null, error: { message: "unexpected mock RPC" } });
              }
            };
          }
        };
      }, scenario);
      await coinStatePage.goto(baseUrl + "/en/games/friend-coin/", { waitUntil: "domcontentloaded" });
      await coinStatePage.locator("#coinButton").waitFor({ state: "visible" });
      if (scenario === "error") {
        await coinStatePage.waitForFunction(() =>
          document.querySelector("#leaderboardStatus")?.classList.contains("error") &&
          document.querySelector("#storageNote")?.textContent.includes("Check your connection"), null, { timeout: 10000 });
        const observed = await coinStatePage.evaluate(() => ({
          balance: document.querySelector("#balance")?.textContent,
          status: document.querySelector("#leaderboardStatus")?.textContent,
          rows: document.querySelectorAll("#leaderboardList .leaderboard-row").length
        }));
        if (observed.balance !== "—" ||
            !observed.status.includes("Could not load scores") ||
            observed.rows !== 0) {
          throw new Error("RPC failures must not present an unverified balance or stale leaderboard rows: " + JSON.stringify(observed));
        }
      } else {
        await coinStatePage.waitForFunction(() =>
          document.querySelector("#leaderboardStatus")?.classList.contains("empty"), null, { timeout: 10000 });
        const observed = await coinStatePage.evaluate(() => ({
          balance: document.querySelector("#balance")?.textContent,
          status: document.querySelector("#leaderboardStatus")?.textContent,
          rows: document.querySelectorAll("#leaderboardList .leaderboard-row").length
        }));
        if (!observed.status.includes("No scores yet") || observed.rows !== 0) {
          throw new Error("An empty leaderboard should show a clear empty state and no placeholder players: " + JSON.stringify(observed));
        }
      }
      await coinStatePage.close();
    }
    await runCoinApiState("error");
    console.log("PASS: failed balance and leaderboard RPCs show an unknown balance and explicit error, with no fabricated rows.");
    await runCoinApiState("empty");
    console.log("PASS: successful empty leaderboard shows the empty state without placeholder players.");
  } catch (error) {
    record("FQ Coin error and empty-state handling", error);
  }

  try {
    await page.goto(baseUrl + "/custom-quiz/", { waitUntil: "domcontentloaded" });
    await page.locator("#fqName").waitFor({ state: "visible" });
    await page.locator("#fqNext").click();
    if (!(await page.locator("#fqMessage").getAttribute("class")).includes("error")) {
      throw new Error("The custom quiz builder must reject an empty title/details step.");
    }
    await page.locator("#fqName").fill("Browser test draft");
    await page.locator("#fqTopic").fill("Friendship");
    await page.locator("#fqCreator").fill("Local test");
    await page.locator("#fqNext").click();
    await page.locator("#fqPane1").waitFor({ state: "visible" });
    const questions = page.locator(".fq-q");
    if (await questions.count() !== 10) throw new Error("The builder must render exactly ten questions.");
    for (let index = 0; index < 10; index += 1) {
      const question = questions.nth(index);
      await question.locator('input[data-q]').fill("Question " + (index + 1));
      for (let option = 0; option < 4; option += 1) {
        await question.locator('input[data-o="' + option + '"]').fill("Option " + (option + 1));
      }
      await question.locator('input[type="radio"]').first().check();
    }
    await page.locator("#fqNext").click();
    await page.locator("#fqPane2").waitFor({ state: "visible" });
    if (await page.locator("#fqPreview .fq-preview").count() !== 10) {
      throw new Error("The preview must display all ten completed questions.");
    }
    await page.locator("#fqNext").click();
    await page.locator("#fqPane3").waitFor({ state: "visible" });
    const summaryText = await page.locator("#fqSummary").innerText();
    if (!/(100|۱۰۰)/.test(summaryText)) {
      throw new Error("The summary should disclose the proposed base price.");
    }
    await page.locator("#fqSave").click();
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.locator("#fqLoad").click();
    await page.locator("#fqName").waitFor();
    const restored = await page.locator("#fqName").inputValue();
    if (restored !== "Browser test draft") throw new Error("The local draft did not restore after reload.");
    page.once("dialog", dialog => dialog.accept());
    await page.locator("#fqClear").click();
    const draftAfterClear = await page.evaluate(() => localStorage.getItem("fqCustomQuizDraftV1"));
    if (draftAfterClear !== null) throw new Error("The clear action must remove only the builder's local draft.");
    console.log("PASS: custom quiz validates details, completes 10 questions, previews, summarizes, saves, restores and clears a local draft.");
  } catch (error) {
    record("custom quiz local draft", error);
  }

  try {
    const lazyPage = await browser.newPage({ viewport: { width: 1280, height: 480 } });
    const lazySdkRequests = [];
    const lazySupabaseRequests = [];
    await lazyPage.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (url.hostname === "127.0.0.1" || url.hostname === "localhost") return route.continue();
      if (url.hostname.endsWith(".supabase.co")) {
        lazySupabaseRequests.push({ url: url.href, method: route.request().method() });
        if (route.request().method() === "GET" && url.pathname === "/rest/v1/friendquiz_reviews") {
          return route.fulfill({ status: 200, contentType: "application/json", body: "[]" });
        }
        return route.abort();
      }
      if (url.hostname === "cdn.jsdelivr.net" && url.pathname.startsWith("/npm/@supabase/supabase-js@2")) {
        lazySdkRequests.push(url.href);
        return route.fulfill({
          status: 200,
          contentType: "application/javascript",
          body: "window.__fqAuthLifecycle = { created: 0, disposed: 0, listeners: 0, activeListeners: 0, sessionReads: 0 }; window.__fqLifecycleSession = { access_token: 'mock-lifecycle-access-token', token_type: 'bearer', user: { id: '00000000-0000-4000-8000-000000000789', email: 'lifecycle-test@example.invalid', user_metadata: { display_name: 'Lifecycle Test Player' } } }; window.supabase = { createClient: function () { window.__fqAuthLifecycle.created += 1; return { auth: { onAuthStateChange: function (callback) { window.__fqAuthLifecycle.listeners += 1; window.__fqAuthLifecycle.activeListeners += 1; window.__fqAuthListener = callback; return { data: { subscription: { unsubscribe: function () { window.__fqAuthLifecycle.activeListeners = Math.max(0, window.__fqAuthLifecycle.activeListeners - 1); } } } }; }, getSession: function () { window.__fqAuthLifecycle.sessionReads += 1; return new Promise(function (resolve) { setTimeout(function () { resolve({ data: { session: window.__fqLifecycleSession }, error: null }); }, 80); }); }, dispose: async function () { window.__fqAuthLifecycle.disposed += 1; window.__fqAuthLifecycle.activeListeners = 0; await new Promise(function (resolve) { setTimeout(resolve, 100); }); } } }; } };"
        });
      }
      return route.abort();
    });
    const lazyPageErrors = [];
    const lazyConsoleErrors = [];
    lazyPage.on("pageerror", error => {
      lazyPageErrors.push(error.message);
      failures.push({ name: "lazy profile browser page error", error: error.message });
    });
    lazyPage.on("console", message => {
      if (message.type() === "error") lazyConsoleErrors.push(message.text());
    });
    await lazyPage.goto(baseUrl + "/en/", { waitUntil: "domcontentloaded" });
    const languageGate = lazyPage.locator("#langGate.show");
    if (await languageGate.count()) await lazyPage.locator('#langList .lang-btn[lang="en"]').click();

    if (await lazyPage.locator('script[data-fq-profile-script]').count() !== 0 ||
        await lazyPage.locator('link[data-fq-profile-style]').count() !== 0 ||
        lazySdkRequests.length !== 0 || lazySupabaseRequests.length !== 0) {
      throw new Error("A fresh homepage must not fetch profile assets, Supabase SDK, or reviews before those sections are needed. " + JSON.stringify({
        profileScripts: await lazyPage.locator('script[data-fq-profile-script]').count(),
        profileStyles: await lazyPage.locator('link[data-fq-profile-style]').count(),
        sdkRequests: lazySdkRequests,
        supabaseRequests: lazySupabaseRequests
      }));
    }

    const reviewResponsePromise = lazyPage.waitForResponse(response =>
      response.url().includes("/rest/v1/friendquiz_reviews") &&
      response.request().method() === "GET", { timeout: 10000 });
    await lazyPage.evaluate(() => {
      const section = document.querySelector("#user-reviews");
      const targetTop = window.scrollY + section.getBoundingClientRect().top - window.innerHeight + 100;
      window.scrollTo(0, Math.max(0, targetTop));
    });
    const reviewResponse = await reviewResponsePromise;
    if (!reviewResponse.ok() || lazySupabaseRequests.length !== 1 ||
        lazySupabaseRequests[0].method !== "GET") {
      throw new Error("Scrolling to the reviews section should trigger only one read-only approved-review request.");
    }
    await lazyPage.locator("#reviewList .review-empty").waitFor({ state: "visible" });
    const profileScriptResponsePromise = lazyPage.waitForResponse(response =>
      response.url().includes("/assets/js/profile.js"), { timeout: 15000 });
    await lazyPage.locator("#profileBtn").scrollIntoViewIfNeeded();
    await lazyPage.locator("#profileBtn").click();
    await lazyPage.locator('script[data-fq-profile-script]').first().waitFor({ state: "attached", timeout: 15000 });
    let profileScriptResponse = null;
    try {
      profileScriptResponse = await profileScriptResponsePromise;
      if (!profileScriptResponse.ok()) throw new Error("profile.js HTTP " + profileScriptResponse.status());
      await lazyPage.waitForFunction(() => !!window.FriendQuizAuth, null, { timeout: 15000 });
    } catch (error) {
      const diagnostics = await lazyPage.evaluate(() => ({
        profileScript: (() => {
          const node = document.querySelector('script[data-fq-profile-script]');
          return node ? { src: node.src, async: node.async, readyState: node.readyState || null } : null;
        })(),
        profileStyle: !!document.querySelector('link[data-fq-profile-style]'),
        hasSupabase: !!(window.supabase && typeof window.supabase.createClient === "function"),
        hasReviewConfig: !!window.FRIENDQUIZ_REVIEW_CONFIG,
        hasFriendQuizAuth: !!window.FriendQuizAuth,
        modalExists: !!document.getElementById("fqProfileModal")
      }));
      throw new Error("Profile module did not initialize: " + JSON.stringify({
        message: String(error),
        scriptStatus: profileScriptResponse ? profileScriptResponse.status() : "no response",
        diagnostics,
        pageErrors: lazyPageErrors,
        consoleErrors: lazyConsoleErrors
      }));
    }
    const profileScriptSources = await lazyPage.locator('script[data-fq-profile-script]').evaluateAll(nodes =>
      nodes.map(node => node.src)
    );
    if (profileScriptSources.length !== 2 ||
        !profileScriptSources.some(source => source.includes("/assets/js/profile.js")) ||
        !profileScriptSources.some(source => source.includes("@supabase/supabase-js@2")) ||
        await lazyPage.locator('link[data-fq-profile-style]').count() !== 1 ||
        lazySdkRequests.length !== 1) {
      throw new Error("Opening the profile should load one profile CSS file, the Supabase SDK and profile.js exactly once. " +
        JSON.stringify({ profileScriptSources, sdkRequests: lazySdkRequests }));
    }
    await lazyPage.evaluate(() => window.FriendQuizAuth.open());
    await lazyPage.locator("#fqProfileModal:not([hidden])").waitFor({ state: "visible", timeout: 10000 });
    await lazyPage.locator("#fqProfileModal .fq-profile-close").click();
    await lazyPage.locator("#fqProfileModal[hidden]").waitFor({ state: "attached" });
    const initialLifecycleState = await lazyPage.evaluate(async () => {
      let session = null;
      let sessionError = null;
      try { session = await window.FriendQuizAuth.getSession(); }
      catch (error) { sessionError = String(error); }
      const config = window.FRIENDQUIZ_REVIEW_CONFIG || {};
      return {
        session: session ? { userId: session.user?.id, accessToken: session.access_token } : null,
        sessionError,
        configUrlValid: /^https:\/\//.test(config.supabaseUrl || ""),
        configKeyLength: (config.supabaseAnonKey || "").length,
        hasCreateClient: typeof window.supabase?.createClient === "function",
        lifecycle: window.__fqAuthLifecycle || null,
        mockSessionPresent: !!window.__fqLifecycleSession
      };
    });
    const initialLifecycleSession = initialLifecycleState.session || {};
    if (initialLifecycleSession.userId !== "00000000-0000-4000-8000-000000000789" ||
        initialLifecycleSession.accessToken !== "mock-lifecycle-access-token") {
      throw new Error("Initial Auth client should expose the persisted mock session: " + JSON.stringify(initialLifecycleState));
    }
    const setVisibility = async (visibilityState) => lazyPage.evaluate((state) => {
      Object.defineProperty(document, "visibilityState", { configurable: true, value: state });
      document.dispatchEvent(new Event("visibilitychange"));
    }, visibilityState);

    // Exercise two rapid hide/show cycles while dispose() and getSession() are still pending.
    await setVisibility("hidden");
    await lazyPage.waitForFunction(() => window.__fqAuthLifecycle?.disposed === 1, null, { timeout: 5000 });
    await setVisibility("visible");
    await lazyPage.waitForFunction(() =>
      window.__fqAuthLifecycle?.created === 2 &&
      window.__fqAuthLifecycle?.sessionReads >= 2, null, { timeout: 10000 });
    await setVisibility("hidden");
    await lazyPage.waitForFunction(() => window.__fqAuthLifecycle?.disposed === 2, null, { timeout: 5000 });
    await setVisibility("visible");
    await lazyPage.waitForFunction(() =>
      window.__fqAuthLifecycle?.created === 3 &&
      window.__fqAuthLifecycle?.listeners === 3 &&
      window.__fqAuthLifecycle?.sessionReads >= 3 &&
      window.__fqAuthLifecycle?.activeListeners === 1, null, { timeout: 15000 });

    // A persisted BFCache pagehide/pageshow must use the same serialized lifecycle.
    await lazyPage.evaluate(() => {
      window.dispatchEvent(new PageTransitionEvent("pagehide", { persisted: true }));
    });
    await lazyPage.waitForFunction(() => window.__fqAuthLifecycle?.disposed === 3, null, { timeout: 5000 });
    await lazyPage.evaluate(() => {
      window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
    });
    await lazyPage.waitForFunction(() =>
      window.__fqAuthLifecycle?.created === 4 &&
      window.__fqAuthLifecycle?.listeners === 4 &&
      window.__fqAuthLifecycle?.sessionReads >= 4 &&
      window.__fqAuthLifecycle?.activeListeners === 1, null, { timeout: 15000 });

    const resumedLifecycleSession = await lazyPage.evaluate(async () => {
      const session = await window.FriendQuizAuth.getSession();
      return { userId: session?.user?.id, accessToken: session?.access_token };
    });
    const lifecycle = await lazyPage.evaluate(() => window.__fqAuthLifecycle);
    if (lifecycle.disposed !== 3 || lifecycle.created !== 4 || lifecycle.listeners !== 4 ||
        lifecycle.activeListeners !== 1 ||
        resumedLifecycleSession.userId !== initialLifecycleSession.userId ||
        resumedLifecycleSession.accessToken !== initialLifecycleSession.accessToken) {
      throw new Error("Rapid Auth hide/show and BFCache transitions must restore the same session with one listener: " +
        JSON.stringify({ lifecycle, initialLifecycleSession, resumedLifecycleSession }));
    }
    await lazyPage.close();
    console.log("PASS: lazy Supabase/profile assets; rapid hide/show and BFCache disposal restore the same Auth session with exactly one active listener.");
  } catch (error) {
    record("Lazy profile and Supabase loading", error);
  }

  try {
    async function openReviewTestPage(alreadyReviewed) {
      const reviewPage = await browser.newPage({ viewport: { width: 1280, height: 900 } });
      const submittedReviews = [];
      const reviewRequests = [];
      await reviewPage.route("**/*", (route) => {
        const url = new URL(route.request().url());
        if (url.hostname === "127.0.0.1" || url.hostname === "localhost") return route.continue();
        if (url.hostname.endsWith(".supabase.co")) {
          const method = route.request().method();
          reviewRequests.push({ method, path: url.pathname });
          if (method === "GET" && url.pathname === "/rest/v1/friendquiz_reviews") {
            return route.fulfill({ status: 200, contentType: "application/json", body: "[]" });
          }
          if (method === "POST" && url.pathname === "/rest/v1/rpc/has_friendquiz_review") {
            return route.fulfill({ status: 200, contentType: "application/json", body: alreadyReviewed ? "true" : "false" });
          }
          if (method === "POST" && url.pathname === "/rest/v1/friendquiz_reviews") {
            submittedReviews.push(route.request().postDataJSON());
            return route.fulfill({ status: 201, contentType: "application/json", body: "[]" });
          }
          return route.abort();
        }
        if (url.hostname === "cdn.jsdelivr.net" && url.pathname.startsWith("/npm/@supabase/supabase-js@2")) {
          return route.fulfill({
            status: 200,
            contentType: "application/javascript",
            body: "window.supabase = { createClient: function () { var session = { access_token: 'mock-access-token', user: { id: '00000000-0000-4000-8000-000000000456', email: 'review-test@example.invalid', user_metadata: { display_name: 'Review Test' } } }; return { auth: { onAuthStateChange: function (callback) { window.__fqReviewAuthListener = callback; return { data: { subscription: { unsubscribe: function () {} } } }; }, getSession: function () { return Promise.resolve({ data: { session: session }, error: null }); } } }; } };"
          });
        }
        return route.abort();
      });
      await reviewPage.goto(baseUrl + "/en/", { waitUntil: "domcontentloaded" });
      const gate = reviewPage.locator("#langGate.show");
      if (await gate.count()) await reviewPage.locator('#langList .lang-btn[lang="en"]').click();
      await reviewPage.evaluate(() => {
        const section = document.querySelector("#user-reviews");
        const top = window.scrollY + section.getBoundingClientRect().top - window.innerHeight + 80;
        window.scrollTo(0, Math.max(0, top));
      });
      await reviewPage.locator("#reviewLoginBtn:not([hidden])").waitFor({ state: "visible", timeout: 10000 });
      return { reviewPage, submittedReviews, reviewRequests };
    }

    const freshReview = await openReviewTestPage(false);
    const reviewPage = freshReview.reviewPage;
    await reviewPage.locator("#reviewLoginBtn").click();
    await reviewPage.waitForFunction(() => !!window.FriendQuizAuth, null, { timeout: 15000 });
    await reviewPage.locator("#fqProfileModal .fq-profile-close").click();
    await reviewPage.locator("#fqProfileModal[hidden]").waitFor({ state: "attached" });
    await reviewPage.waitForFunction(() =>
      document.querySelector("#reviewSubmit")?.disabled === false &&
      window.__fqReviewAuthListener !== undefined, null, { timeout: 10000 });
    await reviewPage.locator("#reviewName").fill("Browser Test");
    await reviewPage.locator("#reviewComment").fill("A useful and friendly experience for our group of friends.");
    await reviewPage.locator('#reviewRating [data-rating="4"]').click();
    await reviewPage.locator("#reviewSubmit").click();
    await reviewPage.waitForFunction(() =>
      document.querySelector("#reviewSubmit")?.disabled === true &&
      document.querySelector("#reviewStatus")?.classList.contains("success"), null, { timeout: 10000 });
    if (freshReview.submittedReviews.length !== 1) {
      throw new Error("A signed-in test user should submit exactly one pending review.");
    }
    const submitted = freshReview.submittedReviews[0];
    if (submitted.user_id !== "00000000-0000-4000-8000-000000000456" ||
        submitted.name !== "Browser Test" ||
        submitted.rating !== 4 ||
        submitted.status !== undefined && submitted.status !== "pending") {
      throw new Error("Review payload did not contain the expected account-bound fields: " + JSON.stringify(submitted));
    }
    await reviewPage.locator("#reviewForm").evaluate(form => form.requestSubmit());
    await reviewPage.waitForFunction(() =>
      document.querySelector("#reviewStatus")?.classList.contains("success"), null, { timeout: 5000 });
    if (freshReview.submittedReviews.length !== 1) {
      throw new Error("A second submit attempt must not send another review.");
    }
    console.log("PASS: mock signed-in account submits one pending review; subsequent submit is locally blocked.");

    const priorReview = await openReviewTestPage(true);
    await priorReview.reviewPage.locator("#reviewLoginBtn").click();
    await priorReview.reviewPage.waitForFunction(() => !!window.FriendQuizAuth, null, { timeout: 15000 });
    await priorReview.reviewPage.locator("#fqProfileModal .fq-profile-close").click();
    await priorReview.reviewPage.locator("#fqProfileModal[hidden]").waitFor({ state: "attached" });
    await priorReview.reviewPage.waitForFunction(() =>
      document.querySelector("#reviewSubmit")?.disabled === true &&
      document.querySelector("#reviewLoginBtn")?.hidden === true, null, { timeout: 15000 });
    if (priorReview.submittedReviews.length !== 0 ||
        !priorReview.reviewRequests.some(request => request.path === "/rest/v1/rpc/has_friendquiz_review")) {
      throw new Error("An account with an existing review must be locked before any new insert.");
    }
    console.log("PASS: a mock account with an existing review is locked and cannot submit again.");
    await reviewPage.close();
    await priorReview.reviewPage.close();
  } catch (error) {
    record("Review submission and duplicate prevention with isolated mock", error);
  }

  try {
    const contrastForCurrentPage = async () => page.evaluate(() => {
      function rgb(value) {
        const match = value.match(/[0-9.]+/g);
        return match ? match.slice(0, 3).map(Number) : null;
      }
      function luminance(value) {
        const channels = rgb(value);
        if (!channels) return null;
        const linear = channels.map(channel => {
          const c = channel / 255;
          return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
      }
      function parseColor(value) {
        const numbers = value.match(/[0-9.]+/g);
        if (!numbers || numbers.length < 3) return null;
        return [Number(numbers[0]), Number(numbers[1]), Number(numbers[2]), numbers.length > 3 ? Number(numbers[3]) : 1];
      }
      function background(node) {
        const chain = [];
        for (let current = node; current && current !== document.documentElement; current = current.parentElement) chain.unshift(current);
        let result = [255, 255, 255, 1];
        for (const current of chain) {
          const layer = parseColor(getComputedStyle(current).backgroundColor);
          if (!layer) continue;
          const alpha = Math.max(0, Math.min(1, layer[3]));
          result = [
            layer[0] * alpha + result[0] * (1 - alpha),
            layer[1] * alpha + result[1] * (1 - alpha),
            layer[2] * alpha + result[2] * (1 - alpha),
            alpha + result[3] * (1 - alpha)
          ];
        }
        return "rgb(" + result.slice(0, 3).map(Math.round).join(", ") + ")";
      }
      return [
        "#activityEyebrow", "#activityHeading", "#activityIntro", "#activityTodayLabel",
        "#dailyActivityText", "#dailyActivityDate", "#dailyActivityStatus",
        "#activityDoneBtn", "#activityShareBtn", ".credentials-cta"
      ].map(selector => {
        const node = document.querySelector(selector);
        if (!node) return { selector, ratio: null, missing: true };
        const fg = getComputedStyle(node).color;
        const bg = background(node);
        const a = luminance(fg), b = luminance(bg);
        const ratio = a === null || b === null ? null : (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        return { selector, ratio, fg, bg };
      });
    });
    for (const [route, language] of [["/", "fa"], ["/en/", "en"], ["/de/", "de"], ["/es/", "es"]]) {
      await page.goto(baseUrl + route, { waitUntil: "domcontentloaded" });
      const languageGate = page.locator("#langGate.show");
      if (await languageGate.count()) {
        await page.locator('#langList .lang-btn[lang="' + language + '"]').click();
      }
      await page.waitForFunction((expected) =>
        document.documentElement.lang === expected &&
        !document.getElementById("langGate")?.classList.contains("show") &&
        !document.querySelector(".app")?.classList.contains("blurred") &&
        !!document.querySelector("#dailyActivityText")?.textContent?.trim(),
        language, { timeout: 10000 });
      await page.addScriptTag({ content: axe.source });
      await page.waitForFunction(() =>
        Array.from(document.styleSheets).some(sheet =>
          sheet.href && sheet.href.includes("/assets/css/daily-activities.css")
        ), null, { timeout: 10000 });
      for (const theme of ["light", "dark"]) {
        const isDark = await page.locator("html").getAttribute("data-theme") === "dark";
        if ((theme === "dark") !== isDark) await page.locator("#themeBtn").click();
        await page.waitForFunction(target => (document.documentElement.dataset.theme === "dark") === (target === "dark"), theme);
        await page.waitForTimeout(300);
        const contrast = await contrastForCurrentPage();
        const failed = contrast.filter(item => item.missing || item.ratio === null || item.ratio < 4.5);
        if (failed.length) throw new Error(language + " " + theme + " WCAG AA contrast failures: " + JSON.stringify(failed));
        const audit = await page.evaluate(async () => window.axe.run(document, {
          runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] }
        }));
        const severe = audit.violations.filter(item => item.impact === "critical" || item.impact === "serious");
        if (severe.length) {
          throw new Error(language + " " + theme + " axe WCAG violations: " +
            JSON.stringify(severe.map(item => ({ id: item.id, impact: item.impact, nodes: item.nodes.slice(0, 3).map(node => ({ target: node.target, summary: node.failureSummary })) }))));
        }
      }
    }
    console.log("PASS: homepage contrast checks and axe-core WCAG scans report no critical/serious violations across fa/en/de/es in light and dark themes.");
  } catch (error) {
    record("Homepage accessible color contrast", error);
  }

  try {
    await page.goto(baseUrl + "/games/snakes-and-ladders/", { waitUntil: "domcontentloaded" });
    await page.locator("#count").selectOption("2");
    await page.locator("#start").click();
    const turns = [
      { roll: 4, next: "بازیکن ۲" }, { roll: 1, next: "بازیکن ۱" },
      { roll: 6, next: "بازیکن ۲" }, { roll: 1, next: "بازیکن ۱" },
      { roll: 6, next: "بازیکن ۲" }, { roll: 1, next: "بازیکن ۱" }
    ];
    for (const turn of turns) {
      await page.evaluate(value => { Math.random = () => value; }, (turn.roll - 1) / 6);
      await page.locator("#roll").click();
      await page.waitForFunction(name => document.querySelector("#turnName")?.textContent?.includes(name), turn.next, { timeout: 15000 });
    }
    const firstPlayer = await page.locator("#players .player").first().innerText();
    if (!firstPlayer.includes("خانه ۷") || !(await page.locator("#log").innerText()).includes("مار")) {
      throw new Error("A deterministic landing on square 17 must send player one down the snake to square 7.");
    }
    console.log("PASS: deterministic Snakes & Ladders movement checks a real snake transition from 17 to 7.");
  } catch (error) {
    record("Snakes & Ladders snake transition", error);
  }

  try {
    await page.goto(baseUrl + "/games/snakes-and-ladders/", { waitUntil: "domcontentloaded" });
    await page.locator("#count").selectOption("2");
    await page.locator("#start").click();
    const playerOneRolls = [2, 6, 4, 6, 6, 2, 6];
    for (let index = 0; index < playerOneRolls.length; index += 1) {
      const roll = playerOneRolls[index];
      await page.evaluate(value => { Math.random = () => value; }, (roll - 1) / 6);
      await page.locator("#roll").click();
      if (index === playerOneRolls.length - 1) {
        await page.locator("#winner:not(.hidden)").waitFor({ state: "visible", timeout: 15000 });
      } else {
        await page.waitForFunction(() => document.querySelector("#turnName")?.textContent?.includes("بازیکن ۲"), null, { timeout: 15000 });
        await page.evaluate(() => { Math.random = () => 0; });
        await page.locator("#roll").click();
        await page.waitForFunction(() => document.querySelector("#turnName")?.textContent?.includes("بازیکن ۱"), null, { timeout: 15000 });
      }
    }
    if (!(await page.locator("#winnerName").innerText()).includes("بازیکن ۱")) {
      throw new Error("The player who reaches square 100 exactly should be announced as the winner.");
    }
    await page.locator("#again").click();
    if (await page.locator("#winner:not(.hidden)").count()) throw new Error("Restart must hide the previous winner.");
    if (!(await page.locator("#turnPos").innerText()).includes("خانه ۱")) {
      throw new Error("Restart must return all players to square 1.");
    }
    console.log("PASS: deterministic Snakes & Ladders path checks ladder climbs, exact arrival at square 100, winner, and restart.");
  } catch (error) {
    record("Snakes & Ladders ladder, exact-100 win and restart", error);
  }

  try {
    await page.goto(baseUrl + "/games/snakes-and-ladders/", { waitUntil: "domcontentloaded" });
    await page.evaluate(() => {
      const original = window.setTimeout;
      window.setTimeout = (callback, _delay, ...args) => original(callback, 0, ...args);
    });
    const jumps = new Map([
      [3, 22], [8, 30], [20, 41], [28, 55], [36, 57], [51, 72], [71, 92], [80, 99],
      [17, 7], [26, 10], [43, 18], [54, 34], [64, 60], [87, 24], [95, 75], [98, 79]
    ]);
    function routeToLanding(target) {
      const queue = [1];
      const previous = new Map([[1, null]]);
      while (queue.length) {
        const position = queue.shift();
        for (let roll = 1; roll <= 6; roll += 1) {
          const landing = position + roll;
          if (landing > 100) continue;
          const destination = jumps.get(landing) || landing;
          if (landing === target) {
            const rolls = [roll];
            let cursor = position;
            while (previous.get(cursor)) {
              const step = previous.get(cursor);
              rolls.unshift(step.roll);
              cursor = step.from;
            }
            return rolls;
          }
          if (!previous.has(destination)) {
            previous.set(destination, { from: position, roll });
            queue.push(destination);
          }
        }
      }
      throw new Error("No deterministic route reaches square " + target + ".");
    }
    const targets = [...jumps.keys()];
    await page.locator("#count").selectOption("2");
    await page.locator("#start").click();
    for (let targetIndex = 0; targetIndex < targets.length; targetIndex += 1) {
      if (targetIndex > 0) {
        await page.locator("#new").click();
        await page.locator("#start").click();
      }
      const target = targets[targetIndex];
      const rolls = routeToLanding(target);
      for (let index = 0; index < rolls.length; index += 1) {
        await page.evaluate(value => { Math.random = () => value; }, (rolls[index] - 1) / 6);
        await page.locator("#roll").click();
        await page.waitForFunction(() =>
          document.querySelector("#turnName")?.textContent?.includes("بازیکن ۲"), null, { timeout: 5000 });
        if (index < rolls.length - 1) {
          await page.evaluate(() => { Math.random = () => 0; });
          await page.locator("#roll").click();
          await page.waitForFunction(() =>
            document.querySelector("#turnName")?.textContent?.includes("بازیکن ۱"), null, { timeout: 5000 });
        }
      }
      const expected = jumps.get(target);
      const expectedLabel = await page.evaluate(square =>
        new Intl.NumberFormat("fa-IR").format(square), expected);
      const playerOne = await page.locator("#players .player").first().innerText();
      if (!playerOne.includes("خانه " + expectedLabel)) {
        throw new Error("Landing on " + target + " should move player one to " + expected + "; observed: " + playerOne);
      }
    }
    console.log("PASS: deterministic browser paths exercise all 8 ladders and all 8 snakes and verify every resulting square.");
  } catch (error) {
    record("Snakes & Ladders all ladder and snake transitions", error);
  }

  try {
    const builderRoutes = [
      ["/custom-quiz/", "fa", "سازنده آزمون شخصی"],
      ["/en/custom-quiz/", "en", "Custom quiz builder"],
      ["/de/custom-quiz/", "de", "Editor für eigene Quizze"],
      ["/es/custom-quiz/", "es", "Creador de tests personalizados"]
    ];
    await page.setViewportSize({ width: 390, height: 844 });
    for (const [route, language, expectedTitle] of builderRoutes) {
      await page.goto(baseUrl + route, { waitUntil: "domcontentloaded" });
      const facts = await page.evaluate(() => ({
        language: document.documentElement.lang,
        robots: document.querySelector('meta[name="robots"]')?.content || "",
        canonical: document.querySelector('link[rel="canonical"]')?.href || "",
        pageWidth: document.documentElement.scrollWidth,
        viewportWidth: document.documentElement.clientWidth,
        builderTitle: document.querySelector("#fqCustomQuizBuilder .fq-builder h2")?.textContent?.trim() || "",
        questionCount: document.querySelectorAll("#fqCustomQuizBuilder .fq-q").length
      }));
      if (facts.language !== language || !/noindex/i.test(facts.robots) ||
          !facts.canonical.includes(route) || facts.pageWidth > facts.viewportWidth ||
          facts.builderTitle !== expectedTitle || facts.questionCount !== 10) {
        throw new Error(route + " has incomplete localization, draft-only indexing, ten-question builder, or mobile layout: " + JSON.stringify(facts));
      }
    }
    console.log("PASS: custom quiz builder is localized in fa/en/de/es, remains noindex, renders ten questions, and fits a 390px mobile viewport.");
  } catch (error) {
    record("Custom quiz four-language and mobile checks", error);
  }

  try {
    await page.setViewportSize({ width: 390, height: 844 });
    const spanishPages = [
      "/es/university/",
      "/es/university/articles/friendship-games/",
      "/es/university/articles/questions-to-know-friend/",
      "/es/university/articles/active-listening-friendship/",
      "/es/university/articles/healthy-friendship/"
    ];
    for (const route of spanishPages) {
      await page.goto(baseUrl + route, { waitUntil: "domcontentloaded" });
      const facts = await page.evaluate(() => ({
        language: document.documentElement.lang,
        title: document.title.trim(),
        description: document.querySelector('meta[name="description"]')?.content?.trim() || "",
        canonical: document.querySelector('link[rel="canonical"]')?.href || "",
        h1Count: document.querySelectorAll("h1").length,
        pageWidth: document.documentElement.scrollWidth,
        viewportWidth: document.documentElement.clientWidth,
        sources: document.querySelectorAll('a[href^="https://"]').length,
        faq: !!document.querySelector(".faq")
      }));
      if (facts.language !== "es" || !facts.title || !facts.description ||
          !facts.canonical.includes(route) || facts.h1Count !== 1 ||
          facts.pageWidth > facts.viewportWidth) {
        throw new Error(route + " has incomplete Spanish metadata, headings, or mobile overflow: " + JSON.stringify(facts));
      }
      if (route.includes("/articles/") && !facts.faq) {
        throw new Error(route + " should include useful Spanish-language FAQ content.");
      }
      if (route.includes("friendship-games") &&
          (!/Juegos para tus amigos según el tamaño del grupo/i.test(await page.locator("body").innerText()) ||
           !/Un plan sencillo de 30 minutos/i.test(await page.locator("body").innerText()))) {
        throw new Error("The Spanish games guide must include group-size guidance and a practical 30-minute plan.");
      }
    }
    console.log("PASS: Spanish Academy landing and four guides have localized metadata, one H1, FAQs, and no horizontal overflow at 390px.");
  } catch (error) {
    record("Spanish Academy SEO content and mobile layout", error);
  }

  try {
    const routes = await collectHtmlRoutes();
    const severeFindings = [];
    const allFindings = [];
    for (const route of routes) {
      await page.goto(baseUrl + route, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(100);
      await page.addScriptTag({ content: axe.source });
      const audit = await page.evaluate(async () => window.axe.run(document, {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] }
      }));
      for (const violation of audit.violations) {
        const finding = {
          route,
          id: violation.id,
          impact: violation.impact,
          nodeCount: violation.nodes.length,
          nodes: violation.nodes.slice(0, 4).map(node => ({
            target: node.target,
            summary: node.failureSummary
          }))
        };
        allFindings.push(finding);
        if (violation.impact === "critical" || violation.impact === "serious") severeFindings.push(finding);
      }
    }
    console.log("A11Y_SWEEP:", JSON.stringify({
      pagesScanned: routes.length,
      violationsByImpact: allFindings.reduce((totals, item) => {
        totals[item.impact || "unknown"] = (totals[item.impact || "unknown"] || 0) + 1;
        return totals;
      }, {}),
      moderateAndMinor: allFindings.filter(item => item.impact !== "critical" && item.impact !== "serious")
    }));
    if (severeFindings.length) {
      throw new Error("All-page axe sweep found serious/critical WCAG violations: " + JSON.stringify(severeFindings.slice(0, 30)));
    }
    console.log("PASS: axe-core scanned all " + routes.length + " public HTML routes; no serious or critical WCAG violations.");
  } catch (error) {
    record("All-page WCAG axe audit", error);
  }

  if (failures.length) {
    for (const failure of failures) console.error("FAIL:", failure.name, failure.error);
    process.exitCode = 1;
  }
} finally {
  await browser.close();
}
