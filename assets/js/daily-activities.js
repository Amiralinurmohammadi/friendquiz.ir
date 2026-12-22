(() => {
  "use strict";
  const LANG_KEY = "friendQuizLang";
  const DONE_PREFIX = "friendQuiz365ActivityDone:";
  const COPY = {
    fa:{eyebrow:"پیشنهاد روزانه فرندکوییز",heading:"هر روز یک کار تازه با دوست یا خانواده",intro:"در هر روز سال یک کار کوچک و متفاوت با دوست یا خانواده انجام دهید. این ۳۶۵ پیشنهاد هر سال با همان ترتیب تکرار می‌شوند.",day:"روز {day} از ۳۶۵",today:"کار امروز",mark:"انجامش دادم ✓",doneButton:"امروز انجام شد ✓",pending:"بعد از انجام این کار، می‌توانی آن را علامت بزنی.",done:"آفرین! امروز برای باهم‌بودن وقت گذاشتی.",loadError:"پیشنهاد امروز بارگذاری نشد. صفحه را دوباره بارگذاری کنید.",share:"پیشنهاد امروز FriendQuiz:",shareButton:"اشتراک‌گذاری",shared:"پنجره اشتراک‌گذاری باز شد.",copied:"متن فعالیت کپی شد؛ می‌توانی آن را ارسال کنی.",shareCancelled:"اشتراک‌گذاری لغو شد.",shareFailed:"نه اشتراک‌گذاری ممکن شد و نه کپی متن. مجوز مرورگر را بررسی کن."},
    en:{eyebrow:"FriendQuiz daily idea",heading:"One small thing together, every day",intro:"Try one different activity with a friend or family member each day. The same 365 ideas return in the same order every Persian year.",day:"Day {day} of 365",today:"Today's idea",mark:"Mark as done ✓",doneButton:"Done for today ✓",pending:"Mark it when you have completed today's activity.",done:"Nice! You made time to connect today.",loadError:"Today's activity could not be loaded. Please reload the page.",share:"Today's FriendQuiz idea:",shareButton:"Share",shared:"Share menu opened.",copied:"Activity copied. You can paste it into a message.",shareCancelled:"Sharing was cancelled.",shareFailed:"Sharing and copying were unavailable. Check your browser permissions."},
    de:{eyebrow:"Tägliche Idee von FriendQuiz",heading:"Jeden Tag eine gemeinsame Aktivität",intro:"Macht jeden Tag eine andere kleine Aktivität mit Freunden oder Familie. Dieselben 365 Ideen wiederholen sich jedes persische Jahr in derselben Reihenfolge.",day:"Tag {day} von 365",today:"Heutige Idee",mark:"Erledigt ✓",doneButton:"Heute erledigt ✓",pending:"Markiere die Idee, sobald ihr sie umgesetzt habt.",done:"Sehr schön! Ihr habt euch heute Zeit füreinander genommen.",loadError:"Die heutige Idee konnte nicht geladen werden. Bitte lade die Seite neu.",share:"Heutige FriendQuiz-Idee:",shareButton:"Teilen",shared:"Das Teilen-Menü wurde geöffnet.",copied:"Idee kopiert. Du kannst sie jetzt in eine Nachricht einfügen.",shareCancelled:"Teilen wurde abgebrochen.",shareFailed:"Teilen und Kopieren waren nicht möglich. Prüfe die Browserberechtigungen."}
    ,es:{eyebrow:"Idea diaria de FriendQuiz",heading:"Una actividad para compartir cada día",intro:"Prueba una actividad diferente cada día con tus amigos o familiares. La lista contiene 365 ideas y se repite en el mismo orden cada año del calendario persa.",day:"Día {day} de 365",today:"Idea de hoy",mark:"Marcar como realizada ✓",doneButton:"Hecho por hoy ✓",pending:"Marca la actividad cuando la hayas realizado.",done:"¡Genial! Hoy has dedicado tiempo a conectar con alguien.",loadError:"No se pudo cargar la actividad de hoy. Recarga la página.",share:"Idea de hoy de FriendQuiz:",shareButton:"Compartir",shared:"Se ha abierto el menú para compartir.",copied:"Actividad copiada. Ya puedes pegarla en un mensaje.",shareCancelled:"Se canceló la acción de compartir.",shareFailed:"No se pudo compartir ni copiar el texto. Comprueba los permisos del navegador."}
  };
  let data=null;
  const $=(id)=>document.getElementById(id);
  function lang(){const route=/^\/(en|de|es)\//.exec(window.location.pathname);if(route)return route[1];try{const v=localStorage.getItem(LANG_KEY);if(["fa","en","de","es"].includes(v))return v;}catch(e){}return "fa";}
  function t(key){const l=lang();return (COPY[l]&&COPY[l][key])||COPY.fa[key]||key;}
  function number(value){try{return new Intl.NumberFormat(lang()==="fa"?"fa-IR":lang(),{useGrouping:false}).format(value);}catch(e){return String(value);}}
  function persianParts(date){
    try{
      const p=new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn",{timeZone:"Asia/Tehran",year:"numeric",month:"numeric",day:"numeric"}).formatToParts(date);
      const get=(type)=>Number(p.find(x=>x.type===type)?.value);
      const year=get("year"),month=get("month"),day=get("day");
      if(year&&month>=1&&month<=12&&day>=1&&day<=31)return {year,month,day,persian:true};
    }catch(e){}
    const start=new Date(date.getFullYear(),0,0);
    return {year:date.getFullYear(),month:date.getMonth()+1,day:date.getDate(),dayOfYear:Math.floor((date-start)/86400000),persian:false};
  }
  function dayNumber(p){
    if(!p.persian)return Math.min(365,Math.max(1,p.dayOfYear||1));
    const n=p.month<=6?(p.month-1)*31+p.day:186+(p.month-7)*30+p.day;
    // Leap-year Esfand 30 repeats activity 365; there are still exactly 365 activities.
    return Math.min(365,Math.max(1,n));
  }
  function key(p){return p.year+"-"+String(p.month).padStart(2,"0")+"-"+String(p.day).padStart(2,"0");}
  function render(){
    const l=lang();
    document.documentElement.lang=l;
    document.documentElement.dir=l==="fa"?"rtl":"ltr";
    $("activityEyebrow").textContent=t("eyebrow");
    $("activityHeading").textContent=t("heading");
    $("activityIntro").textContent=t("intro");
    $("activityTodayLabel").textContent=t("today");
    $("activityShareBtn").textContent=t("shareButton");
    if(!data||data.items.length!==365){
      const now=new Date(),p=persianParts(now),day=dayNumber(p);
      $("activityDayNumber").textContent=t("day").replace("{day}",number(day));
      const locale=l==="fa"?"fa-IR-u-ca-persian":l==="de"?"de-DE-u-ca-persian":l==="es"?"es-ES-u-ca-persian":"en-US-u-ca-persian";
      try{$("dailyActivityDate").textContent=new Intl.DateTimeFormat(locale,{timeZone:"Asia/Tehran",dateStyle:"full"}).format(now);}catch(e){}
      const loading={fa:"در حال بارگذاری پیشنهاد امروز…",en:"Loading today's idea…",de:"Die heutige Idee wird geladen…",es:"Cargando la idea de hoy…"};
      $("dailyActivityText").textContent=loading[l]||loading.en;
      $("activityDoneBtn").disabled=true;
      $("activityDoneBtn").textContent=t("mark");
      $("dailyActivityStatus").textContent=loading[l]||loading.en;
      return;
    }
    const now=new Date(),p=persianParts(now),day=dayNumber(p),item=data.items[day-1];
    $("activityDayNumber").textContent=t("day").replace("{day}",number(day));
    $("dailyActivityText").textContent=item[l]||item.en||item.fa;
    const locale=l==="fa"?"fa-IR-u-ca-persian":l==="de"?"de-DE-u-ca-persian":l==="es"?"es-ES-u-ca-persian":"en-US-u-ca-persian";
    try{$("dailyActivityDate").textContent=new Intl.DateTimeFormat(locale,{timeZone:"Asia/Tehran",dateStyle:"full"}).format(now);}
    catch(e){$("dailyActivityDate").textContent=new Intl.DateTimeFormat(l,{timeZone:"Asia/Tehran",dateStyle:"full"}).format(now);}
    let done=false;try{done=localStorage.getItem(DONE_PREFIX+key(p))==="done";}catch(e){}
    $("activityDoneBtn").disabled=done;
    $("activityDoneBtn").textContent=t(done?"doneButton":"mark");
    $("dailyActivityStatus").textContent=t(done?"done":"pending");
  }
  function markDone(){
    if(!data)return;
    const p=persianParts(new Date());
    try{localStorage.setItem(DONE_PREFIX+key(p),"done");}catch(e){}
    render();
  }
  async function copyActivityText(message){
    try{
      if(navigator.clipboard&&window.isSecureContext){
        await navigator.clipboard.writeText(message);
        return true;
      }
    }catch(error){}
    let field=null;
    try{
      field=document.createElement("textarea");
      field.value=message;
      field.setAttribute("readonly","");
      field.style.position="fixed";
      field.style.top="-1000px";
      field.style.left="-1000px";
      field.style.opacity="0";
      document.body.appendChild(field);
      field.focus();
      field.select();
      field.setSelectionRange(0,field.value.length);
      return document.execCommand("copy");
    }catch(error){
      return false;
    }finally{
      if(field&&field.parentNode)field.parentNode.removeChild(field);
    }
  }

  async function share(){
    if(!data)return;
    const button=$("activityShareBtn");
    const status=$("dailyActivityStatus");
    const l=lang(),now=new Date(),p=persianParts(now),day=dayNumber(p),item=data.items[day-1];
    const locale=l==="fa"?"fa-IR-u-ca-persian":l==="de"?"de-DE-u-ca-persian":"en-US-u-ca-persian";
    const date=new Intl.DateTimeFormat(locale,{timeZone:"Asia/Tehran",dateStyle:"full"}).format(now);
    const message=t("share")+"\n"+t("day").replace("{day}",number(day))+" · "+date+"\n"+(item[l]||item.fa)+"\nhttps://friendquiz.ir/";
    button.disabled=true;
    try{
      if(typeof navigator.share==="function"){
        try{
          await navigator.share({title:"FriendQuiz",text:message});
          status.textContent=t("shared");
          return;
        }catch(error){
          if(error&&error.name==="AbortError"){
            status.textContent=t("shareCancelled");
            return;
          }
          // If the native share sheet fails, continue with copy as a fallback.
        }
      }
      const copied=await copyActivityText(message);
      status.textContent=t(copied?"copied":"shareFailed");
    }finally{
      button.disabled=false;
    }
  }
  async function load(){
    try{
      const response=await fetch("/assets/data/daily-activities.json",{cache:"no-cache"});
      if(!response.ok)throw new Error("Request failed");
      const loaded=await response.json();
      if(!loaded||!Array.isArray(loaded.items)||loaded.items.length!==365||!loaded.items.every(x=>x&&x.fa&&x.en&&x.de&&x.es)||new Set(loaded.items.map(x=>x.fa)).size!==365)throw new Error("Invalid 365-day activity list");
      data=loaded;render();
    }catch(e){
      $("dailyActivityText").textContent=t("loadError");
      $("activityDoneBtn").disabled=true;
      $("dailyActivityStatus").textContent="";
    }
  }
  $("activityDoneBtn").addEventListener("click",markDone);
  $("activityShareBtn").addEventListener("click",share);
  window.renderFriendQuizDailyActivity=render;
  render();
  load();
})();