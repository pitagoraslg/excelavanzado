/* Juegos 2D de «El software por dentro»: Corte Ninja, Globos, Carrera, Topos y Penales.
   Motor E2 en canvas. API: E2.mount(host,kind) · E2.stop() · E2.round(opts,cols,it) · E2.frac · E2.result(pick,ans,ok) · E2.progress(n) · E2.onPick=k=>{} */
(function(){
'use strict';
const TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const ez={out:t=>1-Math.pow(1-t,3),back:t=>{const c=1.70158;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)},io:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};
const hx=n=>'#'+(n>>>0).toString(16).padStart(6,'0');
function shade(n,a){let r=(n>>16)&255,g=(n>>8)&255,b=n&255;if(a>0){r+=(255-r)*a;g+=(255-g)*a;b+=(255-b)*a}else{r*=1+a;g*=1+a;b*=1+a}return`rgb(${r|0},${g|0},${b|0})`}
function rr(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function fit(c,text,maxW,maxH,maxFs,font){const words=String(text).split(' ');let fs=maxFs,lines=[];
 for(;fs>=10;fs-=1){c.font=`800 ${fs}px ${font||'Sora, Inter, sans-serif'}`;lines=[];let cur='';for(const w of words){const t=cur?cur+' '+w:w;if(c.measureText(t).width>maxW&&cur){lines.push(cur);cur=w}else cur=t}lines.push(cur);
  if(lines.length<=3&&lines.length*fs*1.1<=maxH&&lines.every(l=>c.measureText(l).width<=maxW))break}return{lines,fs}}
function label(c,text,x,y,maxW,maxH,maxFs,fill='#fff',stroke='rgba(0,0,0,.55)',font){const f=fit(c,text,maxW,maxH,maxFs,font);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
 f.lines.forEach((l,i)=>{const yy=y+(i-(f.lines.length-1)/2)*f.fs*1.1;if(stroke){c.lineWidth=Math.max(3,f.fs*.18);c.strokeStyle=stroke;c.strokeText(l,x,yy)}c.fillStyle=fill;c.fillText(l,x,yy)});return f}
function snd(n){try{const S=window.SFX;if(n==='ok'&&S)return S.ok();if(n==='no'&&S)return S.no();const T=window.tone,N=window.noise;if(!T)return;
 if(n==='pop'){N&&N(.12,.35,0,1500);T(900,.08,'sine',.25,0,200)}
 else if(n==='rev'){T(90,.35,'sawtooth',.18,0,240);T(120,.3,'square',.06,.05,300)}
 else if(n==='crash'){N&&N(.4,.35,0,200);T(120,.3,'sawtooth',.2,0,50)}
 else if(n==='bonk'){T(180,.12,'square',.28,0,70);N&&N(.08,.3,0,600)}
 else if(n==='whistle'){T(2600,.12,'sine',.18);T(2400,.18,'sine',.18,.13)}
 else if(n==='kick'){T(140,.12,'sine',.45,0,60);N&&N(.06,.25,0,900)}
 else if(n==='crowd'){N&&N(1.4,.25,0,400);N&&N(1.2,.18,.1,1200)}
 else if(n==='slash'){N&&N(.16,.4,0,2600);T(1400,.14,'sine',.12,0,300)}
 else if(n==='launch'){T(180,.2,'sine',.12,0,520)}
 else if(n==='boom'){N&&N(.5,.45,0,150);T(90,.4,'sawtooth',.25,0,40)}
 else if(n==='shot'){N&&N(.22,.55,0,250);T(150,.16,'square',.25,0,45)}
 else if(n==='quack'){T(560,.11,'sawtooth',.12,0,400);T(520,.13,'sawtooth',.1,.14,360)}
 else if(n==='splash'){N&&N(.35,.3,0,500)}
 else if(n==='plug'){T(320,.05,'square',.25);T(180,.06,'square',.2,.05)}
 else if(n==='power'){T(110,.6,'sawtooth',.12,0,440);T(880,.25,'sine',.15,.35,1320)}
 else if(n==='zap'){N&&N(.35,.5,0,2500);T(70,.35,'sawtooth',.3,0,40);N&&N(.15,.4,.2,3000)}
 else if(n==='spawn'){T(500,.06,'triangle',.08,0,800)}}catch(e){}}

const E2={cv:null,c:null,host:null,w:1,h:1,dpr:1,raf:0,last:0,t:0,kind:null,g:null,frac:null,onPick:null,parts:[],floats:[],shake:0,q:null,ro:null,ptr:{x:-99,y:-99},top:200,bot:80};
window.E2=E2;
E2.pick=k=>{if(E2.onPick)E2.onPick(k)};
E2.burst=(x,y,cols,n=40,o={})=>{for(let i=0;i<n;i++){const a=rnd(0,TAU),s=rnd(o.min||80,o.max||420);E2.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-(o.up||120),life:0,max:rnd(.6,1.2),col:Array.isArray(cols)?cols[i%cols.length]:cols,sz:rnd(o.s1||3,o.s2||8),g:o.g??700,rot:rnd(0,TAU),vr:rnd(-8,8),sh:o.sh||(i%3?'r':'c')})}};
E2.float=(x,y,txt,col='#fff',size=44)=>E2.floats.push({x,y,txt,col,size,life:0});
E2.mount=function(host,kind){if(!E2.cv){E2.cv=document.createElement('canvas');E2.cv.className='e2';E2.c=E2.cv.getContext('2d');
  E2.cv.addEventListener('pointerdown',e=>{const r=E2.cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;E2.ptr={x,y,down:E2.t};E2.ptype=e.pointerType;if(E2.g&&E2.g.hit&&E2.q)E2.g.hit(x,y)});
  E2.cv.addEventListener('pointermove',e=>{const r=E2.cv.getBoundingClientRect();E2.ptr.x=e.clientX-r.left;E2.ptr.y=e.clientY-r.top;if(E2.g&&E2.g.move&&E2.q)E2.g.move(E2.ptr.x,E2.ptr.y)});
  ['pointerup','pointercancel','pointerleave'].forEach(t=>E2.cv.addEventListener(t,()=>{if(E2.g&&E2.g.up)E2.g.up()}));E2.cv.style.touchAction='none';
  addEventListener('keydown',e=>{if(E2.raf&&E2.g&&E2.g.key&&E2.q&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName))E2.g.key(e)});
  E2.ro=new ResizeObserver(()=>E2.resize())}
 if(E2.host!==host){host.prepend(E2.cv);E2.ro.disconnect();E2.ro.observe(host);E2.host=host}
 if(E2.kind!==kind){E2.kind=kind;E2.g=GAMES2[kind];E2.parts=[];E2.floats=[];E2.q=null;E2.g.init()}
 E2.cv.style.cursor=E2.g.cursor||'';
 E2.resize();if(!E2.raf){E2.last=0;E2.raf=requestAnimationFrame(loop)}return true};
E2.stop=()=>{cancelAnimationFrame(E2.raf);E2.raf=0;E2.onPick=null};
E2.resize=()=>{if(!E2.host)return;const w=E2.host.clientWidth||1,h=E2.host.clientHeight||1;E2.dpr=Math.min(2,devicePixelRatio||1);E2.cv.width=w*E2.dpr;E2.cv.height=h*E2.dpr;E2.w=w;E2.h=h;
 E2.top=(w<640?Math.min(h*.33,250):Math.min(h*.3,250))+(E2.pad||0);E2.bot=w<640?126:82;E2.g&&E2.g.resize&&E2.g.resize()};
E2.round=(opts,cols,it,ans)=>{E2.q={opts,cols,it,ansIdx:ans,t0:E2.t,done:false};E2.g.round(E2.q)};
E2.result=(pick,ans,ok)=>{if(E2.q)E2.q.done=true;E2.g.result(pick,ans,ok)};
E2.progress=n=>{E2.prog=n;E2.g.progress&&E2.g.progress(n)};
function loop(ts){E2.raf=requestAnimationFrame(loop);const t=ts/1000,dt=E2.last?Math.min(.1,t-E2.last):.016;E2.last=t;E2.t+=dt;const c=E2.c,w=E2.w,h=E2.h;
 c.setTransform(E2.dpr,0,0,E2.dpr,0,0);c.save();if(E2.shake>0){c.translate(rnd(-1,1)*E2.shake*14,rnd(-1,1)*E2.shake*14);E2.shake=Math.max(0,E2.shake-dt*2.2)}
 E2.g.update(dt);E2.g.draw(c,w,h);
 E2.parts=E2.parts.filter(p=>{p.life+=dt;if(p.life>p.max)return false;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;const a=1-p.life/p.max;c.globalAlpha=a;c.fillStyle=p.col;
  if(p.sh==='c'){c.beginPath();c.arc(p.x,p.y,p.sz*.6,0,TAU);c.fill()}else if(p.sh==='s'){c.save();c.translate(p.x,p.y);c.rotate(p.rot);star(c,0,0,p.sz,p.sz*.45);c.fill();c.restore()}else{c.save();c.translate(p.x,p.y);c.rotate(p.rot);c.fillRect(-p.sz/2,-p.sz/4,p.sz,p.sz/2);c.restore()}return true});
 c.globalAlpha=1;E2.floats=E2.floats.filter(f=>{f.life+=dt;if(f.life>1.2)return false;const k=f.life/1.2,s=f.life<.2?ez.back(f.life/.2):1;c.save();c.globalAlpha=1-Math.max(0,k-.6)/.4;c.font=`900 ${f.size}px Sora, Inter, sans-serif`;const hw=c.measureText(f.txt).width/2+10;c.translate(clamp(f.x,hw,Math.max(hw,E2.w-hw)),f.y-k*70);c.scale(s,s);
 c.textAlign='center';c.textBaseline='middle';c.lineWidth=f.size*.16;c.strokeStyle='rgba(0,0,0,.6)';c.strokeText(f.txt,0,0);c.fillStyle=f.col;c.fillText(f.txt,0,0);c.restore();return true});
 c.restore()}
function star(c,x,y,R,r){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr2=i%2?r:R;c.lineTo(x+Math.cos(a)*rr2,y+Math.sin(a)*rr2)}c.closePath()}
const GAMES2={};

/* ========== 1. GLOBOS ========== */
GAMES2.globos={
 init(){this.b=[];this.clouds=Array.from({length:7},(_,i)=>({x:rnd(0,1),y:rnd(.05,.55),s:rnd(.6,1.4),v:rnd(.006,.018)}));this.birds=Array.from({length:3},()=>({x:rnd(0,1),y:rnd(.15,.4),v:rnd(.03,.06),p:rnd(0,TAU)}))},
 R(){const n=this.b.length||4;return clamp(Math.min(E2.w/(n*(E2.w<640?1.85:2.35)),(E2.h-E2.top-E2.bot)*.2),40,92)},
 round(q){const n=q.opts.length,ord=[...Array(n).keys()].sort(()=>Math.random()-.5);
  this.b=q.opts.map((l,k)=>({k,label:l,col:q.cols[k],slot:ord[k],delay:(E2.w<640?(ord[k]%2)*.13:k*.07)+Math.random()*.05,ph:rnd(0,TAU),pop:0,gone:false,glow:0,fly:0}));snd('spawn')},
 pos(b){const R=this.R(),n=this.b.length,w=E2.w,h=E2.h,f=E2.frac==null?.35:E2.frac;const x0=w*(b.slot+.5)/n;
  const start=h+R*1.3,end=E2.top-R*1.6,p=clamp((f-b.delay)/(1-b.delay),0,1),py=lerp(start,end,ez.io(Math.min(1,p*1.02)));return{x:x0+Math.sin(E2.t*1.4+b.ph)*R*.3,y:py-b.fly*h,R}},
 hit(x,y){if(E2.q.done)return;for(const b of this.b){if(b.pop)continue;const p=this.pos(b);if(((x-p.x)/(p.R*1.05))**2+((y-p.y)/(p.R*1.22))**2<=1){E2.pick(b.k);return}}},
 result(pick,ans,ok){const b=this.b.find(x=>x.k===pick);if(b){b.pop=E2.t;const p=this.pos(b);snd('pop');E2.burst(p.x,p.y,[hx(b.col),shade(b.col,.4),shade(b.col,-.3)],34,{max:520,g:900,s1:4,s2:11});
  if(ok){E2.burst(p.x,p.y,['#ffd166','#3ee39f','#4cc9f0','#ff7eb6','#fff'],60,{max:600,up:250});E2.float(p.x,p.y,'¡POP! ✔','#3ee39f',46)}else{E2.float(p.x,p.y,'✖','#ff6b6b',56);E2.shake=.35}}
  const c=this.b.find(x=>x.k===ans);if(!ok&&c)c.glow=1;this.b.forEach(x=>{if(x!==b)x.flyT=E2.t})},
 update(dt){this.clouds.forEach(c=>{c.x+=c.v*dt;if(c.x>1.25)c.x=-.25});this.birds.forEach(b=>{b.x+=b.v*dt;if(b.x>1.1)b.x=-.1});this.b.forEach(b=>{if(b.flyT)b.fly=Math.min(1.5,b.fly+dt*(E2.t-b.flyT>.5?1.4:.05));b.glow=Math.max(0,b.glow-dt*.6)})},
 draw(c,w,h){const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#2b7de9');sky.addColorStop(.55,'#7cc8ff');sky.addColorStop(1,'#d8f1ff');c.fillStyle=sky;c.fillRect(0,0,w,h);
  const sx=w*.84,sy=h*.2;c.save();c.translate(sx,sy);c.rotate(E2.t*.08);c.fillStyle='rgba(255,240,180,.18)';for(let i=0;i<12;i++){c.rotate(TAU/12);c.beginPath();c.moveTo(0,0);c.lineTo(-18,-h*.4);c.lineTo(18,-h*.4);c.fill()}c.restore();
  const sg=c.createRadialGradient(sx,sy,0,sx,sy,70);sg.addColorStop(0,'#fffbe6');sg.addColorStop(.45,'#ffe27a');sg.addColorStop(1,'rgba(255,226,122,0)');c.fillStyle=sg;c.beginPath();c.arc(sx,sy,70,0,TAU);c.fill();
  this.clouds.forEach(cl=>cloud(c,cl.x*w,cl.y*h,46*cl.s*Math.min(1.4,w/900+.5)));
  c.strokeStyle='rgba(30,40,60,.55)';c.lineWidth=2;this.birds.forEach(b=>{const x=b.x*w,y=b.y*h,f=Math.sin(E2.t*8+b.p)*5;c.beginPath();c.moveTo(x-9,y+f);c.quadraticCurveTo(x-4,y-3,x,y);c.quadraticCurveTo(x+4,y-3,x+9,y+f);c.stroke()});
  hills(c,w,h,h*.8,'#5fbf6a','#3c9a4c',.0011,0);hills(c,w,h,h*.88,'#3f9e4f','#2a7a39',.0016,2);
  this.b.forEach(b=>{if(b.pop&&E2.t-b.pop>.05)return;const p=this.pos(b);if(p.y<-p.R*3)return;balloon(c,p.x,p.y,p.R,b.col,b.label,b.glow)})}};
function cloud(c,x,y,s){c.fillStyle='rgba(255,255,255,.92)';c.beginPath();[[0,0,1],[.9,.15,.8],[-.9,.2,.75],[.4,-.45,.75],[-.4,-.35,.7]].forEach(([a,b,r])=>{c.moveTo(x+a*s+r*s,y+b*s);c.arc(x+a*s,y+b*s,r*s,0,TAU)});c.fill()}
function hills(c,w,h,base,c1,c2,f,ph){const g=c.createLinearGradient(0,base-60,0,h);g.addColorStop(0,c1);g.addColorStop(1,c2);c.fillStyle=g;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=12)c.lineTo(x,base+Math.sin(x*f*TAU+ph)*h*.035+Math.sin(x*f*2.7*TAU+ph)*h*.015);c.lineTo(w,h);c.fill()}
function balloon(c,x,y,R,col,txt,glow){const ry=R*1.2;
 c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=1.6;c.beginPath();c.moveTo(x,y+ry+6);for(let i=1;i<=8;i++)c.lineTo(x+Math.sin(E2.t*3+i)*4,y+ry+6+i*R*.22);c.stroke();
 if(glow>0){c.save();c.shadowColor='#3ee39f';c.shadowBlur=40*glow;c.strokeStyle=`rgba(62,227,159,${glow})`;c.lineWidth=8;c.beginPath();c.ellipse(x,y,R*1.12,ry*1.1,0,0,TAU);c.stroke();c.restore()}
 c.save();c.shadowColor='rgba(0,0,0,.25)';c.shadowBlur=18;c.shadowOffsetY=10;const g=c.createRadialGradient(x-R*.35,y-ry*.4,R*.1,x,y,R*1.25);g.addColorStop(0,shade(col,.55));g.addColorStop(.45,hx(col));g.addColorStop(1,shade(col,-.45));
 c.fillStyle=g;c.beginPath();c.ellipse(x,y,R,ry,0,0,TAU);c.fill();c.restore();
 c.fillStyle=shade(col,-.35);c.beginPath();c.moveTo(x-7,y+ry+8);c.lineTo(x+7,y+ry+8);c.lineTo(x,y+ry-2);c.fill();
 c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(x-R*.42,y-ry*.45,R*.16,ry*.28,-.5,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.arc(x-R*.2,y-ry*.72,R*.06,0,TAU);c.fill();
 label(c,txt,x,y+R*.05,R*1.62,ry*1.2,Math.round(R*.42),'#fff','rgba(0,0,0,.45)')}

/* ========== 2. CARRERA ========== */
GAMES2.carrera={
 init(){this.scroll=0;this.lane=-1;this.cx=null;this.gp=0;this.turbo=false;this.crossed=false;this.spin=0;this.trees=Array.from({length:14},(_,i)=>({y:i/14,side:i%2,o:rnd(0,1),s:rnd(.8,1.25),k:i%3}));this.n=3;this.wob=0},
 geo(){const w=E2.w,h=E2.h,n=this.n,rw=Math.min(w*.86,n*Math.max(150,Math.min(210,w*.2))),x0=(w-rw)/2,lw=rw/n,carY=h-E2.bot-Math.min(110,h*.13),gy0=E2.top+10;return{w,h,n,rw,x0,lw,carY,gy0,carW:Math.min(lw*.42,70),carH:Math.min(lw*.42,70)*1.75}},
 round(q){this.n=q.opts.length;this.q=q;this.lane=-1;this.gp=0;this.turbo=false;this.crossed=false;this.spin=0;this.res=null;const g=this.geo();if(this.cx==null)this.cx=g.w/2},
 setLane(L){if(this.crossed||E2.q.done)return;L=clamp(L,0,this.n-1);if(L===this.lane){this.boost();return}this.lane=L;snd('rev')},
 boost(){if(this.lane<0||this.turbo||this.crossed||E2.q.done)return;this.turbo=true;snd('rev');snd('kick');E2.float(this.cx,this.geo().carY-60,'🚀 ¡Turbo!','#ffd166',34)},
 hit(x,y){const g=this.geo();if(x<g.x0-40||x>g.x0+g.rw+40)return;this.setLane(Math.floor((clamp(x,g.x0,g.x0+g.rw-1)-g.x0)/g.lw))},
 key(e){if(e.key==='ArrowLeft'||e.key==='a'){e.preventDefault();this.setLane(this.lane<0?Math.floor((this.n-1)/2):this.lane-1)}if(e.key==='ArrowRight'||e.key==='d'){e.preventDefault();this.setLane(this.lane<0?Math.ceil((this.n-1)/2):this.lane+1)}if(e.key==='ArrowUp'||e.key==='w'||e.key===' '){e.preventDefault();this.boost()}},
 result(pick,ans,ok){const g=this.geo();this.res={ok,t:E2.t,ans};if(ok){E2.burst(this.cx,g.carY,['#ffd166','#3ee39f','#fff','#4cc9f0'],70,{max:560,up:200,sh:'s'});E2.float(this.cx,g.carY-70,'¡Correcto! 🏁','#3ee39f',40)}
  else{this.spin=1;snd('crash');E2.shake=.6;for(let i=0;i<26;i++)E2.parts.push({x:this.cx+rnd(-20,20),y:g.carY+rnd(-10,30),vx:rnd(-60,60),vy:rnd(-160,-40),life:0,max:rnd(.8,1.5),col:`rgba(${120+rnd(0,40)|0},${120+rnd(0,40)|0},${130+rnd(0,40)|0},.6)`,sz:rnd(14,30),g:-40,rot:0,vr:0,sh:'c'});E2.float(this.cx,g.carY-70,'💥 ¡Choque!','#ff6b6b',40)}},
 update(dt){const g=this.geo();const sp=this.turbo&&!this.crossed?2.6:1;this.scroll+=dt*sp*(g.h*.9);
  if(this.q&&!E2.q.done){if(this.turbo){this.gp=Math.min(1,this.gp+dt/.7)}else this.gp=Math.max(this.gp,clamp(((E2.frac||0)-.3)/.64,0,1));
   if(this.gp>=1&&!this.crossed){this.crossed=true;if(this.lane>=0)E2.pick(this.lane)}}
  else if(this.q&&E2.q.done)this.gp=Math.min(1.6,this.gp+dt*1.2);
  const tx=this.lane<0?g.w/2:g.x0+g.lw*(this.lane+.5);if(this.cx==null)this.cx=tx;this.cx+=(tx-this.cx)*Math.min(1,dt*9);this.wob=(tx-this.cx)/g.lw;this.spin=Math.max(0,this.spin-dt*1.2)},
 draw(c,w,h){const g=this.geo();
  const grass=c.createLinearGradient(0,0,w,0);grass.addColorStop(0,'#1f6b34');grass.addColorStop(.5,'#2f8f46');grass.addColorStop(1,'#1f6b34');c.fillStyle=grass;c.fillRect(0,0,w,h);
  const st=80,off=this.scroll%(st*2);c.fillStyle='rgba(255,255,255,.04)';for(let y=-st*2+off;y<h;y+=st*2)c.fillRect(0,y,w,st);
  this.trees.forEach(t=>{const yy=((t.y*h*1.4+this.scroll*.95)%(h*1.4))-h*.2,side=t.side?g.x0+g.rw+30+t.o*Math.max(10,g.x0-90):g.x0-30-t.o*Math.max(10,g.x0-90);if(side<-40||side>w+40)return;tree(c,side,yy,26*t.s,t.k)});
  c.fillStyle='rgba(0,0,0,.25)';c.fillRect(g.x0-6,0,g.rw+12,h);
  const road=c.createLinearGradient(g.x0,0,g.x0+g.rw,0);road.addColorStop(0,'#2b2f3a');road.addColorStop(.5,'#3a3f4d');road.addColorStop(1,'#2b2f3a');c.fillStyle=road;c.fillRect(g.x0,0,g.rw,h);
  const ck=28,co=this.scroll%(ck*2);for(let y=-ck*2+co;y<h;y+=ck){const red=Math.round((y-co)/ck)%2===0;c.fillStyle=red?'#e63946':'#f1f1f1';c.fillRect(g.x0-12,y,12,ck);c.fillRect(g.x0+g.rw,y,12,ck)}
  c.fillStyle='rgba(255,255,255,.75)';const dl=46,doff=this.scroll%(dl*2);for(let i=1;i<g.n;i++){const x=g.x0+g.lw*i-3;for(let y=-dl*2+doff;y<h;y+=dl*2)c.fillRect(x,y,6,dl)}
  if(this.q){const gy=lerp(g.gy0,g.carY-g.carH*.2,this.gp);if(gy<h+80)this.gate(c,g,gy)}
  if(this.q&&E2.q&&!E2.q.done&&!this.crossed&&!this.turbo){const far=Math.round((1-this.gp)*300),msg=(this.lane<0?'👈 👉 Elige tu carril':'🚀 Toca otra vez tu carril (o ↑) para acelerar')+' · 🚧 '+far+' m',fs=w<640?13:16;c.font=`700 ${fs}px Inter, sans-serif`;const tw=c.measureText(msg).width+24,yy=g.carY+g.carH*.62+8;c.fillStyle='rgba(0,0,0,.6)';rr(c,w/2-tw/2,yy,tw,fs+14,(fs+14)/2);c.fill();c.fillStyle='#ffd166';c.textAlign='center';c.textBaseline='middle';c.fillText(msg,w/2,yy+(fs+14)/2)}
  if(this.turbo&&!this.crossed){c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=2;for(let i=0;i<14;i++){const x=g.x0+rnd(0,g.rw),y=rnd(0,h);c.beginPath();c.moveTo(x,y);c.lineTo(x,y+rnd(40,90));c.stroke()}}
  car(c,this.cx,g.carY,g.carW,g.carH,this.wob*.25+this.spin*Math.sin(E2.t*30)*.5,this.turbo&&!this.crossed);
  const pr=(E2.prog||0)/10,bx=w-26,by0=E2.top,by1=h-E2.bot-20;if(w>520){c.fillStyle='rgba(0,0,0,.35)';rr(c,bx-7,by0,14,by1-by0,7);c.fill();c.fillStyle='#ffd166';rr(c,bx-7,by1-(by1-by0)*pr,14,(by1-by0)*pr,7);c.fill();c.font='22px sans-serif';c.textAlign='center';c.fillText('🏁',bx,by0-14);c.fillText('🏎️',bx,by1-(by1-by0)*pr)}},
 gate(c,g,gy){const q=this.q,bh=Math.min(64,g.lw*.42);c.fillStyle='rgba(0,0,0,.3)';c.fillRect(g.x0,gy+bh*.55,g.rw,10);
  for(let k=0;k<g.n;k++){const x=g.x0+g.lw*k+6,wd=g.lw-12,col=q.cols[k],sel=this.lane===k;c.save();
   if(this.res&&k===this.res.ans){c.shadowColor='#3ee39f';c.shadowBlur=30}else if(sel){c.shadowColor='#fff';c.shadowBlur=22}
   const gr=c.createLinearGradient(0,gy-bh/2,0,gy+bh/2);gr.addColorStop(0,shade(col,.25));gr.addColorStop(1,shade(col,-.35));c.fillStyle=gr;rr(c,x,gy-bh/2,wd,bh,12);c.fill();c.restore();
   c.lineWidth=sel?5:3;c.strokeStyle=sel?'#fff':'rgba(255,255,255,.55)';rr(c,x,gy-bh/2,wd,bh,12);c.stroke();label(c,q.opts[k],x+wd/2,gy,wd-16,bh-8,Math.round(bh*.46),'#fff','rgba(0,0,0,.5)')}
  c.fillStyle='#ddd';c.fillRect(g.x0-14,gy-bh/2-10,8,bh+30);c.fillRect(g.x0+g.rw+6,gy-bh/2-10,8,bh+30)}};
function tree(c,x,y,r,k){c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(x+6,y+r*.9,r*1.05,r*.45,0,0,TAU);c.fill();const cols=[['#2d9c4f','#1d6b35'],['#3aa856','#24753c'],['#4fb35e','#2c7d40']][k];
 const g=c.createRadialGradient(x-r*.3,y-r*.3,2,x,y,r*1.2);g.addColorStop(0,cols[0]);g.addColorStop(1,cols[1]);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.arc(x+r*.6,y+r*.25,r*.7,0,TAU);c.arc(x-r*.55,y+r*.3,r*.65,0,TAU);c.fill()}
function car(c,x,y,w,h,rot,turbo){c.save();c.translate(x,y);c.rotate(rot);
 c.fillStyle='rgba(0,0,0,.35)';rr(c,-w/2+6,-h/2+10,w,h,w*.3);c.fill();
 if(turbo){const fg=c.createLinearGradient(0,h/2,0,h/2+50);fg.addColorStop(0,'rgba(255,200,80,.95)');fg.addColorStop(1,'rgba(255,80,40,0)');c.fillStyle=fg;[-w*.22,w*.22].forEach(ox=>{c.beginPath();c.moveTo(ox-6,h/2-2);c.lineTo(ox+6,h/2-2);c.lineTo(ox+rnd(-3,3),h/2+rnd(28,50));c.fill()})}
 c.fillStyle='#111';[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{rr(c,a*w/2-(a>0?4:w*.18-4),b*h*.28-h*.1,w*.18,h*.2,4);c.fill()});
 const bg=c.createLinearGradient(-w/2,0,w/2,0);bg.addColorStop(0,'#b5122e');bg.addColorStop(.5,'#ff3b5c');bg.addColorStop(1,'#b5122e');c.fillStyle=bg;rr(c,-w/2+4,-h/2,w-8,h,w*.32);c.fill();
 c.fillStyle='#fff';c.fillRect(-w*.08,-h/2+2,w*.16,h-4);
 const wg=c.createLinearGradient(0,-h*.25,0,h*.1);wg.addColorStop(0,'#9fd8ff');wg.addColorStop(1,'#245a8a');c.fillStyle=wg;rr(c,-w*.32,-h*.22,w*.64,h*.22,8);c.fill();c.fillStyle='#1b2333';rr(c,-w*.3,0,w*.6,h*.2,8);c.fill();
 c.fillStyle='#222';rr(c,-w*.46,h*.4,w*.92,h*.09,4);c.fill();
 c.fillStyle='#fff7c2';c.shadowColor='#fff3a0';c.shadowBlur=16;[-w*.28,w*.28].forEach(ox=>{c.beginPath();c.ellipse(ox,-h/2+6,w*.1,h*.03,0,0,TAU);c.fill()});c.restore()}

/* ========== 3. TOPOS ========== */
GAMES2.topos={
 init(){this.m=[];this.spawnT=0;this.ham={x:-99,y:-99,sw:0}},
 grid(){const w=E2.w,h=E2.h,cols=w<640?2:3,rows=w<640?3:2,top=E2.top+20,bot=h-E2.bot-10,cw=Math.min(w*.92/cols,300),ch=(bot-top)/rows,x0=(w-cw*cols)/2;const out=[];
  for(let r=0;r<rows;r++)for(let k=0;k<cols;k++)out.push({x:x0+cw*(k+.5),y:top+ch*(r+.72),s:Math.min(cw*.36,ch*.36,92)});return out},
 round(q){this.q=q;const G=this.grid();this.m=G.map((g,i)=>({i,k:-1,up:0,st:'idle',t:0,hitT:0}));this.spawnT=0;this.forceAns=true},
 spawn(){const idle=this.m.filter(m=>m.st==='idle');if(!idle.length||E2.q.done)return;const m=idle[Math.floor(Math.random()*idle.length)],n=this.q.opts.length;
  const up=this.m.filter(x=>x.st!=='idle').map(x=>x.k),ans=this.q.ansIdx;let k;
  if((this.forceAns||Math.random()<.4)&&!up.includes(ans))k=ans;else{const o=[...Array(n).keys()].filter(x=>!up.includes(x)&&x!==ans);k=o.length?o[Math.floor(Math.random()*o.length)]:Math.floor(Math.random()*n)}this.forceAns=false;
  m.k=k;m.st='up';m.t=0;m.dur=rnd(1.25,1.7);snd('spawn')},
 hit(x,y){this.ham={x,y,sw:1};if(E2.q.done)return;const G=this.grid();for(const m of this.m){if(m.st==='idle'||m.up<.45||m.hitT)continue;const g=G[m.i];if(Math.abs(x-g.x)<g.s*1.25&&y>g.y-g.s*2.6&&y<g.y+g.s*.4){m.hitT=E2.t;snd('bonk');E2.pick(m.k);return}}snd('bonk')},
 result(pick,ans,ok){const G=this.grid(),m=this.m.find(m=>m.hitT&&m.k===pick)||this.m.find(m=>m.k===pick&&m.st!=='idle');if(m){const g=G[m.i];
  if(ok){E2.burst(g.x,g.y-g.s,['#ffd166','#3ee39f','#fff'],50,{max:480,sh:'s'});E2.float(g.x,g.y-g.s*1.8,'¡Atrapado! ✔','#3ee39f',36)}else{E2.burst(g.x,g.y-g.s,['#ff6b6b','#fff'],30);E2.float(g.x,g.y-g.s*1.8,'✖','#ff6b6b',54);E2.shake=.35}}
  if(!ok){this.m.forEach(x=>{if(x.k===ans&&x.st!=='idle')x.reveal=1})}},
 update(dt){const live=this.q&&!E2.q.done;if(live){this.spawnT-=dt;const active=this.m.filter(m=>m.st!=='idle').length,maxA=Math.min(this.m.length-1,this.q.opts.length+1);if(this.spawnT<=0&&active<maxA){this.spawn();this.spawnT=rnd(.35,.6)}
   if(!this.m.some(m=>m.st!=='idle'&&m.k===this.q.ansIdx)&&this.spawnT>.2)this.forceAns=true}
  this.m.forEach(m=>{if(m.st==='up'){m.t+=dt;m.up=Math.min(1,m.up+dt*6);if(m.t>m.dur&&!m.hitT)m.st='down';if(m.hitT&&E2.t-m.hitT>.55)m.st='down'}else if(m.st==='down'){m.up=Math.max(0,m.up-dt*5);if(m.up<=0){m.st='idle';m.hitT=0;m.k=-1;m.reveal=0}}
   if(!live&&m.st==='up'&&!m.hitT&&!m.reveal&&m.t>.2)m.st='down'});this.ham.sw=Math.max(0,this.ham.sw-dt*4)},
 draw(c,w,h){const sky=c.createLinearGradient(0,0,0,h*.4);sky.addColorStop(0,'#1d2b64');sky.addColorStop(1,'#3e5f9e');c.fillStyle=sky;c.fillRect(0,0,w,h);
  c.fillStyle='#24345f';for(let i=0;i<9;i++){const bw=w/9;const bh=h*(.12+((i*37)%5)*.03);c.fillRect(i*bw,E2.top-bh+30,bw-6,bh);c.fillStyle='rgba(255,226,122,.55)';for(let wy=0;wy<4;wy++)for(let wx=0;wx<3;wx++)if((i+wx+wy)%3)c.fillRect(i*bw+8+wx*(bw-20)/3,E2.top-bh+40+wy*14,6,7);c.fillStyle='#24345f'}
  const gr=c.createLinearGradient(0,E2.top,0,h);gr.addColorStop(0,'#4caf50');gr.addColorStop(1,'#2e7d32');c.fillStyle=gr;c.fillRect(0,E2.top+28,w,h);
  c.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<40;i++){const x=(i*97)%w,y=E2.top+40+((i*53)%(h-E2.top-40));c.fillRect(x,y,3,9)}
  const G=this.grid();G.forEach((g,i)=>{const m=this.m[i]||{up:0,st:'idle'};
   c.fillStyle='#5d3a1a';c.beginPath();c.ellipse(g.x,g.y,g.s*1.15,g.s*.42,0,0,TAU);c.fill();c.fillStyle='#1a0f06';c.beginPath();c.ellipse(g.x,g.y,g.s*.95,g.s*.32,0,0,TAU);c.fill();
   if(m.up>0&&m.k>=0){c.save();c.beginPath();c.rect(g.x-g.s*2,g.y-g.s*4,g.s*4,g.s*4);c.clip();const yy=g.y+g.s*1.6-ez.back(m.up)*g.s*1.75;mole(c,g.x,yy,g.s,!!m.hitT,this.q?this.q.opts[m.k]:'',this.q?this.q.cols[m.k]:0x888888,m.reveal);c.restore()}
   c.fillStyle='#6b4423';c.beginPath();c.ellipse(g.x,g.y+g.s*.18,g.s*1.2,g.s*.3,0,0,Math.PI);c.fill()});
  const H=this.ham,px=E2.ptr.x,py=E2.ptr.y;if(px>0){c.save();c.translate(px+14,py+10);c.rotate(-.6+H.sw*1.1);c.fillStyle='#8d5a2b';rr(c,-5,0,10,62,4);c.fill();const hg=c.createLinearGradient(-26,-22,26,-2);hg.addColorStop(0,'#c0c6d0');hg.addColorStop(1,'#6b7280');c.fillStyle=hg;rr(c,-28,-22,56,26,6);c.fill();c.restore()}}};
function mole(c,x,y,s,hit,txt,col,reveal){const sw=Math.min(s*3.2,260),sh=s*.95,sy=y-s*1.75;
 c.fillStyle='#7a5230';c.fillRect(x-3,sy+sh/2,6,s*.9);
 c.save();if(reveal){c.shadowColor='#3ee39f';c.shadowBlur=30}const sg=c.createLinearGradient(0,sy-sh/2,0,sy+sh/2);sg.addColorStop(0,shade(col,.15));sg.addColorStop(1,shade(col,-.4));c.fillStyle=sg;rr(c,x-sw/2,sy-sh/2,sw,sh,12);c.fill();c.restore();
 c.lineWidth=3;c.strokeStyle='rgba(255,255,255,.8)';rr(c,x-sw/2,sy-sh/2,sw,sh,12);c.stroke();label(c,txt,x,sy,sw-16,sh-8,Math.round(s*.42),'#fff','rgba(0,0,0,.5)');
 const bg=c.createRadialGradient(x-s*.3,y-s*.3,2,x,y,s*1.1);bg.addColorStop(0,'#a87b52');bg.addColorStop(1,'#6e4a2c');c.fillStyle=bg;c.beginPath();c.ellipse(x,y+s*.2,s*.85,s*1.05,0,0,TAU);c.fill();
 c.fillStyle='#2b2b3a';c.beginPath();c.ellipse(x,y-s*.35,s*.86,s*.62,0,Math.PI,TAU);c.fill();
 c.fillStyle='#e8c9a6';c.beginPath();c.ellipse(x,y+s*.25,s*.5,s*.42,0,0,TAU);c.fill();
 if(hit){c.strokeStyle='#222';c.lineWidth=3;[[-.3],[.3]].forEach(([o])=>{c.beginPath();c.moveTo(x+o*s-6,y-s*.12-6);c.lineTo(x+o*s+6,y-s*.12+6);c.moveTo(x+o*s+6,y-s*.12-6);c.lineTo(x+o*s-6,y-s*.12+6);c.stroke()});
  c.fillStyle='#ffd166';for(let i=0;i<3;i++){const a=E2.t*5+i*TAU/3;c.save();c.translate(x+Math.cos(a)*s*.7,y-s*.8+Math.sin(a)*s*.15);star(c,0,0,7,3);c.fill();c.restore()}}
 else{c.fillStyle='#111';rr(c,x-s*.62,y-s*.28,s*.5,s*.26,6);c.fill();rr(c,x+s*.12,y-s*.28,s*.5,s*.26,6);c.fill();c.fillRect(x-s*.12,y-s*.2,s*.24,4);c.fillStyle='rgba(255,255,255,.5)';c.fillRect(x-s*.55,y-s*.24,s*.15,4)}
 c.fillStyle='#ff7eb6';c.beginPath();c.ellipse(x,y+s*.08,s*.14,s*.1,0,0,TAU);c.fill();c.fillStyle='#fff';c.fillRect(x-s*.1,y+s*.3,s*.09,s*.13);c.fillRect(x+s*.01,y+s*.3,s*.09,s*.13);
 c.fillStyle='#8a5e38';c.beginPath();c.ellipse(x-s*.75,y+s*.55,s*.22,s*.14,0,0,TAU);c.ellipse(x+s*.75,y+s*.55,s*.22,s*.14,0,0,TAU);c.fill()}

/* ========== 4. PENALES ========== */
GAMES2.penal={
 init(){this.crowd=Array.from({length:260},()=>({x:Math.random(),y:Math.random(),c:['#ff6b6b','#4cc9f0','#ffd166','#3ee39f','#b197fc','#fff'][Math.floor(Math.random()*6)],p:rnd(0,TAU)}));this.ball=null;this.keeper={x:0,dive:0,dir:0};this.net=0;this.goals=0},
 geo(){const w=E2.w,h=E2.h,gw=Math.min(w*.92,980),gh=Math.min(gw*(w<640?.56:.44),(h-E2.top-E2.bot)*.72),gx=(w-gw)/2,gy=E2.top+Math.max(10,(h-E2.top-E2.bot)*.06);return{w,h,gw,gh,gx,gy,bx:w/2,by:h-E2.bot-Math.min(60,h*.08),br:Math.min(26,gw*.045)}},
 spots(n){const g=this.geo(),P=n===2?[[.25,.5],[.75,.5]]:n===3?[[.2,.32],[.8,.32],[.5,.72]]:[[.22,.3],[.78,.3],[.22,.72],[.78,.72]];return P.map(([a,b])=>({x:g.gx+g.gw*a,y:g.gy+g.gh*b,r:Math.min(g.gw*.11,g.gh*(n===4?.2:.24))}))},
 round(q){this.q=q;this.ball=null;this.keeper={x:0,dive:0,dir:0,save:false};this.res=null;snd('whistle')},
 hit(x,y){if(E2.q.done||this.ball)return;const S=this.spots(this.q.opts.length);for(let k=0;k<S.length;k++){const s=S[k];if(Math.hypot(x-s.x,(y-s.y)*1.2)<s.r*1.25){this.shoot(k);return}}},
 shoot(k){const g=this.geo(),S=this.spots(this.q.opts.length);this.ball={k,t:0,from:{x:g.bx,y:g.by},to:{x:S[k].x,y:S[k].y},curve:rnd(-1,1)*g.gw*.12};snd('kick');E2.pick(k)},
 result(pick,ans,ok){const g=this.geo(),S=this.spots(this.q.opts.length);this.res={ok,ans,t:E2.t};if(!this.ball&&pick>=0)this.ball={k:pick,t:0,from:{x:g.bx,y:g.by},to:{x:S[pick].x,y:S[pick].y},curve:0};
  const tgt=pick>=0?S[pick]:null;if(ok){this.keeper.dir=tgt&&tgt.x<g.w/2?1:-1;this.keeper.save=false}else{this.keeper.dir=tgt?(tgt.x<g.w/2?-1:1):0;this.keeper.save=true;this.keeper.tx=tgt}this.keeper.dive=.001},
 update(dt){const K=this.keeper;if(this.ball)this.ball.t=Math.min(1,this.ball.t+dt*2.4);if(K.dive>0)K.dive=Math.min(1,K.dive+dt*3);
  if(this.res&&this.ball&&this.ball.t>=1&&!this.res.fx){this.res.fx=1;const b=this.ball.to;if(this.res.ok){this.net=1;this.goals++;snd('crowd');E2.burst(b.x,b.y,['#fff','#ffd166','#3ee39f','#4cc9f0'],80,{max:620,up:240});E2.float(this.geo().w/2,this.geo().gy+this.geo().gh*.5,'¡GOOOL! ⚽','#ffd166',64)}
   else{E2.float(this.geo().w/2,this.geo().gy+this.geo().gh*.5,'¡ATAJADA! 🧤','#ff6b6b',54);E2.shake=.4}}this.net=Math.max(0,this.net-dt*1.5)},
 draw(c,w,h){const g=this.geo();const sky=c.createLinearGradient(0,0,0,g.gy+g.gh);sky.addColorStop(0,'#050b1f');sky.addColorStop(1,'#12204a');c.fillStyle=sky;c.fillRect(0,0,w,h);
  [[w*.08,h*.06],[w*.92,h*.06]].forEach(([x,y])=>{const lg=c.createRadialGradient(x,y,0,x,y,w*.35);lg.addColorStop(0,'rgba(255,255,230,.55)');lg.addColorStop(1,'rgba(255,255,230,0)');c.fillStyle=lg;c.fillRect(0,0,w,h);c.fillStyle='#fffde8';rr(c,x-22,y-10,44,20,4);c.fill()});
  const cy0=g.gy-g.gh*.55,cy1=g.gy+g.gh*.35;c.fillStyle='#0d1530';c.fillRect(0,cy0,w,cy1-cy0);this.crowd.forEach(p=>{const jump=this.net>0?Math.abs(Math.sin(E2.t*14+p.p))*6*this.net:Math.sin(E2.t*2+p.p)*1.2;c.fillStyle=p.c;c.globalAlpha=.75;c.beginPath();c.arc(p.x*w,cy0+p.y*(cy1-cy0)-jump,3.2,0,TAU);c.fill()});c.globalAlpha=1;
  c.fillStyle='#1e3a8a';c.fillRect(0,cy1-14,w,14);c.fillStyle='#fff';c.font='800 11px Sora, sans-serif';c.textAlign='center';for(let x=60;x<w;x+=220)c.fillText('VIBECODING · CLASE EN VIVO',x,cy1-4);
  const fy=cy1,fg=c.createLinearGradient(0,fy,0,h);fg.addColorStop(0,'#2e8b3e');fg.addColorStop(1,'#1b5e28');c.fillStyle=fg;c.fillRect(0,fy,w,h-fy);
  for(let i=0;i<8;i++){if(i%2)continue;const y0=fy+(h-fy)*(i/8)**1.3,y1=fy+(h-fy)*((i+1)/8)**1.3;c.fillStyle='rgba(255,255,255,.05)';c.fillRect(0,y0,w,y1-y0)}
  c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=3;c.beginPath();c.moveTo(g.gx-g.gw*.25,g.gy+g.gh);c.lineTo(g.gx-g.gw*.4,h-E2.bot+10);c.moveTo(g.gx+g.gw*1.25,g.gy+g.gh);c.lineTo(g.gx+g.gw*1.4,h-E2.bot+10);c.moveTo(0,g.gy+g.gh);c.lineTo(w,g.gy+g.gh);c.stroke();
  c.fillStyle='#fff';c.beginPath();c.ellipse(g.bx,g.by+4,5,3,0,0,TAU);c.fill();
  c.save();c.strokeStyle='rgba(255,255,255,.28)';c.lineWidth=1;const bulge=this.net*14;for(let i=0;i<=16;i++){const x=g.gx+g.gw*i/16;c.beginPath();c.moveTo(x,g.gy);c.quadraticCurveTo(x,g.gy+g.gh/2+bulge,x,g.gy+g.gh);c.stroke()}for(let j=0;j<=8;j++){const y=g.gy+g.gh*j/8;c.beginPath();c.moveTo(g.gx,y);c.quadraticCurveTo(g.w/2,y-bulge*.6,g.gx+g.gw,y);c.stroke()}c.restore();
  c.fillStyle='rgba(0,0,0,.25)';c.fillRect(g.gx,g.gy+g.gh,g.gw,10);c.fillStyle='#f4f6fa';c.fillRect(g.gx-9,g.gy-9,g.gw+18,10);c.fillRect(g.gx-9,g.gy-9,10,g.gh+9);c.fillRect(g.gx+g.gw-1,g.gy-9,10,g.gh+9);
  if(this.q){const S=this.spots(this.q.opts.length);S.forEach((s,k)=>{const col=this.q.cols[k],rev=this.res&&!this.res.ok&&k===this.res.ans,pulse=1+Math.sin(E2.t*4+k)*.03;c.save();c.translate(s.x,s.y);c.scale(pulse,pulse);
    if(rev){c.shadowColor='#3ee39f';c.shadowBlur=36}[[1,hx(col)],[.72,'#fff'],[.46,hx(col)]].forEach(([f,cl])=>{c.fillStyle=cl;c.globalAlpha=.9;c.beginPath();c.arc(0,0,s.r*f,0,TAU);c.fill()});c.globalAlpha=1;c.restore();
    const lw=Math.min(s.r*2.6,g.gw*.42),lh=Math.min(52,s.r*.9);c.fillStyle='rgba(8,12,28,.85)';rr(c,s.x-lw/2,s.y-lh/2,lw,lh,10);c.fill();c.lineWidth=3;c.strokeStyle=hx(col);rr(c,s.x-lw/2,s.y-lh/2,lw,lh,10);c.stroke();label(c,this.q.opts[k],s.x,s.y,lw-12,lh-6,Math.round(lh*.5),'#fff',null)})}
  const K=this.keeper,kh=g.gh*.62,kw=kh*.42,kx0=g.w/2+Math.sin(E2.t*2.2)*g.gw*.12*(K.dive?0:1);let kx=kx0,ky=g.gy+g.gh-kh*.5,ang=0;
  if(K.dive){const d=ez.out(K.dive);const tx=K.save&&K.tx?K.tx.x:g.w/2+K.dir*g.gw*.33;kx=lerp(kx0,tx,d);ky=lerp(ky,K.save&&K.tx?K.tx.y:g.gy+g.gh*.45,d);ang=K.dir*d*1.2}keeper(c,kx,ky,kw,kh,ang);
  if(this.ball){const b=this.ball,t=ez.out(b.t),bx=lerp(b.from.x,b.to.x,t)+Math.sin(t*Math.PI)*b.curve,by=lerp(b.from.y,b.to.y,t)-Math.sin(t*Math.PI)*g.gh*.25,sc=lerp(1,.55,t);ball(c,bx,by,g.br*sc,E2.t*14)}else ball(c,g.bx,g.by-g.br,g.br,0);
  c.fillStyle='rgba(0,0,0,.55)';rr(c,14,g.gy+g.gh+18,150,40,10);c.fill();c.fillStyle='#ffd166';c.font='800 18px Sora, sans-serif';c.textAlign='left';c.fillText('⚽ Goles: '+(E2.prog||0),26,g.gy+g.gh+44)}};
function keeper(c,x,y,w,h,a){c.save();c.translate(x,y);c.rotate(a);c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(0,h*.52,w*.7,h*.06,0,0,TAU);c.fill();
 c.fillStyle='#111827';c.fillRect(-w*.32,h*.12,w*.26,h*.38);c.fillRect(w*.06,h*.12,w*.26,h*.38);
 const jg=c.createLinearGradient(-w/2,0,w/2,0);jg.addColorStop(0,'#f59e0b');jg.addColorStop(1,'#facc15');c.fillStyle=jg;rr(c,-w/2,-h*.25,w,h*.42,w*.18);c.fill();c.fillStyle='#111';c.font=`900 ${h*.16}px Sora`;c.textAlign='center';c.textBaseline='middle';c.fillText('1',0,-h*.05);
 c.strokeStyle='#facc15';c.lineWidth=w*.2;c.lineCap='round';c.beginPath();c.moveTo(-w*.45,-h*.18);c.lineTo(-w*.95,-h*.42);c.moveTo(w*.45,-h*.18);c.lineTo(w*.95,-h*.42);c.stroke();
 c.fillStyle='#fff';[-1,1].forEach(s=>{c.beginPath();c.arc(s*w*.98,-h*.45,w*.16,0,TAU);c.fill()});
 c.fillStyle='#c68642';c.beginPath();c.arc(0,-h*.38,w*.24,0,TAU);c.fill();c.fillStyle='#1f2937';c.beginPath();c.arc(0,-h*.43,w*.24,Math.PI,TAU);c.fill();c.restore()}
function ball(c,x,y,r,rot){c.save();c.translate(x,y);c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(4,r*.9,r*.9,r*.3,0,0,TAU);c.fill();const g=c.createRadialGradient(-r*.35,-r*.35,r*.1,0,0,r);g.addColorStop(0,'#fff');g.addColorStop(1,'#cfd6e0');c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,TAU);c.fill();
 c.rotate(rot);c.fillStyle='#1b1f2a';for(let i=0;i<5;i++){const a=i*TAU/5;c.beginPath();for(let j=0;j<5;j++){const b=a+j*TAU/5;c.lineTo(Math.cos(a)*r*.62+Math.cos(b)*r*.2,Math.sin(a)*r*.62+Math.sin(b)*r*.2)}c.fill()}c.beginPath();for(let j=0;j<5;j++){const b=j*TAU/5;c.lineTo(Math.cos(b)*r*.25,Math.sin(b)*r*.25)}c.fill();c.restore()}

/* ========== 5. CORTE NINJA ========== */
GAMES2.ninja={
 init(){this.cards=[];this.halves=[];this.trail=[];this.drag=false;this.queue=[];this.qT=0;this.q=null;this.res=null;
  this.petals=Array.from({length:28},()=>({x:rnd(0,1),y:rnd(0,1),s:rnd(.6,1.3),v:rnd(.04,.09),p:rnd(0,TAU)}));
  this.stalks=Array.from({length:7},(_,i)=>({side:i%2,off:rnd(0,.09),wd:rnd(10,18),ph:rnd(0,TAU)}))},
 dims(){const w=E2.w,cw=w<640?clamp(w*.25,92,140):clamp(w*.14,124,210);return{cw,ch:cw*.6}},
 cols(){const{cw}=this.dims(),n=this.q?this.q.opts.length:4;return clamp(Math.floor(E2.w*.86/(cw*(E2.w<640?1.05:1.22))),1,n)},
 round(q){this.q=q;this.halves=[];this.res=null;const ord=[...q.opts.keys()].sort(()=>Math.random()-.5),nc=this.cols();this.cards=q.opts.map((_,k)=>({k,live:false,cut:false,col:ord.indexOf(k)%nc,re:E2.t+.1+ord.indexOf(k)*.6}))},
 launch(k,center){const{cw,ch}=this.dims(),w=E2.w,h=E2.h,g=h*.72,nc=this.cols(),cc=this.cards.find(c=>c.k===k),col=cc?cc.col%nc:0,cwid=w*.86/nc,cx=w*.07+cwid*(col+.5),pMin=E2.top+ch*.75,pMax=Math.max(pMin+10,h*.52),peak=center?lerp(pMin,pMax,.4):rnd(pMin,pMax),y0=h+ch,vy=-Math.sqrt(2*g*(y0-peak)),
  x=center?w/2:cx+rnd(-.05,.05)*cwid,tf=2*-vy/g,xe=clamp(x+rnd(-.08,.08)*cwid,cw*.55,w-cw*.55);
  let c=this.cards.find(c=>c.k===k);if(!c){c={k};this.cards.push(c)}Object.assign(c,{x,y:y0,vx:center?0:(xe-x)/tf,vy,g,rot:rnd(-.14,.14),vr:center?0:rnd(-.3,.3),live:true,cut:false,glow:0,freeze:0});snd('launch');return c},
 local(c,x,y){const{cw,ch}=this.dims(),dx=x-c.x,dy=y-c.y,co=Math.cos(-c.rot),si=Math.sin(-c.rot),lx=dx*co-dy*si,ly=dx*si+dy*co;return Math.abs(lx)<cw/2+10&&Math.abs(ly)<ch/2+10},
 seg(x1,y1,x2,y2){if(!E2.q||E2.q.done)return;const n=Math.max(1,Math.ceil(Math.hypot(x2-x1,y2-y1)/7));
  for(const c of this.cards){if(!c.live||c.cut||c.glow)continue;for(let i=0;i<=n;i++){const t=i/n;if(this.local(c,lerp(x1,x2,t),lerp(y1,y2,t))){this.slice(c,x1===x2&&y1===y2?rnd(-.7,.7):Math.atan2(y2-y1,x2-x1));E2.pick(c.k);return}}}},
 slice(c,ang){c.cut=true;c.live=false;const nx=-Math.sin(ang),ny=Math.cos(ang);
  [-1,1].forEach(s=>this.halves.push({k:c.k,s,rel:ang-c.rot,x:c.x,y:c.y,vx:c.vx*.5+nx*s*190,vy:Math.min(c.vy,0)*.3+ny*s*190-120,rot:c.rot,vr:s*rnd(2.5,4.5),g:c.g}));
  const col=this.q.cols[c.k];E2.burst(c.x,c.y,[hx(col),shade(col,.5),'#fff'],38,{max:520,g:900,s1:3,s2:9,sh:'c'});this.flash={x:c.x,y:c.y,a:ang,t:E2.t};snd('slash')},
 sliceK(k){if(!E2.q||E2.q.done)return;const c=this.cards.find(c=>c.k===k&&c.live&&c.y<E2.h);if(c)this.slice(c,rnd(-.7,.7));E2.pick(k)},
 hit(x,y){this.drag=true;this.trail=[{x,y,t:E2.t}];this.seg(x,y,x,y)},
 move(x,y){if(!this.drag)return;const p=this.trail[this.trail.length-1];this.trail.push({x,y,t:E2.t});if(p)this.seg(p.x,p.y,x,y)},
 up(){this.drag=false},
 result(pick,ans,ok){this.res={ok,t:E2.t};const c=this.cards.find(c=>c.k===pick);
  if(ok){if(c){E2.burst(c.x,c.y,['#ffd166','#3ee39f','#fff','#4cc9f0'],60,{max:600,up:220,sh:'s'});E2.float(c.x,c.y-40,'¡Corte perfecto! ⚔️','#3ee39f',40)}}
  else{if(c){E2.burst(c.x,c.y,['#555','#888','#ff6b6b','#222'],50,{max:380,g:-60,s1:8,s2:18,sh:'c'});E2.float(c.x,c.y-30,'💥 ✖','#ff6b6b',50)}E2.shake=.45;snd('boom');
   let a=this.cards.find(x=>x.k===ans&&x.live&&x.y<E2.h-20&&x.y>0);if(!a)a=this.launch(ans,true);a.glow=1;a.freeze=E2.t+(a.vy<0?.5:0)}},
 progress(n){this.cuts=n},
 update(dt){const w=E2.w,h=E2.h;this.petals.forEach(p=>{p.y+=p.v*dt;p.x+=Math.sin(E2.t+p.p)*.02*dt+.01*dt;if(p.y>1.05){p.y=-.05;p.x=rnd(0,1)}if(p.x>1.05)p.x=-.05});
  const live=this.q&&E2.q&&!E2.q.done;
  if(live){this.cards.forEach(c=>{if(!c.live&&!c.cut&&c.re&&E2.t>c.re&&!this.cards.some(o=>o!==c&&o.live&&o.col===c.col)){c.re=0;this.launch(c.k)}})}
  this.cards.forEach(c=>{if(!c.live)return;if(c.freeze&&c.glow){if(c.vy<0||E2.t<c.freeze){c.vy+=c.g*dt;c.y+=c.vy*dt;c.x+=c.vx*dt;if(c.vy>=0){c.vy=0;c.vx=0;c.freeze=E2.t;c.g=0}}c.rot*=.95;return}
   c.vy+=c.g*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.rot+=c.vr*dt;if(c.vy>0&&c.y>h+this.dims().ch){c.live=false;c.re=E2.t+rnd(.25,.7)}});
  this.halves=this.halves.filter(p=>{p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;return p.y<h+200});
  this.trail=this.trail.filter(p=>E2.t-p.t<.22)},
 card(c,x,y,rot,k,glow){const{cw,ch}=this.dims(),col=this.q.cols[k];c.save();c.translate(x,y);c.rotate(rot);
  if(glow){c.shadowColor='#3ee39f';c.shadowBlur=50*glow+10*Math.sin(E2.t*8)}else{c.shadowColor=hx(col);c.shadowBlur=22}
  rr(c,-cw/2,-ch/2,cw,ch,ch*.22);const g=c.createLinearGradient(0,-ch/2,0,ch/2);g.addColorStop(0,'#26304f');g.addColorStop(1,'#0b1020');c.fillStyle=g;c.fill();c.shadowBlur=0;
  c.lineWidth=glow?6:4;c.strokeStyle=glow?'#3ee39f':hx(col);c.stroke();
  c.save();rr(c,-cw/2,-ch/2,cw,ch,ch*.22);c.clip();const b=c.createLinearGradient(0,-ch/2,0,0);b.addColorStop(0,shade(col,0).replace('rgb','rgba').replace(')',',.45)'));b.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=b;c.fillRect(-cw/2,-ch/2,cw,ch/2);
  c.fillStyle='rgba(255,255,255,.12)';c.beginPath();c.moveTo(-cw/2,-ch/2);c.lineTo(cw*.1,-ch/2);c.lineTo(-cw*.2,ch/2);c.lineTo(-cw/2,ch/2);c.fill();c.restore();
  label(c,this.q.opts[k],0,2,cw*.86,ch*.82,Math.round(ch*.36),'#fff','rgba(0,0,0,.6)');c.restore()},
 draw(c,w,h){const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#070420');sky.addColorStop(.55,'#24104a');sky.addColorStop(1,'#5a1846');c.fillStyle=sky;c.fillRect(0,0,w,h);
  const mx=w*.76,my=Math.max(E2.top*.75,h*.3),mr=Math.min(w,h)*.14,mg=c.createRadialGradient(mx,my,mr*.6,mx,my,mr*2.6);mg.addColorStop(0,'rgba(255,214,230,.35)');mg.addColorStop(1,'rgba(255,214,230,0)');c.fillStyle=mg;c.fillRect(0,0,w,h);
  const mf=c.createRadialGradient(mx-mr*.3,my-mr*.3,mr*.1,mx,my,mr);mf.addColorStop(0,'#fff6f0');mf.addColorStop(1,'#f3c6d6');c.fillStyle=mf;c.beginPath();c.arc(mx,my,mr,0,TAU);c.fill();
  c.fillStyle='rgba(190,120,150,.35)';[[.3,-.2,.18],[-.35,.25,.12],[.1,.4,.09]].forEach(([a,b,r])=>{c.beginPath();c.arc(mx+a*mr,my+b*mr,r*mr,0,TAU);c.fill()});
  hills(c,w,h,h*.72,'#2a1747','#1a0f33',.0009,1);hills(c,w,h,h*.84,'#160c2c','#0c0820',.0014,3);
  this.stalks.forEach((s,i)=>{const x=s.side?w*(1-s.off)-i*6:w*s.off+i*6,sw=Math.sin(E2.t*.8+s.ph)*6;c.fillStyle='#0a0c16';for(let y=h;y>-20;y-=46){c.fillRect(x+sw*(1-y/h),y-44,s.wd,42)}
   c.fillStyle='#0d1220';for(let j=0;j<4;j++){const ly=h*(.15+j*.2),lx=x+sw*(1-ly/h)+s.wd/2,dir=(j+s.side)%2?1:-1;c.beginPath();c.ellipse(lx+dir*28,ly,32,7,dir*.4,0,TAU);c.fill()}});
  c.fillStyle='rgba(255,170,200,.85)';this.petals.forEach(p=>{c.save();c.translate(p.x*w,p.y*h);c.rotate(E2.t*1.5+p.p);c.beginPath();c.ellipse(0,0,6*p.s,3.4*p.s,0,0,TAU);c.fill();c.restore()});
  if(this.q){this.cards.forEach(cd=>{if(cd.live&&!cd.cut)this.card(c,cd.x,cd.y,cd.rot,cd.k,cd.glow)});
   const{cw,ch}=this.dims();this.halves.forEach(p=>{c.save();c.translate(p.x,p.y);c.rotate(p.rot);c.rotate(p.rel);c.beginPath();c.rect(-cw,p.s>0?0:-cw,cw*2,cw);c.clip();c.rotate(-p.rel);this.card(c,0,0,0,p.k,0);c.restore()})}
  if(this.flash&&E2.t-this.flash.t<.25){const f=this.flash,a=1-(E2.t-f.t)/.25,L=Math.max(w,h)*.35;c.save();c.translate(f.x,f.y);c.rotate(f.a);c.shadowColor='#bff7ff';c.shadowBlur=30;c.strokeStyle=`rgba(255,255,255,${a})`;c.lineWidth=6*a+1;c.beginPath();c.moveTo(-L*a,0);c.lineTo(L*a,0);c.stroke();c.restore()}
  const T=this.trail;if(T.length>1){c.save();c.lineCap='round';c.shadowColor='#7df9ff';c.shadowBlur=20;for(let i=1;i<T.length;i++){const a=1-(E2.t-T[i].t)/.22;c.strokeStyle=`rgba(225,252,255,${a})`;c.lineWidth=2+12*(i/T.length)*a;c.beginPath();c.moveTo(T[i-1].x,T[i-1].y);c.lineTo(T[i].x,T[i].y);c.stroke()}c.restore()}
  const py=h-E2.bot-58;c.fillStyle='rgba(0,0,0,.5)';rr(c,14,py,156,40,10);c.fill();c.fillStyle='#ffd166';c.font='800 18px Sora, sans-serif';c.textAlign='left';c.textBaseline='alphabetic';c.fillText('⚔️ Cortes: '+(E2.prog||0),26,py+27)}};

/* ========== 6. CACERÍA DE CARPETAS (patos) ========== */
GAMES2.patos={
 cursor:'none',
 init(){this.d=[];this.q=null;this.shot=null;this.recoil=0;this.rings=[];this.aim={x:E2.w/2,y:E2.h*.45};
  this.reeds=Array.from({length:34},(_,i)=>({x:i/33+rnd(-.012,.012),h:rnd(.55,1),ph:rnd(0,TAU),cat:Math.random()<.55}));
  this.clouds=Array.from({length:5},()=>({x:rnd(0,1),y:rnd(.05,.35),s:rnd(.7,1.3),v:rnd(.004,.01)}))},
 S(){return E2.w<640?24:clamp(Math.min(E2.w,E2.h)*.05,30,42)},
 lakeY(){return E2.h-E2.bot-(E2.w<640?40:Math.min(80,E2.h*.1))},
 zones(n){const w=E2.w,wide=w>=900,cols=wide?n:Math.min(2,n),rows=Math.ceil(n/cols),y0=E2.top+6,y1=this.lakeY()-(w<640?52:92),Z=[];
  for(let i=0;i<n;i++){const r=Math.floor(i/cols),c=i%cols,inRow=Math.min(cols,n-r*cols),cw=w*.94/inRow,x0=w*.03+cw*c+(cols-inRow)*0;Z.push({x0:w*.03+(w*.94-cw*inRow)/2+cw*c,x1:w*.03+(w*.94-cw*inRow)/2+cw*(c+1),y0:lerp(y0,y1,r/rows),y1:lerp(y0,y1,(r+1)/rows)})}return Z},
 dims(){const s=this.S();return{s,bw:s*4.7,bh:s*1.45}},
 round(q){this.q=q;const n=q.opts.length,ord=[...Array(n).keys()].sort(()=>Math.random()-.5);
  this.d=q.opts.map((l,k)=>({k,z:ord[k],ph:rnd(0,TAU),ph2:rnd(0,TAU),sp:rnd(.9,1.25),st:'fly',en:-ord[k]*.18,glow:0,ax:0,ay:0,vy:0,rot:0,fx:0,fy:0}));this.shot=null;snd('quack')},
 pos(d){const{s,bw,bh}=this.dims(),Z=this.zones(this.d.length)[d.z],sp=d.glow?.35:1,
  xr=Math.max(0,(Z.x1-Z.x0-bw)/2-6),yr=Math.max(0,(Z.y1-Z.y0-s*1.3-bh-s*.9)/2),cx=(Z.x0+Z.x1)/2,cy=Z.y0+s*.9+yr;
  if(d.tt==null)d.tt=0;const x=cx+xr*Math.sin(d.tt*d.sp+d.ph),y=cy+yr*Math.sin(d.tt*d.sp*1.6+d.ph2),dir=Math.cos(d.tt*d.sp+d.ph)>=0?1:-1;
  const e=ez.out(clamp(d.en,0,1));return{x,y:lerp(this.lakeY()+s*2,y,e),dir,s}},
 fire(x,y){this.shot={x,y,t:E2.t};this.recoil=1;snd('shot');this.rings.push({x,y,t:E2.t})},
 test(x,y){const{s,bw,bh}=this.dims();for(let i=this.d.length-1;i>=0;i--){const d=this.d[i];if(d.st!=='fly'||d.en<.6)continue;const p=this.pos(d);
  if(Math.hypot(x-p.x,y-p.y)<s*1.5||(Math.abs(x-p.x)<bw/2+6&&y>p.y+s*.7&&y<p.y+s*1.3+bh+6))return d}return null},
 off(){return E2.w<640?70:50},
 hit(x,y){if(E2.ptype==='mouse'){this.aim={x,y};this.shoot()}else{this.touch=true;this.aim={x,y:y-this.off()}}},
 move(x,y){if(this.touch)this.aim={x,y:y-this.off()}},
 up(){if(this.touch){this.touch=false;this.shoot()}},
 shoot(){const{x,y}=this.aim;this.fire(x,y);if(!E2.q||E2.q.done)return;const d=this.test(x,y);if(d)E2.pick(d.k)},
 shootK(k){if(!E2.q||E2.q.done)return;const d=this.d.find(d=>d.k===k&&d.st==='fly');if(d){const p=this.pos(d);this.aim={x:p.x,y:p.y};this.fire(p.x,p.y)}E2.pick(k)},
 result(pick,ans,ok){const d=this.d.find(d=>d.k===pick);if(d){const p=this.pos(d);
   if(ok){d.st='fall';d.fx=p.x;d.fy=p.y;d.vy=-220;d.dir=p.dir;E2.burst(p.x,p.y,['#fff','#e8d9c4','#a77a55','#1f8a5b'],46,{max:420,g:260,s1:4,s2:10,sh:'r'});E2.burst(p.x,p.y,['#ffd166','#3ee39f','#fff'],40,{max:560,up:200,sh:'s'});E2.float(p.x,p.y-p.s*1.6,'¡En el blanco! 🎯','#3ee39f',38)}
   else{d.st='away';d.ax=p.x;d.ay=p.y;d.dir=p.dir;E2.burst(p.x,p.y,['#666','#999','#ff6b6b'],34,{max:300,g:-80,s1:8,s2:16,sh:'c'});E2.float(p.x,p.y-p.s*1.6,'✖ ¡Cuac!','#ff6b6b',42);E2.shake=.35}}
  this.d.forEach(o=>{if(o===d||o.st!=='fly')return;if(!ok&&o.k===ans){o.glow=1;return}setTimeout(()=>{if(o.st==='fly'){const p=this.pos(o);o.st='away';o.ax=p.x;o.ay=p.y;o.dir=p.dir}},ok?250:700)})},
 update(dt){this.clouds.forEach(c=>{c.x+=c.v*dt;if(c.x>1.25)c.x=-.25});this.recoil=Math.max(0,this.recoil-dt*5);
  if(!this.touch&&E2.ptype!=='touch'&&matchMedia('(hover:hover)').matches&&E2.ptr.x>0)this.aim={x:E2.ptr.x,y:E2.ptr.y};
  const L=this.lakeY();this.d.forEach(d=>{d.tt=(d.tt||0)+dt*(d.glow?.35:1);d.en+=dt*1.25;
   if(d.st==='away'){d.ax+=d.dir*E2.w*.45*dt;d.ay-=E2.h*.55*dt}
   if(d.st==='fall'){d.vy+=1000*dt;d.fy+=d.vy*dt;d.rot+=7*dt;if(d.fy>L+8&&!d.spl){d.spl=1;d.st='gone';snd('splash');this.rings.push({x:d.fx,y:L+14,t:E2.t,w:1});E2.burst(d.fx,L+6,['#bfe3ff','#fff','#7cc8ff'],26,{max:260,up:260,g:900,sh:'c'})}}});
  this.rings=this.rings.filter(r=>E2.t-r.t<(r.w?1.2:.35))},
 duck(c,x,y,s,dir,flap,col,txt,glow,rot,dead){c.save();c.translate(x,y);c.rotate(rot||0);c.scale(dir,1);
  const{bw,bh}=this.dims();
  if(!dead){c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=1.6;c.beginPath();c.moveTo(-s*.35,s*.55);c.lineTo(-bw*.32,s*1.3);c.moveTo(s*.35,s*.55);c.lineTo(bw*.32,s*1.3);c.stroke();
   c.save();c.scale(dir,1);if(glow){c.shadowColor='#3ee39f';c.shadowBlur=36+10*Math.sin(E2.t*8)}else{c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=12;c.shadowOffsetY=6}
   rr(c,-bw/2,s*1.3,bw,bh,bh*.3);const g=c.createLinearGradient(0,s*1.3,0,s*1.3+bh);g.addColorStop(0,shade(col,.25));g.addColorStop(1,shade(col,-.35));c.fillStyle=g;c.fill();c.shadowBlur=0;c.shadowOffsetY=0;
   c.lineWidth=glow?4:2;c.strokeStyle=glow?'#3ee39f':'rgba(255,255,255,.75)';c.stroke();label(c,txt,0,s*1.3+bh/2+1,bw*.9,bh*.9,Math.round(bh*.5),'#fff','rgba(0,0,0,.55)');c.restore()}
  if(glow){c.shadowColor='#3ee39f';c.shadowBlur=30}
  c.fillStyle='#3a2a1c';c.beginPath();c.moveTo(-s*1.05,-s*.1);c.lineTo(-s*1.6,-s*.45);c.lineTo(-s*1.45,s*.15);c.fill();
  const bg=c.createLinearGradient(0,-s*.7,0,s*.7);bg.addColorStop(0,'#9b6b47');bg.addColorStop(1,'#5b3a26');c.fillStyle=bg;c.beginPath();c.ellipse(0,0,s*1.15,s*.7,0,0,TAU);c.fill();c.shadowBlur=0;
  c.fillStyle='#c9ab8a';c.beginPath();c.ellipse(s*.45,s*.2,s*.55,s*.4,.3,0,TAU);c.fill();
  c.fillStyle='#f4f1ea';c.beginPath();c.ellipse(s*.82,-s*.22,s*.3,s*.11,-.6,0,TAU);c.fill();
  const hg=c.createRadialGradient(s*.95,-s*.75,s*.05,s*1.05,-s*.55,s*.55);hg.addColorStop(0,'#3fd99a');hg.addColorStop(1,'#0e5a3a');c.fillStyle=hg;c.beginPath();c.arc(s*1.05,-s*.55,s*.47,0,TAU);c.fill();
  c.fillStyle='#ffa424';c.beginPath();c.moveTo(s*1.38,-s*.62);c.quadraticCurveTo(s*1.95,-s*.6,s*1.9,-s*.4);c.quadraticCurveTo(s*1.6,-s*.32,s*1.38,-s*.38);c.fill();
  if(dead){c.strokeStyle='#111';c.lineWidth=2.2;const ex=s*1.15,ey=-s*.65,r=s*.1;c.beginPath();c.moveTo(ex-r,ey-r);c.lineTo(ex+r,ey+r);c.moveTo(ex+r,ey-r);c.lineTo(ex-r,ey+r);c.stroke()}
  else{c.fillStyle='#fff';c.beginPath();c.arc(s*1.17,-s*.66,s*.13,0,TAU);c.fill();c.fillStyle='#111';c.beginPath();c.arc(s*1.21,-s*.66,s*.07,0,TAU);c.fill()}
  c.save();c.translate(-s*.1,-s*.25);c.scale(1,dead?.4:Math.sin(flap));const wg=c.createLinearGradient(0,0,0,-s*1.2);wg.addColorStop(0,'#7a5236');wg.addColorStop(1,'#d8bf9f');c.fillStyle=wg;
  c.beginPath();c.moveTo(-s*.55,0);c.quadraticCurveTo(-s*.4,-s*1.25,s*.55,-s*1.1);c.quadraticCurveTo(s*.25,-s*.4,s*.45,0);c.closePath();c.fill();c.fillStyle='#3b6fd9';c.fillRect(-s*.1,-s*.5,s*.35,s*.14);c.restore();
  c.restore()},
 draw(c,w,h){const L=this.lakeY(),sky=c.createLinearGradient(0,0,0,L);sky.addColorStop(0,'#1d2f6b');sky.addColorStop(.55,'#c8728a');sky.addColorStop(.85,'#f4a46a');sky.addColorStop(1,'#ffd9a0');c.fillStyle=sky;c.fillRect(0,0,w,L+2);
  const sx=w*.22,sy=L-h*.08,sg=c.createRadialGradient(sx,sy,0,sx,sy,Math.min(w,h)*.35);sg.addColorStop(0,'rgba(255,244,214,1)');sg.addColorStop(.12,'rgba(255,214,150,.9)');sg.addColorStop(1,'rgba(255,190,120,0)');c.fillStyle=sg;c.fillRect(0,0,w,L);
  c.globalAlpha=.85;this.clouds.forEach(cl=>cloud(c,cl.x*w,cl.y*L,40*cl.s*Math.min(1.4,w/900+.5)));c.globalAlpha=1;
  hills(c,w,L+2,L-h*.1,'#6a4f8a','#4a3a6e',.0009,1);c.fillStyle='#4a3a6e';c.fillRect(0,L,w,2);hills(c,w,L+2,L-h*.04,'#3e3560','#2c2648',.0015,4);
  const lg=c.createLinearGradient(0,L,0,h);lg.addColorStop(0,'#e7a47a');lg.addColorStop(.15,'#5d7fb0');lg.addColorStop(1,'#1d3557');c.fillStyle=lg;c.fillRect(0,L,w,h-L);
  c.strokeStyle='rgba(255,226,180,.5)';c.lineWidth=2;for(let i=0;i<14;i++){const yy=L+6+i*i*1.6;if(yy>h)break;const ww=30+i*10,xx=sx+Math.sin(E2.t*1.2+i)*12;c.globalAlpha=1-i/14;c.beginPath();c.moveTo(xx-ww,yy);c.lineTo(xx+ww,yy);c.stroke()}c.globalAlpha=1;
  this.rings.filter(r=>r.w).forEach(r=>{const k=(E2.t-r.t)/1.2;c.strokeStyle=`rgba(255,255,255,${.7*(1-k)})`;c.lineWidth=2;c.beginPath();c.ellipse(r.x,r.y,10+k*70,3+k*16,0,0,TAU);c.stroke()});
  if(this.q){this.d.forEach(d=>{const col=this.q.cols[d.k],lab=this.q.opts[d.k];if(d.st==='gone')return;
    if(d.st==='fall'){this.duck(c,d.fx,d.fy,this.S(),d.dir,0,col,lab,0,d.rot,true);return}
    if(d.st==='away'){if(d.ay<-150)return;this.duck(c,d.ax,d.ay,this.S(),d.dir,E2.t*22+d.ph,col,lab,0,-.25*d.dir,false);return}
    const p=this.pos(d);this.duck(c,p.x,p.y,p.s,p.dir,E2.t*(d.glow?8:15)+d.ph,col,lab,d.glow,0,false)})}
  this.reeds.forEach(r=>{const x=r.x*w,ht=(E2.w<640?70:110)*r.h,sw=Math.sin(E2.t*1.3+r.ph)*6;c.strokeStyle='#1f3b2a';c.lineWidth=3;c.beginPath();c.moveTo(x,h);c.quadraticCurveTo(x,L+20-ht*.4,x+sw,L+28-ht);c.stroke();
   c.fillStyle='#24452f';c.beginPath();c.moveTo(x,h);c.quadraticCurveTo(x-14,L+40-ht*.5,x-18+sw*.6,L+50-ht*.8);c.quadraticCurveTo(x-6,L+40-ht*.4,x+4,h);c.fill();
   if(r.cat){c.fillStyle='#5a3a22';c.beginPath();c.ellipse(x+sw,L+28-ht+10,4.5,12,0,0,TAU);c.fill()}});
  // escopeta en primera persona
  const ax0=this.aim.x,ay0=this.aim.y,Lg=E2.w<640?clamp(h*.26,140,220):clamp(h*.34,150,300),px=w/2+(ax0-w/2)*.3,py=h+Lg*.15,ang=clamp(Math.atan2(ax0-px,py-ay0),-1,1),rc=this.recoil*Lg*.12;
  c.save();c.translate(px,py);c.rotate(ang);c.translate(0,rc);c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=24;
  const cyl=(x0,x1,col1,col2,col3)=>{const g=c.createLinearGradient(x0,0,x1,0);g.addColorStop(0,col1);g.addColorStop(.45,col2);g.addColorStop(1,col3);return g};
  const tz=(y0,y1,w0,w1,fill)=>{c.fillStyle=fill;c.beginPath();c.moveTo(-w0/2,y0);c.lineTo(w0/2,y0);c.lineTo(w1/2,y1);c.lineTo(-w1/2,y1);c.closePath();c.fill()};
  tz(0,-Lg*.36,Lg*.46,Lg*.32,cyl(-Lg*.23,Lg*.23,'#4a2a14','#a8683a','#3a200f'));c.shadowBlur=0;
  c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=1.5;for(let i=1;i<5;i++){c.beginPath();c.moveTo(-Lg*.2+i*Lg*.08,-Lg*.02);c.lineTo(-Lg*.14+i*Lg*.055,-Lg*.34);c.stroke()}
  tz(-Lg*.34,-Lg*.56,Lg*.33,Lg*.25,cyl(-Lg*.17,Lg*.17,'#20242e','#8c96a8','#151820'));
  c.fillStyle='#ff8a3d';tz(-Lg*.36,-Lg*.54,Lg*.04,Lg*.03,'#ff8a3d');
  [-1,1].forEach(sd=>{const xs=sd*Lg*.058;c.save();c.translate(xs,0);tz(-Lg*.55,-Lg*1.02,Lg*.1,Lg*.07,cyl(-Lg*.05,Lg*.05,'#2a2f3a','#c9d1de','#1b1f28'));c.fillStyle='#0b0d12';c.beginPath();c.ellipse(0,-Lg*1.02,Lg*.03,Lg*.012,0,0,TAU);c.fill();c.restore()});
  tz(-Lg*.56,-Lg*.78,Lg*.27,Lg*.21,cyl(-Lg*.14,Lg*.14,'#4a2a14','#b5743f','#3a200f'));
  c.fillStyle='#ffd166';c.beginPath();c.arc(0,-Lg*1.03,Lg*.014,0,TAU);c.fill();
  if(this.shot&&E2.t-this.shot.t<.09){c.fillStyle='#fff6c2';c.shadowColor='#ffb547';c.shadowBlur=40;star(c,0,-Lg*1.08,Lg*.2,Lg*.07);c.fill()}c.restore();
  const tipx=px+Math.sin(ang)*Lg*1.02,tipy=py-Math.cos(ang)*Lg*1.02;
  if(this.shot&&E2.t-this.shot.t<.14){const a=1-(E2.t-this.shot.t)/.14;c.strokeStyle=`rgba(255,220,150,${a})`;c.lineWidth=3;c.beginPath();c.moveTo(tipx,tipy);c.lineTo(this.shot.x,this.shot.y);c.stroke()}
  this.rings.filter(r=>!r.w).forEach(r=>{const k=(E2.t-r.t)/.35;c.strokeStyle=`rgba(255,240,200,${1-k})`;c.lineWidth=3;c.beginPath();c.arc(r.x,r.y,8+k*34,0,TAU);c.stroke()});
  // mira
  const ax=this.aim.x,ay=this.aim.y,on=this.q&&this.test(ax,ay),R=E2.w<640?18:24,mc=on?'#ff4d5e':'#ffffff';c.save();c.shadowColor=on?'#ff4d5e':'rgba(0,0,0,.6)';c.shadowBlur=10;c.strokeStyle=mc;c.lineWidth=2.5;
  c.beginPath();c.arc(ax,ay,R,0,TAU);c.stroke();c.beginPath();[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{c.moveTo(ax+a*R*.45,ay+b*R*.45);c.lineTo(ax+a*R*1.45,ay+b*R*1.45)});c.stroke();c.fillStyle=mc;c.beginPath();c.arc(ax,ay,2.6,0,TAU);c.fill();c.restore()}};

/* ========== 7. CONECTA EL CABLE ========== */
GAMES2.cable={
 cursor:'grab',
 init(){this.q=null;this.N=22;this.pts=[];this.drag=false;this.conn=null;this.hov=-1;this.on={};this.hint=1},
 src(){return{x:E2.w/2,y:E2.h-22}},
 home(){return{x:E2.w/2,y:E2.h-(E2.w<640?120:130)}},
 lay(){const n=this.q?this.q.opts.length:4,w=E2.w,mob=w<640,cols=mob?Math.min(2,n):n,rows=Math.ceil(n/cols),y0=E2.top+8,y1=this.home().y-(mob?62:80),rowH=(y1-y0)/rows;
  let mw=mob?w*.42:Math.min(w*.9/cols-30,250);const sr=Math.min(26,mw*.14);let mh=Math.min(mw*.6,(rowH-2*sr-14)/1.2);mw=Math.min(mw,mh/.6);
  const L=[];for(let i=0;i<n;i++){const r=Math.floor(i/cols),c=i%cols,inRow=Math.min(cols,n-r*cols),cw=w*.94/inRow,x=w*.03+cw*(c+.5),top=y0+rowH*r+(rowH-(mh*1.2+2*sr+14))/2;
   L.push({x,y:top+mh/2,mw,mh,sr,sx:x,sy:top+mh*1.2+10+sr})}return L},
 ps(){const L=this.lay();return L.length?L[0].sr*1.05:24},
 round(q){this.q=q;this.conn=null;this.hov=-1;this.on={};this.drag=false;this.fly=null;this.pulse=0;this.eject=0;const s=this.src(),h=this.home();this.pp={x:h.x,y:h.y};
  const L=this.lay();this.len=Math.max(...L.map(o=>Math.hypot(o.sx-s.x,o.sy-s.y)))*1.06+30;
  this.pts=Array.from({length:this.N},(_,i)=>{const t=i/(this.N-1);const x=lerp(s.x,h.x,t)+Math.sin(t*Math.PI)*40,y=lerp(s.y,h.y,t);return{x,y,px:x,py:y}})},
 near(x,y){const L=this.lay();let best=-1,bd=1e9;L.forEach((o,k)=>{const d=Math.hypot(x-o.sx,y-o.sy);if(d<bd){bd=d;best=k}});return bd<(L[0]?L[0].sr*2.4:50)?best:-1},
 hit(x,y){if(!E2.q||E2.q.done||this.conn||this.fly)return;if(Math.hypot(x-this.pp.x,y-this.pp.y)<this.ps()*2.6){this.drag=true;this.hint=0;E2.cv.style.cursor='grabbing';snd('spawn')}},
 move(x,y){if(!this.drag)return;this.pp={x:clamp(x,10,E2.w-10),y:clamp(y,10,E2.h-10)};this.hov=this.near(x,y)},
 up(){if(!this.drag)return;this.drag=false;E2.cv.style.cursor='grab';const k=this.near(this.pp.x,this.pp.y);this.hov=-1;if(k>=0&&E2.q&&!E2.q.done)this.plug(k)},
 plug(k){const o=this.lay()[k];this.conn={k,t:E2.t,from:{...this.pp}};snd('plug');E2.pick(k)},
 plugK(k){if(!E2.q||E2.q.done||this.conn||this.fly)return;this.fly={k,t:E2.t,from:{...this.pp}};this.hint=0},
 result(pick,ans,ok){const L=this.lay();this.res={ok,ans,t:E2.t};if(pick<0)return;const o=L[pick];
  if(ok){this.on[pick]='ok';this.pulse=E2.t;snd('power');E2.burst(o.sx,o.sy,['#ffd166','#fff','#4cc9f0'],40,{max:420,up:160,sh:'s'});E2.burst(o.x,o.y,['#ffd166','#3ee39f','#fff'],50,{max:560,up:200,sh:'s'});E2.float(o.x,o.y-o.mh*.7,'¡Conectado! ⚡','#3ee39f',38)}
  else{this.on[pick]='bad';snd('zap');E2.shake=.5;E2.burst(o.sx,o.sy,['#fff7a8','#7df9ff','#ffd166'],46,{max:520,g:300,s1:2,s2:5,sh:'r'});
   for(let i=0;i<18;i++)E2.parts.push({x:o.sx+rnd(-12,12),y:o.sy+rnd(-8,8),vx:rnd(-40,40),vy:rnd(-120,-50),life:0,max:rnd(.8,1.5),col:'rgba(140,140,150,.55)',sz:rnd(12,24),g:-40,rot:0,vr:0,sh:'c'});
   E2.float(o.x,o.y-o.mh*.7,'⚡ ¡Cortocircuito!','#ff6b6b',34);this.eject=E2.t+.7;this.on[ans]='hint'}},
 update(dt){const s=this.src(),h=this.home(),L=this.lay();
  if(this.fly){const o=L[this.fly.k],k=clamp((E2.t-this.fly.t)/.45,0,1),e=ez.io(k);this.pp={x:lerp(this.fly.from.x,o.sx,e),y:lerp(this.fly.from.y,o.sy,e)-Math.sin(k*Math.PI)*60};if(k>=1){const kk=this.fly.k;this.fly=null;this.plug(kk)}}
  else if(this.conn){const o=L[this.conn.k];if(this.eject&&E2.t>this.eject){this.conn=null;this.eject=0}else{const k=clamp((E2.t-this.conn.t)/.12,0,1);this.pp={x:lerp(this.conn.from.x,o.sx,k),y:lerp(this.conn.from.y,o.sy+this.ps()*.25,k)}}}
  else if(!this.drag){this.pp.x+=(h.x-this.pp.x)*Math.min(1,dt*9);this.pp.y+=(h.y-this.pp.y)*Math.min(1,dt*9)}
  const P=this.pts,N=this.N;if(!P.length)return;const seg=this.len/(N-1),gr=1500*dt*dt;
  for(let i=1;i<N-1;i++){const p=P[i],vx=(p.x-p.px)*.97,vy=(p.y-p.py)*.97;p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy+gr}
  for(let it=0;it<16;it++){P[0].x=s.x;P[0].y=s.y;P[N-1].x=this.pp.x;P[N-1].y=this.pp.y;
   for(let i=0;i<N-1;i++){const a=P[i],b=P[i+1],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,df=(d-seg)/d*.5;if(d<seg)continue;
    const fa=i===0?0:1,fb=i+1===N-1?0:1,tot=fa+fb||1;a.x+=dx*df*2*fa/tot;a.y+=dy*df*2*fa/tot;b.x-=dx*df*2*fb/tot;b.y-=dy*df*2*fb/tot}}
  P.forEach(p=>{if(p.y>E2.h-6)p.y=E2.h-6})},
 monitor(c,o,k){const col=this.q.cols[k],st=this.on[k],hv=this.hov===k,{x,y,mw,mh}=o;
  c.fillStyle='#2a3142';rr(c,x-mw*.06,y+mh/2,mw*.12,mh*.14,3);c.fill();c.fillStyle='#3a4256';rr(c,x-mw*.2,y+mh*.62,mw*.4,mh*.06,4);c.fill();
  c.save();if(st==='ok'||st==='hint'){c.shadowColor='#3ee39f';c.shadowBlur=st==='hint'?30+10*Math.sin(E2.t*8):40}else if(hv){c.shadowColor=hx(col);c.shadowBlur=30}else{c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=16}
  const bz=c.createLinearGradient(0,y-mh/2,0,y+mh/2);bz.addColorStop(0,'#3b4357');bz.addColorStop(1,'#1a1f2b');c.fillStyle=bz;rr(c,x-mw/2,y-mh/2,mw,mh,mh*.08);c.fill();c.restore();
  const ix=x-mw/2+mw*.05,iy=y-mh/2+mh*.07,iw=mw*.9,ih=mh*.8;let sg;
  if(st==='ok'){sg=c.createLinearGradient(ix,iy,ix+iw,iy+ih);sg.addColorStop(0,shade(col,-.1));sg.addColorStop(1,shade(col,-.55))}
  else if(st==='bad'){const fl=Math.sin(E2.t*40)>0;sg=fl?'#4a0d12':'#16080a'}
  else{sg=c.createLinearGradient(ix,iy,ix,iy+ih);sg.addColorStop(0,'#101a30');sg.addColorStop(1,'#070b16')}
  c.fillStyle=sg;rr(c,ix,iy,iw,ih,mh*.04);c.fill();
  c.fillStyle='rgba(255,255,255,.06)';c.beginPath();c.moveTo(ix,iy);c.lineTo(ix+iw*.45,iy);c.lineTo(ix+iw*.2,iy+ih);c.lineTo(ix,iy+ih);c.fill();
  if(st!=='ok'){c.strokeStyle=hx(col);c.globalAlpha=hv?1:.55;c.lineWidth=hv?3:2;rr(c,ix,iy,iw,ih,mh*.04);c.stroke();c.globalAlpha=1}
  label(c,this.q.opts[k],x,y,iw*.88,ih*.82,Math.round(mh*.26),st==='ok'?'#fff':st==='bad'?'#ffb3b3':'#d7def0','rgba(0,0,0,.5)');
  c.fillStyle=st==='ok'?'#3ee39f':st==='bad'?'#ff4d5e':'#39414f';c.beginPath();c.arc(x+mw*.42,y+mh*.46,Math.max(2.5,mh*.025),0,TAU);c.fill();
  // conector hembra
  const sx=o.sx,sy=o.sy,r=o.sr;c.save();c.shadowColor=hv?hx(col):'rgba(0,0,0,.45)';c.shadowBlur=hv?26:10;const pg=c.createRadialGradient(sx-r*.3,sy-r*.3,r*.1,sx,sy,r);pg.addColorStop(0,'#ffffff');pg.addColorStop(1,'#c9cfda');c.fillStyle=pg;c.beginPath();c.arc(sx,sy,r,0,TAU);c.fill();c.restore();
  c.lineWidth=Math.max(3,r*.16);c.strokeStyle=hx(col);c.beginPath();c.arc(sx,sy,r,0,TAU);c.stroke();
  c.fillStyle='#1a1d24';rr(c,sx-r*.38,sy-r*.42,r*.16,r*.55,r*.06);c.fill();rr(c,sx+r*.22,sy-r*.42,r*.16,r*.55,r*.06);c.fill();c.beginPath();c.arc(sx,sy+r*.45,r*.11,0,TAU);c.fill();
  c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=1.4;c.beginPath();c.moveTo(x,y+mh*.68);c.lineTo(sx,sy-r);c.stroke()},
 plugDraw(c,x,y,ang,ps){c.save();c.translate(x,y);c.rotate(ang);c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=12;
  const mg=c.createLinearGradient(0,-ps,0,ps);mg.addColorStop(0,'#eef2f7');mg.addColorStop(1,'#9aa3b2');c.fillStyle=mg;c.fillRect(ps*.75,-ps*.42,ps*.75,ps*.17);c.fillRect(ps*.75,ps*.25,ps*.75,ps*.17);
  const bg=c.createLinearGradient(0,-ps*.7,0,ps*.7);bg.addColorStop(0,'#3c4252');bg.addColorStop(.5,'#22262f');bg.addColorStop(1,'#111318');c.fillStyle=bg;rr(c,-ps*.8,-ps*.7,ps*1.6,ps*1.4,ps*.35);c.fill();c.shadowBlur=0;
  c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=2;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(-ps*.45+i*ps*.12,-ps*.5);c.lineTo(-ps*.45+i*ps*.12,ps*.5);c.stroke()}
  c.fillStyle='#ffd166';c.font=`900 ${ps*.7}px Sora, sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('⚡',ps*.22,0);c.restore()},
 draw(c,w,h){const bg=c.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#0b1426');bg.addColorStop(1,'#060a14');c.fillStyle=bg;c.fillRect(0,0,w,h);
  c.strokeStyle='rgba(76,201,240,.07)';c.lineWidth=1;const gs=40;for(let x=(E2.t*6)%gs;x<w;x+=gs){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}for(let y=0;y<h;y+=gs){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
  c.strokeStyle='rgba(62,227,159,.12)';c.lineWidth=2;for(let i=0;i<7;i++){const yy=h*(.2+i*.11);c.beginPath();c.moveTo(0,yy);c.lineTo(w*.08+i*9,yy);c.lineTo(w*.12+i*9,yy+30);c.stroke();c.beginPath();c.moveTo(w,yy);c.lineTo(w*.92-i*9,yy);c.lineTo(w*.88-i*9,yy+30);c.stroke()}
  const ds=c.createLinearGradient(0,h-90,0,h);ds.addColorStop(0,'#1a2236');ds.addColorStop(1,'#0e1424');c.fillStyle=ds;c.fillRect(0,h-60,w,60);c.fillStyle='rgba(255,255,255,.06)';c.fillRect(0,h-60,w,2);
  if(!this.q)return;const L=this.lay();L.forEach((o,k)=>this.monitor(c,o,k));
    const P=this.pts;if(P.length){c.lineCap='round';c.lineJoin='round';const path=()=>{c.beginPath();c.moveTo(P[0].x,P[0].y);for(let i=1;i<P.length-1;i++){const mx=(P[i].x+P[i+1].x)/2,my=(P[i].y+P[i+1].y)/2;c.quadraticCurveTo(P[i].x,P[i].y,mx,my)}c.lineTo(P[P.length-1].x,P[P.length-1].y)};
   c.strokeStyle='#0d0f14';c.lineWidth=11;path();c.stroke();c.strokeStyle='#2c3240';c.lineWidth=7;path();c.stroke();c.strokeStyle='rgba(255,255,255,.18)';c.lineWidth=2;c.save();c.translate(-1.5,-1.5);path();c.stroke();c.restore();
   if(this.pulse&&E2.t-this.pulse<1.2){const k=(E2.t-this.pulse)/.7;c.save();c.shadowColor='#ffd166';c.shadowBlur=18;c.fillStyle='#fff3b0';for(let j=0;j<5;j++){const t=clamp(k-j*.08,0,1)*(P.length-1),i=Math.floor(t),f=t-i,a=P[i],b=P[Math.min(i+1,P.length-1)];if(k-j*.08<0||k-j*.08>1.05)continue;c.beginPath();c.arc(lerp(a.x,b.x,f),lerp(a.y,b.y,f),6-j*.7,0,TAU);c.fill()}c.restore()}
   {const s=this.src();c.save();c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=12;c.fillStyle='#2b3346';rr(c,s.x-70,s.y-16,140,32,10);c.fill();c.restore();
  c.fillStyle='#3ee39f';c.beginPath();c.arc(s.x+52,s.y,4,0,TAU);c.fill();c.fillStyle='#ffd166';c.font='800 15px Sora, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('⚡ ENERGÍA',s.x-8,s.y+1);}
   const a=P[P.length-2],b=P[P.length-1];let ang=Math.atan2(b.y-a.y,b.x-a.x);if(this.conn)ang=-Math.PI/2;this.plugDraw(c,b.x,b.y,ang,this.ps())}
  if(this.hint&&E2.q&&!E2.q.done&&!this.drag){const hp=this.home(),bob=Math.sin(E2.t*4)*6,fs=w<640?13:16;c.font=`700 ${fs}px Inter, sans-serif`;const msg='👆 Arrastra el enchufe a la computadora correcta',tw=c.measureText(msg).width+24;
   c.fillStyle='rgba(0,0,0,.65)';const hy=hp.y+this.ps()*1.25+bob*.3;rr(c,w/2-tw/2,hy,tw,fs+14,(fs+14)/2);c.fill();c.fillStyle='#ffd166';c.textAlign='center';c.textBaseline='middle';c.fillText(msg,w/2,hy+(fs+14)/2)}}};

E2.games=GAMES2;
})();
