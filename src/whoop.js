import {disposeScene} from './scene/cleanup.js';
import {updateClassified} from './interface/classified.js';
import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {Screen} from './screen.js';
import {blueprintCSS,hardwareHTML} from './blueprint.js';
import P1 from './assets/p1.jpg?inline';import P2 from './assets/p2.jpg?inline';import P3 from './assets/p3.jpg?inline';import P4 from './assets/p4.jpg?inline';
const PHOTOS=[P1,P2,P3,P4];

const S=[
['WOOHP GADGET LAB','Your mission starts here.','Scroll to build the WOOHP compact, one piece at a time. Tap any part for its spec sheet.','ESP32-S3 · 240×240 round touch display','ON THE BENCH'],
['Prepare the shell','The foundation.','The glossy plum lower shell holds everything. Every wall has a purpose, so make room for what comes next.','PRINTED · PLUM','01 / THE FOUNDATION'],
['Tabs toward the bottom','Energy, included.','Lay the LiPo battery on the left of the shell, leads pointing down toward the board.','LIPO · 3.7 V','02 / ENERGY'],
['Seat it flat','The brain and the face.','One round board carries the ESP32-S3, touch, motion sensor, charger and the 1.28 in screen.','ESP32-S3 · GC9A01 · CST816S · QMI8658','03 / THE BRAIN'],
['Red to B+, black to B−','Small connections.','Two wires, one connector. Watch each lead find its pad, then pick one to trace it. Check polarity before connecting.','BATTERY → BOARD JST','04 / WIRING'],
['Close it gently','The orchid lid.','The light half closes over the top with an oval window for the screen. Keep wires clear of the seam.','PRINTED · ORCHID','05 / CLOSE IT UP'],
['The round window','The face of it.','A soft bezel frames the live screen: the same 240×240 UI the firmware draws.','GC9A01 · 240×240 · SPI','06 / THE FACE'],
['Final touches','Little signatures.','The green lens pod, the pink heart, the side knob and the dark seam ring.','LENS · HEART · KNOB · SEAM','07 / PERSONALITY'],
['Before the final click','The first hello.','Power it up while you are still watching. A few checks now make a better gadget later.','Demo PIN: 2580','08 / FIRST HELLO'],
['Your WOOHP, assembled','Full of life.','Explore the compact in 3D. The screen is a working copy of the firmware UI.','1 WOOHP','09 / ALL TOGETHER']];
const W=[['Battery +','Red lead: battery + to the board B+ pad.'],['Battery −','Black lead: battery − to the board B− pad.']];
const BOM=['ESP32-S3 round touch board','LiPo battery','Printed shell ×2','Seam ring, lens, heart, knob'];
const CHECK=['PIN unlock','Swipe through the menu','Shake for WHOA','Sleep and double tap to wake'];
const POSE=[[4,3,8,0,0,0],[2.5,3,6.5,0,0,-.2],[1.5,2.8,5.2,-.3,-.1,-.3],[0,2.2,5.2,0,0,0],[1.2,-2.2,4.8,0,-.6,0],[3,3,6,0,0,0],[0,1.5,6,0,0,.3],[4,1.5,5.5,.6,.3,.3],[0,0,6.2,0,0,0],[2.5,1.5,6.5,0,0,0]];
const ease=x=>x<=0?0:x>=1?1:1-Math.pow(1-x,3),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const CSS=`.w3{position:relative;width:100%;height:100%;min-height:320px;overflow:hidden;font-family:"Trebuchet MS","Avenir Next",system-ui,sans-serif;color:#4a1d6b;
background:radial-gradient(circle at 12% 18%,#ff8fd0 0,#0000 34%),radial-gradient(circle at 88% 22%,#7fe6ff 0,#0000 36%),radial-gradient(circle at 50% 105%,#b892ff 0,#0000 48%),linear-gradient(160deg,#ffd9f2,#dccbff 55%,#c9f3ff)}
.w3:before{content:'';position:absolute;left:-20%;right:-20%;bottom:0;height:46%;z-index:0;pointer-events:none;background:repeating-linear-gradient(90deg,#ff4fc366 0 2px,#0000 2px 64px),repeating-linear-gradient(0deg,#ff4fc366 0 2px,#0000 2px 48px);transform:perspective(380px) rotateX(62deg);transform-origin:bottom;-webkit-mask-image:linear-gradient(#0000,#000);mask-image:linear-gradient(#0000,#000)}
.w3:after{content:'';position:absolute;inset:0;z-index:0;pointer-events:none;background-image:radial-gradient(circle,#fff 0 2px,#0000 3px),radial-gradient(circle,#fff 0 1.5px,#0000 2.5px),radial-gradient(circle,#ff4fc3 0 2px,#0000 3px);background-size:170px 170px,110px 110px,230px 230px;background-position:0 0,40px 70px,90px 30px;animation:tw 2.4s ease-in-out infinite alternate}
@keyframes tw{from{opacity:.35}to{opacity:1}}
.w3 canvas{position:absolute;inset:0;display:block;z-index:1}.w3 .sc{position:absolute;inset:0;overflow-y:auto;scroll-snap-type:y proximity;z-index:2}
.w3 section{position:relative;height:100%;scroll-snap-align:start}.w3 .card{position:absolute;left:5vw;bottom:10%;max-width:430px;padding:18px 22px;border:2px solid #ff4fc3;border-radius:24px;background:#ffffffd0;box-shadow:7px 7px 0 #6fd6ff}
.w3 h2{margin:0 0 4px;font-size:clamp(30px,4.6vw,58px);line-height:1;font-weight:800;color:#ff2f9e;text-shadow:2px 2px 0 #fff,4px 4px 0 #6fd6ff}.w3 b{display:block;color:#8a3fd1;margin-bottom:10px}
.w3 p{margin:0 0 12px;line-height:1.55}.w3 small{display:block;margin-bottom:8px;color:#8a5bb0}.w3 code{font-size:12px;color:#0a7fa8}
.w3 button{font:inherit;font-size:14px;font-weight:700;color:#6a1b9a;background:linear-gradient(#fff,#ffc4ea 55%,#ff9fdc);border:2px solid #fff;border-radius:99px;padding:8px 16px;margin:6px 8px 0 0;cursor:pointer;box-shadow:0 3px 0 #c43a94}.w3 button:hover,.w3 button:focus-visible{filter:brightness(1.08);outline:2px solid #6fd6ff}
.w3 .go{background:linear-gradient(#fff6,#ff2f9e);color:#fff}.w3 ul{margin:0 0 10px;padding-left:18px;font-size:14px;line-height:1.6}.w3 .rail{position:absolute;right:14px;top:50%;transform:translateY(-50%);z-index:3;display:flex;flex-direction:column;gap:9px}.w3 .rail i{width:10px;height:10px;border-radius:50%;border:2px solid #ff2f9e;background:#fff8;cursor:pointer;transition:transform .2s}.w3 .rail i.on{background:#ff2f9e;transform:scale(1.5)}.w3 .pg{position:absolute;left:0;bottom:0;height:6px;background:linear-gradient(90deg,#ff2f9e,#6fd6ff);z-index:3}
.w3 .ex{position:absolute;left:20px;bottom:20px;display:none;flex-wrap:wrap;max-width:90%;align-items:center;z-index:3}.w3 .ex small{color:#6a1b9a}
.w3 .tag{position:absolute;right:20px;top:20px;max-width:260px;padding:10px 14px;background:#fffd;border:2px solid #6fd6ff;border-radius:16px;font-size:13px;display:none;z-index:3}

.w3 .ld{position:absolute;inset:0;z-index:20;background:radial-gradient(circle at 50% 40%,#fff3fb,#ffc9ec 55%,#c9a8ff);overflow:hidden}.ld .vf{position:absolute;inset:6%;pointer-events:none}
.ld .vf i{position:absolute;width:48px;height:48px;border:4px solid #ff2f9e}.ld .vf i:nth-child(1){left:0;top:0;border-right:0;border-bottom:0}.ld .vf i:nth-child(2){right:0;top:0;border-left:0;border-bottom:0}.ld .vf i:nth-child(3){left:0;bottom:0;border-right:0;border-top:0}.ld .vf i:nth-child(4){right:0;bottom:0;border-left:0;border-top:0}
.ld .rec{position:absolute;left:62px;top:8px;font:700 14px ui-monospace,monospace;color:#e0115f;animation:bl 1s steps(2) infinite}.ld .cnt{position:absolute;right:62px;top:8px;font:700 14px ui-monospace,monospace;color:#6a1b9a}
.ld .fb{position:absolute;left:50%;top:50%;width:180px;height:180px;margin:-90px;border:3px solid #6fd6ff;border-radius:10px;transition:all .15s}.ld .fb.ok{border-color:#2fc23f;transform:scale(.8)}
.ld .pile{position:absolute;inset:0}.ld .sh,.ld .fl{position:absolute;inset:0;opacity:0;pointer-events:none}.ld .sh{background:#000}.ld .fl{background:#fff}
.ld .pol{position:absolute;left:50%;top:50%;width:min(230px,52vw);padding:10px 10px 34px;background:#fff;box-shadow:0 10px 28px #0006;transform:translate(calc(-50% + var(--x)),calc(-50% + var(--y))) rotate(var(--r));animation:drop .6s cubic-bezier(.2,1.3,.4,1) both}
.ld .pol img{display:block;width:100%;aspect-ratio:1;object-fit:cover;animation:dev 1.4s ease-out both}.ld .pol em{position:absolute;left:0;right:0;bottom:8px;text-align:center;font:italic 700 14px "Trebuchet MS",sans-serif;color:#8a3fd1}
@keyframes bl{50%{opacity:0}}@keyframes drop{from{transform:translate(calc(-50% + var(--x)),calc(-160% + var(--y))) rotate(calc(var(--r) + 20deg)) scale(1.4);opacity:0}}@keyframes dev{from{filter:brightness(2.2) saturate(0) contrast(.4)}to{filter:none}}
.w3 .labhead{position:absolute;z-index:4;top:12px;left:16px;right:35px;display:flex;align-items:center;justify-content:space-between;gap:8px;color:#76216e}.w3 .labhead strong{letter-spacing:.12em}.w3 .intel{position:absolute;z-index:8;top:70px;right:20px;width:min(330px,80%);padding:20px;background:#fff2fb;border:2px solid #ff4fc3;border-radius:20px;box-shadow:6px 6px #b8ed61}.w3 .ex{max-width:min(95%,760px);background:#fff9;border-radius:18px;padding:8px}.w3 .ex button{padding:5px 10px;font-size:12px}.w3 canvas{touch-action:none}@media(max-width:600px){.w3 .card{bottom:4%;left:4%;max-width:76%;padding:12px}.w3 .card h2{font-size:28px}.w3 .card p{font-size:13px}.w3 .ex{bottom:8px;left:8px}.w3 .labhead strong{font-size:12px}} .w3{background:radial-gradient(ellipse at 70% 35%,#fce5ff 0,transparent 55%),linear-gradient(145deg,#f9c5e7,#c8b7ef 65%,#c9efda)}.w3:after{opacity:.25;animation:none}.w3 .labhead{left:0;right:0;top:0;padding:12px 22px;background:#fff9;backdrop-filter:blur(16px);border-bottom:1px solid #fff}.w3 .card{border:1px solid #fff;border-radius:20px;box-shadow:0 12px 40px #59246c22;background:#fffE;max-width:min(360px,38vw)}.w3 h2{text-shadow:none;color:#b51c80;font-size:clamp(25px,3.8vw,48px)}.w3 button{background:#fff;color:#65235f;border:1px solid #dcb4d5;box-shadow:none;margin:0;padding:8px 12px;border-radius:10px}.w3 button[aria-pressed=true],.w3 .rail button.on{background:#70266d;color:white;border-color:#70266d}.w3 .rail{right:12px;gap:5px}.w3 .rail button{font-size:10px;padding:5px 8px}.w3 .chapter{position:absolute;z-index:4;bottom:15px;right:22px;display:flex;align-items:center;gap:10px;background:#fffe;padding:8px;border-radius:14px;font-size:11px;font-weight:bold}.w3.live .chapter,.w3.live .rail{display:none}.w3 .ex{left:50%;transform:translateX(-50%);bottom:12px;width:max-content;max-width:96%;display:none;flex-direction:column;gap:6px;padding:10px;background:#fffE;border:1px solid #fff;box-shadow:0 8px 32px #59246c22}.w3 .modebar,.w3 .gesturebar,.w3 .labbar{display:flex;flex-wrap:wrap;justify-content:center;gap:5px}.w3 .modebar button{font-weight:800}.w3 .ex small{margin:0;text-align:center;font-size:11px}.w3 .intel{max-height:70%;overflow:auto}.w3 .tag{top:75px}@media(max-width:700px){.w3 .card{max-width:76%;bottom:72px;padding:12px}.w3 .chapter{left:12px;right:12px;justify-content:space-between}.w3 .rail{right:5px}.w3 .rail button{padding:4px}.w3 .labhead{padding:8px}.w3 .ex button{font-size:11px;padding:6px}.w3 .ex{bottom:5px}.w3 .labhead button{font-size:11px}}@media(prefers-reduced-motion:reduce){.w3:after{animation:none}}`;

export function mountWhoop(host){
 const st=document.createElement('style');st.textContent=CSS+blueprintCSS;document.head.append(st);
 const root=document.createElement('div');root.className='w3';
 root.innerHTML=`<div class="sc">${S.map((s,i)=>`<section><div class="card"><small>${s[4]}</small><h2>${s[1]}</h2><b>${s[0]}</b><p>${s[2]}</p><code>${s[3]}</code>
 ${i===0?'<ul class="bom">'+BOM.map(x=>`<li>${x}</li>`).join('')+'</ul>':''}${i===8?'<ul>'+CHECK.map(x=>`<li>${x}</li>`).join('')+'</ul>':''}${i===4?'<div>'+W.map((w,k)=>`<button data-w="${k}">${w[0]}</button>`).join('')+'</div><p class="wi"></p>':''}${i===9?'<div><button class="go" data-a="explore">Explore in 3D</button><button data-a="again">Build it again</button></div>':''}</div></section>`).join('')}</div>
 <header class="labhead"><strong>woohp.</strong><button data-a="hardware">✳ Hardware</button><button data-a="explore">Live device · Demo PIN: 2580</button><button data-a="intel">Classified</button></header><div class="pg"></div><nav class="rail">${S.map((s,i)=>`<button data-g="${i}" title="${s[1]}" aria-label="Chapter ${i+1}: ${s[1]}">${String(i+1).padStart(2,"0")}</button>`).join('')}</nav><div class="chapter"><button data-a="prev">←</button><span class="chapter-label"></span><button data-a="next">→</button></div><div class="tag"></div><div class="ex"><div class="modebar"><button data-a="focus" title="Use device" aria-label="Use device">◎</button><button data-a="orbit" title="360° view" aria-label="360° view">⟳</button><button data-a="explode" title="Exploded view" aria-label="Exploded view">▱</button></div><div class="gesturebar"><button data-a="left" aria-label="Left" title="Left">←</button><button data-a="right" aria-label="Right" title="Right">→</button><button data-a="up" aria-label="Up" title="Up">↑</button><button data-a="down" aria-label="Down" title="Down">↓</button><button data-a="enter">Select</button></div><div class="labbar"><button data-a="shake">Shake</button><button data-a="charge">Charge</button><button data-a="message">Message</button><button data-a="call">Call</button><button data-a="flip">Flip</button><button data-a="fullscreen" title="Fullscreen" aria-label="Fullscreen">⛶</button><button data-a="intel">Classified files</button><button data-a="sleep">Sleep / wake</button><button data-a="reset" title="Reset view" aria-label="Reset view">↺</button><button data-a="back">Back to story</button></div><small>Home: ↑ Menu · ← Missions. Tap the header for missions. Keys: digits, arrows, Enter, Esc, S, Space.</small></div><aside class="intel" hidden><button data-a="intel">Close</button><h2>Classified intelligence</h2><p>Find the hidden protocols. Try a British agent’s number, four zeroes, or elite hacker slang. Try an obvious ascending sequence, too. Tap BLIP five times quickly.</p><div class="discoveries"></div></aside>${hardwareHTML}`;
 root.insertAdjacentHTML("beforeend",'<output class="achievement-toast" hidden aria-live="polite"></output>');host.append(root);const $=s=>root.querySelector(s),scr_=$('.sc'),tag=$('.tag');
 const rail=[...root.querySelectorAll('.rail button')];rail.forEach(d=>d.onclick=()=>scr_.scrollTo({top:scr_.clientHeight*d.dataset.g,behavior:'smooth'}));
 let alive=true;const L=document.createElement('div');L.className='ld';L.innerHTML='<div class="vf"><i></i><i></i><i></i><i></i><span class="rec">● REC</span><span class="cnt">LOADING 0/4</span></div><b class="fb"></b><div class="pile"></div><div class="sh"></div><div class="fl"></div>';root.append(L);
 const wait=ms=>new Promise(r=>setTimeout(r,ms)),cnt=L.querySelector('.cnt'),pile=L.querySelector('.pile'),fb=L.querySelector('.fb'),POS=[[-150,-20,-7],[140,-40,6],[-40,50,-3],[60,20,4]];
 (async()=>{await Promise.all(PHOTOS.map(u=>new Promise(r=>{const i=new Image();i.onload=i.onerror=r;i.src=u;})));
  for(let k=0;k<4&&alive;k++){cnt.textContent=`LOADING ${k}/4`;fb.classList.remove('ok');await wait(650);if(!alive)return;fb.classList.add('ok');await wait(150);
   L.querySelector('.sh').animate([{opacity:0},{opacity:1,offset:.3},{opacity:0}],{duration:160});L.querySelector('.fl').animate([{opacity:.95},{opacity:0}],{duration:520,easing:'ease-out'});
   const p=document.createElement('div');p.className='pol';p.style.cssText=`--x:${POS[k][0]}px;--y:${POS[k][1]}px;--r:${POS[k][2]}deg`;p.innerHTML=`<img src="${PHOTOS[k]}"><em>MISSION 0${k+1}</em>`;pile.append(p);cnt.textContent=`LOADING ${k+1}/4`;await wait(850);}
  if(!alive)return;cnt.textContent='READY';await wait(450);
  await L.animate([{clipPath:'circle(150% at 50% 50%)'},{clipPath:'circle(0% at 50% 50%)'}],{duration:700,easing:'ease-in-out'}).finished.catch(()=>{});L.remove();})();
 const R=new THREE.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.toneMapping=THREE.ACESFilmicToneMapping;root.prepend(R.domElement);
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,.1,50);
 const pmrem=new THREE.PMREMGenerator(R),room=new RoomEnvironment(),env=pmrem.fromScene(room,.04);sc.environment=env.texture;room.dispose();pmrem.dispose();
 const key=new THREE.PointLight(0xffd9f1,28,20);sc.add(key);
 const ctl=new OrbitControls(cam,R.domElement);ctl.enableDamping=true;ctl.enablePan=false;ctl.enabled=false;
 const emu=new Screen(),tex=new THREE.CanvasTexture(emu.cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;

 const M=(c,m=.3,r=.5)=>new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r,side:THREE.DoubleSide});
 const cyl=(r,h,m)=>new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,64).rotateX(Math.PI/2),m);
 const box=(w,h,d,m)=>new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);
 const lathe=(pts,m)=>new THREE.Mesh(new THREE.LatheGeometry(pts.map(([a,b])=>new THREE.Vector2(a,b)),64).rotateX(Math.PI/2),m);
 const on=(par,m,x,y,z)=>{m.position.set(x,y,z);par.add(m);return m;};
 const dev=new THREE.Group();sc.add(dev);const parts=[];
 const add=(m,pos,off,step,name,spec)=>{m.position.set(...pos);m.userData.i=parts.length;dev.add(m);parts.push({m,fin:new THREE.Vector3(...pos),off:new THREE.Vector3(...off),step,name,spec});return m;};
 const G=c=>new THREE.MeshPhysicalMaterial({color:c,roughness:.22,metalness:.05,clearcoat:1,clearcoatRoughness:.08,side:THREE.DoubleSide});
 const PI2=Math.PI/2,half=(t0,c)=>new THREE.Mesh(new THREE.SphereGeometry(1,72,36,0,Math.PI*2,t0,PI2).rotateX(PI2).scale(2,1.6,.75),G(c));
 add(half(PI2,0x4d2152),[0,0,0],[0,-3,-2],1,'Lower shell','Glossy plum base');
 add(half(0,0xd98ad8),[0,0,0],[0,3,4],5,'Upper shell','Orchid lid with oval window');
 const bez=add(cyl(.98,.3,G(0xf0b6ee)),[0,0,.62],[0,0,3.5],6,'Screen bezel','Soft recess for the round display');
 const scr=on(bez,new THREE.Mesh(new THREE.CircleGeometry(.88,64),new THREE.MeshBasicMaterial({map:tex,toneMapped:false})),0,0,.16);
 const lens=new THREE.Group();on(lens,cyl(.42,.6,G(0xeaa6e6)),0,0,0);on(lens,new THREE.Mesh(new THREE.TorusGeometry(.36,.06,16,48),G(0xf3c4f0)),0,0,.3);
 on(lens,new THREE.Mesh(new THREE.SphereGeometry(.27,32,16).scale(1,1,.5),new THREE.MeshPhysicalMaterial({color:0x2fc23f,emissive:0x0f6a1a,roughness:.1,clearcoat:1})),0,0,.3);
 lens.rotation.y=PI2;add(lens,[1.95,-.05,.1],[4,0,0],7,'Green lens','Ringed lens pod');
 const hs=new THREE.Shape();hs.moveTo(0,-.9);hs.bezierCurveTo(-1.3,-.1,-.9,.9,0,.45);hs.bezierCurveTo(.9,.9,1.3,-.1,0,-.9);
 add(new THREE.Mesh(new THREE.ExtrudeGeometry(hs,{depth:.12,bevelEnabled:false}).scale(.2,.2,.25),new THREE.MeshPhysicalMaterial({color:0xff2d9a,roughness:.2,clearcoat:1})),[.95,.75,.58],[0,3,2],7,'Heart','Pink heart emblem').rotation.set(-.29,.24,0);
 add(new THREE.Mesh(new THREE.SphereGeometry(.24,32,16).scale(.7,1,1),G(0xeaa6e6)),[-1.92,.3,.15],[-4,0,0],7,'Side knob','Small round knob');
 add(new THREE.Mesh(new THREE.TorusGeometry(1,.035,12,120).scale(2.01,1.61,1),G(0x2b1233)),[0,0,0],[0,0,-3],7,'Seam ring','Locks both halves');
 const bat=box(.7,1.3,.2,new THREE.MeshPhysicalMaterial({color:0xb9a2ff,roughness:.35,clearcoat:.6}));
 add(bat,[-.95,.05,-.42],[0,0,5],2,'LiPo battery','3.7 V pouch cell, leads down');
 const pcb=new THREE.Group();on(pcb,cyl(.95,.07,M(0x1f7a52,.2,.45)),0,0,0);on(pcb,cyl(.82,.02,M(0x0b0612,.1,.3)),0,0,.045);
 on(pcb,box(.55,.4,.05,M(0xc9ced6,.9,.25)),-.25,-.35,-.06);on(pcb,box(.18,.12,.1,M(0xf2f2f2,.1,.6)),-.4,-.84,.07);
 add(pcb,[0,0,-.05],[0,0,5],3,'Round board','ESP32-S3 + touch + IMU + charger + 1.28 in screen');
 const wires=[];let selW=-1;
 [[0xff2d4a,.06],[0x1a1a1a,-.06]].forEach(([c,o],k)=>{const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-1.05+o,-.6,-.4),new THREE.Vector3(-.95+o,-.85,-.25),new THREE.Vector3(-.55+o*.5,-.9,-.08),new THREE.Vector3(-.42+o*.5,-.84,.06)]),40,.028,8);
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:c,roughness:.5,emissive:0}));dev.add(m);wires.push({geo:g,tot:g.index.count,g:k,m,c});});
 const wi=()=>root.querySelector('.wi');
 const pick=k=>{selW=k;wires.forEach(w=>{w.m.material.emissive.set(w.g===k?w.c===0xff2d4a?0xff2d4a:0x888888:0);w.m.material.emissiveIntensity=.8;});if(wi())wi().textContent=k<0?'':W[k][1];};

 let pitch=0,roll=0; let focus=false, exploded=false, flipped=false; let ps=0,ex=false,shk=0,raf,emuT=0,drag=null;const ray=new THREE.Raycaster(),v2=new THREE.Vector2(),look=new THREE.Vector3();
 const size=()=>{const w=host.clientWidth||innerWidth,h=ex?Math.max(120,host.clientHeight-$('.ex').offsetHeight-64):(host.clientHeight||innerHeight);R.setSize(w,h);cam.aspect=w/h;
  if(w>800&&!ex)cam.setViewOffset(w,h,-w*.16,0,w,h);else if(!ex)cam.setViewOffset(w,h,0,h*.15,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix();};
 size();const ro=new ResizeObserver(size);ro.observe(host);
 const ndc=e=>{const r=R.domElement.getBoundingClientRect();v2.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(v2,cam);};
 const uv=e=>{ndc(e);const h=ray.intersectObject(scr)[0];return h&&[h.uv.x*240,(1-h.uv.y)*240];};
 const setEx=v=>{ex=v;focus=v;exploded=false;flipped=false;root.classList.toggle('live',v);scr_.style.display=v?'none':'block';$('.ex').style.display=v?'flex':'none';ctl.enabled=false;tag.style.display='none';size();
  if(v){emu.power(true);cam.position.set(2.5,1.5,6.5);ctl.target.set(0,0,0);}else scr_.scrollTop=scr_.clientHeight*9;};
 const motionUpdate=()=>{const p=pitch*Math.PI/180,r=roll*Math.PI/180;$('.motion-readout').textContent=`X ${(-Math.sin(r)).toFixed(2)} · Y ${(Math.sin(p)*Math.cos(r)).toFixed(2)} · Z ${(Math.cos(p)*Math.cos(r)).toFixed(2)} g`;};
 root.addEventListener('input',e=>{if(e.target.dataset.axis==='pitch')pitch=+e.target.value;else if(e.target.dataset.axis==='roll')roll=+e.target.value;else return;motionUpdate();});
 const sleepNow=()=>{emu.sleep?emu.wake():emu.goSleep();};
 const doShake=()=>{shk=1.8;emu.shake();};
 R.domElement.addEventListener('pointerdown',e=>{if(!ex||!focus)return;const p=uv(e);if(p){drag={p,q:p};ctl.enabled=false;R.domElement.setPointerCapture(e.pointerId);}});
 R.domElement.addEventListener('pointercancel',()=>{drag=null;ctl.enabled=ex&&!focus;});
 R.domElement.addEventListener('pointermove',e=>{if(drag){const p=uv(e);if(p)drag.q=p;}});
 R.domElement.addEventListener('pointerup',()=>{if(!drag)return;const[a,b]=[drag.p,drag.q],dx=b[0]-a[0],dy=b[1]-a[1];drag=null;ctl.enabled=!focus;
  if(emu.sleep)return emu.wake();if(Math.hypot(dx,dy)<20)emu.tap(b[0],b[1]);else if(Math.hypot(dx,dy)>=20)emu.swipe(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));});
 const keys=e=>{if(!ex||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||''))return;const k=e.key;if(/^\d$/.test(k))emu.key(k);else if(k==='Backspace')emu.key('<');
  else if(k.startsWith('Arrow')){e.preventDefault();emu.swipe(k.slice(5).toLowerCase());}else if(k==='Enter')emu.enter();else if(k==='Escape')emu.swipe('right');else if(k==='s'||k==='S')doShake();else if(k===' '){e.preventDefault();sleepNow();}};
 addEventListener('keydown',keys);
 root.addEventListener('click',e=>{const t=e.target.closest('button');
  if(t){const a=t.dataset.a,w=t.dataset.w;if(w!==undefined)pick(selW===+w?-1:+w);if(a==='prev'||a==='next')scr_.scrollTo({top:cl(Math.round(scr_.scrollTop/scr_.clientHeight)+(a==='next'?1:-1),0,S.length-1)*scr_.clientHeight,behavior:'smooth'});if(a==='explore')setEx(true);if(a==='back')setEx(false);if(a==='again')scr_.scrollTo({top:0,behavior:'smooth'});
   if(a==='focus'){focus=true;exploded=false;flipped=false;ctl.enabled=false;}if(a==='orbit'){focus=false;exploded=false;ctl.enabled=true;}if(a==='explode'){focus=false;exploded=!exploded;ctl.enabled=true;}if(a==='flip'){flipped=!flipped;focus=false;ctl.enabled=true;}if(a==='charge')emu.charging=!emu.charging;if(a==='message'||a==='call')emu.notify(a==='call');if(a==='fullscreen'){if(document.fullscreenElement)document.exitFullscreen();else root.requestFullscreen?.().catch(()=>{});}if(a==='hardware'){const open=$('.hardware').hidden;$('.intel').hidden=true;$('.hardware').hidden=!open;}if(a==='motion-reset'){pitch=roll=0;root.querySelectorAll('[data-axis]').forEach(x=>x.value=0);motionUpdate();}if(a==='intel'){const open=$('.intel').hidden;$('.hardware').hidden=true;$('.intel').hidden=!open;}if(['left','right','up','down'].includes(a))emu.swipe(a);if(a==='enter')emu.enter();if(a==='shake')doShake();if(a==='sleep')sleepNow();if(a==='reset')cam.position.set(2.5,1.5,6.5);return;}
  if(ex)return;ndc(e);const h=ray.intersectObjects(dev.children,true)[0];if(!h)return tag.style.display='none';
  let o=h.object;while(o&&o.userData.i===undefined)o=o.parent;
  if(o){const q=parts[o.userData.i];tag.innerHTML=`<b>${q.name}</b>${q.spec}`;tag.style.display='block';}
  else{const w=wires.findIndex(x=>x.geo===h.object.geometry);if(w>=0)pick(wires[w].g);}});

 const focusTarget=new THREE.Vector3(),chapterLabel=$('.chapter-label'),modeButtons=[...root.querySelectorAll('.modebar button')],progress=$('.pg'),discoveries=$('.discoveries'),achievementToast=$('.achievement-toast');let lastChapter=-1,lastMode='';
 let prev=performance.now();
 const loop=now=>{if(!alive)return;raf=requestAnimationFrame(loop);if(document.hidden)return;const dt=Math.min(.05,(now-prev)/1000);prev=now;
  const p=ex?9:cl(scr_.scrollTop/(scr_.clientHeight||1),0,9);ps+=(p-ps)*Math.min(1,dt*6);
  parts.forEach(q=>q.m.position.copy(q.fin).addScaledVector(q.off,exploded?.65:1-ease(ps-(q.step-1))));
  wires.forEach(w=>w.geo.setDrawRange(0,Math.floor(w.tot*ease((ps-3.55)/.45))));
  const want=ps>7.6||ex;if(want!==emu.on)emu.power(want);
  if(!ex){const a=Math.floor(Math.min(ps,8.999)),f=ps-a,s=f*f*(3-2*f),A=POSE[a],B=POSE[a+1],L=i=>A[i]+(B[i]-A[i])*s;
   cam.position.set(L(0),L(1),L(2));look.set(L(3),L(4),L(5));cam.lookAt(look);}else if(focus){cam.position.lerp(focusTarget.set(0,0,Math.max(7.5,7.5/cam.aspect)),Math.min(1,dt*7));cam.lookAt(0,0,0);}else ctl.update();dev.rotation.z+=( (flipped?Math.PI:0)-dev.rotation.z)*Math.min(1,dt*5);
  const chapter=Math.round(p),mode=focus?'focus':exploded?'explode':'orbit';if(chapter!==lastChapter){lastChapter=chapter;chapterLabel.textContent=`${String(chapter+1).padStart(2,'0')} / ${S.length} · ${S[chapter][0]}`;}if(mode!==lastMode){lastMode=mode;modeButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.a===mode)));}progress.style.width=ps/9*100+'%';rail.forEach((d,i)=>d.classList.toggle('on',i===Math.round(ps)));
  shk=Math.max(0,shk-dt);dev.position.set(Math.sin(now/30)*.08*shk,Math.cos(now/37)*.06*shk,0);
  dev.rotation.x+=(pitch*Math.PI/180-dev.rotation.x)*Math.min(1,dt*5);dev.rotation.y+=(roll*Math.PI/180-dev.rotation.y)*Math.min(1,dt*5);key.position.set(Math.sin(now/2000)*3,2,3);
  if(now-emuT>33){emuT=now;emu.draw(now);tex.needsUpdate=true;}
  updateClassified(discoveries,emu.discoveries,achievementToast);if(now>Number(achievementToast.dataset.until))achievementToast.hidden=true;R.render(sc,cam);};
 raf=requestAnimationFrame(loop);
 return()=>{alive=false;cancelAnimationFrame(raf);ro.disconnect();removeEventListener('keydown',keys);ctl.dispose();disposeScene(sc);env.dispose();R.dispose();R.forceContextLoss();root.remove();st.remove();};
}
