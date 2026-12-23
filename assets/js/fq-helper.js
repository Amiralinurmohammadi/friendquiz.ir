/* FQ Helper — browser chat UI. History is kept only in local browser storage. */
(() => {
"use strict";
const CONFIG=window.FRIENDQUIZ_REVIEW_CONFIG||{};
// The widget stays disabled until the server function and its secrets are configured and tested.
if(CONFIG.fqHelperEnabled !== true) return;
if(window.__FQ_HELPER_INITIALIZED__)return;window.__FQ_HELPER_INITIALIZED__=true;
const HISTORY_KEY="fqHelperChatHistoryV1";
const C={
fa:{launcher:"باز کردن FQ Helper",title:"FQ Helper",subtitle:"راهنمای FriendQuiz",status:"پاسخ‌گوی پرسش‌های سایت",welcome:"سلام! 👋 من FQ Helper هستم. برای استفاده از امکانات FriendQuiz یا حل مشکلات سایت چه کمکی از دستم برمیاد؟",suggestions:["چطور در FriendQuiz ثبت‌نام کنم؟","چطور FQ Coin بگیرم؟","آزمون دوستی چطور کار می‌کند؟","فال دوستی چیست؟","برای مشکل حسابم چه کار کنم؟"],placeholder:"پیامت را بنویس…",send:"ارسال پیام",clear:"پاک‌کردن گفت‌وگو",close:"بستن پنجره",privacy:"رمز عبور، کد تأیید یا اطلاعات پرداختت را اینجا نفرست.",confirm:"گفت‌وگو پاک شود؟",empty:"برای شروع یکی از سؤال‌ها را انتخاب کن یا پیام خودت را بنویس.",missing:"اتصال راهنمای هوشمند هنوز کامل راه‌اندازی نشده است. لطفاً بعداً دوباره امتحان کن.",error:"فعلاً نتوانستم پاسخ بگیرم. اتصال را بررسی کن و کمی بعد دوباره تلاش کن.",long:"پیامت طولانی است؛ لطفاً کوتاه‌تر بنویس.",limit:"تعداد پیام‌ها در مدت کوتاه زیاد شده است. یک دقیقه دیگر دوباره امتحان کن.",sending:"در حال نوشتن پاسخ…"},
en:{launcher:"Open FQ Helper",title:"FQ Helper",subtitle:"FriendQuiz website guide",status:"Website help is available",welcome:"Hi! 👋 I'm FQ Helper. How can I help you use FriendQuiz or solve a website issue?",suggestions:["How do I sign up?","How do I earn FQ Coins?","How does the friendship quiz work?","What is Friendship Fortune?","I have an account issue."],placeholder:"Type your message…",send:"Send message",clear:"Clear conversation",close:"Close chat",privacy:"Never share your password, verification code, or payment details here.",confirm:"Clear this conversation?",empty:"Choose a question to get started, or type your own message.",missing:"The smart-help service has not been fully configured yet. Please try again later.",error:"I couldn't get a reply right now. Check your connection and try again.",long:"Your message is too long. Please shorten it.",limit:"Too many messages in a short time. Please try again in a minute.",sending:"Writing a reply…"},
de:{launcher:"FQ Helper öffnen",title:"FQ Helper",subtitle:"FriendQuiz-Webseitenhilfe",status:"Hilfe ist verfügbar",welcome:"Hallo! 👋 Ich bin FQ Helper. Wie kann ich dir bei FriendQuiz oder bei einem Problem auf der Website helfen?",suggestions:["Wie registriere ich mich?","Wie bekomme ich FQ Coins?","Wie funktioniert das Freundschaftsquiz?","Was ist die Freundschafts-Auskunft?","Ich habe ein Konto-Problem."],placeholder:"Nachricht schreiben…",send:"Nachricht senden",clear:"Unterhaltung löschen",close:"Chat schließen",privacy:"Teile hier niemals dein Passwort, deinen Bestätigungscode oder Zahlungsdaten.",confirm:"Diese Unterhaltung löschen?",empty:"Wähle eine Frage oder schreibe deine eigene Nachricht.",missing:"Der intelligente Hilfsdienst ist noch nicht vollständig eingerichtet. Bitte versuche es später erneut.",error:"Ich konnte gerade keine Antwort abrufen. Prüfe deine Verbindung und versuche es erneut.",long:"Deine Nachricht ist zu lang. Bitte kürze sie.",limit:"Zu viele Nachrichten in kurzer Zeit. Bitte versuche es in einer Minute erneut.",sending:"Antwort wird geschrieben…"},
es:{launcher:"Abrir FQ Helper",title:"FQ Helper",subtitle:"Guía del sitio FriendQuiz",status:"Ayuda disponible",welcome:"¡Hola! 👋 Soy FQ Helper. ¿Cómo puedo ayudarte a usar FriendQuiz o resolver un problema del sitio?",suggestions:["¿Cómo me registro?","¿Cómo consigo FQ Coins?","¿Cómo funciona el test de amistad?","¿Qué es la Fortuna de la amistad?","Tengo un problema con mi cuenta."],placeholder:"Escribe tu mensaje…",send:"Enviar mensaje",clear:"Borrar conversación",close:"Cerrar chat",privacy:"No compartas aquí tu contraseña, código de verificación ni datos de pago.",confirm:"¿Borrar esta conversación?",empty:"Elige una pregunta o escribe tu propio mensaje.",missing:"El servicio de ayuda inteligente aún no está configurado por completo. Inténtalo más tarde.",error:"No pude obtener una respuesta ahora. Comprueba tu conexión e inténtalo de nuevo.",long:"Tu mensaje es demasiado largo. Redúcelo, por favor.",limit:"Demasiados mensajes en poco tiempo. Inténtalo de nuevo en un minuto.",sending:"Escribiendo una respuesta…"}
};

function localAnswer(question){
 const q=String(question||"").toLocaleLowerCase();
 const fa={
  account:["برای ساخت حساب، از دکمه «پروفایل کاربری» در بالای سایت استفاده کن. ایمیل و رمز عبور را وارد کن و اگر پیام تأیید ایمیل دریافت کردی، لینک همان ایمیل را باز کن. رمز یا کد تأییدت را برای هیچ‌کس نفرست."],
  coin:["در حالت مهمان، FQ Coin فقط روی همان دستگاه ذخیره می‌شود. برای شرکت در جدول رتبه‌بندی باید وارد حساب شوی. هر لمس معتبر یک امتیاز مجازی می‌دهد؛ سکه‌ها پول یا رمزارز نیستند."],
  quiz:["زبان دلخواهت را انتخاب کن، آزمون دوستی را شروع کن و گزینه‌هایی را که فکر می‌کنی با سلیقه دوستت هماهنگ است انتخاب کن. در پایان امتیاز و خلاصه پاسخ‌ها نمایش داده می‌شود و می‌توانی نتیجه را به اشتراک بگذاری."],
  fortune:["برای دیدن فال دوستی، از بخش بازی‌ها و امکانات سایت وارد صفحه «فال دوستی» شو. زمان‌بندی و وضعیت فعال‌بودن آن را همان صفحه نشان می‌دهد."],
  snakes:["در بازی مار و پله می‌توانی پیش از شروع، برای خانه‌های دلخواه چالش اختیاری بنویسی. بازیکن می‌تواند چالش را انجام دهد یا رد کند."],
  custom:["صفحه آزمون اختصاصی فعلاً معرفی و پیش‌نمایش است. ساخت سفارش، لینک عمومی و پرداخت آنلاین فعال نیست؛ اطلاعات کارت وارد نکن. قیمت معرفی‌شده ۱۰۰ هزار تومان تغییر نکرده است."],
  other:["من راهنمای FriendQuiz هستم. می‌توانم درباره ثبت‌نام، آزمون دوستی، FQ Coin، فال دوستی، مار و پله و آزمون اختصاصی راهنمایی کنم. لطفاً یکی از این موضوع‌ها را دقیق‌تر بپرس."]
 };
 const en={
  account:["To create an account, open the Profile button at the top of the site. Enter your email and password, then follow the email confirmation link if one is sent. Never share your password or verification code."],
  coin:["Guest FQ Coins are stored only on that device. Sign in to appear on the leaderboard. Each valid tap adds one virtual entertainment point; FQ Coins are not money or cryptocurrency."],
  quiz:["Choose your language, start the friendship quiz, and select the answers you think match your friend's preferences. Your score and answer summary appear at the end, and you can share the result."],
  fortune:["Open Friendship Fortune from the games and features section. Its page shows the current availability and any timing restrictions."],
  snakes:["In Snakes & Ladders, you can add optional challenges to selected squares before starting. A player can complete or skip a challenge."],
  custom:["The Custom Quiz page is currently informational and offers a preview only. Orders, public quiz links, and online payments are not active. Do not enter card details. The displayed price remains 100,000 toman."],
  other:["I'm the FriendQuiz guide. I can help with registration, the friendship quiz, FQ Coin, Friendship Fortune, Snakes & Ladders, and Custom Quiz. Please ask about one of these topics."]
 };
 const de={
  account:["Zum Erstellen eines Kontos öffne oben auf der Website den Bereich „Profil“. Gib deine E-Mail-Adresse und dein Passwort ein und bestätige gegebenenfalls den Link in der E-Mail. Teile niemals dein Passwort oder einen Bestätigungscode."],
  coin:["FQ Coins im Gastmodus werden nur auf diesem Gerät gespeichert. Für die Rangliste musst du angemeldet sein. Jeder gültige Klick bringt einen virtuellen Unterhaltungspunkt; FQ Coins sind kein Geld und keine Kryptowährung."],
  quiz:["Wähle deine Sprache, starte das Freundschaftsquiz und wähle die Antworten, die deiner Meinung nach zu den Vorlieben deines Freundes passen. Am Ende erscheinen Punktzahl und Antwortübersicht, die du teilen kannst."],
  fortune:["Öffne „Friendship Fortune“ im Bereich Spiele und Funktionen. Auf der Seite findest du die aktuelle Verfügbarkeit und mögliche Zeitbeschränkungen."],
  snakes:["Bei Schlangen und Leitern kannst du vor dem Start freiwillige Aufgaben für ausgewählte Felder festlegen. Spieler können eine Aufgabe erledigen oder überspringen."],
  custom:["Die Seite für eigene Quizze dient derzeit nur zur Information und Vorschau. Bestellungen, öffentliche Quiz-Links und Online-Zahlungen sind nicht aktiv. Gib keine Kartendaten ein. Der angezeigte Preis bleibt 100.000 Toman."],
  other:["Ich bin der FriendQuiz-Assistent. Ich helfe bei Registrierung, Freundschaftsquiz, FQ Coin, Friendship Fortune, Schlangen und Leitern sowie eigenen Quizzen. Stelle bitte eine genauere Frage zu einem dieser Themen."]
 };
 const es={
  account:["Para crear una cuenta, abre el botón Perfil en la parte superior del sitio. Introduce tu correo y contraseña y confirma el enlace del correo si recibes uno. Nunca compartas tu contraseña ni códigos de verificación."],
  coin:["Las FQ Coins de invitado se guardan solo en ese dispositivo. Inicia sesión para aparecer en la clasificación. Cada toque válido añade un punto virtual de entretenimiento; no es dinero ni criptomoneda."],
  quiz:["Elige tu idioma, inicia el test de amistad y selecciona las respuestas que creas que coinciden con los gustos de tu amigo. Al final verás tu puntuación y un resumen que podrás compartir."],
  fortune:["Abre Friendship Fortune desde la sección de juegos y funciones. La propia página muestra su disponibilidad y las posibles restricciones horarias."],
  snakes:["En Serpientes y escaleras puedes añadir retos voluntarios a las casillas que elijas antes de empezar. Cada jugador puede cumplirlos o saltarlos."],
  custom:["La página de test personalizado es actualmente informativa y ofrece una vista previa. Los pedidos, enlaces públicos y pagos en línea no están activos. No introduzcas datos de tarjeta. El precio indicado sigue siendo 100.000 toman."],
  other:["Soy la guía de FriendQuiz. Puedo ayudarte con el registro, el test de amistad, FQ Coin, Friendship Fortune, Serpientes y escaleras y los tests personalizados. Pregunta por uno de estos temas."]
 };
 const language=(document.documentElement.lang||"fa").toLowerCase().split("-")[0];
 let bucket="other";
 if(/ثبت.?نام|حساب|پروفایل|رمز|ایمیل|register|sign.?up|account|konto|registr|cuenta/.test(q))bucket="account";
 else if(/سکه|کوین|coin|leaderboard|rangliste|moneda|münz/.test(q))bucket="coin";
 else if(/آزمون|کوییز|quiz|test|amistad|freundschaft/.test(q))bucket="quiz";
 else if(/فال|fortune|auskunft|fortuna|suerte/.test(q))bucket="fortune";
 else if(/مار|پله|snakes|ladders|serpientes|schlangen/.test(q))bucket="snakes";
 else if(/اختصاصی|شخصی|پرداخت|قیمت|custom|payment|price|zahlung|preis|personaliz|pago|precio/.test(q))bucket="custom";
 const copy=language==="en"?en:language==="de"?de:language==="es"?es:fa;
 return copy[bucket][0];
}
function saveMessages(){
 try{localStorage.setItem(HISTORY_KEY,JSON.stringify(messages))}catch(_){}
}

const lang=()=>{const v=(document.documentElement.lang||"fa").toLowerCase().split("-")[0];return C[v]?v:"fa";},t=k=>C[lang()][k]||C.fa[k]||k;
const dark=()=>{try{return document.documentElement.dataset.theme==="dark"||localStorage.getItem("friendQuizTheme")==="dark"}catch(_){return document.documentElement.dataset.theme==="dark"}};
function load(){try{const a=JSON.parse(localStorage.getItem(HISTORY_KEY)||"[]");return Array.isArray(a)?a.filter(x=>x&&(x.role==="user"||x.role==="assistant")&&typeof x.content==="string").slice(-12).map(x=>({role:x.role,content:x.content.slice(0,1200)})):[]}catch(_){return[]}}
let messages=load(),busy=false,opened=false;
const launcher=document.createElement("button");launcher.id="fq-helper-launcher";launcher.type="button";launcher.setAttribute("aria-haspopup","dialog");launcher.setAttribute("aria-expanded","false");launcher.innerHTML='<span class="fq-helper-mark" aria-hidden="true">FQ</span><span class="fq-helper-ai" aria-hidden="true">FAQ</span>';document.body.appendChild(launcher);
const panel=document.createElement("section");panel.id="fq-helper-panel";panel.setAttribute("role","dialog");panel.setAttribute("aria-modal","false");panel.setAttribute("aria-label","FQ Helper");
panel.innerHTML='<header class="fq-head"><div class="fq-avatar">FQ</div><div class="fq-head-copy"><h2 class="fq-title">FQ Helper</h2><p class="fq-subtitle">Your Friendly AI Assistant</p><span class="fq-status"></span></div><div class="fq-head-actions"><button class="fq-icon-btn fq-clear" type="button">⌫</button><button class="fq-icon-btn fq-close" type="button">×</button></div></header><div class="fq-chat" role="log" aria-live="polite"><div class="fq-message fq-assistant fq-welcome"></div><p class="fq-empty-note"></p><div class="fq-suggestions"></div><div class="fq-message fq-typing"><i></i><i></i><i></i></div></div><form class="fq-compose"><div class="fq-compose-row"><input class="fq-input" type="text" maxlength="1200" autocomplete="off"/><button class="fq-send" type="submit">➤</button></div><p class="fq-privacy"></p></form>';document.body.appendChild(panel);
const $=s=>panel.querySelector(s),chat=$(".fq-chat"),input=$(".fq-input"),send=$(".fq-send"),typing=$(".fq-typing");
function add(role,content){const n=document.createElement("div");n.className="fq-message "+(role==="user"?"fq-user":"fq-assistant");n.dir="auto";n.textContent=content;chat.insertBefore(n,typing);chat.scrollTop=chat.scrollHeight}
function render(){chat.querySelectorAll(".fq-message:not(.fq-welcome):not(.fq-typing)").forEach(n=>n.remove());$(".fq-welcome").textContent=t("welcome");$(".fq-empty-note").textContent=messages.length?"":t("empty");const box=$(".fq-suggestions");box.textContent="";if(!messages.length)C[lang()].suggestions.forEach(q=>{const b=document.createElement("button");b.type="button";b.className="fq-suggestion";b.textContent=q;b.onclick=()=>sendMessage(q);box.appendChild(b)});messages.forEach(m=>add(m.role,m.content));chat.scrollTop=chat.scrollHeight}
function update(){panel.dir=lang()==="fa"?"rtl":"ltr";panel.classList.toggle("fq-dark",dark());launcher.setAttribute("aria-label",t("launcher"));$(".fq-title").textContent=t("title");$(".fq-subtitle").textContent=t("subtitle");$(".fq-status").textContent=t("status");$(".fq-clear").title=t("clear");$(".fq-clear").setAttribute("aria-label",t("clear"));$(".fq-close").title=t("close");$(".fq-close").setAttribute("aria-label",t("close"));input.placeholder=t("placeholder");input.setAttribute("aria-label",t("placeholder"));send.setAttribute("aria-label",t("send"));$(".fq-privacy").textContent=t("privacy");render()}
function open(){opened=true;panel.classList.add("fq-open");launcher.setAttribute("aria-expanded","true");input.focus();chat.scrollTop=chat.scrollHeight}
function close(){opened=false;panel.classList.remove("fq-open");launcher.setAttribute("aria-expanded","false");launcher.focus()}
function busyState(v){busy=v;send.disabled=v;input.disabled=v;typing.classList.toggle("fq-visible",v);if(v)typing.setAttribute("aria-label",t("sending"));chat.scrollTop=chat.scrollHeight}
function error(msg){add("assistant",msg||t("error"))}

async function sendMessage(raw){
 const content=String(raw||"").trim();
 if(!content||busy)return;
 if(content.length>1200){error(t("long"));return}
 messages.push({role:"user",content});
 messages=messages.slice(-12);saveMessages();render();input.value="";busyState(true);
 const rememberAnswer=(answer)=>{
  messages.push({role:"assistant",content:answer});
  messages=messages.slice(-12);saveMessages();render();
 };
 const local=()=>localAnswer(content);
 if(CONFIG.fqHelperAiEnabled !== true){rememberAnswer(local());busyState(false);return}
 const base=String(CONFIG.supabaseUrl||"").replace(/\/+$/,"");
 const key=String(CONFIG.supabaseAnonKey||"");
 if(!base||!key){rememberAnswer(local());busyState(false);return}
 try{
  const res=await fetch(base+"/functions/v1/fq-helper",{
   method:"POST",headers:{"Content-Type":"application/json","apikey":key},
   body:JSON.stringify({messages:messages.slice(-10)}),credentials:"omit"
  });
  const data=await res.json().catch(()=>({}));
  if(res.ok&&typeof data.answer==="string"&&data.answer.trim()){
   rememberAnswer(data.answer.trim());busyState(false);return;
  }
  if(res.status===429){rememberAnswer(t("limit"));busyState(false);return}
  rememberAnswer(local());busyState(false);
 }catch(_){
  rememberAnswer(local());busyState(false);
 }
}
launcher.addEventListener("click",()=>opened?close():open());$(".fq-close").addEventListener("click",close);
$(".fq-clear").addEventListener("click",()=>{if(!confirm(t("confirm")))return;messages=[];try{localStorage.removeItem(HISTORY_KEY)}catch(_){}render();input.focus()});
$(".fq-compose").addEventListener("submit",e=>{e.preventDefault();sendMessage(input.value)});document.addEventListener("keydown",e=>{if(e.key==="Escape"&&opened)close()});
update();new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:["lang","dir","data-theme"]});window.addEventListener("storage",e=>{if(e.key==="friendQuizTheme")update()});
})();