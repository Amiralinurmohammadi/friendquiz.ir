import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { chromium } from "playwright";

const locales = [
  {
    signupCheck: "حساب ساخته شد. برای تکمیل ثبت‌نام، ایمیلت را بررسی و تأیید کن.", loginDone: "با موفقیت وارد شدی.",
    code: "fa", path: "/", forgot: "رمز عبور را فراموش کرده‌ای؟",
    requestTitle: "بازیابی رمز عبور",
    sent: "اگر حسابی با این ایمیل وجود داشته باشد، لینک بازیابی ارسال می‌شود.",
    recoveryTitle: "پیوند بازیابی تأیید شد. رمز عبور جدیدت را وارد کن.",
    mismatch: "رمز عبور و تکرار آن یکسان نیستند.",
    updated: "رمز عبورت با موفقیت تغییر کرد."
  },
  {
    signupCheck: "Account created. Check your email and confirm your address to finish signing up.", loginDone: "You are now signed in.",
    code: "en", path: "/en/", forgot: "Forgot your password?",
    requestTitle: "Reset your password",
    sent: "If an account exists for this address, a password reset email has been sent.",
    recoveryTitle: "Your recovery link is verified. Choose a new password.",
    mismatch: "The passwords do not match.",
    updated: "Your password has been updated."
  },
  {
    signupCheck: "Konto erstellt. Bitte bestätige deine E-Mail-Adresse.", loginDone: "Du bist angemeldet.",
    code: "de", path: "/de/", forgot: "Passwort vergessen?",
    requestTitle: "Passwort zurücksetzen",
    sent: "Falls ein Konto mit dieser Adresse existiert, wurde eine E-Mail zum Zurücksetzen gesendet.",
    recoveryTitle: "Dein Wiederherstellungslink wurde bestätigt. Wähle ein neues Passwort.",
    mismatch: "Die Passwörter stimmen nicht überein.",
    updated: "Dein Passwort wurde aktualisiert."
  },
  {
    signupCheck: "Cuenta creada. Revisa tu correo y confirma la dirección para terminar.", loginDone: "Has iniciado sesión.",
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
      async signUp(credentials) {
        window.__fqMockAuth.signUpCalls.push(credentials);
        return { data: { user, session: null }, error: null };
      },
      async signInWithPassword(credentials) {
        window.__fqMockAuth.signInCalls.push(credentials);
        currentSession = session;
        for (const listener of listeners) listener("SIGNED_IN", session);
        return { data: { user, session }, error: null };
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
    signUpCalls: [],
    signInCalls: [],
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
    const response = await page.goto(pageUrl, {
      waitUntil: "domcontentloaded",
      timeout: 60000
    });
    assert.ok(response && response.ok(), locale.code + ": homepage did not load.");

    const languageGate = page.locator("#langGate.show");
    if (await languageGate.count()) {
      await page.locator('#langList .lang-btn[lang="' + locale.code + '"]').click();
    }
    await page.locator("#profileBtn").waitFor({ state: "visible", timeout: 20000 });
    await page.locator("#profileBtn").click();
    await page.locator('script[data-fq-profile-script]').waitFor({ state: "attached", timeout: 20000 });
    const bundleSrc = await page.locator('script[data-fq-profile-script]').getAttribute("src");
    assert.ok(bundleSrc && bundleSrc.includes(expectedProfileScriptVersion),
      locale.code + ": profile script should be loaded on demand with expected cache-busted version (" + expectedProfileScriptVersion + ").");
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

    // Exercise signup validation and both Auth methods with this page's isolated mock.
    await page.locator("#fqLogout").click();
    await page.locator("#fqAuthForm:not([hidden])").waitFor({ state: "visible", timeout: 10000 });
    await page.locator("#fqSignupTab").click();
    await page.locator("#fqEmail").fill(testEmail);
    await page.locator("#fqDisplayName").fill("Browser Test Player");
    await page.locator("#fqPassword").fill(testPassword);
    await page.locator("#fqConfirmPassword").fill(testPassword + "mismatch");
    await page.locator("#fqAuthSubmit").click();
    await page.waitForFunction(
      (expected) => document.querySelector("#fqAuthStatus")?.textContent === expected,
      locale.mismatch,
      { timeout: 10000 }
    );
    assert.equal(await page.evaluate(() => window.__fqMockAuth.signUpCalls.length), 0,
      locale.code + ": invalid signup must not call Supabase Auth.");

    await page.locator("#fqConfirmPassword").fill(testPassword);
    await page.locator("#fqAuthSubmit").click();
    await page.waitForFunction(
      (expected) => document.querySelector("#fqAuthStatus")?.textContent === expected,
      locale.signupCheck,
      { timeout: 10000 }
    );
    const signupRequest = await page.evaluate(() => window.__fqMockAuth.signUpCalls[0]);
    assert.equal(signupRequest.email, testEmail, locale.code + ": signup should use the normalized email.");
    assert.equal(signupRequest.password, testPassword, locale.code + ": signup should pass the validated password.");
    assert.equal(signupRequest.options?.data?.display_name, "Browser Test Player",
      locale.code + ": signup should send the selected display name as account metadata.");

    await page.locator("#fqLoginTab").click();
    await page.locator("#fqEmail").fill(testEmail);
    await page.locator("#fqPassword").fill(testPassword);
    await page.locator("#fqAuthSubmit").click();
    await page.locator("#fqAccountPanel:not([hidden])").waitFor({ state: "visible", timeout: 10000 });
    await page.waitForFunction(
      (expected) => document.querySelector("#fqAccountStatus")?.textContent === expected,
      locale.loginDone,
      { timeout: 10000 }
    );
    const loginRequest = await page.evaluate(() => window.__fqMockAuth.signInCalls[0]);
    assert.equal(loginRequest.email, testEmail, locale.code + ": login should use the normalized email.");
    assert.equal(loginRequest.password, testPassword, locale.code + ": login should use the entered password.");
    console.log("PASS " + locale.code + ": signup validation, email signup request, login request and signed-in UI (mock Auth only).");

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
