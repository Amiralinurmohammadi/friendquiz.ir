/* FQ Helper — browser chat UI. History is kept only in local browser storage. */
(() => {
"use strict";
const CONFIG=window.FRIENDQUIZ_REVIEW_CONFIG||{};
// The widget stays disabled until the server function and its secrets are configured and tested.
if(CONFIG.fqHelperEnabled !== true) return;
if(window.__FQ_HELPER_INITIALIZED__)return;window.__FQ_HELPER_INITIALIZED__=true;
const HISTORY_KEY="fqHelperChatHistoryV2";
const LEGACY_HISTORY_KEY="fqHelperChatHistoryV1";
const MAX_STORED_MESSAGES=500;
const MODEL_CONTEXT_MESSAGES=30;
const C={
fa:{launcher:"باز کردن FQ Helper",title:"FQ Helper",subtitle:"گفت‌وگوی روزانه",status:"حافظهٔ گفتگو روی همین دستگاه",welcome:"سلام! 👋 اینجا می‌تونیم دربارهٔ اتفاق‌های روزمره، ایده‌ها، درس، برنامه‌ریزی و امکانات FriendQuiz حرف بزنیم. گفتگو روی همین مرورگر باقی می‌مونه؛ از هر موضوعی که دوست داری شروع کن.",suggestions:["امروز درباره چی گپ بزنیم؟","برای امروز یک برنامهٔ منطقی بچینیم؟","کمکم کن بین دو انتخاب فکر کنم","یک موضوع جالب برای گفتگو بگو","چطور در FriendQuiz ثبت‌نام کنم؟","چطور FQ Coin بگیرم؟"],placeholder:"هر چیزی دوست داری بنویس…",send:"ارسال پیام",clear:"پاک‌کردن سابقهٔ گفتگو",close:"بستن پنجره",privacy:"گفتگو تا وقتی پاکش نکنی روی همین مرورگر می‌ماند. در حالت AI هوشمند، پیام‌ها برای تولید پاسخ به سرویس پردازشگر فرستاده می‌شوند. رمز یا کد تأیید نفرست.",confirm:"گفت‌وگو پاک شود؟",empty:"برای شروع یکی از سؤال‌ها را انتخاب کن یا پیام خودت را بنویس.",missing:"اتصال راهنمای هوشمند هنوز کامل راه‌اندازی نشده است. لطفاً بعداً دوباره امتحان کن.",error:"فعلاً نتوانستم پاسخ بگیرم. اتصال را بررسی کن و کمی بعد دوباره تلاش کن.",long:"پیامت طولانی است؛ لطفاً کوتاه‌تر بنویس.",limit:"تعداد پیام‌ها در مدت کوتاه زیاد شده است. یک دقیقه دیگر دوباره امتحان کن.",sending:"در حال نوشتن پاسخ…",timeout:"زمان پاسخ‌گویی تمام شد. می‌توانی دوباره تلاش کنی.",offline:"اتصال اینترنت قطع شده است. پس از اتصال دوباره تلاش کن.",unavailable:"سرویس هوشمند موقتاً پاسخ نداد. کمی بعد دوباره تلاش کن."},
en:{launcher:"Open FQ Helper",title:"FQ Helper",subtitle:"Daily conversation",status:"Chat history stays on this device",welcome:"Hi! 👋 We can talk about everyday ideas, plans, studying, decisions, and FriendQuiz. Your conversation stays in this browser until you clear it. Start with whatever is on your mind.",suggestions:["What’s on your mind today?","Help me plan my day realistically","Let’s think through a decision","Give me an interesting topic to discuss","How do I sign up?","How do FQ Coins work?"],placeholder:"Write anything you’d like…",send:"Send message",clear:"Clear chat history",close:"Close chat",privacy:"Your chat stays in this browser until you clear it. In smart AI mode, messages are sent to the AI provider to generate replies. Never share passwords or verification codes.",confirm:"Clear this conversation?",empty:"Choose a question to get started, or type your own message.",missing:"The smart-help service has not been fully configured yet. Please try again later.",error:"I couldn't get a reply right now. Check your connection and try again.",long:"Your message is too long. Please shorten it.",limit:"Too many messages in a short time. Please try again in a minute.",sending:"Writing a reply…",timeout:"The response timed out. You can try again.",offline:"Your internet connection appears to be offline. Reconnect and try again.",unavailable:"The smart service did not respond. Please try again later."},
de:{launcher:"FQ Helper öffnen",title:"FQ Helper",subtitle:"Täglicher Chat",status:"Chatverlauf bleibt auf diesem Gerät",welcome:"Hallo! 👋 Wir können über Alltagsideen, Planung, Lernen, Entscheidungen und FriendQuiz sprechen. Der Verlauf bleibt in diesem Browser, bis du ihn löschst. Fang mit dem an, was dich gerade beschäftigt.",suggestions:["Was beschäftigt dich heute?","Hilf mir, meinen Tag realistisch zu planen","Lass uns eine Entscheidung durchdenken","Nenne mir ein interessantes Gesprächsthema","Wie registriere ich mich?","Wie funktionieren FQ Coins?"],placeholder:"Schreib, worüber du möchtest…",send:"Nachricht senden",clear:"Chatverlauf löschen",close:"Chat schließen",privacy:"Der Chat bleibt in diesem Browser, bis du ihn löschst. Im KI-Modus werden Nachrichten zur Antwortgenerierung an den KI-Anbieter gesendet. Teile niemals Passwörter oder Bestätigungscodes.",confirm:"Diese Unterhaltung löschen?",empty:"Wähle eine Frage oder schreibe deine eigene Nachricht.",missing:"Der intelligente Hilfsdienst ist noch nicht vollständig eingerichtet. Bitte versuche es später erneut.",error:"Ich konnte gerade keine Antwort abrufen. Prüfe deine Verbindung und versuche es erneut.",long:"Deine Nachricht ist zu lang. Bitte kürze sie.",limit:"Zu viele Nachrichten in kurzer Zeit. Bitte versuche es in einer Minute erneut.",sending:"Antwort wird geschrieben…",timeout:"Die Antwort hat zu lange gedauert. Bitte versuche es erneut.",offline:"Deine Internetverbindung ist unterbrochen. Verbinde dich erneut und versuche es noch einmal.",unavailable:"Der intelligente Dienst hat vorübergehend nicht geantwortet. Bitte versuche es später erneut."},
es:{launcher:"Abrir FQ Helper",title:"FQ Helper",subtitle:"Conversación diaria",status:"El historial queda en este dispositivo",welcome:"¡Hola! 👋 Podemos hablar de ideas cotidianas, planes, estudios, decisiones y FriendQuiz. La conversación queda guardada en este navegador hasta que la borres. Empieza por lo que tengas en mente.",suggestions:["¿Qué tienes en mente hoy?","Ayúdame a organizar el día","Pensemos juntos una decisión","Dime un tema interesante para conversar","¿Cómo me registro?","¿Cómo funcionan las FQ Coins?"],placeholder:"Escribe lo que quieras…",send:"Enviar mensaje",clear:"Borrar historial",close:"Cerrar chat",privacy:"El chat permanece en este navegador hasta que lo borres. En el modo de IA, los mensajes se envían al proveedor de IA para generar respuestas. No compartas contraseñas ni códigos.",confirm:"¿Borrar esta conversación?",empty:"Elige una pregunta o escribe tu propio mensaje.",missing:"El servicio de ayuda inteligente aún no está configurado por completo. Inténtalo más tarde.",error:"No pude obtener una respuesta ahora. Comprueba tu conexión e inténtalo de nuevo.",long:"Tu mensaje es demasiado largo. Redúcelo, por favor.",limit:"Demasiados mensajes en poco tiempo. Inténtalo de nuevo en un minuto.",sending:"Escribiendo una respuesta…",timeout:"La respuesta tardó demasiado. Puedes intentarlo de nuevo.",offline:"Parece que no hay conexión a Internet. Reconéctate e inténtalo otra vez.",unavailable:"El servicio inteligente no respondió temporalmente. Inténtalo más tarde."}
};

function localAnswer(question,history=[]){
 const q=String(question||"").trim().toLocaleLowerCase();
 const language=(document.documentElement.lang||"fa").toLowerCase().split("-")[0];
 const prior=Array.isArray(history)?history.slice(0,-1):[];
 const priorAssistant=prior.filter(m=>m&&m.role==="assistant"&&typeof m.content==="string").slice(-1)[0];
 const shortFollowup=/^(بله|آره|اره|نه|ادامه|بیشتر|چرا|مثلا|مثلاً|اوکی|باشه|حتما|حتماً|yes|yeah|no|okay|ok|continue|more|why|sure|ja|nein|weiter|mehr|warum|vale|sí|si|no|continúa|más|por qué)[.!؟? ]*$/i;
 if(shortFollowup.test(q)&&priorAssistant){
  const followups={
   fa:"منظورت ادامهٔ همین گفت‌وگوست. کدام بخش پاسخ قبلی را می‌خواهی دقیق‌تر باز کنیم؟",
   en:"Got it—we're continuing the same thread. Which part of the previous answer would you like to explore more?",
   de:"Alles klar, wir setzen das Gespräch fort. Welchen Teil der letzten Antwort möchtest du genauer betrachten?",
   es:"Entendido, seguimos con el mismo tema. ¿Qué parte de la respuesta anterior quieres explorar con más detalle?"
  };
  return followups[language]||followups.fa;
 }
 const fa={
  account:"برای ساخت حساب، از دکمهٔ «پروفایل کاربری» بالای سایت استفاده کن. ایمیل و رمز را وارد کن و اگر ایمیل تأیید آمد، لینک آن را باز کن. رمز یا کد تأییدت را برای هیچ‌کس نفرست.",
  coin:"در حالت مهمان، FQ Coin روی همان دستگاه ذخیره می‌شود. برای حضور در جدول رتبه‌بندی باید وارد حساب شوی. هر لمس معتبر یک امتیاز سرگرمی است؛ این امتیاز پول یا رمزارز نیست.",
  quiz:"زبان دلخواهت را انتخاب کن، آزمون دوستی را شروع کن و گزینه‌هایی را بزن که فکر می‌کنی با سلیقهٔ دوستت هماهنگ است. در پایان امتیاز و خلاصهٔ پاسخ‌ها نمایش داده می‌شود.",
  fortune:"از بخش بازی‌ها و امکانات وارد صفحهٔ «فال دوستی» شو. زمان‌بندی و فعال‌بودن آن را همان صفحه نشان می‌دهد.",
  snakes:"در بازی مار و پله می‌توانی قبل از شروع برای خانه‌های دلخواه چالش اختیاری بنویسی. بازیکن می‌تواند آن را انجام دهد یا رد کند.",
  custom:"صفحهٔ آزمون اختصاصی فعلاً معرفی و پیش‌نمایش است. سفارش، لینک عمومی و پرداخت آنلاین فعال نیست؛ اطلاعات کارت وارد نکن.",
  greeting:"سلام! خوش اومدی به گفت‌وگوی روزانهٔ FriendQuiz. امروز دوست داری دربارهٔ چی حرف بزنیم؟ می‌تونیم یک ایده را بررسی کنیم، برای روزت برنامه بچینیم یا فقط گپ بزنیم.",
  plan:"برای یک برنامهٔ واقع‌بینانه، سه چیز را مشخص کنیم: مهم‌ترین کار امروزت، کاری که دوست داری انجام بدهی، و زمانی که در اختیار داری. مهم‌ترین کار را بگو تا از همان شروع کنیم.",
  decision:"برای فکرکردن به یک تصمیم، اول گزینه‌ها را روشن کنیم؛ بعد آن‌ها را با توجه به هدفت، زمان و انرژی لازم، پیامدها و امکان تغییر تصمیم مقایسه می‌کنیم. بین چه گزینه‌هایی مانده‌ای؟",
  focus:"به‌جای اینکه کل کار را یک‌جا ببینی، فقط اولین قدم کوچک و مشخصش را انتخاب کن. بگو چه کاری پیش رو داری تا آن را به چند مرحلهٔ قابل انجام تقسیم کنیم.",
  stress:"به نظر می‌رسد امروز کمی ذهنت درگیر است. لازم نیست همه‌چیز را یک‌باره حل کنی. دوست داری بگویی کدام بخش بیشتر فکرت را مشغول کرده؟ اطلاعات شخصی لازم نیست.",
  interesting:"یک موضوع برای گپ: اگر می‌توانستی یک مهارت تازه را فقط از روی علاقه یاد بگیری، چه چیزی انتخاب می‌کردی؟ انتخابت چه چیزی دربارهٔ کنجکاوی‌هایت می‌گوید؟",
  thanks:"خواهش می‌کنم! می‌تونیم ادامه بدیم. دوست داری همین موضوع را بیشتر بررسی کنیم یا سراغ موضوع تازه‌ای برویم؟",
  other:"پیامت را گرفتم. در حال حاضر حالت گفت‌وگوی پایه فعال است و هنوز مدل هوشمند به سرویس وصل نشده؛ پس وانمود نمی‌کنم که تحلیل عمیق انجام داده‌ام. برای شروع دقیق‌تر بگو کدام بخش موضوع برایت مهم‌تر است؟"
 };
 const en={
  account:"To create an account, use the Profile button at the top of the site. Enter your email and password, then follow the confirmation link if one arrives. Never share your password or verification code.",
  coin:"Guest FQ Coins stay on that device. Sign in to appear on the leaderboard. Each valid tap adds one entertainment point; FQ Coins are not money or cryptocurrency.",
  quiz:"Choose your language, start the friendship quiz, and select the answers you think fit your friend's preferences. Your score and answer summary appear at the end.",
  fortune:"Open Friendship Fortune from the games and features section. Its page shows availability and any time restrictions.",
  snakes:"Before starting Snakes & Ladders, you can add optional challenges to selected squares. A player can complete or skip a challenge.",
  custom:"The Custom Quiz page is informational and offers a preview only. Orders, public links, and online payments are not active. Do not enter card details.",
  greeting:"Hi! Welcome to the FriendQuiz daily chat. What would you like to talk about today? We can explore an idea, plan your day, or just have a casual chat.",
  plan:"Let's make a realistic plan by identifying three things: your most important task, something you'd like to do, and how much time you have. What's the main task?",
  decision:"Let's make the decision clearer: list the options, then compare them against your goal, time and effort, likely consequences, and how reversible each choice is. What options are you considering?",
  focus:"Instead of tackling the whole task at once, choose one small, concrete first step. Tell me what you're working on and we can break it into manageable parts.",
  stress:"It sounds like something may be weighing on your mind today. You don't have to solve everything at once. Which part is taking up most of your attention? No personal details are needed.",
  interesting:"A topic for today: if you could learn one new skill purely because it interests you, what would you choose—and what makes it appealing?",
  thanks:"You're welcome! We can keep exploring this topic or switch to something new. Which would be more useful?",
  other:"I understand the message. The basic chat mode is active, but the smart language model is not connected yet, so I won't pretend to provide deep analysis. Which part of the topic matters most to you?"
 };
 const de={
  account:"Zum Erstellen eines Kontos öffne oben auf der Website den Bereich „Profil“. Gib E-Mail und Passwort ein und bestätige gegebenenfalls den Link in der E-Mail. Teile niemals dein Passwort oder einen Bestätigungscode.",
  coin:"FQ Coins im Gastmodus bleiben auf diesem Gerät. Für die Rangliste musst du angemeldet sein. Jeder gültige Klick bringt einen Unterhaltungspunkt; FQ Coins sind kein Geld und keine Kryptowährung.",
  quiz:"Wähle deine Sprache, starte das Freundschaftsquiz und wähle Antworten, die deiner Meinung nach zu den Vorlieben deines Freundes passen. Am Ende erscheinen Punktzahl und Antwortübersicht.",
  fortune:"Öffne Friendship Fortune im Bereich Spiele und Funktionen. Auf der Seite findest du die Verfügbarkeit und mögliche Zeitbeschränkungen.",
  snakes:"Vor dem Start von Schlangen und Leitern kannst du freiwillige Aufgaben für ausgewählte Felder festlegen. Spieler können sie erfüllen oder überspringen.",
  custom:"Die Seite für eigene Quizze dient derzeit nur zur Information und Vorschau. Bestellungen, öffentliche Links und Online-Zahlungen sind nicht aktiv. Gib keine Kartendaten ein.",
  greeting:"Hallo! Willkommen im täglichen FriendQuiz-Chat. Worüber möchtest du heute sprechen? Wir können eine Idee erkunden, deinen Tag planen oder einfach plaudern.",
  plan:"Für einen realistischen Tagesplan klären wir drei Dinge: deine wichtigste Aufgabe, etwas, das du gern machen möchtest, und wie viel Zeit du hast. Was ist heute am wichtigsten?",
  decision:"Wir können die Entscheidung strukturieren: Welche Optionen gibt es, welches Ziel ist wichtig, wie viel Zeit und Aufwand braucht jede Möglichkeit, und wie leicht lässt sich die Entscheidung ändern? Welche Optionen vergleichst du?",
  focus:"Statt die ganze Aufgabe auf einmal anzugehen, wählen wir einen kleinen, konkreten ersten Schritt. Woran arbeitest du gerade?",
  stress:"Es klingt, als würde dich heute etwas beschäftigen. Du musst nicht alles auf einmal lösen. Welcher Teil nimmt gerade den meisten Raum in deinen Gedanken ein? Persönliche Daten brauchst du nicht zu nennen.",
  interesting:"Ein Gesprächsthema: Wenn du eine neue Fähigkeit nur aus Interesse lernen könntest, welche wäre das – und warum gerade diese?",
  thanks:"Gern! Wir können das Thema vertiefen oder zu etwas Neuem wechseln. Was wäre hilfreicher?",
  other:"Ich verstehe deine Nachricht. Der einfache Chatmodus ist aktiv, aber das intelligente Sprachmodell ist noch nicht verbunden. Deshalb behaupte ich nicht, eine tiefe Analyse geliefert zu haben. Welcher Teil des Themas ist dir am wichtigsten?"
 };
 const es={
  account:"Para crear una cuenta, abre el botón Perfil en la parte superior del sitio. Introduce tu correo y contraseña y confirma el enlace si recibes un correo. Nunca compartas tu contraseña ni códigos de verificación.",
  coin:"Las FQ Coins de invitado se guardan en ese dispositivo. Inicia sesión para aparecer en la clasificación. Cada toque válido añade un punto de entretenimiento; no es dinero ni criptomoneda.",
  quiz:"Elige tu idioma, inicia el test de amistad y selecciona las respuestas que creas que coinciden con los gustos de tu amigo. Al final verás tu puntuación y un resumen.",
  fortune:"Abre Friendship Fortune desde la sección de juegos y funciones. La página muestra la disponibilidad y las posibles restricciones horarias.",
  snakes:"Antes de empezar Serpientes y escaleras puedes añadir retos voluntarios a ciertas casillas. Cada jugador puede cumplirlos o saltarlos.",
  custom:"La página de test personalizado es informativa y ofrece una vista previa. Los pedidos, enlaces públicos y pagos en línea no están activos. No introduzcas datos de tarjeta.",
  greeting:"¡Hola! Bienvenido al chat diario de FriendQuiz. ¿De qué te gustaría hablar hoy? Podemos explorar una idea, organizar tu día o charlar tranquilamente.",
  plan:"Hagamos un plan realista con tres datos: tu tarea más importante, algo que te gustaría hacer y cuánto tiempo tienes. ¿Qué es lo principal de hoy?",
  decision:"Podemos ordenar la decisión: enumera las opciones y compáralas según tu objetivo, el tiempo y esfuerzo, las consecuencias y lo fácil que sería cambiar de rumbo. ¿Qué opciones estás valorando?",
  focus:"En lugar de abordar toda la tarea de golpe, elige un primer paso pequeño y concreto. ¿En qué estás trabajando?",
  stress:"Parece que hoy algo ocupa tu mente. No tienes que resolverlo todo de una vez. ¿Qué parte te preocupa o te distrae más? No hacen falta datos personales.",
  interesting:"Un tema para conversar: si pudieras aprender una habilidad nueva solo porque te interesa, ¿cuál elegirías y por qué?",
  thanks:"¡De nada! Podemos profundizar en este tema o pasar a otro. ¿Qué te ayudaría más?",
  other:"Entiendo tu mensaje. El modo básico de conversación está activo, pero el modelo de lenguaje inteligente aún no está conectado; no voy a fingir un análisis profundo. ¿Qué parte del tema te importa más?"
 };
 const common={
  greeting:/^(سلام|درود|hi\b|hello\b|hey\b|hallo\b|guten tag|hola\b|buenas\b)/i,
  thanks:/تشکر|ممنون|مرسی|سپاس|thank(s| you)|danke|gracias/i,
  plan:/برنامه|برنامه.?ریزی|امروز.*چه کار|plan my day|organize my day|tagesplan|plan.*día|organizar.*día/i,
  decision:/تصمیم|انتخاب|بین .* و |کدام.*بهتر|which .* choose|help me decide|entscheidung|welche.*wählen|decisión|cuál.*elegir/i,
  focus:/تمرکز|شروع.*درس|درس بخون|مطالعه|حواسم پرت|focus|study plan|konzentrier|lernen|concentrar|estudiar/i,
  stress:/خسته|نگران|استرس|ذهنم درگیر|حالم خوب نیست|overwhelmed|worried|stressed|tired|müde|besorgt|stress|cansad|preocupad/i,
  interesting:/موضوع جالب|چیزی جالب|fact|interesting topic|something interesting|interessantes thema|tema interesante|dato curioso/i
 };
 let bucket="other";
 if(/ثبت.?نام|حساب|پروفایل|رمز|ایمیل|register|sign.?up|account|konto|registr|cuenta/.test(q))bucket="account";
 else if(/سکه|کوین|coin|leaderboard|rangliste|moneda|münz/.test(q))bucket="coin";
 else if(/آزمون|کوییز|quiz|test|amistad|freundschaft/.test(q))bucket="quiz";
 else if(/فال|fortune|auskunft|fortuna|suerte/.test(q))bucket="fortune";
 else if(/مار|پله|snakes|ladders|serpientes|schlangen/.test(q))bucket="snakes";
 else if(/اختصاصی|شخصی|پرداخت|قیمت|custom|payment|price|zahlung|preis|personaliz|pago|precio/.test(q))bucket="custom";
 else if(common.greeting.test(q))bucket="greeting";
 else if(common.thanks.test(q))bucket="thanks";
 else if(common.plan.test(q))bucket="plan";
 else if(common.decision.test(q))bucket="decision";
 else if(common.focus.test(q))bucket="focus";
 else if(common.stress.test(q))bucket="stress";
 else if(common.interesting.test(q))bucket="interesting";
 const copy=language==="en"?en:language==="de"?de:language==="es"?es:fa;
 return copy[bucket]||copy.other;
}
function saveMessages(){
 messages=messages.slice(-MAX_STORED_MESSAGES);
 try{localStorage.setItem(HISTORY_KEY,JSON.stringify(messages))}catch(_){}
}

const lang=()=>{const v=(document.documentElement.lang||"fa").toLowerCase().split("-")[0];return C[v]?v:"fa";},t=k=>C[lang()][k]||C.fa[k]||k;
const dark=()=>{try{return document.documentElement.dataset.theme==="dark"||localStorage.getItem("friendQuizTheme")==="dark"}catch(_){return document.documentElement.dataset.theme==="dark"}};
function load(){
 try{
  let raw=localStorage.getItem(HISTORY_KEY);
  if(!raw){
   raw=localStorage.getItem(LEGACY_HISTORY_KEY);
   if(raw)localStorage.setItem(HISTORY_KEY,raw);
  }
  const parsed=JSON.parse(raw||"[]");
  return Array.isArray(parsed)?parsed
   .filter(x=>x&&(x.role==="user"||x.role==="assistant")&&typeof x.content==="string")
   .slice(-MAX_STORED_MESSAGES)
   .map(x=>({role:x.role,content:x.content.slice(0,1200),at:Number.isFinite(Number(x.at))?Number(x.at):Date.now()})):[];
 }catch(_){return[]}
}
let messages=load(),busy=false,opened=false,activeRequestController=null,requestSequence=0;
const launcher=document.createElement("button");launcher.id="fq-helper-launcher";launcher.type="button";launcher.setAttribute("aria-haspopup","dialog");launcher.setAttribute("aria-expanded","false");launcher.setAttribute("aria-controls","fq-helper-panel");launcher.innerHTML='<span class="fq-helper-mark" aria-hidden="true">FQ</span><span class="fq-helper-ai" aria-hidden="true">CHAT</span>';document.body.appendChild(launcher);
const panel=document.createElement("section");panel.id="fq-helper-panel";panel.setAttribute("role","dialog");panel.setAttribute("aria-modal","false");panel.setAttribute("aria-labelledby","fq-helper-title");
panel.innerHTML='<header class="fq-head"><div class="fq-avatar">FQ</div><div class="fq-head-copy"><h2 class="fq-title" id="fq-helper-title">FQ Helper</h2><p class="fq-subtitle">Your Friendly AI Assistant</p><span class="fq-status"></span></div><div class="fq-head-actions"><button class="fq-icon-btn fq-clear" type="button">⌫</button><button class="fq-icon-btn fq-close" type="button">×</button></div></header><div class="fq-chat" role="log" aria-live="polite"><div class="fq-message fq-assistant fq-welcome"></div><p class="fq-empty-note"></p><div class="fq-suggestions"></div><div class="fq-message fq-typing"><i></i><i></i><i></i></div></div><form class="fq-compose"><div class="fq-compose-row"><input class="fq-input" type="text" maxlength="1200" autocomplete="off"/><button class="fq-send" type="submit">➤</button></div><p class="fq-privacy"></p></form>';document.body.appendChild(panel);
const $=s=>panel.querySelector(s),chat=$(".fq-chat"),input=$(".fq-input"),send=$(".fq-send"),typing=$(".fq-typing");
function add(role,content){const n=document.createElement("div");n.className="fq-message "+(role==="user"?"fq-user":"fq-assistant");n.dir="auto";n.textContent=content;chat.insertBefore(n,typing);chat.scrollTop=chat.scrollHeight}
function render(){
 chat.querySelectorAll(".fq-message:not(.fq-welcome):not(.fq-typing)").forEach(n=>n.remove());
 chat.querySelectorAll(".fq-day-divider").forEach(n=>n.remove());
 $(".fq-welcome").textContent=t("welcome");
 $(".fq-empty-note").textContent=messages.length?"":t("empty");
 const box=$(".fq-suggestions");box.textContent="";
 if(!messages.length)C[lang()].suggestions.forEach(q=>{const b=document.createElement("button");b.type="button";b.className="fq-suggestion";b.textContent=q;b.onclick=()=>sendMessage(q);box.appendChild(b)});
 let previousDay="";
 const locale=({fa:"fa-IR",en:"en-US",de:"de-DE",es:"es-ES"})[lang()]||"fa-IR";
 messages.forEach(m=>{
  const stamp=Number(m.at)||Date.now();
  const day=new Date(stamp).toLocaleDateString(locale,{year:"numeric",month:"short",day:"numeric"});
  if(day!==previousDay){
   const divider=document.createElement("div");
   divider.className="fq-day-divider";divider.textContent=day;divider.setAttribute("aria-label",day);
   chat.insertBefore(divider,typing);previousDay=day;
  }
  add(m.role,m.content);
 });
 chat.scrollTop=chat.scrollHeight;
}
function update(){panel.dir=lang()==="fa"?"rtl":"ltr";panel.classList.toggle("fq-dark",dark());launcher.setAttribute("aria-label","FQ CHAT · "+t("launcher"));$(".fq-title").textContent=t("title");$(".fq-subtitle").textContent=t("subtitle");$(".fq-status").textContent=t("status");$(".fq-clear").title=t("clear");$(".fq-clear").setAttribute("aria-label",t("clear"));$(".fq-close").title=t("close");$(".fq-close").setAttribute("aria-label",t("close"));input.placeholder=t("placeholder");input.setAttribute("aria-label",t("placeholder"));send.setAttribute("aria-label",t("send"));$(".fq-privacy").textContent=t("privacy");render()}
function open(){opened=true;panel.classList.add("fq-open");launcher.setAttribute("aria-expanded","true");input.focus();chat.scrollTop=chat.scrollHeight}
function close(){opened=false;panel.classList.remove("fq-open");launcher.setAttribute("aria-expanded","false");launcher.focus()}
function busyState(v){busy=v;panel.setAttribute("aria-busy",String(v));send.disabled=v;input.disabled=v;typing.classList.toggle("fq-visible",v);if(v)typing.setAttribute("aria-label",t("sending"));chat.scrollTop=chat.scrollHeight}
function cancelPendingRequest(){requestSequence++;if(activeRequestController){activeRequestController.abort();activeRequestController=null;}if(busy)busyState(false)}
function error(msg){add("assistant",msg||t("error"))}

async function sendMessage(raw){
 const content=String(raw||"").trim();
 if(!content||busy)return;
 if(content.length>1200){error(t("long"));return}
 messages.push({role:"user",content,at:Date.now()});
 saveMessages();render();input.value="";busyState(true);
 const requestId=++requestSequence;
 const isCurrent=()=>requestId===requestSequence;
 const rememberAnswer=(answer)=>{
  if(!isCurrent())return;
  messages.push({role:"assistant",content:answer,at:Date.now()});
  saveMessages();render();
 };
 const local=()=>localAnswer(content,messages.slice(-8));
 if(CONFIG.fqHelperAiEnabled !== true){rememberAnswer(local());busyState(false);return}
 const base=String(CONFIG.supabaseUrl||"").replace(/\/+$/, "");
 const key=String(CONFIG.supabaseAnonKey||"");
 if(!base||!key){rememberAnswer(local());busyState(false);return}
 const controller=new AbortController();
 activeRequestController=controller;
 const timeoutId=window.setTimeout(()=>controller.abort(),50000);
 try{
  const context=messages.slice(-MODEL_CONTEXT_MESSAGES).map(({role,content})=>({role,content}));
  const res=await fetch(base+"/functions/v1/fq-helper",{
   method:"POST",headers:{"Content-Type":"application/json","apikey":key},
   body:JSON.stringify({messages:context}),credentials:"omit",signal:controller.signal
  });
  const data=await res.json().catch(()=>({}));
  if(!isCurrent())return;
  if(res.ok&&typeof data.answer==="string"&&data.answer.trim()){
   rememberAnswer(data.answer.trim());return;
  }
  if(res.status===429){rememberAnswer(t("limit"));return}
  if(res.status===413){rememberAnswer(t("long"));return}
  rememberAnswer(t("unavailable"));
 }catch(requestError){
  if(!isCurrent())return;
  if(requestError&&requestError.name==="AbortError")rememberAnswer(t("timeout"));
  else if(typeof navigator!=="undefined"&&navigator.onLine===false)rememberAnswer(t("offline"));
  else rememberAnswer(t("error"));
 }finally{
  window.clearTimeout(timeoutId);
  if(isCurrent()){activeRequestController=null;busyState(false)}
 }
}
launcher.addEventListener("click",()=>opened?close():open());$(".fq-close").addEventListener("click",close);
$(".fq-clear").addEventListener("click",()=>{if(!confirm(t("confirm")))return;cancelPendingRequest();messages=[];try{localStorage.removeItem(HISTORY_KEY);localStorage.removeItem(LEGACY_HISTORY_KEY)}catch(_){}render();input.focus()});
$(".fq-compose").addEventListener("submit",e=>{e.preventDefault();sendMessage(input.value)});document.addEventListener("keydown",e=>{if(e.key==="Escape"&&opened)close()});
update();new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:["lang","dir","data-theme"]});window.addEventListener("storage",e=>{if(e.key==="friendQuizTheme")update()});
})();