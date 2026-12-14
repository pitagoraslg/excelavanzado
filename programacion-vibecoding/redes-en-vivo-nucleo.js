/* Núcleo de la clase en vivo «Hoy la clase es una red» (Módulo 2 · VibeCoding):
   navegación sincronizada, conexión con Firebase, sonido, votos, retos y puntos. */
'use strict';
/* =================== utilidades =================== */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const QS=new URLSearchParams(location.search);
const ESTUDIO=QS.has('estudio');const PRUEBA=QS.has('prueba')||ESTUDIO;
const ROLE=PRUEBA?'pru':(/^prof/i.test(QS.get('modo')||'')?'prof':'est');
const ROOT=(QS.get('raiz')||'vibeRED').replace(/[^\w-]/g,'');
document.body.className=ROLE;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
const fmt=n=>Math.round(n).toLocaleString('en-US');
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const clone=o=>o==null?o:JSON.parse(JSON.stringify(o));

/* =================== sonido =================== */
let AC=null,OUTN=null,MUTE=localStorage.getItem('rd-mute')==='1';
const ac=()=>{if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume().catch(()=>{});return AC};
const OUT=a=>{if(!OUTN){const m=a.createGain(),c=a.createDynamicsCompressor();m.gain.value=2.6;c.threshold.value=-10;c.ratio.value=4;m.connect(c).connect(a.destination);OUTN=m}return OUTN};
function updAudio(){const h=$('#sndHint');h.style.display=(!MUTE&&(!AC||AC.state!=='running'))?'inline-flex':'none';$('#bSnd').textContent=MUTE?'🔇':'🔊'}
const unlockAudio=()=>{const a=ac();if(!a)return;if(!a.__u){try{const b=a.createBuffer(1,1,22050),s=a.createBufferSource();s.buffer=b;s.connect(a.destination);s.start(0);a.__u=1}catch(e){}}if(a.state!=='running')a.resume().catch(()=>{});setTimeout(updAudio,150)};
['pointerdown','touchend','click','keydown'].forEach(t=>document.addEventListener(t,unlockAudio,true));
function tone(f,d,type='sine',v=.25,delay=0,f2){if(MUTE)return;const a=ac();if(!a)return;const t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(OUT(a));o.start(t);o.stop(t+d+.05)}
function noise(d,v=.2,delay=0,hp=800){if(MUTE)return;const a=ac();if(!a)return;const t=a.currentTime+delay,b=a.createBuffer(1,a.sampleRate*d,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1;const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type='highpass';f.frequency.value=hp;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f).connect(g).connect(OUT(a));s.start(t)}
const SFX={
 ok(){tone(660,.12,'triangle',.32);tone(990,.22,'triangle',.32,.09);tone(1320,.25,'sine',.18,.18)},
 no(){tone(220,.28,'sawtooth',.22,0,140);tone(150,.32,'square',.12,.1,90)},
 pop(){tone(520,.08,'sine',.28,0,780)},
 click(){tone(1400,.04,'square',.08)},
 tick(){tone(1000,.06,'square',.14)},
 go(){tone(523,.12,'square',.2);tone(784,.3,'square',.22,.12)},
 whoosh(){noise(.35,.18,0,1200);tone(300,.3,'sine',.08,0,900)},
 send(){tone(440,.08,'square',.12,0,880);tone(880,.1,'sine',.14,.06,1500)},
 ping(){tone(1760,.12,'sine',.22);tone(2350,.2,'sine',.12,.08)},
 boom(){noise(.6,.35,0,120);tone(110,.5,'sawtooth',.25,0,40)},
 win(){[523,659,784,1047].forEach((f,i)=>tone(f,.22,'triangle',.3,i*.11));tone(1568,.6,'sine',.2,.45)},
 fanfare(){const n=[392,392,392,523,659,784,659,784];n.forEach((f,i)=>tone(f,.2,'sawtooth',.16,i*.13));[523,659,784].forEach(f=>tone(f,.9,'triangle',.2,1.05))},
 type(){tone(1800+Math.random()*400,.025,'square',.05)}
};

/* =================== toast y confeti =================== */
let TT=0;function toast(m,ms=2600){const t=$('#toast');t.innerHTML=m;t.classList.add('on');clearTimeout(TT);TT=setTimeout(()=>t.classList.remove('on'),ms)}
const CF=$('#cf'),CX=CF.getContext('2d');let PARTS=[],CFR=0;
function conf(n=160){CF.width=innerWidth;CF.height=innerHeight;const cols=['#3ee39f','#4cc9f0','#b197fc','#ffb547','#ff6b6b','#ffffff'];for(let i=0;i<n;i++)PARTS.push({x:innerWidth/2+(Math.random()-.5)*innerWidth*.6,y:innerHeight*.35,vx:(Math.random()-.5)*14,vy:-Math.random()*15-4,r:Math.random()*7+4,c:cols[i%cols.length],a:Math.random()*6,va:(Math.random()-.5)*.4,l:150+Math.random()*60});if(!CFR)cfLoop()}
function cfLoop(){CX.clearRect(0,0,CF.width,CF.height);PARTS=PARTS.filter(p=>p.l-->0&&p.y<CF.height+30);PARTS.forEach(p=>{p.vy+=.38;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.a+=p.va;CX.save();CX.translate(p.x,p.y);CX.rotate(p.a);CX.fillStyle=p.c;CX.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);CX.restore()});CFR=PARTS.length?requestAnimationFrame(cfLoop):0;if(!CFR)CX.clearRect(0,0,CF.width,CF.height)}

/* =================== estado compartido =================== */
let DB=null,OFF=0,CONN=false;
let E={slide:0,sesion:'',rev:{}},PL={},VO={},TA={},PT={},IPS={},PED={},PQ={};
let ME=null;
const now=()=>Date.now()+OFF;
const R=p=>DB.ref(ROOT+'/'+p);
const LOC={estado:()=>E,jugadores:()=>PL,votos:()=>VO,tareas:()=>TA,pts:()=>PT,ips:()=>IPS,ped:()=>PED,paq:()=>PQ};
const HOOK={};const onHook=(root,f)=>(HOOK[root]=HOOK[root]||[]).push(f);
function locSet(path,val){const s=path.split('/'),root=s.shift();let o=LOC[root]();if(!s.length)return;for(let i=0;i<s.length-1;i++){if(typeof o[s[i]]!=='object'||!o[s[i]])o[s[i]]={};o=o[s[i]]}if(val===null)delete o[s[s.length-1]];else o[s[s.length-1]]=clone(val);onData(root)}
function locGet(path){const s=path.split('/'),root=s.shift();let o=LOC[root]();for(const k of s){if(o==null)return null;o=o[k]}return o??null}
function put(path,val){if(DB)R(path).set(val).catch(()=>{});else locSet(path,val)}
function upd(path,obj){if(DB)R(path).update(obj).catch(()=>{});else Object.entries(obj).forEach(([k,v])=>locSet(path+'/'+k,v))}
function push(path,val){if(DB){const r=R(path).push();r.set(val).catch(()=>{});return r.key}const k=rid();locSet(path+'/'+k,val);return k}
/* transacción: fn recibe el valor actual y devuelve el nuevo (o undefined para cancelar) */
function tx(path,fn,cb){if(DB){R(path).transaction(fn,(e,c,s)=>cb&&cb(!e&&c,s&&s.val()),false);return}
 const r=fn(clone(locGet(path)));if(r===undefined){cb&&cb(false,locGet(path));return}locSet(path,r);cb&&cb(true,r)}
function onData(root){if(root==='estado')onEstado();else if(root==='jugadores')onPlayers();else if(root==='votos')renderVotes();(HOOK[root]||[]).forEach(f=>f());updStat();if(root==='pts')myPtsRender()}
const online=()=>Object.entries(PL).filter(([,p])=>p&&p.on).map(([id,p])=>({id,...p}));

/* =================== navegación =================== */
const SL=$$('.slide'),N=SL.length;let CUR=-1;
const enter={},leave={};
const key=i=>SL[i]&&SL[i].dataset.t;
function go(i,silent){i=Math.max(0,Math.min(N-1,i|0));if(i===CUR)return;const back=i<CUR;
 if(CUR>=0){SL[CUR].classList.remove('on','back');const lk=key(CUR);leave[lk]&&leave[lk]()}
 CUR=i;const s=SL[i];s.classList.add('on');if(back)s.classList.add('back');s.scrollTop=0;
 const sc=$('#scan');sc.className='';void sc.offsetWidth;sc.className=back?'goB':'go';
 $('#bNum').textContent=(i+1)+'/'+N;$('#bProg').style.width=((i+1)/N*100)+'%';
 const k=key(i);enter[k]&&enter[k]();requestAnimationFrame(fit);if(!silent)SFX.whoosh();updStat();
 if(ROLE!=='est')history.replaceState(null,'','#l'+(i+1))}
function nav(i){i=Math.max(0,Math.min(N-1,i));if(ROLE==='prof'){put('estado/slide',i);go(i)}else if(ROLE==='pru')go(i)}
function fit(){const s=SL[CUR];if(!s)return;const b=s.querySelector('.body');if(!b||s.dataset.nofit!=null)return;b.style.zoom=1;if(innerWidth<1000||innerHeight<560)return;
 let lo,hi;if(s.scrollHeight>s.clientHeight+1){lo=.6;hi=1}else{lo=1;hi=1.6}
 for(let k=0;k<8;k++){const m=(lo+hi)/2;b.style.zoom=m;if(s.scrollHeight<=s.clientHeight+1)lo=m;else hi=m}b.style.zoom=lo}
addEventListener('resize',()=>{clearTimeout(fit.t);fit.t=setTimeout(fit,120)});
$('#bPrev').onclick=()=>nav(CUR-1);$('#bNext').onclick=()=>nav(CUR+1);
$('#bFs').onclick=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})};
$('#bSnd').onclick=()=>{MUTE=!MUTE;localStorage.setItem('rd-mute',MUTE?'1':'0');updAudio()};
$('#sndHint').onclick=()=>{unlockAudio();SFX.ok()};
addEventListener('keydown',e=>{if(ROLE==='est')return;if(/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;
 if(e.key==='ArrowRight'||e.key==='PageDown'){e.preventDefault();nav(CUR+1)}else if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();nav(CUR-1)}});
let SX=null;document.addEventListener('touchstart',e=>{SX=e.touches[0].clientX},{passive:true});
document.addEventListener('touchend',e=>{if(ROLE==='est'||SX===null)return;const dx=e.changedTouches[0].clientX-SX;SX=null;if(e.target.closest('input,.plan,.store,.map,.journey,.chainx'))return;if(Math.abs(dx)>90)nav(CUR+(dx<0?1:-1))},{passive:true});

/* estadística en la barra del profesor */
function updStat(){const el=$('#bStat');if(ROLE!=='prof'||!SL[CUR]){el.textContent='';return}const s=SL[CUR],on=online().length;
 if(s.dataset.act&&s.dataset.act!=='paq'){const n=Object.values(PT[s.dataset.act]||{}).filter(r=>r&&r.fin).length;el.textContent=`🏁 ${n}/${on} terminaron`;return}
 if(s.dataset.task){const n=Object.keys(TA[s.dataset.task]||{}).length;el.textContent=`✔ ${n}/${on} completaron el reto`;return}
 if(s.dataset.v){const n=Object.keys(VO[s.dataset.v]||{}).length;el.textContent=`🗳 ${n}/${on} votaron`;return}
 el.textContent=''}

/* =================== conexión =================== */
function setDot(ok,txt){CONN=ok;$('#bDot').className='dot '+(ok?'on':'off');$('#bSt').innerHTML=txt}
function onPlayers(){const on=online();$('#cvCnt').textContent=on.length;
 $('#cvNames').innerHTML=on.sort((a,b)=>(a.t||0)-(b.t||0)).map(p=>`<span>${esc(p.n)}</span>`).join('');
 if(ROLE==='prof')setDot(CONN,`<b>${on.length}</b> conectados`)}
function onEstado(){E=E||{};E.rev=E.rev||{};
 if(ROLE==='est'){if(ME&&E.sesion&&ME.ses!==E.sesion){sessionStorage.setItem('rd-kick','1');location.reload();return}if(typeof E.slide==='number'&&E.slide!==CUR)go(E.slide)}
 if(ROLE==='prof'&&typeof E.slide==='number'&&CUR<0)go(E.slide);
 renderVotes()}
function listen(){
 R('estado').on('value',s=>{const v=s.val();if(!v){if(ROLE!=='pru')R('estado').transaction(c=>c||{slide:0,sesion:rid()});return}E=v;onData('estado')});
 const bind=(root,set)=>R(root).on('value',s=>{set(s.val()||{});onData(root)});
 bind('jugadores',v=>PL=v);bind('votos',v=>VO=v);bind('tareas',v=>TA=v);bind('pts',v=>PT=v);bind('ips',v=>IPS=v);bind('ped',v=>PED=v);bind('paq',v=>PQ=v);
 DB.ref('.info/serverTimeOffset').on('value',s=>{OFF=s.val()||0});
 DB.ref('.info/connected').on('value',s=>{const ok=!!s.val();if(ROLE==='prof')setDot(ok,ok?`<b>${online().length}</b> conectados`:'Sin conexión');else setDot(ok,ok?'En vivo':'Sin conexión');if(ok&&ME&&ROLE==='est')presence()})}
function presence(){if(!DB||!ME)return;const r=R('jugadores/'+ME.id);r.update({n:ME.n,on:true,t:firebase.database.ServerValue.TIMESTAMP});r.child('on').onDisconnect().set(false)}
function hello(){$('#bMe').textContent='👤 '+ME.n;$('#cvHola').textContent='¡Ya estás conectado, '+ME.n.split(' ')[0]+'!';myPtsRender();(HOOK.me||[]).forEach(f=>f())}
function askName(){$('#gJoin').hidden=false;if(sessionStorage.getItem('rd-kick')){sessionStorage.removeItem('rd-kick');$('#jErr').textContent='🔄 El profesor reinició la sala. Escribe tu nombre para entrar de nuevo.'}const old=JSON.parse(localStorage.getItem('rd-me')||'null');if(old&&old.n)$('#jName').value=old.n;setTimeout(()=>$('#jName').focus(),100)}
$('#fJoin').onsubmit=e=>{e.preventDefault();const n=$('#jName').value.trim().replace(/\s+/g,' ');if(n.length<3){$('#jErr').textContent='Escribe tu nombre y apellido.';return}
 const old=JSON.parse(localStorage.getItem('rd-me')||'null');ME={id:(old&&old.ses===E.sesion&&old.n===n)?old.id:rid(),n,ses:E.sesion};localStorage.setItem('rd-me',JSON.stringify(ME));
 $('#gJoin').hidden=true;presence();SFX.go();renderVotes();hello()};
$('#fKey').onsubmit=e=>{e.preventDefault();if($('#kIn').value.trim()==='1022'){sessionStorage.setItem('rdK','1');$('#gKey').hidden=true;startProf()}else{$('#kErr').textContent='Clave incorrecta.';SFX.no()}};
function resetAll(){if(!confirm('¿Reiniciar todo?\n\nSe borran los participantes, votos, retos, resultados y puntos, y todos los estudiantes salen de la sala.'))return;
 const ses=rid();if(DB){['jugadores','votos','tareas','pts','ips','ped','paq'].forEach(k=>R(k).remove());R('estado').set({slide:0,sesion:ses,rev:{}})}go(0,true);toast('🔄 Sala reiniciada. Los estudiantes salieron y deben volver a entrar.')}
$('#bNew').onclick=resetAll;$('#resetB').onclick=resetAll;
function waitFb(cb){if(window.__fbok)return cb(true);if(window.__fbko)return cb(false);addEventListener('fb-ready',()=>cb(true),{once:true});addEventListener('fb-error',()=>cb(false),{once:true})}
function startProf(){go(0,true);waitFb(ok=>{if(!ok){setDot(false,'Sin conexión a Firebase');return}DB=window.DBR;listen()});
 const url=location.origin+location.pathname;$('#joinUrl').textContent=url.replace(/^https?:\/\//,'');
 try{const q=qrcode(0,'M');q.addData(url);q.make();$('#qr').innerHTML=q.createSvgTag({cellSize:6,margin:2,scalable:true})}catch(e){$('#qr').hidden=true}}
function startEst(){setDot(false,'Conectando…');go(0,true);
 waitFb(ok=>{if(!ok){setDot(false,'Sin conexión');toast('No hay conexión. Revisa el internet y recarga la página.',6000);return}DB=window.DBR;
  const old=JSON.parse(localStorage.getItem('rd-me')||'null');
  R('estado').once('value').then(s=>{const v=s.val();listen();const ses=v&&v.sesion;
   if(old&&ses&&old.ses===ses){ME=old;presence();hello()}else{const t=setInterval(()=>{if(E.sesion){clearInterval(t);if(!ME)askName()}},200)}})})}
function startPrueba(){ME={id:'yo',n:ESTUDIO?'Tú':'Estudiante de prueba',ses:'p'};PL={yo:{n:ME.n,on:true,t:1}};E={slide:0,sesion:'p',rev:{}};setDot(true,ESTUDIO?'Modo estudio · a tu ritmo':'Modo prueba');
 if(ESTUDIO){document.title='Módulo 2 · Redes · estudio individual';$$('[data-est]').forEach(e=>e.innerHTML=e.dataset.est);$('#cvHola').textContent='¡Bienvenido!';$('.cover .mod').textContent='MÓDULO 2 · REDES · ESTUDIO'}
 const h=parseInt((location.hash.match(/l(\d+)/)||[])[1]||'1',10);go(h-1,true);onPlayers();hello();$('#bMe').textContent=''}

/* =================== votos en vivo =================== */
const VSEEN={};
$$('.vote').forEach(el=>{const v=el.dataset.v;$$('.op',el).forEach((b,i)=>{b.innerHTML=`<span class="fill"></span><span>${b.innerHTML}</span><b></b>`;
 b.onclick=()=>{if(ROLE==='prof'||!ME)return;const ok=+el.dataset.ok;if(ok>=0&&(E.rev||{})[v])return;put('votos/'+v+'/'+ME.id,i);SFX.pop();if(ROLE==='pru'&&ok>=0)setTimeout(()=>locSet('estado/rev/'+v,true),500)}})});
function renderVotes(){$$('.vote').forEach(el=>{const v=el.dataset.v,ok=+el.dataset.ok,d=VO[v]||{},vals=Object.values(d),tot=vals.length,ops=$$('.op',el);
 const cnt=ops.map((_,i)=>vals.filter(x=>x===i).length),mine=ME?d[ME.id]:undefined,rev=ok<0||!!(E.rev||{})[v];
 const bars=ROLE==='prof'||(mine!==undefined&&rev&&!(ESTUDIO&&ok<0));
 ops.forEach((b,i)=>{const p=tot?Math.round(cnt[i]/tot*100):0;b.querySelector('.fill').style.width=bars?p+'%':'0';b.querySelector('b').textContent=bars?(ROLE==='prof'?`${cnt[i]} · ${p}%`:p+'%'):'';
  b.classList.toggle('mine',mine===i);b.classList.toggle('ok',ok>=0&&rev&&i===ok);b.classList.toggle('no',ok>=0&&rev&&i!==ok)});
 const vs=el.querySelector('.vs'),label=i=>ops[i].children[1].textContent;
 if(ROLE==='prof')vs.innerHTML=`<span>👥 ${tot} respuesta${tot===1?'':'s'}</span>`+(ok>=0&&!rev?`<button class="btn a rev">👁 Revelar respuesta</button>`:'');
 else if(mine===undefined)vs.innerHTML='<span>Toca una opción para responder.</span>';
 else if(ok>=0&&!rev)vs.innerHTML='<span>✔ Respuesta enviada. Espera a que el profesor revele…</span>';
 else if(ok>=0)vs.innerHTML=mine===ok?'<span style="color:var(--g);font-weight:700">🎉 ¡Correcto!</span>':`<span style="color:var(--r);font-weight:700">La correcta era: ${esc(label(ok))}</span>`;
 else vs.innerHTML=ESTUDIO?'<span>✔ Respuesta guardada. ¡Gracias!</span>':`<span>✔ Votaste. Así va el grupo (${tot}).</span>`;
 const rb=vs.querySelector('.rev');if(rb)rb.onclick=()=>{put('estado/rev/'+v,true);SFX.win()};
 if(ok>=0&&rev&&mine!==undefined&&!VSEEN[v]&&ROLE!=='prof'){VSEEN[v]=1;if(mine===ok){SFX.ok();toast('🎉 ¡Acertaste la pregunta relámpago!')}else SFX.no()}})}

/* =================== retos y puntos =================== */
const TDONE={};
function task(id,msg){if(TDONE[id])return;TDONE[id]=1;if(ME)put('tareas/'+id+'/'+ME.id,true);SFX.win();conf(120);toast(msg||'🏅 ¡Reto completado!')}
const ACTS=[['zoom','🔭','Tipos de red'],['arq','🏗️','Arquitecto'],['ipq','🔍','IP o no IP'],['paq','📦','Viaje del paquete']];
const myRec=act=>ME?((PT[act]||{})[ME.id]||null):null;
/* guarda el resultado final de una actividad (solo el primer intento cuenta en vivo) */
function savePts(act,pts,ok){if(!ME)return false;const old=myRec(act);if(old&&old.fin&&!PRUEBA)return false;
 if(PRUEBA&&old&&old.fin&&old.pts>=pts)return false;put('pts/'+act+'/'+ME.id,{n:ME.n,pts:Math.round(pts),ok:ok||0,fin:true});return true}
function addPts(act,d,ok){if(!ME)return;tx('pts/'+act+'/'+ME.id,c=>({n:ME.n,pts:Math.round(((c&&c.pts)||0)+d),ok:((c&&c.ok)||0)+(ok?1:0),fin:true}))}
function totals(){const P={};ACTS.forEach(([a])=>Object.entries(PT[a]||{}).forEach(([id,r])=>{if(!r)return;const p=P[id]||(P[id]={id,n:r.n,pts:0,per:{}});p.per[a]=r.pts||0;p.pts+=r.pts||0;p.n=r.n||p.n}));
 return Object.values(P).sort((a,b)=>b.pts-a.pts)}
function myPtsRender(){const el=$('#bPts');if(!ME||ROLE==='prof'){el.textContent='';return}const t=totals().find(r=>r.id===ME.id);el.textContent=t&&t.pts?'⭐ '+fmt(t.pts):''}
/* tablero de una actividad (profesor) */
function lbRender(act){$$(`[data-lb="${act}"]`).forEach(box=>{const on=online().length,rows=Object.entries(PT[act]||{}).filter(([,r])=>r).map(([id,r])=>({id,...r})).sort((a,b)=>b.pts-a.pts);
 const fin=rows.filter(r=>r.fin).length;
 box.innerHTML=`<div class="lbh"><b>📊 En vivo</b><span class="scorepill">🏁 ${fin}/${on}</span></div><div class="rows">${rows.map((r,k)=>`<div class="lr"><span class="pos">${k<3?['🥇','🥈','🥉'][k]:k+1}</span><span class="nm2">${esc(r.n)}<small>${r.ok||0} aciertos</small></span><span class="pt">${fmt(r.pts)}</span></div>`).join('')||'<p class="note">Esperando resultados…</p>'}</div>`;
 const w=box.closest('.actwrap');if(w)w.classList.add('lbon')})}
onHook('pts',()=>ACTS.forEach(([a])=>lbRender(a)));
onHook('jugadores',()=>ACTS.forEach(([a])=>lbRender(a)));
