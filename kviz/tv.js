// Televízor: vedie hru, meria čas, počíta body. Mobily sú k nemu pripojené priamo (WebRTC), PeerJS slúži len na spárovanie.
(()=>{'use strict';
const $=id=>document.getElementById(id),es=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),P='ABCD',MAX=8,CITAJ=3000;
const LS={get(k,d){try{return JSON.parse(localStorage.getItem('kviz-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('kviz-'+k,JSON.stringify(v))}catch{}}};
const mies=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const KAT=Object.keys(OTAZKY),BANKA=KAT.flatMap(k=>OTAZKY[k].map(o=>({k,ob:o[0],t:o[1],m:o.slice(2)})));
const N=Object.assign({pocet:10,cas:20,ob:0,kat:KAT,zvuk:true},LS.get('nast',{}));
N.kat=N.kat.filter(k=>KAT.includes(k));if(!N.kat.length)N.kat=[...KAT];
const H=new Map();let faza='lobby',sada=[],qi=0,q=null,koniecO=0,trvanie=0,kod='',peer=null,sietOk=false,chyba='',minTik=0,konTimer=0;

// ---------- zvuk
let ac=null;const ton=(f,t=.12,o=0,g=.12)=>{if(!N.zvuk||!ac)return;const a=ac.createOscillator(),v=ac.createGain(),s=ac.currentTime+o;a.type='triangle';a.frequency.value=f;v.gain.setValueAtTime(g,s);v.gain.exponentialRampToValueAtTime(.001,s+t);a.connect(v).connect(ac.destination);a.start(s);a.stop(s+t)};
addEventListener('pointerdown',odomkni);addEventListener('keydown',odomkni);function odomkni(){try{ac??=new AudioContext();ac.resume()}catch{}}

// ---------- hráči
const zoznam=()=>[...H.values()],online=()=>zoznam().filter(h=>h.on),veduci=()=>online()[0];
const poradie=()=>{const z=zoznam().sort((a,b)=>b.body-a.body);z.forEach(h=>h.por=1+z.filter(x=>x.body>h.body).length);return z};
const posli=(h,o)=>{try{if(h.conn&&h.conn.open)h.conn.send(o)}catch{}};
// mobil dostane vždy celý svoj stav, takže návrat po výpadku nič nepokazí; správna odpoveď odíde až po vyhodnotení
const stavPre=h=>{const o={t:'stav',faza,meno:h.meno,av:h.av,body:h.body,por:h.por,z:H.size,ved:veduci()===h,qi,n:sada.length,odp:h.odp};
 if(faza==='odpoved'||faza==='vysledok')o.m=q.m;if(faza==='odpoved'||faza==='citaj'){o.zost=Math.max(0,koniecO-performance.now());o.trv=trvanie}
 if(faza==='vysledok'){o.spr=q.spr;o.zisk=h.zisk;o.posl=qi===sada.length-1}return o};
const vsetkym=()=>{poradie();for(const h of H.values())posli(h,stavPre(h))};
const zmenaHracov=()=>{vsetkym();kresliHracov();if(faza==='lobby')tlacidlo();if(faza==='odpoved')vsetci()};
const cisteMeno=m=>String(m||'').replace(/\s+/g,' ').trim().slice(0,14)||'Hráč';

function pripoj(conn){let h=null;
 conn.on('data',d=>{if(!d||typeof d!=='object')return;if(h){h.vid=Date.now();if(h.conn!==conn)return}
  if(d.t==='ahoj'){const id=String(d.id||'').slice(0,40);if(!id)return;h=H.get(id);
   if(!h){if(H.size>=MAX){conn.send({t:'plno'});return}h={id,body:0,odp:null,zisk:0,spr:0};H.set(id,h);ton(660,.1);ton(880,.15,.09)}
   const stare=h.conn;h.conn=conn;h.on=true;h.vid=Date.now();h.meno=cisteMeno(d.meno);h.av=[...String(d.av||'🙂')].slice(0,2).join('');if(stare&&stare!==conn)stare.close();zmenaHracov()}
  else if(!h)return;
  else if(d.t==='odp'){if(faza==='odpoved'&&d.q===qi&&h.odp===null&&Number.isInteger(d.i)&&d.i>=0&&d.i<4&&performance.now()<koniecO+400){h.odp=d.i;h.zost=Math.max(0,koniecO-performance.now())/trvanie;ton(520,.07);posli(h,stavPre(h));kresliHracov();vsetci()}}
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
const vyber=()=>BANKA.filter(o=>N.kat.includes(o.k)&&(!N.ob||o.ob===N.ob));
function start(){if(!online().length)return;const v=vyber();let b=LS.get('bolo',[]),nove=v.filter(o=>!b.includes(o.t));
 // otázky sa neopakujú, kým sa neminú všetky z výberu
 if(nove.length<N.pocet){const zv=new Set(v.map(o=>o.t));b=b.filter(t=>!zv.has(t));nove=[...mies(nove),...mies(v.filter(o=>!nove.includes(o)))]}else nove=mies(nove);
 sada=mies(nove.slice(0,N.pocet));LS.set('bolo',[...b,...sada.map(o=>o.t)]);for(const h of zoznam()){if(!h.on)H.delete(h.id);h.body=0;h.zisk=0;h.spr=0}qi=-1;dalsia()}
function dalsia(){qi++;const o=sada[qi],m=mies(o.m);q={k:o.k,t:o.t,m,spr:m.indexOf(o.m[0])};for(const h of H.values()){h.odp=null;h.zisk=0;h.zost=0}nastav('citaj',CITAJ)}
function nastav(f,ms){clearTimeout(konTimer);faza=f;trvanie=ms||0;koniecO=performance.now()+trvanie;minTik=0;vsetkym();kresli()}
const vsetci=()=>{const o=online();if(o.length&&o.every(h=>h.odp!==null)){clearTimeout(konTimer);const k=qi;konTimer=setTimeout(()=>{if(faza==='odpoved'&&qi===k&&online().every(h=>h.odp!==null))vyhodnot()},700)}};
function vyhodnot(){let dobre=0;for(const h of H.values()){if(h.odp===q.spr){h.zisk=500+Math.round(h.zost*50)*10;h.body+=h.zisk;h.spr++;dobre++}else h.zisk=0}
 nastav('vysledok');if(dobre)[523,659,784].forEach((f,i)=>ton(f,.25,i*.1));else[300,220].forEach((f,i)=>ton(f,.3,i*.18))}
function dalej(){if(faza==='lobby'||faza==='koniec'){if(faza==='koniec')doLobby();else start()}else if(faza==='vysledok'){if(qi<sada.length-1)dalsia();else{nastav('koniec');[523,659,784,1047].forEach((f,i)=>ton(f,.4,i*.14))}}}
function doLobby(){for(const h of H.values()){h.body=0;h.zisk=0;h.odp=null}sada=[];qi=0;nastav('lobby')}
setInterval(()=>{if(faza!=='citaj'&&faza!=='odpoved')return;const z=koniecO-performance.now();
 if(z<=0){if(faza==='citaj')nastav('odpoved',N.cas*1000);else vyhodnot();return}
 if(faza==='odpoved'){const s=Math.ceil(z/1000),c=$('cas');c.querySelector('span').textContent=s;c.querySelector('b').style.transform=`scaleX(${z/trvanie})`;c.classList.toggle('malo',s<=5);if(s<=5&&s!==minTik){minTik=s;ton(s===1?990:740,.08)}}},100);

// ---------- kreslenie
const cip=h=>`<span class="c">${es(h.av)} ${es(h.meno)}</span>`,sklon=n=>n===1?'otázka':n<5?'otázky':'otázok';
function kresliHracov(){const L=faza==='lobby',hra=!L,z=hra?poradie():zoznam();$('ah').textContent=L?(z.length?`Hráči: ${z.length} z ${MAX}`:'Hráči'):faza==='odpoved'||faza==='citaj'?'Kto už odpovedal':'Poradie';
 $('hraci').innerHTML=z.map(h=>`<div class="hr${h.on?'':' off'}"><span class="av">${es(h.av)}</span><span class="me">${es(h.meno)}</span>${L?`<button class="mal" data-von="${es(h.id)}" aria-label="Odobrať hráča ${es(h.meno)}">✕</button>`:!h.on?'<span class="st">odpojené</span>':faza==='odpoved'||faza==='citaj'?(h.odp===null?'<span class="st">…</span>':'<span class="st ano">✓</span>'):`<span class="bo">${h.body}${faza==='vysledok'&&h.zisk?`<small>+${h.zisk}</small>`:''}</span>`}</div>`).join('')||'<p style="color:var(--tl)">Zatiaľ nikto. Stačí naskenovať QR kód mobilom.</p>'}
function tlacidlo(){const b=$('start');if(b)b.disabled=!online().length}
function kresli(){const p=$('plocha'),hra=faza!=='lobby'&&faza!=='koniec';$('koniec').hidden=!hra;$('zvuk').textContent=N.zvuk?'Zvuk zapnutý':'Zvuk vypnutý';
 $('info').innerHTML=hra?`<b>${qi+1} / ${sada.length}</b> &nbsp; ${es(q.k)}`:'<b>Gaučový kvíz</b>';
 if(faza==='lobby')lobby(p);
 else if(faza==='koniec')koniec(p);
 else{const v=faza==='vysledok',c=faza==='citaj',nik=zoznam().filter(h=>h.odp===null);
  p.innerHTML=`${v?'<div class="cas"></div>':`<div class="cas" id="cas"><i><b></b></i><span>${N.cas}</span></div>`}<h1 class="ot${q.t.length>75?' dlha':''}">${es(q.t)}</h1><div class="mo${H.size>4?' vela':''}">${q.m.map((m,i)=>`<div class="m ${c?'skr':v?(i===q.spr?'dobra':'zla'):''}" style="--k:var(--${P[i]})"><div class="t"><span class="p">${v&&i===q.spr?'✓':P[i]}</span>${c?'':`<span>${es(m)}</span>`}</div>${v?`<div class="kto">${zoznam().filter(h=>h.odp===i).map(cip).join('')}</div>`:''}</div>`).join('')}</div><div class="nest">${v?(nik.length?'Bez odpovede: '+nik.map(cip).join(''):''):''}${v?`<button class="hl" id="dalej" style="margin-left:auto;font-size:1.2rem;padding:.45rem 1.2rem">${qi<sada.length-1?'Ďalšia otázka':'Výsledky'}</button>`:''}</div>`}
 kresliHracov()}
function lobby(p){const n=vyber().length,vb=(k,v,t)=>`<button class="vb" data-n="${k}" data-v="${es(v)}" aria-pressed="${k==='kat'?N.kat.includes(v):N[k]===v}">${es(t)}</button>`,u=adresa()+'#'+kod;
 let qr='Pripravujem miestnosť...';if(sietOk&&typeof qrcode!=='undefined'){const g=qrcode(0,'M');g.addData(u);g.make();qr=g.createSvgTag({cellSize:4,margin:8,scalable:true})}
 const lok=/^(localhost|127\.|\[::1\])/.test(location.hostname)||location.protocol==='file:';
 p.innerHTML=`<div class="uvod"><div class="qr">${qr}</div><div><h1>Naskenuj a hraj</h1><p class="adr">${sietOk?`Alebo otvor <b>${es(adresa().replace(/^https?:\/\//,''))}</b><br>a zadaj kód <b class="kod">${kod}</b>`:'&nbsp;'}</p>
 <div class="vol"><span>Otázky</span><div>${[5,10,15,20].map(x=>vb('pocet',x,x)).join('')}</div><span>Limit</span><div>${[10,20,30].map(x=>vb('cas',x,x+' s')).join('')}</div><span>Pre koho</span><div>${vb('ob',0,'Zmiešané')}${vb('ob',1,'Deti')}${vb('ob',2,'Dospelí')}</div><span>Témy</span><div>${KAT.map(k=>vb('kat',k,k)).join('')}</div></div>
 <div class="dolu"><button class="hl" id="start">Začať hru</button>${chyba?`<span class="chyba">${es(chyba)}</span>`:lok?'<span class="chyba">Lokálna adresa: mobily ju neotvoria.</span>':n<N.pocet?`<span>Vo výbere je len ${n} ${sklon(n)}.</span>`:''}</div></div></div>`;tlacidlo()}
function koniec(p){const z=poradie(),v=z.filter(h=>h.por===1),t=z.slice(0,3),usp=t.length>1?[t[1],t[0],t[2]].filter(Boolean):t,vys=[0,15,11.5,9.5],far=['','B','C','A'];
 p.innerHTML=`<div class="kon"><h1>${!z.length?'Koniec hry':!v[0].body?'Tentoraz bez bodov':v.length>1?'Remíza: '+v.map(h=>es(h.meno)).join(', '):'Víťazí '+es(v[0].meno)}</h1><div class="st3">${usp.map(h=>`<div style="--k:var(--${far[h.por]});min-height:${vys[h.por]}rem"><span class="av">${es(h.av)}</span><span class="n">${h.por}. ${es(h.meno)}</span><span>${h.body}</span><small>správne ${h.spr} z ${sada.length}</small></div>`).join('')}</div><div><button class="hl" id="dalej">Nová hra</button></div></div>`}

document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.von)return vyhod(H.get(d.von));
 if(d.n){if(d.n==='kat'){const i=N.kat.indexOf(d.v);if(i<0)N.kat.push(d.v);else if(N.kat.length>1)N.kat.splice(i,1)}else N[d.n]=+d.v;LS.set('nast',N);kresli();const f=[...document.querySelectorAll('.vb')].find(x=>x.dataset.n===d.n&&x.dataset.v===d.v);if(f)f.focus({focusVisible:false});return}
 if(b.id==='start'||b.id==='dalej')dalej();
 else if(b.id==='koniec'){if(confirm('Ukončiť hru a vrátiť sa na úvod?'))doLobby()}
 else if(b.id==='zvuk'){N.zvuk=!N.zvuk;LS.set('nast',N);b.textContent=N.zvuk?'Zvuk zapnutý':'Zvuk vypnutý'}
 else if(b.id==='cela'){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{})}});
addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat&&!e.target.closest('button')){e.preventDefault();dalej()}});
document.addEventListener('fullscreenchange',()=>$('cela').textContent=document.fullscreenElement?'Zmenšiť':'Celá obrazovka');
addEventListener('beforeunload',e=>{if(H.size&&faza!=='lobby')e.preventDefault()});
const bdi=()=>{if(navigator.wakeLock&&!document.hidden)navigator.wakeLock.request('screen').catch(()=>{})};bdi();document.addEventListener('visibilitychange',bdi);
kresli();miestnost()})();
