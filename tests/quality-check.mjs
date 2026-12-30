import { readdir, readFile, stat, mkdtemp, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const warnings = [];
const htmlFiles = [];
const sourceFiles = [];

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if ([".git", "node_modules", ".next", "dist"].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else if (entry.isFile()) {
      if (entry.name.endsWith(".html")) htmlFiles.push(full);
      if (/\.(?:js|mjs|cjs)$/.test(entry.name)) sourceFiles.push(full);
    }
  }
}
function rel(file) { return path.relative(root, file).split(path.sep).join("/"); }
function checkJs(source, label, tempDir) {
  const file = path.join(tempDir, "check-" + Math.random().toString(36).slice(2) + ".js");
  return writeFile(file, source, "utf8").then(() => {
    const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
    if (result.status !== 0) errors.push("JavaScript syntax: " + label + "\n" + (result.stderr || result.stdout).trim());
  });
}
function extractKeys(text, marker, locale) {
  const markerAt = text.indexOf(marker);
  if (markerAt < 0) return [];
  let start = text.indexOf(locale + ": {", markerAt);
  if (start < 0 || text.indexOf("};", markerAt) < start) return [];
  start = text.indexOf("{", start);
  let depth = 0, quote = "", escape = false, end = -1;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      if (escape) escape = false;
      else if (ch === "\\") escape = true;
      else if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") { quote = ch; continue; }
    if (ch === "{") depth++;
    else if (ch === "}" && --depth === 0) { end = i; break; }
  }
  if (end < 0) return [];
  const body = text.slice(start + 1, end);
  return [...body.matchAll(/^\s{2,8}(?:["']?)([A-Za-z][A-Za-z0-9_]*)["']?\s*:/gm)].map(m => m[1]);
}
function extractAssignedKeys(text, assignment) {
  const at = text.indexOf(assignment);
  if (at < 0) return [];
  const start = text.indexOf("{", at);
  let depth = 0, quote = "", escape = false, end = -1;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      if (escape) escape = false;
      else if (ch === "\\") escape = true;
      else if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") { quote = ch; continue; }
    if (ch === "{") depth++;
    else if (ch === "}" && --depth === 0) { end = i; break; }
  }
  if (end < 0) return [];
  const body = text.slice(start + 1, end);
  return [...body.matchAll(/^\s{2,8}(?:["']?)([A-Za-z][A-Za-z0-9_]*)["']?\s*:/gm)].map(m => m[1]);
}
function resolveLocalPath(urlPath) {
  let target = decodeURIComponent(urlPath.split("?")[0].split("#")[0]);
  if (!target || target === "/") target = "/index.html";
  const candidate = path.join(root, target.replace(/^\/+/, ""));
  return candidate;
}
await walk(root);
const tempDir = await mkdtemp(path.join(os.tmpdir(), "friendquiz-check-"));
try {
  for (const file of sourceFiles) {
    const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
    if (result.status !== 0) errors.push("JavaScript syntax: " + rel(file) + "\n" + (result.stderr || result.stdout).trim());
  }
  for (const file of htmlFiles) {
    const html = await readFile(file, "utf8");
    const idCounts = new Map();
    for (const match of html.matchAll(/\bid=["']([^"']+)["']/gi)) idCounts.set(match[1], (idCounts.get(match[1]) || 0) + 1);
    for (const [id, count] of idCounts) if (count > 1) errors.push(rel(file) + ": duplicate id '" + id + "' (" + count + ")");
    if (!/<meta\s+name=["']viewport["']/i.test(html)) warnings.push(rel(file) + ": missing viewport meta");
    for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      const attrs = match[1] || "";
      if (/\bsrc\s*=|application\/(?:ld\+json|json)|text\/template/i.test(attrs)) continue;
      await checkJs(match[2], rel(file) + " inline script", tempDir);
    }
    for (const match of html.matchAll(/\b(?:href|src)=["']([^"']+)["']/gi)) {
      const ref = match[1].trim();
      if (!ref || /^(?:https?:|mailto:|tel:|data:|javascript:|#|\/\/)/i.test(ref)) continue;
      let targetUrl;
      try { targetUrl = new URL(ref, "https://local.test/" + rel(file)); } catch { continue; }
      const target = resolveLocalPath(targetUrl.pathname);
      let exists = false;
      try { exists = (await stat(target)).isFile(); } catch {}
      if (!exists) {
        try { exists = (await stat(path.join(target, "index.html"))).isFile(); } catch {}
      }
      if (!exists) warnings.push(rel(file) + ": unresolved local reference " + ref);
    }
  }

  // Check that every published HTML page is reachable through ordinary internal links.
  const routeToHtml = new Map();
  const htmlToRoute = new Map();
  for (const file of htmlFiles) {
    const relative = rel(file);
    const route = relative === "index.html" ? "/" :
      relative.endsWith("/index.html") ? "/" + relative.slice(0, -"index.html".length) :
      "/" + relative;
    routeToHtml.set(route, file);
    htmlToRoute.set(file, route);
  }
  const routeEdges = new Map();
  for (const file of htmlFiles) {
    const html = await readFile(file, "utf8");
    const route = htmlToRoute.get(file);
    const edges = new Set();
    for (const match of html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>/gi)) {
      const href = match[1].trim();
      if (!href || href.startsWith("//") || /^(?:mailto:|tel:|data:|javascript:|#)/i.test(href)) continue;
      let target;
      try { target = new URL(href, "https://local.test" + route); } catch { continue; }
      if (!["https://local.test", "https://friendquiz.ir", "https://www.friendquiz.ir"].includes(target.origin)) continue;
      let targetRoute = target.pathname;
      if (!targetRoute.endsWith("/") && path.extname(targetRoute) === "") targetRoute += "/";
      if (routeToHtml.has(targetRoute)) edges.add(targetRoute);
    }
    routeEdges.set(route, edges);
  }
  const reached = new Set(["/", "/en/", "/de/", "/es/"]);
  const queue = [...reached];
  while (queue.length) {
    const current = queue.shift();
    for (const next of routeEdges.get(current) || []) {
      if (!reached.has(next)) { reached.add(next); queue.push(next); }
    }
  }
  const orphanPages = [...routeToHtml.keys()]
    .filter((route) => route !== "/404.html" && !reached.has(route))
    .sort();
  if (orphanPages.length) {
    errors.push("Published HTML pages are not reachable from a language homepage: " + orphanPages.join(", "));
  }

  const home = await readFile(path.join(root, "index.html"), "utf8");

  // Profile avatar photos must remain constrained to the fixed circular avatar frames.
  const profileClient = await readFile(path.join(root, "assets/js/profile.js"), "utf8");
  const profileCss = await readFile(path.join(root, "assets/css/profile.css"), "utf8");
  for (const token of [
    ".fq-profile-avatar > img,",
    ".profile-avatar > img",
    "overflow:hidden",
    "max-width:100% !important",
    "max-height:100% !important",
    "object-fit:cover !important"
  ]) {
    if (!profileCss.includes(token)) errors.push("Profile avatar CSS is missing image containment: " + token);
  }
  for (const token of [
    'image.style.position = "absolute"',
    'image.style.width = "100%"',
    'image.style.height = "100%"',
    'image.style.objectFit = "cover"'
  ]) {
    if (!profileClient.includes(token)) errors.push("Profile avatar client is missing image bounds: " + token);
  }
  for (const file of ["index.html", "en/index.html", "de/index.html", "es/index.html"]) {
    const html = await readFile(path.join(root, file), "utf8");
    if (!html.includes("/assets/css/profile.css?v=3")) errors.push(file + ": profile stylesheet cache version is stale.");
    if (!html.includes("/assets/js/profile.js?v=8")) errors.push(file + ": profile script cache version is stale.");
  }
  for (const lang of ["fa", "en", "de"]) {
    if (!extractKeys(home, "const COPY = {", lang).length) errors.push("Could not read COPY." + lang);
    if (!extractKeys(home, "const PAGE_COPY = {", lang).length) errors.push("Could not read PAGE_COPY." + lang);
  }
  const baseCopy = extractKeys(home, "const COPY = {", "fa");
  const esCopy = extractAssignedKeys(home, "COPY.es = {");
  if (home.slice(home.indexOf("COPY.es = {"), home.indexOf("PAGE_COPY.es = {")).includes("privacyLink")) esCopy.push("privacyLink");
  const basePage = extractKeys(home, "const PAGE_COPY = {", "fa");
  const esPage = extractAssignedKeys(home, "PAGE_COPY.es = {");
  for (const key of baseCopy) if (!esCopy.includes(key)) errors.push("Spanish COPY missing: " + key);
  for (const key of basePage) if (!esPage.includes(key)) errors.push("Spanish PAGE_COPY missing: " + key);

  if (/COPY\.fa\[key\]|PAGE_COPY\.fa\[key\]/.test(home.slice(home.indexOf("function t(key)"), home.indexOf("// Localised numbers")))) {
    errors.push("Translator still falls back to Persian for missing strings.");
  }

  const sitemap = await readFile(path.join(root, "sitemap.xml"), "utf8");
  if (!sitemap.includes("https://friendquiz.ir/games/snakes-and-ladders/")) errors.push("Sitemap is missing the Snakes & Ladders page.");
  for (const match of sitemap.matchAll(/<loc>(https:\/\/friendquiz\.ir([^<]*))<\/loc>/g)) {
    const localPath = match[2] || "/";
    const target = resolveLocalPath(localPath);
    let exists = false;
    try { exists = (await stat(target)).isFile(); } catch {}
    if (!exists) {
      try { exists = (await stat(path.join(target, "index.html"))).isFile(); } catch {}
    }
    if (!exists) errors.push("Sitemap URL has no matching file: " + match[1]);
  }

  for (const file of ["custom-quiz/index.html", "en/custom-quiz/index.html", "de/custom-quiz/index.html", "es/custom-quiz/index.html"]) {
    try {
      const html = await readFile(path.join(root, file), "utf8");
      if (!/<meta\s+name=["']robots["']\s+content=["'][^"']*noindex/i.test(html)) errors.push(file + ": custom quiz info page must remain noindex until checkout is live.");
    } catch { errors.push("Missing expected custom quiz page: " + file); }
  }

  // FQ Helper must remain visible, keep chat history locally, and avoid paid calls by default.
  const reviewConfig = await readFile(path.join(root, "reviews-config.js"), "utf8");
  if (!/fqHelperEnabled:\s*true/.test(reviewConfig)) {
    errors.push("FQ Helper must be visible.");
  }
  if (!/fqHelperAiEnabled:\s*false/.test(reviewConfig)) {
    errors.push("Metered AI calls must remain off until an authorized adult configures and approves them.");
  }

  const helperClient = await readFile(path.join(root, "assets/js/fq-helper.js"), "utf8");
  const helperGuard = helperClient.indexOf("if(CONFIG.fqHelperEnabled !== true) return;");
  const helperLauncher = helperClient.indexOf('document.body.appendChild(launcher)');
  if (helperGuard < 0 || (helperLauncher >= 0 && helperGuard > helperLauncher)) {
    errors.push("FQ Helper must check its public feature flag before creating a chat launcher.");
  }
  for (const token of [
    "function localAnswer(question,history=[])",
    "const MAX_STORED_MESSAGES=500;",
    "const MODEL_CONTEXT_MESSAGES=30;",
    "const LEGACY_HISTORY_KEY=",
    "if(CONFIG.fqHelperAiEnabled !== true)",
    "priorAssistant",
    "fqHelperChatHistoryV1",
    "activeRequestController",
    "requestSequence",
    "AbortController",
    "signal:controller.signal",
    "cancelPendingRequest();messages=[];",
    "timeout:",
    "offline:",
    "unavailable:"
  ]) {
    if (!helperClient.includes(token)) errors.push("FQ Helper daily chat is missing: " + token);
  }
  const helperCss = await readFile(path.join(root, "assets/css/fq-helper.css"), "utf8");
  if (!helperCss.includes(".fq-day-divider")) {
    errors.push("FQ Helper daily conversation date separators are missing.");
  }
  const helperFunction = await readFile(path.join(root, "supabase/functions/fq-helper/index.ts"), "utf8");
  for (const token of [
    ".slice(-30)",
    "everyday conversation",
    '"gpt-6.2-sol"',
    "function reasoningEffort(messages:any[])",
    'reasoning:{effort}',
    "maxOutputTokens=effort",
    "remainingChars=18000",
    "AbortSignal.timeout(45000)",
    "store:false",
    'Deno.env.get("FQ_HELPER_WEB_SEARCH")==="true"',
    "url_citation",
    "age-appropriate for teenagers",
    "latest.length>900",
    'Deno.env.get("OPENAI_API_KEY")'
  ]) {
    if (!helperFunction.includes(token)) errors.push("FQ Helper server is missing: " + token);
  }
  const reasoningStart = helperFunction.indexOf("function reasoningEffort");
  const corsStart = helperFunction.indexOf("function cors", reasoningStart);
  const reasoningSource = reasoningStart >= 0 && corsStart > reasoningStart
    ? helperFunction.slice(reasoningStart, corsStart) : "";
  if (!reasoningSource || /چرا|\bwhy\b|\bwarum\b|por qué/i.test(reasoningSource)) {
    errors.push("FQ Helper must reserve high reasoning for clearly complex requests, not generic why-questions.");
  }
  const quotaCall = helperFunction.indexOf("/rest/v1/rpc/consume_fq_helper_rate_limit");
  const apiSecretCheck = helperFunction.indexOf('const key=Deno.env.get("OPENAI_API_KEY")');
  if (apiSecretCheck < 0 || quotaCall < 0 || apiSecretCheck > quotaCall) {
    errors.push("FQ Helper must check server AI configuration before consuming the user's quota.");
  }
  if (/OPENAI_API_KEY/.test(helperClient)) {
    errors.push("OpenAI API secrets must never appear in the browser client.");
  }

  // Verify that all home-page language descriptions match the four shipped locales.
  for (const file of ["index.html", "en/index.html", "de/index.html", "es/index.html"]) {
    const html = await readFile(path.join(root, file), "utf8");
    if (/supports Persian, English and German\.|unterstützt Persisch, Englisch und Deutsch\.|از سه زبان فارسی، انگلیسی و آلمانی پشتیبانی می‌کند/i.test(html)) {
      errors.push(file + ": stale three-language description remains.");
    }
  }

  // Check that SQL keeps direct table access closed and server-only quota calls restricted.
  const coinSql = await readFile(path.join(root, "supabase/fq-coin-leaderboard.sql"), "utf8");
  for (const token of [
    "alter table public.fq_coin_scores enable row level security",
    "revoke all on table public.fq_coin_scores from anon, authenticated",
    "grant execute on function public.collect_fq_coin() to authenticated",
    'returns table("position" bigint'
  ]) {
    if (!coinSql.toLowerCase().includes(token.toLowerCase())) errors.push("FQ Coin SQL missing security requirement: " + token);
  }
  // Email password recovery uses Supabase's verified recovery event and updateUser flow.
  for (const token of [
    "client.auth.resetPasswordForEmail(email)",
    'event === "PASSWORD_RECOVERY"',
    "async function requestPasswordReset(event)",
    "async function updateRecoveredPassword(event)",
    "function showRecoveryPanel()",
    'id="fqResetRequestForm"',
    'id="fqRecoveryForm"',
    'id="fqForgotPassword"',
    "recoveryPending"
  ]) {
    if (!profileClient.includes(token)) errors.push("Profile password recovery is missing: " + token);
  }
  const recoveryCopyKeys = [
    "forgotPassword", "resetRequestTitle", "resetRequestIntro", "resetEmail",
    "sendResetLink", "resetSent", "resetBack", "recoveryReady", "newPassword",
    "savePassword", "passwordUpdated", "emailOnlyRecovery"
  ];
  for (const lang of ["fa", "en", "de", "es"]) {
    const start = profileClient.indexOf("    " + lang + ": {", profileClient.indexOf("const COPY"));
    const end = lang === "es"
      ? profileClient.indexOf("\n    }\n  };", start)
      : profileClient.indexOf("\n    },", start);
    const block = start >= 0 && end > start ? profileClient.slice(start, end) : "";
    for (const key of recoveryCopyKeys) {
      if (!new RegExp("\\b" + key + "\\s*:").test(block)) {
        errors.push("Profile recovery translation missing: " + lang + "." + key);
      }
    }
  }

  const coinClient = await readFile(path.join(root, "assets/js/fq-coin.js"), "utf8");
  for (const token of [
    "let pendingCoins = 0;",
    'client.rpc("collect_fq_coins"',
    "async function confirmPendingCoins()",
    "batchRequestPending",
    "batchDailyLimit"
  ]) {
    if (!coinClient.includes(token)) errors.push("FQ Coin batch confirmation is missing: " + token);
  }
  if (coinClient.includes('client.rpc("collect_fq_coin")')) {
    errors.push("FQ Coin must not send one server request for every tap.");
  }

  const coinBatchSql = await readFile(path.join(root, "supabase/migrations/20261223_fq_coin_batch_claims.sql"), "utf8");
  for (const token of [
    "public.collect_fq_coins(p_requested_count integer)",
    "p_requested_count > 500",
    "daily_earned_count",
    "for update",
    "revoke all on function public.collect_fq_coins(integer) from public, anon, authenticated",
    "grant execute on function public.collect_fq_coins(integer) to authenticated"
  ]) {
    if (!coinBatchSql.toLowerCase().includes(token.toLowerCase())) errors.push("FQ Coin batch SQL missing security requirement: " + token);
  }
  for (const file of ["games/friend-coin/index.html", "en/games/friend-coin/index.html", "de/games/friend-coin/index.html", "es/games/friend-coin/index.html"]) {
    const html = await readFile(path.join(root, file), "utf8");
    if (!html.includes("/assets/css/fq-coin-batch.css?v=1") || !html.includes("/assets/js/fq-coin.js?v=2")) {
      errors.push(file + ": batch UI stylesheet or updated script version is missing.");
    }
  }

  const helperSql = await readFile(path.join(root, "supabase/migrations/20261223_fq_helper_daily_quota.sql"), "utf8");
  if (!/set search_path\s*=\s*''/i.test(helperSql) ||
      !/grant execute on function public\.consume_fq_helper_rate_limit\(text,integer,integer,integer\) to service_role/i.test(helperSql) ||
      !/drop function if exists public\.consume_fq_helper_rate_limit\(text,integer,integer\)/i.test(helperSql)) {
    errors.push("FQ Helper quota migration is missing hardened search_path, overload cleanup, or service-only execute grant.");
  }

  // Site-wide SEO integrity: every indexable HTML page must have core metadata and appear in the sitemap.
  const normalizeSeoUrl = (value) => String(value || "").replace(/\/+$/, "");
  const sitemapLocations = [...sitemap.matchAll(/<loc>(https:\/\/friendquiz\.ir[^<]*)<\/loc>/gi)]
    .map((match) => match[1].trim());
  const sitemapSet = new Set(sitemapLocations.map(normalizeSeoUrl));
  if (sitemapSet.size !== sitemapLocations.length) errors.push("Sitemap contains duplicate URLs.");
  if (!/Sitemap:\s*https:\/\/friendquiz\.ir\/sitemap\.xml/i.test(await readFile(path.join(root, "robots.txt"), "utf8"))) {
    errors.push("robots.txt must declare the public sitemap URL.");
  }
  for (const file of htmlFiles) {
    const html = await readFile(file, "utf8");
    const page = rel(file);
    const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.replace(/<[^>]*>/g, "").trim() || "";
    const lang = html.match(/<html\b[^>]*\blang=["']([^"']+)["']/i)?.[1] || "";
    const descriptionTag = html.match(/<meta\b(?=[^>]*\bname=["']description["'])[^>]*>/i)?.[0] || "";
    const descriptionMatch = descriptionTag.match(/\bcontent=(?:"([^"]*)"|'([^']*)')/i);
    const description = (descriptionMatch?.[1] ?? descriptionMatch?.[2] ?? "").trim();
    const canonicalTag = html.match(/<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>/i)?.[0] || "";
    const canonical = canonicalTag.match(/\bhref=["']([^"']+)["']/i)?.[1] || "";
    const robotsTag = html.match(/<meta\b(?=[^>]*\bname=["']robots["'])[^>]*>/i)?.[0] || "";
    const isNoindex = /\bnoindex\b/i.test(robotsTag);
    if (!title) errors.push(page + ": missing or empty title.");
    if (page === "404.html") {
      if (!isNoindex) errors.push("404.html must remain noindex.");
      if (sitemapSet.has("https://friendquiz.ir/404.html")) errors.push("404.html must not be listed in sitemap.xml.");
      continue;
    }
    if (!description) errors.push(page + ": missing or empty meta description.");
    if (!["fa", "en", "de", "es"].includes(lang)) errors.push(page + ": missing or unsupported html lang attribute.");
    if (!canonical || !/^https:\/\/friendquiz\.ir\//i.test(canonical)) errors.push(page + ": missing or invalid FriendQuiz canonical URL.");
    else if (isNoindex && sitemapSet.has(normalizeSeoUrl(canonical))) errors.push(page + ": noindex page must not be listed in sitemap.xml.");
    else if (!isNoindex && !sitemapSet.has(normalizeSeoUrl(canonical))) errors.push(page + ": indexable page canonical is missing from sitemap.xml.");
    for (const schemaMatch of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      if (!/type=["']application\/ld\+json["']/i.test(schemaMatch[1] || "")) continue;
      try { JSON.parse(schemaMatch[2]); }
      catch { errors.push(page + ": invalid JSON-LD structured data."); }
    }
  }

  // Social metadata should be complete and self-consistent on every public HTML page.
  function metaContent(html, attribute, value) {
    for (const match of html.matchAll(/<meta\\b[^>]*>/gi)) {
      const tag = match[0];
      const descriptor = tag.match(new RegExp("\\\\b" + attribute + "=[\\\\"\\\']([^\\\\"\\\']+)[\\\\"\\\']", "i"))?.[1];
      if (descriptor !== value) continue;
      return (tag.match(/\\\\bcontent=["\\\']([^"\\\']*)["\\\']/i)?.[1] || "").trim();
    }
    return "";
  }
  for (const file of htmlFiles) {
    const html = await readFile(file, "utf8");
    const page = rel(file);
    if (page === "404.html") continue;
    const canonicalTag = html.match(/<link\\\\b(?=[^>]*\\\\brel=["\\\']canonical["\\\'])[^>]*>/i)?.[0] || "";
    const canonical = canonicalTag.match(/\\\\bhref=["\\\']([^"\\\']+)["\\\']/i)?.[1] || "";
    const ogTitle = metaContent(html, "property", "og:title");
    const ogDescription = metaContent(html, "property", "og:description");
    const ogUrl = metaContent(html, "property", "og:url");
    const ogImage = metaContent(html, "property", "og:image");
    const twitterCard = metaContent(html, "name", "twitter:card");
    const twitterTitle = metaContent(html, "name", "twitter:title");
    const twitterDescription = metaContent(html, "name", "twitter:description");
    const twitterImage = metaContent(html, "name", "twitter:image");
    if (!ogTitle || !ogDescription || !ogUrl || !ogImage) errors.push(page + ": missing Open Graph title, description, URL, or image metadata.");
    if (canonical && ogUrl && ogUrl.replace(/\\\\/$/, "") !== canonical.replace(/\\\\/$/, "")) errors.push(page + ": Open Graph URL must match the canonical URL.");
    if (!twitterCard || !twitterTitle || !twitterDescription || !twitterImage) errors.push(page + ": missing Twitter Card metadata.");
    if (ogImage && !/^https:\\\\/\\\\/[^\\\\s]+/i.test(ogImage)) errors.push(page + ": Open Graph image must be an absolute HTTPS URL.");
    if (twitterImage && !/^https:\\\\/\\\\/[^\\\\s]+/i.test(twitterImage)) errors.push(page + ": Twitter image must be an absolute HTTPS URL.");
  }

  // Account switches must not show stale FQ Coin balances, leaderboard rows, or batch responses.");
    const tag = html.match(new RegExp("<meta\\b(?=[^>]*\\b" + attribute + "=[\\\'\\\"]" + escaped + "[\\\'\\\"])[^>]*>", "i"))?.[0] || "";
    const content = tag.match(/\\bcontent=(?:"([^"]*)"|'([^']*)')/i);
    return (content?.[1] ?? content?.[2] ?? "").trim();
  }
  for (const file of htmlFiles) {
    const html = await readFile(file, "utf8");
    const page = rel(file);
    if (page === "404.html") continue;
    const canonicalTag = html.match(/<link\\b(?=[^>]*\\brel=["']canonical["'])[^>]*>/i)?.[0] || "";
    const canonical = canonicalTag.match(/\\bhref=["']([^"']+)["']/i)?.[1] || "";
    const ogTitle = metaContent(html, "property", "og:title");
    const ogDescription = metaContent(html, "property", "og:description");
    const ogUrl = metaContent(html, "property", "og:url");
    const ogImage = metaContent(html, "property", "og:image");
    const twitterCard = metaContent(html, "name", "twitter:card");
    const twitterTitle = metaContent(html, "name", "twitter:title");
    const twitterDescription = metaContent(html, "name", "twitter:description");
    const twitterImage = metaContent(html, "name", "twitter:image");
    if (!ogTitle || !ogDescription || !ogUrl || !ogImage) {
      errors.push(page + ": missing Open Graph title, description, URL, or image metadata.");
    }
    if (canonical && ogUrl && ogUrl.replace(/\\/$/, "") !== canonical.replace(/\\/$/, "")) {
      errors.push(page + ": Open Graph URL must match the canonical URL.");
    }
    if (!twitterCard || !twitterTitle || !twitterDescription || !twitterImage) {
      errors.push(page + ": missing Twitter Card metadata.");
    }
    if (ogImage && !/^https:\\/\\/[^\\s]+/i.test(ogImage)) {
      errors.push(page + ": Open Graph image must be an absolute HTTPS URL.");
    }
    if (twitterImage && !/^https:\\/\\/[^\\s]+/i.test(twitterImage)) {
      errors.push(page + ": Twitter image must be an absolute HTTPS URL.");
    }
  }

  // Account switches must not show stale FQ Coin balances, leaderboard rows, or batch responses.
  const coinRaceSource = await readFile(path.join(root, "assets/js/fq-coin.js"), "utf8");
  for (const token of [
    "let authRequestVersion = 0;",
    "let balanceRequestSequence = 0;",
    "const requestVersion = authRequestVersion;",
    "const requestUserId = accountUser.id;",
    "balance = nextUser ? 0 : readBalance();",
    "const requestId = ++balanceRequestSequence;",
    "requestId === balanceRequestSequence",
    "if (!isCurrentRequest()) return;",
    "if (!isCurrentUser()) return;"
  ]) {
    if (!coinRaceSource.includes(token)) errors.push("FQ Coin account-switch race protection is missing: " + token);
  }

  // Localized privacy pages must be linked from their own homepage and survive language switching.
  const privacyHomes = { en: "/en/privacy/", de: "/de/privacy/", es: "/es/privacy/" };
  for (const [locale, expectedPath] of Object.entries(privacyHomes)) {
    const html = await readFile(path.join(root, locale, "index.html"), "utf8");
    const link = html.match(/<a\b(?=[^>]*data-i18n=["']privacyLink["'])[^>]*>/i)?.[0] || "";
    const href = link.match(/\bhref=["']([^"']+)["']/i)?.[1] || "";
    if (href !== expectedPath) errors.push(locale + ": privacy footer must link to " + expectedPath + ".");
  }
  const localizedLinkSource = await readFile(path.join(root, "index.html"), "utf8");
  if (!localizedLinkSource.includes('else if (path === "/privacy/") localized = lang === "fa" ? path : "/" + lang + path;')) {
    errors.push("Privacy links must follow the currently selected site language.");
  }

  // Distinct locale metadata: German FQ Coin must not duplicate the English page title.
  const englishCoin = await readFile(path.join(root, "en/games/friend-coin/index.html"), "utf8");
  const germanCoin = await readFile(path.join(root, "de/games/friend-coin/index.html"), "utf8");
  const extractTitle = (html) => html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() || "";
  const englishCoinTitle = extractTitle(englishCoin);
  const germanCoinTitle = extractTitle(germanCoin);
  if (!germanCoinTitle || germanCoinTitle === englishCoinTitle) {
    errors.push("German FQ Coin page title must be localized and unique.");
  }

  // Heading levels on Snakes & Ladders must not skip a level.
  const snakesHeadings = await readFile(path.join(root, "games/snakes-and-ladders/index.html"), "utf8");
  const headingLevels = [...snakesHeadings.matchAll(/<h([1-6])\b/gi)].map((match) => Number(match[1]));
  for (let i = 1; i < headingLevels.length; i += 1) {
    if (headingLevels[i] > headingLevels[i - 1] + 1) {
      errors.push("Snakes & Ladders heading hierarchy skips from H" + headingLevels[i - 1] + " to H" + headingLevels[i] + ".");
      break;
    }
  }

  // Targeted regression checks for accessibility, language formatting, and truthful feature status.
  const dailyActivities = await readFile(path.join(root, "assets/js/daily-activities.js"), "utf8");
  for (const token of ["function formatActivityDate(date, locale)", "en-US-u-ca-gregory", "de-DE-u-ca-gregory", "es-ES-u-ca-gregory", 'timeZone:"Asia/Tehran"']) {
    if (!dailyActivities.includes(token)) errors.push("Daily activity date localization is missing: " + token);
  }

  const helperClientUpgrade = await readFile(path.join(root, "assets/js/fq-helper.js"), "utf8");
  for (const token of [
    'launcher.setAttribute("aria-controls","fq-helper-panel")',
    'launcher.setAttribute("aria-label","FQ CHAT")',
    'aria-labelledby","fq-helper-title'
  ]) {
    if (!helperClientUpgrade.includes(token)) errors.push("FQ Helper accessible launcher/dialog relationship is missing: " + token);
  }
  const helperResponsiveCssUpgrade = await readFile(path.join(root, "assets/css/fq-helper.css"), "utf8");
  if (!helperResponsiveCssUpgrade.includes("right:2px") || !helperResponsiveCssUpgrade.includes("max-height:calc(100dvh - 100px")) {
    errors.push("FQ Helper badge and mobile panel must fit short and narrow viewports.");
  }

  for (const page of ["index.html", "en/index.html", "de/index.html", "es/index.html"]) {
    const html = await readFile(path.join(root, page), "utf8");
    if (!html.includes("background:#d92f70") || !html.includes("background:#c91d5b") ||
        !html.includes(".credentials-cta:focus-visible")) {
      errors.push(page + ": credential CTA requires accessible colors and visible focus.");
    }
  }

  const customQuizPages = ["custom-quiz/index.html", "en/custom-quiz/index.html", "de/custom-quiz/index.html", "es/custom-quiz/index.html"];
  const obsoleteCustomQuizClaims = [
    "بعد آزمون را با لینک اختصاصی برای دوستانت بفرست.",
    "Then share your custom quiz with friends using its own link.",
    "Teile dein Quiz anschließend über einen eigenen Link mit deinen Freunden.",
    "comparte el test con tus amigos mediante un enlace personalizado."
  ];
  for (const page of customQuizPages) {
    const html = await readFile(path.join(root, page), "utf8");
    if (!html.includes("price-note")) errors.push(page + ": proposal-only price notice is missing.");
    if (obsoleteCustomQuizClaims.some((claim) => html.includes(claim))) {
      errors.push(page + ": custom quiz must not claim public share links are currently available.");
    }
    if (!/<meta\s+name=["']robots["']\s+content=["'][^"']*noindex/i.test(html)) {
      errors.push(page + ": custom quiz information pages must remain noindex until publication is ready.");
    }
  }

  const snakesPage = await readFile(path.join(root, "games/snakes-and-ladders/index.html"), "utf8");
  for (const token of ['"description":', 'setMeta(\'meta[property="og:description"]\'', 'setMeta(\'meta[name="twitter:description"]\'']) {
    if (!snakesPage.includes(token)) errors.push("Snakes & Ladders localized social metadata is missing: " + token);
  }
  if (/مجازات|تحقیرآمیز|اجباری/.test(snakesPage)) {
    errors.push("Snakes & Ladders challenge copy must remain respectful, optional, and non-punitive.");
  }

  const fortuneScript = await readFile(path.join(root, "fortune/fortune.js"), "utf8");
  if (!fortuneScript.includes("description:") || !fortuneScript.includes('description.content=tr("description")')) {
    errors.push("Fortune page needs localized search descriptions separate from the subtitle.");
  }

  const reviewGrants = await readFile(path.join(root, "supabase/migrations/20261230040205_friendquiz_reviews_api_grants.sql"), "utf8");
  for (const token of [
    "GRANT SELECT ON TABLE public.friendquiz_reviews TO anon, authenticated;",
    "GRANT INSERT ON TABLE public.friendquiz_reviews TO authenticated;"
  ]) {
    if (!reviewGrants.includes(token)) errors.push("Review API migration is missing least-privilege grant: " + token);
  }
  if (/GRANT\s+(?:INSERT|UPDATE|DELETE)\s+ON\s+TABLE\s+public\.friendquiz_reviews\s+TO\s+anon/i.test(reviewGrants) ||
      /GRANT\s+(?:UPDATE|DELETE)\s+ON\s+TABLE\s+public\.friendquiz_reviews\s+TO\s+authenticated/i.test(reviewGrants)) {
    errors.push("Review API migration must not grant anonymous writes or authenticated updates/deletes.");
  }

  // Independent locale routes must match their canonical, hreflang and HTML language.
  for (const [prefix, paths] of [
    ["fortune", ["fortune/index.html", "en/fortune/index.html", "de/fortune/index.html", "es/fortune/index.html"]],
    ["snakes", ["games/snakes-and-ladders/index.html", "en/games/snakes-and-ladders/index.html", "de/games/snakes-and-ladders/index.html", "es/games/snakes-and-ladders/index.html"]]
  ]) {
    for (const [i, page] of paths.entries()) {
      const html = await readFile(path.join(root, page), "utf8");
      const locale = ["fa", "en", "de", "es"][i];
      const route = prefix === "fortune"
        ? (locale === "fa" ? "/fortune/" : "/" + locale + "/fortune/")
        : (locale === "fa" ? "/games/snakes-and-ladders/" : "/" + locale + "/games/snakes-and-ladders/");
      if (!html.includes('<html lang="' + locale + '"')) errors.push(page + ": HTML language must match its locale route.");
      if (!html.includes('rel="canonical" href="https://friendquiz.ir' + route + '"')) errors.push(page + ": canonical URL must match its locale route.");
      for (const alternate of ["fa", "en", "de", "es", "x-default"]) {
        const altRoute = prefix === "fortune"
          ? (alternate === "fa" || alternate === "x-default" ? "/fortune/" : "/" + alternate + "/fortune/")
          : (alternate === "fa" || alternate === "x-default" ? "/games/snakes-and-ladders/" : "/" + alternate + "/games/snakes-and-ladders/");
        if (!html.includes('hreflang="' + alternate + '" href="https://friendquiz.ir' + altRoute + '"')) {
          errors.push(page + ": missing or incorrect hreflang " + alternate + ".");
        }
      }
    }
  }

  // Keep the landing pages light: profile/auth assets load only after a user asks for account features.
  function hasDeferredScript(html, sourceMarker) {
    const sourceIndex = html.indexOf(sourceMarker);
    if (sourceIndex < 0) return false;
    const tagStart = html.lastIndexOf("<script", sourceIndex);
    const tagEnd = html.indexOf(">", sourceIndex);
    if (tagStart < 0 || tagEnd < 0) return false;
    return html.slice(tagStart, tagEnd + 1).includes(" defer");
  }
  for (const page of ["index.html", "en/index.html", "de/index.html", "es/index.html"]) {
    const html = await readFile(path.join(root, page), "utf8");
    for (const source of ["/assets/js/daily-activities.js?v=20261216-es365fix", "/assets/js/fq-helper.js?v=20261229-5"]) {
      if (!hasDeferredScript(html, source)) errors.push(page + ": expected deferred script " + source + ".");
    }
    if (html.includes('src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"') ||
        html.includes('src="/assets/js/profile.js?v=8"')) {
      errors.push(page + ": Supabase SDK and profile.js must not load before the user opens account features.");
    }
    for (const marker of [
      "async function ensureProfileModule()",
      'loadProfileAsset("style", "/assets/css/profile.css?v=3")',
      'loadProfileAsset("script", "/assets/js/profile.js?v=8")',
      'loadProfileAsset("script", "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2")'
    ]) {
      if (!html.includes(marker)) errors.push(page + ": lazy profile loader is missing " + marker + ".");
    }
    if (html.includes('rel="stylesheet" href="/assets/css/quiz-mode.css')) {
      errors.push(page + ": quiz-only CSS should not block the normal homepage render.");
    }
    if (!html.includes('css.href = "/assets/css/quiz-mode.css?v=1"') ||
        !html.includes("fq-quiz-styles-loading")) {
      errors.push(page + ": quiz-only CSS needs its guarded conditional loader.");
    }
  }

  for (const page of ["games/friend-coin/index.html", "en/games/friend-coin/index.html", "de/games/friend-coin/index.html", "es/games/friend-coin/index.html"]) {
    const html = await readFile(path.join(root, page), "utf8");
    for (const source of ["@2.120.1", "/assets/js/fq-coin.js?v=2", "/assets/js/fq-helper.js?v=20261229-5"]) {
      if (!hasDeferredScript(html, source)) errors.push(page + ": expected deferred script containing " + source + ".");
    }
  }

  // Auxiliary stylesheets must not block first render; noscript keeps graceful fallback.
  const auxiliaryStylePages = [
    "index.html", "en/index.html", "de/index.html", "es/index.html",
    "games/friend-coin/index.html", "en/games/friend-coin/index.html", "de/games/friend-coin/index.html", "es/games/friend-coin/index.html",
    "fortune/index.html", "en/fortune/index.html", "de/fortune/index.html", "es/fortune/index.html",
    "games/snakes-and-ladders/index.html", "en/games/snakes-and-ladders/index.html", "de/games/snakes-and-ladders/index.html", "es/games/snakes-and-ladders/index.html",
    "custom-quiz/index.html", "en/custom-quiz/index.html", "de/custom-quiz/index.html", "es/custom-quiz/index.html"
  ];
  for (const page of auxiliaryStylePages) {
    const html = await readFile(path.join(root, page), "utf8");
    if (!html.includes('rel="preload" as="style"') || !html.includes("fq-helper.css")) {
      errors.push(page + ": FQ Helper CSS should preload without blocking initial rendering.");
    }
    if (!html.includes("<noscript><link rel=" + '"stylesheet"' + ' href="/assets/css/fq-helper.css')) {
      errors.push(page + ": FQ Helper CSS needs a no-JavaScript fallback.");
    }
  }
  for (const page of ["index.html", "en/index.html", "de/index.html", "es/index.html"]) {
    const html = await readFile(path.join(root, page), "utf8");
    if (html.includes('rel="preload" as="style" href="/assets/css/profile.css') ||
        !html.includes('loadProfileAsset("style", "/assets/css/profile.css?v=3")')) {
      errors.push(page + ": profile CSS should load only when the profile is opened.");
    }
  }

  // Every Academy article exposes at least one source link, with clear disclosure on original game suggestions.
  const academyLanguages = ["", "en/", "de/", "es/"];
  const academySlugs = ["questions-to-know-friend", "friendship-games", "active-listening-friendship", "healthy-friendship"];
  for (const prefix of academyLanguages) {
    for (const slug of academySlugs) {
      const page = prefix + "university/articles/" + slug + "/index.html";
      const html = await readFile(path.join(root, page), "utf8");
      if (!html.includes('id="sources-heading"') ||
          !/href="https:\/\/www\.unicef\.org\/adolescentkit\//i.test(html) &&
          !/href="https:\/\/www\.apa\.org\/topics\/friendship"/i.test(html) &&
          !/href="https:\/\/greatergood\.berkeley\.edu\//i.test(html)) {
        errors.push(page + ": Academy guide must disclose relevant external sources.");
      }
      if (slug === "friendship-games" && !/original|originale|redaktion|redacción|تألیفی|تأليف/i.test(html)) {
        errors.push(page + ": game activity suggestions should be identified as editorial suggestions.");
      }
    }
  }

  // Keep the approved Snakes & Ladders introduction intact.
  const snakes = await readFile(path.join(root, "games/snakes-and-ladders/index.html"), "utf8");
  const approvedSnakesCopy = "برای خانه‌های دلخواه چالش‌های دوستانه، داوطلبانه و بی‌خطر تعیین کن. بازیکنان می‌توانند هر چالش را انجام دهند یا رد کنند. با ۲ تا ۴ بازیکن یا هوش مصنوعی بازی کن.";
  for (const page of ["games/snakes-and-ladders/index.html", "en/games/snakes-and-ladders/index.html", "de/games/snakes-and-ladders/index.html", "es/games/snakes-and-ladders/index.html"]) {
    const html = await readFile(path.join(root, page), "utf8");
    if (!html.includes("const brand=document.querySelector('.brand');if(brand)brand.href=language==='fa'?'/':'/'+language+'/';")) {
      errors.push(page + ": brand link must follow the selected language.");
    }
  }

  if (!snakes.includes(approvedSnakesCopy) ||
      !snakes.includes('"hero":' + JSON.stringify(approvedSnakesCopy)) ||
      /مجازات|تحقیرآمیز|اجباری/.test(snakes)) {
    errors.push("Snakes & Ladders must keep its safe, voluntary Persian introduction and avoid punitive challenge wording.");
  }

  // Guard the localized SEO titles and descriptions improved in this maintenance branch.
  const seoTitlePages = [
    "university/articles/active-listening-friendship/index.html",
    "university/articles/friendship-games/index.html",
    "university/articles/healthy-friendship/index.html",
    "university/articles/questions-to-know-friend/index.html",
    "en/university/articles/active-listening-friendship/index.html",
    "en/university/articles/friendship-games/index.html",
    "en/university/articles/healthy-friendship/index.html",
    "en/university/articles/questions-to-know-friend/index.html",
    "de/university/articles/active-listening-friendship/index.html",
    "de/university/articles/friendship-games/index.html",
    "de/university/articles/healthy-friendship/index.html",
    "de/university/articles/questions-to-know-friend/index.html",
    "de/university/index.html",
    "es/university/articles/healthy-friendship/index.html",
    "es/university/articles/questions-to-know-friend/index.html"
  ];
  for (const page of seoTitlePages) {
    const html = await readFile(path.join(root, page), "utf8");
    const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.replace(/<[^>]*>/g, "").trim() || "";
    if (!title) errors.push(page + ": SEO title is missing.");
    else if ([...title].length > 60) errors.push(page + ": SEO title exceeds 60 characters (" + [...title].length + ").");
  }

  const seoDescriptionPages = [
    "en/university/articles/questions-to-know-friend/index.html",
    "de/university/articles/questions-to-know-friend/index.html",
    "de/custom-quiz/index.html"
  ];
  for (const page of seoDescriptionPages) {
    const html = await readFile(path.join(root, page), "utf8");
    const descriptionTag = html.match(/<meta\b(?=[^>]*\bname=["']description["'])[^>]*>/i)?.[0] || "";
    const descriptionMatch = descriptionTag.match(/\bcontent=(?:"([^"]*)"|'([^']*)')/i);
    const description = (descriptionMatch?.[1] ?? descriptionMatch?.[2] ?? "").trim();
    if (!description) errors.push(page + ": meta description is missing.");
    else if ([...description].length > 160) errors.push(page + ": meta description exceeds 160 characters (" + [...description].length + ").");
  }

  // The visible star glyph must be included in each localized review star's accessible name.
  const homeForAccessibility = await readFile(path.join(root, "index.html"), "utf8");
  for (let rating = 1; rating <= 5; rating += 1) {
    const labelPrefix = "reviewStar" + rating + ":";
    let searchOffset = 0;
    let localizedNames = 0;
    while ((searchOffset = homeForAccessibility.indexOf(labelPrefix, searchOffset)) !== -1) {
      const afterKey = homeForAccessibility.slice(searchOffset + labelPrefix.length).trimStart();
      if (afterKey.startsWith('"★') || afterKey.startsWith("'★")) localizedNames += 1;
      searchOffset += labelPrefix.length;
    }
    if (localizedNames !== 4) {
      errors.push("Review star " + rating + " must have an accessible name containing its visible star glyph in all four languages.");
    }
  }

} finally {
  await rm(tempDir, { recursive: true, force: true });
}
for (const warning of warnings) console.warn("WARN " + warning);
if (errors.length) {
  for (const error of errors) console.error("FAIL " + error);
  console.error("\nFriendQuiz checks failed: " + errors.length + " error(s), " + warnings.length + " warning(s).");
  process.exitCode = 1;
} else {
  console.log("FriendQuiz checks passed across " + htmlFiles.length + " HTML pages and " + sourceFiles.length + " JavaScript files. Warnings: " + warnings.length + ".");
}
