(() => {
  "use strict";
  const CONFIG = window.FRIENDQUIZ_REVIEW_CONFIG || {};
  const COPY = {
    fa: {
      title:"حساب کاربری FriendQuiz", subtitle:"برای مدیریت حساب خود وارد شو.", login:"ورود", signup:"ثبت‌نام",
      email:"ایمیل یا شماره تلفن", password:"رمز عبور", displayName:"نام نمایشی", emailPlaceholder:"ایمیل یا ۰۹۱۲... یا +98912...", age:"سن", gender:"جنسیت (اختیاری)", preferNot:"ترجیح می‌دهم نگویم", female:"زن", male:"مرد", other:"سایر", confirmPassword:"تکرار رمز عبور", otp:"کد تأیید پیامک", verify:"تأیید کد", smsSent:"کد تأیید برای شماره ارسال شد.", verifyDone:"شماره تلفن با موفقیت تأیید شد.", otpError:"کد تأیید را درست وارد کن.", ageError:"سن باید بین ۱۳ تا ۹۹ باشد.", identifierError:"ایمیل معتبر یا شماره تلفن با کد کشور وارد کن.", passwordMismatch:"رمز عبور و تکرار آن یکسان نیستند.", phoneUnavailable:"ورود با شماره تلفن به تنظیم سرویس پیامک در سایت نیاز دارد؛ فعلاً از ایمیل استفاده کن.",
      displayPlaceholder:"مثلاً دوست‌دار کوییز", photoLabel:"عکس پروفایل (اختیاری)", photoChange:"تغییر عکس پروفایل", photoHint:"JPG، PNG یا WebP؛ حداکثر ۵ مگابایت. عکس پروفایل برای دیگران قابل مشاهده است.", photoSelected:"عکس انتخاب شد.", photoSaved:"عکس پروفایل ذخیره شد.", photoPending:"حساب ساخته شد؛ پس از تأیید ایمیل وارد شو و از بخش حساب من عکس را ثبت کن.", photoUploading:"در حال بارگذاری عکس…", photoError:"بارگذاری عکس انجام نشد. دوباره تلاش کن.", photoInvalid:"فقط عکس JPG، PNG یا WebP انتخاب کن.", photoTooLarge:"حجم عکس باید کمتر از ۵ مگابایت باشد.", loginAction:"ورود به حساب", signupAction:"ساخت حساب",
      accountTitle:"پروفایل من", accountSubtitle:"اطلاعات حساب تو", joined:"تاریخ عضویت", save:"ذخیره نام",
      logout:"خروج از حساب", privacy:"ایمیل و اطلاعات ورود خصوصی‌اند؛ نام نمایشی و عکس پروفایلت ممکن است عمومی دیده شوند. از نام مستعار و عکس بدون اطلاعات خصوصی استفاده کن.",
      forgotPassword:"رمز عبور را فراموش کرده‌ای؟", resetRequestTitle:"بازیابی رمز عبور", resetRequestIntro:"ایمیل حساب را وارد کن تا لینک امن تغییر رمز برایت ارسال شود.", resetEmail:"ایمیل حساب", sendResetLink:"ارسال لینک بازیابی", resetSent:"اگر حسابی با این ایمیل وجود داشته باشد، لینک بازیابی ارسال می‌شود.", resetBack:"بازگشت به ورود", recoveryReady:"پیوند بازیابی تأیید شد. رمز عبور جدیدت را وارد کن.", newPassword:"رمز عبور جدید", savePassword:"ذخیره رمز جدید", passwordUpdated:"رمز عبورت با موفقیت تغییر کرد.", emailOnlyRecovery:"این فرم فقط برای حساب‌های ایمیلی است؛ حساب‌های فقط‌تلفنی به مسیر بازیابی پیامکی نیاز دارند.",
      close:"بستن", authUnavailable:"اتصال به سامانه حساب کاربری برقرار نشد. کمی بعد دوباره تلاش کن.",
      invalidLogin:"ایمیل یا رمز عبور درست نیست.", userExists:"این ایمیل قبلاً ثبت‌نام کرده است. وارد حساب شو.",
      weakPassword:"رمز عبور باید حداقل ۸ نویسه داشته باشد.", signupCheck:"حساب ساخته شد. برای تکمیل ثبت‌نام، ایمیلت را بررسی و تأیید کن.",
      signupDone:"حساب با موفقیت ساخته شد.", loginDone:"با موفقیت وارد شدی.", saveDone:"نام نمایشی ذخیره شد.",
      nameError:"نام نمایشی باید بین ۲ تا ۳۰ نویسه باشد.", genericError:"مشکلی پیش آمد. دوباره تلاش کن.", debugError:"جزئیات خطا: ",
      working:"در حال انجام…", loggedOut:"ورود / ثبت‌نام", myAccount:"حساب من", passwordHint:"حداقل ۸ نویسه"
    },
    en: {
      title:"FriendQuiz account", subtitle:"Sign in to manage your account.", login:"Log in", signup:"Sign up",
      email:"Email or phone", password:"Password", displayName:"Display name", emailPlaceholder:"Email or +98912...", age:"Age", gender:"Gender (optional)", preferNot:"Prefer not to say", female:"Female", male:"Male", other:"Other", confirmPassword:"Confirm password", otp:"SMS verification code", verify:"Verify code", smsSent:"A verification code was sent to your phone.", verifyDone:"Your phone number has been verified.", otpError:"Enter the correct verification code.", ageError:"Enter an age between 13 and 99.", identifierError:"Enter a valid email address or an international phone number.", passwordMismatch:"The passwords do not match.", phoneUnavailable:"Phone sign-up needs an SMS provider configured by the site owner. Please use email for now.",
      displayPlaceholder:"Your display name", photoLabel:"Profile photo (optional)", photoChange:"Change profile photo", photoHint:"JPG, PNG or WebP; up to 5 MB. Your profile photo is visible to others.", photoSelected:"Photo selected.", photoSaved:"Profile photo saved.", photoPending:"Account created. After confirming your email, sign in and add your photo from My Account.", photoUploading:"Uploading photo…", photoError:"Photo upload failed. Please try again.", photoInvalid:"Choose a JPG, PNG, or WebP image.", photoTooLarge:"The photo must be smaller than 5 MB.", loginAction:"Log in", signupAction:"Create account",
      accountTitle:"My profile", accountSubtitle:"Your account details", joined:"Joined", save:"Save name",
      logout:"Sign out", privacy:"Your email and sign-in details stay private. Your display name and profile photo may be public; use a nickname and avoid personal details in photos.",
      forgotPassword:"Forgot your password?", resetRequestTitle:"Reset your password", resetRequestIntro:"Enter the email address on your account to receive a secure reset link.", resetEmail:"Account email", sendResetLink:"Send reset link", resetSent:"If an account exists for this address, a password reset email has been sent.", resetBack:"Back to sign in", recoveryReady:"Your recovery link is verified. Choose a new password.", newPassword:"New password", savePassword:"Save new password", passwordUpdated:"Your password has been updated.", emailOnlyRecovery:"This form supports email accounts only. Phone-only accounts need an SMS recovery flow.",
      close:"Close", authUnavailable:"Could not connect to account services. Please try again later.",
      invalidLogin:"The email or password is incorrect.", userExists:"This email is already registered. Please log in.",
      weakPassword:"Your password must be at least 8 characters.", signupCheck:"Account created. Check your email and confirm your address to finish signing up.",
      signupDone:"Your account was created.", loginDone:"You are now signed in.", saveDone:"Display name saved.",
      nameError:"Display name must be 2–30 characters.", genericError:"Something went wrong. Please try again.", debugError:"Error details: ",
      working:"Working…", loggedOut:"Log in / Sign up", myAccount:"My account", passwordHint:"At least 8 characters"
    },
    de: {
      title:"FriendQuiz-Konto", subtitle:"Melde dich an, um dein Konto zu verwalten.", login:"Anmelden", signup:"Registrieren",
      email:"E-Mail oder Telefonnummer", password:"Passwort", displayName:"Anzeigename", emailPlaceholder:"E-Mail oder +98912...", age:"Alter", gender:"Geschlecht (optional)", preferNot:"Möchte ich nicht angeben", female:"Weiblich", male:"Männlich", other:"Andere Option", confirmPassword:"Passwort bestätigen", otp:"SMS-Bestätigungscode", verify:"Code bestätigen", smsSent:"Ein Bestätigungscode wurde an dein Telefon gesendet.", verifyDone:"Deine Telefonnummer wurde bestätigt.", otpError:"Gib den richtigen Bestätigungscode ein.", ageError:"Das Alter muss zwischen 13 und 99 liegen.", identifierError:"Gib eine gültige E-Mail oder internationale Telefonnummer ein.", passwordMismatch:"Die Passwörter stimmen nicht überein.", phoneUnavailable:"Die Telefonregistrierung benötigt einen SMS-Anbieter. Bitte nutze vorerst E-Mail.",
      displayPlaceholder:"Dein Anzeigename", photoLabel:"Profilfoto (optional)", photoChange:"Profilfoto ändern", photoHint:"JPG, PNG oder WebP; maximal 5 MB. Dein Profilfoto ist für andere sichtbar.", photoSelected:"Foto ausgewählt.", photoSaved:"Profilfoto gespeichert.", photoPending:"Konto erstellt. Bestätige deine E-Mail und melde dich danach an, um dein Foto unter Mein Konto hinzuzufügen.", photoUploading:"Foto wird hochgeladen…", photoError:"Foto konnte nicht hochgeladen werden. Bitte versuche es erneut.", photoInvalid:"Wähle ein JPG-, PNG- oder WebP-Bild aus.", photoTooLarge:"Das Foto muss kleiner als 5 MB sein.", loginAction:"Anmelden", signupAction:"Konto erstellen",
      accountTitle:"Mein Profil", accountSubtitle:"Deine Kontodaten", joined:"Mitglied seit", save:"Namen speichern",
      logout:"Abmelden", privacy:"Deine E-Mail und Anmeldedaten bleiben privat. Dein Anzeigename und Profilfoto können öffentlich sichtbar sein; nutze einen Spitznamen und vermeide private Angaben auf Fotos.",
      forgotPassword:"Passwort vergessen?", resetRequestTitle:"Passwort zurücksetzen", resetRequestIntro:"Gib die E-Mail-Adresse deines Kontos ein, um einen sicheren Link zum Zurücksetzen zu erhalten.", resetEmail:"Konto-E-Mail", sendResetLink:"Reset-Link senden", resetSent:"Falls ein Konto mit dieser Adresse existiert, wurde eine E-Mail zum Zurücksetzen gesendet.", resetBack:"Zurück zur Anmeldung", recoveryReady:"Dein Wiederherstellungslink wurde bestätigt. Wähle ein neues Passwort.", newPassword:"Neues Passwort", savePassword:"Neues Passwort speichern", passwordUpdated:"Dein Passwort wurde aktualisiert.", emailOnlyRecovery:"Dieses Formular unterstützt nur E-Mail-Konten. Konten nur mit Telefonnummer benötigen einen SMS-Wiederherstellungsablauf.",
      close:"Schließen", authUnavailable:"Die Kontodienste sind nicht erreichbar. Bitte versuche es später erneut.",
      invalidLogin:"E-Mail oder Passwort ist falsch.", userExists:"Diese E-Mail ist bereits registriert. Bitte melde dich an.",
      weakPassword:"Das Passwort muss mindestens 8 Zeichen haben.", signupCheck:"Konto erstellt. Bitte bestätige deine E-Mail-Adresse.",
      signupDone:"Dein Konto wurde erstellt.", loginDone:"Du bist angemeldet.", saveDone:"Anzeigename gespeichert.",
      nameError:"Der Anzeigename muss 2 bis 30 Zeichen lang sein.", genericError:"Etwas ist schiefgelaufen. Bitte versuche es erneut.", debugError:"Fehlerdetails: ",
      working:"Wird ausgeführt…", loggedOut:"Anmelden / Registrieren", myAccount:"Mein Konto", passwordHint:"Mindestens 8 Zeichen"
    },
    es: {
      title:"Cuenta de FriendQuiz", subtitle:"Inicia sesión para administrar tu cuenta.", login:"Iniciar sesión", signup:"Registrarse",
      email:"Correo o teléfono", password:"Contraseña", displayName:"Nombre visible", emailPlaceholder:"Correo o +98912...", age:"Edad", gender:"Género (opcional)", preferNot:"Prefiero no decirlo", female:"Mujer", male:"Hombre", other:"Otra opción", confirmPassword:"Confirmar contraseña", otp:"Código de verificación SMS", verify:"Verificar código", smsSent:"Se ha enviado un código a tu teléfono.", verifyDone:"Tu teléfono ha sido verificado.", otpError:"Introduce el código de verificación correcto.", ageError:"La edad debe estar entre 13 y 99.", identifierError:"Introduce un correo válido o un teléfono internacional.", passwordMismatch:"Las contraseñas no coinciden.", phoneUnavailable:"El registro por teléfono necesita un proveedor de SMS. Usa el correo por ahora.",
      displayPlaceholder:"Tu nombre visible", photoLabel:"Foto de perfil (opcional)", photoChange:"Cambiar foto de perfil", photoHint:"JPG, PNG o WebP; máximo 5 MB. Tu foto de perfil será visible para otras personas.", photoSelected:"Foto seleccionada.", photoSaved:"Foto de perfil guardada.", photoPending:"Cuenta creada. Confirma tu correo e inicia sesión para añadir la foto desde Mi cuenta.", photoUploading:"Subiendo foto…", photoError:"No se pudo subir la foto. Inténtalo de nuevo.", photoInvalid:"Elige una imagen JPG, PNG o WebP.", photoTooLarge:"La foto debe pesar menos de 5 MB.", loginAction:"Iniciar sesión", signupAction:"Crear cuenta",
      accountTitle:"Mi perfil", accountSubtitle:"Los datos de tu cuenta", joined:"Se unió", save:"Guardar nombre",
      logout:"Cerrar sesión", privacy:"Tu correo y tus datos de acceso son privados. Tu nombre visible y tu foto de perfil pueden ser públicos; usa un apodo y evita incluir datos personales en las fotos.",
      forgotPassword:"¿Olvidaste tu contraseña?", resetRequestTitle:"Restablecer contraseña", resetRequestIntro:"Introduce el correo de tu cuenta para recibir un enlace seguro de recuperación.", resetEmail:"Correo de la cuenta", sendResetLink:"Enviar enlace de recuperación", resetSent:"Si existe una cuenta con esta dirección, se ha enviado un correo para restablecer la contraseña.", resetBack:"Volver al inicio de sesión", recoveryReady:"El enlace de recuperación está verificado. Elige una contraseña nueva.", newPassword:"Contraseña nueva", savePassword:"Guardar contraseña nueva", passwordUpdated:"Tu contraseña se ha actualizado.", emailOnlyRecovery:"Este formulario solo admite cuentas de correo. Las cuentas solo con teléfono necesitan un proceso de recuperación por SMS.",
      close:"Cerrar", authUnavailable:"No se pudo conectar con el servicio de cuentas. Inténtalo más tarde.",
      invalidLogin:"El correo o la contraseña no son correctos.", userExists:"Este correo ya está registrado. Inicia sesión.",
      weakPassword:"La contraseña debe tener al menos 8 caracteres.", signupCheck:"Cuenta creada. Revisa tu correo y confirma la dirección para terminar.",
      signupDone:"Tu cuenta se creó correctamente.", loginDone:"Has iniciado sesión.", saveDone:"Nombre visible guardado.",
      nameError:"El nombre visible debe tener entre 2 y 30 caracteres.", genericError:"Se produjo un error. Inténtalo de nuevo.", debugError:"Detalles del error: ",
      working:"Procesando…", loggedOut:"Iniciar sesión / Registrarse", myAccount:"Mi cuenta", passwordHint:"Al menos 8 caracteres"
    }
  };
  const locale = () => {
    const lang = (document.documentElement.lang || "fa").toLowerCase().slice(0,2);
    return COPY[lang] ? lang : "en";
  };
  const t = (key) => COPY[locale()][key] || COPY.en[key] || key;
  const byId = (id) => document.getElementById(id);
  let client = null, activeUser = null, previousFocus = null, mode = "login", pendingPhone = null, pendingAvatarFile = null, pendingAvatarUserId = null, recoveryPending = false;

  const modalMarkup =
    '<div id="fqProfileModal" class="fq-profile-modal" hidden>' +
      '<div class="fq-profile-backdrop" data-fqp-close></div>' +
      '<section class="fq-profile-dialog" role="dialog" aria-modal="true" aria-labelledby="fqProfileTitle" tabindex="-1">' +
        '<button class="fq-profile-close" type="button" data-fqp-close>×</button>' +
        '<header class="fq-profile-heading"><div class="fq-profile-mark" aria-hidden="true">FQ</div>' +
          '<div><h2 id="fqProfileTitle" data-fqp-text="title"></h2><p data-fqp-text="subtitle"></p></div></header>' +
        '<div id="fqAuthPanel">' +
          '<div class="fq-profile-tabs" role="group">' +
            '<button type="button" id="fqLoginTab" class="is-active" data-fqp-text="login" aria-pressed="true"></button>' +
            '<button type="button" id="fqSignupTab" data-fqp-text="signup" aria-pressed="false"></button></div>' +
          '<form id="fqAuthForm" class="fq-profile-form" novalidate>' +
            '<label class="fq-profile-field" id="fqNameField" hidden><span data-fqp-text="displayName"></span>' +
              '<input id="fqDisplayName" type="text" maxlength="30" autocomplete="nickname" data-fqp-placeholder="displayPlaceholder"></label>' +
            '<label class="fq-profile-field" id="fqAgeField" hidden><span data-fqp-text="age"></span>' +
              '<input id="fqAge" type="number" min="13" max="99" inputmode="numeric" autocomplete="off" required></label>' +
            '<label class="fq-profile-field" id="fqGenderField" hidden><span data-fqp-text="gender"></span>' +
              '<select id="fqGender"><option value="prefer_not_to_say" data-fqp-text="preferNot"></option><option value="female" data-fqp-text="female"></option><option value="male" data-fqp-text="male"></option><option value="nonbinary" data-fqp-text="other"></option></select></label>' +
            '<label class="fq-profile-field" id="fqSignupAvatarField" hidden><span data-fqp-text="photoLabel"></span>' +
              '<input id="fqSignupAvatar" type="file" accept="image/jpeg,image/png,image/webp">' +
              '<small data-fqp-text="photoHint"></small></label>' +
            '<label class="fq-profile-field"><span data-fqp-text="email"></span>' +
              '<input id="fqEmail" type="text" required maxlength="254" autocomplete="username" inputmode="text" data-fqp-placeholder="emailPlaceholder"></label>' +
            '<label class="fq-profile-field"><span data-fqp-text="password"></span>' +
              '<input id="fqPassword" type="password" required minlength="6" maxlength="72" autocomplete="current-password">' +
              '<small data-fqp-text="passwordHint"></small></label>' +
            '<label class="fq-profile-field" id="fqConfirmField" hidden><span data-fqp-text="confirmPassword"></span>' +
              '<input id="fqConfirmPassword" type="password" minlength="8" maxlength="72" autocomplete="new-password" required></label>' +
            '<button id="fqAuthSubmit" class="fq-profile-primary" type="submit" data-fqp-text="loginAction"></button></form>' +
          '<button id="fqForgotPassword" type="button" class="fq-profile-reset-link" data-fqp-text="forgotPassword"></button>' +
          '<form id="fqOtpForm" class="fq-profile-form" hidden><label class="fq-profile-field"><span data-fqp-text="otp"></span>' +
            '<input id="fqOtpCode" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="8" required></label>' +
            '<button id="fqOtpVerify" class="fq-profile-primary" type="submit" data-fqp-text="verify"></button></form>' +
          '<form id="fqResetRequestForm" class="fq-profile-form" hidden novalidate>' +
            '<h3 data-fqp-text="resetRequestTitle"></h3><p class="fq-profile-help" data-fqp-text="resetRequestIntro"></p>' +
            '<label class="fq-profile-field"><span data-fqp-text="resetEmail"></span><input id="fqRecoveryEmail" type="email" inputmode="email" autocomplete="email" maxlength="254" required></label>' +
            '<small class="fq-profile-help" data-fqp-text="emailOnlyRecovery"></small>' +
            '<button id="fqResetRequestSubmit" class="fq-profile-primary" type="submit" data-fqp-text="sendResetLink"></button>' +
            '<button id="fqResetBack" class="fq-profile-reset-link" type="button" data-fqp-text="resetBack"></button></form>' +
          '<form id="fqRecoveryForm" class="fq-profile-form" hidden novalidate>' +
            '<h3 data-fqp-text="recoveryReady"></h3>' +
            '<label class="fq-profile-field"><span data-fqp-text="newPassword"></span><input id="fqNewPassword" type="password" autocomplete="new-password" minlength="8" maxlength="72" required><small data-fqp-text="passwordHint"></small></label>' +
            '<label class="fq-profile-field"><span data-fqp-text="confirmPassword"></span><input id="fqNewPasswordConfirm" type="password" autocomplete="new-password" minlength="8" maxlength="72" required></label>' +
            '<button id="fqRecoverySubmit" class="fq-profile-primary" type="submit" data-fqp-text="savePassword"></button></form>' +
          '<p id="fqAuthStatus" class="fq-profile-status" role="status" aria-live="polite"></p></div>' +
        '<div id="fqAccountPanel" hidden>' +
          '<div class="fq-profile-user"><div class="fq-profile-avatar" id="fqProfileAvatar" aria-hidden="true">F</div>' +
            '<div class="fq-profile-user-copy"><h3 data-fqp-text="accountTitle"></h3><p data-fqp-text="accountSubtitle"></p></div></div>' +
          '<label class="fq-profile-field fq-profile-photo-control"><span data-fqp-text="photoChange"></span>' +
            '<input id="fqProfileAvatarInput" type="file" accept="image/jpeg,image/png,image/webp">' +
            '<small data-fqp-text="photoHint"></small></label>' +
          '<div class="fq-profile-email"><span data-fqp-text="email"></span><strong id="fqProfileEmail"></strong></div>' +
          '<div class="fq-profile-joined"><span data-fqp-text="joined"></span><strong id="fqProfileJoined">—</strong></div>' +
          '<form id="fqNameForm" class="fq-profile-form"><label class="fq-profile-field"><span data-fqp-text="displayName"></span>' +
            '<input id="fqProfileName" type="text" maxlength="30" autocomplete="nickname" required></label>' +
            '<label class="fq-profile-field"><span data-fqp-text="age"></span><input id="fqProfileAge" type="number" min="13" max="99" inputmode="numeric"></label>' +
            '<label class="fq-profile-field"><span data-fqp-text="gender"></span><select id="fqProfileGender"><option value="prefer_not_to_say" data-fqp-text="preferNot"></option><option value="female" data-fqp-text="female"></option><option value="male" data-fqp-text="male"></option><option value="nonbinary" data-fqp-text="other"></option></select></label>' +
            '<button class="fq-profile-primary" type="submit" data-fqp-text="save"></button></form>' +
          '<a class="fq-profile-game-link" href="/games/friend-coin/">FQ Coin · لیدربورد</a>' +
          '<p id="fqAccountStatus" class="fq-profile-status" role="status" aria-live="polite"></p>' +
          '<button id="fqLogout" type="button" class="fq-profile-logout" data-fqp-text="logout"></button></div>' +
        '<p class="fq-profile-privacy" data-fqp-text="privacy"></p></section></div>';

  function applyCopy() {
    const root = byId("fqProfileModal");
    if (!root) return;
    root.querySelectorAll("[data-fqp-text]").forEach((node) => { node.textContent = t(node.dataset.fqpText); });
    root.querySelectorAll("[data-fqp-placeholder]").forEach((node) => { node.placeholder = t(node.dataset.fqpPlaceholder); });
    const close = root.querySelector(".fq-profile-close");
    if (close) close.setAttribute("aria-label", t("close"));
    const pass = byId("fqPassword");
    if (pass) {
      pass.autocomplete = mode === "signup" ? "new-password" : "current-password";
      pass.minLength = mode === "signup" ? 8 : 1;
    }
    const confirm = byId("fqConfirmPassword");
    if (confirm) confirm.autocomplete = "new-password";
    updateModeUI();
    updateNav();
  }
  function setStatus(id, message, type) {
    const node = byId(id);
    if (!node) return;
    node.textContent = message || "";
    node.className = "fq-profile-status" + (type ? " " + type : "");
  }
  function avatarImageUrl(user) {
    if (!client || !user || !user.id) return "";
    const metadata = user.user_metadata || {};
    const expectedPath = String(user.id) + "/avatar.webp";
    if (metadata.avatar_path !== expectedPath) return "";
    try {
      const result = client.storage.from("avatars").getPublicUrl(expectedPath);
      const base = result && result.data && result.data.publicUrl;
      if (!base) return "";
      const version = metadata.avatar_updated_at ? String(metadata.avatar_updated_at) : "";
      return base + (version ? "?v=" + encodeURIComponent(version) : "");
    } catch (_) {
      return "";
    }
  }
  function paintAvatar(node, user, displayName) {
    if (!node) return;
    const label = String(displayName || "").trim();
    const fallback = label ? label.charAt(0).toLocaleUpperCase() : (user ? "✓" : "👤");
    const src = avatarImageUrl(user);
    node.replaceChildren();
    node.textContent = fallback;
    if (!src) return;
    node.style.position = "relative";
    node.style.overflow = "hidden";
    node.style.borderRadius = "50%";
    node.style.isolation = "isolate";
    const image = document.createElement("img");
    image.src = src;
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    // Keep the photo absolutely contained even if an old stylesheet is cached.
    image.style.position = "absolute";
    image.style.inset = "0";
    image.style.display = "block";
    image.style.width = "100%";
    image.style.height = "100%";
    image.style.maxWidth = "100%";
    image.style.maxHeight = "100%";
    image.style.objectFit = "cover";
    image.style.objectPosition = "center";
    image.style.borderRadius = "50%";
    image.style.pointerEvents = "none";
    image.addEventListener("error", () => { node.textContent = fallback; }, { once: true });
    node.replaceChildren(image);
  }
  function validateAvatarFile(file) {
    if (!file || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      throw new Error("avatar-invalid");
    }
    if (file.size > 5 * 1024 * 1024) throw new Error("avatar-too-large");
  }
  async function normalizeAvatarFile(file) {
    validateAvatarFile(file);
    let bitmap;
    try {
      bitmap = await createImageBitmap(file);
    } catch (_) {
      throw new Error("avatar-invalid");
    }
    try {
      if (!bitmap.width || !bitmap.height || Math.max(bitmap.width, bitmap.height) > 10000 ||
          bitmap.width * bitmap.height > 40000000) {
        throw new Error("avatar-dimensions");
      }
      const side = Math.min(bitmap.width, bitmap.height);
      const sx = Math.floor((bitmap.width - side) / 2);
      const sy = Math.floor((bitmap.height - side) / 2);
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 512;
      const context = canvas.getContext("2d", { alpha: false });
      if (!context) throw new Error("avatar-invalid");
      context.drawImage(bitmap, sx, sy, side, side, 0, 0, 512, 512);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.84));
      if (!blob || blob.size > 2 * 1024 * 1024) throw new Error("avatar-invalid");
      return blob;
    } finally {
      if (bitmap && typeof bitmap.close === "function") bitmap.close();
    }
  }
  async function persistAvatar(file) {
    if (!client || !activeUser || !activeUser.id) throw new Error("auth-required");
    const blob = await normalizeAvatarFile(file);
    const path = String(activeUser.id) + "/avatar.webp";
    const { error: uploadError } = await client.storage.from("avatars").upload(path, blob, {
      cacheControl: "60",
      contentType: "image/webp",
      upsert: true
    });
    if (uploadError) throw uploadError;
    const updatedAt = new Date().toISOString();
    const { data, error } = await client.auth.updateUser({
      data: { avatar_path: path, avatar_updated_at: updatedAt }
    });
    if (error) throw error;
    activeUser = data && data.user ? data.user : activeUser;
    paintAvatar(byId("fqProfileAvatar"), activeUser, activeUser.user_metadata && activeUser.user_metadata.display_name);
    updateNav();
  }
  function avatarErrorMessage(error) {
    const message = String(error && error.message || "");
    if (message === "avatar-too-large") return t("photoTooLarge");
    if (message === "avatar-invalid" || message === "avatar-dimensions") return t("photoInvalid");
    return t("photoError");
  }
  async function uploadAvatar(file, statusId) {
    if (!file) return false;
    setStatus(statusId, t("photoUploading"), "");
    try {
      await persistAvatar(file);
      setStatus(statusId, t("photoSaved"), "success");
      return true;
    } catch (error) {
      setStatus(statusId, avatarErrorMessage(error), "error");
      return false;
    }
  }
  async function uploadPendingAvatar(user) {
    if (!pendingAvatarFile || !user || !pendingAvatarUserId || user.id !== pendingAvatarUserId) return false;
    const file = pendingAvatarFile;
    pendingAvatarFile = null;
    pendingAvatarUserId = null;
    return uploadAvatar(file, "fqAccountStatus");
  }
  function updateNav() {
    const button = byId("profileBtn"), small = byId("profileBtnStatus");
    const avatar = button && button.querySelector(".profile-avatar");
    if (!button || !small) return;
    small.textContent = activeUser ? t("myAccount") : t("loggedOut");
    const name = activeUser && activeUser.user_metadata && activeUser.user_metadata.display_name;
    if (avatar) paintAvatar(avatar, activeUser, name);
    button.setAttribute("aria-label", activeUser ? t("myAccount") : t("loggedOut"));
  }
  function updateModeUI() {
    const loginTab = byId("fqLoginTab"), signupTab = byId("fqSignupTab");
    const nameField = byId("fqNameField"), ageField = byId("fqAgeField");
    const genderField = byId("fqGenderField"), confirmField = byId("fqConfirmField");
    const avatarField = byId("fqSignupAvatarField");
    const submit = byId("fqAuthSubmit");
    if (!loginTab || !signupTab || !nameField || !ageField || !genderField || !confirmField || !avatarField || !submit) return;
    const signup = mode === "signup";
    nameField.hidden = !signup;
    ageField.hidden = !signup;
    genderField.hidden = !signup;
    avatarField.hidden = !signup;
    confirmField.hidden = !signup;
    byId("fqAge").required = false;
    byId("fqConfirmPassword").required = signup;
    loginTab.classList.toggle("is-active", !signup);
    signupTab.classList.toggle("is-active", signup);
    loginTab.setAttribute("aria-pressed", String(!signup));
    signupTab.setAttribute("aria-pressed", String(signup));
    const forgotButton = byId("fqForgotPassword");
    if (forgotButton) forgotButton.hidden = signup || byId("fqAuthForm").hidden;
    submit.textContent = t(signup ? "signupAction" : "loginAction");
  }
  function showAuthPanel() {
    recoveryPending = false;
    byId("fqAuthPanel").hidden = false;
    byId("fqAccountPanel").hidden = true;
    setStatus("fqAuthStatus", "", "");
    byId("fqAuthForm").hidden = false;
    byId("fqOtpForm").hidden = true;
    byId("fqResetRequestForm").hidden = true;
    byId("fqRecoveryForm").hidden = true;
    pendingPhone = null;
    applyCopy();
  }

  function showResetRequestPanel() {
    mode = "login";
    byId("fqAuthPanel").hidden = false;
    byId("fqAccountPanel").hidden = true;
    byId("fqAuthForm").hidden = true;
    byId("fqOtpForm").hidden = true;
    byId("fqResetRequestForm").hidden = false;
    byId("fqRecoveryForm").hidden = true;
    const currentEmail = byId("fqEmail").value.trim();
    byId("fqRecoveryEmail").value = currentEmail.includes("@") ? currentEmail : "";
    setStatus("fqAuthStatus", "", "");
    applyCopy();
    byId("fqRecoveryEmail").focus();
  }

  function showRecoveryPanel() {
    recoveryPending = true;
    const modal = byId("fqProfileModal");
    if (modal && modal.hidden) {
      modal.hidden = false;
      document.body.classList.add("fq-profile-open");
    }
    byId("fqAuthPanel").hidden = false;
    byId("fqAccountPanel").hidden = true;
    byId("fqAuthForm").hidden = true;
    byId("fqOtpForm").hidden = true;
    byId("fqResetRequestForm").hidden = true;
    byId("fqRecoveryForm").hidden = false;
    setStatus("fqAuthStatus", "", "");
    applyCopy();
    byId("fqNewPassword").focus();
  }
  function showAccountPanel(user) {
    activeUser = user || activeUser;
    byId("fqAuthPanel").hidden = true;
    byId("fqAccountPanel").hidden = false;
    const metadata = activeUser && activeUser.user_metadata || {};
    const displayName = String(metadata.display_name || "").trim();
    byId("fqAuthForm").hidden = false;
    byId("fqOtpForm").hidden = true;
    byId("fqResetRequestForm").hidden = true;
    byId("fqRecoveryForm").hidden = true;
    byId("fqForgotPassword").hidden = true;
    byId("fqProfileName").value = displayName;
    byId("fqProfileEmail").textContent = activeUser && (activeUser.email || activeUser.phone) ? (activeUser.email || activeUser.phone) : "—";
    byId("fqProfileAge").value = metadata.age == null ? "" : String(metadata.age);
    byId("fqProfileGender").value = metadata.gender || "prefer_not_to_say";
    paintAvatar(byId("fqProfileAvatar"), activeUser, displayName);
    const created = activeUser && activeUser.created_at ? new Date(activeUser.created_at) : null;
    const dateLocale = locale() === "fa" ? "fa-IR" : locale() === "de" ? "de-DE" : locale() === "es" ? "es-ES" : "en-US";
    byId("fqProfileJoined").textContent = created && !Number.isNaN(created.getTime())
      ? new Intl.DateTimeFormat(dateLocale, { dateStyle: "medium" }).format(created) : "—";
    setStatus("fqAccountStatus", "", "");
    applyCopy();
  }
  function openModal() {
    previousFocus = document.activeElement;
    const modal = byId("fqProfileModal");
    modal.hidden = false;
    document.body.classList.add("fq-profile-open");
    applyCopy();
    if (!client) {
      showAuthPanel();
      setStatus("fqAuthStatus", t("authUnavailable"), "error");
      return;
    }
    client.auth.getSession().then(({ data, error }) => {
      if (recoveryPending) {
        showRecoveryPanel();
      } else if (error) {
        showAuthPanel();
        setStatus("fqAuthStatus", t("genericError"), "error");
      } else if (data && data.session && data.session.user) showAccountPanel(data.session.user);
      else showAuthPanel();
    }).catch(() => {
      if (recoveryPending) showRecoveryPanel();
      else {
        showAuthPanel();
        setStatus("fqAuthStatus", t("genericError"), "error");
      }
    });
    const close = modal.querySelector(".fq-profile-close");
    if (close) close.focus();
  }
  function closeModal() {
    const modal = byId("fqProfileModal");
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("fq-profile-open");
    if (previousFocus && typeof previousFocus.focus === "function") previousFocus.focus();
  }
  function friendlyError(error) {
    const message = String(error && error.message || "").toLowerCase();
    if (message.includes("invalid login credentials")) return t("invalidLogin");
    if (message.includes("already registered") || message.includes("user already exists")) return t("userExists");
    if (message.includes("password") && (message.includes("at least") || message.includes("short"))) return t("weakPassword");
    return t("genericError");
  }
  function parseIdentifier(raw) {
    const input = String(raw || "").trim();
    // Preserve email punctuation (especially the dot in domains such as gmail.com).
    // Normalize separators only for phone numbers.
    if (input.includes("@")) {
      return { kind: "email", value: input.toLowerCase() };
    }
    let value = input.replace(/[\s().-]/g, "");
    if (value.startsWith("00")) value = "+" + value.slice(2);
    if (/^09\d{9}$/.test(value)) value = "+98" + value.slice(1);
    if (!/^\+[1-9]\d{7,14}$/.test(value)) throw new Error("identifier");
    return { kind: "phone", value };
  }
  async function submitAuth(event) {
    event.preventDefault();
    if (!client) { setStatus("fqAuthStatus", t("authUnavailable"), "error"); return; }
    const rawIdentifier = byId("fqEmail").value.trim();
    const password = byId("fqPassword").value;
    const displayName = byId("fqDisplayName").value.trim();
    const selectedAvatar = mode === "signup" ? ((byId("fqSignupAvatar").files && byId("fqSignupAvatar").files[0]) || null) : null;
    if (!rawIdentifier || !password) { setStatus("fqAuthStatus", t("identifierError"), "error"); return; }
    let identifier;
    try { identifier = parseIdentifier(rawIdentifier); }
    catch (_) { setStatus("fqAuthStatus", t("identifierError"), "error"); return; }

    let age = null;
    const ageText = byId("fqAge").value.trim();
    if (mode === "signup") {
      age = ageText ? Number(ageText) : null;
      if (displayName.length < 2 || displayName.length > 30) {
        setStatus("fqAuthStatus", t("nameError"), "error"); return;
      }
      if (age !== null && (!Number.isInteger(age) || age < 13 || age > 99)) {
        setStatus("fqAuthStatus", t("ageError"), "error"); return;
      }
      if (password.length < 8) { setStatus("fqAuthStatus", t("weakPassword"), "error"); return; }
      if (password !== byId("fqConfirmPassword").value) {
        setStatus("fqAuthStatus", t("passwordMismatch"), "error"); return;
      }
      if (selectedAvatar) {
        try { validateAvatarFile(selectedAvatar); }
        catch (error) { setStatus("fqAuthStatus", avatarErrorMessage(error), "error"); return; }
      }
    }

    const submit = byId("fqAuthSubmit");
    submit.disabled = true;
    submit.textContent = t("working");
    setStatus("fqAuthStatus", "", "");
    try {
      if (mode === "signup") {
        const options = {
          data: {
            display_name: displayName,
            age,
            gender: byId("fqGender").value || "prefer_not_to_say"
          }
        };
        if (identifier.kind === "phone") options.channel = "sms";
        const request = { password, options };
        request[identifier.kind] = identifier.value;
        const { data, error } = await client.auth.signUp(request);
        if (error) throw error;
        pendingAvatarFile = selectedAvatar;
        pendingAvatarUserId = data && data.user ? data.user.id : null;
        if (identifier.kind === "phone" && data && data.user && !data.session) {
          pendingPhone = identifier.value;
          byId("fqAuthForm").hidden = true;
          byId("fqOtpForm").hidden = false;
          byId("fqOtpCode").value = "";
          setStatus("fqAuthStatus", t("smsSent"), "success");
        } else if (data && data.session && data.user) {
          showAccountPanel(data.user);
          if (pendingAvatarFile) await uploadPendingAvatar(data.user);
          else setStatus("fqAccountStatus", t("signupDone"), "success");
        } else {
          setStatus("fqAuthStatus", pendingAvatarFile ? t("photoPending") : t("signupCheck"), "success");
        }
      } else {
        const credentials = { password };
        credentials[identifier.kind] = identifier.value;
        const { data, error } = await client.auth.signInWithPassword(credentials);
        if (error) throw error;
        if (data && data.user) {
          showAccountPanel(data.user);
          if (pendingAvatarFile && pendingAvatarUserId === data.user.id) await uploadPendingAvatar(data.user);
          else setStatus("fqAccountStatus", t("loginDone"), "success");
        }
      }
    } catch (error) {
      const message = String(error && error.message || "").toLowerCase();
      const knownError = message.includes("sms") || message.includes("phone provider") ? t("phoneUnavailable") : friendlyError(error);
      setStatus("fqAuthStatus", knownError, "error");
    } finally {
      submit.disabled = false;
      updateModeUI();
    }
  }
  async function requestPasswordReset(event) {
    event.preventDefault();
    if (!client) {
      setStatus("fqAuthStatus", t("authUnavailable"), "error");
      return;
    }
    const email = byId("fqRecoveryEmail").value.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setStatus("fqAuthStatus", t("identifierError"), "error");
      return;
    }
    const submit = byId("fqResetRequestSubmit");
    submit.disabled = true;
    submit.textContent = t("working");
    setStatus("fqAuthStatus", "", "");
    try {
      // Use the Supabase project's configured Site URL as the recovery destination.
      const { error } = await client.auth.resetPasswordForEmail(email);
      if (error) throw error;
      setStatus("fqAuthStatus", t("resetSent"), "success");
    } catch (error) {
      setStatus("fqAuthStatus", friendlyError(error), "error");
    } finally {
      submit.disabled = false;
      submit.textContent = t("sendResetLink");
    }
  }

  async function updateRecoveredPassword(event) {
    event.preventDefault();
    if (!client || !recoveryPending) {
      setStatus("fqAuthStatus", t("genericError"), "error");
      return;
    }
    const password = byId("fqNewPassword").value;
    const confirmation = byId("fqNewPasswordConfirm").value;
    if (password.length < 8) {
      setStatus("fqAuthStatus", t("weakPassword"), "error");
      return;
    }
    if (password !== confirmation) {
      setStatus("fqAuthStatus", t("passwordMismatch"), "error");
      return;
    }
    const submit = byId("fqRecoverySubmit");
    submit.disabled = true;
    submit.textContent = t("working");
    setStatus("fqAuthStatus", "", "");
    try {
      const { data, error } = await client.auth.updateUser({ password });
      if (error) throw error;
      recoveryPending = false;
      activeUser = data && data.user ? data.user : activeUser;
      byId("fqNewPassword").value = "";
      byId("fqNewPasswordConfirm").value = "";
      showAccountPanel(activeUser);
      setStatus("fqAccountStatus", t("passwordUpdated"), "success");
      updateNav();
    } catch (error) {
      setStatus("fqAuthStatus", friendlyError(error), "error");
    } finally {
      submit.disabled = false;
      submit.textContent = t("savePassword");
    }
  }

  async function verifyPhone(event) {
    event.preventDefault();
    if (!client || !pendingPhone) return;
    const token = byId("fqOtpCode").value.trim();
    if (!/^\d{6,8}$/.test(token)) {
      setStatus("fqAuthStatus", t("otpError"), "error");
      return;
    }
    const button = byId("fqOtpVerify");
    button.disabled = true;
    button.textContent = t("working");
    try {
      const { data, error } = await client.auth.verifyOtp({
        phone: pendingPhone,
        token,
        type: "sms"
      });
      if (error) throw error;
      pendingPhone = null;
      showAccountPanel(data.user);
      if (pendingAvatarFile && pendingAvatarUserId === data.user.id) await uploadPendingAvatar(data.user);
      else setStatus("fqAccountStatus", t("verifyDone"), "success");
    } catch (error) {
      setStatus("fqAuthStatus", friendlyError(error), "error");
    } finally {
      button.disabled = false;
      button.textContent = t("verify");
    }
  }
  async function saveName(event) {
    event.preventDefault();
    const name = byId("fqProfileName").value.trim();
    const ageText = byId("fqProfileAge").value.trim();
    const age = ageText ? Number(ageText) : null;
    const gender = byId("fqProfileGender").value || "prefer_not_to_say";
    if (name.length < 2 || name.length > 30) { setStatus("fqAccountStatus", t("nameError"), "error"); return; }
    if (age !== null && (!Number.isInteger(age) || age < 13 || age > 99)) {
      setStatus("fqAccountStatus", t("ageError"), "error"); return;
    }
    const submit = byId("fqNameForm").querySelector('button[type="submit"]');
    submit.disabled = true;
    setStatus("fqAccountStatus", t("working"), "");
    try {
      const metadata = activeUser && activeUser.user_metadata ? activeUser.user_metadata : {};
      const { data, error } = await client.auth.updateUser({
        data: { display_name: name, age, gender, avatar_path: metadata.avatar_path || null, avatar_updated_at: metadata.avatar_updated_at || null }
      });
      if (error) throw error;
      activeUser = data.user;
      showAccountPanel(activeUser);
      setStatus("fqAccountStatus", t("saveDone"), "success");
      updateNav();
    } catch (error) {
      setStatus("fqAccountStatus", friendlyError(error), "error");
    } finally { submit.disabled = false; }
  }
  async function logout() {
    if (!client) return;
    recoveryPending = false;
    const button = byId("fqLogout");
    button.disabled = true;
    try {
      const { error } = await client.auth.signOut({ scope: "local" });
      if (error) throw error;
      activeUser = null;
      showAuthPanel();
      updateNav();
    } catch (_) {
      setStatus("fqAccountStatus", t("genericError"), "error");
    } finally { button.disabled = false; }
  }
  function init() {
    const navButton = byId("profileBtn");
    if (!navButton) return;
    document.body.insertAdjacentHTML("beforeend", modalMarkup);
    navButton.addEventListener("click", openModal);
    byId("fqLoginTab").addEventListener("click", () => { mode = "login"; showAuthPanel(); });
    byId("fqSignupTab").addEventListener("click", () => { mode = "signup"; showAuthPanel(); });
    byId("fqAuthForm").addEventListener("submit", submitAuth);
    byId("fqForgotPassword").addEventListener("click", showResetRequestPanel);
    byId("fqResetRequestForm").addEventListener("submit", requestPasswordReset);
    byId("fqResetBack").addEventListener("click", showAuthPanel);
    byId("fqRecoveryForm").addEventListener("submit", updateRecoveredPassword);
    byId("fqOtpForm").addEventListener("submit", verifyPhone);
    byId("fqNameForm").addEventListener("submit", saveName);
    byId("fqSignupAvatar").addEventListener("change", (event) => {
      const file = event.target.files && event.target.files[0];
      if (!file) { pendingAvatarFile = null; pendingAvatarUserId = null; return; }
      try { validateAvatarFile(file); }
      catch (error) { event.target.value = ""; pendingAvatarFile = null; setStatus("fqAuthStatus", avatarErrorMessage(error), "error"); return; }
      setStatus("fqAuthStatus", t("photoSelected"), "success");
    });
    byId("fqProfileAvatarInput").addEventListener("change", async (event) => {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      try { validateAvatarFile(file); }
      catch (error) { setStatus("fqAccountStatus", avatarErrorMessage(error), "error"); event.target.value = ""; return; }
      await uploadAvatar(file, "fqAccountStatus");
      event.target.value = "";
    });
    byId("fqLogout").addEventListener("click", logout);
    byId("fqProfileModal").addEventListener("click", (event) => {
      if (event.target.closest("[data-fqp-close]")) closeModal();
    });
    document.addEventListener("keydown", (event) => {
      const modal = byId("fqProfileModal");
      if (!modal || modal.hidden) return;
      if (event.key === "Escape") { closeModal(); return; }
      if (event.key === "Tab") {
        const items = Array.from(modal.querySelectorAll("button:not(:disabled), input:not(:disabled)"))
          .filter((node) => !node.closest("[hidden]"));
        if (!items.length) return;
        const first = items[0], last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    });
    const createAuthClient = () => {
      if (client) return true;
      try {
        const validUrl = new URL(String(CONFIG.supabaseUrl || ""));
        const validKey = typeof CONFIG.supabaseAnonKey === "string" && CONFIG.supabaseAnonKey.trim().length > 20;
        if (validUrl.protocol === "https:" && validKey && window.supabase && typeof window.supabase.createClient === "function") {
          client = window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey, {
            auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true }
          });
        }
      } catch (_) { client = null; }
      return !!client;
    };

    window.FriendQuizAuth = {
      getSession: async function () {
        if (!client) return null;
        const { data, error } = await client.auth.getSession();
        if (error) throw error;
        return data && data.session ? data.session : null;
      },
      open: openModal
    };
    const announceAuth = (session) => {
      window.dispatchEvent(new CustomEvent("friendquiz-auth-change", {
        detail: { session: session || null, user: session && session.user ? session.user : null }
      }));
    };
    const handleAuthStateChange = (event, session) => {
      activeUser = session && session.user ? session.user : null;
      updateNav();
      announceAuth(session);
      const modal = byId("fqProfileModal");
      if (event === "PASSWORD_RECOVERY") {
        recoveryPending = true;
        if (modal && modal.hidden) openModal();
        else showRecoveryPanel();
        return;
      }
      if (modal && !modal.hidden) {
        if (recoveryPending) showRecoveryPanel();
        else if (activeUser) showAccountPanel(activeUser);
        else if (event === "SIGNED_OUT") showAuthPanel();
      }
    };
    const bindAuthClient = async () => {
      if (!client) {
        updateNav();
        announceAuth(null);
        return;
      }
      const boundClient = client;
      boundClient.auth.onAuthStateChange((event, session) => {
        if (client !== boundClient) return;
        handleAuthStateChange(event, session);
      });
      try {
        const { data, error } = await boundClient.auth.getSession();
        if (client !== boundClient) return;
        if (error) throw error;
        activeUser = data && data.session ? data.session.user : null;
        updateNav();
        announceAuth(data && data.session ? data.session : null);
      } catch (_) {
        if (client !== boundClient) return;
        updateNav();
        announceAuth(null);
      }
    };

    let authDisposePromise = Promise.resolve();
    let authResumePromise = null;
    let authResumeRequested = false;
    const disposeAuthForInactivePage = () => {
      if (!client || typeof client.auth.dispose !== "function") return;
      const previousClient = client;
      client = null;
      authDisposePromise = Promise.resolve()
        .then(() => previousClient.auth.dispose())
        .catch((error) => {
          console.warn("FriendQuiz Auth cleanup while page is inactive:", error);
        });
    };
    const restoreAuthForActivePage = () => {
      if (document.visibilityState !== "visible") {
        authResumeRequested = true;
        return;
      }
      if (client) return;
      if (authResumePromise) {
        authResumeRequested = true;
        return;
      }
      authResumeRequested = false;
      authResumePromise = authDisposePromise
        .then(async () => {
          if (client || document.visibilityState !== "visible") return;
          if (!createAuthClient()) return;
          await bindAuthClient();
        })
        .finally(() => {
          authResumePromise = null;
          const shouldResumeAgain = authResumeRequested &&
            document.visibilityState === "visible" && !client;
          authResumeRequested = false;
          if (shouldResumeAgain) restoreAuthForActivePage();
        });
    };
    const handleAuthPageVisibility = () => {
      if (document.visibilityState === "hidden") disposeAuthForInactivePage();
      else if (document.visibilityState === "visible") restoreAuthForActivePage();
    };

    createAuthClient();
    bindAuthClient();
    document.addEventListener("visibilitychange", handleAuthPageVisibility);
    window.addEventListener("pagehide", disposeAuthForInactivePage);
    window.addEventListener("pageshow", (event) => {
      if (event.persisted || document.visibilityState === "visible") restoreAuthForActivePage();
    });
    new MutationObserver(() => applyCopy()).observe(document.documentElement, {
      attributes: true, attributeFilter: ["lang"]
    });
    applyCopy();
    const params = new URLSearchParams(window.location.search);
    if (params.get("profile") === "1") {
      // The coin-game leaderboard can link here to open the existing account dialog.
      window.history.replaceState(null, "", window.location.pathname + window.location.hash);
      window.setTimeout(openModal, 0);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();