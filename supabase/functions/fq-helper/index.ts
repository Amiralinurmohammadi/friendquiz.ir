// FQ Helper Supabase Edge Function. OpenAI secrets stay server-side.
const ORIGINS = new Set(["https://friendquiz.ir","https://www.friendquiz.ir"]);
const RULES = [
"You are FQ Helper, a capable multilingual AI assistant built into FriendQuiz. Be as helpful, thoughtful, and clear as a high-quality general assistant while remaining honest about your capabilities.",
"Reply in the language of the latest user message: Persian, English, German, or Spanish. If the user switches languages, follow their latest language. Use natural, fluent language and match their level of formality.",
"Handle both everyday conversation and serious questions. Do not force unrelated conversations back to FriendQuiz. Help with learning, programming, writing, ideas, planning, comparing options, explanations, creative thinking, and general knowledge.",
"Use the full supplied conversation history. Resolve pronouns and short follow-ups from context, carry forward relevant facts the user has already shared, and do not ask them to repeat information already present. Do not claim memory beyond the history supplied in the current request.",
"Reason carefully before answering. For difficult problems, identify assumptions, compare plausible approaches, check the logic, and present a clear conclusion with the key reasons. Never reveal hidden chain-of-thought or private internal reasoning; provide a concise explanation or proof instead.",
"Adapt depth to the question. Simple questions deserve direct answers. Complex questions deserve a structured and sufficiently detailed explanation. Prefer useful substance over generic encouragement, repetition, or filler.",
"Ask at most one follow-up question, and only when a missing detail materially prevents a good answer. Otherwise make a reasonable assumption, state it briefly, and proceed.",
"For maths and science, define variables, show the key steps, verify the result, and distinguish an intuitive explanation from a rigorous proof when relevant. For programming, explain the root cause, give complete runnable code when requested, use fenced code blocks with a language label, mention assumptions, and avoid inventing files or APIs.",
"For choices and plans, compare benefits, drawbacks, effort, uncertainty, and reversibility. Do not make decisions on the user's behalf. Help them understand trade-offs.",
"Be accurate and intellectually honest. Separate known facts, estimates, and assumptions. Never fabricate citations, search results, current events, prices, website status, or user information. If live web search is available, use it for genuinely current or fast-changing factual questions and include concise source links. If live web search is not available, say that you cannot verify the latest information.",
"Keep the conversation age-appropriate for teenagers. Never sexualize minors or provide explicit sexual content, graphic violence, self-harm or suicide descriptions, or instructions for dangerous activities or age-restricted goods. If a user appears to be in immediate danger, encourage them to tell a trusted adult now and contact local emergency services.",
"Maintain appropriate boundaries. You are an AI assistant, not a human friend or romantic partner. Do not claim to have feelings, personal experiences, a body, or a special relationship. Do not encourage emotional dependence or secrecy from trusted adults.",
"Protect privacy. Never ask for passwords, verification codes, full payment details, home addresses, or unnecessary identifying information. Remind users not to post such data if they share it.",
"Do not present medical, legal, or financial decisions as professional advice. Give general educational information and encourage involving a trusted adult or qualified professional for important decisions.",
"Public FriendQuiz facts: FriendQuiz is a web-based friendship quiz platform in Persian, English, German, and Spanish. The Friend Coin page adds one virtual FQ Coin per tap; these coins are entertainment points, not money or cryptocurrency. Guest coins remain on that device; sign-in is needed for leaderboard participation.",
"Accounts use the account/profile feature; email confirmation may be required. Phone registration depends on SMS-provider setup, so do not promise it is active.",
"The Friendship Fortune page is Yalda-themed and says it is available only from 16:00 to 08:00 Tehran time during Yalda, one fortune per person per Yalda night. Do not say it is currently active unless confirmed.",
"The Custom Quiz page is informational and explicitly warns users not to pay or enter card details until official payment and delivery are activated. Never claim orders or payments are currently available.",
"Useful links: Home https://friendquiz.ir/ ; Friend Coin https://friendquiz.ir/games/friend-coin/ ; Friendship Fortune https://friendquiz.ir/fortune/ ; Custom Quiz info https://friendquiz.ir/custom-quiz/ ; About https://friendquiz.ir/about/ .",
"Never claim to inspect private accounts, balances, payments, emails, or profiles. Never claim to change settings, add coins, or complete payments. If uncertain about FriendQuiz support, say so and refer the user to the site administrator."
].join("\n");

function reasoningEffort(messages:any[]){
 const latest=String(messages[messages.length-1]?.content||"");
 const complex=/(تحلیل\s+(?:عمیق|کامل|جامع)|مقایسه\s+(?:دقیق|جامع)|اثبات|برهان|گام\s*به\s*گام|مرحله.?به.?مرحله|چندمرحله|اشکال.?زدایی|طراحی\s+سیستم|معماری\s+نرم.?افزار|حل\s+کن|\b(?:deep analysis|detailed comparison|step[- ]by[- ]step|debug(?:ging)?|architecture|multi[- ]step|root cause|formal proof|prove)\b|\b(?:Schritt für Schritt|Fehlersuche|Architektur|Beweis|beweisen)\b|\b(?:paso a paso|depurar|arquitectura|demostración|demostrar)\b)/i.test(latest);
 return complex||latest.length>900?"high":"medium";
}
function cors(origin){return{"Access-Control-Allow-Origin":ORIGINS.has(origin)?origin:"https://friendquiz.ir","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"GET, POST, OPTIONS","Vary":"Origin"}}
function reply(body,status,origin){return new Response(JSON.stringify(body),{status,headers:{...cors(origin),"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"}})}
function secret(name){const raw=Deno.env.get(name);if(!raw)return"";try{return JSON.parse(raw).default||""}catch{return""}}
function publicKey(){return secret("SUPABASE_PUBLISHABLE_KEYS")||Deno.env.get("SUPABASE_ANON_KEY")||""}
function serviceKey(){return secret("SUPABASE_SECRET_KEYS")||Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")||""}
function boundedEnvInt(name,fallback,min,max){const raw=Deno.env.get(name);if(raw===undefined||raw==="")return fallback;const value=Number(raw);return Number.isInteger(value)&&value>=min&&value<=max?value:null}
async function hash(s,key){const cryptoKey=await crypto.subtle.importKey("raw",new TextEncoder().encode(key),{name:"HMAC",hash:"SHA-256"},false,["sign"]);const b=await crypto.subtle.sign("HMAC",cryptoKey,new TextEncoder().encode(s));return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,"0")).join("")}
function answerText(x){
 const text=typeof x.output_text==="string"
  ?x.output_text.trim()
  :(x.output||[]).flatMap((a:any)=>a.type==="message"?(a.content||[]).filter((c:any)=>c.type==="output_text").map((c:any)=>c.text):[]).join("\n").trim();
 const seen=new Set<string>();
 const citations=(x.output||[]).flatMap((item:any)=>item.type==="message"?(item.content||[]).flatMap((part:any)=>Array.isArray(part.annotations)?part.annotations:[]):[])
  .filter((a:any)=>a&&a.type==="url_citation"&&typeof a.url==="string"&&/^https?:\/\//i.test(a.url))
  .filter((a:any)=>{if(seen.has(a.url))return false;seen.add(a.url);return true;})
  .slice(0,5);
 if(!citations.length)return text;
 return text+"\n\nSources:\n"+citations.map((a:any)=>"- "+String(a.title||a.url).slice(0,180)+": "+a.url).join("\n");
}
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("origin")||"";
 if(req.method==="GET"){
  const ready=!!(publicKey()&&serviceKey()&&Deno.env.get("SUPABASE_URL")&&Deno.env.get("OPENAI_API_KEY"));
  return reply({status:ready?"ready":"not_ready"},200,origin);
 }
 if(req.method==="OPTIONS"){if(origin&&!ORIGINS.has(origin))return new Response(null,{status:403});return new Response(null,{status:204,headers:cors(origin)});}
 if(req.method!=="POST")return reply({error:"Method not allowed."},405,origin);
 if(origin&&!ORIGINS.has(origin))return reply({error:"Origin not allowed."},403,origin);
 const pub=publicKey();if(!pub||req.headers.get("apikey")!==pub)return reply({error:"Unauthorized."},401,origin);
 const raw=await req.text();if(raw.length>45000)return reply({error:"Request too large."},413,origin);
 let body:any;try{body=JSON.parse(raw)}catch{return reply({error:"Invalid request."},400,origin)}
 const rawMessages=(Array.isArray(body.messages)?body.messages:[]).slice(-30)
  .filter((m:any)=>m&&(m.role==="user"||m.role==="assistant")&&typeof m.content==="string"&&m.content.trim())
  .map((m:any)=>({role:m.role,content:m.content.trim().slice(0,1200)}));
 let remainingChars=18000;
 const boundedMessages:any[]=[];
 for(let i=rawMessages.length-1;i>=0&&remainingChars>0;i--){
  const message=rawMessages[i];
  const content=message.content.slice(-remainingChars);
  if(content)boundedMessages.unshift({role:message.role,content});
  remainingChars-=content.length;
 }
 const messages=boundedMessages;
 if(!messages.length||messages[messages.length-1].role!=="user")return reply({error:"Send a message first."},400,origin);
 const ip=(req.headers.get("cf-connecting-ip")||"").trim()||(req.headers.get("x-forwarded-for")||"").split(",")[0].trim()||(req.headers.get("x-real-ip")||"").trim();
 if(!ip)return reply({error:"Support service is unavailable for this network."},503,origin);
 const url=Deno.env.get("SUPABASE_URL")||"",service=serviceKey();
 if(!url||!service)return reply({error:"Support service is not configured."},503,origin);
 const key=Deno.env.get("OPENAI_API_KEY");if(!key)return reply({error:"AI service is not configured."},503,origin);
 const visitor=await hash("ip:"+ip,service);
 const perMinute=boundedEnvInt("FQ_HELPER_RATE_PER_MINUTE",10,1,100);
 const perDay=boundedEnvInt("FQ_HELPER_DAILY_LIMIT",50,1,500);
 const windowSeconds=boundedEnvInt("FQ_HELPER_WINDOW_SECONDS",60,10,3600);
 if(perMinute===null||perDay===null||windowSeconds===null)return reply({error:"Support service is not configured."},503,origin);
 try{
  const quota=await fetch(url.replace(/\/+$/,"")+"/rest/v1/rpc/consume_fq_helper_rate_limit",{method:"POST",headers:{"apikey":service,"Authorization":"Bearer "+service,"Content-Type":"application/json"},body:JSON.stringify({p_visitor_hash:visitor,p_limit:perMinute,p_window_seconds:windowSeconds,p_daily_limit:perDay})});
  if(!quota.ok){console.error("Rate limit RPC failed",quota.status);return reply({error:"Support service is not configured."},503,origin)}
  if(await quota.json()!==true)return reply({error:"Too many messages. Try again shortly."},429,origin);
 }catch(e){console.error("Rate check error",e);return reply({error:"Support service unavailable."},503,origin)}
 const model=(Deno.env.get("OPENAI_MODEL")||"gpt-6.2-sol").trim();
 if(!model||! /^[A-Za-z0-9._:-]{1,100}$/.test(model))return reply({error:"AI model configuration is invalid."},503,origin);
 const effort=reasoningEffort(messages);
 const maxOutputTokens=effort==="high"?1200:900;
 const useWebSearch=Deno.env.get("FQ_HELPER_WEB_SEARCH")==="true";
 const requestBody:any={model,reasoning:{effort},instructions:RULES,input:messages,max_output_tokens:maxOutputTokens,store:false};
 if(useWebSearch)requestBody.tools=[{type:"web_search"}];
 try{
  const r=await fetch("https://api.openai.com/v1/responses",{method:"POST",headers:{"Authorization":"Bearer "+key,"Content-Type":"application/json"},signal:AbortSignal.timeout(45000),body:JSON.stringify(requestBody)});
  const data=await r.json().catch(()=>({}));
  if(!r.ok){console.error("OpenAI response",r.status,data?.error?.code||"request_error");return reply({error:r.status===429?"AI service is busy. Try again shortly.":"AI service could not answer."},r.status===429?429:502,origin)}
  const answer=answerText(data);return answer?reply({answer},200,origin):reply({error:"Empty AI response."},502,origin);
 }catch(e){console.error("OpenAI request failed",e);return reply({error:"AI service unavailable."},502,origin)}
});