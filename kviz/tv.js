// Televízor: vedie hru, meria čas, počíta body. Mobily sú k nemu pripojené priamo (WebRTC), PeerJS slúži len na spárovanie. Samotné hry sú v tv-hry.js.
(()=>{'use strict';
const $=id=>document.getElementById(id),{es,FARBY,ODT,mono}=SP,MAX=8;
const LS={get(k,d){try{return JSON.parse(localStorage.getItem('kviz-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('kviz-'+k,JSON.stringify(v))}catch{}}};
const mies=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const LAHKE=['Taliansko','Francúzsko','Nemecko','Poľsko','Rakúsko','Maďarsko','Ukrajina','Česko','Japonsko','Švajčiarsko','Švédsko','Slovinsko'];
const BANKA=Object.entries(OTAZKY).flatMap(([k,a])=>a.map(o=>({k,ob:o[0],t:o[1],id:o[1],m:o.slice(2,6),vys:o[6],o:o[7]}))).concat(VLAJKY.map(v=>({k:'Vlajky',ob:LAHKE.includes(v[0])?1:2,t:'Ktorej krajine patrí táto vlajka?',id:'vl-'+v[0],vl:v,vys:v[3],get m(){return[v[0],...mies(VLAJKY.filter(x=>x!==v).map(x=>x[0])).slice(0,3)]}})));
// témy sú v ponuke rozdelené do skupín, štvrtá skupina sú minihry
const SKUP=[['Filmy a rozprávky',['Disney rozprávky','Pixar rozprávky','Harry Potter','Animáky','Večerníčky','Rozprávky','Superhrdinovia','Star Wars','Pán prsteňov','Filmy a seriály']],['Svet okolo nás',['Zvieratá','Príroda','Ľudské telo','Slovensko','Svet','Vlajky','História','Veda a vesmír']],['Voľný čas',['Šport','Videohry','Film, hudba a knihy','Jedlo','Hlavolamy','Retro']]];
const KAT=SKUP.flatMap(s=>s[1]),POCTY=Object.fromEntries(KAT.map(k=>[k,BANKA.filter(o=>o.k===k).length])),MINI=['pexeso','kreslenie','odhad','zorad','slovo','postreh','pocitanie'];
const N=Object.assign({pocet:12,cas:20,ob:0,rez:'mix',kat:KAT,hry:MINI,zvuk:true},LS.get('nast3',{}));
N.kat=N.kat.filter(k=>KAT.includes(k));N.hry=N.hry.filter(k=>MINI.includes(k));
const H=new Map();let faza='lobby',plan=[],qi=0,typ='',K=null,koniecO=0,trvanie=0,zacO=0,kod='',peer=null,sietOk=false,chyba='',minTik=0,konTimer=0,pouzite=new Set(),vrecko=[],vkat=[],skup=0,token='',pauza=0,tik=performance.now(),sluzbaO=0,minule=null;

// ---------- zvuk
let ac=null;const ton=(f,t=.12,o=0,g=.12)=>{if(!N.zvuk||!ac)return;const a=ac.createOscillator(),v=ac.createGain(),s=ac.currentTime+o;a.type='triangle';a.frequency.value=f;v.gain.setValueAtTime(g,s);v.gain.exponentialRampToValueAtTime(.001,s+t);a.connect(v).connect(ac.destination);a.start(s);a.stop(s+t)};
const odomkni=()=>{try{ac??=new AudioContext();ac.resume()}catch{}};addEventListener('pointerdown',odomkni);addEventListener('keydown',odomkni);

// ---------- výber zadaní: nič sa neopakuje, kým sa neminie celá zásoba
const vez=(sk,pool,kl)=>{let b=LS.get('b-'+sk,[]);const cer=()=>pool.filter(o=>!b.includes(kl(o))&&!pouzite.has(sk+kl(o)));let p=cer();if(!p.length){const z=new Set(pool.map(kl));b=b.filter(x=>!z.has(x));p=cer();if(!p.length)p=pool}const o=p[Math.floor(Math.random()*p.length)];pouzite.add(sk+kl(o));LS.set('b-'+sk,[...b,kl(o)]);return o};
const otazka=()=>{if(!vkat.length)vkat=mies(N.kat.length?N.kat:KAT);const k=vkat.pop(),v=BANKA.filter(o=>o.k===k),l=Math.random();
 // rodinný mix: väčšina od 8 rokov, a ak hrá aspoň jeden dospelý, občas aj otázka pre rodičov
 const ob=N.ob||(l<.55?1:l<.85||!zoznam().some(h=>!h.dieta)?2:3),p=[ob,2,1,3].map(x=>v.filter(o=>o.ob===x)).find(x=>x.length);return vez('otazky',p,o=>o.id)};

// ---------- hráči
const zoznam=()=>[...H.values()],online=()=>zoznam().filter(h=>h.on),veduci=()=>online()[0];
const poradie=()=>{const z=zoznam().sort((a,b)=>b.body-a.body);z.forEach(h=>h.por=1+z.filter(x=>x.body>h.body).length);return z};
const posli=(h,o)=>{try{if(h.conn&&h.conn.open)h.conn.send(o)}catch{}};
const hotovo=h=>{h.hotovo=true;ton(560,.07);posli(h,stavPre(h));kresliHracov();vsetci()};
const HRY=TVHRY({mies,vez,hraci:zoznam,hotovo,N,otazka,zmena:h=>{posli(h,stavPre(h));kresliHracov();uloz()}});
// mobil dostane vždy celý svoj stav, takže návrat po výpadku nič nepokazí; výsledok odíde až po vyhodnotení
const odtien=()=>K&&(faza==='uvod'||faza==='hra'||faza==='vysledok')?ODT[typ==='kviz'?K.tema:typ]:ODT.lobby;
const stavPre=h=>{const o={t:'stav',faza,meno:h.meno,f:h.f,body:h.body,por:h.por,z:H.size,ved:veduci()===h,qi,n:plan.length,typ,hot:!!h.hotovo,zost:Math.max(0,koniecO-performance.now()),trv:trvanie,o:odtien()},G=HRY[typ];
 if(faza==='uvod'){o.nazov=G.nazov||K.tema;o.popis=G.popisK?G.popisK(K):G.popis||'';o.kv=typ==='kviz'}
 if(faza==='hra')o.d=G.mobil(K,h);
 if(faza==='vysledok'){o.zisk=h.zisk;[o.nad,o.txt]=G.moje(K,h);o.posl=qi===plan.length-1}return o};
const vsetkym=()=>{poradie();for(const h of H.values())posli(h,stavPre(h))};
const zmenaHracov=()=>{vsetkym();kresliHracov();uloz();if(faza==='lobby'||faza==='obnova')tlacidlo();if(faza==='hra'){if(HRY[typ].obnov)HRY[typ].obnov(K);vsetci()}};
// záznam o spojení, aby sa dalo spätne zistiť, prečo niekto vypadol
const zapis=x=>{const z=LS.get('zaznam',[]);z.push([Date.now(),x]);LS.set('zaznam',z.slice(-60));if($('spoj').open)spojenie()};
const odpoj=(h,preco)=>{if(!h.on)return;h.on=false;h.odkedy=Date.now();zapis(`${h.meno}: ${preco}`);zmenaHracov()};
const cisteMeno=m=>String(m||'').replace(/\s+/g,' ').trim().slice(0,14)||'Hráč';

function pripoj(conn){let h=null;
 conn.on('data',d=>{if(!d||typeof d!=='object')return;if(h){h.vid=Date.now();if(h.conn!==conn)return;if(!h.on&&d.t!=='ahoj'){h.on=true;zapis(`${h.meno}: spojenie sa samo obnovilo po ${sekund(h)} s`);zmenaHracov()}}
  if(d.t==='ahoj'){const id=String(d.id||'').replace(/[^\w-]/g,'').slice(0,40);if(!id)return;h=H.get(id);const bol=!!h;
   if(!h){if(H.size>=MAX){conn.send({t:'plno'});return}const f=FARBY.findIndex((_,i)=>!zoznam().some(x=>x.f===i));h={id,f,body:0,zisk:0,k:{}};H.set(id,h);ton(660,.1);ton(880,.15,.09)}
   const stare=h.conn;h.meno=cisteMeno(d.meno);h.dieta=!!d.dieta;zapis(bol?`${h.meno}: späť v hre${h.on?'':` po ${sekund(h)} s`}${d.preco?` (${cisteMeno40(d.preco)})`:''}`:`${h.meno}: v hre`);
   h.conn=conn;h.on=true;h.vid=Date.now();if(stare&&stare!==conn)stare.close();zmenaHracov()}
  else if(!h||!H.has(h.id))return;
  else if(d.t==='p'){if(d.x)h.ms=Date.now()-d.x}
  else if(d.t==='h'){const z=koniecO-performance.now();if(faza==='hra'&&d.q===qi&&!h.hotovo&&d.d&&z>-400)HRY[typ].sprava(K,h,d.d,Math.max(0,z)/trvanie,Math.round(performance.now()-zacO))}
  else if(d.t==='dalej'){if(h===veduci()&&d.faza===faza&&d.q===qi)dalej()}
  else if(d.t==='odchod')vyhod(h)});
 const prec=()=>{if(h&&h.conn===conn)odpoj(h,'mobil zavrel spojenie')};conn.on('close',prec);conn.on('error',prec)}
const cisteMeno40=m=>String(m).replace(/\s+/g,' ').slice(0,40),sekund=h=>Math.round((Date.now()-(h.odkedy||Date.now()))/1000);
const vyhod=h=>{posli(h,{t:'von'});const c=h.conn;h.conn=null;H.delete(h.id);setTimeout(()=>c&&c.close(),300);zmenaHracov()};
setInterval(()=>{const t=Date.now();for(const h of zoznam()){posli(h,{t:'p',x:t});if(h.on&&t-h.vid>12000)odpoj(h,'12 sekúnd bez signálu')}
 // kým niekto chýba, obnoví sa aj prihlásenie k párovacej službe, lebo to mohlo potichu odumrieť
 if(sietOk&&t-sluzbaO>20000&&zoznam().some(h=>!h.on&&t-h.odkedy>4000&&t-h.odkedy<180000))obnovSluzbu()},2000);

// ---------- miestnosť
const adresa=()=>new URL('hrac.html',location.href.split(/[?#]/)[0]).href,nah=(n,z)=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>z[b%z.length]).join('');
function miestnost(){if(typeof Peer==='undefined'){chyba='Bez internetu sa hra nespustí. Skontroluj pripojenie a obnov stránku.';kresli();return}
 if(!kod){kod=nah(5,'ABCDEFGHJKLMNPRSTUVWXYZ2');token=nah(16,'abcdefghijkmnpqrstuvwxyz23456789')}
 const p=peer=new Peer('gaucovy-kviz-'+kod,{token,config:SP.ICE});sluzbaO=Date.now();
 p.on('open',()=>{sietOk=true;sluzbaO=Date.now();if(chyba||faza==='lobby'||faza==='obnova'){chyba='';if(faza==='lobby'||faza==='obnova')kresli()}});p.on('connection',pripoj);
 // výpadok párovacej služby nevadí hráčom, ktorí už sú v hre, ale bez nej sa nikto nevráti
 p.on('disconnected',()=>{if(p===peer&&!p.destroyed)setTimeout(()=>{if(p===peer&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch{}},p.hned?50:2500);p.hned=false});
 p.on('close',()=>{if(p===peer)setTimeout(()=>{if(p===peer)miestnost()},3000)});
 p.on('error',e=>{if(p!==peer)return;if(e.type==='unavailable-id'&&!sietOk&&!H.size){kod='';peer=null;p.destroy();miestnost()}else if(!sietOk){chyba='Nedarí sa pripojiť k párovacej službe. Skúšam znova...';if(faza==='lobby'||faza==='obnova')kresli()}})}
function obnovSluzbu(){sluzbaO=Date.now();if(peer&&!peer.destroyed&&!peer.disconnected){peer.hned=true;peer.disconnect()}}
addEventListener('online',()=>{zapis('Notebook je znova na internete');obnovSluzbu()});addEventListener('offline',()=>zapis('Notebook stratil internet'));

// ---------- uloženie hry: po obnovení stránky alebo páde prehliadača sa dá pokračovať
const HK=['id','f','meno','dieta','body','kr','pol'];
const uloz=()=>{if(faza==='obnova')return;if(!H.size||faza==='koniec'){LS.set('hra',null);return}
 LS.set('hra',{t:Date.now(),kod,token,plan,kde:faza==='lobby'?-1:faza==='vysledok'?qi+1:qi,h:zoznam().map(h=>Object.fromEntries(HK.map(k=>[k,h[k]])))})};
const nacitaj=()=>{const u=LS.get('hra',null);if(!u||!u.kod||Date.now()-u.t>36e5||!u.h.length)return;kod=u.kod;token=u.token;for(const x of u.h)H.set(x.id,{...x,zisk:0,k:{},on:false,vid:0,odkedy:Date.now()});poradie();
 if(u.kde>=0&&u.kde<u.plan.length){plan=u.plan;qi=u.kde;faza='obnova'}else for(const h of H.values())h.body=0;zapis('Stránka na notebooku sa znova načítala')};

// ---------- priebeh hry
const dalsiaHra=()=>{const ok=x=>online().length>=(HRY[x].min||1);if(!vrecko.some(ok))vrecko=mies(N.hry);const i=vrecko.findIndex(ok);return i<0?'kviz':vrecko.splice(i,1)[0]};
function start(){if(!mozno())return;for(const h of zoznam()){if(!h.on)H.delete(h.id);h.body=0;h.zisk=0;h.kr=0;h.pol=0}
 // v mixe je po dvoch otázkach jedna hra
 plan=Array.from({length:N.pocet},(_,i)=>N.rez==='kviz'||N.rez==='mix'&&i%3<2?'kviz':'hra');pouzite=new Set();vrecko=mies(N.hry);vkat=[];qi=-1;dalsie()}
function dalsie(){qi++;for(const h of H.values()){h.k={};h.zisk=0;h.hotovo=false}typ=plan[qi]==='kviz'?'kviz':dalsiaHra();const G=HRY[typ];K=G.priprav();K.H=G;K.cas=G.cas()*1000;nastav('uvod',typ==='kviz'?G.citanie(K):6500)}
function nastav(f,ms){clearTimeout(konTimer);faza=f;trvanie=ms||0;zacO=performance.now();koniecO=zacO+trvanie;minTik=0;vsetkym();uloz();kresli()}
const vsetci=()=>{if(faza!=='hra')return;const G=HRY[typ],ok=()=>{const o=zoznam().filter(h=>(h.on||Date.now()-h.odkedy<12000)&&(!G.caka||G.caka(K,h)));return o.length&&o.every(h=>h.hotovo)};if(ok()){clearTimeout(konTimer);const k=qi;konTimer=setTimeout(()=>{if(faza==='hra'&&qi===k&&ok())vyhodnot()},800)}};
function vyhodnot(){for(const h of H.values())h.zisk=0;HRY[typ].vyhodnot(K);let d=0;for(const h of H.values()){h.body+=h.zisk;d+=h.zisk}nastav('vysledok');if(d)[523,659,784].forEach((f,i)=>ton(f,.25,i*.1));else[300,220].forEach((f,i)=>ton(f,.3,i*.18))}
const spusti=()=>{nastav('hra',K.cas);ton(700,.15)};
function dalej(){if(pauza)return;if(faza==='lobby')start();else if(faza==='obnova'){if(online().length){qi--;dalsie()}}else if(faza==='koniec')doLobby();else if(faza==='uvod'){if(typ!=='kviz'&&performance.now()-zacO>800)spusti()}else if(faza==='vysledok'){if(qi<plan.length-1)dalsie();else{nastav('koniec');[523,659,784,1047].forEach((f,i)=>ton(f,.4,i*.14))}}}
function doLobby(){for(const h of H.values()){h.body=0;h.zisk=0;h.hotovo=false}plan=[];qi=0;nastav('lobby')}
const posun=ms=>{koniecO+=ms;zacO+=ms};
setInterval(()=>{const t=performance.now(),dt=t-tik;tik=t;
 // notebook zaspal alebo sa zasekol: čas hry sa posunie a nikoho to neodpojí
 if(dt>3000){posun(dt);for(const h of H.values())if(h.on)h.vid=Date.now();zapis(`Notebook ${Math.round(dt/1000)} s nereagoval`)}
 if(faza!=='uvod'&&faza!=='hra'){stop('');return}
 if(!online().length){if(!pauza)zapis('Hra sa pozastavila, nikto nie je pripojený');pauza=1;posun(dt>3000?0:dt);stop('Hra čaká','Všetky mobily stratili spojenie. Vrátia sa samy, čas zatiaľ stojí.');return}
 if(pauza){pauza=0;vsetkym()}
 const z=koniecO-t,chyba=faza==='uvod'&&z<=0&&zoznam().filter(h=>!h.on&&Date.now()-h.odkedy<12000);
 if(chyba&&chyba.length){stop('Chvíľu čakáme',`Vracia sa: ${chyba.map(h=>h.meno).join(', ')}`);return}stop('');
 if(z<=0){faza==='uvod'?spusti():vyhodnot();return}
 if(faza==='hra'){const s=Math.ceil(z/1000);$('cas').textContent=s;$('cas').style.setProperty('--z',z/trvanie);$('cas').className='ide'+(s<=5?' malo':'');if(HRY[typ].cas2)HRY[typ].cas2(K,z);if(s<=5&&s!==minTik){minTik=s;ton(s===1?990:740,.08)}}},100);

// ---------- kreslenie
const stop=(n,p='')=>{const e=$('stop'),x=n?`<h2>${es(n)}</h2><p>${es(p)}</p>`:'';if(minule===x)return;minule=x;e.hidden=!n;e.innerHTML=x};
function kresliHracov(){const L=faza==='lobby'||faza==='obnova',z=faza==='vysledok'||faza==='koniec'?poradie():zoznam(),kv=!L&&faza!=='koniec'&&plan.includes('kviz');
 $('hraci').className=z.length>5?'vela':'';$('hraci').innerHTML=z.map(h=>`<div class="hr${h.on?'':' off'}${faza==='hra'&&h.hotovo?' ano':''}" style="--f:${FARBY[h.f]}">${mono(h)}<div><b>${es(h.meno)}</b><span>${!h.on?'vracia sa...':L&&!h.body?(h.dieta?'dieťa':'dospelý'):`${h.body}${faza==='vysledok'&&h.zisk?` <em>+${h.zisk}</em>`:''}`}</span></div>${L?`<button data-von="${es(h.id)}" aria-label="Odobrať hráča ${es(h.meno)}">✕</button>`:kv&&!h.pol?'<i class="pp" title="Ešte má 50 na 50">50:50</i>':''}</div>`).join('')||'<p class="nik">Gauč je prázdny. Naskenuj QR kód mobilom.</p>'}
const treba=()=>faza==='obnova'?'':N.rez!=='hry'&&!N.kat.length?'Zapni aspoň jednu tému.':N.rez==='hry'&&!N.hry.length?'Zapni aspoň jednu hru.':'',mozno=()=>online().length&&!treba();
function tlacidlo(){const b=$('start');if(b)b.disabled=!mozno()}
function kresli(){const p=$('plocha'),v=faza==='hra'||faza==='uvod'||faza==='vysledok',G=HRY[typ];$('koniec').hidden=!v;$('zvuk').textContent=N.zvuk?'Zvuk zapnutý':'Zvuk vypnutý';document.body.className=document.body.className.replace(/\b(f-\w+|lobby|plat)\b/g,'').trim()+` f-${faza}${faza==='lobby'||faza==='obnova'?' lobby':''}${v&&(faza!=='uvod'||typ==='kviz')?' plat':''}`;
 document.documentElement.style.setProperty('--o',odtien());if(faza!=='hra'){$('cas').className='';$('cas').textContent=''}
 $('info').textContent=v?typ==='kviz'?K.tema+(K.ob===3?', pre rodičov':''):G.nazov:'Gaučový kvíz';$('kroky').innerHTML=v?plan.map((t,i)=>`<i class="${t==='hra'?'h':''}${i<qi?' b':i===qi?' b t':''}"></i>`).join(''):'';
 if(faza==='lobby')lobby(p);else if(faza==='obnova')p.innerHTML=`<div class="uvod">${kde()}<div><h1>Hra pokračuje</h1><p class="adr">Stránka sa znova načítala. Mobily sa vracajú samy, body ostali.</p><div class="dolu"><button class="hl" id="start">Pokračovať od ${qi+1}. kola</button><button class="vb" id="nova">Začať odznova</button></div></div></div>`;else if(faza==='koniec')koniec(p);
 else if(faza==='uvod')p.innerHTML=typ==='kviz'?G.tv(K,true):HRY.uvod(G.nazov,G.popisK?G.popisK(K):G.popis);
 else if(faza==='hra')p.innerHTML=G.tv(K,false);
 else p.innerHTML=G.vysl(K)+`<button class="dal" id="dalej">${qi<plan.length-1?'Ďalej':'Výsledky'}</button>`;
 if(v&&G.po&&faza!=='uvod')G.po(K);kresliHracov();if(faza==='obnova')tlacidlo()}
const vb=(k,v,t)=>`<button class="vb" data-n="${k}" data-v="${es(v)}" aria-pressed="${N[k]===v}">${es(t)}</button>`;
const lok=/^(localhost|127\.|\[::1\])/.test(location.hostname)||location.protocol==='file:';
function kde(){let qr='Pripravujem miestnosť...';if(sietOk&&typeof qrcode!=='undefined'){const g=qrcode(0,'M');g.addData(adresa()+'#'+kod);g.make();qr=g.createSvgTag({cellSize:4,margin:6,scalable:true})}
 return`<div class="vstup"><div class="qr">${qr}</div><p>${sietOk?`<b class="kod">${kod}</b>${es(adresa().replace(/^https?:\/\//,''))}`:'&nbsp;'}</p></div>`}
const vSk=i=>i<3?SKUP[i][1]:MINI,kl=i=>i<3?'kat':'hry';
function lobby(p){const t=treba(),ch=chyba||t||(lok?'Lokálna adresa: mobily ju neotvoria.':'');
 p.innerHTML=`<div class="uvod">${kde()}<div><h1>Naskenuj a hraj</h1>
 <div class="skup">${[...SKUP.map(s=>s[0]),'Minihry'].map((n,i)=>{const a=vSk(i),z=a.filter(x=>N[kl(i)].includes(x)).length;return`<button data-s="${i}" class="${z?'':'nic'}"><b>${n}</b><span>${z===a.length?'všetko':z?`${z} z ${a.length}`:'vypnuté'}</span></button>`}).join('')}</div>
 <div class="nas"><span>Hrať</span><div>${vb('rez','mix','Kvíz aj hry')}${vb('rez','kviz','Len kvíz')}${vb('rez','hry','Len hry')}</div><span>Dĺžka</span><div>${[6,12,18,24].map(x=>vb('pocet',x,x+' kôl')).join('')}</div><span>Otázky</span><div>${vb('ob',1,'Od 8 rokov')}${vb('ob',0,'Rodinný mix')}${vb('ob',2,'Ťažšie')}${vb('ob',3,'Pre rodičov')}</div><span>Limit</span><div>${[15,20,30].map(x=>vb('cas',x,x+' s')).join('')}</div></div>
 <div class="dolu"><button class="hl" id="start">Začať</button>${ch?`<span class="chyba">${es(ch)}</span>`:''}</div></div></div>`;tlacidlo()}
function vyber(){const a=vSk(skup),k=kl(skup);$('vsk').innerHTML=[...SKUP.map(s=>s[0]),'Minihry'].map((n,i)=>`<button data-s="${i}" aria-pressed="${i===skup}">${n}<span>${vSk(i).filter(x=>N[kl(i)].includes(x)).length}</span></button>`).join('');
 $('vtem').innerHTML=a.map(x=>`<button class="tema" data-t="${es(x)}" aria-pressed="${N[k].includes(x)}" style="--o:${ODT[x]}"><b>${es(k==='kat'?x:HRY[x].nazov)}</b><span>${k==='kat'?POCTY[x]+' otázok':es(HRY[x].popis)}</span></button>`).join('')}
async function spojenie(){const cas=t=>new Date(t).toLocaleTimeString('sk',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
 $('spt').innerHTML=(zoznam().map(h=>`<li>${mono(h)}<b>${es(h.meno)}</b><span>${!h.on?'nepripojený':h.ms===undefined?'pripojený':`${h.ms<150?'dobrý signál':h.ms<600?'slabší signál':'zlý signál'}, odozva ${h.ms} ms`}</span></li>`).join('')||'<li>Zatiaľ nikto nie je pripojený.</li>');
 $('spz').innerHTML=LS.get('zaznam',[]).slice().reverse().map(([t,x])=>`<li><span>${cas(t)}</span>${es(x)}</li>`).join('')||'<li>Zatiaľ bez výpadkov.</li>'}
function koniec(p){const z=poradie(),v=z.filter(h=>h.por===1),m=Math.max(1,z.length?z[0].body:1);
 p.innerHTML=`<div class="kon"><div><h1>${!z.length?'Koniec hry':!v[0].body?'Tentoraz bez bodov':v.length>1?'Remíza':'Víťazí '+es(v[0].meno)}</h1><button class="hl" id="dalej">Nová hra</button></div><ol>${z.map(h=>`<li class="p${h.por}" style="background:${FARBY[h.f]};width:${60+40*h.body/m}%"><span>${h.por}.</span><b>${es(h.meno)}</b><span>${h.body}</span></li>`).join('')}</ol></div>`}

document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.von)return vyhod(H.get(d.von));
 if(d.s){skup=+d.s;vyber();if(!$('vyber').open)$('vyber').showModal();else $('vsk').children[skup].focus({focusVisible:false});return}
 if(d.t||d.v2){const k=kl(skup),a=vSk(skup),s=new Set(N[k]);if(d.t)s.has(d.t)?s.delete(d.t):s.add(d.t);else a.forEach(x=>d.v2==='ano'?s.add(x):s.delete(x));N[k]=(k==='kat'?KAT:MINI).filter(x=>s.has(x));vkat=[];LS.set('nast3',N);vyber();kresli();const f=d.t&&[...$('vtem').children].find(x=>x.dataset.t===d.t);if(f)f.focus({focusVisible:false});return}
 if(d.n){N[d.n]=d.n==='rez'?d.v:+d.v;LS.set('nast3',N);kresli();const f=[...document.querySelectorAll('.vb')].find(x=>x.dataset.n===d.n&&x.dataset.v===d.v);if(f)f.focus({focusVisible:false});return}
 if(b.id==='zavri')$('vyber').close();else if(b.id==='spojb'){spojenie();$('spoj').showModal()}else if(b.id==='spz2')$('spoj').close();else if(b.id==='nova')doLobby();
 else if(b.id==='start'||b.id==='dalej')dalej();
 else if(b.id==='koniec'){if(confirm('Ukončiť hru a vrátiť sa na úvod?'))doLobby()}
 else if(b.id==='zvuk'){N.zvuk=!N.zvuk;LS.set('nast3',N);b.textContent=N.zvuk?'Zvuk zapnutý':'Zvuk vypnutý'}
 else if(b.id==='cela'){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{})}});
addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat&&!e.target.closest('button')&&!document.querySelector('dialog[open]')){e.preventDefault();dalej()}});
let mt=0;addEventListener('mousemove',()=>{document.body.classList.add('mys');clearTimeout(mt);mt=setTimeout(()=>document.body.classList.remove('mys'),2500)});
document.addEventListener('fullscreenchange',()=>$('cela').textContent=document.fullscreenElement?'Zmenšiť':'Celá obrazovka');
addEventListener('beforeunload',e=>{if(H.size&&faza!=='lobby')e.preventDefault()});
const bdi=()=>{if(navigator.wakeLock&&!document.hidden)navigator.wakeLock.request('screen').catch(()=>{})};bdi();document.addEventListener('visibilitychange',bdi);
setInterval(()=>{if($('spoj').open)spojenie()},2000);
// dve otvorené okná s hrou by sa bili o tú istú miestnosť, uloženú hru preto prevezme len prvé
const zacni=()=>{nacitaj();kresli();miestnost()};if(navigator.locks)navigator.locks.request('kviz-tv',{ifAvailable:true},z=>{if(!z){kresli();miestnost();return}zacni();return new Promise(()=>{})});else zacni()})();
