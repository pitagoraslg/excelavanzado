/* Láminas interactivas y las 5 actividades de «Hoy la clase es una red» (Módulo 2 · VibeCoding). */
'use strict';
const refit=()=>requestAnimationFrame(()=>fit());
const RD=n=>'RD$ '+Number(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});

/* =================== portada =================== */
const TYP=['LAN · WAN · PAN','192.168.1.1','módem → router → switch','📶 Wi-Fi','cliente ⇄ servidor','200 · 404 · 503'];let TYT=0;
enter.portada=()=>{clearInterval(TYT);let w=0,c=0,del=false;const el=$('#cvType');TYT=setInterval(()=>{const s=TYP[w];if(!del){c++;if(c>s.length+14)del=true}else{c-=2;if(c<=0){del=false;c=0;w=(w+1)%TYP.length}}el.textContent=s.slice(0,Math.min(c,s.length))},70)};
leave.portada=()=>clearInterval(TYT);

/* =================== 1 · ¿qué es una red? =================== */
const NETN={rt:['📶','Router',50,52],lap:['💻','Laptop',15,22],cel:['📱','Celular',85,22],imp:['🖨️','Impresora',14,82],tv:['📺','Smart TV',86,82],con:['🎮','Consola',50,13]};
const NETA={print:['lap','imp','🖨️ La tarea salió por la impresora. ¡Sin cables entre ellas, todo pasó por el router!','📄'],
 game:['con','cel','🎮 La consola y el celular juegan juntos porque están en la misma red.','🕹️'],
 photo:['cel','tv','🖼️ La foto del celular apareció en la TV. Compartir es la razón de ser de una red.','🖼️']};
let NETON=false,NETBUSY=false;
(function(){const d=$('#netd'),svg=$('#netSvg');
 svg.innerHTML=Object.entries(NETN).filter(([k])=>k!=='rt').map(([,n])=>`<line x1="${n[2]}" y1="${n[3]*.6875}" x2="50" y2="${52*.6875}"/>`).join('');
 d.insertAdjacentHTML('beforeend',Object.entries(NETN).map(([k,n])=>`<div class="nd off" data-k="${k}" style="left:${n[2]}%;top:${n[3]}%">${n[0]}<small>${n[1]}</small></div>`).join('')+'<span class="pk" id="netPk" hidden></span>')})();
function netSet(on){NETON=on;$('#netd').classList.toggle('on',on);$$('#netd .nd').forEach(n=>n.classList.toggle('off',!on));$('#netOn').textContent=on?'✂️ Desconectar':'🔗 Conectar en red';
 $('#netMsg').innerHTML=on?'✅ ¡Conectados! Ahora prueba las acciones.':'Sin red, cada aparato está solo.'}
$('#netOn').onclick=()=>{netSet(!NETON);NETON?SFX.ok():SFX.pop()};
$$('[data-na]').forEach(b=>b.onclick=()=>{if(NETBUSY)return;const a=NETA[b.dataset.na];
 if(!NETON){$('#netMsg').innerHTML='❌ No llega: los aparatos no están conectados. Primero toca <b>Conectar en red</b>.';SFX.no();const n=$(`#netd .nd[data-k="${a[0]}"]`);n.style.animation='shk .35s';setTimeout(()=>n.style.animation='',400);return}
 NETBUSY=true;const pk=$('#netPk'),A=NETN[a[0]],B=NETN[a[1]];pk.textContent=a[3];pk.hidden=false;pk.style.transition='none';pk.style.left=A[2]+'%';pk.style.top=A[3]+'%';SFX.send();
 requestAnimationFrame(()=>requestAnimationFrame(()=>{pk.style.transition='left .7s ease-in-out,top .7s ease-in-out';pk.style.left='50%';pk.style.top='52%'}));
 setTimeout(()=>{SFX.tick();pk.style.left=B[2]+'%';pk.style.top=B[3]+'%'},800);
 setTimeout(()=>{pk.hidden=true;NETBUSY=false;SFX.ok();$('#netMsg').innerHTML=a[2]},1600)});
leave.red=()=>{NETBUSY=false;$('#netPk').hidden=true};

/* =================== 2 · tipos de red =================== */
const ZT=[{k:'PAN',full:'Personal Area Network · red personal',rng:'Unos 10 metros: lo que llevas encima',w:6,ph:['img/red/smartwatch.jpg','Reloj inteligente en la muñeca','Crew · CC0'],d:'La red de <b>tus aparatos personales</b> conectados entre sí, casi siempre por <b>Bluetooth</b>.',ex:['🎧 Audífonos Bluetooth','⌚ Reloj inteligente','🎮 Control inalámbrico']},
 {k:'LAN',full:'Local Area Network · red local',rng:'Una casa, un aula o un edificio',w:24,ph:['img/router.jpg','Router Wi-Fi con antenas','Dinkun Chen · CC BY-SA 4.0'],d:'La red de <b>un solo lugar</b>. El Wi-Fi de tu casa y el laboratorio del liceo son LAN.',ex:['🏠 Wi-Fi de tu casa','🖥️ Laboratorio de computadoras','🖨️ Impresora de la oficina']},
 {k:'MAN',full:'Metropolitan Area Network · red de ciudad',rng:'Una ciudad entera (hasta unos 50 km)',w:58,ph:['img/red/fibra.jpg','Hilos de fibra óptica iluminados','BigRiz · CC BY-SA 3.0'],d:'Une <b>varios edificios de una misma ciudad</b>, casi siempre con <b>fibra óptica</b> como la de la foto.',ex:['🏦 Sucursales de un banco en la ciudad','🚦 Cámaras y semáforos','📶 Wi-Fi de los parques']},
 {k:'WAN',full:'Wide Area Network · red extensa',rng:'Países, continentes… el planeta',w:100,ph:['img/red/internet.jpg','Mapa de internet: cada línea es una conexión entre redes','The Opte Project · CC BY 2.5'],d:'Une redes de <b>países y continentes</b>. <b>Internet</b> es la WAN más grande: una red de redes. La imagen es un mapa real de internet.',ex:['🌐 Internet','🏧 Cajeros de un banco en todo el país','📹 Videollamada con Nueva York']}];
let ZI=0;
$('#ztabs').innerHTML=ZT.map((z,i)=>`<button class="zt" data-i="${i}"><b>${z.k}</b><small>${z.full.split(' · ')[1]}</small></button>`).join('');
function zShow(i){ZI=i;const z=ZT[i];$$('#ztabs .zt').forEach((b,k)=>b.classList.toggle('sel',k===i));
 const f=$('#zph'),im=f.querySelector('img');im.style.animation='none';void im.offsetWidth;im.style.animation='';im.src=z.ph[0];im.alt=z.ph[1];f.querySelector('figcaption').textContent='Foto: '+z.ph[2]+' · Wikimedia Commons';
 $('#zinfo').innerHTML=`<div class="full">${z.full}</div><h3>${z.k}</h3><p style="font-size:18px;margin-top:8px">${z.d}</p><div class="range"><div class="track"><i style="width:${z.w}%"></i></div><small><span>📏 Alcance</span><span>${z.rng}</span></small></div><div class="exs">${z.ex.map(e=>`<span class="chip">${e}</span>`).join('')}</div>`}
$$('#ztabs .zt').forEach(b=>b.onclick=()=>{zShow(+b.dataset.i);SFX.pop()});zShow(0);

/* =================== motor de preguntas (actividades 1 y 3) =================== */
function makeQuiz(C){const el=$(C.el);let Q=null,RAF=0,NXT=0;
 function stop(){cancelAnimationFrame(RAF);clearTimeout(NXT)}
 function start(practice){stop();Q={i:0,pts:0,ok:0,practice:practice||!ME,items:shuffle(C.items).slice(0,C.n)};SFX.go();card()}
 function card(){const it=Q.items[Q.i];Q.t0=performance.now();Q.lock=false;
  el.innerHTML=`<div class="row" style="justify-content:space-between;margin:0 0 10px"><span class="chip">${Q.i+1} de ${Q.items.length}</span>${Q.practice?'<span class="chip">🧪 Práctica · no suma</span>':''}<span class="scorepill">⭐ ${fmt(Q.pts)}</span></div>
  <div class="qcard"><div class="ct">${C.ask}</div><div class="em">${it[0]}</div><div class="tx ${C.mono?'mono':''}">${esc(it[1])}</div></div>
  <div class="qtime"><i id="${C.act}T"></i></div>
  <div class="qopts ${C.opts.length===3?'three':''}">${C.opts.map(o=>`<button class="qo" data-k="${o[0]}">${o[1]}<small>${o[2]}</small></button>`).join('')}</div><div class="qfb" id="${C.act}F"></div>`;
  $$('.qo',el).forEach(b=>b.onclick=()=>ans(b.dataset.k));refit();
  const bar=$('#'+C.act+'T');const tick=()=>{const f=(performance.now()-Q.t0)/(C.qt*1000);bar.style.width=Math.max(0,100-f*100)+'%';if(f>=1&&!Q.lock)return ans(null);if(!Q.lock)RAF=requestAnimationFrame(tick)};RAF=requestAnimationFrame(tick)}
 function ans(k){if(!Q||Q.lock)return;Q.lock=true;cancelAnimationFrame(RAF);const it=Q.items[Q.i],sec=(performance.now()-Q.t0)/1000,ok=k===it[2];
  let g=0;if(ok){g=100+Math.round(50*Math.max(0,1-sec/C.qt));Q.pts+=g;Q.ok++}
  $$('.qo',el).forEach(b=>{if(b.dataset.k===it[2])b.classList.add('ok');else if(b.dataset.k===k)b.classList.add('no')});
  $('#'+C.act+'F').innerHTML=(ok?`<b style="color:var(--g)">✅ +${g}</b> · `:k===null?'<b style="color:var(--a)">⏰ ¡Se acabó el tiempo!</b> · ':'<b style="color:var(--r)">❌ No.</b> · ')+it[3];
  ok?SFX.ok():SFX.no();el.querySelector('.scorepill').textContent='⭐ '+fmt(Q.pts);
  NXT=setTimeout(()=>{Q.i++;if(Q.i<Q.items.length)card();else finish()},ok?1500:2600)}
 function finish(){const saved=!Q.practice&&savePts(C.act,Q.pts,Q.ok);const p=Q.pts,o=Q.ok,n=Q.items.length;Q=null;SFX.win();conf(140);done(p,o,n,saved?'✅ Tus puntos ya están en el escalafón.':'')}
 function done(p,o,n,msg){el.innerHTML=`<div class="done"><div class="big">${o>=n*.9?'🏆':o>=n*.6?'🎉':'💪'}</div><h3 style="font-size:26px">${o} de ${n} correctas</h3><div class="pts">${fmt(p)} pts</div><p class="note" style="font-size:16px">${msg||''}</p><button class="btn ghost" id="${C.act}R">🔁 Practicar otra vez (no suma)</button></div>`;
  $('#'+C.act+'R').onclick=()=>start(true);refit()}
 function idle(){if(Q)return;const r=myRec(C.act);if(r&&r.fin&&!PRUEBA){done(r.pts,r.ok,C.n,'✅ Ya jugaste: tus puntos están en el escalafón.');return}
  el.innerHTML=`<div class="intro"><span class="ic">${C.icon}</span><div><b>${C.title}</b><span style="color:var(--mute)">${C.intro}</span></div></div>
   <div class="qopts ${C.opts.length===3?'three':''}" style="pointer-events:none;opacity:.85">${C.opts.map(o=>`<div class="qo" style="display:flex;flex-direction:column;justify-content:center;text-align:center">${o[1]}<small>${o[2]}</small></div>`).join('')}</div>
   <div class="row" style="justify-content:center;margin-top:18px"><button class="btn big" id="${C.act}S">${ME?'▶ Empezar':'▶ Probar (demostración)'}</button></div>
   <p class="note" style="text-align:center">${C.n} preguntas · ${C.qt} segundos cada una · acierto = 100 pts + bono por rapidez${ME&&!PRUEBA?' · solo cuenta el primer intento':''}</p>`;
  $('#'+C.act+'S').onclick=()=>start(false);refit()}
 return {idle,stop,get busy(){return !!Q}}}

/* =================== actividad 1 · del audífono al cable submarino =================== */
const ZQ=[['🎧','Tus audífonos Bluetooth conectados al celular','PAN','Bluetooth alcanza unos 10 metros: es tu red personal.'],
 ['⌚','El reloj inteligente que pasa tus pasos al celular','PAN','Aparatos que llevas encima, a pocos metros: PAN.'],
 ['🎮','El control inalámbrico de la consola','PAN','El control y la consola están a pocos metros: PAN.'],
 ['🏠','El Wi-Fi de tu casa','LAN','Una casa es una red local: LAN (sin cables se llama WLAN).'],
 ['🖥️','Las 20 computadoras del laboratorio del liceo','LAN','Un aula o un edificio: LAN.'],
 ['🖨️','La impresora que comparten todos en una oficina','LAN','Una oficina es una red local: LAN.'],
 ['🏦','La red que une las sucursales de un banco dentro de Santo Domingo','MAN','Varios edificios de una misma ciudad: MAN.'],
 ['🚦','Las cámaras y los semáforos conectados de una ciudad','MAN','Cubre una ciudad: MAN.'],
 ['📶','El Wi-Fi gratis de todos los parques del municipio','MAN','Un municipio o una ciudad entera: MAN.'],
 ['🌐','Internet','WAN','Internet es la WAN más grande del mundo: una red de redes.'],
 ['📹','Una videollamada con tu primo en Nueva York','WAN','Cruza países: WAN.'],
 ['🏧','Los cajeros de un banco en todo el país','WAN','Todo un país: WAN.']];
const QZ=makeQuiz({el:'#a1',act:'zoom',items:ZQ,n:10,qt:15,icon:'🔭',title:'¿Qué tamaño de red es?',intro:'Aparece una red de la vida real. Toca PAN, LAN, MAN o WAN antes de que se acabe el tiempo.',ask:'¿QUÉ TIPO DE RED ES?',
 opts:[['PAN','PAN','personal'],['LAN','LAN','local'],['MAN','MAN','ciudad'],['WAN','WAN','países']]});
enter.a1=()=>{QZ.idle();lbRender('zoom')};leave.a1=()=>{};

/* =================== cable submarino =================== */
const LAY=['Polietileno: la piel exterior','Cinta de Mylar (plástico)','Alambres de acero: armadura contra anclas y redes de pesca','Barrera de aluminio contra el agua','Policarbonato','Tubo de cobre: lleva electricidad a los amplificadores','Vaselina que rellena y protege','<b>Fibras ópticas: ¡aquí viajan tus datos como luz!</b> 💡'];
$('#layers').innerHTML=LAY.map((l,i)=>`<button data-i="${i}"><i>${i+1}</i><span>${l}</span></button>`).join('');
$$('#layers button').forEach(b=>b.onclick=()=>{$$('#layers button').forEach(x=>x.classList.toggle('sel',x===b));+b.dataset.i===7?SFX.ok():SFX.pop()});
let TRIPT=0;$('#tripB').onclick=()=>{const d=$('#tripDot'),ms=$('#tripMs');clearInterval(TRIPT);d.style.transition='none';d.style.left='0';d.style.opacity='1';SFX.send();
 requestAnimationFrame(()=>requestAnimationFrame(()=>{d.style.transition='left 1.4s cubic-bezier(.5,0,.5,1)';d.style.left='calc(100% - 18px)'}));
 const t0=performance.now();TRIPT=setInterval(()=>{const f=Math.min(1,(performance.now()-t0)/1400);ms.textContent=Math.round(f*45)+' ms';if(f>=1){clearInterval(TRIPT);SFX.ping();toast('⚡ 45 milisegundos para cruzar el Atlántico: unas 7 veces más rápido que un parpadeo.',4200)}},40)};

/* =================== equipos =================== */
const EQ=[['img/red/modem.jpg','Módem','VulcanSphere · CC BY 4.0','Conecta tu casa con el <b>proveedor de internet</b>. Traduce la señal que llega por el cable o la fibra en datos que entienden tus aparatos.','🗣️ Es el traductor: habla el idioma de la calle y el de tu casa.','Si su luz de internet está apagada o en rojo, el problema es afuera.'],
 ['img/router.jpg','Router','Dinkun Chen · CC BY-SA 4.0','<b>Dirige</b> cada paquete por el camino correcto y le da una <b>dirección IP</b> a cada aparato de la casa.','👮 Es el policía de tránsito: decide por dónde va cada paquete.','Casi siempre trae Wi-Fi incluido. Su IP suele ser 192.168.1.1'],
 ['img/switch.jpg','Switch','ProjectManhattan · CC BY-SA 3.0','Conecta <b>muchos aparatos por cable</b> dentro de la misma red y entrega cada dato solo a quien le toca.','🏢 Es el conserje del edificio: lleva cada paquete al apartamento correcto.','Viene con 8, 24 o 48 puertos. Lo verás en laboratorios y oficinas.'],
 ['img/red/accesspoint.jpg','Punto de acceso Wi-Fi','Pjpearce · CC0','Convierte la red de cable en una red <b>sin cables</b> usando ondas de radio: el <b>Wi-Fi</b>.','📻 Es una emisora: transmite la red por el aire hasta tu celular.','Las paredes y la distancia debilitan la señal: por eso un colegio necesita varios.']];
$('#eqs').innerHTML=EQ.map((q,i)=>`<div class="eq rv" style="--i:${i}"><div class="in"><div class="f"><img src="${q[0]}" alt="${q[1]}"><span class="cr">${q[2]}</span><div class="lbl"><b>${q[1]}</b><small>Toca para ver qué hace ↻</small></div></div><div class="b"><h3>${q[1]}</h3><div>${q[3]}</div><div class="an">${q[4]}</div><em>💡 ${q[5]}</em></div></div></div>`).join('');
$$('#eqs .eq').forEach(f=>f.onclick=()=>{f.classList.toggle('on');SFX.pop()});

/* =================== ¿y si se apaga uno? =================== */
const CH=[['net','☁️','Internet',true],['modem','📟','Módem'],['router','📶','Router + Wi-Fi'],['switch','🔀','Switch']];
const PW={modem:true,router:true,switch:true};
function chRender(){$('#chainx').innerHTML=CH.map((c,i)=>(i?`<span class="ar ${(!PW[c[0]]||CH.slice(1,i).some(x=>!PW[x[0]]))?'dead':''}">➜</span>`:'')+`<button class="cx ${c[3]?'fixed':''} ${!c[3]&&!PW[c[0]]?'off':''}" data-k="${c[0]}"><span>${c[1]}</span><b>${c[2]}</b><small>${c[3]?'siempre':PW[c[0]]?'⏻ encendido':'⏻ apagado'}</small></button>`).join('');
 $$('#chainx .cx').forEach(b=>{if(b.classList.contains('fixed'))return;b.onclick=()=>{PW[b.dataset.k]=!PW[b.dataset.k];PW[b.dataset.k]?SFX.ok():SFX.boom();chRender()}});
 const m=PW.modem,r=PW.router,s=PW.switch,y=v=>v?'✅':'❌';
 const D=[['📱','Celular','por Wi-Fi',`🌐 Internet ${y(r&&m)}<br>🖨️ Imprimir ${y(r&&s)}`],['💻','Laptop','por cable al switch',`🌐 Internet ${y(s&&r&&m)}<br>🖨️ Imprimir ${y(s)}`],['🖨️','Impresora','por cable al switch',`Recibe de la laptop ${y(s)}<br>Recibe del celular ${y(r&&s)}`]];
 $('#devs').innerHTML=D.map(d=>`<div class="dv"><div class="e">${d[0]}</div><b>${d[1]}</b><small style="color:var(--mute)">${d[2]}</small><div style="margin-top:6px">${d[3]}</div></div>`).join('');
 const off=['modem','router','switch'].filter(k=>!PW[k]);
 $('#chainWhy').innerHTML=!off.length?'💡 Todo encendido: el celular usa el <b>Wi-Fi</b>, la laptop y la impresora usan <b>cable</b> por el switch, y todos salen a internet por el <b>módem</b>.':
  off.length>1?'💡 Con varios equipos apagados casi nada funciona. Los técnicos revisan <b>uno por uno</b>, empezando por el módem.':
  !m?'💡 <b>Sin módem no hay internet</b>… pero la red de la casa sigue viva: la laptop todavía imprime. ¡La LAN funciona sin internet!':
  !r?'💡 <b>Sin router</b> no hay Wi-Fi y nadie sale a internet. La laptop todavía imprime porque el <b>switch</b> las une por cable.':
  '💡 <b>Sin switch</b>, la laptop y la impresora quedan sueltas. El celular sigue con internet por Wi-Fi, pero ya no puede imprimir.'}
chRender();

/* =================== actividad 2 · arquitecto de redes =================== */
const SHOP={modem:['📟','Módem de fibra','Lo instala el proveedor',0,'modem'],rb:['📶','Router Wi-Fi básico','4 puertos · hasta 20 aparatos',2500,'router'],rg:['🚀','Router gamer','4 puertos · Wi-Fi muy potente',14000,'router'],
 s8:['🔀','Switch de 8 puertos','Conecta 8 cables',1800,'switch',8],s24:['🔀','Switch de 24 puertos','Conecta 24 cables',6500,'switch',24],ap:['📡','Punto de acceso Wi-Fi','Lleva el Wi-Fi a otra zona',3200,'ap'],
 reg:['🔌','Regleta eléctrica','6 enchufes',600,'x','Una regleta reparte electricidad, no internet.'],ant:['📺','Antena de TV','Canales gratis',1200,'x','La antena de TV recibe canales, no conecta aparatos a internet.']};
const SHOPK=['modem','rb','rg','s8','s24','ap','reg','ant'];
const CASES=[{ic:'🏠',t:'Casa de la familia Pérez',need:'4 celulares, una smart TV y una laptop, todos por Wi-Fi.',bud:5000,exp:['modem','router'],best:2500,pc:0,devs:'📱📱📱📱📺💻'},
 {ic:'🖥️',t:'Laboratorio del liceo',need:'20 computadoras con cable y Wi-Fi para la laptop del profesor.',bud:12000,exp:['modem','router','switch'],best:9000,pc:20,devs:'🖥️ ×20'},
 {ic:'🏫',t:'Colegio de dos pisos',need:'20 computadoras con cable en el primer piso y Wi-Fi para las aulas del segundo piso, lejos del router.',bud:16000,exp:['modem','router','switch','ap'],best:12200,pc:20,devs:'🖥️ ×20 · 📱 2.º piso'}];
const WHYX={modem:'Justo después de Internet va el <b>módem</b>: traduce la señal del proveedor.',router:'Después del módem va el <b>router</b>: reparte la conexión y le da una IP a cada aparato (y trae Wi-Fi).',
 switch:'Para 20 computadoras con cable hace falta un <b>switch</b>: el router solo tiene 4 puertos.',ap:'El segundo piso está lejos del router: hace falta un <b>punto de acceso Wi-Fi</b> conectado al switch.'};
let AQ=null;
function arqStart(practice){AQ={c:0,slots:[],fails:0,pts:0,perfect:0,practice:practice||!ME,lock:false,res:[]};arqNew();SFX.go()}
function arqNew(){const C=CASES[AQ.c];AQ.slots=C.exp.map(()=>null);AQ.fails=0;AQ.solved=false;arqRender('Toca un equipo de la tienda para ponerlo en el siguiente espacio. Toca un espacio lleno para quitarlo.','')}
const arqCost=()=>AQ.slots.reduce((s,k)=>s+(k?SHOP[k][3]:0),0);
function arqRender(msg,cls){const el=$('#a2'),C=CASES[AQ.c],nx=AQ.slots.indexOf(null),cost=arqCost(),over=cost>C.bud;
 el.innerHTML=`<div class="row" style="justify-content:space-between;margin:0 0 10px"><div class="casedots">${CASES.map((_,i)=>`<i class="${i<AQ.c?'ok':i===AQ.c?'cur':''}"></i>`).join('')}</div>${AQ.practice?'<span class="chip">🧪 Práctica · no suma</span>':''}<span class="scorepill">⭐ ${fmt(AQ.pts)}</span></div>
 <div class="case"><span class="ic">${C.ic}</span><div><h3>Cliente ${AQ.c+1}: ${C.t}</h3><div class="need">${C.need}</div><div style="margin-top:4px;font-size:18px">${C.devs}</div></div><div class="bud"><small>Presupuesto</small><b>${RD(C.bud)}</b></div></div>
 <div class="plan" id="plan"><div class="end">☁️<small>Internet</small></div>${AQ.slots.map((k,i)=>`<span class="wire"></span><button class="slot ${k?'full':''} ${i===nx&&!AQ.solved?'next':''}" data-i="${i}">${k?`<span class="e">${SHOP[k][0]}</span>${SHOP[k][1]}`:`<span class="e" style="opacity:.4">＋</span>Espacio ${i+1}`}</button>`).join('')}<span class="wire"></span><div class="end">${C.devs.slice(0,2)}<small>Aparatos</small></div></div>
 <div class="store">${SHOPK.map(k=>{const s=SHOP[k];return`<button class="it" data-k="${k}" ${AQ.solved?'disabled':''}><span class="e">${s[0]}</span><span><b>${s[1]}</b><small>${s[2]}</small><span class="pr">${s[3]?RD(s[3]):'Incluido'}</span></span></button>`}).join('')}</div>
 <div class="arqbar"><span>Total: <b class="tot" style="color:${over?'var(--r)':'var(--g)'}">${RD(cost)}</b></span>${AQ.solved?`<button class="btn big" id="arqNext">${AQ.c<CASES.length-1?'Siguiente cliente ▶':'🏁 Ver mi resultado'}</button>`:`<button class="btn c big" id="arqTest" ${nx>=0?'disabled':''}>⚡ Probar la red</button>`}</div>
 <div class="arqmsg ${cls||''}" id="arqMsg">${msg}</div>`;
 $$('#a2 .it').forEach(b=>b.onclick=()=>{if(AQ.lock||AQ.solved)return;const i=AQ.slots.indexOf(null);if(i<0){toast('Todos los espacios están llenos. Toca uno para quitarlo.');SFX.no();return}AQ.slots[i]=b.dataset.k;SFX.click();arqRender('Cuando llenes todos los espacios, toca <b>⚡ Probar la red</b>.','')});
 $$('#a2 .slot').forEach(b=>b.onclick=()=>{if(AQ.lock||AQ.solved)return;const i=+b.dataset.i;if(AQ.slots[i]){AQ.slots[i]=null;SFX.pop();arqRender('Equipo quitado.','')}});
 refit();const t=$('#arqTest');if(t)t.onclick=arqTest;const n=$('#arqNext');if(n)n.onclick=()=>{if(AQ.c<CASES.length-1){AQ.c++;arqNew()}else arqFinish()}}
function arqCheck(){const C=CASES[AQ.c];for(let i=0;i<C.exp.length;i++){const k=AQ.slots[i],s=SHOP[k];
  if(s[4]==='x')return[i,s[5]];if(s[4]!==C.exp[i])return[i,WHYX[C.exp[i]]];if(s[4]==='switch'&&s[5]<C.pc)return[i,`Un switch de ${s[5]} puertos no alcanza para ${C.pc} computadoras.`]}
 const c=arqCost();if(c>C.bud)return[-1,`La red funcionaría, pero te pasaste del presupuesto por <b>${RD(c-C.bud)}</b>. Busca equipos más baratos.`];return null}
function arqTest(){if(AQ.lock)return;AQ.lock=true;const bad=arqCheck(),wires=$$('#plan .wire'),slots=$$('#plan .slot'),stop=bad?(bad[0]<0?slots.length:bad[0]):slots.length;SFX.send();
 for(let i=0;i<=stop;i++)setTimeout(()=>{if(wires[i])wires[i].classList.add('live');if(i<stop&&slots[i]){slots[i].classList.add('good');SFX.tick()}
  if(i===stop){AQ.lock=false;const C=CASES[AQ.c];
   if(bad){AQ.fails++;if(slots[bad[0]])slots[bad[0]].classList.add('bad');SFX.no();const m=$('#arqMsg');m.className='arqmsg no';m.innerHTML='❌ '+bad[1]+' <span class="note">(−80 pts por intento fallido)</span>'}
   else{const cost=arqCost(),cheap=cost<=C.best,g=Math.max(150,400-80*AQ.fails)+(cheap?100:0);AQ.pts+=g;if(!AQ.fails&&cheap)AQ.perfect++;AQ.solved=true;SFX.win();conf(90);
    arqRender(`✅ <b>¡La red funciona!</b> Costo: ${RD(cost)}. +${g} pts. ${cheap?'💰 ¡Elegiste la opción más barata! (+100)':'Funciona, pero había una opción más barata. 😉'}`,'ok');$$('#plan .wire').forEach(w=>w.classList.add('live'));$$('#plan .slot').forEach(s=>s.classList.add('good'))}}},i*260)}
function arqFinish(){const saved=!AQ.practice&&savePts('arq',AQ.pts,AQ.perfect);const p=AQ.pts,o=AQ.perfect;AQ=null;SFX.fanfare();conf(200);arqDone(p,o,saved?'✅ Tus puntos ya están en el escalafón.':'')}
function arqDone(p,o,msg){$('#a2').innerHTML=`<div class="done"><div class="big">🏗️</div><h3 style="font-size:26px">3 clientes atendidos · ${o} redes perfectas</h3><div class="pts">${fmt(p)} pts</div><p class="note" style="font-size:16px">${msg||''}</p>
 <div class="why" style="text-align:left">💡 El orden siempre es el mismo: <b>Internet → módem → router → switch</b> (para muchos cables) <b>→ punto de acceso</b> (para llevar el Wi-Fi lejos).</div><div class="row" style="justify-content:center"><button class="btn ghost" id="arqR">🔁 Practicar otra vez (no suma)</button></div></div>`;$('#arqR').onclick=()=>arqStart(true);refit()}
function arqIdle(){if(AQ)return;const r=myRec('arq');if(r&&r.fin&&!PRUEBA){arqDone(r.pts,r.ok,'✅ Ya jugaste: tus puntos están en el escalafón.');return}
 $('#a2').innerHTML=`<div class="intro"><span class="ic">🏗️</span><div><b>Eres el técnico de redes del barrio.</b><span style="color:var(--mute)">Tres clientes necesitan internet. Elige los equipos en el orden correcto, sin pasarte del presupuesto, y prueba la red.</span></div></div>
 <div class="g3">${CASES.map(c=>`<div class="panel"><div style="font-size:40px">${c.ic}</div><h3>${c.t}</h3><p class="note" style="margin:0">${c.need}</p><p style="margin:6px 0 0;font:700 16px var(--mono);color:var(--g)">${RD(c.bud)}</p></div>`).join('')}</div>
 <div class="row" style="justify-content:center;margin-top:18px"><button class="btn big" id="arqS">${ME?'▶ Empezar':'▶ Probar (demostración)'}</button></div>
 <p class="note" style="text-align:center">Red que funciona al primer intento = 400 pts · −80 por intento fallido · +100 si elegiste lo más barato${ME&&!PRUEBA?' · solo cuenta el primer intento':''}</p>`;
 $('#arqS').onclick=()=>arqStart(false);refit()}
enter.a2=()=>{arqIdle();lbRender('arq')};

/* =================== dirección IP =================== */
function classify(s){s=String(s||'').trim();if(!s)return{v:false,why:'Escribe una dirección.'};if(s.includes(':'))return{v:false,v6:true,why:'Esa es una dirección <b>IPv6</b> (la versión nueva, con letras y dos puntos). Busca la <b>IPv4</b>: cuatro números separados por puntos.'};
 const p=s.split('.');if(p.length!==4)return{v:false,why:`Tiene ${p.length} ${p.length===1?'número':'números'}: una IP tiene exactamente <b>4</b>.`};
 for(const x of p){if(!/^\d{1,3}$/.test(x))return{v:false,why:`«${esc(x)||'vacío'}» no es un número del 0 al 255.`};if(+x>255)return{v:false,why:`<b>${+x}</b> se pasa: cada número llega hasta <b>255</b>.`}}
 const [a,b]=p.map(Number);let t='pub';if(a===10||(a===192&&b===168)||(a===172&&b>=16&&b<=31))t='priv';else if(a===127)t='local';else if(a===169&&b===254)t='apipa';else if(a===100&&b>=64&&b<=127)t='cgnat';else if(a===0||a>=224)t='esp';
 return{v:true,t,p:p.map(Number)}}
const OCT=['<b class="oc0">192</b> y <b class="oc1">168</b> dicen <b>en qué red</b> estás. Casi todas las casas usan 192.168: es la “calle” privada más famosa.','<b class="oc0">192</b> y <b class="oc1">168</b> dicen <b>en qué red</b> estás. Casi todas las casas usan 192.168: es la “calle” privada más famosa.',
 '<b class="oc2">1</b> es el “sector” dentro de la red. Unos routers usan 0 y otros 1. Todos los aparatos de tu casa comparten estos tres primeros números.','<b class="oc3">25</b> es <b>tu aparato</b>. El router se lo dio a tu celular. El router mismo casi siempre es el <b>.1</b>, y cada aparato recibe un número distinto.'];
$('#ipbig').innerHTML=[192,168,1,25].map((n,i)=>`<button class="oc${i}" data-i="${i}">${n}</button>`).join('<span class="dt">.</span>');
function octShow(i){$('#ipexp').innerHTML=OCT[i];$$('#ipbig button').forEach((b,k)=>b.style.background=k===i||(i<2&&k<2)?'#ffffff14':'')}
$$('#ipbig button').forEach(b=>b.onclick=()=>{octShow(+b.dataset.i);SFX.pop()});octShow(3);
$('#ipb').innerHTML=[192,168,1,25].map((n,i)=>`<input class="oc${i}" inputmode="numeric" maxlength="4" value="${n}" aria-label="Número ${i+1}">`).join('<span>.</span>');
const TNAME={priv:'🏠 IP <b>privada</b>: sirve dentro de una casa, escuela u oficina.',pub:'🌎 IP <b>pública</b>: es única en todo internet.',local:'🔁 127.x.x.x es <b>tu propio equipo</b> hablando consigo mismo.',apipa:'⚠️ 169.254 aparece cuando el equipo <b>no encontró router</b>.',cgnat:'📶 IP <b>compartida del operador</b> de datos móviles.',esp:'🧪 Es una dirección <b>especial</b>, reservada para otros usos.'};
function ipbCheck(){const s=$$('#ipb input').map(i=>i.value.trim()).join('.'),r=classify(s),el=$('#ipres');el.className='ipres '+(r.v?'ok':'no');el.innerHTML=r.v?'✅ <span class="mono">'+esc(s)+'</span> es válida · '+TNAME[r.t]:'❌ No válida: '+r.why}
$$('#ipb input').forEach(i=>i.oninput=()=>{SFX.type();ipbCheck()});ipbCheck();

/* privada y pública */
const HS=[['🏠','Casa de Ana','200.88.14.5'],['🏡','Casa de Luis','152.166.3.40'],['🏘️','Casa de Sofía','190.80.212.9']];let HSON=false;
function hsRender(){$('#houses').innerHTML=HS.map(h=>`<div class="house"><div class="roof">${h[0]}</div><b>${h[1]}</b><div><span class="pub">🌎 ${h[2]}</span></div><div class="lan"><div class="${HSON?'same':''}">📶 192.168.1.1</div><div class="${HSON?'same':''}">💻 192.168.1.10</div><div class="${HSON?'same':''}">📱 192.168.1.11</div></div></div>`).join('');$('#hsB').textContent=HSON?'↺ Volver':'👀 Mostrar quién se repite'}
$('#hsB').onclick=()=>{HSON=!HSON;hsRender();if(HSON){SFX.ping();toast('😮 Las tres casas usan las mismas IP privadas… y no chocan: hacia internet cada casa sale con su IP pública.',5000)}else SFX.pop()};hsRender();

/* =================== actividad 3 · detective de IP =================== */
const DEV={Android:['Abre <b>Ajustes</b> ⚙️','Entra a <b>Conexiones</b> o <b>Red e internet</b> → <b>Wi-Fi</b>','Toca el engranaje ⚙️ de la red a la que estás conectado','Busca <b>Dirección IP</b> (a veces está dentro de <b>Avanzado</b> o <b>Ver más</b>)'],
 iPhone:['Abre <b>Ajustes</b> ⚙️','Toca <b>Wi-Fi</b>','Toca la <b>ⓘ</b> al lado de tu red','Mira <b>Dirección IP</b> en la sección IPv4'],
 Windows:['Presiona la tecla <b>Windows</b> y escribe <code>cmd</code>','Abre el <b>Símbolo del sistema</b>','Escribe <code>ipconfig</code> y presiona <b>Enter</b>','Busca la línea <b>Dirección IPv4</b>'],
 Mac:['Abre  → <b>Ajustes del Sistema</b>','Entra a <b>Wi-Fi</b> y toca <b>Detalles…</b> junto a tu red','Abre la pestaña <b>TCP/IP</b>','Mira <b>Dirección IP</b>'],
 Chromebook:['Toca la hora, abajo a la derecha','Toca el nombre de tu red Wi-Fi','Toca tu red conectada','Abre <b>Red</b> y mira <b>Dirección IP</b>']};
let DTAB=/iPhone|iPad/.test(navigator.userAgent)?'iPhone':/Android/.test(navigator.userAgent)?'Android':/Mac/.test(navigator.platform)?'Mac':/CrOS/.test(navigator.userAgent)?'Chromebook':'Windows';
function dTabs(){$('#dtabs').innerHTML=Object.keys(DEV).map(k=>`<button class="${k===DTAB?'sel':''}" data-k="${k}">${{Android:'🤖',iPhone:'🍎',Windows:'🪟',Mac:'💻',Chromebook:'🌐'}[k]} ${k}</button>`).join('');
 $('#dsteps').innerHTML=DEV[DTAB].map(s=>`<li>${s}</li>`).join('');$$('#dtabs button').forEach(b=>b.onclick=()=>{DTAB=b.dataset.k;SFX.click();dTabs()})}
dTabs();
$('#dForm').onsubmit=e=>{e.preventDefault();const s=$('#dIn').value.trim().replace(/,/g,'.'),r=classify(s),el=$('#dRes');el.hidden=false;el.className='ipres '+(r.v?'ok':'no');
 if(!r.v){el.innerHTML='🤔 '+r.why;SFX.no();return}
 const p=r.p;el.innerHTML=r.t==='priv'?`🕵️ ¡Caso resuelto! <span class="mono">${esc(s)}</span> es una IP <b>privada</b>: te la dio tu router.<br>Red: <b class="mono">${p.slice(0,3).join('.')}</b> · Tu aparato es el <b class="mono">${p[3]}</b> · Tu router seguramente es <b class="mono">${p.slice(0,3).join('.')}.1</b>`:
  r.t==='cgnat'?`📶 <span class="mono">${esc(s)}</span> es una IP <b>compartida del operador</b>: estás usando datos móviles. ¡Conéctate al Wi-Fi y vuelve a buscarla!`:`🔎 <span class="mono">${esc(s)}</span> es válida · ${TNAME[r.t]}`;
 if(ME){put('ips/'+ME.id,{ip:s,t:now()});task('ip','🕵️ ¡Encontraste tu dirección IP!')}};
function dWall(){const L=Object.values(IPS||{}).filter(x=>x&&x.ip).map(x=>x.ip),cnt={};L.forEach(ip=>cnt[ip]=(cnt[ip]||0)+1);
 const show=ROLE==='prof'||PRUEBA||(ME&&(IPS||{})[ME.id]);
 if(!L.length){$('#dWall').innerHTML='<span style="color:var(--mute);border:none;background:none;font:500 16px Inter">Las IP aparecerán aquí, sin nombres…</span>';$('#dBars').innerHTML='';$('#dWow').hidden=true;return}
 if(!show){$('#dWall').innerHTML=`<span style="color:var(--mute);border:none;background:none;font:500 16px Inter">🔒 ${L.length} compañeros ya enviaron su IP. Envía la tuya para ver el muro.</span>`;$('#dBars').innerHTML='';$('#dWow').hidden=true;return}
 $('#dWall').innerHTML=L.map(ip=>{const t=classify(ip).t;return`<span class="${cnt[ip]>1?'dup':t==='priv'?'priv':'pubx'}">${esc(ip)}</span>`}).join('');
 const G={};L.forEach(ip=>{const c=classify(ip),g=c.t==='priv'?c.p.slice(0,3).join('.')+'.x':c.t==='cgnat'?'datos móviles':'otras';G[g]=(G[g]||0)+1});
 const top=Object.entries(G).sort((a,b)=>b[1]-a[1]).slice(0,5),mx=top[0][1];
 $('#dBars').innerHTML=top.map(([g,n])=>`<div><span>${esc(g)}</span><i style="width:${n/mx*100}%"></i><em>${n}</em></div>`).join('');
 const dup=Object.entries(cnt).filter(([,n])=>n>1).sort((a,b)=>b[1]-a[1])[0],p192=L.filter(ip=>ip.startsWith('192.168.')).length,w=$('#dWow');w.hidden=false;
 w.innerHTML=dup?`😮 <b>${dup[1]} compañeros</b> tienen exactamente la misma IP <b class="mono">${esc(dup[0])}</b> en casas distintas… y no chocan. ¡Por eso se llama <b>privada</b>!`:
  `🏘️ <b>${p192} de ${L.length}</b> empiezan con <b class="mono">192.168</b>: casi todas las casas usan la misma “calle” privada.`}
onHook('ips',dWall);dWall();

/* reto: ¿válida, privada o pública? */
const IPQ=[['192.168.1.300','no','300 se pasa: cada número llega hasta 255.'],['10.0.0.5','priv','Empieza con 10: privada.'],['8.8.8.8','pub','Es un servidor público muy famoso de Google.'],['172.16.5.4','priv','Entre 172.16 y 172.31: privada.'],
 ['256.1.1.1','no','256 se pasa de 255.'],['192.168.0.1','priv','Empieza con 192.168: privada. Es la IP típica de un router.'],['142.250.78.14','pub','Es pública: pertenece a servidores de Google.'],['1.1.1.1','pub','Pública: es un servidor muy conocido de internet.'],
 ['192.168.1','no','Solo tiene 3 números; una IP tiene 4.'],['200.88.45.10','pub','Pública: no empieza con 10, 172.16–31 ni 192.168.'],['10.10.10.10','priv','Empieza con 10: privada.'],['192.168.1.1.5','no','Tiene 5 números; una IP tiene 4.'],
 ['157.240.1.35','pub','Pública: no está en los rangos privados.'],['172.20.0.8','priv','172.20 está entre 172.16 y 172.31: privada.'],['19.168.1.10','pub','¡Ojo! Empieza con 19, no con 192: es pública.'],['192.168.-1.4','no','En una IP no existen números negativos.']].map(x=>['🔢',x[0],x[1],x[2]]);
const QIP=makeQuiz({el:'#a3b',act:'ipq',items:IPQ,n:10,qt:12,icon:'🔍',mono:true,title:'¿IP o no IP?',intro:'Aparece una dirección. Decide si no es válida, si es privada (de una casa) o si es pública (de internet).',ask:'ESTA DIRECCIÓN ES…',
 opts:[['no','❌ No válida','algo está mal'],['priv','🏠 Privada','10 · 172.16–31 · 192.168'],['pub','🌎 Pública','única en internet']]});
enter.a3b=()=>{QIP.idle();lbRender('ipq')};

/* =================== cliente y servidor =================== */
let CSB=false;$$('[data-cs]').forEach(b=>b.onclick=()=>{if(CSB)return;CSB=true;const ok=b.dataset.cs==='ok',pk=$('#csPk');
 const mv=(from,to,txt,bg,col,ms)=>{pk.textContent=txt;pk.style.background=bg;pk.style.color=col;pk.style.transition='none';pk.style.left=from;pk.style.opacity=1;requestAnimationFrame(()=>requestAnimationFrame(()=>{pk.style.transition=`left ${ms}ms ease-in-out`;pk.style.left=to}))};
 mv('8%','92%',ok?'GET /video':'GET /pagina-que-no-existe','var(--c)','#03202b',900);SFX.send();
 setTimeout(()=>{SFX.tick();mv('92%','8%',ok?'200 OK 🎬':'404 ❓','var('+(ok?'--g':'--r')+')',ok?'#06231a':'#2b0606',900)},1100);
 setTimeout(()=>{CSB=false;pk.style.opacity=0;ok?SFX.ok():SFX.no();toast(ok?'🎬 <b>200 OK</b>: el servidor encontró el video y lo envió.':'❓ <b>404</b>: el servidor respondió, pero esa página no existe.')},2100)});

/* =================== actividad 4 · restaurante servidor =================== */
const MENU={'/menu':['📋','Menú del día','Prueba estas direcciones: /pizza · /hamburguesa · /jugo · /postre · /foto-del-dia'],'/pizza':['🍕','Pizza recién horneada','Tu pedido llegó del servidor.'],
 '/hamburguesa':['🍔','Hamburguesa doble','Tu pedido llegó del servidor.'],'/jugo':['🧃','Jugo de chinola','Tu pedido llegó del servidor.'],'/postre':['🍰','Bizcocho dominicano','Tu pedido llegó del servidor.'],'/foto-del-dia':['🌄','Foto del día','Las imágenes grandes tardan más en llegar.']};
const normPath=s=>{s=String(s||'').trim().toLowerCase().replace(/^https?:\/\//,'').replace(/^restaurante\.do/,'').replace(/\s+/g,'-');if(!s.startsWith('/'))s='/'+s;return s==='/'?'/menu':s.slice(0,30)};
$('#rMenu').innerHTML=Object.keys(MENU).concat(['/helado']).map(p=>`<button data-p="${p}">${p}</button>`).join('');
function pedir(p){if(!ME){toast('Entra con tu nombre para pedir.');return}p=normPath(p);$('#rIn').value=p;
 const mine=Object.values(PED).filter(x=>x&&x.u===ME.id&&x.st==='w').length;if(mine>=3){toast('⏳ Ya tienes 3 pedidos esperando. ¡El servidor está ocupado!');SFX.no();return}
 push('ped',{u:ME.id,n:ME.n,q:p,t:now(),st:'w'});SFX.send()}
$('#rForm').onsubmit=e=>{e.preventDefault();pedir($('#rIn').value)};
$$('#rMenu button').forEach(b=>b.onclick=()=>pedir(b.dataset.p));
$$('#modes [data-m]').forEach(b=>b.onclick=()=>{put('estado/rest',{modo:b.dataset.m});b.dataset.m==='caido'?SFX.boom():SFX.ok()});
$('#pedClr').onclick=()=>{if(DB)R('ped').remove();else{PED={};onData('ped')}SFX.pop()};
const PSEEN={};let LASTM='normal';
const chip=st=>st==='w'?'<span class="cw">⏳ espera</span>':`<span class="c${st}">${st}</span>`;
function restRender(){const modo=(E.rest&&E.rest.modo)||'normal',L=Object.entries(PED||{}).filter(([,x])=>x).map(([id,x])=>({id,...x})).sort((a,b)=>b.t-a.t);
 const w=L.filter(x=>x.st==='w').length,c=s=>L.filter(x=>x.st===s).length,box=$('#srvBox');
 $('#c200').textContent=c(200);$('#c404').textContent=c(404);$('#c503').textContent=c(503);
 $('#srvState').textContent=modo==='caido'?'💥 Servidor caído':modo==='lento'?'🐢 Servidor saturado':w>8?'🔥 ¡Muchos pedidos!':'🟢 Servidor en línea';
 const ld=Math.min(100,modo==='caido'?0:w*8);$('#srvLoad').style.width=ld+'%';$('#srvLoad').style.background=ld>70?'var(--r)':ld>35?'var(--a)':'var(--g)';$('#srvLoadT').textContent=`Carga: ${w} pedido${w===1?'':'s'} en cola`;
 box.classList.toggle('down',modo==='caido');box.classList.toggle('hot',modo!=='caido'&&w>8);
 $$('#modes [data-m]').forEach(b=>b.classList.toggle('sel',b.dataset.m===modo));
 if(modo!==LASTM&&ROLE!=='prof'&&key(CUR)==='a4'){toast(modo==='caido'?'💥 ¡El servidor se cayó! Prueba a pedir algo…':modo==='lento'?'🐢 ¡Hora pico! Todos piden a la vez: el servidor va lento.':'🟢 El servidor volvió a la normalidad.',3600);modo==='caido'?SFX.boom():SFX.ping()}LASTM=modo;
 if(ROLE==='prof')$('#queue').innerHTML=L.slice(0,14).map(x=>`<div><b>${esc(x.n.split(' ')[0])}</b><code>${esc(x.q)}</code>${chip(x.st)}</div>`).join('')||'<p class="note">Todavía no llegan pedidos. ¡Pidan algo desde su celular!</p>';
 if(ME){const M=L.filter(x=>x.u===ME.id);$('#rHist').innerHTML=M.slice(0,8).map(x=>`<div><span>${esc(x.q)}</span>${chip(x.st)}</div>`).join('');const last=M[0],pg=$('#rPg');
  if(last){const sig=last.id+last.st;if(pg.dataset.s!==sig){pg.dataset.s=sig;
   if(last.st==='w')pg.innerHTML=`<div class="spin"></div><h3>Esperando al servidor…</h3><span class="code cw">GET ${esc(last.q)}</span>`;
   else if(last.st===200){const m=MENU[last.q]||MENU['/menu'];pg.innerHTML=`<div class="em">${m[0]}</div><h3>${m[1]}</h3><span class="code c200">200 OK</span><p style="color:#555;margin:8px 0 0;font-size:15px">${m[2]}</p>`}
   else if(last.st===404)pg.innerHTML=`<div class="em">❓</div><h3>No encontrado</h3><span class="code c404">404</span><p style="color:#555;margin:8px 0 0;font-size:15px">El servidor respondió, pero no tiene <b>${esc(last.q)}</b>.</p>`;
   else pg.innerHTML=`<div class="em">😵</div><h3>El servidor no respondió</h3><span class="code c503">503</span><p style="color:#555;margin:8px 0 0;font-size:15px">Está caído o tiene demasiados pedidos. Intenta más tarde.</p>`}}
  M.forEach(x=>{if(x.st!=='w'&&!PSEEN[x.id]){PSEEN[x.id]=1;if(Date.now()-x.t<60000)x.st===200?SFX.ok():x.st===404?SFX.no():SFX.boom()}})}}
onHook('ped',restRender);onHook('estado',restRender);onHook('me',restRender);
/* el servidor: lo ejecuta la pantalla del profesor (o el modo prueba) */
let SRVT=0,SRVLAST=0;
function srvTick(){const modo=(E.rest&&E.rest.modo)||'normal',t=now(),W=Object.entries(PED||{}).filter(([,x])=>x&&x.st==='w').sort((a,b)=>a[1].t-b[1].t);
 W.forEach(([id,x])=>{const age=t-x.t;if(modo==='caido'){if(age>6000)upd('ped/'+id,{st:503})}else if(age>14000)upd('ped/'+id,{st:503})});
 if(modo==='normal')W.forEach(([id,x])=>{if(t-x.t>350+(x.q==='/foto-del-dia'?900:0))upd('ped/'+id,{st:MENU[x.q]?200:404})});
 else if(modo==='lento'&&W.length&&t-SRVLAST>1500){SRVLAST=t;const [id,x]=W[0];upd('ped/'+id,{st:MENU[x.q]?200:404})}}
enter.a4=()=>{restRender();if(ROLE!=='est'){clearInterval(SRVT);SRVT=setInterval(srvTick,250)}};
leave.a4=()=>{clearInterval(SRVT)};

/* =================== todo junto =================== */
const JS=[['📱','Tu celular','Tocas un video. Tu celular (el <b>cliente</b>, con IP privada <b class="mono">192.168.1.25</b>) arma una <b>petición</b>: «quiero este video».'],
 ['📶','Wi-Fi y router','La petición viaja por el aire (<b>Wi-Fi</b>) hasta el <b>router</b>, que ve que el destino está fuera de la casa.'],
 ['📟','Módem','El <b>módem</b> la traduce y la manda al proveedor por el cable o la fibra. Sale con la <b>IP pública</b> de tu casa.'],
 ['🏢','Proveedor','Tu <b>proveedor de internet</b> la pasa de router en router por la <b>WAN</b> más grande del mundo: internet.'],
 ['🌊','Cable submarino','Cruza el mar como <b>luz</b> por la fibra óptica, en milisegundos.'],
 ['🗄️','Servidor','El <b>servidor</b> de videos recibe la petición, busca el video y responde <b>200 OK</b>.'],
 ['🎬','¡De vuelta!','La respuesta hace el mismo camino al revés, en miles de paquetes pequeños. Tu router sabe que eran para el <b>.25</b>… ¡y empieza el video!']];
let JI=0;$('#journey').innerHTML=JS.map((j,i)=>`<div class="jn" data-i="${i}"><span>${j[0]}</span><b>${j[1]}</b></div>`).join('');
function jRender(){$$('#journey .jn').forEach((n,i)=>{n.classList.toggle('lit',i===JI);n.classList.toggle('past',i<JI)});const j=JS[JI];$('#jtext').innerHTML=`<span class="big">${j[0]}</span><div><h3>${JI+1}. ${j[1]}</h3><p style="margin:6px 0 0;font-size:18px">${j[2]}</p></div>`;$('#jNext').textContent=JI<JS.length-1?'Siguiente paso ▶':'↺ Otra vez'}
$('#jNext').onclick=()=>{JI=JI<JS.length-1?JI+1:0;JI===JS.length-1?SFX.win():SFX.send();jRender()};$('#jPrev').onclick=()=>{JI=Math.max(0,JI-1);SFX.pop();jRender()};
$$('#journey .jn').forEach(n=>n.onclick=()=>{JI=+n.dataset.i;SFX.pop();jRender()});enter.junto=()=>{JI=0;jRender()};jRender();

/* =================== actividad 5 · el viaje del paquete =================== */
const ND={A1:{n:'Laptop de Ana',e:'💻',ip:'192.168.1.10',t:'dev',x:85,y:130},A2:{n:'Celular de Luis',e:'📱',ip:'192.168.1.11',t:'dev',x:200,y:130},AP:{n:'Impresora',e:'🖨️',ip:'192.168.1.50',t:'srv',x:315,y:130,loc:1},
 RA:{n:'Router Casa Azul',e:'📶',ip:'192.168.1.1',t:'rt',x:200,y:275},B1:{n:'PC de Sofía',e:'🖥️',ip:'192.168.0.20',t:'dev',x:85,y:452},B2:{n:'Tablet de Pedro',e:'📲',ip:'192.168.0.21',t:'dev',x:315,y:452},
 RB:{n:'Router Casa Verde',e:'📶',ip:'192.168.0.1',t:'rt',x:200,y:562},ISP:{n:'Proveedor de Internet',e:'🏢',ip:'',t:'rt',x:480,y:340},NET:{n:'Router de Internet',e:'🌐',ip:'en Miami',t:'rt',x:695,y:340},
 YT:{n:'Servidor de videos',e:'🎬',ip:'142.250.0.10',t:'srv',x:912,y:140},WA:{n:'Servidor de mensajes',e:'💬',ip:'157.240.0.20',t:'srv',x:912,y:350},GM:{n:'Servidor de juegos',e:'🎮',ip:'104.16.0.30',t:'srv',x:912,y:562}};
const LK=[['A1','RA'],['A2','RA'],['AP','RA'],['B1','RB'],['B2','RB'],['RA','ISP'],['RB','ISP'],['ISP','NET'],['NET','YT'],['NET','WA'],['NET','GM']];
const NB={};LK.forEach(([a,b])=>{(NB[a]=NB[a]||[]).push(b);(NB[b]=NB[b]||[]).push(a)});
const NORDER=['RA','ISP','NET','RB','YT','A1','B1','GM','WA','A2','B2','AP'];
function nextHop(a,b){if(a===b)return a;const prev={[a]:null},q=[a];while(q.length){const x=q.shift();if(x===b)break;(NB[x]||[]).forEach(y=>{if(!(y in prev)){prev[y]=x;q.push(y)}})}let c=b;while(prev[c]!==a&&prev[c]!=null)c=prev[c];return c}
const TPL=[['A1','YT','pide un video','🎬'],['B1','GM','envía su jugada','🎮'],['A2','WA','manda un mensaje','💬'],['B2','YT','pide un video','🎬'],['A1','WA','manda un mensaje','💬'],['B2','GM','envía su jugada','🎮'],['A2','AP','imprime la tarea','🖨️'],['B2','B1','le pasa una foto','🖼️'],['A1','GM','envía su jugada','🎮'],['B1','YT','pide un video','🎬']];
const RESP={YT:['el video','🎬'],WA:['«mensaje entregado ✔✔»','💬'],GM:['la jugada del rival','🎮']};
const HOLD=20000,BOT=1700,DUR=240000,PRACT=5;
function hopLabel(x,y){const Y=ND[y];if(y==='RA')return x==='ISP'?'Casa Azul · 192.168.1.x':'192.168.1.1 · tu router';if(y==='RB')return x==='ISP'?'Casa Verde · 192.168.0.x':'192.168.0.1 · tu router';
 if(y==='ISP')return x==='NET'?'Hacia las casas · 192.168.x.x':'Salida a internet · todo lo que no es de tu casa';if(y==='NET')return'Internet · servidores 142… 157… 104…';return Y.ip}
const PS=()=>E.paq||{};
const humans=nd=>{const r=PS().roles||{};return online().filter(p=>r[p.id]===nd)};
const myNode=()=>PRUEBA?null:((PS().roles||{})[ME&&ME.id]||null);
const isMine=nd=>PRUEBA||nd===myNode();
const plist=()=>Object.entries(PQ||{}).filter(([,p])=>p).map(([id,p])=>({id,...p}));
function pqStats(){const L=plist();return{ok:L.filter(p=>p.st==='ok').length,x:L.filter(p=>p.st==='x').length,v:L.filter(p=>p.st==='v').length}}
/* motor del juego: lo ejecuta la pantalla del profesor (o el modo práctica) */
let PQT=0,PQLAST=0;
function pqSpawn(){const t=TPL[Math.floor(Math.random()*TPL.length)],loc=ND[t[1]].t!=='srv'||ND[t[1]].loc;push('paq',{s:t[0],d:t[1],at:t[0],k:loc?'loc':'req',w:t[2],e:t[3],t0:now(),ta:now(),st:'v',path:[t[0]]})}
function pqMove(id,nd,to,by,cb){tx('paq/'+id,p=>{if(!p||p.st!=='v'||p.at!==nd||p.at===p.d)return;const ok=to===nextHop(nd,p.d);
  if(ok){p.at=to;p.ta=now();p.path=(p.path||[]).concat(to)}else{p.st='x';p.te=now();p.why=`${ND[nd].n} lo envió a ${to==='__fake'?'un camino que no existe':ND[to].n}`}p.by=by;return p},cb)}
function pqRespond(id,nd,by,cb){tx('paq/'+id,p=>{if(!p||p.st!=='v'||p.at!==nd||p.d!==nd)return;p.st=ND[nd].loc?'ok':'r';p.te=now();p.by=by;return p},(c,p)=>{if(c&&!ND[nd].loc)push('paq',{s:nd,d:p.s,at:'NET',k:'res',w:RESP[nd][0],e:RESP[nd][1],t0:now(),ta:now(),st:'v',path:[nd,'NET'],of:id});cb&&cb(c,p)})}
function pqEngine(){const S=PS();if(S.fase!=='jugando')return;const t=now();
 if(!PRUEBA&&t>S.t0+S.dur){put('estado/paq/fase','fin');return}if(t<S.t0)return;
 if(!PRUEBA){const r=S.roles||{},un=online().filter(p=>!r[p.id]);if(un.length){const cnt={};NORDER.forEach(n=>cnt[n]=0);Object.values(r).forEach(n=>cnt[n]=(cnt[n]||0)+1);const nr={};un.forEach(p=>{const n=NORDER.slice().sort((a,b)=>cnt[a]-cnt[b]||NORDER.indexOf(a)-NORDER.indexOf(b))[0];cnt[n]++;nr[p.id]=n});upd('estado/paq/roles',nr)}}
 const L=plist(),act=L.filter(p=>p.st==='v');
 act.forEach(p=>{if(p.at===p.d){if(ND[p.d].t==='dev'){tx('paq/'+p.id,q=>{if(!q||q.st!=='v'||q.at!==q.d)return;q.st='ok';q.te=now();return q})}
   else if(!PRUEBA){const h=humans(p.at).length;if(!h&&t-p.ta>BOT)pqRespond(p.id,p.at,'🤖');else if(h&&t-p.ta>HOLD)tx('paq/'+p.id,q=>{if(!q||q.st!=='v')return;q.st='x';q.te=now();q.why=`${ND[q.at].n} no respondió a tiempo`;return q})}return}
  if(PRUEBA)return;const h=humans(p.at).length;
  if(!h&&t-p.ta>BOT)pqMove(p.id,p.at,nextHop(p.at,p.d),'🤖');
  else if(h&&t-p.ta>HOLD)tx('paq/'+p.id,q=>{if(!q||q.st!=='v'||q.at!==p.at)return;q.st='x';q.te=now();q.why=`${ND[q.at].n} no lo reenvió a tiempo`;return q})});
 const done=L.filter(p=>p.st==='ok').length;
 if(PRUEBA){if(done>=PRACT){put('estado/paq/fase','fin');return}if(!act.length&&t-PQLAST>900){PQLAST=t;pqSpawn()}return}
 const cap=Math.min(7,3+Math.floor(online().length/5));if(act.length<cap&&t-PQLAST>1800){PQLAST=t;pqSpawn()}}
function pqRun(on){clearInterval(PQT);if(on)PQT=setInterval(()=>{pqEngine();pqTimers()},400)}
/* mapa */
function mapSvg(){const box=(x,y,w,h,l)=>`<rect class="hz" x="${x}" y="${y}" width="${w}" height="${h}" rx="22"/><text class="hl" x="${x+10}" y="${y-9}">${l}</text>`;
 return`<svg viewBox="0 0 1000 666" role="img" aria-label="Mapa de la red">${box(14,34,372,322,'🏠 Casa Azul · 192.168.1.x')}${box(14,380,372,272,'🏡 Casa Verde · 192.168.0.x')}${box(828,34,168,618,'🗄️ Servidores')}
 ${LK.map(([a,b])=>`<line class="lk ${a==='ISP'&&b==='NET'?'sea':''}" x1="${ND[a].x}" y1="${ND[a].y}" x2="${ND[b].x}" y2="${ND[b].y}"/>`).join('')}<text class="hl" x="588" y="322" text-anchor="middle">🌊 cable submarino</text>
 ${Object.entries(ND).map(([k,n])=>`<g class="ng ${n.t}" data-n="${k}" transform="translate(${n.x},${n.y})"><circle r="38"/><text class="e">${n.e}</text><text class="n" y="56">${esc(n.n)}</text><text class="ip" y="72">${n.ip}</text><text class="who" y="-46"></text></g>`).join('')}<g id="pqs"></g></svg>`}
const PQEL={};
function mapRender(root){const svg=$('svg',root);if(!svg)return;const S=PS(),r=S.roles||{},L=plist(),me=myNode();
 $$('.ng',svg).forEach(g=>{const k=g.dataset.n,h=PRUEBA?[]:humans(k);g.classList.toggle('me',k===me);g.classList.toggle('busy',L.some(p=>p.st==='v'&&p.at===k));
  g.querySelector('.who').textContent=PRUEBA?'':h.length?(h.length===1?'👤 '+h[0].n.split(' ')[0]:'👥 '+h.length):(Object.keys(r).length?'🤖 automático':'')});
 const G=$('#pqs',svg),vis=L.filter(p=>p.st==='v'||(p.te&&now()-p.te<1800&&p.st!=='r')),ids=new Set(vis.map(p=>p.id));
 Object.keys(PQEL).forEach(id=>{if(!ids.has(id)||!PQEL[id].isConnected){if(PQEL[id].isConnected)PQEL[id].remove();delete PQEL[id]}});
 const slot={};vis.forEach(p=>{const n=ND[p.at]||ND[p.d];const k=p.at;slot[k]=(slot[k]||0)+1;const i=slot[k]-1,ox=Math.cos(i*1.9-0.6)*44,oy=Math.sin(i*1.9-0.6)*44-6;
  let g=PQEL[p.id];if(!g||g.ownerSVGElement!==svg){g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML='<circle r="17"/><text></text>';G.appendChild(g);PQEL[p.id]=g;const s=ND[p.path&&p.path.length>1?p.path[p.path.length-2]:p.at];g.style.transform=`translate(${s.x}px,${s.y}px)`;g.getBoundingClientRect()}
  g.setAttribute('class','pq '+(p.st==='x'?'dead':p.k));g.querySelector('text').textContent=p.st==='x'?'💥':p.st==='ok'?'✅':p.e;g.style.transition='transform .6s cubic-bezier(.5,0,.3,1)';g.style.transform=`translate(${n.x+ox}px,${n.y+oy}px)`})}
/* tarjeta del paquete para quien lo tiene */
let PQSIG='';
function myPackets(){const L=plist().filter(p=>p.st==='v'&&isMine(p.at)).sort((a,b)=>a.ta-b.ta);return L.filter(p=>!(p.at===p.d&&ND[p.d].t==='dev'))}
const seeded=(s)=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))|0;return h};
function pktHtml(p){const nd=p.at,N=ND[nd],D=ND[p.d],S=ND[p.s];
 const head=`<div class="hdr"><span class="e">${p.e}</span><div><div class="from">${PRUEBA?`Ahora eres: <b style="color:var(--a)">${N.e} ${esc(N.n)}</b> · `:''}De: ${S.ip} (${esc(S.n)})</div><div class="to">Para: ${D.ip}</div><div class="what">${p.k==='res'?`📥 Respuesta: ${esc(p.w)}`:`${esc(S.n)} ${esc(p.w)}`}</div></div></div><div class="qtime"><i data-ta="${p.ta}"></i></div>`;
 if(nd===p.d)return head+`<div class="hops"><button class="hop act" data-r="${p.id}"><span class="e">${D.loc?'🖨️':'✅'}</span><span>${D.loc?'Imprimir':'Responder: 200 OK'}<small>Llegó a ti: ¡atiende la petición!</small></span></button></div>`;
 let ops=NB[nd].map(y=>({y,l:`${ND[y].e} ${ND[y].n}`,s:hopLabel(nd,y)}));
 if(N.t==='dev'&&!NB[nd].includes(p.d))ops.push({y:'__fake',l:`${D.e} Directo a ${D.n}`,s:'sin pasar por el router'});
 ops.sort((a,b)=>seeded(p.id+a.y)-seeded(p.id+b.y));
 return head+`<p class="note" style="margin:8px 0 0">¿A quién se lo pasas? Mira la IP de destino.</p><div class="hops">${ops.map(o=>`<button class="hop" data-h="${p.id}" data-y="${o.y}"><span class="e">${o.l.split(' ')[0]}</span><span>${esc(o.l.split(' ').slice(1).join(' '))}<small>${esc(o.s)}</small></span></button>`).join('')}</div>`}
function pqAct(btn){const id=btn.dataset.h||btn.dataset.r,p=(PQ||{})[id];if(!p||!ME)return;const nd=p.at,t0=p.ta;btn.disabled=true;
 const pts=()=>50+Math.round(25*Math.max(0,1-(now()-t0)/8000));
 if(btn.dataset.r){const g=pts();pqRespond(id,nd,ME.n,c=>{if(c){addPts('paq',g,true);SFX.ok();toast(ND[nd].loc?`🖨️ ¡Impreso! +${g}`:`✅ Respondiste 200 OK · +${g}`)}else toast('Otro compañero ya lo atendió.')});return}
 const to=btn.dataset.y,ok=to===nextHop(nd,p.d),g=pts();
 pqMove(id,nd,to,ME.n,c=>{if(!c){toast('Otro compañero ya lo movió.');return}if(ok){addPts('paq',g,true);SFX.send();toast(`📦 ¡Bien enviado! +${g}`,1500)}else{SFX.boom();toast(`💥 ¡Paquete perdido! Iba para <b>${ND[p.d].ip}</b>: el camino era <b>${ND[nextHop(nd,p.d)].n}</b>.`,4500)}})}
function pqTimers(){$$('#a5 .qtime i[data-ta]').forEach(i=>{const f=(now()-(+i.dataset.ta))/HOLD;i.style.width=(PRUEBA?100:Math.max(0,100-f*100))+'%'});if(key(CUR)==='a5'&&ROLE==='prof')$('#pqClock')&&($('#pqClock').textContent=pqClock())}
function pqClock(){const S=PS();if(S.fase!=='jugando')return S.fase==='fin'?'0:00':'4:00';const s=Math.max(0,Math.ceil((S.t0+S.dur-now())/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function a5Render(){const el=$('#a5'),S=PS(),st=pqStats();
 if(ROLE==='prof'){if(!el.querySelector('.map')){el.innerHTML=`<div class="two n" style="grid-template-columns:minmax(0,1.3fr) minmax(0,.7fr);gap:16px"><div class="map">${mapSvg()}</div><div class="pqside"><div class="row" id="pqCtl" style="margin:0"></div><div class="panel" style="display:flex;justify-content:space-between;align-items:center;padding:10px 16px"><small style="color:var(--mute);font-size:16px">⏱ Tiempo</small><div id="pqClock" style="font:800 40px var(--mono);color:var(--a);line-height:1.1">4:00</div></div><div class="big3 sm"><div><b style="color:var(--g)" id="pqOk">0</b><small>✅ entregados</small></div><div><b style="color:var(--c)" id="pqV">0</b><small>🚚 viajando</small></div><div><b style="color:var(--r)" id="pqX">0</b><small>💥 perdidos</small></div></div><div class="lbx" data-lb="paq" style="max-height:27vh"></div></div></div>`;refit()}
  mapRender(el);$('#pqOk').textContent=st.ok;$('#pqV').textContent=st.v;$('#pqX').textContent=st.x;$('#pqClock').textContent=pqClock();lbRender('paq');
  const c=$('#pqCtl'),f=S.fase||'espera',sig=f;if(c.dataset.s!==sig){c.dataset.s=sig;c.innerHTML=(f==='jugando'?'<button class="btn r" id="pqEnd">⏹ Terminar</button>':`<button class="btn a" id="pqRoles">🎭 Repartir papeles</button>${f==='roles'?'<button class="btn big" id="pqGo">▶ Empezar (4 min)</button>':''}`)+(f==='fin'?'<span class="note" style="margin:0">Juego terminado.</span>':'');
   const b1=$('#pqRoles'),b2=$('#pqGo'),b3=$('#pqEnd');
   if(b1)b1.onclick=()=>{const on=shuffle(online()),roles={};on.forEach((p,i)=>roles[p.id]=NORDER[i%NORDER.length]);put('estado/paq',{fase:'roles',roles});if(DB){R('paq').remove();R('pts/paq').remove()}SFX.ok();toast(`🎭 ${on.length} papeles repartidos. Los nodos sin persona son automáticos 🤖.`)};
   if(b2)b2.onclick=()=>{if(DB)R('paq').remove();upd('estado/paq',{fase:'jugando',t0:now()+3000,dur:DUR});SFX.go();toast('📦 ¡Arranca en 3 segundos!')};
   if(b3)b3.onclick=()=>{put('estado/paq/fase','fin');SFX.win()}}
  return}
 /* estudiante (en vivo) o práctica */
 if(PRUEBA){if(!S.fase){el.innerHTML=`<div class="intro"><span class="ic">📦</span><div><b>Modo práctica: tú eres toda la red.</b><span style="color:var(--mute)">Lleva ${PRACT} pedidos de ida y vuelta. En cada paso serás un aparato, un router o un servidor: mira la IP de destino y elige el camino.</span></div></div><div class="map">${mapSvg()}</div><div class="row" style="justify-content:center"><button class="btn big" id="pqP">▶ Empezar práctica</button></div>`;
   $('#pqP').onclick=()=>{PQ={};E.paq={fase:'jugando',t0:now(),dur:1e12,roles:{}};PQLAST=0;pqRun(true);SFX.go();a5Render()};mapRender(el);refit();return}
  if(!el.querySelector('.map')||!el.querySelector('#pqCard'))el.innerHTML=`<div class="row" style="justify-content:space-between;margin:0 0 8px"><span class="chip" id="pqProg"></span><span class="scorepill" id="pqPts"></span></div><div class="two" style="grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr)"><div class="map">${mapSvg()}</div><div id="pqCard"></div></div>`,refit();
  mapRender(el);const r=myRec('paq');$('#pqProg').textContent=`✅ ${Math.min(st.ok,PRACT)} de ${PRACT} pedidos · 💥 ${st.x} perdidos`;$('#pqPts').textContent='⭐ '+fmt(r?r.pts:0);
  if(S.fase==='fin'){if(PQSIG!=='fin'){PQSIG='fin';pqRun(false);SFX.fanfare();conf(200);$('#pqCard').innerHTML=`<div class="done"><div class="big">📦</div><h3 style="font-size:24px">¡${PRACT} pedidos entregados!</h3><div class="pts">${fmt(r?r.pts:0)} pts</div><p class="note">Perdiste ${st.x} paquete${st.x===1?'':'s'} en el camino.</p><button class="btn ghost" id="pqAgain">🔁 Otra vez</button></div>`;$('#pqAgain').onclick=()=>{PQSIG='';E.paq={};PQ={};a5Render()}}return}
  const M=myPackets(),p=M[0],sig=p?p.id+p.at+p.st:'none';if(sig!==PQSIG){PQSIG=sig;$('#pqCard').innerHTML=p?`<div class="pkt">${pktHtml(p)}</div>`:'<div class="waitc"><span class="e">📦</span>El paquete va de camino…</div>';$$('#pqCard .hop').forEach(b=>b.onclick=()=>pqAct(b));refit()}return}
 const me=myNode(),N=me&&ND[me];
 if(!ME){el.innerHTML='<div class="waitc"><span class="e">📡</span>Entra con tu nombre para recibir tu papel.</div>';return}
 if(!N){el.innerHTML=`<div class="intro"><span class="ic">🎭</span><div><b>Espera tu papel…</b><span style="color:var(--mute)">El profesor va a repartir los papeles: serás un aparato, un router o un servidor de la red.</span></div></div><div class="map">${mapSvg()}</div>`;mapRender(el);PQSIG='';return}
 const roleHtml=`<div class="role"><span class="e">${N.e}</span><div><div class="note" style="margin:0">Tu papel</div><h3>${esc(N.n)}</h3><div class="ip">${N.ip||''}</div><div class="nbrs">${NB[me].map(y=>`<span class="chip">${ND[y].e} ${esc(ND[y].n)}</span>`).join('')}</div></div></div>`;
 const r=myRec('paq'),ptsH=`<div class="row" style="justify-content:space-between;margin:0 0 10px"><span class="chip">✅ ${st.ok} entregados · 💥 ${st.x} perdidos</span><span class="scorepill">⭐ ${fmt(r?r.pts:0)}</span></div>`;
 if(S.fase==='fin'){const sig='fin'+st.ok+(r?r.pts:0);if(PQSIG!==sig){PQSIG=sig;el.innerHTML=`${ptsH}<div class="done"><div class="big">🏁</div><h3 style="font-size:26px">¡Se acabó el tiempo!</h3><p style="font-size:18px">La clase entregó <b style="color:var(--g)">${st.ok}</b> pedidos y perdió <b style="color:var(--r)">${st.x}</b>.</p><div class="pts">${fmt(r?r.pts:0)} pts</div><p class="note">Tus puntos como ${esc(N.n)}.</p></div>`}return}
 const M=myPackets(),p=M[0],sig=(S.fase||'')+me+(p?p.id+p.at:'none')+M.length+st.ok+st.x+(r?r.pts:0);if(sig===PQSIG)return;PQSIG=sig;
 const how=N.t==='dev'?'Cuando tu aparato quiera algo, te llegará un paquete: envíalo por el camino correcto.':N.t==='srv'?'Te llegarán peticiones: atiéndelas rápido para que la respuesta vuelva.':'Te llegarán paquetes de otros: mira la IP de destino y pásalo al vecino correcto.';
 el.innerHTML=ptsH+roleHtml+(S.fase==='jugando'?(p?`<div class="pkt">${pktHtml(p)}</div>${M.length>1?`<p class="note">📬 +${M.length-1} paquete${M.length>2?'s':''} más en cola</p>`:''}`:`<div class="waitc"><span class="e">📦</span>Esperando paquetes… ahora mismo hay ${st.v} viajando por la red.</div>`):`<div class="waitc"><span class="e">⏳</span>${how}<br><b>El juego empieza cuando el profesor lo indique.</b></div>`);
 $$('#a5 .hop').forEach(b=>b.onclick=()=>pqAct(b));refit();if(p&&S.fase==='jugando'&&a5Render.last!==p.id){a5Render.last=p.id;SFX.ping()}}
onHook('paq',()=>{if(key(CUR)==='a5')a5Render()});onHook('estado',()=>{if(key(CUR)==='a5')a5Render()});onHook('jugadores',()=>{if(key(CUR)==='a5'&&ROLE==='prof')a5Render()});onHook('pts',()=>{if(key(CUR)==='a5')a5Render()});
enter.a5=()=>{PQSIG='';a5Render();if(ROLE==='prof')pqRun(true);else if(PRUEBA&&PS().fase==='jugando')pqRun(true);else{clearInterval(PQT);PQT=setInterval(pqTimers,400)}};
leave.a5=()=>{if(ROLE!=='prof'&&!PRUEBA)clearInterval(PQT);if(ROLE==='prof')pqRun(false)};

/* =================== escalafón final =================== */
function renderMedals(){const list=totals();$('#mdSub').textContent=`${list.length} participantes · gana quien sumó más puntos`;
 const t=list.filter(r=>r.pts>0).slice(0,3),ord=[t[1],t[0],t[2]],cls=['p2','p1','p3'],md=['🥈','🥇','🥉'];
 $('#mdPod').innerHTML=t.length?ord.map((r,k)=>r?`<div class="pod ${cls[k]}"><span class="md">${md[k]}</span><div class="who">${esc(r.n)}</div><div class="blk">${cls[k][1]}<small>${fmt(r.pts)} pts</small></div></div>`:'<div class="pod" style="visibility:hidden"></div>').join(''):'<p class="note">Todavía no hay resultados.</p>';
 $('#mdH').innerHTML=`<tr><th>#</th><th>Nombre</th>${ACTS.map(a=>`<th class="c" title="${a[2]}">${a[1]}</th>`).join('')}<th class="c">Total</th></tr>`;
 $('#mdT').innerHTML=list.map((r,k)=>`<tr class="${ME&&r.id===ME.id?'me':''}" style="animation-delay:${k*40}ms"><td>${k<3?['🥇','🥈','🥉'][k]:k+1}</td><td><b>${esc(r.n)}</b></td>${ACTS.map(([a])=>`<td class="c">${r.per[a]!=null?fmt(r.per[a]):'—'}</td>`).join('')}<td class="c"><b style="color:var(--g)">${fmt(r.pts)}</b></td></tr>`).join('')||`<tr><td colspan="${ACTS.length+3}" class="note">Sin datos todavía.</td></tr>`}
enter.medallero=()=>{renderMedals();setTimeout(()=>{SFX.fanfare();conf(240)},700)};
onHook('pts',()=>{if(key(CUR)==='medallero')renderMedals()});
$('#mdParty').onclick=()=>{SFX.fanfare();conf(300)};
$('#csvB').onclick=()=>{const list=totals(),h=['Lugar','Nombre',...ACTS.map(a=>a[2]),'Puntos totales'];
 const rows=list.map((r,k)=>[k+1,r.n,...ACTS.map(([a])=>r.per[a]??''),r.pts]);const csv='﻿'+[h,...rows].map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='escalafon-redes-modulo2.csv';a.click()};

/* créditos */
const CRED=[['Internet map 1024.jpg','The Opte Project','CC BY 2.5'],['Smartwatch-828786.jpg','Crew','CC0'],['ASUS Wi-Fi ROUTER TUF 6500.jpg','Dinkun Chen','CC BY-SA 4.0'],['Fibreoptic4.jpg','BigRiz','CC BY-SA 3.0'],
 ['Submarine cable cross-section 3D plain.svg','Oona Räisänen (Mysid)','Dominio público'],['ARRIS CM820B DOCSIS Cable Modem.jpg','VulcanSphere','CC BY 4.0'],['Network cables and switch.jpg','ProjectManhattan','CC BY-SA 3.0'],
 ['Wireless access point.jpg','Pjpearce','CC0'],['Wikimedia Foundation Servers-8055 13.jpg','Victorgrigas','CC BY-SA 3.0'],['BalticServers data center.jpg','BalticServers.com','CC BY-SA 3.0']];
$('#credits').innerHTML='<b>Imágenes de Wikimedia Commons:</b><br>'+CRED.map(c=>`${esc(c[0])} — ${esc(c[1])} · ${esc(c[2])}`).join('<br>');

/* =================== actividades: refrescar al conectarse =================== */
onHook('me',()=>{if(key(CUR)==='a1')QZ.idle();if(key(CUR)==='a3b')QIP.idle();if(key(CUR)==='a2')arqIdle();if(key(CUR)==='a5')a5Render();dWall()});
onHook('pts',()=>{const k=key(CUR);if(k==='a1'&&!QZ.busy)QZ.idle();if(k==='a3b'&&!QIP.busy)QIP.idle();if(k==='a2'&&!AQ)arqIdle()});
leave.a1=()=>QZ.stop();leave.a3b=()=>QIP.stop();

/* =================== arranque =================== */
let PSYNC=false;onHook('estado',()=>{if(ROLE==='prof'&&!PSYNC&&typeof E.slide==='number'){PSYNC=true;go(E.slide,true)}});
updAudio();
if(ROLE==='prof'){if(sessionStorage.getItem('rdK')==='1')startProf();else{$('#gKey').hidden=false;setTimeout(()=>$('#kIn').focus(),100)}}
else if(ROLE==='pru')startPrueba();else startEst();
if(QS.has('test'))window.__T={E:()=>E,PQ:()=>PQ,PT:()=>PT,PED:()=>PED,go,nav,put,nextHop,classify,totals,pqEngine};
