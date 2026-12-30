// Televízor: vedie hru, meria čas, počíta body. Mobily sú k nemu pripojené priamo (WebRTC), PeerJS slúži len na spárovanie. Samotné hry sú v tv-hry.js.
(()=>{'use strict';
const $=id=>document.getElementById(id),{es,FARBY,ODT,mono}=SP,MAX=8;
const LS={get(k,d){try{return JSON.parse(localStorage.getItem('kviz-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('kviz-'+k,JSON.stringify(v))}catch{}}};
const mies=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const LAHKE=['Taliansko','Francúzsko','Nemecko','Poľsko','Rakúsko','Maďarsko','Ukrajina','Česko','Japonsko','Švajčiarsko','Švédsko','Slovinsko'];
const BANKA=Object.entries(OTAZKY).flatMap(([k,a])=>a.map(o=>({k,ob:o[0],t:o[1],id:o[1],m:o.slice(2,6),vys:o[6],o:o[7]}))).concat(VLAJKY.map(v=>({k:'Vlajky',ob:LAHKE.includes(v[0])?1:2,t:'Ktorej krajine patrí táto vlajka?',id:'vl-'+v[0],vl:v,vys:v[3],get m(){return[v[0],...mies(VLAJKY.filter(x=>x!==v).map(x=>x[0])).slice(0,3)]}})));
const KAT=[...Object.keys(OTAZKY).slice(0,8),'Vlajky',...Object.keys(OTAZKY).slice(8)],MINI=['bludisko','pexeso','kreslenie','odhad','zorad','slovo','postreh','pocitanie'];
const N=Object.assign({pocet:12,cas:20,ob:0,rez:'mix',kat:KAT,hry:MINI,zvuk:true},LS.get('nast2',{}));
N.kat=N.kat.filter(k=>KAT.includes(k));if(!N.kat.length)N.kat=[...KAT];N.hry=N.hry.filter(k=>MINI.includes(k));if(!N.hry.length)N.hry=[...MINI];N.kat=[...N.kat];N.hry=[...N.hry];
const H=new Map();let faza='lobby',plan=[],qi=0,typ='',K=null,koniecO=0,trvanie=0,zacO=0,kod='',peer=null,sietOk=false,chyba='',minTik=0,konTimer=0,pouzite=new Set(),vrecko=[],vkat=[];

// ---------- zvuk
let ac=null;const ton=(f,t=.12,o=0,g=.12)=>{if(!N.zvuk||!ac)return;const a=ac.createOscillator(),v=ac.createGain(),s=ac.currentTime+o;a.type='triangle';a.frequency.value=f;v.gain.setValueAtTime(g,s);v.gain.exponentialRampToValueAtTime(.001,s+t);a.connect(v).connect(ac.destination);a.start(s);a.stop(s+t)};
const odomkni=()=>{try{ac??=new AudioContext();ac.resume()}catch{}};addEventListener('pointerdown',odomkni);addEventListener('keydown',odomkni);

// ---------- výber zadaní: nič sa neopakuje, kým sa neminie celá zásoba
const vez=(sk,pool,kl)=>{let b=LS.get('b-'+sk,[]);const cer=()=>pool.filter(o=>!b.includes(kl(o))&&!pouzite.has(sk+kl(o)));let p=cer();if(!p.length){const z=new Set(pool.map(kl));b=b.filter(x=>!z.has(x));p=cer();if(!p.length)p=pool}const o=p[Math.floor(Math.random()*p.length)];pouzite.add(sk+kl(o));LS.set('b-'+sk,[...b,kl(o)]);return o};
const otazka=()=>{if(!vkat.length)vkat=mies(N.kat);const k=vkat.pop(),ob=N.ob||(Math.random()<.75?1:2),v=BANKA.filter(o=>o.k===k),p=v.filter(o=>o.ob===ob);return vez('otazky',p.length?p:v,o=>o.id)};

// ---------- hráči
const zoznam=()=>[...H.values()],online=()=>zoznam().filter(h=>h.on),veduci=()=>online()[0];
const poradie=()=>{const z=zoznam().sort((a,b)=>b.body-a.body);z.forEach(h=>h.por=1+z.filter(x=>x.body>h.body).length);return z};
const posli=(h,o)=>{try{if(h.conn&&h.conn.open)h.conn.send(o)}catch{}};
const hotovo=h=>{h.hotovo=true;ton(560,.07);posli(h,stavPre(h));kresliHracov();vsetci()};
const HRY=TVHRY({mies,vez,hraci:zoznam,hotovo,N,otazka});
// mobil dostane vždy celý svoj stav, takže návrat po výpadku nič nepokazí; výsledok odíde až po vyhodnotení
const odtien=()=>K&&(faza==='uvod'||faza==='hra'||faza==='vysledok')?ODT[typ==='kviz'?K.tema:typ]:ODT.lobby;
const stavPre=h=>{const o={t:'stav',faza,meno:h.meno,f:h.f,body:h.body,por:h.por,z:H.size,ved:veduci()===h,qi,n:plan.length,typ,hot:!!h.hotovo,zost:Math.max(0,koniecO-performance.now()),trv:trvanie,o:odtien()},G=HRY[typ];
 if(faza==='uvod'){o.nazov=G.nazov||K.tema;o.popis=G.popisK?G.popisK(K):G.popis||'';o.kv=typ==='kviz'}
 if(faza==='hra')o.d=G.mobil(K,h);
 if(faza==='vysledok'){o.zisk=h.zisk;[o.nad,o.txt]=G.moje(K,h);o.posl=qi===plan.length-1}return o};
const vsetkym=()=>{poradie();for(const h of H.values())posli(h,stavPre(h))};
const zmenaHracov=()=>{vsetkym();kresliHracov();if(faza==='lobby')tlacidlo();if(faza==='hra'){if(HRY[typ].obnov)HRY[typ].obnov(K);vsetci()}};
const cisteMeno=m=>String(m||'').replace(/\s+/g,' ').trim().slice(0,14)||'Hráč';

function pripoj(conn){let h=null;
 conn.on('data',d=>{if(!d||typeof d!=='object')return;if(h){h.vid=Date.now();if(h.conn!==conn)return}
  if(d.t==='ahoj'){const id=String(d.id||'').replace(/[^\w-]/g,'').slice(0,40);if(!id)return;h=H.get(id);
   if(!h){if(H.size>=MAX){conn.send({t:'plno'});return}const f=FARBY.findIndex((_,i)=>!zoznam().some(x=>x.f===i));h={id,f,body:0,zisk:0,k:{}};H.set(id,h);ton(660,.1);ton(880,.15,.09)}
   const stare=h.conn;h.conn=conn;h.on=true;h.vid=Date.now();h.meno=cisteMeno(d.meno);h.dieta=!!d.dieta;if(stare&&stare!==conn)stare.close();zmenaHracov()}
  else if(!h||!H.has(h.id))return;
  else if(d.t==='h'){const z=koniecO-performance.now();if(faza==='hra'&&d.q===qi&&!h.hotovo&&d.d&&z>-400)HRY[typ].sprava(K,h,d.d,Math.max(0,z)/trvanie,Math.round(performance.now()-zacO))}
  else if(d.t==='dalej'){if(h===veduci()&&d.faza===faza&&d.q===qi)dalej()}
  else if(d.t==='odchod')vyhod(h)});
 const prec=()=>{if(h&&h.conn===conn&&h.on){h.on=false;zmenaHracov()}};conn.on('close',prec);conn.on('error',prec)}
const vyhod=h=>{posli(h,{t:'von'});const c=h.conn;h.conn=null;H.delete(h.id);setTimeout(()=>c&&c.close(),300);zmenaHracov()};
setInterval(()=>{let z=false;for(const h of H.values()){posli(h,{t:'p'});if(h.on&&Date.now()-h.vid>9000){h.on=false;z=true}else if(!h.on&&h.conn&&h.conn.open&&Date.now()-h.vid<4000){h.on=true;z=true}}if(z)zmenaHracov()},2000);

// ---------- miestnosť
const adresa=()=>new URL('hrac.html',location.href.split(/[?#]/)[0]).href;
function miestnost(){if(typeof Peer==='undefined'){chyba='Bez internetu sa hra nespustí. Skontroluj pripojenie a obnov stránku.';kresli();return}
 kod=Array.from(crypto.getRandomValues(new Uint8Array(5)),b=>'ABCDEFGHJKLMNPRSTUVWXYZ2'[b%24]).join('');peer=new Peer('gaucovy-kviz-'+kod);
 peer.on('open',()=>{sietOk=true;chyba='';if(faza==='lobby')kresli()});peer.on('connection',pripoj);
 // výpadok párovacej služby nevadí hráčom, ktorí už sú v hre
 peer.on('disconnected',()=>setTimeout(()=>{if(!peer.destroyed)try{peer.reconnect()}catch{}},3000));
 peer.on('error',e=>{if(e.type==='unavailable-id'&&!sietOk){peer.destroy();miestnost()}else if(!sietOk){chyba='Nedarí sa pripojiť k párovacej službe. Skúšam znova...';if(faza==='lobby')kresli();const p=peer;setTimeout(()=>{if(peer===p&&!sietOk){p.destroy();miestnost()}},5000)}})}

// ---------- priebeh hry
const dalsiaHra=()=>{const ok=x=>online().length>=(HRY[x].min||1);if(!vrecko.some(ok))vrecko=mies(N.hry);const i=vrecko.findIndex(ok);return i<0?'kviz':vrecko.splice(i,1)[0]};
function start(){if(!online().length)return;for(const h of zoznam()){if(!h.on)H.delete(h.id);h.body=0;h.zisk=0;h.kr=0}
 // v mixe je po dvoch otázkach jedna hra
 plan=Array.from({length:N.pocet},(_,i)=>N.rez==='kviz'||N.rez==='mix'&&i%3<2?'kviz':'hra');pouzite=new Set();vrecko=mies(N.hry);vkat=[];qi=-1;dalsie()}
function dalsie(){qi++;for(const h of H.values()){h.k={};h.zisk=0;h.hotovo=false}typ=plan[qi]==='kviz'?'kviz':dalsiaHra();const G=HRY[typ];K=G.priprav();K.H=G;K.cas=G.cas()*1000;nastav('uvod',typ==='kviz'?G.citanie(K):6500)}
function nastav(f,ms){clearTimeout(konTimer);faza=f;trvanie=ms||0;zacO=performance.now();koniecO=zacO+trvanie;minTik=0;vsetkym();kresli()}
const vsetci=()=>{if(faza!=='hra')return;const G=HRY[typ],ok=()=>{const o=online().filter(h=>!G.caka||G.caka(K,h));return o.length&&o.every(h=>h.hotovo)};if(ok()){clearTimeout(konTimer);const k=qi;konTimer=setTimeout(()=>{if(faza==='hra'&&qi===k&&ok())vyhodnot()},800)}};
function vyhodnot(){for(const h of H.values())h.zisk=0;HRY[typ].vyhodnot(K);let d=0;for(const h of H.values()){h.body+=h.zisk;d+=h.zisk}nastav('vysledok');if(d)[523,659,784].forEach((f,i)=>ton(f,.25,i*.1));else[300,220].forEach((f,i)=>ton(f,.3,i*.18))}
const spusti=()=>{nastav('hra',K.cas);ton(700,.15)};
function dalej(){if(faza==='lobby')start();else if(faza==='koniec')doLobby();else if(faza==='uvod'){if(typ!=='kviz'&&performance.now()-zacO>800)spusti()}else if(faza==='vysledok'){if(qi<plan.length-1)dalsie();else{nastav('koniec');[523,659,784,1047].forEach((f,i)=>ton(f,.4,i*.14))}}}
function doLobby(){for(const h of H.values()){h.body=0;h.zisk=0;h.hotovo=false}plan=[];qi=0;nastav('lobby')}
setInterval(()=>{if(faza!=='uvod'&&faza!=='hra')return;const z=koniecO-performance.now();
 if(z<=0){faza==='uvod'?spusti():vyhodnot();return}
 if(faza==='hra'){const s=Math.ceil(z/1000);$('cas').textContent=s;$('lin').firstChild.style.transform=`scaleX(${z/trvanie})`;$('cas').className=$('lin').className='ide'+(s<=5?' malo':'');if(HRY[typ].cas2)HRY[typ].cas2(K,z);if(s<=5&&s!==minTik){minTik=s;ton(s===1?990:740,.08)}}},100);

// ---------- kreslenie
function kresliHracov(){const L=faza==='lobby',z=faza==='vysledok'||faza==='koniec'?poradie():zoznam();
 $('hraci').innerHTML=z.map(h=>`<div class="hr${h.on?'':' off'}${faza==='hra'&&h.hotovo?' ano':''}">${mono(h)}<div><b>${es(h.meno)}</b><span>${!h.on?'odpojené':L?(h.dieta?'dieťa':'dospelý'):`${h.body}${faza==='vysledok'&&h.zisk?` <em>+${h.zisk}</em>`:''}`}</span></div>${L?`<button data-von="${es(h.id)}" aria-label="Odobrať hráča ${es(h.meno)}">✕</button>`:''}</div>`).join('')||'<p class="nik">Zatiaľ nikto. Naskenuj QR kód mobilom.</p>'}
function tlacidlo(){const b=$('start');if(b)b.disabled=!online().length}
function kresli(){const p=$('plocha'),v=faza==='hra'||faza==='uvod'||faza==='vysledok',G=HRY[typ];$('koniec').hidden=!v;$('zvuk').textContent=N.zvuk?'Zvuk zapnutý':'Zvuk vypnutý';document.body.classList.toggle('lobby',faza==='lobby');
 document.documentElement.style.setProperty('--o',odtien());if(faza!=='hra'){$('lin').className='';$('cas').textContent=''}
 $('info').textContent=v?typ==='kviz'?K.tema:G.nazov:'Gaučový kvíz';$('kroky').innerHTML=v?plan.map((t,i)=>`<i class="${t==='hra'?'h':''}${i<=qi?' b':''}"></i>`).join(''):'';
 if(faza==='lobby')lobby(p);else if(faza==='koniec')koniec(p);
 else if(faza==='uvod')p.innerHTML=typ==='kviz'?G.tv(K,true):HRY.uvod(G.nazov,G.popisK?G.popisK(K):G.popis);
 else if(faza==='hra')p.innerHTML=G.tv(K,false);
 else p.innerHTML=G.vysl(K)+`<button class="dal" id="dalej">${qi<plan.length-1?'Ďalej':'Výsledky'}</button>`;
 if(v&&G.po&&faza!=='uvod')G.po(K);kresliHracov()}
const vb=(k,v,t)=>`<button class="vb" data-n="${k}" data-v="${es(v)}" aria-pressed="${Array.isArray(N[k])?N[k].includes(v):N[k]===v}">${es(t)}</button>`;
function lobby(p){const u=adresa()+'#'+kod;let qr='Pripravujem miestnosť...';if(sietOk&&typeof qrcode!=='undefined'){const g=qrcode(0,'M');g.addData(u);g.make();qr=g.createSvgTag({cellSize:4,margin:8,scalable:true})}
 const lok=/^(localhost|127\.|\[::1\])/.test(location.hostname)||location.protocol==='file:';
 p.innerHTML=`<div class="uvod"><div><h1>Naskenuj a hraj</h1><p class="adr">${sietOk?`Alebo otvor <b>${es(adresa().replace(/^https?:\/\//,''))}</b> a zadaj kód <b class="kod">${kod}</b>`:'&nbsp;'}</p>
 <div class="nas"><span>Hrať</span><div>${vb('rez','mix','Kvíz aj hry')}${vb('rez','kviz','Len kvíz')}${vb('rez','hry','Len hry')}</div><span>Dĺžka</span><div>${[6,12,18,24].map(x=>vb('pocet',x,x+' kôl')).join('')}</div><span>Otázky</span><div>${vb('ob',1,'Od 8 rokov')}${vb('ob',0,'Rodinný mix')}${vb('ob',2,'Ťažšie')}</div><span>Limit</span><div>${[15,20,30].map(x=>vb('cas',x,x+' s')).join('')}</div><span>Obsah</span><div><button class="vb" id="obsah">Témy ${N.kat.length} z ${KAT.length}, hry ${N.hry.length} z ${MINI.length}</button></div></div>
 <div class="dolu"><button class="hl" id="start">Začať</button>${chyba?`<span class="chyba">${es(chyba)}</span>`:lok?'<span class="chyba">Lokálna adresa: mobily ju neotvoria.</span>':''}</div></div><div class="qr">${qr}</div></div>`;tlacidlo()}
const vyber=()=>{$('vkat').innerHTML=KAT.map(k=>vb('kat',k,k)).join('');$('vhry').innerHTML=MINI.map(k=>vb('hry',k,HRY[k].nazov)).join('')};
function koniec(p){const z=poradie(),v=z.filter(h=>h.por===1),m=Math.max(1,z.length?z[0].body:1);
 p.innerHTML=`<div class="kon"><div><h1>${!z.length?'Koniec hry':!v[0].body?'Tentoraz bez bodov':v.length>1?'Remíza':'Víťazí '+es(v[0].meno)}</h1><button class="hl" id="dalej">Nová hra</button></div><ol>${z.map(h=>`<li class="p${h.por}" style="background:${FARBY[h.f]};width:${60+40*h.body/m}%"><span>${h.por}.</span><b>${es(h.meno)}</b><span>${h.body}</span></li>`).join('')}</ol></div>`}

document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.von)return vyhod(H.get(d.von));
 if(d.n){const a=N[d.n];if(Array.isArray(a)){const i=a.indexOf(d.v);if(i<0)a.push(d.v);else if(a.length>1)a.splice(i,1)}else N[d.n]=d.n==='rez'?d.v:+d.v;LS.set('nast2',N);if($('vyber').open)vyber();kresli();const f=[...document.querySelectorAll('.vb')].find(x=>x.dataset.n===d.n&&x.dataset.v===d.v);if(f)f.focus({focusVisible:false});return}
 if(b.id==='obsah'){vyber();$('vyber').showModal()}else if(b.id==='zavri')$('vyber').close();
 else if(b.id==='start'||b.id==='dalej')dalej();
 else if(b.id==='koniec'){if(confirm('Ukončiť hru a vrátiť sa na úvod?'))doLobby()}
 else if(b.id==='zvuk'){N.zvuk=!N.zvuk;LS.set('nast2',N);b.textContent=N.zvuk?'Zvuk zapnutý':'Zvuk vypnutý'}
 else if(b.id==='cela'){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{})}});
addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat&&!e.target.closest('button')&&!$('vyber').open){e.preventDefault();dalej()}});
let mt=0;addEventListener('mousemove',()=>{document.body.classList.add('mys');clearTimeout(mt);mt=setTimeout(()=>document.body.classList.remove('mys'),2500)});
document.addEventListener('fullscreenchange',()=>$('cela').textContent=document.fullscreenElement?'Zmenšiť':'Celá obrazovka');
addEventListener('beforeunload',e=>{if(H.size&&faza!=='lobby')e.preventDefault()});
const bdi=()=>{if(navigator.wakeLock&&!document.hidden)navigator.wakeLock.request('screen').catch(()=>{})};bdi();document.addEventListener('visibilitychange',bdi);
kresli();miestnost()})();
