/* Aniruddha's street. Loaded before app.js; shares its globals (snd, openWin, winOpen, buildIdx, NPLIVE, WATCHING, GB). */
const W=(function(){
  /* The street: parallax layers, neon signs, a wet road that reflects everything, cars, people, a cat.
     It runs on Gurgaon time: the sky, the sun and moon, the lights and the shops' hours follow the clock in India
     (add ?hour=2 to the URL to visit at 2 am). Other visitors walk it too, as ghosts (components/site/Ghosts.tsx).
     Drawn at a low resolution and scaled up with crisp pixels.
     Night works in two passes: the world is drawn on a layer and shaded blue, then the lights (windows, neon,
     lamps, headlights) are drawn on top, unshaded, so they still glow. */
  const cv=document.getElementById('wc'),ctx=cv.getContext('2d'),buf=document.createElement('canvas'),bc=buf.getContext('2d');
  const lay=document.createElement('canvas'),lc=lay.getContext('2d');
  const rf=document.createElement('canvas'),r=rf.getContext('2d');
  let b=bc;
  let LW=360,LH=225,SC=4,run=false,raf;
  const OUT='#160b2a';
  const B=[
    {id:'exam',x:40,w:156,h:96,c:'#8d93c9',d:'#4b4f87',sign:'EXAM HALL',neon:'#9db4ff',tex:'brick',open:[8,18]},
    {id:'twin',x:236,w:54,h:62,c:'#2ec4b6',d:'#167a72',sign:'ASK THE TWIN',neon:'#7cfff0'},
    {id:'litify',x:330,w:132,h:80,c:'#ffd23f',d:'#c79a12',sign:'LITIFY SHOP',neon:'#ffe58a',open:[10,22]},
    {id:'optimist',x:504,w:160,h:72,c:'#5fb0e8',d:'#2f6f9f',sign:'OPTIMIST DEPOT',neon:'#9fe0ff',tex:'panel',open:[9,20]},
    {id:'certs',x:708,w:124,h:100,c:'#e9d9c9',d:'#9e8a74',sign:'HALL OF CERTS',neon:'#ff8fb1',open:[9,19]},
    {id:'post',x:872,w:96,h:64,c:'#ff7a3d',d:'#b8471a',sign:'POST OFFICE',neon:'#ffd0a8',tex:'brick',open:[9,18]},
    {id:'news',x:1062,w:78,h:54,c:'#f2eee6',d:'#8a8170',sign:'NEWSSTAND',neon:'#ffffff',open:[6,22]},
    {id:'house',x:1180,w:104,h:70,c:'#f4a259',d:'#a8552a',sign:'MY HOUSE',neon:'#ffd23f'},
    {id:'records',x:1330,w:116,h:74,c:'#a06cf0',d:'#5d33a8',sign:'RECORD STORE',neon:'#e9b8ff',open:[11,23]},
    {id:'cinema',x:1490,w:140,h:96,c:'#c2253a',d:'#7a1020',sign:'CINEMA',neon:'#ffe58a',open:[10,25]},
    {id:'stadium',x:1680,w:200,h:58,c:'#3aa35b',d:'#1f6b37',sign:'STADIUM',neon:'#b8ffcc',open:[17,23]}];
  const LEN=1930;
  const P={x:120,vx:0,face:1,walk:0,target:null};
  const keys={};let active=null;
  function resize(){cv.width=innerWidth;cv.height=innerHeight;SC=Math.max(2,Math.round(innerHeight/232));LW=Math.ceil(innerWidth/SC);LH=Math.ceil(innerHeight/SC);buf.width=lay.width=LW;buf.height=lay.height=LH;rf.width=LW;rf.height=60}
  addEventListener('resize',()=>{if(run)resize()});
  const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
  const FONT={"A":"010101111101101","B":"110101110101110","C":"011100100100011","D":"110101101101110","E":"111100110100111","F":"111100110100100","G":"011100101101011","H":"101101111101101","I":"111010010010111","J":"001001001101010","K":"101101110101101","L":"100100100100111","M":"101111111101101","N":"110101101101101","O":"010101101101010","P":"110101110100100","Q":"010101101110011","R":"110101110101101","S":"011100010001110","T":"111010010010010","U":"101101101101111","V":"101101101101010","W":"101101111111101","X":"101101010101101","Y":"101101010010010","Z":"111001010100111","0":"111101101101111","1":"010110010010111","2":"110001010100111","3":"110001010001110","4":"101101111001001","5":"111100110001110","6":"011100111101111","7":"111001010010010","8":"111101111101111","9":"111101111001110","-":"000000111000000",".":"000000000000010","!":"010010010000010","?":"110001010000010","/":"001001010100100","+":"000010111010000","<":"001010100010001",">":"100010001010100","&":"010101010101011","'":"010010000000000",",":"000000000010100","·":"000000010000000","(":"010100100100010",")":"010001001001010","[":"110100100100110","]":"011001001001011",":":"000010000010000"};
  const CR={};function crisp(txt,col){const k=txt+col;if(CR[k])return CR[k];const T=String(txt).toUpperCase(),c=document.createElement('canvas'),x=c.getContext('2d');c.width=Math.max(1,T.length*4-1);c.height=7;x.fillStyle=col;let cx=0;for(const ch of T){const g=FONT[ch];if(g)for(let i=0;i<15;i++)if(g[i]==='1')x.fillRect(cx+i%3,1+Math.floor(i/3),1,1);cx+=4}return CR[k]=c}
  function R(x,y,w,h,c){b.fillStyle=c;b.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
  function E(cx,cy,rx,ry,c){b.fillStyle=c;for(let y=Math.round(cy-ry);y<Math.round(cy+ry);y++){const v=(y+.5-cy)/ry;if(v*v>1)continue;const w=rx*Math.sqrt(1-v*v),x0=Math.round(cx-w);b.fillRect(x0,y,Math.max(1,Math.round(cx+w)-x0),1)}}
  function glow(x,y,rad,rgb,a){if(a<=.003)return;const g=b.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,`rgba(${rgb},${a})`);g.addColorStop(1,`rgba(${rgb},0)`);b.save();b.globalCompositeOperation='lighter';b.fillStyle=g;b.fillRect(x-rad,y-rad,rad*2,rad*2);b.restore()}
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).join(',');

  // ---------------------------------------------------------------- Gurgaon time
  // hour, sky top/mid/low/horizon, hills, far city, near city, cloud rgb, cloud alpha, stars, night shade, lights, daylight
  const PAL=[
    [0,   '#05081a','#0b1233','#18204d','#2a2a5e','#141a3c','#10163a','#0c1130','120,130,200',.16,1,  .42,1,  0],
    [5,   '#070a20','#111640','#251f55','#3a2c66','#181c40','#141840','#101434','140,140,210',.2, .9, .4, 1,  0],
    [6.5, '#2b2a6b','#7a5aa8','#f08a8a','#ffc38a','#5a3f7a','#4a3570','#3a2a5e','255,190,200',.45,.15,.12,.5, .4],
    [8,   '#2f7ad9','#5ea3ea','#a9d6f5','#dff1ff','#4f8fb0','#79a9cc','#5f8db3','255,255,255',.8, 0,  0,  0,  1],
    [16,  '#3a78d0','#6aa6e6','#b5d7f0','#ffe9c8','#5a8aa8','#7fa6c4','#628aab','255,250,240',.75,0,  0,  0,  1],
    [17.2,'#4a5fb0','#c27a9a','#ffb27a','#ffd59a','#6a4a7a','#7a5a8a','#5a4070','255,200,170',.6, 0,  0,  .35,.6],
    [18,  '#140b33','#3b1660','#b2386f','#ff9d5c','#3a1656','#2c1150','#22103c','255,140,190',.35,.7, 0,  1,  .15],
    [19.3,'#0d0a2a','#24164f','#5a2a6e','#9a4a6a','#231344','#1c1040','#160c34','200,120,180',.25,1,  .22,1,  0],
    [20.5,'#05081a','#0b1233','#18204d','#2a2a5e','#141a3c','#10163a','#0c1130','120,130,200',.16,1,  .42,1,  0],
    [24,  '#05081a','#0b1233','#18204d','#2a2a5e','#141a3c','#10163a','#0c1130','120,130,200',.16,1,  .42,1,  0]];
  const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const mixH=(a,c,k)=>{const p=hx(a),q=hx(c);return '#'+p.map((v,i)=>Math.round(v+(q[i]-v)*k).toString(16).padStart(2,'0')).join('')};
  const mixRGB=(a,c,k)=>{const p=a.split(',').map(Number),q=c.split(',').map(Number);return p.map((v,i)=>Math.round(v+(q[i]-v)*k)).join(',')};
  const FORCED=(()=>{const q=new URLSearchParams(location.search).get('hour');return q!==null&&q!==''&&!isNaN(+q)?((+q%24)+24)%24:null})();
  function istHour(){if(FORCED!==null)return FORCED;const d=new Date(Date.now()+5.5*3600e3);return d.getUTCHours()+d.getUTCMinutes()/60+d.getUTCSeconds()/3600}
  let env=null,envAt=-1e9;
  function envNow(t){
    if(env&&t-envAt<500)return env;envAt=t;
    const h=istHour();let i=0;while(i<PAL.length-2&&PAL[i+1][0]<=h)i++;const A=PAL[i],Z=PAL[i+1],k=(h-A[0])/(Z[0]-A[0]);
    const m=j=>mixH(A[j],Z[j],k),n=j=>A[j]+(Z[j]-A[j])*k;
    env={h,top:m(1),mid:m(2),low:m(3),hor:m(4),hill:m(5),far:m(6),near:m(7),cloud:mixRGB(A[8],Z[8],k),cloudA:n(9),stars:n(10),shade:n(11),L:n(12),day:n(13)};
    return env;
  }
  const inHours=(o,h)=>{if(!o.open)return true;const[a,z]=o.open;return z>24?(h>=a||h<z-24):(h>=a&&h<z)};
  const closed=o=>!inHours(o,env.h);
  const asleep=()=>env.h>=1&&env.h<7;
  function clockText(){const h=env.h,hh=Math.floor(h),mm=Math.floor((h-hh)*60);return `${((hh+11)%12)+1}:${String(mm).padStart(2,'0')} ${hh<12?'AM':'PM'} IN GURGAON`}

  // lights are queued during a pass and drawn after its shade (see pass())
  const EM=[];const lite=f=>EM.push(f);
  function pass(fn){
    b=lc;lc.clearRect(0,0,LW,LH);EM.length=0;fn();
    if(env.shade>.003){lc.save();lc.globalCompositeOperation='source-atop';lc.fillStyle=`rgba(8,10,40,${env.shade})`;lc.fillRect(0,0,LW,LH);lc.restore()}
    const q=EM.splice(0);q.forEach(f=>f());
    b=bc;bc.drawImage(lay,0,0);
  }

  function neon(txt,x,y,col,on=true){x=Math.round(x);y=Math.round(y);const lit=on&&env.L>.25,day=env.L<=.25;const im=crisp(txt,lit||day?col:'#3a2a4a');
    if(lit)glow(x+im.width/2,y+3,im.width*.55,rgb(col),.22*env.L);b.drawImage(crisp(txt,'#0a0414'),x+1,y+1);b.drawImage(im,x,y);return im.width}

  // ---------------------------------------------------------------- world bits that move
  const stars=[...Array(90)].map((_,i)=>[hash(i)*1800,hash(i+99)*.55,hash(i+7)]);
  const NPC=[...Array(5)].map((_,i)=>({x:200+i*360+hash(i)*100,dir:hash(i+3)>.5?1:-1,speed:16+hash(i+5)*14,shirt:['#2ec4b6','#e83f6f','#ffd23f','#a06cf0','#5fb0e8'][i],hair:['#2b1b14','#5a3a22','#111','#8a4a2a','#2b1b14'][i],pause:0}));
  const cars=[];let nextCar=0;
  const birds={x:-50,y:30,on:false,next:4000};
  const puffs=[];let lastT=0;
  const shoot={t:-1e9,x:0,y:0};

  function nearestDoor(x){let best=null,d=1e9;B.forEach(o=>{const dd=Math.abs(o.x+o.w/2-x);if(dd<d){d=dd;best=o}});return best}

  // ---------------------------------------------------------------- layers
  function sky(t,G,cam){
    const g=b.createLinearGradient(0,0,0,G);g.addColorStop(0,env.top);g.addColorStop(.4,env.mid);g.addColorStop(.75,env.low);g.addColorStop(1,env.hor);b.fillStyle=g;b.fillRect(0,0,LW,G);
    if(env.stars>.02){b.save();b.globalAlpha=env.stars;stars.forEach(s=>{const x=((s[0]-cam*.04)%LW+LW)%LW,y=s[1]*G*.7;const tw=Math.sin(t*.002+s[2]*40);if(tw>-.2)R(x,y,1,1,tw>.85?'#ffffff':'#d8c8ff')});b.restore()}
    // a shooting star now and then, when it's dark enough to see one
    if(env.stars>.6){if(t-shoot.t>9000+hash(Math.floor(t/9000))*6000){shoot.t=t;shoot.x=40+hash(t)*(LW-80);shoot.y=10+hash(t+1)*G*.25}
      const st=(t-shoot.t)/700;if(st<1){for(let i=0;i<10;i++){const a=1-i/10;b.fillStyle=`rgba(255,250,230,${a*(1-st)})`;b.fillRect(Math.round(shoot.x+st*60-i*2),Math.round(shoot.y+st*24-i*.8),1,1)}}}
    const h=env.h;
    // the sun, east to west: striped and retro near the horizon, a plain bright disc up high
    if(h>5.8&&h<18.9){const u=(h-5.8)/13.1,el=Math.sin(Math.PI*u),sx=Math.round(LW*(.12+.76*u)-cam*.03),sy=Math.round(G-28-el*G*.6);
      if(el<.42){for(let rr=-24;rr<26;rr++){const w=Math.round(Math.sqrt(Math.max(0,26*26-rr*rr)));const yy=sy-rr;if(rr>=0||rr%5!==-2){b.fillStyle=rr>8?'#ffd23f':rr>-6?'#ffb347':'#ff7a3d';b.fillRect(sx-w,yy,w*2,1)}}glow(sx,sy-6,70,'255,140,90',.18)}
      else{E(sx,sy,14,14,'#fff6c8');E(sx,sy,11,11,'#fffbe6');glow(sx,sy,60,'255,240,180',.35)}}
    // the moon at night
    if(h>=18.6||h<6.4){const u=((h-18.6+24)%24)/11.8,el=Math.sin(Math.PI*u),mx=Math.round(LW*(.15+.7*u)-cam*.02),my=Math.round(G-30-el*G*.58);
      glow(mx,my,40,'200,210,255',.16);E(mx,my,9,9,'#eef0ff');E(mx-3,my-2,2,2,'#d4d6ee');E(mx+3,my+3,3,2,'#d4d6ee');E(mx+2,my-4,1.5,1.5,'#d4d6ee')}
    // thin clouds
    for(let i=0;i<7;i++){const w=40+hash(i)*70,x=((hash(i+20)*900-cam*.06-t*.004*(1+hash(i)))%(LW+w*2)+LW+w*2)%(LW+w*2)-w,y=G*.25+hash(i+40)*G*.45;R(x,y,w,1,`rgba(${env.cloud},${env.cloudA})`);R(x+8,y+1,w*.6,1,`rgba(${env.cloud},${env.cloudA*.7})`);if(env.day>.5)R(x+4,y-1,w*.5,1,`rgba(${env.cloud},${env.cloudA*.6})`)}
    // birds, by day
    if(env.stars<.5){if(!birds.on&&t>birds.next){birds.on=true;birds.x=-30;birds.y=G*.2+hash(t)*G*.3}
      if(birds.on){birds.x+=.35;for(let i=0;i<4;i++){const bx=birds.x-i*7,by=birds.y+i*(i%2?2:-1)*1.5,f=Math.floor(t/160+i)%2;R(bx,by,1,1,OUT);R(bx-1,by-f,1,1,OUT);R(bx+1,by-f,1,1,OUT)}if(birds.x>LW+40){birds.on=false;birds.next=t+15000+hash(t)*15000}}}
  }
  function far(t,G,cam){
    // hills
    b.fillStyle=env.hill;for(let x=0;x<LW;x++){const wx=x+cam*.08;const h=26+Math.sin(wx*.013)*10+Math.sin(wx*.031+1)*6+Math.sin(wx*.007)*8;b.fillRect(x,G-h-20,1,h+20)}
    // far city with tiny lit windows after dark
    const lit=.22*env.L,winHaze=mixH(env.far,'#ffffff',.18);
    for(let i=0;i<60;i++){const x=Math.round(i*30-(cam*.22)%30-30),seed=i+Math.floor(cam*.22/30),h=22+hash(seed)*34,w=18+hash(seed+1)*10;R(x,G-h,w,h,env.far);
      for(let wy=G-h+4;wy<G-4;wy+=5)for(let wx=x+3;wx<x+w-3;wx+=4){const k=hash(seed*31+wx*7+wy);if(k>1-lit)R(wx,wy,1,1,hash(wy+seed)>.5?'#ffd27a':'#ff8fb1');else if(env.day>.5&&k>.7)R(wx,wy,1,1,winHaze)}
      if(hash(seed+3)>.8){R(x+w/2,G-h-8,1,8,env.far);if(env.L>.25&&Math.floor(t/600+seed)%2)R(x+w/2,G-h-9,1,1,'#ff4a3d')}}
    // nearer skyline
    const edge=mixH(env.near,'#ffffff',.08);
    for(let i=0;i<40;i++){const x=Math.round(i*48-(cam*.45)%48-48),seed=i+Math.floor(cam*.45/48),h=12+hash(seed+50)*18;R(x,G-h,42,h,env.near);R(x,G-h,42,1,edge)}
  }
  function tree(x,G,t,k){const sw=Math.round(Math.sin(t*.0012+k)*1);R(x-1,G-14,3,14,'#3b2030');E(x+sw,G-20,9,8,OUT);E(x+sw,G-20,8,7,'#1f6b4f');E(x-3+sw,G-26,6,5,OUT);E(x-3+sw,G-26,5,4,'#2e8b62');E(x+4+sw,G-24,5,5,'#2e8b62');R(x-4+sw,G-28,2,1,'#5fd39a');R(x+3+sw,G-26,2,1,'#5fd39a')}

  // a window: glass by day, dark or lit after dark (lit ones are lights, drawn after the shade)
  let curB=null;
  function windowAt(x,y,w,h,lit,seed,t){R(x-1,y-1,w+2,h+2,OUT);
    if(lit&&curB&&closed(curB)&&hash(seed+7)>.2)lit=false;
    if(env.L<=.25){R(x,y,w,h,'#a9cbe8');R(x+1,y+1,Math.max(1,w-4),1,'#e4f1fb');R(x+1,y+2,1,Math.max(1,h-4),'#e4f1fb');R(x+Math.floor(w/2),y,1,h,'#7f9fbf');R(x,y+h-2,w,2,'#8fb2d4')}
    else if(lit)lite(()=>{const g=b.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#ffe9a8');g.addColorStop(1,'#ffb84d');b.fillStyle=g;b.fillRect(x,y,w,h);
      const k=hash(seed);if(k>.72){R(x+2+((t/2000+seed)%2>1?1:0),y+h-6,3,6,'#c9763a');R(x+2,y+h-8,3,3,'#c9763a')}else if(k>.5){R(x+w-4,y+h-4,3,4,'#3f8a4a');R(x+w-5,y+h-6,5,2,'#56b060')}
      R(x,y,w,1,'#fff5d0');R(x+Math.floor(w/2),y,1,h,'#c98a3a')});
    else{R(x,y,w,h,'#2a1a48');R(x+1,y+1,2,1,'#4a3a78');R(x+2,y+2,1,1,'#4a3a78');R(x+Math.floor(w/2),y,1,h,'#1d1236')}
    R(x-1,y+h+1,w+2,1,'#00000055')}

  function building(o,G,t,cam){
    const x=Math.round(o.x-cam),y=G-o.h,w=o.w,h=o.h;
    // body, outline, side shade and texture
    R(x-1,y-1,w+2,h+1,OUT);R(x,y,w,h,o.c);
    if(o.tex==='brick'){for(let yy=y+6;yy<G;yy+=4)for(let xx=x+((yy-y)/4%2?0:4);xx<x+w;xx+=8)R(xx,yy,1,3,'#00000014');for(let yy=y+6;yy<G;yy+=4)R(x,yy,w,1,'#00000012')}
    else if(o.tex==='panel'){for(let xx=x+8;xx<x+w;xx+=16)R(xx,y+6,1,h-6,'#00000018')}
    else for(let yy=y+7;yy<G;yy+=5)R(x,yy,w,1,'#0000000e');
    R(x,y,2,h,'#ffffff30');R(x+w-Math.round(w*.18),y,Math.round(w*.18),h,'#00000022');
    R(x,G-3,w,3,'#00000030');
    // cornice
    R(x-4,y-5,w+8,6,OUT);R(x-3,y-4,w+6,4,o.d);R(x-3,y-4,w+6,1,'#ffffff40');for(let i=x;i<x+w;i+=6)R(i,y,3,2,o.d);
    return{x,y,w,h};
  }
  function door(x,G,col,lit,o){R(x-2,G-25,20,25,OUT);R(x-1,G-24,18,24,'#00000040');R(x,G-23,16,23,col);R(x+2,G-21,5,9,'#ffffff22');R(x+9,G-21,5,9,'#ffffff22');R(x+2,G-10,5,8,'#00000022');R(x+9,G-10,5,8,'#00000022');R(x+12,G-12,2,2,'#ffe58a');R(x-3,G-1,22,1,'#ffffff30');
    if(o&&closed(o)){const c=crisp('CLOSED','#fff8ea');R(x+8-c.width/2-2,G-19,c.width+4,9,OUT);R(x+8-c.width/2-1,G-18,c.width+2,7,'#c2253a');b.drawImage(c,Math.round(x+8-c.width/2),G-18)}
    if(lit)lite(()=>glow(x+8,G-12,26,'255,220,140',.25))}
  function sign(o,s,t,yy){const open=!closed(o),on=open&&(Math.sin(t*.003+o.x)>-.97||hash(Math.floor(t/90)+o.x)>.3);const tw=crisp(o.sign,o.neon).width,bw=tw+10,bx=Math.round(s.x+s.w/2-bw/2),by=yy??s.y-17;
    R(bx-1,by-1,bw+2,13,OUT);R(bx,by,bw,11,'#1d0f33');R(bx,by,bw,1,'#3a2358');R(bx+3,by+11,1,4,OUT);R(bx+bw-4,by+11,1,4,OUT);
    lite(()=>{neon(o.sign,bx+5,by+2,o.neon,on);if(on&&env.L>.25)glow(bx+bw/2,by+6,bw*.7,rgb(o.neon),.12*env.L)})}

  function props(o,s,G,t,P,cam){
    const {x,y,w,h}=s;curB=o;const L=env.L,night=L>.25,shut=closed(o);
    switch(o.id){
    case 'exam':{
      for(let wx=x+10;wx<x+w-16;wx+=24)for(let wy=y+12;wy<G-34;wy+=22)windowAt(wx,wy,12,12,hash(wx*3+wy+Math.floor(t/4000))>.35,wx+wy,t);
      door(x+w/2-8,G,o.d,active===o,o);
      R(x+w/2-22,G-30,44,4,OUT);R(x+w/2-21,G-29,42,2,'#d9dcf0');
      // ProctorVision on the corner: it turns to follow you, day and night
      const cx=x+w-14,cy=y+10,px=P.x-cam,ang=Math.max(-.2,Math.min(Math.PI+.2,Math.atan2(G-14-cy,px-cx)));
      R(cx-1,cy-8,2,6,'#5a5e72');b.save();b.translate(cx,cy);b.rotate(ang);b.fillStyle=OUT;b.fillRect(-4,-4,14,8);b.fillStyle='#d6d9e2';b.fillRect(-3,-3,12,6);b.fillStyle='#14161c';b.fillRect(8,-2,3,4);b.restore();
      const near=Math.abs(px-cx)<160;if(near)lite(()=>{b.save();b.globalCompositeOperation='lighter';b.fillStyle='rgba(255,74,61,.07)';b.beginPath();b.moveTo(cx,cy);b.lineTo(px-14,G);b.lineTo(px+14,G);b.closePath();b.fill();b.restore()});
      if(Math.floor(t/500)%2)lite(()=>{R(cx+5,cy-7,2,2,'#ff4a3d');glow(cx+6,cy-6,6,'255,74,61',.5)});
      const rc=crisp('REC','#fff8ea');R(x+6,y+5,rc.width+6,9,OUT);lite(()=>{R(x+7,y+6,rc.width+4,7,'#ff4a3d');b.drawImage(rc,x+9,y+6)});
      sign(o,s,t);break}
    case 'twin':{
      windowAt(x+8,y+12,12,10,true,x,t);windowAt(x+w-20,y+12,12,10,true,x+5,t);
      door(x+w/2-8,G,o.d,active===o,o);
      // a dish on the roof and a hologram over the door. The twin never closes.
      R(x+w-14,y-12,2,8,OUT);E(x+w-12,y-14,7,4,OUT);E(x+w-12,y-14,6,3,'#d9f5f2');R(x+w-12,y-19,1,5,OUT);
      const msgs=asleep()?['HI!','STILL UP','...','I NEVER SLEEP']:['HI!','ASK ME','...','I AM AI'],m=msgs[Math.floor(t/1800)%msgs.length],im=crisp(m,'#7cfff0'),bob=Math.round(Math.sin(t*.004)*1.5),bx=Math.round(x+w/2-im.width/2-4),by=y-34+bob;
      lite(()=>{b.save();b.globalAlpha=.85;R(bx,by,im.width+8,11,'#0d3b3a');R(bx+3,by+11,3,3,'#0d3b3a');b.restore();b.drawImage(im,bx+4,by+2);glow(bx+im.width/2+4,by+5,18,'124,255,240',.18);
        for(let i=0;i<3;i++)if(Math.floor(t/120+i*3)%9===0)R(bx+hash(i+t)*im.width,by+hash(i)*10,1,1,'#ffffff')});
      sign(o,s,t,y-50);break}
    case 'litify':{
      // shop window with posters and fairy lights, and a striped awning
      const wx=x+10,wy=y+30,ww=w-50;R(wx-1,wy-1,ww+2,G-wy-3,OUT);const g=b.createLinearGradient(0,wy,0,G);g.addColorStop(0,shut&&night?'#2a1c14':'#5a3a24');g.addColorStop(1,shut&&night?'#1c120c':'#3b2418');b.fillStyle=g;b.fillRect(wx,wy,ww,G-wy-4);
      [['#22324a','#e8a24a'],['#e9e2d0','#2d6b5c'],['#6a3f7a','#e2b04a'],['#c2493a','#f4e2c0']].forEach(([a,c2],i)=>{const px=wx+5+i*19,py=wy+6+(i%2)*3;R(px,py,13,17,a);R(px+2,py+3,9,6,c2)});
      if(!shut){lite(()=>{for(let i=0;i<ww/5;i++){const on=Math.sin(t*.006+i*1.7)>-.2;R(wx+2+i*5,wy+2+(i%2),2,2,on?['#ffe58a','#ff9fc4','#9fe0ff'][i%3]:'#5a4433')}if(night)glow(wx+ww/2,wy+16,40,'255,200,120',.18)})}
      for(let i=0;i<(w+6)/8;i++){R(x-3+i*8,y+20,8,7,i%2?'#1d0f33':'#ffd23f');R(x-3+i*8+2,y+27,4,2,i%2?'#1d0f33':'#ffd23f')}R(x-3,y+20,w+6,1,OUT);
      door(x+w-30,G,o.d,active===o,o);
      sign(o,s,t);break}
    case 'optimist':{
      for(let wx=x+10;wx<x+w-60;wx+=24)windowAt(wx,y+12,12,10,hash(wx+Math.floor(t/5000))>.3,wx,t);
      // roll-up loading door, AC units with spinning fans, a live telemetry board
      const gx=x+w-58,gw=40;R(gx-1,G-34,gw+2,34,OUT);for(let i=0;i<16;i++)R(gx,G-33+i*2,gw,2,i%2?'#7f8a99':'#9aa6b5');R(gx,G-6,gw,6,'#2a2f3a');R(gx+2,G-5,gw-4,1,'#ffd23f');
      door(x+18,G,o.d,active===o,o);
      for(let i=0;i<4;i++){const ax=x+8+i*36;R(ax-1,y-13,24,10,OUT);R(ax,y-12,22,8,'#c9d2dc');E(ax+7,y-8,3,3,'#5a6472');const a=t*.02+i;R(ax+7+Math.cos(a)*2,y-8+Math.sin(a)*2,1,1,'#e8eef4');R(ax+14,y-11,6,6,'#aab4c0')}
      // the fleet never sleeps either: the telemetry board stays on
      const sx=x+w-62,sy=y+12,sw2=48,sh=20;R(sx-1,sy-1,sw2+2,sh+2,OUT);
      lite(()=>{R(sx,sy,sw2,sh,'#0b1a26');for(let i=0;i<sw2;i++){const v=Math.sin((i+t*.02)*.35)*4+Math.sin((i+t*.02)*.11)*3;R(sx+i,sy+10-v,1,1,'#5dffb0')}b.drawImage(crisp('AC FLEET','#5fb0e8'),sx+2,sy+1)});
      sign(o,s,t);break}
    case 'certs':{
      // a little museum: pediment, columns, framed certificates
      for(let i=0;i<14;i++){const ins=Math.round(i*(w/2+4)/14);R(x-4+ins,y-6-i,w+8-ins*2,1,i===13?OUT:(i%2?'#e9d9c9':'#d9c7b5'))}
      for(let i=0;i<5;i++){const cx=x+8+i*((w-22)/4);R(cx-1,y+4,8,h-12,OUT);R(cx,y+4,6,h-12,'#f6ece0');R(cx,y+4,1,h-12,'#ffffff');R(cx+5,y+4,1,h-12,'#c9b8a4');R(cx-2,y+4,10,3,'#d9c7b5')}
      for(let i=0;i<4;i++){const fx=x+16+i*((w-22)/4),fy=y+18;R(fx-1,fy-1,12,10,'#c79a12');R(fx,fy,10,8,'#fff8ea');R(fx+2,fy+2,6,1,'#8a8170');R(fx+2,fy+4,4,1,'#8a8170');E(fx+7,fy+6,1.5,1.5,'#e83f6f')}
      for(let i=0;i<3;i++)R(x-2-i*2,G-3+i,w+4+i*4,1,i%2?'#c9b8a4':'#e0d0be');
      door(x+w/2-8,G-3,'#7a2e1f',active===o,o);
      sign(o,s,t,y-34);break}
    case 'post':{
      windowAt(x+10,y+12,14,10,true,x,t);
      // the wall: a corkboard with the latest notes people pinned on the site
      const n=(typeof GB!=='undefined'&&GB)?GB.length:0,kx=x+w-31,ky=y+9;R(kx-1,ky-1,27,19,OUT);R(kx,ky,25,17,'#b98a52');R(kx,ky,25,1,'#d0a46a');
      for(let i=0;i<Math.min(6,n);i++){const nx=kx+2+(i%3)*8,ny=ky+2+Math.floor(i/3)*8,c=['#fff8ea','#ffe58a','#ff9fc4','#9fe0ff','#b8ffcc','#fff8ea'][i];R(nx,ny,6,6,c);R(nx+1,ny+2,4,1,'#8a8170');R(nx+1,ny+4,3,1,'#8a8170');R(nx+2,ny,2,1,'#e83f6f')}
      const wl=crisp(n?n+(n===1?' NOTE':' NOTES'):'THE WALL','#fff8ea');R(kx+12-wl.width/2-2,ky+19,wl.width+4,9,OUT);b.drawImage(wl,Math.round(kx+12-wl.width/2),ky+20);
      door(x+w/2-8,G,o.d,active===o,o);
      // envelope emblem and a mailbox on the pavement
      R(x+w/2-9,y+10,18,12,OUT);R(x+w/2-8,y+11,16,10,'#fff8ea');for(let i=0;i<8;i++){R(x+w/2-8+i,y+11+i*.6,1,1,'#b8471a');R(x+w/2+7-i,y+11+i*.6,1,1,'#b8471a')}
      const mx=x+w+6;R(mx-1,G-15,12,15,OUT);R(mx,G-14,10,9,'#2f6fd6');R(mx,G-14,10,2,'#5f9bff');R(mx+3,G-11,4,1,OUT);R(mx+4,G-5,2,5,OUT);
      sign(o,s,t);break}
    case 'news':{
      // kiosk with racks and a scrolling ticker
      R(x+4,G-14,18,14,OUT);for(let i=0;i<3;i++)R(x+5,G-13+i*4,16,3,['#fff8ea','#ffd23f','#d9d2c2'][i]);
      R(x+w-22,G-14,18,14,OUT);for(let i=0;i<3;i++)R(x+w-21,G-13+i*4,16,3,['#e83f6f','#fff8ea','#9fe0ff'][i]);
      door(x+w/2-8,G,'#5a5248',active===o,o);
      const tx=x+4,ty=y+8,tw=w-8;R(tx-1,ty-1,tw+2,11,OUT);
      lite(()=>{R(tx,ty,tw,9,'#120a1f');const msg=shut?'CLOSED FOR THE NIGHT  ·  ':'AI, PHONES AND AUDIO  ·  FIRST EDITION SOON  ·  ',im=crisp(msg,'#ffb347');b.save();b.beginPath();b.rect(tx,ty,tw,9);b.clip();const off=Math.floor((t*.02)%im.width);b.drawImage(im,tx-off,ty+1);b.drawImage(im,tx-off+im.width,ty+1);b.restore()});
      sign(o,s,t);break}
    case 'house':{
      const RH=16,zz=asleep();R(x+w-26,y-28,9,16,OUT);R(x+w-25,y-27,7,15,'#7a2e1f');
      for(let i=0;i<RH;i++){const ins=Math.round(i*(w/2+2)/RH);R(x-4+ins,y-6-i,w+8-ins*2,1,i===RH-1?OUT:(i%2?'#b5452a':'#9c3a22'))}
      // chimney smoke
      for(let i=0;i<5;i++){const k=((t*.0004+i/5)%1);E(x+w-21+Math.sin(k*6+i)*3+k*8,y-30-k*30,1.5+k*3,1.5+k*2.5,`rgba(220,200,230,${.35*(1-k)})`)}
      // a cat on the roof
      const cx=x+w/2-20;R(cx,y-14,6,3,OUT);R(cx+5,y-16,3,3,OUT);R(cx+5,y-17,1,1,OUT);R(cx+7,y-17,1,1,OUT);const tail=Math.floor(t/400)%3;R(cx-1,y-15-tail,1,2+tail,OUT);if(Math.floor(t/2600)%7!==0)lite(()=>R(cx+6,y-15,1,1,'#ffd23f'));
      // after 1 am I'm asleep: lights off, and a few Zs out of the bedroom window
      windowAt(x+10,y+10,14,12,!zz,1,t);windowAt(x+w-24,y+10,14,12,!zz&&Math.floor(t/6000)%3!==0,2,t);
      if(zz)for(let i=0;i<3;i++){const k=((t*.00035+i/3)%1),z=crisp('Z','#fff8ea');b.save();b.globalAlpha=(1-k)*.9;b.drawImage(z,Math.round(x+w-16+k*10+Math.sin(k*7)*2),Math.round(y+8-k*26));b.restore()}
      door(x+w/2-8,G,'#7a3a1f',active===o,o);
      for(let i=0;i<w+16;i+=5){R(x-8+i,G-8,2,8,'#fff8ea');R(x-8+i,G-9,2,1,'#d8cfc0')}R(x-8,G-6,w+16,1,'#fff8ea');
      sign(o,s,t,y-42);break}
    case 'records':{
      for(let wx=x+44;wx<x+w-16;wx+=24)windowAt(wx,y+14,12,12,true,wx,t);
      // spinning vinyl sign and the song that's on
      const vx=x+20,vy=y+22,a=shut?0:t*.005;E(vx,vy,13,13,OUT);E(vx,vy,12,12,'#141018');for(let rr=4;rr<12;rr+=2)for(let k=0;k<12;k++){const aa=a+k;R(vx+Math.cos(aa)*rr,vy+Math.sin(aa)*rr,1,1,'#2a2236')}
      E(vx,vy,4,4,'#ffd23f');R(vx-1,vy-1,2,2,OUT);R(vx+Math.cos(a)*9,vy+Math.sin(a)*9,2,1,'#ffffff60');
      door(x+w/2+8,G,o.d,active===o,o);
      const np=(typeof NPLIVE!=='undefined'&&NPLIVE&&NPLIVE.title)?((NPLIVE.isPlaying?'NOW: ':'LAST: ')+NPLIVE.title+' - '+NPLIVE.artist+'   '):'ON REPEAT: HIP-HOP, LATE NIGHTS   ';
      const tx=x+4,ty=G-34,tw=w/2-6,im=crisp(np.toUpperCase(),'#e9b8ff');R(tx-1,ty-1,tw+2,10,OUT);
      lite(()=>{R(tx,ty,tw,8,'#1a0d2e');b.save();b.beginPath();b.rect(tx,ty,tw,8);b.clip();const off=Math.floor((t*.018)%im.width);b.drawImage(im,tx-off,ty+1);b.drawImage(im,tx-off+im.width,ty+1);b.restore()});
      if(!shut)for(let i=0;i<3;i++){const k=((t*.0005+i/3)%1),nx=x+w/2+16+Math.sin(k*8+i)*6,ny=G-28-k*40;b.globalAlpha=1-k;R(nx,ny,1,4,'#e9b8ff');R(nx-2,ny+3,3,2,'#e9b8ff');R(nx+1,ny,2,1,'#e9b8ff');b.globalAlpha=1}
      sign(o,s,t);break}
    case 'cinema':{
      // marquee with chasing bulbs and what I'm watching
      const my=y+16,mw=w-16,mx=x+8;R(mx-1,my-1,mw+2,22,OUT);
      const title=((typeof WATCHING!=='undefined'&&WATCHING[0])||'TONIGHT').toUpperCase();
      lite(()=>{R(mx,my,mw,20,shut&&night?'#b8ab90':'#fff2d6');
        const k=Math.floor(t/140)%3;for(let i=0;i<mw/4;i++){const on=!shut&&i%3===k;R(mx+1+i*4,my-4,2,2,on?'#ffe58a':'#7a4a10');R(mx+1+i*4,my+21,2,2,on?'#ffe58a':'#7a4a10')}
        b.drawImage(crisp(shut?'SEE YOU AT 10':'NOW SHOWING','#7a1020'),mx+4,my+2);const ti=crisp(title,'#160b2a');b.save();b.beginPath();b.rect(mx+2,my+10,mw-4,8);b.clip();b.drawImage(ti,Math.round(ti.width>mw-8?mx+4-((t*.02)%(ti.width+20)):mx+mw/2-ti.width/2),my+11);b.restore();
        if(!shut)glow(mx+mw/2,my+10,mw*.6,'255,229,138',.12*Math.max(.3,L))});
      R(x+10,G-32,16,26,OUT);R(x+11,G-31,14,24,'#2a1a48');R(x+13,G-29,10,14,'#e83f6f');R(x+13,G-14,10,5,'#ffd23f');
      R(x+w-26,G-32,16,26,OUT);R(x+w-25,G-31,14,24,'#2a1a48');R(x+w-23,G-29,10,14,'#2ec4b6');R(x+w-23,G-14,10,5,'#ffd23f');
      door(x+w/2-8,G,'#4a0c16',active===o,o);
      sign(o,s,t);break}
    case 'stadium':{
      // match night (5 to 11 pm): floodlights, a crowd and a score. Otherwise empty seats.
      [x+8,x+w-10].forEach(fx=>{R(fx,y-44,2,44,OUT);R(fx-5,y-50,12,7,OUT);R(fx-4,y-49,10,5,shut?'#9aa0a8':'#fff8ea');
        if(!shut)lite(()=>{b.save();b.globalCompositeOperation='lighter';b.fillStyle=`rgba(255,248,234,${.06*Math.max(.35,L)})`;b.beginPath();b.moveTo(fx-3,y-44);b.lineTo(fx-40,G+10);b.lineTo(fx+40,G+10);b.closePath();b.fill();b.restore();R(fx-4,y-49,10,5,'#fff8ea');glow(fx+1,y-46,16,'255,248,234',.35)})});
      for(let row=0;row<3;row++)for(let i=0;i<w-24;i+=4){const fan=!shut&&hash(i*7+row)>.12,jump=fan&&Math.sin(t*.01+i*.3+row)>.85?1:0;R(x+12+i,y+6+row*6-jump,3,3,fan?['#e83f6f','#ffd23f','#2ec4b6','#fff8ea','#a06cf0'][(i/4+row*2|0)%5]:'#2c7a46')}
      const sb=x+w/2-22;R(sb-1,y+26,46,13,OUT);lite(()=>{R(sb,y+27,44,11,'#0b1a12');const sc=crisp(shut?'NO GAME':'HOME 2-1',shut?'#5f8a6a':'#ffd23f');b.drawImage(sc,Math.round(sb+22-sc.width/2),y+29)});
      door(x+w/2-8,G,o.d,active===o,o);
      sign(o,s,t,y-66);break}
    }
    curB=null;
  }

  function lamp(x,G,t){R(x,G-44,2,48,OUT);R(x-4,G-46,10,3,OUT);R(x-3,G-45,8,1,'#3a2358');if(env.L>.25)lite(()=>R(x-2,G-43,6,2,'#ffe58a'));else R(x-2,G-43,6,2,'#d8d2c0');R(x-1,G+2,4,2,OUT)}
  function lampLight(x,G){const a=env.L;if(a<.05)return;b.save();b.globalCompositeOperation='lighter';b.fillStyle=`rgba(255,210,63,${.08*a})`;b.beginPath();b.moveTo(x-1,G-42);b.lineTo(x-20,G+8);b.lineTo(x+22,G+8);b.closePath();b.fill();b.restore();glow(x+1,G-42,10,'255,229,138',.5*a);glow(x+1,G+6,22,'255,210,63',.18*a)}
  function bench(x,G){R(x,G-6,18,2,OUT);R(x,G-10,18,2,'#7a4a2a');R(x,G-6,18,1,'#9c6a3a');R(x+2,G-4,1,4,OUT);R(x+15,G-4,1,4,OUT)}
  function hydrant(x,G){R(x,G-9,6,9,OUT);R(x+1,G-8,4,8,'#e83f6f');R(x+1,G-8,1,8,'#ff8fb1');R(x+1,G-10,4,2,OUT);R(x+2,G-10,2,1,'#e83f6f');R(x-1,G-6,1,2,OUT);R(x+6,G-6,1,2,OUT);R(x-1,G-1,8,1,OUT)}
  function bush(x,G,k){E(x,G-4,8,5,OUT);E(x,G-4,7,4,'#1f6b4f');E(x-3,G-6,3,2,'#2e8b62');if(k)R(x+2,G-6,1,1,'#ff8fb1')}

  function person(x,G,shirt,hair,walking,t,face,scale=1,isP=false){
    const ph=walking?Math.floor(t/110)%4:0,lift=[0,1,0,1][ph],step=[0,2,0,-2][ph];
    E(x+1,G,6,1.5,'#00000055');
    // legs
    R(x-3+(step>0?1:0),G-8+lift*0,2,8-(ph===1?1:0),OUT);R(x+2-(step<0?1:0),G-8,2,8-(ph===3?1:0),OUT);
    R(x-3+(step>0?1:0),G-8,2,7-(ph===1?1:0),'#2d3a6b');R(x+2-(step<0?1:0),G-8,2,7-(ph===3?1:0),'#2d3a6b');
    // body
    const by=G-17-(walking?lift:Math.round(Math.sin(t*.003)*.5+.5)-0);
    R(x-5,by-1,11,11,OUT);R(x-4,by,9,9,shirt);R(x-4,by,9,1,'#ffffff55');R(x+2,by,3,9,'#00000025');
    // arm swing
    const sw=walking?[1,0,-1,0][ph]:0;R(x+(face>0?-5:4),by+2+sw,2,5,OUT);R(x+(face>0?-4:4),by+2+sw,1,4,shirt);
    // head
    R(x-4,by-9,9,9,OUT);R(x-3,by-8,7,7,'#f1c27d');R(x-3,by-9,7,3,hair);R(face>0?x-3:x+2,by-7,2,3,hair);
    const blink=Math.floor(t/3000)%10===0&&(t%3000)<150;if(!blink)R(face>0?x+2:x-2,by-5,1,2,OUT);
    if(isP){R(x-4,by-10,9,1,hair);R(face>0?x+3:x-4,by-3,1,1,'#e0a070')}
  }

  function car(c,G,t,cam){const x=Math.round(c.x-cam),y=c.lane?G+30:G+21,w=30,f=c.dir,L=env.L;
    R(x-1,y-8,w+2,9,OUT);R(x,y-7,w,6,c.col);R(x+6,y-12,w-12,6,OUT);R(x+7,y-11,w-14,5,c.col);R(x+9,y-10,5,3,'#9fe0ff');R(x+w-14,y-10,5,3,'#9fe0ff');R(x,y-7,w,1,'#ffffff40');
    E(x+7,y,3,3,OUT);E(x+w-7,y,3,3,OUT);E(x+7,y,1.5,1.5,'#777');E(x+w-7,y,1.5,1.5,'#777');
    const hx=f>0?x+w:x;
    lite(()=>{R(f>0?x+w-2:x,y-6,2,2,L>.25?'#fff6c8':'#e8e2c8');R(f>0?x:x+w-2,y-6,2,2,'#ff3a3a');
      if(L>.25){b.save();b.globalCompositeOperation='lighter';b.fillStyle=`rgba(255,246,200,${.10*L})`;b.beginPath();b.moveTo(hx,y-6);b.lineTo(hx+f*46,y-12);b.lineTo(hx+f*46,y+4);b.closePath();b.fill();b.restore();glow(f>0?x:x+w,y-5,6,'255,58,58',.5*L)}})}

  let clkAt=0;const clk=document.getElementById('clk');
  function draw(t){
    envNow(t);
    bc.imageSmoothingEnabled=lc.imageSmoothingEnabled=r.imageSmoothingEnabled=false;
    const G=LH-54,cam=Math.round(Math.max(0,Math.min(LEN-LW,P.x-LW/2))),dt=Math.min(50,t-(lastT||t));lastT=t;
    b=bc;sky(t,G,cam);far(t,G,cam);
    // pass 1: the street itself
    pass(()=>{
      // trees in the gaps between buildings
      for(let i=0;i<B.length-1;i++){const gx=B[i].x+B[i].w,gw=B[i+1].x-gx;if(gw>=26){const tx=Math.round(gx+gw/2-cam);if(tx>-20&&tx<LW+20)tree(tx,G,t,i)}}
      active=null;
      B.forEach(o=>{const x=Math.round(o.x-cam);if(x>LW+60||x+o.w<-60)return;const s=building(o,G,t,cam);const door=o.x+o.w/2;if(Math.abs(P.x-door)<20)active=o;props(o,s,G,t,P,cam)});
      // the WORK / LIFE signpost
      {const sp=Math.round(1010-cam);if(sp>-50&&sp<LW+50){R(sp,G-38,2,40,OUT);const l1=crisp('< WORK','#fff8ea'),l2=crisp('LIFE >','#1b1240');R(sp-l1.width-7,G-36,l1.width+7,10,OUT);R(sp-l1.width-6,G-35,l1.width+5,8,'#3a2358');b.drawImage(l1,sp-l1.width-3,G-34);R(sp+2,G-25,l2.width+8,10,OUT);R(sp+3,G-24,l2.width+6,8,'#ffd23f');b.drawImage(l2,sp+5,G-23)}}
      // pavement
      const dayPave=env.day>.5;R(0,G,LW,10,dayPave?'#6a5a7e':'#3b2357');for(let x=-(cam%14);x<LW;x+=14)R(x,G,1,10,dayPave?'#5a4a6e':'#2f1b48');R(0,G,LW,1,dayPave?'#8a7a9e':'#5a3a7a');R(0,G+10,LW,2,'#2ec4b6');R(0,G+12,LW,1,'#1a8f84');
      // street furniture
      for(let lx=80;lx<LEN;lx+=170){const x=lx-cam;if(x>-30&&x<LW+30)lamp(x,G+9,t)}
      [[214,'b'],[318,'h'],[492,'u'],[690,'b'],[850,'u'],[1048,'h'],[1300,'u'],[1470,'b'],[1660,'u']].forEach(([wx,k],i)=>{const x=wx-cam;if(x<-30||x>LW+30)return;if(k==='b')bench(x,G+8);else if(k==='h')hydrant(x,G+8);else bush(x,G+8,i%2)});
    });
    // reflection source: the strip just above the pavement
    r.clearRect(0,0,LW,60);r.drawImage(buf,0,G-58,LW,58,0,0,LW,58);
    // road, wet, with the street mirrored in it
    const dr=env.day;const rg=bc.createLinearGradient(0,G+13,0,LH);rg.addColorStop(0,mixH('#1b0e30','#3d3a52',dr));rg.addColorStop(1,mixH('#0e0820','#2a2838',dr));bc.fillStyle=rg;bc.fillRect(0,G+13,LW,LH-G-13);
    const ra=.32-dr*.12;bc.save();for(let i=0;i<LH-G-14;i++){const src=57-Math.floor(i*1.15);if(src<0)break;const wave=Math.round(Math.sin(i*.7+t*.003)*(.6+i*.025));bc.globalAlpha=Math.max(0,ra-i*.008);bc.drawImage(rf,0,src,LW,1,wave,G+13+i,LW,1)}bc.restore();
    for(let x=-(cam%28);x<LW;x+=28)R(x,G+27,14,1,'rgba(255,210,63,.35)');
    // pass 2: cars and people (other visitors walk here too, as ghosts)
    let others=0;
    pass(()=>{
      if(t>nextCar){const dir=Math.random()<.5?1:-1;cars.push({x:dir>0?cam-60:cam+LW+30,dir,lane:dir>0?1:0,v:50+Math.random()*50,col:['#e83f6f','#2ec4b6','#ffd23f','#f2eee6','#5fb0e8','#a06cf0'][Math.floor(Math.random()*6)]});nextCar=t+(asleep()?9000:3500)+Math.random()*6000}
      for(let i=cars.length-1;i>=0;i--){const c=cars[i];c.x+=c.dir*c.v*dt/1000;if(c.x<cam-120||c.x>cam+LW+120){cars.splice(i,1);continue}car(c,G,t,cam)}
      const crowd=asleep()?2:NPC.length;
      NPC.forEach((n,i)=>{if(n.pause>0)n.pause-=dt;else{n.x+=n.dir*n.speed*dt/1000;if(Math.random()<.002)n.pause=1500+Math.random()*2000;if(n.x<20||n.x>LEN-20||Math.random()<.0008)n.dir*=-1}if(i>=crowd)return;const x=Math.round(n.x-cam);if(x>-10&&x<LW+10)person(x,G+7,n.shirt,n.hair,n.pause<=0,t,n.dir)});
      const GH=window.__GHOSTS;
      if(GH)for(const g of GH.values()){others++;g.x+=(g.tx-g.x)*Math.min(1,dt/1000*5);const gx=Math.round(g.x-cam);if(gx<-12||gx>LW+12)continue;
        const mv=g.m||Math.abs(g.tx-g.x)>1,bob=Math.round(Math.sin(t*.004+gx)*1);
        b.save();b.globalAlpha=.6;person(gx,G+7,g.c,'#1b1240',mv,t+gx*37,g.f||1);b.restore();
        lite(()=>{R(gx,G-24+bob,2,2,g.c);glow(gx+1,G-23+bob,5,rgb(g.c),.35)})}
      // you
      const px=Math.round(P.x-cam),moving=Math.abs(P.vx)>1;
      if(moving&&Math.floor(t/110)%4===0&&(puffs.length===0||t-puffs[puffs.length-1].t>200))puffs.push({x:P.x-P.face*4,t});
      for(let i=puffs.length-1;i>=0;i--){const k=(t-puffs[i].t)/500;if(k>1){puffs.splice(i,1);continue}E(puffs[i].x-cam-P.face*k*4,G+6-k*3,1+k*2,1+k,`rgba(200,170,230,${.4*(1-k)})`)}
      person(px,G+7,'#ff5a1f','#2b1b14',moving,t,P.face,1,true);
    });
    // lamp light falls on everything
    for(let lx=80;lx<LEN;lx+=170){const x=lx-cam;if(x>-40&&x<LW+40)lampLight(x,G+9)}
    const px=Math.round(P.x-cam);
    // mini map, and who else is here
    {const mw=Math.min(150,LW-120),mx=Math.round(LW/2-mw/2),my=7;R(mx-1,my-1,mw+2,7,OUT);R(mx,my,mw,5,'#1d0f33');B.forEach(o=>R(mx+o.x/LEN*mw,my+1,Math.max(1,o.w/LEN*mw),3,o.c));R(mx+1010/LEN*mw,my,1,5,'#fff8ea');
      const GH=window.__GHOSTS;if(GH)for(const g of GH.values())R(mx+g.x/LEN*mw,my,1,5,g.c);
      const pp=mx+P.x/LEN*mw;R(pp-1,my-2,3,9,OUT);R(pp,my-1,1,7,'#ff5a1f');
      const nd=nearestDoor(P.x),lbl=crisp(nd.sign,'#fff8ea');R(Math.round(LW/2-lbl.width/2)-2,my+7,lbl.width+4,9,'rgba(22,11,42,.55)');b.drawImage(lbl,Math.round(LW/2-lbl.width/2),my+8);
      if(others){const o2=crisp(others===1?'1 OTHER VISITOR ON THE STREET':others+' OTHER VISITORS ON THE STREET','#7cfff0');const ox=Math.round(LW/2-o2.width/2);R(ox-2,my+17,o2.width+4,9,'rgba(22,11,42,.55)');b.drawImage(o2,ox,my+18)}}
    // prompt
    if(active&&!winOpen){const si=crisp('ENTER '+active.sign,'#160b2a'),key=crisp('E','#ffd23f'),tw=si.width+16,bx=Math.round(px-tw/2),by=G-40+Math.round(Math.sin(t*.008));R(bx-1,by-1,tw+2,12,OUT);R(bx,by,tw,10,'#fff8ea');R(bx+1,by+1,9,8,OUT);b.drawImage(key,bx+3,by+2);b.drawImage(si,bx+13,by+2);R(px-1,by+11,3,2,OUT)}
    // soft vignette, lighter by day
    const vg=b.createRadialGradient(LW/2,LH*.55,LH*.35,LW/2,LH*.55,LW*.75);vg.addColorStop(0,'rgba(10,4,24,0)');vg.addColorStop(1,`rgba(10,4,24,${.45-env.day*.25})`);b.fillStyle=vg;b.fillRect(0,0,LW,LH);
    ctx.imageSmoothingEnabled=false;ctx.drawImage(buf,0,0,LW*SC,LH*SC);
    if(clk&&t-clkAt>1000){clkAt=t;clk.textContent=clockText()}
  }
  let lt=0;
  function loop(t){raf=requestAnimationFrame(loop);const dt=Math.min(.05,(t-(lt||t))/1000);lt=t;
    let dir=(keys.ArrowRight||keys.d||keys.D||keys.mR?1:0)-(keys.ArrowLeft||keys.a||keys.A||keys.mL?1:0);
    if(winOpen)dir=0;
    if(dir){P.target=null}else if(P.target!=null){const dd=P.target-P.x;if(Math.abs(dd)<2){P.target=null;const o=B.find(o=>Math.abs(o.x+o.w/2-P.x)<4);if(o)openWin(o)}else dir=Math.sign(dd)}
    const fast=keys.Shift?1.7:1;P.vx=dir*78*fast;if(dir){P.sa=(P.sa||0)+dt;if(P.sa>.3/fast){P.sa=0;snd('step')}}if(dir)P.face=dir;P.x=Math.max(10,Math.min(LEN-10,P.x+P.vx*dt));
    dispatchEvent(new CustomEvent('street:pos',{detail:{x:P.x,f:P.face,m:Math.abs(P.vx)>1}}));
    draw(t)}
  cv.addEventListener('click',e=>{const G=LH-54,cam=Math.max(0,Math.min(LEN-LW,P.x-LW/2)),x=e.clientX/SC+cam,y=e.clientY/SC;const o=B.find(o=>x>=o.x&&x<=o.x+o.w&&y>=G-o.h-30&&y<=G+10);if(o)P.target=o.x+o.w/2});
  return{B,P,start(){resize();run=true;lt=0;env=null;raf=requestAnimationFrame(loop);buildIdx()},stop(){run=false;cancelAnimationFrame(raf)},keys,get active(){return active},go(id){const o=B.find(o=>o.id===id);P.target=o.x+o.w/2},hour:istHour};
})();
