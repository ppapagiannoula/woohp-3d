import {read,write} from './firmware/storage.js';
import {Phone,drawPhone} from './firmware/phone.js';
const c=v=>`rgb(${Math.round((v>>11&31)*255/31)},${Math.round((v>>5&63)*255/63)},${Math.round((v&31)*255/31)})`;
const K=['bg','text','chrome','pink','purple','dim'];
export const THEMES=[['CLASSIC',0,0xFFFF,0xBDF7,0xF81F,0x801F,0x7BEF],['MATRIX',0,0x07E0,0x67F0,0x05E0,0x03A0,0x3BE7],['CYBERPUNK',0x010B,0xE7FF,0x7DFF,0xF81F,0x6B5F,0x4D7A]]
 .map(([n,...v])=>({n,...Object.fromEntries(K.map((k,i)=>[k,c(v[i])]))}));
const MENU=['MOOD','TOOLS','WEATHER','SETTINGS','PHONE'],MS=['mood','tools','weather','settings','phone'];
const TOOLS=['TIMER','STOPWATCH','FLASH','SCAN'],MOODS=['HAPPY','CALM','TIRED','STRESSED','MEH','CHAOS'];
const BACK={missions:'home',phone:'menu',menu:'home',tools:'menu',weather:'menu',mood:'menu',settings:'menu',timer:'tools',stopwatch:'tools',flash:'tools',scan:'tools',log:'mood',sys:'settings',about:'settings'};
const WX={0:'CLEAR',1:'MOSTLY CLEAR',2:'PART CLOUDY',3:'OVERCAST',45:'FOG',51:'DRIZZLE',61:'RAIN',65:'HEAVY RAIN',80:'SHOWERS',95:'STORM'};
const LAYOUT={menu:[65,25],tools:[76,28],settings:[76,28],mood:[90,21]};
const KEYS=['1','2','3','4','5','6','7','8','9','C','0','<'],COLS=[72,120,168],ROWS=[118,148,178,208];
const PIN='2580';
export class Screen{
 constructor(){this.cv=document.createElement('canvas');this.cv.width=this.cv.height=240;this.g=this.cv.getContext('2d');
  this.discoveries=read('woohp-discoveries',[]);this.battery=78;this.charging=false;this.batteryAt=performance.now();this.attempts=0;this.lockUntil=0;this.petH=read('whoop-pet',80);this.petTaps=[];this.theme=Math.max(0,Math.min(2,Math.trunc(read('woohp-theme',0))));this.timeout=read('woohp-timeout',2);this.phone=new Phone();this.petXP=read('woohp-xp',0);this.petDecay=performance.now();this.on=false;this.moods=read('whoop-moods',[]);this.wx=null;this.lock();}
 discover(name){if(!this.discoveries.includes(name)){this.discoveries.push(name);write('woohp-discoveries',this.discoveries);}}
 lock(){Object.assign(this,{s:'pin',sel:0,pin:'',deny:0,dur:300,left:300,run:0,end:0,swRun:0,swStart:0,swEl:0,shk:0,sleep:false,toast:null,blips:[],idle:performance.now(),anim:null,meter:0,sleepAt:0});}
 play(k,ms){this.anim={k,t:performance.now(),ms};}
 goSleep(){this.lock();this.sleep=true;this.sleepAt=performance.now();}
 power(v){this.on=v;if(v){this.lock();this.play('boot',1600);}}
 wxFetch(){fetch('https://api.open-meteo.com/v1/forecast?latitude=37.98&longitude=23.73&current=temperature_2m,apparent_temperature,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min&timezone=auto')
  .then(r=>r.json()).then(d=>this.wx={t:d.current.temperature_2m,f:d.current.apparent_temperature,c:d.current.weather_code,hi:d.daily.temperature_2m_max[0],lo:d.daily.temperature_2m_min[0]}).catch(()=>this.wx=false);}
 items(){return {menu:MENU,tools:TOOLS,mood:[...MOODS,'VIEW LOG'],settings:[`THEME: ${THEMES[this.theme].n}`,`LOCK: ${this.timeout} MIN`,'SYSTEM','ABOUT','LOCK NOW']}[this.s];}
 wake(){if(this.sleep){this.lock();this.play('wake',700);}}
 touch(){this.idle=performance.now();}
 shake(){if(this.on&&!this.sleep&&this.s!=='pin'){this.shk=performance.now()+1800;this.meter=60+Math.floor(Math.random()*40);}}
 missionState(){const d=new Date(),day=d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();let state=this.cachedMission||read('woohp-missions',{});if(state?.day!==day){let seed=day,pool=[0,1,2,3,5,6,7,8,9];for(let i=pool.length-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const j=(seed>>>8)%(i+1);[pool[i],pool[j]]=[pool[j],pool[i]];}state={day,order:[...pool.slice(0,4),4],done:0};write('woohp-missions',state);}this.cachedMission=state;return state;}
 tap(x,y){this.touch();if(!this.on)return;if(this.sleep)return;
  if(this.s==='pin'){ROWS.forEach((ry,r)=>COLS.forEach((cx,k)=>{const i=r*3+k;if(KEYS[i]&&Math.hypot(x-cx,y-ry)<19)this.key(KEYS[i]);}));return;}
  if(this.anim){if(this.anim.k==='save'&&this.mi===3)this.anim=null;return;}
  if(this.s==='notification'){this.s=this.alertBack||'home';return;}if(this.s==='phone'){if(y>180&&x<120)this.phone.clear();return;}if(this.s==='home'){if(y<=54&&x>=70&&x<=175){this.s='missions';return;}if(y>=130&&y<=170){this.petH=Math.min(100,this.petH+10);write('whoop-pet',this.petH);this.petHappy=performance.now()+1600;this.petTaps=this.petTaps.filter(t=>performance.now()-t<3000);this.petTaps.push(performance.now());if(this.petTaps.length>=5){this.petTaps=[];this.discover('BLIP hearts');this.play('hearts',1800);}return;}return;}
  if(this.s==='log'){if(this.logPage===0&&y>=68&&y<=170&&x>=43&&x<197){this.logDay=6-Math.floor((x-43)/22);}else this.logPage=(this.logPage+1)%3;return;}
  const L=LAYOUT[this.s];if(L){const i=Math.floor((y-L[0]+L[1]/2)/L[1]);if(i>=0&&i<this.items().length){this.sel=i;this.go(i);}return;}
  if(this.s==='missions'){const m=this.missionState();if(y>145&&y<190&&m.done<5){m.done++;write('woohp-missions',m);this.petXP++;write('woohp-xp',this.petXP);this.petH=Math.min(100,this.petH+5);write('whoop-pet',this.petH);this.petHappy=performance.now()+4000;}return;}
  if(this.s==='timer'){if(this.alert>performance.now()){this.alert=0;return;}if(!this.run&&Math.abs(y-110)<=24){const presets=[60,180,300,600,900,1500];this.dur=presets[(presets.indexOf(this.dur)+1)%6];this.left=this.dur;}else if(Math.abs(y-150)<=10&&x>80&&x<160){this.run=!this.run;if(this.run)this.end=performance.now()+this.dur*1000;}}
  if(this.s==='stopwatch'){if(!this.swRun&&Math.abs(y-110)<=24){this.swEl=0;return;}if(Math.abs(y-150)>10||x<=80||x>=160)return;if(this.swRun){this.swEl+=performance.now()-this.swStart;this.swRun=0}else{this.swRun=1;this.swStart=performance.now()}}
  if(this.s==='weather')this.wxFetch();}
 enter(){const L=LAYOUT[this.s];if(L)this.tap(120,L[0]+this.sel*L[1]);else this.tap(120,150);}
 key(k){this.touch();const now=performance.now();if(this.sleep||this.s!=='pin'||this.anim||now<this.lockUntil)return;
 if(k==='C')this.pin='';else if(k==='<')this.pin=this.pin.slice(0,-1);else if(/^\d$/.test(k))this.pin+=k;
 if(this.pin.length===4){if(this.pin===PIN){this.attempts=0;this.play('granted',1000);}else{this.attempts++;this.egg=({'1337':['ELITE AGENT','NICE TRY, H4X0R'],'0007':['LICENSE TO SPY','WRONG SPY, THOUGH'],'0000':['REALLY?','FIRST THING TRIED'],'1234':['TOO EASY','AGENTS DO BETTER']})[this.pin];if(this.egg)this.discover(this.egg[0]);this.play('denied',495+(this.egg?1400:0));}}}
 go(i){const s=this.s;
  if(s==='menu'||s==='tools'){this.s=(s==='menu'?MS:['timer','stopwatch','flash','scan'])[i];this.sel=0;if(this.s==='weather'&&!this.wx)this.wxFetch();}
  else if(s==='mood'){if(i<6){this.moods.unshift({m:MOODS[i],t:Date.now()});this.moods=this.moods.slice(0,50);write('whoop-moods',this.moods);this.mi=i;this.resp=['AGENT ENERGY: 100%','STEALTH MODE: READY','MISSION: GET SOME REST','BREATHE, AGENT.','SYSTEM STATUS: SURVIVING','CHAOS LEVEL'][i];this.play('save',210+(i===3?19000:i===5?2400:1500));}else this.openLog();}
  else if(s==='settings'){if(i===0){this.theme=(this.theme+1)%3;write('woohp-theme',this.theme);}if(i===1){this.timeout=[1,2,5,10][([1,2,5,10].indexOf(this.timeout)+1)%4];write('woohp-timeout',this.timeout);}if(i===2){this.s='sys';this.play('rain',2600);}if(i===3){this.s='about';this.play('ascan',1600);}if(i===4)this.lock();}}
 openLog(){this.s='log';this.logPage=0;this.logDay=0;}
 swipe(d){this.touch();if(!this.on)return;if(this.sleep)return;if(this.s==='pin')return;
  if(this.s==='notification'){this.s=this.alertBack||'home';return;}if(this.s==='phone'&&['up','down'].includes(d)){this.phone.move(d==='up'?1:-1);return;}if(this.s==='log'&&(d==='up'||d==='down')){this.logPage=(this.logPage+(d==='up'?1:2))%3;return;}
  if(d==='left'&&this.s==='mood'){this.openLog();return;}
  if(d==='right'){if(BACK[this.s]){const p=BACK[this.s];this.s=p;this.sel=0;if(p==='home')this.sel=0;}return;}
  if(d==='left'&&this.s==='home')return this.s='missions';
  if(d==='up'&&this.s==='home'){this.sel=0;return this.s='menu';}
  const n=this.items()?.length;if(n&&(d==='up'||d==='down'))this.sel=(this.sel+(d==='down'?1:-1)+n)%n;
 }
 notify(call=false){this.phone.receive(call);if(this.on&&!this.sleep&&this.s!=='pin'){this.alertBack=this.s==='notification'?this.alertBack:this.s;this.s='notification';this.touch();}}
 draw(now){if(now-this.petDecay>=600000){this.petDecay=now;this.petH=Math.max(0,this.petH-1);write('whoop-pet',this.petH);}this.battery=Math.max(0,Math.min(100,this.battery+(now-this.batteryAt)*(this.charging?0.00015:-0.000002)));this.batteryAt=now;const g=this.g,t=THEMES[this.theme];g.save();g.clearRect(0,0,240,240);
  if(!this.on||this.sleep){g.fillStyle='#000';g.fillRect(0,0,240,240);const e=now-this.sleepAt;if(this.on&&e<1800){g.globalAlpha=1-e/1800;g.fillStyle=t.pink;g.textAlign='center';[0,1,2].forEach(i=>{g.font=`bold ${18+i*8}px monospace`;g.fillText('Z',100+i*24+Math.sin(e/200+i)*4,150-i*26-e/30);});g.font='bold 12px monospace';g.fillStyle=t.chrome;g.fillText('SLEEPING',120,200);}g.restore();return;}
  if(this.timeout&&this.s!=='pin'&&now-this.idle>this.timeout*60000){this.goSleep();}
  g.beginPath();g.arc(120,120,120,0,7);g.clip();g.fillStyle=t.bg;g.fillRect(0,0,240,240);
  const X=(s,x,y,z,col,al='center')=>{g.font=`bold ${z}px ui-monospace,Menlo,monospace`;g.textAlign=al;g.textBaseline='middle';g.fillStyle=col;g.fillText(s,x,y);};
  const title=s=>X(s,120,42,14,t.pink),hint=()=>{X('SWIPE RIGHT: BACK',105,205,9,t.dim);};
  const list=(a,st,sp,z)=>a.forEach((s,i)=>X(i===this.sel?`> ${s} <`:s,120,st+i*sp,z,i===this.sel?t.pink:t.text));
  const d=new Date(),p2=n=>String(n).padStart(2,'0'),s=this.s;
  const ath=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Athens',hour:'2-digit',minute:'2-digit',second:'2-digit',weekday:'short',day:'2-digit',month:'short',year:'numeric',hour12:false}).formatToParts(d).reduce((o,x)=>(o[x.type]=x.value,o),{});
  const circle=(x,y,r,col,fill=false)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);if(fill){g.fillStyle=col;g.fill();}else{g.strokeStyle=col;g.stroke();}};
  const ring=n=>{for(let i=0;i<60;i++){const a=(i*6-90)*Math.PI/180,r=i<n?105:109;g.strokeStyle=i<n?t.pink:t.dim;g.beginPath();g.moveTo(120+Math.cos(a)*r,120+Math.sin(a)*r);g.lineTo(120+Math.cos(a)*114,120+Math.sin(a)*114);g.stroke();}};
  if(s==='pin'){title('AGENT ACCESS');const A=this.anim,e=A?now-A.t:0,den=A?.k==='denied',egg=den&&this.egg&&e<1400;
   if(now<this.lockUntil){X('LOCKED',120,95,24,'red');X(Math.ceil((this.lockUntil-now)/1000),120,138,36,t.pink);X('TOO MANY ATTEMPTS',120,178,12,t.dim);}
   else if(egg){X(this.egg[0],120,105,22,t.pink);X(this.egg[1],120,140,12,t.chrome);}
   else if(A?.k==='granted'){X('CLEARANCE',120,100,24,t.pink);X('GRANTED',120,130,24,t.pink);X('WELCOME BACK',120,180,12,t.chrome);}
   else{const shift=den?([-8,8,-6,6,-3,3,0][Math.min(6,Math.floor((e-(this.egg?1400:0))/35))]||0):0;g.save();g.translate(shift,0);X(den?'ACCESS DENIED':'ENTER CODE',120,74,12,den?'red':t.chrome);for(let i=0;i<4;i++)circle(87+i*22,92,4,den?'red':t.pink,i<this.pin.length);ROWS.forEach((ry,r)=>COLS.forEach((cx,k)=>{circle(cx,ry,13,t.purple);X(KEYS[r*3+k],cx,ry,14,t.text);}));g.restore();}}
  else if(s==='home'){X('WOOHP SYSTEM',120,26,10,t.chrome);if(this.missionState().done<5)circle(166,26,2,t.pink,true);X(`${ath.hour}:${ath.minute}`,120,105,40,t.text);X(d.toLocaleDateString('en-GB',{timeZone:'Europe/Athens'}),120,128,10,t.dim);const px=120+Math.sin(now/2200)*22,py=140+(now<this.petHappy?Math.sin(now/90)*4:0);g.fillStyle=t.pink;g.beginPath();g.roundRect(px-13,py,26,20,9);g.fill();g.strokeStyle=t.chrome;g.beginPath();g.moveTo(px,py);g.lineTo(px+2,py-7);g.stroke();circle(px+2,py-7,2,t.text,true);circle(px-6,py+8,2,t.bg,true);circle(px+6,py+8,2,t.bg,true);X(now<this.petHappy?'♥':'ᴗ',px,py+14,9,t.bg);g.fillStyle=t.chrome;g.fillRect(px-9,py+20,7,4);g.fillRect(px+2,py+20,7,4);
   g.strokeStyle=t.chrome;g.strokeRect(70,170,80,12);g.fillStyle=t.chrome;g.fillRect(150,173,3,6);g.fillStyle=this.battery<=15&&!this.charging?'red':t.pink;g.fillRect(72,172,76*this.battery/100,8);X(`${Math.round(this.battery)}%`,180,176,10,t.chrome);if(this.charging)X('CHG',180,192,10,t.chrome);}
  else if(LAYOUT[s]){title(s.toUpperCase());list(this.items(),...LAYOUT[s],s==='mood'?13:16);}
  else if(s==='timer'){title('TIMER');const l=this.run?Math.max(0,Math.ceil((this.end-now)/1000)):this.left;
   if(this.run&&l===0){this.run=0;this.left=this.dur;this.alert=now+3000;}ring(Math.ceil(l/this.dur*60));X(`${Math.floor(l/60)}:${p2(l%60)}`,120,110,36,t.pink);
   g.strokeStyle=t.pink;g.strokeRect(80,140,80,20);X(this.run?'STOP':'START',120,150,12,t.pink);if(!this.run)X('TAP TIME TO CHANGE',120,138,10,t.dim);
   if(now<this.alert){g.fillStyle=t.bg;g.fillRect(0,0,240,240);X('!! WOOHP ALERT !!',120,80,20,'red');X("TIME'S UP",120,125,24,t.pink);X('TAP TO DISMISS',120,160,12,t.chrome);}}
  else if(s==='stopwatch'){title('STOPWATCH');const e=(this.swEl+(this.swRun?now-this.swStart:0))/1000;
   ring(0);const a=e/60*Math.PI*2-Math.PI/2;circle(120+Math.cos(a)*109,120+Math.sin(a)*109,4,t.pink,true);X(`${Math.floor(e/60)}:${p2(Math.floor(e%60))}.${p2(Math.floor(e*100%100))}`,120,110,24,t.pink);
   g.strokeStyle=t.pink;g.strokeRect(80,140,80,20);X(this.swRun?'STOP':'START',120,150,12,t.pink);if(!this.swRun&&this.swEl)X('TAP TIME TO RESET',120,134,10,t.dim);}
  else if(s==='flash'){g.fillStyle='#fff';g.fillRect(0,0,240,240);X('SWIPE RIGHT: BACK',105,205,9,'#888');}
  else if(s==='scan'){title('SCAN');const a=now/700%(Math.PI*2);g.strokeStyle=t.purple;[1,.66,.33].forEach(r=>{g.beginPath();g.arc(120,138,68*r,0,7);g.stroke();});
   for(let i=0;i<30;i++){g.strokeStyle=t.pink;g.globalAlpha=(1-i/30)*.5;g.beginPath();g.moveTo(120,138);g.arc(120,138,68,a-i*.04-.04,a-i*.04);g.stroke();}g.globalAlpha=1;
   if(Math.random()<.02){const r=Math.random()*60,q=Math.random()*6.28;this.blips.push({x:120+Math.cos(q)*r,y:138+Math.sin(q)*r,t:now});this.blips=this.blips.slice(-5);}
   this.blips.forEach(b=>{g.globalAlpha=Math.max(0,1-(now-b.t)/2500);g.fillStyle=t.text;g.fillRect(b.x-2,b.y-2,5,5);});g.globalAlpha=1;hint();}
  else if(s==='weather'){title('ATHENS');const w=this.wx;if(w===null)X('CHECKING...',120,120,14,t.chrome);else if(w===false)X('FETCH FAILED',120,120,14,t.pink);
   else{X(`${Math.round(w.t)}°`,120,100,48,t.text);X(WX[w.c]||`CODE ${w.c}`,120,142,12,t.chrome);X(`FEELS ${Math.round(w.f)}°`,120,164,11,t.text);X(`L ${Math.round(w.lo)}°  H ${Math.round(w.hi)}°`,120,182,11,t.chrome);}hint();}
  else if(s==='missions'){title('DAILY MISSIONS');const m=this.missionState(),names=['HYDRATION PROTOCOL','OPERATION: MOVEMENT','RECHARGE, AGENT','INTELLIGENCE REPORT','NIGHT PROTOCOL','AGENT BRIEFING','COVERT RESET','SIGNAL CHECK','GADGET INSPECTION','FIELD CONTACT'],tasks=['Drink a glass of water.','Walk or stretch 5 minutes.','Take a short screen break.','Write one line about today.',"Set tomorrow’s first priority.",'Name one win from today.','Take three slow breaths.','Spot one thing you missed.','Tidy one thing on your desk.','Message someone you like.'];X(`${m.done}/5 COMPLETE`,120,70,12,t.chrome);if(m.done<5){const i=m.order[m.done];X(names[i],120,105,12,t.pink);X(tasks[i],120,128,10,t.text);g.strokeStyle=t.pink;g.strokeRect(65,150,110,30);X('COMPLETE',120,165,12,t.pink);}else X('MISSION COMPLETE',120,120,16,t.pink);hint();}
  else if(s==='phone'||s==='notification'){drawPhone(this.phone,s==='notification'?this.phone.items[0]:null,X,t,title,hint);}
  else if(s==='log'){
   const dayNum=d=>{const a=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Athens',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d).reduce((o,p)=>(o[p.type]=p.value,o),{});return [Date.UTC(+a.year,+a.month-1,+a.day)/86400000,+a.hour*60 + +a.minute];};
   const today=dayNum(d)[0], vals=[5,4,2,1,3,0], color=v=>v>=4?t.pink:v===3?t.chrome:v===2?t.purple:'red', entries=this.moods.map(m=>{const [day,mins]=dayNum(new Date(m.t));return {m:m.m,i:MOODS.indexOf(m.m),ago:today-day,mins};}).filter(m=>m.i>=0), page=this.logPage||0, selected=this.logDay||0;
   const line=(x,y,a,b,col)=>{g.strokeStyle=col;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke();};
   const weekday=ago=>['SUN','MON','TUE','WED','THU','FRI','SAT'][((today-ago+4)%7+7)%7];
   if(!entries.length){title('MOOD LOG');X('NO ENTRIES YET',120,120,12,t.dim);}
   else if(page===0){title('MOOD LOG');const yy=v=>138-Math.trunc(v*11), days=Array.from({length:7},(_,i)=>entries.filter(m=>m.ago===6-i));[5,3,0].forEach((v,i)=>{X(['HAPPY','MEH','CHAOS'][i],42,yy(v),8,t.dim,'right');for(let x=48;x<=192;x+=6){g.fillStyle=t.dim;g.fillRect(x,yy(v),1,1);}});let prev=null;days.forEach((a,i)=>{const x=54+i*22;if(!a.length){prev=null;return;}const v=a.reduce((n,m)=>n+vals[m.i],0)/a.length,y=yy(v);if(prev)line(...prev,x,y,t.chrome);prev=[x,y];});days.forEach((a,i)=>{const x=54+i*22,ago=6-i;if(a.length){const v=a.reduce((n,m)=>n+vals[m.i],0)/a.length;circle(x,yy(v),4,color(Math.round(v)),true);if(a.length>1)circle(x,yy(v),7,t.dim);}else circle(x,yy(2.5),1,t.dim,true);if(ago===selected){g.strokeStyle=t.pink;g.beginPath();g.roundRect(x-10,70,20,98,6);g.stroke();}X(weekday(ago)[0],x,158,10,ago===selected?t.pink:t.dim);});const a=days[6-selected];X(`${selected===0?'TODAY':weekday(selected)}  ${a.length} LOG${a.length===1?'':'S'}`,120,177,10,t.chrome);X(a.length?`${a[0].m} ${p2(Math.floor(a[0].mins/60))}:${p2(a[0].mins%60)}`:'NOTHING LOGGED',120,192,10,a.length?color(vals[a[0].i]):t.dim);}
   else if(page===1){title('MOOD MIX');const counts=MOODS.map((m,i)=>({m,i,n:entries.filter(e=>e.i===i).length})).sort((a,b)=>b.n-a.n),max=Math.max(1,counts[0].n);counts.forEach((a,i)=>{const y=78+i*14,w=Math.floor(a.n*84/max);X(a.m,38,y,10,a.n?t.chrome:t.dim,'left');if(a.n){g.fillStyle=color(vals[a.i]);g.beginPath();g.roundRect(92,y-4,Math.max(w,3),8,3);g.fill();}else line(92,y,96,y,t.dim);X(String(a.n),97+Math.max(w,3),y,10,t.dim,'left');});const seen=new Set(entries.map(e=>e.ago));let k=seen.has(0)?0:1,streak=0;while(seen.has(k)&&k<64){streak++;k++;}X('MOSTLY '+counts[0].m,120,176,10,t.pink);X(streak>=2?`STREAK ${streak} DAYS`:`${entries.length} LOGS`,120,192,10,t.chrome);}
   else{const cx=120,cy=118;[['00',120,26],['06',212,118],['12',120,210],['18',28,118]].forEach(([a,x,y])=>X(a,x,y,10,t.dim));for(let i=0;i<7;i++)circle(cx,cy,78-i*7,t.dim);line(38,118,46,118,t.chrome);line(194,118,202,118,t.chrome);line(120,36,120,44,t.chrome);line(120,192,120,200,t.chrome);const parts=Array.from({length:4},()=>[]);entries.filter(e=>e.ago>=0&&e.ago<7).forEach(e=>{const a=e.mins/1440*2*Math.PI-Math.PI/2,r=78-e.ago*7;circle(cx+Math.trunc(Math.cos(a)*r),cy+Math.trunc(Math.sin(a)*r),e.ago===0?3:2,color(vals[e.i]),true);parts[Math.floor(e.mins/360)].push(vals[e.i]);});const best=parts.map((a,i)=>({i,v:a.length?a.reduce((s,v)=>s+v,0)/a.length:-1})).sort((a,b)=>b.v-a.v)[0];if(best.v>=0){X('BEST',cx,cy-8,10,t.dim);X(['NIGHT','MORN','AFTN','EVE'][best.i],cx,cy+6,10,t.pink);}else X('7 DAYS',cx,cy,10,t.dim);}
   if(entries.length)for(let i=0;i<3;i++)circle(120+(i-1)*12,224,i===page?3:2,i===page?t.pink:t.dim,i===page);
  }
  else if(s==='sys'){title('SYSTEM');['ESP32-S3','GC9A01 240x240','CST816S TOUCH','QMI8658 IMU',`UP ${Math.floor(now/1000)}s`].forEach((l,i)=>X(l,120,82+i*22,12,t.chrome));hint();}
  else if(s==='about'){title('ABOUT');X('W.O.O.H.P',120,100,22,t.text);X('ESP32-S3 TOUCH LCD 1.28',120,130,9,t.chrome);X('PLATFORMIO / TFT_eSPI',120,148,9,t.chrome);hint();}
  const A=this.anim;if(A){const k=(now-A.t)/A.ms,e=now-A.t;if(k>=1){this.anim=null;if(A.k==='granted'){this.s='home';this.pin='';}if(A.k==='denied'){this.pin='';if(this.attempts>=3)this.lockUntil=now+1000*(this.attempts===3?30:this.attempts===4?60:300);}}else{
   if(A.k==='boot'){g.fillStyle=t.bg;g.fillRect(0,0,240,240);g.strokeStyle=t.pink;g.lineWidth=3;g.beginPath();g.arc(120,120,20+k*100,0,7);g.stroke();g.lineWidth=1;X('W.O.O.H.P'.slice(0,Math.ceil(k*9)),120,120,18,t.text);}
   if(A.k==='wake'){g.fillStyle='#000';g.beginPath();g.rect(0,0,240,240);g.arc(120,120,k*130,0,7,true);g.fill('evenodd');}
   if(A.k==='save'){g.fillStyle=t.bg;g.fillRect(0,0,240,240);const q=e-210;if(q<0){X('LOGGING...',120,70,12,t.chrome);X('♥',120,120,[4,10,16,22,16,10][Math.floor(e/35)]*2,t.pink);}else if(this.mi===3){const phase=q<4000?0:q<11000?1:2,elapsed=q-[0,4000,11000][phase],duration=[4000,7000,8000][phase],r=phase===0?20+38*elapsed/duration:phase===1?58:58-38*elapsed/duration;title('BREATHE, AGENT');circle(120,127,r,t.pink);circle(120,127,r-5,t.chrome);X(['INHALE','HOLD','EXHALE'][phase],120,122,12,t.text);X(Math.ceil((duration-elapsed)/1000),120,139,12,t.text);X('TAP TO SKIP',120,205,12,t.dim);}else{if(this.mi===5&&q<1200){X('!! AGENT ALERT !!',120,90,20,'red');X('CHAOS LEVEL',120,120,12,'red');g.strokeStyle=t.chrome;g.strokeRect(40,135,160,14);g.fillStyle='red';g.fillRect(40,135,160*q/1200,14);}else if(this.mi===5)X("...BUT WE'RE OK",120,110,22,t.pink);else{X(MOODS[this.mi],120,95,24,t.pink);X(this.resp,120,125,12,t.chrome);}X('LOGGED',120,205,12,t.dim);}}
   if(A.k==='hearts'){for(let i=0;i<15;i++)X('♥',20+(i*47)%200,240-(e/5+i*29)%240,12+i%4*3,t.pink);}
   if(A.k==='rain'){g.fillStyle='#000';g.fillRect(0,0,240,240);g.globalAlpha=Math.min(1,(1-k)*4);for(let c=0;c<16;c++)for(let r=0;r<6;r++)X('01ABCDEFｱｲｳ'[Math.floor(Math.random()*11)],c*15+8,((e/5+c*37)%260)-r*14,12,r?'#0a0':'#8f8');g.globalAlpha=1;}
   if(A.k==='ascan'){g.strokeStyle=t.pink;g.lineWidth=2;g.beginPath();g.moveTo(30,40+k*160);g.lineTo(210,40+k*160);g.stroke();g.lineWidth=1;}}}
  if(this.toast&&now<this.toast.u){g.fillStyle=t.bg;g.fillRect(20,96,200,48);g.strokeStyle=t.pink;g.strokeRect(20,96,200,48);X(this.toast.t,120,120,16,t.pink);}
  if(now<this.shk){g.fillStyle=t.pink;g.globalAlpha=.9;g.fillRect(0,0,240,240);g.globalAlpha=1;X('WHOA!',120,110,44,t.bg);g.strokeStyle=t.bg;g.strokeRect(50,150,140,12);g.fillStyle=t.bg;g.fillRect(50,150,140*this.meter/100,12);X(this.meter+'%',120,176,12,t.bg);}
  g.restore();}
}
