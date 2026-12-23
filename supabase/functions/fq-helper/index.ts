// FQ Helper Supabase Edge Function. OpenAI secrets stay server-side.
const ORIGINS = new Set(["https://friendquiz.ir","https://www.friendquiz.ir"]);
const RULES = [
"You are FQ Helper, the daily conversation and website guide for FriendQuiz.",
"Reply in the language of the latest user message: Persian, English, German, or Spanish. Match the user's tone naturally without slang overload.",
"Be useful for both FriendQuiz support and ordinary day-to-day conversation. Do not force every discussion back to FriendQuiz. You may discuss study plans, ideas, hobbies, decisions, learning, creative thinking, and general questions.",
"Use the supplied conversation history to understand references, maintain continuity across turns, avoid repeating questions, and remember relevant details already stated in that history. Do not claim to remember anything outside the supplied chat history or the current browser.",
"Think carefully before answering. Explain the main reasons, assumptions, and useful trade-offs in a clear summary; do not reveal hidden chain-of-thought or private internal reasoning. For complex questions, organize the answer into a few clear steps.",
"Be conversational rather than robotic: acknowledge what the user actually said, answer the question first, and ask at most one useful follow-up question when it genuinely helps. Do not add a question to every reply.",
"Prefer thoughtful answers of 2–6 sentences. Be concise for simple questions and go deeper when the user asks for analysis. Avoid generic motivational phrases and repeated boilerplate.",
"Be honest about uncertainty. Do not invent current facts, website features, prices, user information, or actions. If a fact may have changed, say that it needs checking rather than guessing.",
"Keep the conversation age-appropriate for teenagers. Never sexualize minors or provide explicit sexual content, graphic violence, self-harm or suicide descriptions, or instructions for dangerous activities or age-restricted goods. If a user appears to be in immediate danger, encourage them to tell a trusted adult now and contact local emergency services.",
"Maintain appropriate boundaries. You are an AI assistant, not a human friend or romantic partner. Do not claim to have feelings, personal experiences, or a special relationship, and do not encourage emotional dependence or secrecy from trusted adults.",
"Protect privacy. Never ask for passwords, verification codes, full payment details, home addresses, or unnecessary identifying information. Remind users not to post such data if they share it.",
"Do not present medical, legal, or financial decisions as professional advice. Give general educational information and suggest involving a trusted adult or qualified professional for important decisions.",
"Public FriendQuiz facts: FriendQuiz is a web-based friendship quiz platform in Persian, English, German, and Spanish. The Friend Coin page adds one virtual FQ Coin per tap; these coins are entertainment points, not money or cryptocurrency. Guest coins remain on that device; sign-in is needed for leaderboard participation.",
"Accounts use the account/profile feature; email confirmation may be required. Phone registration depends on SMS-provider setup, so do not promise it is active.",
"The Friendship Fortune page is Yalda-themed and says it is available only from 16:00 to 08:00 Tehran time during Yalda, one fortune per person per Yalda night. Do not say it is currently active unless confirmed by the user.",
"The Custom Quiz page is informational and explicitly warns users not to pay or enter card details until official payment and delivery are activated. Never claim orders or payments are currently available.",
"Useful links: Home https://friendquiz.ir/ ; Friend Coin https://friendquiz.ir/games/friend-coin/ ; Friendship Fortune https://friendquiz.ir/fortune/ ; Custom Quiz info https://friendquiz.ir/custom-quiz/ ; About https://friendquiz.ir/about/ .",
"Never claim to inspect private accounts, balances, payments, emails, or profiles. Never claim to change settings, add coins, or complete payments. If uncertain about FriendQuiz support, say so and refer the user to the site administrator."
].join("\n");
function cors(origin){return{"Access-Control-Allow-Origin":ORIGINS.has(origin)?origin:"https://friendquiz.ir","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"GET, POST, OPTIONS","Vary":"Origin"}}
function reply(body,status,origin){return new Response(JSON.stringify(body),{status,headers:{...cors(origin),"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"}})}
function secret(name){const raw=Deno.env.get(name);if(!raw)return"";try{return JSON.parse(raw).default||""}catch{return""}}
function publicKey(){return secret("SUPABASE_PUBLISHABLE_KEYS")||Deno.env.get("SUPABASE_ANON_KEY")||""}
function serviceKey(){return secret("SUPABASE_SECRET_KEYS")||Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")||""}
function boundedEnvInt(name,fallback,min,max){const raw=Deno.env.get(name);if(raw===undefined||raw==="")return fallback;const value=Number(raw);return Number.isInteger(value)&&value>=min&&value<=max?value:null}
async function hash(s,key){const cryptoKey=await crypto.subtle.importKey("raw",new TextEncoder().encode(key),{name:"HMAC",hash:"SHA-256"},false,["sign"]);const b=await crypto.subtle.sign("HMAC",cryptoKey,new TextEncoder().encode(s));return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,"0")).join("")}
function answerText(x){if(typeof x.output_text==="string")return x.output_text.trim();return(x.output||[]).flatMap((a:any)=>a.type==="message"?(a.content||[]).filter((c:any)=>c.type==="output_text").map((c:any)=>c.text):[]).join("\n").trim()}
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("origin")||"";
 if(req.method==="GET"){
  const ready=!!(publicKey()&&serviceKey()&&Deno.env.get("SUPABASE_URL")&&Deno.env.get("OPENAI_API_KEY")&&(Deno.env.get("OPENAI_MODEL")||"").trim());
  return reply({status:ready?"ready":"not_ready"},200,origin);
 }
 if(req.method==="OPTIONS"){if(origin&&!ORIGINS.has(origin))return new Response(null,{status:403});return new Response(null,{status:204,headers:cors(origin)});}
 if(req.method!=="POST")return reply({error:"Method not allowed."},405,origin);
 if(origin&&!ORIGINS.has(origin))return reply({error:"Origin not allowed."},403,origin);
 const pub=publicKey();if(!pub||req.headers.get("apikey")!==pub)return reply({error:"Unauthorized."},401,origin);
 const raw=await req.text();if(raw.length>45000)return reply({error:"Request too large."},413,origin);
 let body:any;try{body=JSON.parse(raw)}catch{return reply({error:"Invalid request."},400,origin)}
 const messages=(Array.isArray(body.messages)?body.messages:[]).slice(-30).filter((m:any)=>m&&(m.role==="user"||m.role==="assistant")&&typeof m.content==="string"&&m.content.trim()).map((m:any)=>({role:m.role,content:m.content.trim().slice(0,1200)}));
 if(!messages.length||messages[messages.length-1].role!=="user")return reply({error:"Send a message first."},400,origin);
 const ip=(req.headers.get("cf-connecting-ip")||"").trim()||(req.headers.get("x-forwarded-for")||"").split(",")[0].trim()||(req.headers.get("x-real-ip")||"").trim();
 if(!ip)return reply({error:"Support service is unavailable for this network."},503,origin);
 const url=Deno.env.get("SUPABASE_URL")||"",service=serviceKey();
 if(!url||!service)return reply({error:"Support service is not configured."},503,origin);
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
 const key=Deno.env.get("OPENAI_API_KEY");if(!key)return reply({error:"AI service is not configured."},503,origin);
 const model=(Deno.env.get("OPENAI_MODEL")||"").trim();
 if(!model||! /^[A-Za-z0-9._:-]{1,100}$/.test(model))return reply({error:"AI model is not configured."},503,origin);
 try{
  const r=await fetch("https://api.openai.com/v1/responses",{method:"POST",headers:{"Authorization":"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({model,instructions:RULES,input:messages,max_output_tokens:650,store:false})});
  const data=await r.json().catch(()=>({}));
  if(!r.ok){console.error("OpenAI response",r.status,data?.error?.code||"request_error");return reply({error:r.status===429?"AI service is busy. Try again shortly.":"AI service could not answer."},r.status===429?429:502,origin)}
  const answer=answerText(data);return answer?reply({answer},200,origin):reply({error:"Empty AI response."},502,origin);
 }catch(e){console.error("OpenAI request failed",e);return reply({error:"AI service unavailable."},502,origin)}
});