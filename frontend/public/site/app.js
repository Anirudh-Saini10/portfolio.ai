/* ===================== helpers ===================== */
const $=s=>document.querySelector(s);
let toastT;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2200)}
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const CFG=(()=>{try{return JSON.parse($('#site-cfg').textContent)}catch(e){return {}}})();
const API=String(CFG.api||'').replace(/\/$/,'');
const MAIL='aniruddhasaini@gmail.com',SPOTIFY_ME='https://open.spotify.com/user/4az49t3m8921mxycza415f5t7';
// Resume buttons: open the PDF in a new tab and download it too (a plain link can only do one).
document.addEventListener('click',e=>{const a=e.target.closest('a[download][href$=".pdf"]');if(!a||!e.isTrusted||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey)return;
  e.preventDefault();window.open(a.href,'_blank','noopener');const d=document.createElement('a');d.href=a.href;d.download=a.getAttribute('download')||'';document.body.appendChild(d);d.click();d.remove()});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const IST=()=>new Date(Date.now()+5.5*3600e3);
/* v7: public playlists only (no LateNights, no Extras and Tribute Archive, nothing marked personal) */
const MOODS=[
 ["Emotion (Nostalgic Melancholy)","#8b8cff",[["Destiny","Romantic ballads"],["MCP.Preset","Melodic chill pop"],["CAF.Preset","Country, acoustic, folk"],["DeadPan","Raw sadness"]]],
 ["hard/heat/rock","#ff4d4d",[["BBR.Preset","Boom bap rap"],["THR.Preset","Trap hip-hop"],["RageProMax","Rage, hyper-trap"],["Electric Rock","Hard rock, metal"],["UKD.Preset","UK drill"]]],
 ["Groove N Dance","#ff4fa3",[["GRP.Preset","Groove pop"],["NRG","Pure energy"],["DanceRnBRap","Dance-pop rap"],["2000sClub","2000s club hits"],["GRP2.Preset","Dance pop"],["Dancehall","Dancehall"]]],
 ["Midnight Drive","#b06cff",[["RBP.Preset","Nighttime R&B"],["MSP.Preset","Midnight synth pop"],["MSR.Preset","Midnight-style rap"],["Electronica Radio","Indie electronic"],["VTR.Preset","Cloud rap"],["MSB.Preset","Midnight synth R&B"]]],
 ["FeelGood / Chill","#ffd23f",[["MTR.Preset","Melodic trap rap"],["BRP.Preset","Bedroom pop"],["FGP.Preset","Feel-good pop"],["CDP.Preset","Chill EDM pop"],["Golden Rock","Classic rock"]]],
 ["ABEKANI","#2ec4b6",[["ABEKANI 6M","Melodic house"],["ABEKANI 2C","Club house"],["ABEKANI 7L","Lo-fi house"],["ABEKANI 1T","Trance, future bass"],["ABEKANI 4H","Hard and tech house"],["ABEKANI 3I","Ibiza and Afro house"],["ABEKANI 5F","Festival EDM"]]],
 ["Introspect/Luxe","#e0a050",[["Jazz Rap","Jazzy rap"],["Luxe Rap","Luxury rap"],["MDR.Preset","Melancholic, deep rap"]]],
 ["Hindi","#ff8a3d",[["Moody Hindi",""],["Bolly Dancey",""],["Hindi Peak",""],["OldyGoldy",""],["HindiHipHop",""]]],
 ["Heaven","#8fd3ff",[["Sleep-Lofi/Piano","Lo-fi and piano"],["NSL.Preset","Neo soul"],["Dream Rock","Floating indie rock"],["soul 💙",""]]]];
const ALLP=MOODS.flatMap(m=>m[2].map(p=>[p[0],p[1],m[0]]));
const POTD=(()=>{const d=new Date(Date.now()+5.5*3600e3).toISOString().slice(0,10);let h=0;for(const c of d)h=(h*31+c.charCodeAt(0))>>>0;return ALLP[h%ALLP.length]})();
addEventListener('scroll',()=>$('#top').classList.toggle('solid',scrollY>40));

/* ===================== dithered live background ===================== */
const ACC={lime:{c:'#c8f54a',d:'#4d6b00',g:[200,245,74]},blue:{c:'#4f7cff',d:'#2f56d6',g:[79,124,255]},orange:{c:'#ff5a1f',d:'#d9430c',g:[255,90,31]}};
let accN=(()=>{try{const v=localStorage.getItem('acc');return ACC[v]?v:'orange'}catch(e){return 'orange'}})(),GL=ACC[accN].g;
const bg=$('#bg'),bctx=bg.getContext('2d');const S=4;let BW,BH,off,octx,img;
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
let mx=-9999,my=-9999,smx=-9999,smy=-9999;
addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;if(smx<-999){smx=mx;smy=my}});
let MK;const QZS='.sh,.role,.hero .lead,.hero .stats,.ctas,footer .wrap';
function bgResize(){bg.width=innerWidth;bg.height=innerHeight;BW=Math.ceil(innerWidth/S);BH=Math.ceil(innerHeight/S);off=document.createElement('canvas');off.width=BW;off.height=BH;octx=off.getContext('2d');img=octx.createImageData(BW,BH);MK=new Float32Array(BW*BH)}
bgResize();addEventListener('resize',bgResize);
let last=0,mainOn=true;
function bgFrame(ts){
  requestAnimationFrame(bgFrame);
  if(!mainOn||ts-last<33)return;last=ts;
  MK.fill(1);
  document.querySelectorAll(QZS).forEach(e=>{const r=e.getBoundingClientRect();if(r.bottom<-40||r.top>innerHeight+40||!r.width)return;const P=34;
    const x0=Math.max(0,(r.left-P)/S|0),x1=Math.min(BW-1,Math.ceil((r.right+P)/S)),y0=Math.max(0,(r.top-P)/S|0),y1=Math.min(BH-1,Math.ceil((r.bottom+P)/S));
    for(let y=y0;y<=y1;y++){const py=y*S+2,dy=Math.max(r.top-py,0,py-r.bottom);for(let x=x0;x<=x1;x++){const px=x*S+2,dx=Math.max(r.left-px,0,px-r.right),f=Math.min(1,Math.hypot(dx,dy)/P),k=.12+.88*f*f*(3-2*f),i=y*BW+x;if(k<MK[i])MK[i]=k}}});
  const t=RM?0:ts*.00012, d=img.data;
  smx+=(mx-smx)*.12;smy+=(my-smy)*.12;
  const cx=smx/S,cy=smy/S,sc=Math.min(1,scrollY/innerHeight);
  for(let y=0;y<BH;y++){
    const fy=y/BH, base=(.18+.55*fy*fy)*(1-.42*sc);
    const sy=Math.sin(y*.031+t*2.1);
    for(let x=0;x<BW;x++){
      let v=.5+.27*Math.sin(x*.043+t*3+sy*1.6)+.23*Math.sin(y*.052-t*2.4+Math.sin(x*.019-t*1.3)*2);
      v=v*v*base;
      const dx=x-cx,dy=y-cy,l=Math.exp(-(dx*dx+dy*dy)/700);
      v+=l*.55;v*=MK[y*BW+x];
      const i=(y*BW+x)*4,on=v>BAY[((y&3)<<2)|(x&3)];
      if(on){const a=Math.min(1,l*1.6);d[i]=40+(GL[0]-40)*a;d[i+1]=39+(GL[1]-39)*a;d[i+2]=36+(GL[2]-36)*a}
      else{d[i]=10;d[i+1]=10;d[i+2]=10}
      d[i+3]=255;
    }
  }
  octx.putImageData(img,0,0);bctx.imageSmoothingEnabled=false;bctx.drawImage(off,0,0,BW*S,BH*S);
}
requestAnimationFrame(bgFrame);

/* ===================== name scramble ===================== */
(function(){
  const h=$('#name'),lines=['ANIRUDDHA','SAINI'],G='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#';
  h.innerHTML=lines.map(w=>[...w].map(c=>`<span class="l" data-c="${c}">${c}</span>`).join('')).join('<br>')+'<span class="sq"></span>';
  if(RM)return;const ls=[...h.querySelectorAll('.l[data-c]')];
  ls.forEach((el,i)=>{let n=0;const stop=8+i*2;const iv=setInterval(()=>{if(n++>=stop){el.textContent=el.dataset.c;clearInterval(iv)}else el.textContent=G[Math.random()*G.length|0]},45)});
})();

/* ===================== the full stop after my name picks the accent ===================== */
function setAcc(n){if(!ACC[n])return;accN=n;GL=ACC[n].g;document.documentElement.dataset.acc=n;try{localStorage.setItem('acc',n)}catch(e){}
  if(window.__curSvg)document.documentElement.style.setProperty('--curp',window.__curSvg(ACC[n].c,'#0a0a0a'));
  document.querySelectorAll('.accpick button').forEach(b=>b.classList.toggle('on',b.dataset.a===n))}
(function(){
  document.documentElement.dataset.acc=accN;
  const pk=document.createElement('div');pk.className='accpick';pk.setAttribute('role','dialog');pk.setAttribute('aria-label','Accent colour');
  pk.innerHTML=[['orange','Orange'],['lime','Lime'],['blue','Blue']].map(([k,t])=>`<button data-a="${k}" title="${t}" aria-label="${t}" style="--c:${ACC[k].c}" class="${k===accN?'on':''}"></button>`).join('');
  document.body.appendChild(pk);
  const close=()=>pk.classList.remove('on');
  document.addEventListener('click',e=>{
    const dot=e.target.closest('#name .sq');
    if(dot){const r=dot.getBoundingClientRect();pk.style.left=Math.min(innerWidth-130,r.right+12+scrollX)+'px';pk.style.top=(r.bottom-34+scrollY)+'px';pk.classList.toggle('on');return}
    const b=e.target.closest('.accpick button');if(b){setAcc(b.dataset.a);return}
    if(!e.target.closest('.accpick'))close()});
  addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  addEventListener('scroll',close,{passive:true});
})();

/* ===================== now playing: filled by liveNow() further down ===================== */

/* ===================== ask (v5: a room, with a sources rail) ===================== */
const QS=["Introduce yourself","What did Aniruddha do at Optimist?","Explain ProctorVision technically.","What is his strongest project?","What did Aniruddha build at Litify as co-founder?","Why hire Aniruddha for a full-stack role?"];
const CANNED={
 "Introduce yourself":{s:[["profile.md","about",.81,"Full-stack developer and AI automation engineer. B.Tech in CSE (AI/ML) at Manipal University Jaipur, 2023 to 2027, on the Dean's List…"],["resume.md","summary",.77,"Builds production systems end to end, from real-time data pipelines to LLM-integrated interfaces. Looking for full-time roles building AI-integrated full-stack systems."]],a:"I'm Aniruddha, a full-stack developer who builds AI into real products. I'm doing a B.Tech in CSE (AI/ML) at Manipal University Jaipur<sup>1</sup>. At Optimist I built Pulse, the platform that monitors 7,700+ smart ACs, and I co-founded Litify, a room-décor store, where I ran product and go-to-market<sup>2</sup>."},
 "What did Aniruddha do at Optimist?":{s:[["optimist.md","pulse",.88,"Built Pulse, Optimist's internal IoT fleet platform (Next.js/TypeScript + FastAPI/PostgreSQL), replacing a vendor admin panel. Used by management, service, R&D and sales…"],["optimist.md","pipeline",.84,"Celery workers poll the IoT vendor's REST API every ~8 min, decode fault bitmasks and raw sensor values, and upsert idempotently into PostgreSQL (3.6M+ readings)…"],["resume.md","experience",.69,"Shipped to AWS (EC2 Docker Compose, RDS, ElastiCache, Amplify) with GitHub Actions CI and 250+ pytest tests…"]],a:"He built Pulse, Optimist's internal fleet platform, which replaced a vendor admin panel. Management, service, R&D and sales use it to watch 7,700+ smart ACs<sup>1</sup>. Celery workers pull telemetry every ~8 minutes into PostgreSQL, 3.6M+ readings so far, and a rule engine checks the whole fleet for 17 fault flags in about 11 seconds<sup>2</sup>. It runs on AWS with 250+ tests, and LLMs answer questions through function calling over typed endpoints, never raw SQL<sup>3</sup>."},
 "Explain ProctorVision technically.":{s:[["proctorvision.md","pipeline",.84,"Frames are downscaled to 480 px, compressed to JPEG at 0.6 and sent over a WebSocket at 5 FPS. MediaPipe FaceLandmarker runs in VIDEO mode…"],["proctorvision.md","scoring",.79,"Each violation adds its weight to a risk score that halves every 12 seconds, clamped to 0–100. Phone 45, multiple faces 50…"],["ProctorVision","seed",.71,"Outputs a final integrity score and a downloadable PDF report for the teacher."]],a:"The browser streams webcam frames at 5 fps over a WebSocket. MediaPipe finds 478 face landmarks, and solvePnP turns six of them into head yaw and pitch. Looking more than 35° sideways or 30° up or down for 1.5 s is flagged<sup>1</sup>. YOLOv8n checks every third frame for a phone. Every flag adds to a risk score that halves every 12 seconds<sup>2</sup>, and the session ends with a PDF report for the teacher<sup>3</sup>."}
};
$('#sugg').innerHTML=QS.map(q=>`<button type="button">${q}</button>`).join('');
$('#sugg').onclick=e=>{const b=e.target.closest('button');if(b)ask(b.textContent)};
$('#qform').onsubmit=e=>{e.preventDefault();const v=$('#q').value.trim();if(v)ask(v)};
let asking=0;const wait=ms=>new Promise(r=>setTimeout(r,ms));
// The backend sleeps on Hugging Face when nobody asks for a while. Knock on the door as soon as the page opens.
if(API)fetch(API+'/health',{signal:AbortSignal.timeout(90000)}).catch(()=>{});
async function askApi(q,ms=90000){const r=await fetch(API+'/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:q}),signal:AbortSignal.timeout(ms)});if(!r.ok)throw new Error('ask '+r.status);return r.json()}
const fmtAns=t=>esc(String(t||'').trim()).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n{2,}/g,'<br><br>').replace(/\n/g,'<br>');
const srcsOf=d=>(d.sources||[]).map(s=>({name:s.project_name||'general',sim:Math.max(0,Math.min(1,+s.similarity||0)),text:s.content||''}));
const srcRow=(s,i)=>`<div class="sc2"><div class="r1"><span><span class="n">${i+1}</span><b>${esc(s.name)}</b>${s.part?' · '+esc(s.part):''}</span><span class="v">${s.sim.toFixed(2)}</span></div><div class="bar2"><i data-w="${s.sim*100}"></i></div>${s.text?`<p>${esc(s.text)}</p>`:''}</div>`;
const dot=(c='var(--mute)')=>`<span class="dot" style="animation:none;background:${c}"></span>`;
async function ask(q){
  const id=++asking;$('#q').value='';const th=$('#thread');
  const em=th.querySelector('.empty2');if(em)em.remove();
  const turn=document.createElement('div');turn.className='turn';turn.innerHTML='<div class="tq"></div><div class="ta"><div class="step"><span class="dot"></span>Searching my notes</div></div>';
  turn.querySelector('.tq').textContent=q;th.appendChild(turn);th.scrollTop=th.scrollHeight;
  $('#srcHint').textContent='Used for: “'+q+'”';$('#srcs').innerHTML='';
  const ta=turn.querySelector('.ta'),step=ta.querySelector('.step');
  const slow=setTimeout(()=>{if(id===asking)step.innerHTML='<span class="dot"></span>Waking the twin up. It naps when nobody’s asking, so the first answer takes a little longer'},6000);
  let html=null,sl=[],note='';
  try{const d=await askApi(q);html=fmtAns(d.answer);sl=srcsOf(d)}
  catch(e){const c=CANNED[q];if(c){html=c.a;sl=c.s.map(s=>({name:s[0],part:s[1],sim:s[2],text:s[3]}));note='The twin is offline right now, so this is one of my saved answers'}}
  clearTimeout(slow);if(id!==asking)return;
  if(html===null){step.innerHTML=dot('var(--acc)')+'The twin couldn’t answer just now. Try again in a minute, or email me';return}
  $('#srcs').innerHTML=sl.length?sl.map(srcRow).join(''):'<p class="m">No note matched closely, so it answered from what it knows about me in general.</p>';
  [...$('#srcs').querySelectorAll('.sc2')].forEach((r,i)=>setTimeout(()=>{r.classList.add('in');const b=r.querySelector('i');b.style.width=b.dataset.w+'%'},i*140));
  step.innerHTML=dot()+(sl.length?`Found ${sl.length} note${sl.length===1?'':'s'} · answering`:'Answering');
  const a=document.createElement('p');a.className='ans';ta.appendChild(a);
  const toks=html.split(/(<sup>\d<\/sup>|<br>|<\/?b>|\s+)/).filter(Boolean);let acc='';
  for(const tk of toks){if(id!==asking)break;acc+=tk;a.innerHTML=acc;th.scrollTop=th.scrollHeight;if(!RM&&!tk.startsWith('<'))await wait(tk.trim()?18:0)}
  a.innerHTML=html;
  const tl=document.createElement('div');tl.className='tools';tl.innerHTML='<button type="button" data-act="hear">Hear it ▸</button><button type="button" data-act="copy">Copy</button>';ta.appendChild(tl);
  step.innerHTML=dot()+(note||(sl.length?`Answered from ${sl.length} note${sl.length===1?'':'s'} · sources on the right`:'Answered from what it knows about me'));
}
$('#thread').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.closest('.ta').querySelector('.ans');if(!a)return;
  if(b.dataset.act==='copy'){navigator.clipboard&&navigator.clipboard.writeText(a.innerText);toast('Copied')}else speak(a.innerText,b)});

/* reading answers out loud: Kokoro through /api/speak, or the browser's own voice */
let voice=null;
function hush(){if(voice){voice.pause();voice=null}speechSynthesis&&speechSynthesis.cancel();document.querySelectorAll('[data-act=hear].on').forEach(b=>{b.classList.remove('on');b.textContent='Hear it ▸'})}
function browserSay(t,done){if(!window.speechSynthesis)return done();const u=new SpeechSynthesisUtterance(t);const v=speechSynthesis.getVoices().find(v=>/en/i.test(v.lang));if(v)u.voice=v;u.rate=.98;u.onend=u.onerror=done;speechSynthesis.speak(u)}
async function speak(t,btn){const was=btn.classList.contains('on');hush();if(was)return;btn.classList.add('on');btn.textContent='Stop ■';const done=()=>{btn.classList.remove('on');btn.textContent='Hear it ▸'};
  try{const r=await fetch('/api/speak',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:t})});
    if(!btn.classList.contains('on'))return;
    if(r.headers.get('x-tts-fallback')==='browser'||!(r.headers.get('content-type')||'').startsWith('audio/'))return browserSay(t,done);
    const u=URL.createObjectURL(await r.blob());voice=new Audio(u);voice.onended=voice.onerror=()=>{URL.revokeObjectURL(u);voice=null;done()};await voice.play()}
  catch(e){if(btn.classList.contains('on'))browserSay(t,done)}}

/* ===================== work (v5: everything visible) ===================== */
const IMG={logo:"/brand/litify-logo.webp",store:"/brand/litify-store.webp"};
const SHIELD='<svg viewBox="0 0 24 24" fill="none" stroke="#efeee8" stroke-width="2" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.6-3 8.3-7 10-4-1.7-7-5.4-7-10V6z"/></svg>';
const LITIFY={role:"Co-founder & product lead",period:"May 2025 — present",pitch:"Light up your space. A room-décor store: posters, tapestries, rugs and lights.",d:"I co-founded Litify and took it from an idea to a live store, with a product catalogue, cart, coupons and Razorpay checkout. I owned the product lifecycle and the go-to-market, and learned the operational side of a consumer brand first-hand.",hl:["Built the store from scratch: catalogue, cart, coupon system and checkout flow","WordPress and Elementor Pro, with custom front-end components and Razorpay payments","Owned the product lifecycle: ideation, UI/UX, conversion-funnel analysis, and changes driven by real customer behaviour","Ran go-to-market: brand identity, digital marketing and customer acquisition","Handled the operations: inventory, fulfilment and customer feedback loops"],stack:["WordPress","Elementor Pro","Razorpay","Custom front-end components"]};
const OPT={role:"Full-Stack Engineer (Intern)",period:"June 2026 — present",place:"Gurugram",head:"Pulse: the internal fleet platform for 7,700+ smart ACs",d:"I built Pulse, Optimist's internal IoT fleet platform, in Next.js and TypeScript on FastAPI and PostgreSQL. It replaced a vendor admin panel, and management, service, R&D and sales now use it to monitor 7,700+ provisioned smart ACs, about 1,400 of them in customer homes.",
 nums:[["7,700+","smart ACs monitored"],["3.6M+","diagnostic readings"],["11s","roughly, to score the whole fleet"],["250+","pytest tests"]],
 hl:["Telemetry ingestion: Celery workers poll the IoT vendor's REST API every ~8 minutes, decode fault bitmasks and raw sensor values, and upsert them idempotently into PostgreSQL","R&D's fault-flagging spec as a rule engine: 17 flags across 3 severities, with hourly batch rollups and live overlays cached in Redis","Cooling and energy analytics: session detection, time-to-comfort and root-cause classification. Found and fixed a runtime bug that overstated usage by up to 262 h a day","LLMs (Gemini and Claude behind a provider abstraction) for per-unit diagnostics and plain-language questions, through function calling over typed endpoints, never raw SQL","Shipped on AWS (EC2 with Docker Compose, RDS, ElastiCache, Amplify) with GitHub Actions CI","JWT auth with role-based access, TOTP two-factor sign-in, audited access to customer data, an OAuth sync of 1,700+ app accounts, and Google Sheets reconciliation of sales against device data","Separately built and deployed an invoice-tracking web app for the finance team"],
 stack:["Next.js","TypeScript","FastAPI","PostgreSQL","Redis","Celery","Docker","AWS"]};
const PV={d:"An exam-proctoring platform that watches a candidate's webcam during a test and flags cheating as it happens: looking away, a phone in frame, someone helping, talking, or switching tabs.",hl:["MediaPipe FaceMesh (478 3D landmarks) and YOLOv8 cross-check gaze against each candidate's baseline and catch phones or outside help","Head pose from OpenCV solvePnP (Euler angles), speech from mouth aspect ratio (MAR above 0.4), and tab-switch detection","Async FastAPI handlers over streaming WebSockets turn weighted violations into a live 0–100 integrity score","Proctors see live risk and evidence screenshots, and a PDF report is generated when the session ends"],tags:["React","FastAPI","Python","OpenCV","MediaPipe","YOLOv8","WebSockets","Hugging Face Spaces"],url:"https://anirudhsaini-proctorvision.hf.space/"};
const PROJ=[
 {n:"Portfolio.AI",cat:"RAG",st:"Live",t:"This site: an AI twin that answers questions about my work",d:"Ask it anything in plain language. The question is embedded, matched against my notes in Supabase pgvector, and answered by an LLM, with the notes it used shown alongside. It can read its answers out loud, too.",tags:["Next.js","FastAPI","Supabase pgvector","SentenceTransformers","DeepSeek V4 Flash","Kokoro TTS"],self:1},
 {n:"ATSense",cat:"LLM",st:"Live",t:"An AI resume checker for any job description",d:"Paste a resume and a job description. Gemini 2.0 Flash, driven by structured JSON prompts, returns a match score, the skill gaps, the resume's strengths and rewritten bullet points. A custom JSON parser with error handling keeps the output reliable, on a modular backend.",tags:["Gemini API","Prompt engineering","JSON","Python"],url:"https://atsense-analyse.vercel.app/"},
 {n:"SpamSentry",cat:"NLP",st:"Live",t:"A spam-message classifier you can try",d:"DistilBERT fine-tuned on 5,574 real SMS messages to over 97% accuracy. Paste a message into the Streamlit app and see straight away whether it's spam. Trained end to end with a custom PyTorch tokenization pipeline.",tags:["PyTorch","DistilBERT","Hugging Face","Streamlit"],url:"https://spamsentry-scam-detector.streamlit.app/"},
 {n:"PetPal",cat:"Product",st:"Building",t:"An AI companion app for pet owners",d:"A digital twin of your pet that learns its personality over time. It helps triage health issues, recommends products for its breed and habits, and remembers past conversations. Built on Claude, LangChain and Supabase.",tags:["Claude","LangChain","Supabase","Next.js"],url:"https://pet-pal-love.vercel.app/"}];
const CERTS=[
 {g:"Machine learning",t:"Machine Learning Specialization",i:"Stanford · Coursera",d:"3-course specialization",u:"https://www.coursera.org/account/accomplishments/specialization/certificate/VTE1I4VIQACW"},
 {g:"Machine learning",t:"Introduction to Machine Learning",i:"NPTEL · IIT Madras",d:"Elite certification",u:"https://archive.nptel.ac.in/content/noc/NOC25/SEM2/Ecertificates/106/noc25-cs91/Course/NPTEL25CS91S45740127810365472.pdf"},
 {g:"Deep learning",t:"Deep Learning",i:"NPTEL · IIT Ropar",d:"Elite + Silver Medal",u:"https://drive.google.com/file/d/15axQSQ-NNZ_6rVtJsjujFxcdul6Lmzi6/view?usp=sharing"},
 {g:"Deep learning",t:"Neural Networks and Deep Learning",i:"DeepLearning.AI · Coursera",d:"",u:"https://www.coursera.org/account/accomplishments/verify/P665ANQTJOI1"},
 {g:"Generative AI and RAG",t:"Generative AI Engineering with LLMs: Fine-Tuning Transformers",i:"IBM · Coursera",d:"",u:"https://www.coursera.org/account/accomplishments/verify/M7RPM1F6YC16"},
 {g:"Generative AI and RAG",t:"Fundamentals of AI Agents Using RAG and LangChain",i:"IBM · Coursera",d:"",u:"https://www.coursera.org/account/accomplishments/verify/42QLJ8IR0ARZ"},
 {g:"Generative AI and RAG",t:"Generative AI Applications with RAG and LangChain",i:"IBM · Coursera",d:"",u:"https://coursera.org/share/8be3f2cc5e8d1523f40f7d84fd5f7572"},
 {g:"Algorithms",t:"Design and Analysis of Algorithms",i:"NPTEL",d:"",u:"https://archive.nptel.ac.in/noc/Ecertificate/?q=NPTEL25CS23S44270088201240671"},
 {g:"Awards",t:"Dean's List Award",i:"Manipal University Jaipur",d:"",u:""},
 {g:"Awards",t:"Student Excellence Award",i:"Manipal University Jaipur",d:"",u:""},
 {g:"Awards",t:"Model United Nations Awardee",i:"Public speaking and diplomacy",d:"",u:""}];
const STACK=[
 ["Languages","What I write in",[["TypeScript","typescript"],["JavaScript","javascript"],["Python","python"],["SQL",""]],""],
 ["Frontend","Interfaces",[["React","react"],["Next.js","nextdotjs"],["TanStack Query","reactquery"],["Zustand",""],["Tailwind CSS","tailwindcss"],["shadcn/ui","shadcnui"],["D3.js","d3"],["Framer Motion","framer"]],"Also Recharts for charts."],
 ["Backend","APIs and workers",[["FastAPI","fastapi"],["SQLAlchemy","sqlalchemy"],["Pydantic","pydantic"],["Celery","celery"]],"REST API design, WebSockets, server-sent events, JWT and OAuth 2.0."],
 ["Data and infra","Where it runs",[["PostgreSQL","postgresql"],["Redis","redis"],["Supabase","supabase"],["Docker","docker"],["AWS",""],["GitHub Actions","githubactions"],["Linux","linux"],["Git","git"]],"AWS: EC2, RDS, ElastiCache and Amplify. CI/CD with GitHub Actions."],
 ["Testing","Keeping it honest",[["pytest","pytest"],["Vitest","vitest"],["Playwright",""]],""],
 ["AI engineering","LLMs in real products",[["LangChain","langchain"],["n8n","n8n"],["Claude","anthropic"],["Gemini","googlegemini"]],"LLM integration, function calling, RAG pipelines, vector databases (pgvector) and prompt engineering."],
 ["ML and deep learning","Models and vision",[["PyTorch","pytorch"],["Hugging Face","huggingface"],["scikit-learn","scikitlearn"],["OpenCV","opencv"],["MediaPipe",""],["YOLO",""]],"Fine-tuning (LoRA, PEFT), CNNs, Transformers, computer vision and NLP."]];
const ab=n=>{if(n.length<=4)return n.toUpperCase();const c=n.replace(/[^A-Z]/g,'');return c.length>=2?c.slice(0,3):n.slice(0,2).toUpperCase()};
const stackL=a=>`<p class="stk">${a.join('<i>/</i>')}</p>`;
const meta=a=>`<div class="meta3">${a.join('<i>·</i>')}</div>`;
const hlH=(a,two)=>`<ul class="hl${two?' hl2':''}">${a.map(l=>`<li>${l}</li>`).join('')}</ul>`;
const numsH=m=>`<div class="nums">${m.map(x=>`<div><b>${x[0].replace('.','<i class="dp"></i>')}</b><span>${x[1]}</span></div>`).join('')}</div>`;
let certF='all';
const WR={
 startup:()=>`<div class="pn lit"><div class="top2"><div>
   <img class="lit-logo" src="${IMG.logo}" alt="Litify">
   ${meta([`<span>${LITIFY.role}</span>`,`<span>${LITIFY.period}</span>`,'<span>Live store</span>'])}
   <p class="tl" style="margin-top:14px">${LITIFY.pitch}</p><p class="ds">${LITIFY.d}</p>${stackL(LITIFY.stack)}
   <div class="acts"><a class="btn sm ac" href="https://litify.shop/" target="_blank">Visit litify.shop ↗</a><a class="btn sm" href="#ask" data-ask="${QS[4]}">Ask the twin about it →</a></div>
  </div><div><div class="shot"><div class="bar"><span></span><span></span><span></span><em>litify.shop</em></div><img src="${IMG.store}" alt="The Litify storefront"></div><p class="cap">The live store. Posters, tapestries, rugs and lights.</p></div></div>
  <div class="lbl">What I did</div>${hlH(LITIFY.hl,1)}</div>`,
 experience:()=>`<div class="pn opt"><div class="top2"><div>
   ${meta(['<b>Optimist</b>',`<span>${OPT.role}</span>`,`<span>${OPT.period}</span>`,`<span>${OPT.place}</span>`])}
   <h3>Pulse</h3><p class="tl">The internal fleet platform for 7,700+ smart ACs</p><p class="ds">${OPT.d}</p>${stackL(OPT.stack)}
   <div class="acts"><a class="btn sm" href="#ask" data-ask="${QS[1]}">Ask the twin about it →</a></div>
  </div><div class="fleet"><canvas id="fleetC" width="440" height="280"></canvas><div class="lg"><span style="--c:#2a2a27">One AC</span><span style="--c:#c8c7c0">In a customer's home</span><span style="--c:#ffbe3c">Warning flag</span><span style="--c:#ff5a1f">Critical flag</span></div><p class="cap">Each square is one of the 7,700 ACs Pulse watches. An illustration, not live data.</p></div></div>
  ${numsH(OPT.nums)}<div class="lbl">What I built</div>${hlH(OPT.hl,1)}</div>`,
 projects:()=>`<div class="pn feat pv"><div>
   ${meta(['<span>Featured project</span>','<span>Computer vision</span>','<span>Live on Hugging Face</span>'])}
   <div class="pvbrand">${SHIELD}ProctorVision<em>V0.1</em></div>
   <p class="tl">Computer vision proctoring, built for integrity.</p><p class="ds">${PV.d}</p>
   <div class="lbl" style="margin-top:18px">How it works</div>${hlH(PV.hl)}${stackL(PV.tags)}
   <div class="acts"><a class="btn sm" href="${PV.url}" target="_blank">Try it live ↗</a><a class="btn sm ac" href="#" data-play="proctorvision">Play the game ▸</a><a class="btn sm" href="#ask" data-ask="${QS[2]}">Ask the twin about it →</a></div>
  </div><div><div class="pvprev"><canvas id="pvC" width="128" height="96"></canvas><span class="pvtag">Sample frame · not your camera</span>
   <div class="bx f" style="left:16%;top:16%;width:34%;height:58%"><span>face · yaw 12° · pitch 4°</span></div>
   <div class="bx" style="left:62%;top:42%;width:17%;height:34%"><span>cell phone 0.87</span></div>
   <div class="pvhud"><span>Risk 41</span><i><b></b></i><span style="color:#9db4ff">phone +45</span></div></div>
   <div class="pvtel"><div class="th"><span>SAMPLE TELEMETRY</span><span>from a test session</span></div><div class="tv"><div><small>GAZE.DEV</small><b id="tGz">0.048</b></div><div><small>HEAD.YAW</small><b id="tYw">-1.09°</b></div><div><small>RISK</small><b>41<em>/100</em></b></div><div><small>FPS</small><b id="tFp">27.3</b></div></div><canvas id="tWave"></canvas></div>
   <p class="pvcap">A still from a test session and the telemetry strip from its dashboard. Nothing here uses your camera. The face box drives the head-pose check; the phone adds 45 to the risk score.</p></div></div>
  <div class="pgrid">${PROJ.map(p=>`<div class="pn">${meta([`<span>${p.cat}</span>`,p.st==='Building'?'<span class="bd">Still building</span>':'<span>Live</span>'])}
   <h3 class="s2">${p.n}</h3><p class="tl">${p.t}</p><p class="ds">${p.d}</p>${stackL(p.tags)}
   <div class="acts">${p.self?`<a class="btn sm" href="#ask">You're on it. Ask it ↑</a>`:`<a class="btn sm" href="${p.url}" target="_blank">${p.st==='Building'?'Preview':'Live'} ↗</a><a class="btn sm" href="#ask" data-ask="Tell me about ${p.n}">Ask the twin about it →</a>`}</div></div>`).join('')}</div>`,
 certifications:()=>{const gs=[...new Set(CERTS.map(c=>c.g))];
   return `<div class="pn cgroups" style="padding-top:12px;padding-bottom:12px">${gs.map(g=>{const l=CERTS.filter(c=>c.g===g);return `<div class="srow"><div><h4>${g}</h4><p>${l.length} ${g==='Awards'?'award':'certificate'}${l.length>1?'s':''}</p></div><div>${l.map(c=>`<div class="crow"><div><div class="ct">${c.t}</div><div class="ci">${c.i}${c.d?`<em>${c.d}</em>`:''}</div></div>${c.u?`<a class="cv" href="${c.u}" target="_blank" rel="noopener">View ↗</a>`:''}</div>`).join('')}</div></div>`}).join('')}</div>`},
 stack:()=>`<div class="pn" style="padding-top:18px;padding-bottom:6px">${STACK.map(g=>`<div class="srow"><div><h4>${g[0]}</h4><p>${g[1]}</p></div><div><div class="tiles">${g[2].map(t=>`<div class="tile">${t[1]?`<img src="https://cdn.simpleicons.org/${t[1]}/efeee8" alt="" loading="lazy" onerror="this.outerHTML='<i class=gl>${ab(t[0])}</i>'">`:`<i class="gl">${ab(t[0])}</i>`}${t[0]}</div>`).join('')}</div>${g[3]?`<p class="also">${g[3]}</p>`:''}</div></div>`).join('')}</div>`
};
function drawFleet(){const c=$('#fleetC');if(!c)return;const x=c.getContext('2d');x.fillStyle='#0a0a0a';x.fillRect(0,0,440,280);let s=11;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  const home=new Set();while(home.size<1400)home.add(rnd()*7700|0);
  for(let i=0;i<7700;i++){let col=home.has(i)?'#c8c7c0':'#2a2a27';const r=rnd();if(r<.006)col='#ff5a1f';else if(r<.02)col='#ffbe3c';x.fillStyle=col;x.fillRect((i%110)*4,(i/110|0)*4,3,3)}}
let telT=null;
function startTel(){clearInterval(telT);const wv=$('#tWave');if(!wv)return;const g=wv.getContext('2d');wv.width=wv.clientWidth*2;wv.height=112;const t=2;
  g.beginPath();for(let i=0;i<=wv.width;i+=4){const y=60+Math.sin(i*.012+t)*18+Math.sin(i*.031+t*1.7)*8;i?g.lineTo(i,y):g.moveTo(i,y)}
  g.strokeStyle='#4f7cff';g.lineWidth=3;g.stroke();g.lineTo(wv.width,112);g.lineTo(0,112);g.closePath();g.fillStyle='#4f7cff1f';g.fill()}
const TABS=[["startup","My startup",""],["experience","Experience",""],["projects","Projects",PROJ.length+1],["certifications","Certifications",CERTS.length],["stack","Tech stack",STACK.reduce((s,g)=>s+g[2].length,0)]];
let curTab="projects";
function renderWork(){$('#tabs').innerHTML=TABS.map(t=>`<button data-t="${t[0]}" class="${t[0]===curTab?'on':''}">${t[1]}${t[2]?`<em>${t[2]}</em>`:''}</button>`).join('');
  const wb=$('#wbody');wb.style.animation='none';wb.offsetHeight;wb.style.animation='';wb.innerHTML=WR[curTab]();
  if(curTab==='experience')drawFleet();if(curTab==='projects'){setTimeout(startTel,0);}if(curTab==='projects')ditherTo($('#pvC'),(u,v)=>{const hx=(u-.33)/.17,hy=(v-.42)/.27,head=Math.max(0,1-hx*hx-hy*hy),bx=(u-.34)/.36,by=(v-1.05)/.32,body=Math.max(0,1-bx*bx-by*by),ph=(u>.63&&u<.78&&v>.44&&v<.74)?.9:0;return Math.min(1,head*.75+body*.55+ph)},'0a0a0a','efeee8')}
$('#tabs').onclick=e=>{const b=e.target.closest('button');if(b){curTab=b.dataset.t;renderWork()}};
$('#wbody').onclick=e=>{const a=e.target.closest('[data-ask]'),p=e.target.closest('[data-play]'),c=e.target.closest('[data-c]');
  if(a){setTimeout(()=>ask(a.dataset.ask),450);return}
  if(p){e.preventDefault();if(p.dataset.play==='proctorvision')window.open('/play/proctorvision','_blank');return}
  if(c){certF=c.dataset.c;renderWork()}};

renderWork();
/* ===================== pixel transition ===================== */
const fx=$('#fx'),fctx=fx.getContext('2d');
function dissolve(colors,mid){return new Promise(res=>{
  if(RM){mid();res();return}
  const C=28;fx.width=innerWidth;fx.height=innerHeight;const cols=Math.ceil(innerWidth/C),rows=Math.ceil(innerHeight/C),n=cols*rows;
  const order=[...Array(n).keys()].map(i=>({i,r:Math.random()*.6+((i%cols)/cols)*.4})).sort((a,b)=>a.r-b.r);
  const col=order.map(()=>colors[Math.random()*colors.length|0]);const T=420;let t0=performance.now(),phase=0;
  (function step(now){const k=Math.min(1,(now-t0)/T);fctx.clearRect(0,0,fx.width,fx.height);
    const m=Math.floor(k*n);for(let j=0;j<n;j++){const on=phase===0?j<m:j>=m;if(on){const c=order[j].i;fctx.fillStyle=col[j];fctx.fillRect((c%cols)*C,(c/cols|0)*C,C,C)}}
    if(k<1)return requestAnimationFrame(step);
    if(phase===0){phase=1;mid();t0=performance.now();setTimeout(()=>requestAnimationFrame(step),60)}else{fctx.clearRect(0,0,fx.width,fx.height);res()}
  })(t0)})}
const WARM=['#ff5a1f','#ffd23f','#e83f6f','#7b2cbf','#2ec4b6','#1b1240'],MONO=['#0a0a0a','#161615','#232321','#efeee8'];
let inWorld=false,preWorld='/';
function enterWorld(){inWorld=true;snd('whoosh');
  const at=new URLSearchParams(location.search).get('at'),o=at&&W.B.find(b=>b.id===at),sx=+sessionStorage.getItem('streetX');
  if(o){W.P.x=o.x+o.w/2-34;W.P.face=1}else if(!W.P.placed&&sx)W.P.x=sx;W.P.placed=false;
  dissolve(WARM,()=>{$('#world').style.display='block';mainOn=false;document.body.style.overflow='hidden';W.start();dispatchEvent(new Event('street:enter'))})}
function exitWorld(){inWorld=false;closeWin(true);snd('whoosh');sessionStorage.setItem('streetX',Math.round(W.P.x));dispatchEvent(new Event('street:leave'));
  dissolve(MONO,()=>{$('#world').style.display='none';document.body.style.overflow='';W.stop()})}
function goWorld(){if(inWorld)return;preWorld=location.pathname+location.hash;nav('/street')}
function goMain(){if(!inWorld)return;nav(preWorld&&!preWorld.startsWith('/street')?preWorld:'/')}
$('#moreBtn').onclick=goWorld;$('#backBtn').onclick=goMain;

/* ===================== the world ===================== */
/* the street lives in /site/street.js */
function walkTo(id){const o=W.B.find(b=>b.id===id);if(o){W.P.x=o.x+o.w/2-34;W.P.face=1;W.P.target=null;W.P.placed=true}goWorld()}
document.addEventListener('click',e=>{const w=e.target.closest('[data-walk]');if(w){e.preventDefault();walkTo(w.dataset.walk)}});
function buildIdx(){$('#idx').innerHTML=W.B.map(o=>`<a data-id="${o.id}">${o.sign}</a>`).join('')}
$('#idx').onclick=e=>{const a=e.target.closest('a');if(a){W.go(a.dataset.id);$('#idx').style.display='none'}};

/* ===================== windows ===================== */
let winOpen=false;
const WIN={
 exam:{t:'EXAM HALL',h:`<h3>ProctorVision: the game</h3><p>You're the student and the invigilator is watching. Your webcam drives your head in the scene, so look away for too long or hold up your phone and you get caught. It's the real ProctorVision pipeline, running entirely in your browser. Your video never leaves your laptop.</p><div class="mt"><div><b>478</b><span>face points</span></div><div><b>28°</b><span>yaw limit</span></div><div><b>35</b><span>phone weight</span></div><div><b>15s</b><span>risk half-life</span></div></div><a class="go" href="/play/proctorvision">START EXAM ▸</a>`},
 twin:{t:'ASK THE TWIN',h:()=>`<h3>Ask the twin</h3><p>The same AI twin as the main site, in a smaller window. It answers from my own notes.</p><form class="twf"><input name="q" placeholder="What's your strongest project?" autocomplete="off" maxlength="300"></form><div class="chat" id="twChat"></div>`},
 litify:{t:'LITIFY SHOP',h:()=>`<h3>Litify</h3><p>${LITIFY.pitch}</p><p style="margin-top:8px">I co-founded it and took it from an idea to a live store: the catalogue, the cart, coupons and Razorpay checkout, then the brand and the go-to-market.</p><div class="mt" style="grid-template-columns:1fr 1fr"><div><b>2025</b><span>co-founded</span></div><div><b>LIVE</b><span>litify.shop</span></div></div><a class="go" href="https://litify.shop/" target="_blank" rel="noopener">VISIT THE STORE ↗</a>`},
 optimist:{t:'OPTIMIST DEPOT',h:`<h3>Optimist: Pulse</h3><p>Full-stack engineer (intern), since June 2026. I built Pulse, the internal platform that watches every smart AC in the fleet.</p><div class="mt"><div><b>7,700+</b><span>ACs</span></div><div><b>~8 min</b><span>telemetry</span></div><div><b>17</b><span>fault flags</span></div><div><b>~11 s</b><span>fleet scoring</span></div></div><p>Celery ingestion into PostgreSQL, a rule engine with live overlays in Redis, and LLM diagnostics through function calling over typed endpoints.</p>`},
 certs:{t:'HALL OF CERTS',h:()=>`<h3>Hall of certs</h3><div class="cert">${CERTS.map(c=>c.u?`<a href="${c.u}" target="_blank" rel="noopener">${c.t}<small>${c.i} ↗</small></a>`:`<div>${c.t}<small>${c.i}</small></div>`).join('')}</div>`},
 post:{t:'POST OFFICE',h:()=>`<div class="ptabs"><button type="button" data-pt="letter" class="on">LETTER</button><button type="button" data-pt="wall">THE WALL${GB.length?' · '+GB.length:''}</button></div>
   <div data-pane="letter"><h3>Send me a letter</h3><form class="mailf"><input name="name" placeholder="Your name" maxlength="60"><input name="email" type="email" placeholder="Your email" required maxlength="120"><textarea name="message" rows="3" placeholder="Message" required maxlength="3000"></textarea><button class="go">SEND ▸</button></form></div>
   <div data-pane="wall" hidden><h3>The wall</h3><p>Leave a note for whoever walks past next. It's public, so be nice.</p>${wallForm()}<div class="notes" data-wall></div></div>`},
 news:{t:'NEWSSTAND',h:`<h3>The paper</h3><p>Every few days, a short edition: what happened in AI that week, plus the biggest phone and audio launches. The presses are still warming up, so the first edition is on its way.</p><span class="go" onclick="leaveTo('newspaper')">SEE THE PAPER ▸</span>`},
 records:{t:'RECORD STORE',h:()=>`<h3>The record store</h3><p>A playlist for most moods.${NPLIVE&&NPLIVE.title?` ${NPLIVE.isPlaying?'Playing right now':'Last played'}: <b>${esc(NPLIVE.title)}</b> by ${esc(NPLIVE.artist)}.`:''}</p><p style="margin-top:8px">Today's pick: <b>${esc(POTD[0])}</b>, from ${esc(POTD[2])}</p><span class="go" onclick="leaveTo('life/music')">BROWSE THE RECORDS ▸</span>`},
 cinema:{t:'CINEMA',h:`<h3>Now showing</h3><p>Every series and film I've rated with DWASP, plus the awards and a search.</p><div class="mt" style="grid-template-columns:1fr 1fr"><div><b>Breaking Bad</b><span>best series</span></div><div><b>Interstellar</b><span>best film</span></div></div><span class="go" onclick="leaveTo('life/cinema')">GET A TICKET ▸</span>`},
 stadium:{t:'STADIUM',h:`<h3>The stadium</h3><p>I love playing football, and Messi and Eden Hazard are my favourite players. Then the gym, and cricket, table tennis, badminton, squash, basketball and pool.</p><span class="go" onclick="leaveTo('life')">SEE THE REST ▸</span>`},
 house:{t:'MY HOUSE',h:`<h3>My house</h3><p>Off the clock: football, the piano, music for every mood, films, tech and the gym. The record store and the cinema are next door.</p><span class="go" onclick="leaveTo('life')">COME IN ▸</span>`}
};
function openWin(o){const w=WIN[o.id];$('#winT').textContent=w.t;$('#winB').innerHTML=typeof w.h==='function'?w.h():w.h;renderWall();$('#win').style.setProperty('--wc',o.wc);$('#win').classList.add('on');winOpen=true;snd('door')}
function closeWin(silent){if(winOpen&&!silent)snd('close');$('#win').classList.remove('on');winOpen=false}
function leaveTo(r){nav('/'+r)}
$('#winB').addEventListener('click',e=>{const t=e.target.closest('[data-pt]');if(!t)return;$('#winB').querySelectorAll('[data-pt]').forEach(b=>b.classList.toggle('on',b===t));$('#winB').querySelectorAll('[data-pane]').forEach(p=>p.hidden=p.dataset.pane!==t.dataset.pt)});
$('#winB').addEventListener('submit',async e=>{const f=e.target.closest('form.twf');if(!f)return;e.preventDefault();const q=f.q.value.trim();if(!q)return;f.q.value='';
  const box=$('#twChat'),turn=document.createElement('div');turn.innerHTML=`<div class="q">&gt; ${esc(q)}</div><div class="a">Thinking…</div>`;box.prepend(turn);const a=turn.querySelector('.a');
  const slow=setTimeout(()=>{a.textContent='Waking the twin up. The first answer takes a little longer…'},6000);
  try{const d=await askApi(q);a.innerHTML=fmtAns(d.answer);const s=srcsOf(d);if(s.length)a.insertAdjacentHTML('afterend',`<div class="sx">sources: ${s.map(x=>esc(x.name)+' '+x.sim.toFixed(2)).join(' · ')}</div>`)}
  catch(err){a.textContent='The twin couldn’t answer just now. Try again in a minute.'}finally{clearTimeout(slow)}});
$('#winX').onclick=()=>closeWin();

/* ===================== input ===================== */
addEventListener('keydown',e=>{
  if(!inWorld){if((e.key==='w'||e.key==='W')&&document.activeElement.tagName!=='INPUT'&&document.activeElement.tagName!=='TEXTAREA')goWorld();return}
  if(['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){if(e.key==='Escape')closeWin();return}
  W.keys[e.key]=true;
  if(e.key==='Escape')closeWin();
  if((e.key==='e'||e.key==='E'||e.key==='ArrowUp'||e.key==='Enter')&&W.active&&!winOpen)openWin(W.active);
  if(e.key==='b'||e.key==='B')goMain();
  if(e.key==='i'||e.key==='I'){const s=$('#idx').style;s.display=s.display==='block'?'none':'block'}
  if(e.key.startsWith('Arrow'))e.preventDefault();
});
addEventListener('keyup',e=>{W.keys[e.key]=false});
[['mL','mL'],['mR','mR']].forEach(([id,k])=>{const el=document.getElementById(id);el.onpointerdown=()=>W.keys[k]=true;el.onpointerup=el.onpointerleave=()=>W.keys[k]=false});
$('#mE').onclick=()=>{if(W.active&&!winOpen)openWin(W.active)};

/* ===================== v3: pixel cursor ===================== */
(function(){
  const AR=["X...........","XX..........","XWX.........","XWWX........","XWWWX.......","XWWWWX......","XWWWWWX.....","XWWWWWWX....","XWWWWWWWX...","XWWWWWWWWX..","XWWWWWXXXXX.","XWWXWWX.....","XWX.XWWX....","XX...XWWX...","......XWWX..",".......XX..."];
  const svg=(f,l)=>{let r='';AR.forEach((row,y)=>[...row].forEach((c,x)=>{if(c!=='.')r+=`<rect x='${x}' y='${y}' width='1' height='1' fill='${c==='X'?l:f}'/>`}));
    return `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='24' height='32' viewBox='0 0 12 16' shape-rendering='crispEdges'>${r}</svg>`)}") 1 1, auto`};
  const s=document.documentElement.style;
  s.setProperty('--cur',svg('#efeee8','#0a0a0a'));window.__curSvg=svg;s.setProperty('--curp',svg(ACC[accN].c,'#0a0a0a'));
  s.setProperty('--curw',svg('#ffd23f','#1b1240'));s.setProperty('--curwp',svg('#2ec4b6','#1b1240'));
})();

/* ===================== v3: synthesized sounds ===================== */
let AC=null,soundOn=localStorage.getItem('snd')!=='0';
function ac(){if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}
function tone(type,f0,f1,dur,vol,delay=0){const a=ac(),t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(a.destination);o.start(t);o.stop(t+dur+.02)}
function noise(dur,freq,q,vol,sweep){const a=ac(),t=a.currentTime,n=a.sampleRate*dur|0,buf=a.createBuffer(1,n,a.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,sweep?1.5:6);
  const s=a.createBufferSource();s.buffer=buf;const f=a.createBiquadFilter();f.type='bandpass';f.frequency.setValueAtTime(freq,t);if(sweep)f.frequency.exponentialRampToValueAtTime(sweep,t+dur);f.Q.value=q;const g=a.createGain();g.gain.value=vol;s.connect(f).connect(g).connect(a.destination);s.start(t)}
function snd(k){if(!soundOn||(navigator.userActivation&&!navigator.userActivation.hasBeenActive))return;try{
  if(k==='ui'){noise(.03,2600,1.1,.32);tone('sine',1250,620,.045,.06)}
  else if(k==='hover'){tone('sine',2100,null,.018,.012)}
  else if(k==='blip'){tone('square',660,990,.06,.05)}
  else if(k==='door'){[523,659,784,1046].forEach((f,i)=>tone('square',f,null,.07,.045,i*.06))}
  else if(k==='close'){[784,523].forEach((f,i)=>tone('square',f,null,.07,.04,i*.06))}
  else if(k==='step'){noise(.025,380,.8,.06)}
  else if(k==='whoosh'){noise(.55,300,.9,.22,3200)}
  else if(k==='type'){noise(.012,3400,1.4,.05)}
}catch(e){}}
function setSound(on){soundOn=on;localStorage.setItem('snd',on?'1':'0');$('#sndBtn').setAttribute('aria-pressed',on);$('#sndL').textContent=on?'Sound':'Muted';if(on)snd('ui')}
$('#sndBtn').onclick=e=>{e.stopPropagation();setSound(!soundOn)};setSound(soundOn);

/* clicks: tick + pixel burst */
function burst(x,y,cols){if(RM)return;for(let i=0;i<8;i++){const p=document.createElement('i');p.className='spk';const a=i/8*Math.PI*2+Math.random()*.4,d=12+Math.random()*14;p.style.left=x+'px';p.style.top=y+'px';p.style.background=cols[i%cols.length];document.body.appendChild(p);requestAnimationFrame(()=>requestAnimationFrame(()=>{p.style.transform=`translate(${Math.round(Math.cos(a)*d/2)*2}px,${Math.round(Math.sin(a)*d/2)*2}px)`;p.style.opacity=0}));setTimeout(()=>p.remove(),420)}}
addEventListener('pointerdown',e=>{if(['INPUT','TEXTAREA'].includes(e.target.tagName))return;
  if(inWorld){burst(e.clientX,e.clientY,['#ffd23f','#2ec4b6','#e83f6f','#fff8ea']);if(e.target.closest('button,.back,.go,.idx a'))snd('blip');return}
  burst(e.clientX,e.clientY,document.body.classList.contains('light')?[ACC[accN].d,'#141414']:[ACC[accN].c,'#efeee8']);
  if(e.target.closest('a,button,.wr .h,[onclick],.poster,.pl'))snd('ui')},true);
let lastHover=null;addEventListener('pointerover',e=>{const h=e.target.closest('.wr .h,.otc-doors a,.crow .cv,.tabs2 button,.plx,.sugg button,.top nav a,.lrow,.poster,.pl,.aw,.cr');if(h&&h!==lastHover){lastHover=h;snd('hover')}else if(!h)lastHover=null});
addEventListener('keydown',e=>{if(['INPUT'].includes(e.target.tagName)&&e.key.length===1)snd('type')});

/* ===================== routes: real URLs, one document ===================== */
const LIGHT=['life','newspaper'],PAGES=['life','life/music','life/cinema','newspaper'];
const TITLES={'':'Aniruddha Saini · Full-stack developer','life':'Off the clock · Aniruddha Saini','life/music':'Music · Aniruddha Saini','life/cinema':'Cinema · DWASP · Aniruddha Saini','newspaper':'Aniruddha’s Newspaper · Aniruddha Saini','street':'The street · Aniruddha Saini'};
const pathId=p=>(p??location.pathname).replace(/^\/+|\/+$/g,'');
// Call History.prototype directly, so Next's router never takes over these entries.
function nav(u,replace){(replace?History.prototype.replaceState:History.prototype.pushState).call(history,null,'',u);route()}
function route(){
  let id=pathId();
  document.title=TITLES[id]||TITLES[''];
  if(id==='street'){if(!inWorld)enterWorld();return}
  if(inWorld)exitWorld();
  if(!PAGES.includes(id))id='';
  document.querySelectorAll('.page').forEach(p=>p.hidden=p.dataset.route!==id);
  $('#main').hidden=!!id;mainOn=!id;
  document.body.className=id?('pg-'+id.replace('/','-')+(LIGHT.includes(id)?' light':'')):'';
  if(id){scrollTo(0,0);if(id==='life/music')liveNow()}
  else if(location.hash.length>1){const el=document.getElementById(location.hash.slice(1));if(el)setTimeout(()=>el.scrollIntoView(),0)}
}
addEventListener('popstate',route);
document.addEventListener('click',e=>{if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const a=e.target.closest('a[href]');if(!a||a.target==='_blank'||a.hasAttribute('download')||a.hasAttribute('data-walk')||a.getAttribute('href')==='#')return;
  const u=new URL(a.href,location.href);if(u.origin!==location.origin)return;const id=pathId(u.pathname);
  if(id!==''&&id!=='street'&&!PAGES.includes(id))return;
  if(u.pathname===location.pathname&&u.hash&&!inWorld)return; // a plain anchor on this page: let the browser scroll
  e.preventDefault();nav(u.pathname+u.search+u.hash)});

/* ===================== v3: tiny pixel icons ===================== */
function pix(rects,col,bgc){return `<svg viewBox="0 0 12 12" shape-rendering="crispEdges">${rects.map(r=>`<rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" fill="${r[4]==='bg'?bgc:col}"/>`).join('')}</svg>`}
function patt(rows){const r=[];rows.forEach((row,y)=>[...row].forEach((c,x)=>{if(c==='X')r.push([x,y,1,1])}));return r}
const ICON={
  ball:patt(["....XXXX....","..XX.XX.XX..",".X..XXXX..X.",".X...XX...X.","X..........X","XX...XX...XX","XXX.XXXX.XXX","X....XX....X",".X........X.",".X..X..X..X.","..XXX..XXX..","....XXXX...."]),
  piano:[[0,1,12,1],[0,10,12,1],[0,1,1,10],[11,1,1,10],[2,2,2,5],[5,2,2,5],[8,2,2,5],[4,7,1,3],[7,7,1,3]],
  film:[[0,0,12,12],[1,1,1,1,'bg'],[1,4,1,1,'bg'],[1,7,1,1,'bg'],[1,10,1,1,'bg'],[10,1,1,1,'bg'],[10,4,1,1,'bg'],[10,7,1,1,'bg'],[10,10,1,1,'bg'],[3,1,6,4,'bg'],[3,7,6,4,'bg']],
  chip:[[2,2,8,8],[4,4,4,4,'bg'],[3,0,1,2],[6,0,1,2],[8,0,1,2],[3,10,1,2],[6,10,1,2],[8,10,1,2],[0,3,2,1],[0,6,2,1],[0,8,2,1],[10,3,2,1],[10,6,2,1],[10,8,2,1]],
  bell:[[0,4,2,4],[2,2,2,8],[4,5,4,2],[8,2,2,8],[10,4,2,4]],
  cup:[[2,1,8,1],[2,1,1,4],[9,1,1,4],[3,5,6,1],[0,2,2,1],[10,2,2,1],[0,2,1,3],[11,2,1,3],[5,6,2,3],[3,9,6,1],[3,10,6,1]]
};

/* ===================== v3: off the clock ===================== */
const LIFE=[
  {i:'ball',n:'Football',p:"I love playing and watching football. Messi and Eden Hazard are my favourites, and a lot of why I play is trying to carry the ball a little more like they do."},
  {i:'piano',n:'Music',p:"I play the piano and I'm a music nerd. I listen to good music of all kinds and genres, which is how I've ended up making more than 50 playlists for all kinds of vibes, so pick one and see where it takes you.",go:['Music page','/life/music']},
  {i:'film',n:'Cinema',p:"I'm a big cinema critic. I love watching the best cinema and analysing it, to the point where I created my own rating system: DWASP. Everything gets a DWASP score. Check out the cinema page to see my favourite movies and series with the best DWASP scores, or to discover something new and amazing to watch.",go:['Cinema page','/life/cinema']},
  {i:'chip',n:'Tech',p:"I'm an avid tech and AI enthusiast. I stay up to date with all the AI advancements, new models and functionalities, and where it's all heading, so that I'm spared by the AI machines when they become smarter than us (just a joke, or not?). I love keeping up with the latest tech too, like phone launches and their specs, new headphones, VR headsets, smartwatches and laptops.",go:['Newspaper','/newspaper']},
  {i:'bell',n:'Gym, and other sports',p:"I lift, and I like to think I can hold my own in pretty much any sport: cricket, table tennis, badminton, squash, basketball, pool, and more."}
];
$('#lrows').innerHTML=LIFE.map((r,i)=>`<div class="lrow">${pix(ICON[r.i],'#141414','#ebe9e3')}<span class="no">${String(i+1).padStart(2,'0')}</span><h4>${r.n}</h4><div><p>${r.p}</p></div>${r.go?`<a class="go2" href="${r.go[1]}">${r.go[0]} →</a>`:'<span></span>'}</div>`).join('');
function ditherTo(cv,fn,ink,paper){const c=cv.getContext('2d'),w=cv.width,h=cv.height,im=c.createImageData(w,h),d=im.data;const ik=ink.match(/\w\w/g).map(x=>parseInt(x,16)),pp=paper.match(/\w\w/g).map(x=>parseInt(x,16));
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=fn(x/w,y/h),on=v>BAY[((y&3)<<2)|(x&3)],i=(y*w+x)*4,col=on?pp:ik;d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];d[i+3]=255}c.putImageData(im,0,0)}
/* my photo: dithered at build time (scripts/dither-portrait.py); hovering, or a tap, shows the colour one */
document.addEventListener('click',e=>{const p=e.target.closest('.photo .pf');if(p)p.classList.toggle('on')});

/* ===================== v3: music ===================== */
const ART=(h,k=0)=>`background:conic-gradient(from ${h*47%360}deg at ${30+h*13%40}% ${40+h*7%30}%,hsl(${h*61%360} 85% 58%),hsl(${(h*61+50)%360} 80% 66%),hsl(${(h*61+200)%360} 60% 22%),hsl(${h*61%360} 85% 58%))`;
$('#potdArt').style.cssText=ART(7);
document.querySelector('#pMusic .npbig .art').style.cssText=ART(3);
['#topArt','#topTr'].forEach(s=>$(s).innerHTML='<li class="wait">Asking Spotify…</li>');$('#topAll').closest('div').hidden=true;
$('#potdN').textContent=POTD[0];$('#potdM').textContent=(POTD[1]?POTD[1]+' · ':'')+'from '+POTD[2]+' · made by me';
$('#plCount').textContent=ALLP.length+' public playlists in '+MOODS.length+' moods';
const cov=u=>`background:#1a1a19 url('${encodeURI(u).replace(/'/g,'%27')}') center/cover`;
const plA=(p,body)=>`<a class="pl" href="${esc(p[3]||SPOTIFY_ME)}" target="_blank" rel="noopener">${body}</a>`;
let MI=-1;const pName=n=>n.replace("'","");
const hueOf=x=>{const [r,g,b]=x.match(/\w\w/g).map(v=>parseInt(v,16)/255),M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m;if(!d)return 0;let h=M===r?((g-b)/d)%6:M===g?(b-r)/d+2:(r-g)/d+4;return (h*60+360)%360};
const MART=(c,j)=>{const h=hueOf(c)+((j*37)%70)-35,a=(j*83)%360,x=25+(j*29)%50,y=25+(j*41)%50;return `background:conic-gradient(from ${a}deg at ${x}% ${y}%,hsl(${h} 85% 60%),hsl(${h+28} 75% 68%),hsl(${h-20} 55% 18%),hsl(${h+150} 60% 45%),hsl(${h} 85% 60%))`};
function drawMoods(){$('#mtabs').innerHTML=`<button class="all${MI<0?' on':''}" data-m="-1">All playlists<em>${ALLP.length}</em></button>`+MOODS.map((m,i)=>`<button class="${i===MI?'on':''}" data-m="${i}" style="--mc:${m[1]}">${m[0]}<em>${m[2].length}</em></button>`).join('');
 if(MI<0){$('#moods').innerHTML=MOODS.flatMap(m=>m[2].map((p,j)=>plA(p,`<div class="art" style="${p[2]?cov(p[2]):MART(m[1],j)}"></div><b>${esc(p[0])}</b><span>${esc(m[0])}</span>`))).join('');return}
 $('#moods').innerHTML=MOODS[MI][2].map((p,j)=>plA(p,`<div class="art" style="${p[2]?cov(p[2]):MART(MOODS[MI][1],j)}"></div><b>${esc(p[0])}</b><span>${esc(p[4]?p[4]+' songs':p[1]||MOODS[MI][0])}</span>`)).join('')}
drawMoods();$('#mtabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;MI=+b.dataset.m;drawMoods()});
let NPLIVE=null;

/* music and now playing, live from Spotify through our own API routes */
const getJ=(p,ms=8000)=>fetch(p,{signal:AbortSignal.timeout(ms)}).then(r=>r.ok?r.json():null).catch(()=>null);
const liLive=(i,art,sq,b,s,u)=>`<li><span class="r">${i+1}</span><span class="ai${sq?' sq':''}" style="${art}"></span><div><b>${u?`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(b)}</a>`:esc(b)}</b><span>${esc(s)}</span></div></li>`;
const outLink=(el,u)=>{if(!el||!u)return;el.href=u;el.target='_blank';el.rel='noopener';el.onclick=null};
async function liveMusic(){
  const d=await getJ('/api/music',30000);const busy='<li class="wait">Spotify isn’t answering right now. Try again later.</li>';
  if(!d||!d.moods){['#topArt','#topTr'].forEach(s=>$(s).innerHTML=busy);return}
  MOODS.length=0;d.moods.forEach(m=>MOODS.push([m.name,m.color,m.playlists.map(p=>[p.name,p.sound,p.imageUrl,p.url,p.trackCount])]));
  ALLP.length=0;MOODS.forEach(m=>m[2].forEach(p=>ALLP.push([p[0],p[1],m[0]])));
  MI=Math.min(MI,MOODS.length-1);drawMoods();
  const p=d.playlistOfTheDay;
  if(p){$('#potdArt').style.cssText=p.imageUrl?cov(p.imageUrl):ART(7);$('#potdN').textContent=p.name;
    $('#potdM').textContent=(p.sound?p.sound+' · ':'')+'from '+p.mood+(p.trackCount?' · '+p.trackCount+' songs':'');
    outLink(document.querySelector('#pMusic .potd .btn'),p.url)}
  $('#topArt').innerHTML=d.topArtists.length?'':busy;$('#topTr').innerHTML=d.topTracks.length?'':busy;
  if(d.topArtists.length)$('#topArt').innerHTML=d.topArtists.map((a,i)=>liLive(i,a.imageUrl?cov(a.imageUrl):ART(i+40),0,a.name,'On repeat this month',a.url)).join('');
  if(d.topTracks.length)$('#topTr').innerHTML=d.topTracks.map((t,i)=>liLive(i,t.artUrl?cov(t.artUrl):ART(i+60),1,t.title,t.artist,t.trackUrl)).join('');
  if(d.allTimeFive.length){$('#topAll').innerHTML=d.allTimeFive.map((a,i)=>liLive(i,a.imageUrl?cov(a.imageUrl):ART(i+20),0,a.name,'All-time',a.url)).join('');$('#topAll').closest('div').hidden=false}
  $('#plCount').textContent=ALLP.length+' public playlists in '+MOODS.length+' moods';
}
const mmss=ms=>{const s=Math.max(0,Math.round(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const ago=t=>{const m=Math.round((Date.now()-Date.parse(t))/60000);return m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':Math.round(m/1440)+' d ago'};
async function liveNow(){
  const d=await getJ('/api/now-playing');
  if(!d||d.offline||!d.track){if(!NPLIVE){$('#np').classList.add('off');$('#np').classList.remove('wait')}return}
  const t=d.track;NPLIVE={...t,at:Date.now()};$('#np').classList.remove('off','wait');
  document.querySelectorAll('.np[data-np]').forEach(c=>{
    c.querySelector('.art').style.cssText=t.artUrl?cov(t.artUrl):ART(3);
    c.querySelector('.t').innerHTML=t.trackUrl?`<a href="${esc(t.trackUrl)}" target="_blank" rel="noopener">${esc(t.title)}</a>`:esc(t.title);
    c.querySelector('.a').textContent=t.artist;
    c.querySelector('.k').lastChild.textContent=(t.isPlaying?'Now playing':'Last played'+(t.playedAt?', '+ago(t.playedAt):''))+(c.id==='np'?' on Spotify':'');
    c.querySelector('.eq').style.display=t.isPlaying?'':'none';
    c.querySelector('.bar').style.visibility=c.querySelector('.tm').style.visibility=t.isPlaying&&t.durationMs?'visible':'hidden'});
}
setInterval(()=>{const n=NPLIVE;if(!n||!n.isPlaying||!n.durationMs)return;const e=Math.min(n.durationMs,(n.progressMs||0)+Date.now()-n.at);
  document.querySelectorAll('.np[data-np]').forEach(c=>{c.querySelector('.bar i').style.width=(e/n.durationMs*100)+'%';c.querySelector('.npE').textContent=mmss(e);c.querySelector('.npR').textContent='-'+mmss(n.durationMs-e)})},1000);
liveMusic();liveNow();setInterval(()=>{if(document.visibilityState==='visible'&&(pathId()===''||pathId()==='life/music'||inWorld))liveNow()},30000);

/* ===================== v3: cinema ===================== */
const CIN=[["Fullmetal Alchemist", "S", 2009, "Anime", 6.9, null, null, null, null, "Hiromu Arakawa", "", "s-fullmetal-alchemist.jpg"], ["Attack on Titan", "S", 2013, "Anime", 9.1, "gold", null, null, null, "Hajime Isayama", "", "s-attack-on-titan.jpg"], ["Death Note", "S", 2006, "Anime", 9.2, "gold", null, null, null, "Tsugumi Ohba, Takeshi Obata", "", "s-death-note.jpg"], ["Chainsaw Man", "S", 2022, "Anime", 6.8, null, null, null, null, "Tatsuki Fujimoto", "", "s-chainsaw-man.jpg"], ["One-Punch Man", "S", 2015, "Anime", 8.5, "silver", null, null, null, "ONE", "", "s-one-punch-man.jpg"], ["Vinland Saga", "S", 2019, "Anime", null, null, null, null, null, "Makoto Yukimura", "", "s-vinland-saga.jpg"], ["Farzi", "S", 2023, "Hindi", 7.4, null, null, null, null, "Raj Nidimoru, Krishna D.K.", "Shahid Kapoor, Vijay Sethupathi", "s-farzi.jpg"], ["The Ba***ds of Bollywood", "S", 2025, "Hindi", 6.9, null, null, null, null, "Aryan Khan, Bilal Siddiqi", "Lakshya, Bobby Deol", "s-the-ba-ds-of-bollywood.jpg"], ["Mirzapur", "S", 2018, "Hindi", 8.8, "gold", null, null, null, "Karan Anshuman, Puneet Krishna", "Pankaj Tripathi, Ali Fazal", "s-mirzapur.jpg"], ["Paatal Lok", "S", 2020, "Hindi", 8.5, "silver", null, null, null, "Sudip Sharma", "Jaideep Ahlawat, Ishwak Singh", "s-paatal-lok.jpg"], ["Sacred Games", "S", 2018, "Hindi", 9.18, "gold", null, null, null, "Vikramaditya Motwane", "Saif Ali Khan, Nawazuddin Siddiqui", "s-sacred-games.jpg"], ["Arcane", "S", 2021, "Animated", 7.6, null, "Season 1: 8.8 · Season 2: 6.4", null, null, "Christian Linke, Alex Yee", "Hailee Steinfeld, Ella Purnell", "s-arcane.jpg"], ["Rick and Morty", "S", 2013, "Animated", 8.65, "gold", null, null, null, "Dan Harmon, Justin Roiland", "Justin Roiland, Chris Parnell", "s-rick-and-morty.jpg"], ["Beef", "S", 2023, "Drama", 8.6, "gold", null, null, null, "Lee Sung Jin", "Steven Yeun, Oscar Isaac", "s-beef.jpg"], ["Succession", "S", 2018, "Drama", 9.3, "gold", null, null, null, "Jesse Armstrong", "Brian Cox, Jeremy Strong", "s-succession.jpg"], ["Sex Education", "S", 2019, "Comedy drama", 8.3, null, null, null, null, "Laurie Nunn", "Asa Butterfield, Gillian Anderson", "s-sex-education.jpg"], ["Brooklyn Nine-Nine", "S", 2013, "Comedy", 7.7, null, null, null, null, "Daniel J. Goor, Michael Schur", "Andy Samberg, Andre Braugher", "s-brooklyn-nine-nine.jpg"], ["The Big Bang Theory", "S", 2007, "Comedy", 6.7, null, null, null, null, "Chuck Lorre, Bill Prady", "Johnny Galecki, Jim Parsons", "s-the-big-bang-theory.jpg"], ["Young Sheldon", "S", 2017, "Comedy", 6.72, null, null, null, null, "Steven Molaro, Chuck Lorre", "Iain Armitage, Zoe Perry", "s-young-sheldon.jpg"], ["Peacemaker", "S", 2022, "Action comedy", 6.5, null, null, null, null, "James Gunn", "John Cena, Danielle Brooks", "s-peacemaker.jpg"], ["Loki", "S", 2021, "Sci-fi", 7.7, null, null, null, null, "Michael Waldron", "Tom Hiddleston, Owen Wilson", "s-loki.jpg"], ["Barry", "S", 2018, "Dark comedy", 7.0, null, null, null, null, "Alec Berg, Bill Hader", "Bill Hader, Sarah Goldberg", "s-barry.jpg"], ["Ted Lasso", "S", 2020, "Comedy", 6.36, null, null, null, null, "Jason Sudeikis, Bill Lawrence", "Jason Sudeikis, Hannah Waddingham", "s-ted-lasso.jpg"], ["The Leftovers", "S", 2014, "Drama", 7.32, null, null, null, null, "Damon Lindelof, Tom Perrotta", "Justin Theroux, Carrie Coon", "s-the-leftovers.jpg"], ["The Rehearsal", "S", 2022, "Comedy", 7.0, null, "Season 1", null, null, "Nathan Fielder", "", "s-the-rehearsal.jpg"], ["The Pitt", "S", 2025, "Drama", 7.4, null, null, null, null, "R. Scott Gemmill", "Noah Wyle, Tracy Ifeachor", "s-the-pitt.jpg"], ["Black Mirror", "S", 2011, "Sci-fi", null, null, null, null, null, "Charlie Brooker", "", "s-black-mirror.jpg"], ["Better Call Saul", "S", 2015, "Crime", null, null, null, null, null, "Vince Gilligan, Peter Gould", "Bob Odenkirk, Jonathan Banks", "s-better-call-saul.jpg"], ["The Boys", "S", 2019, "Action", 8.6, "silver", null, null, null, "Eric Kripke", "Karl Urban, Jack Quaid", "s-the-boys.jpg"], ["Breaking Bad", "S", 2008, "Crime", 9.7, "gold", null, null, null, "Vince Gilligan", "Bryan Cranston, Aaron Paul", "s-breaking-bad.jpg"], ["Sherlock", "S", 2010, "Crime", 9.0, "gold", null, null, null, "Mark Gatiss, Steven Moffat", "Benedict Cumberbatch, Martin Freeman", "s-sherlock.jpg"], ["Dexter", "S", 2006, "Crime", 8.7, "gold", null, null, null, "James Manos Jr.", "Michael C. Hall, Julia Stiles", "s-dexter.jpg"], ["Dexter: New Blood", "S", 2021, "Crime", 7.07, null, null, null, null, "Clyde Phillips", "Michael C. Hall, Jack Alcott", "s-dexter-new-blood.jpg"], ["Dexter: Original Sin", "S", 2024, "Crime", 6.15, null, null, null, null, "Clyde Phillips", "Patrick Gibson, Christian Slater", "s-dexter-original-sin.jpg"], ["Dexter: Resurrection", "S", 2025, "Crime", 6.6, null, null, null, null, "Clyde Phillips", "Michael C. Hall, Uma Thurman", "s-dexter-resurrection.jpg"], ["True Detective", "S", 2014, "Crime", 8.7, "silver", null, null, null, "Nic Pizzolatto", "", "s-true-detective.jpg"], ["Fargo", "S", 2014, "Crime", 8.5, "silver", null, null, null, "Noah Hawley", "", "s-fargo.jpg"], ["Mindhunter", "S", 2017, "Crime", 7.9, null, null, null, null, "Joe Penhall", "Jonathan Groff, Holt McCallany", "s-mindhunter.jpg"], ["Money Heist", "S", 2017, "Heist", 8.0, null, "Season 1", null, null, "Álex Pina", "Úrsula Corberó, Itziar Ituño", "s-money-heist.jpg"], ["Severance", "S", 2022, "Thriller", null, null, null, null, null, "Dan Erickson", "Adam Scott, Britt Lower", "s-severance.jpg"], ["Utopia", "S", 2013, "Thriller", 8.8, "gold", null, null, null, "Dennis Kelly", "Adeel Akhtar, Paul Higgins", "s-utopia.jpg"], ["Mr Inbetween", "S", 2018, "Crime", 8.1, null, null, null, null, "Scott Ryan", "Scott Ryan, Chika Yasumura", "s-mr-inbetween.jpg"], ["Daredevil", "S", 2015, "Action", 8.3, null, null, null, null, "Drew Goddard", "Charlie Cox, Deborah Ann Woll", "s-daredevil.jpg"], ["Squid Game", "S", 2021, "Thriller", 7.8, null, null, null, null, "Hwang Dong-hyuk", "Lee Jung-jae, Park Hae-soo", "s-squid-game.jpg"], ["Prison Break", "S", 2005, "Thriller", 8.43, "silver", null, null, null, "Paul T. Scheuring", "Wentworth Miller, Marshall Allman", "s-prison-break.jpg"], ["Hannibal", "S", 2013, "Crime", 8.9, "gold", null, null, null, "Bryan Fuller", "Mads Mikkelsen, Hugh Dancy", "s-hannibal.jpg"], ["Mr. Robot", "S", 2015, "Thriller", 6.8, null, "Season 1", null, null, "Sam Esmail", "Rami Malek, Christian Slater", "s-mr-robot.jpg"], ["Shutter Island", "F", 2010, "Thriller", 7.45, null, null, null, "Martin Scorsese", null, "Leonardo DiCaprio, Mark Ruffalo", "f-shutter-island.jpg"], ["The Departed", "F", 2006, "Crime", 8.6, "gold", null, null, "Martin Scorsese", null, "Leonardo DiCaprio, Matt Damon", "f-the-departed.jpg"], ["(500) Days of Summer", "F", 2009, "Romance", 8.0, null, null, null, "Marc Webb", null, "Joseph Gordon-Levitt, Zooey Deschanel", "f-500-days-of-summer.jpg"], ["Top Gun: Maverick", "F", 2022, "Action", 8.11, null, null, null, "Joseph Kosinski", null, "Tom Cruise, Miles Teller", "f-top-gun-maverick.jpg"], ["Ready Player One", "F", 2018, "Sci-fi", 8.37, "silver", null, null, "Steven Spielberg", null, "Tye Sheridan, Olivia Cooke", "f-ready-player-one.jpg"], ["Catch Me If You Can", "F", 2002, "Crime", 9.0, "gold", null, null, "Steven Spielberg", null, "Leonardo DiCaprio, Tom Hanks", "f-catch-me-if-you-can.jpg"], ["The Grand Budapest Hotel", "F", 2014, "Comedy", 8.2, null, null, null, "Wes Anderson", null, "Ralph Fiennes, F. Murray Abraham", "f-the-grand-budapest-hotel.jpg"], ["Parasite", "F", 2019, "Thriller", 7.9, null, null, null, "Bong Joon Ho", null, "Song Kang-ho, Lee Sun-kyun", "f-parasite.jpg"], ["One Battle After Another", "F", 2025, "Action", 9.4, "gold", null, null, "Paul Thomas Anderson", null, "Leonardo DiCaprio, Sean Penn", "f-one-battle-after-another.jpg"], ["Oppenheimer", "F", 2023, "Drama", 8.4, "silver", null, null, "Christopher Nolan", null, "Cillian Murphy, Emily Blunt", "f-oppenheimer.jpg"], ["Prisoners", "F", 2013, "Thriller", 8.0, null, null, null, "Denis Villeneuve", null, "Hugh Jackman, Jake Gyllenhaal", "f-prisoners.jpg"], ["Interstellar", "F", 2014, "Sci-fi", 9.6, "gold", null, "Do not go gentle into that good night. Rage, rage against the dying of the light.", "Christopher Nolan", null, "Matthew McConaughey, Anne Hathaway", "f-interstellar.jpg"], ["About Time", "F", 2013, "Romance", 8.7, "gold", null, null, "Richard Curtis", null, "Domhnall Gleeson, Rachel McAdams", "f-about-time.jpg"], ["10 Things I Hate About You", "F", 1999, "Romance", 6.3, null, null, null, "Gil Junger", null, "Heath Ledger, Julia Stiles", "f-10-things-i-hate-about-you.jpg"], ["Whiplash", "F", 2014, "Music drama", 8.8, "gold", null, null, "Damien Chazelle", null, "Miles Teller, J.K. Simmons", "f-whiplash.jpg"], ["No Country for Old Men", "F", 2007, "Crime", 5.9, null, null, null, "Joel Coen, Ethan Coen", null, "Javier Bardem, Tommy Lee Jones", "f-no-country-for-old-men.jpg"], ["The Matrix", "F", 1999, "Sci-fi", 8.08, null, null, null, "Lana Wachowski, Lilly Wachowski", null, "Keanu Reeves, Laurence Fishburne", "f-the-matrix.jpg"], ["Die Hard", "F", 1988, "Action", 8.45, "silver", null, null, "John McTiernan", null, "Bruce Willis, Alan Rickman", "f-die-hard.jpg"], ["The Shawshank Redemption", "F", 1994, "Drama", 8.8, "gold", null, null, "Frank Darabont", null, "Tim Robbins, Morgan Freeman", "f-the-shawshank-redemption.jpg"], ["Good Will Hunting", "F", 1997, "Drama", 8.4, "silver", null, null, "Gus Van Sant", null, "Matt Damon, Robin Williams", "f-good-will-hunting.jpg"], ["Ocean's Eleven", "F", 2001, "Heist", 8.2, "silver", null, null, "Steven Soderbergh", null, "George Clooney, Brad Pitt", "f-ocean-s-eleven.jpg"], ["Kill Bill: Vol. 1", "F", 2003, "Action", 6.72, null, null, null, "Quentin Tarantino", null, "Uma Thurman, Lucy Liu", "f-kill-bill-vol-1.jpg"], ["Mad Max: Fury Road", "F", 2015, "Action", 8.6, "gold", null, "Witness me.", "George Miller", null, "Tom Hardy, Charlize Theron", "f-mad-max-fury-road.jpg"], ["The Batman", "F", 2022, "Crime", 7.34, null, null, null, "Matt Reeves", null, "Robert Pattinson, Zoë Kravitz", "f-the-batman.jpg"], ["Ludo", "F", 2020, "Dark comedy", 8.42, "gold", null, null, "Anurag Basu", null, "Pankaj Tripathi, Abhishek Bachchan", "f-ludo.jpg"], ["Scarface", "F", 1983, "Crime", 7.22, null, null, null, "Brian De Palma", null, "Al Pacino, Steven Bauer", "f-scarface.jpg"], ["Fight Club", "F", 1999, "Drama", 6.87, null, null, null, "David Fincher", null, "Edward Norton, Brad Pitt", "f-fight-club.jpg"], ["Bullet Train", "F", 2022, "Action", 8.14, "silver", null, null, "David Leitch", null, "Brad Pitt, Joey King", "f-bullet-train.jpg"], ["Zodiac", "F", 2007, "Thriller", 7.07, null, null, null, "David Fincher", null, "Jake Gyllenhaal, Mark Ruffalo", "f-zodiac.jpg"], ["War Dogs", "F", 2016, "Comedy", 5.9, null, null, null, "Todd Phillips", null, "Miles Teller, Jonah Hill", "f-war-dogs.jpg"], ["Django Unchained", "F", 2012, "Western", 8.8, "gold", null, null, "Quentin Tarantino", null, "Jamie Foxx, Christoph Waltz", "f-django-unchained.jpg"], ["The Truman Show", "F", 1998, "Drama", 8.2, "silver", null, null, "Peter Weir", null, "Jim Carrey, Ed Harris", "f-the-truman-show.jpg"], ["Inside Man", "F", 2006, "Heist", 7.21, null, null, null, "Spike Lee", null, "Denzel Washington, Clive Owen", "f-inside-man.jpg"], ["The Prestige", "F", 2006, "Thriller", 7.55, null, null, null, "Christopher Nolan", null, "Hugh Jackman, Christian Bale", "f-the-prestige.jpg"], ["Pulp Fiction", "F", 1994, "Crime", 8.26, "silver", null, null, "Quentin Tarantino", null, "John Travolta, Samuel L. Jackson", "f-pulp-fiction.jpg"], ["Inglourious Basterds", "F", 2009, "War", 8.34, "silver", null, null, "Quentin Tarantino", null, "Brad Pitt, Mélanie Laurent", "f-inglourious-basterds.jpg"], ["The Big Lebowski", "F", 1998, "Comedy", 6.27, null, null, null, "Joel Coen, Ethan Coen", null, "Jeff Bridges, John Goodman", "f-the-big-lebowski.jpg"], ["Kiss Kiss Bang Bang", "F", 2005, "Action comedy", 5.2, null, null, null, "Shane Black", null, "Robert Downey Jr., Val Kilmer", "f-kiss-kiss-bang-bang.jpg"], ["Reservoir Dogs", "F", 1992, "Crime", null, null, null, null, "Quentin Tarantino", null, "Harvey Keitel, Tim Roth", "f-reservoir-dogs.jpg"], ["The Godfather", "F", 1972, "Crime", 6.6, null, null, null, "Francis Ford Coppola", null, "Marlon Brando, Al Pacino", "f-the-godfather.jpg"], ["Dead Poets Society", "F", 1989, "Drama", 8.85, "gold", null, "Carpe diem. Seize the day.", "Peter Weir", null, "Robin Williams, Robert Sean Leonard", "f-dead-poets-society.jpg"], ["The Revenant", "F", 2015, "Drama", 8.36, "silver", null, null, "Alejandro G. Iñárritu", null, "Leonardo DiCaprio, Tom Hardy", "f-the-revenant.jpg"], ["Inception", "F", 2010, "Sci-fi", 7.27, null, null, null, "Christopher Nolan", null, "Leonardo DiCaprio, Joseph Gordon-Levitt", "f-inception.jpg"], ["Nightcrawler", "F", 2014, "Thriller", 8.16, "silver", null, null, "Dan Gilroy", null, "Jake Gyllenhaal, Rene Russo", "f-nightcrawler.jpg"]];
const AWD={"films": [["Best direction", ["One Battle After Another", "The Revenant"]], ["The deepest watch", ["Interstellar"]], ["Best visual effects", ["Interstellar"]], ["Best crime thriller", ["The Departed"]], ["Best romance", ["About Time"]], ["Best introspective drama", ["Dead Poets Society"]], ["Best music film", ["Whiplash"]], ["Best heist", ["Ocean's Eleven"]], ["Best action", ["Die Hard", "Mad Max: Fury Road"]], ["Best sci-fi", ["Interstellar", "Ready Player One"]], ["Best war film", ["Inglourious Basterds"]], ["Best feel-good", ["The Shawshank Redemption"]], ["Best easy watch", ["Catch Me If You Can", "Bullet Train"]], ["Best western", ["Django Unchained"]]], "series": [["Best direction", ["Hannibal", "Breaking Bad"]], ["Best anime", ["Attack on Titan", "Death Note"]], ["Best crime", ["Hannibal", "Dexter (season 4)", "Fargo"]], ["Best drama", ["Succession"]], ["Best thriller", ["Breaking Bad"]], ["Best production", ["Succession"]], ["Best animated", ["Rick and Morty"]]]};const WATCHING=["Game of Thrones"];
const fmt=v=>Number.isInteger(v)?v.toFixed(1):String(v);
const dpt=v=>fmt(v).replace('.','<i class="dp"></i>');
const PC=t=>{let h=0;for(const c of t)h=(h*31+c.charCodeAt(0))%997;return `background:linear-gradient(160deg,hsl(${h%360} 45% 32%),hsl(${(h+40)%360} 55% 12%) 70%),#111`};
const RATED=CIN.filter(r=>r[4]!==null);
const rank=k=>RATED.filter(r=>r[1]===k).sort((a,b)=>b[4]-a[4]);
const PB='/cinema/posters/';
const PIMG=r=>r[11]?`background:url('${PB}${r[11]}') center/cover,${PC(r[0]).slice(11)}`:PC(r[0]);
const byL=r=>r[8]?`<span>Dir.</span> ${r[8]}`:r[9]?`<span>Created by</span> ${r[9]}`:'';
const poster=(r,i)=>`<div class="pcard"><div class="pimg${r[11]?' real':''}" style="${PIMG(r)}"><span class="rk">${i+1}</span><span class="ps">${dpt(r[4])}</span>${r[11]?'':`<div class="pt0">${r[0]}</div>`}${r[7]?`<div class="pq">“${r[7]}”</div>`:''}</div><div class="pinfo"><div class="pt">${r[0]}</div><div class="py">${r[2]} · ${r[3]}</div>${byL(r)?`<div class="pby">${byL(r)}</div>`:''}${r[10]?`<div class="pcast">${r[10]}</div>`:''}</div></div>`;
$('#topM').innerHTML=rank('F').slice(0,5).map(poster).join('');
$('#topS').innerHTML=rank('S').slice(0,5).map(poster).join('');
const awCol=(h,L,k)=>`<div><h4 class="awh">${h}</h4>${L.map(([a,w])=>{const one=w.length===1&&CIN.find(r=>r[0]===w[0]&&r[1]===k&&r[4]!==null);return `<div class="aw">${pix(ICON.cup,'#ffd9a8','#090808')}<div><div class="c">${a}</div><div class="t">${w.join(' <span class="amp">&amp;</span> ')}</div></div><span class="s">${one?dpt(one[4]):''}</span></div>`}).join('')}</div>`;
$('#awards').innerHTML=awCol('Films',AWD.films,'F')+awCol('Series',AWD.series,'S');
$('#cN').textContent=RATED.length;$('#cAvg').textContent=(RATED.reduce((s,r)=>s+r[4],0)/RATED.length).toFixed(1);
$('#cWatch').textContent=WATCHING.join(', ');
let cf='all';
function renderC(){const q=$('#cq').value.trim().toLowerCase();const rows=CIN.filter(r=>(cf==='all'||r[1]===cf)&&(!q||(r[0]+' '+r[3]+' '+r[2]).toLowerCase().includes(q))).sort((a,b)=>(b[4]??-1)-(a[4]??-1));
  $('#ctable').innerHTML=rows.length?rows.map(r=>`<div class="cr"><span class="ctt"><i class="cth" style="${PIMG(r)}"></i><span>${r[0]}${r[6]?` <em class="nt">${r[6]}</em>`:''}<small>${[r[8]||r[9],r[10]].filter(Boolean).join(' · ')}</small></span></span><span class="ty">${r[1]==='F'?'Film':'Series'}</span><span class="yr2">${r[2]}</span><span class="ge">${r[3]}</span><span class="sc${r[5]?' '+r[5]:''}${r[4]===null?' na':''}">${r[4]===null?'Not rated yet':dpt(r[4])}</span></div>`).join(''):`<div class="cnone">Not on the list. Either I haven't watched it yet, or it didn't make the cut.</div>`}
$('#cq').oninput=renderC;$('#cfil').onclick=e=>{const b=e.target.closest('button');if(!b)return;cf=b.dataset.f;[...$('#cfil').children].forEach(x=>x.classList.toggle('on',x===b));renderC()};renderC();

/* ===================== letters (EmailJS, or your mail app if it isn't set up) ===================== */
async function sendMail(f){const d=Object.fromEntries(new FormData(f));if(!String(d.email||'').trim()||!String(d.message||'').trim())return toast('Add your email and a message');
  const E=CFG.emailjs||{},btn=f.querySelector('button');
  if(!E.service||!E.template||!E.key){location.href=`mailto:${MAIL}?subject=${encodeURIComponent('Hello from your site'+(d.name?', from '+d.name:''))}&body=${encodeURIComponent(d.message+'\n\n'+(d.name||'')+' ('+d.email+')')}`;return}
  const old=btn.textContent;btn.disabled=true;btn.textContent='Sending…';
  try{const r=await fetch('https://api.emailjs.com/api/v1.0/email/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({service_id:E.service,template_id:E.template,user_id:E.key,template_params:{from_name:d.name||'',from_email:d.email,message:d.message}})});
    if(!r.ok)throw new Error(r.status);f.reset();toast('Sent. I’ll reply within a day or two.')}
  catch(e){toast('That didn’t go through. Email me at '+MAIL)}finally{btn.disabled=false;btn.textContent=old}}

/* ===================== the wall (guestbook) ===================== */
let GB=[];
const wallForm=()=>`<form class="wallf"><input name="name" placeholder="Your name" maxlength="24" required autocomplete="nickname"><input name="message" placeholder="Say something nice" maxlength="140" required autocomplete="off"><input name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="btn sm go">Pin it ▸</button></form>`;
const noteH=(n,i)=>`<div class="note" style="--r:${[-1.2,.8,-.4,1.1,-.9,.5][i%6]}deg"><p>${esc(n.message)}</p><span>${esc(n.name)} · ${ago(n.created_at)}</span></div>`;
function renderWall(){document.querySelectorAll('[data-wall]').forEach(el=>{const max=+el.dataset.max||40;el.innerHTML=GB.length?GB.slice(0,max).map(noteH).join(''):'<p class="none">Nobody has pinned anything yet. Be the first.</p>'})}
async function loadWall(){const d=await getJ('/api/guestbook');if(d&&Array.isArray(d.notes)){GB=d.notes;renderWall()}}
async function postNote(f){const d=Object.fromEntries(new FormData(f)),btn=f.querySelector('button');btn.disabled=true;
  try{const r=await fetch('/api/guestbook',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)});const j=await r.json().catch(()=>({}));
    if(r.ok&&j.note){GB.unshift(j.note);renderWall();f.reset();toast('Pinned. Thanks for stopping by.')}else toast(j.error||'That didn’t pin. Try again in a bit.')}
  catch(e){toast('That didn’t pin. Try again in a bit.')}finally{btn.disabled=false}}
document.addEventListener('submit',e=>{const m=e.target.closest('form.mailf'),g=e.target.closest('form.wallf');if(m){e.preventDefault();sendMail(m)}else if(g){e.preventDefault();postNote(g)}});
renderWall();setTimeout(loadWall,800);

/* ===================== the paper ===================== */
$('#npDate').textContent=IST().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});

route();
