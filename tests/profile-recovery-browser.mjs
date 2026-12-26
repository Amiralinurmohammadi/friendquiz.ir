import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { chromium } from "playwright";

const locales = [
  {
    code: "fa", path: "/", forgot: "رمز عبور را فراموش کرده‌ای؟",
    requestTitle: "بازیابی رمز عبور",
    sent: "اگر حسابی با این ایمیل وجود داشته باشد، لینک بازیابی ارسال می‌شود.",
    recoveryTitle: "پیوند بازیابی تأیید شد. رمز عبور جدیدت را وارد کن.",
    mismatch: "رمز عبور و تکرار آن یکسان نیستند.",
    updated: "رمز عبورت با موفقیت تغییر کرد."
  },
  {
    code: "en", path: "/en/", forgot: "Forgot your password?",
    requestTitle: "Reset your password",
    sent: "If an account exists for this address, a password reset email has been sent.",
    recoveryTitle: "Your recovery link is verified. Choose a new password.",
    mismatch: "The passwords do not match.",
    updated: "Your password has been updated."
  },
  {
    code: "de", path: "/de/", forgot: "Passwort vergessen?",
    requestTitle: "Passwort zurücksetzen",
    sent: "Falls ein Konto mit dieser Adresse existiert, wurde eine E-Mail zum Zurücksetzen gesendet.",
    recoveryTitle: "Dein Wiederherstellungslink wurde bestätigt. Wähle ein neues Passwort.",
    mismatch: "Die Passwörter stimmen nicht überein.",
    updated: "Dein Passwort wurde aktualisiert."
  },
  {
    code: "es", path: "/es/", forgot: "¿Olvidaste tu contraseña?",
    requestTitle: "Restablecer contraseña",
    sent: "Si existe una cuenta con esta dirección, se ha enviado un correo para restablecer la contraseña.",
    recoveryTitle: "El enlace de recuperación está verificado. Elige una contraseña nueva.",
    mismatch: "Las contraseñas no coinciden.",
    updated: "Tu contraseña se ha actualizado."
  }
];

const expectedProfileScriptVersion = process.env.FRIENDQUIZ_EXPECTED_PROFILE_SCRIPT_VERSION || "v=8";
const testEmail = "profile-recovery-test@example.invalid";
const testPassword = "FQ-Recovery-Test-2030!";

let localServer = null;
let baseUrl = process.env.FRIENDQUIZ_TEST_BASE_URL || "";

async function waitForLocalServer(url) {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error("Local FriendQuiz preview server did not start.");
}

if (!baseUrl) {
  localServer = spawn("python3", ["-m", "http.server", "8765", "--bind", "127.0.0.1"], {
    stdio: "ignore"
  });
  baseUrl = "http://127.0.0.1:8765";
  await waitForLocalServer(baseUrl);
}

const mockSupabase = `(() => {
  const listeners = [];
  let currentSession = null;
  const user = {
    id: "00000000-0000-4000-8000-000000000123",
    email: "profile-recovery-test@example.invalid",
    created_at: "2026-01-01T00:00:00.000Z",
    user_metadata: { display_name: "Browser Test" }
  };
  const session = { user, access_token: "mock-access-token", refresh_token: "mock-refresh-token" };
  const api = {
    auth: {
      onAuthStateChange(callback) {
        listeners.push(callback);
        return { data: { subscription: { unsubscribe() {} } } };
      },
      async getSession() {
        return { data: { session: currentSession }, error: null };
      },
      async resetPasswordForEmail(email) {
        window.__fqMockAuth.lastResetEmail = email;
        return { data: {}, error: null };
      },
      async updateUser(attributes) {
        window.__fqMockAuth.updatedPassword = attributes.password || null;
        currentSession = session;
        for (const listener of listeners) listener("USER_UPDATED", session);
        return { data: { user }, error: null };
      },
      async signOut() {
        currentSession = null;
        for (const listener of listeners) listener("SIGNED_OUT", null);
        return { error: null };
      }
    },
    storage: {
      from() {
        return { getPublicUrl(path) { return { data: { publicUrl: "https://mock.invalid/" + path } }; } };
      }
    }
  };

  window.supabase = { createClient() { return api; } };
  window.__fqMockAuth = {
    lastResetEmail: null,
    updatedPassword: null,
    emitPasswordRecovery() {
      currentSession = session;
      for (const listener of listeners) listener("PASSWORD_RECOVERY", session);
    }
  };
})();`;

const browser = await chromium.launch({ headless: true });
try {
  for (const locale of locales) {
    const page = await browser.newPage({ locale: locale.code });
    const pageErrors = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));

    // Replace the public Supabase JS CDN script with a deterministic Auth mock.
    await page.route("**/npm/@supabase/supabase-js@2*", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/javascript",
        body: "/* Supabase Auth is mocked by this isolated browser regression test. */"
      })
    );
    // Prevent any incidental REST call from reaching the production project.
    await page.route("https://*.supabase.co/**", (route) =>
      route.fulfill({ status: 200, contentType: "application/json", body: "[]" })
    );
    await page.addInitScript(mockSupabase);

    const pageUrl = new URL(locale.path, baseUrl).toString();
    const publishDeadline = Date.now() + 60000;
    let response = null;
    let latestProfileBundleFound = false;
    while (Date.now() < publishDeadline) {
      response = await page.goto(pageUrl, {
        waitUntil: "domcontentloaded",
        timeout: 60000
      });
      assert.ok(response && response.ok(), locale.code + ": homepage did not load.");

      // On the live Persian homepage, verify the exact title delivered by the
      // public domain and the title remaining after client-side scripts run.
      if (baseUrl.startsWith("https://friendquiz.ir") && locale.code === "fa") {
        const servedHtml = await response.text();
        const servedTitle = servedHtml.match(new RegExp("<title[^>]*>(.*?)</title>", "i"))?.[1]?.trim() || "";
        const browserTitle = await page.title();
        const headers = response.headers();
        const diagnostics = JSON.stringify({
          requestedUrl: pageUrl,
          finalUrl: response.url(),
          status: response.status(),
          htmlTitle: servedTitle,
          browserTitle,
          cacheControl: headers["cache-control"] || null,
          age: headers.age || null,
          cfCacheStatus: headers["cf-cache-status"] || null,
          etag: headers.etag || null
        });
        console.log("FriendQuiz live title probe: " + diagnostics);
        assert.equal(servedTitle, "78273134", "Live server HTML title is not the verification code: " + diagnostics);
        assert.equal(browserTitle, "78273134", "Live browser document.title is not the verification code: " + diagnostics);

        const cacheBypassUrl = new URL(pageUrl);
        cacheBypassUrl.searchParams.set("__fq_title_probe", "78273134");
        const bypassResponse = await page.goto(cacheBypassUrl.toString(), {
          waitUntil: "domcontentloaded",
          timeout: 60000
        });
        assert.ok(bypassResponse && bypassResponse.ok(), "Live cache-bypass homepage request failed.");
        const bypassHtml = await bypassResponse.text();
        const bypassTitle = bypassHtml.match(new RegExp("<title[^>]*>(.*?)</title>", "i"))?.[1]?.trim() || "";
        const bypassBrowserTitle = await page.title();
        console.log("FriendQuiz cache-bypass title probe: " + JSON.stringify({
          finalUrl: bypassResponse.url(),
          htmlTitle: bypassTitle,
          browserTitle: bypassBrowserTitle,
          age: bypassResponse.headers().age || null,
          cfCacheStatus: bypassResponse.headers()["cf-cache-status"] || null
        }));
        assert.equal(bypassTitle, "78273134", "Cache-bypass HTML title is not the verification code.");
        assert.equal(bypassBrowserTitle, "78273134", "Cache-bypass browser title is not the verification code.");

        // Diagnostic-only checks for common alternate host and entry-point forms.
        // Some domain verification crawlers normalize or follow these variants.
        for (const candidate of [
          "https://www.friendquiz.ir/",
          "http://friendquiz.ir/",
          "http://www.friendquiz.ir/",
          "https://friendquiz.ir/index.html"
        ]) {
          try {
            const variantResponse = await page.goto(candidate, {
              waitUntil: "domcontentloaded",
              timeout: 20000
            });
            const variantResult = {
              requestedUrl: candidate,
              finalUrl: variantResponse?.url() || null,
              status: variantResponse?.status() || null,
              htmlTitle: variantResponse
                ? (await variantResponse.text()).match(new RegExp("<title[^>]*>(.*?)</title>", "i"))?.[1]?.trim() || ""
                : "",
              browserTitle: await page.title(),
              cacheControl: variantResponse?.headers()["cache-control"] || null,
              age: variantResponse?.headers().age || null
            };
            console.log("FriendQuiz alternate-host title probe: " + JSON.stringify(variantResult));
          } catch (error) {
            console.log("FriendQuiz alternate-host title probe: " + JSON.stringify({
              requestedUrl: candidate,
              navigationError: String(error).slice(0, 300)
            }));
          }
        }

        // Return to the canonical production host before continuing locale tests.
        await page.goto(pageUrl, { waitUntil: "domcontentloaded", timeout: 60000 });
      }
      const bundleSrc = await page.locator('script[src*="/assets/js/profile.js"]').getAttribute("src");
      if (bundleSrc && bundleSrc.includes(expectedProfileScriptVersion)) {
        latestProfileBundleFound = true;
        break;
      }
      await page.waitForTimeout(3000);
    }
    assert.ok(latestProfileBundleFound,
      locale.code + ": live page did not serve the expected cache-busted profile script (" + expectedProfileScriptVersion + ").");

    await page.locator("#profileBtn").waitFor({ state: "visible", timeout: 20000 });
    await page.locator("#profileBtn").click();
    await page.locator("#fqProfileModal:not([hidden])").waitFor({ state: "visible", timeout: 10000 });
    await page.locator("#fqAuthForm:not([hidden])").waitFor({ state: "visible", timeout: 10000 });

    assert.equal(await page.locator("#fqForgotPassword").innerText(), locale.forgot, locale.code + ": forgot-password label.");
    await page.locator("#fqEmail").fill(testEmail);
    await page.locator("#fqForgotPassword").click();
    await page.locator("#fqResetRequestForm:not([hidden])").waitFor({ state: "visible", timeout: 10000 });

    assert.equal(await page.locator("#fqResetRequestForm h3").innerText(), locale.requestTitle, locale.code + ": request heading.");
    assert.equal(await page.locator("#fqRecoveryEmail").inputValue(), testEmail, locale.code + ": email should carry over.");
    await page.locator("#fqResetRequestSubmit").click();
    await page.waitForFunction(
      (expected) => document.querySelector("#fqAuthStatus")?.textContent === expected,
      locale.sent,
      { timeout: 10000 }
    );
    const recordedEmail = await page.evaluate(() => window.__fqMockAuth.lastResetEmail);
    assert.equal(recordedEmail, testEmail, locale.code + ": reset API received the expected email.");

    // Simulate the PASSWORD_RECOVERY event that Supabase emits after a valid recovery link.
    await page.evaluate(() => window.__fqMockAuth.emitPasswordRecovery());
    await page.locator("#fqRecoveryForm:not([hidden])").waitFor({ state: "visible", timeout: 10000 });
    assert.equal(await page.locator("#fqRecoveryForm h3").innerText(), locale.recoveryTitle, locale.code + ": recovery heading.");

    await page.locator("#fqNewPassword").fill(testPassword);
    await page.locator("#fqNewPasswordConfirm").fill(testPassword + "mismatch");
    await page.locator("#fqRecoverySubmit").click();
    await page.waitForFunction(
      (expected) => document.querySelector("#fqAuthStatus")?.textContent === expected,
      locale.mismatch,
      { timeout: 10000 }
    );
    assert.equal(await page.evaluate(() => window.__fqMockAuth.updatedPassword), null, locale.code + ": mismatched password must not be submitted.");

    await page.locator("#fqNewPassword").fill(testPassword);
    await page.locator("#fqNewPasswordConfirm").fill(testPassword);
    await page.locator("#fqRecoverySubmit").click();
    await page.locator("#fqAccountPanel:not([hidden])").waitFor({ state: "visible", timeout: 10000 });
    await page.waitForFunction(
      (expected) => document.querySelector("#fqAccountStatus")?.textContent === expected,
      locale.updated,
      { timeout: 10000 }
    );
    assert.equal(
      await page.evaluate(() => window.__fqMockAuth.updatedPassword),
      testPassword,
      locale.code + ": new password should be sent to Supabase Auth only after validation."
    );

    const relevantErrors = pageErrors.filter((message) => /fqprofile|password|supabase/i.test(message));
    assert.deepEqual(relevantErrors, [], locale.code + ": profile recovery browser errors.");
    console.log("PASS " + locale.code + ": request, PASSWORD_RECOVERY event, mismatch guard, and password update.");

    await page.close();
  }
  console.log("Profile password recovery browser regression passed in all four languages using a mocked Supabase client. No real account or email was used.");
} finally {
  await browser.close();
  if (localServer && !localServer.killed) localServer.kill("SIGTERM");
}
