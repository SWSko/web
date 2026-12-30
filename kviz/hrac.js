// Mobil: zobrazuje stav, ktorý pošle televízor, a posiela odpovede. Po výpadku sa sám pripojí späť pod tým istým hráčom. Ovládanie hier je v hrac-hry.js.
(()=>{'use strict';
const $=id=>document.getElementById(id),{es,FARBY,ODT,mono}=SP;
// ?hrac=2 umožní dvoch hráčov v jednom prehliadači
const pr='kviz-h'+(new URLSearchParams(location.search).get('hrac')||''),LS={get:k=>{try{return localStorage.getItem(pr+k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(pr+k,v)}catch{}}};
let id=LS.get('id');if(!id){id=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('');LS.set('id',id)}
let meno=LS.get('meno')||'',dieta=LS.get('dieta')==='1',kod=cistyKod(location.hash.slice(1));
let peer=null,stary=null,conn=null,skus=null,skusO=0,pokusov=0,preco='',hra=false,S=null,vid=0,koniecO=0,zacal=0,G=null,kluc='',posledna=null;
function cistyKod(k){return k.toUpperCase().replace(/[^A-Z2]/g,'').slice(0,5)}
const odt=o=>document.documentElement.style.setProperty('--o',o);
const zrus=()=>{if(G&&G.koniec)G.koniec();G=null;kluc='';posledna=null};

function siet(t){$('siet').hidden=!t;$('siet').textContent=t||''}
function formular(ch,sKodom){hra=false;S=null;zrus();zatvor();odt(ODT.lobby);$('hl').hidden=true;siet('');
 $('p').innerHTML=`<form class="str" id="f"><h1>Gaučový kvíz</h1>${ch?`<p role="alert" style="color:#fff;font-weight:700">${es(ch)}</p>`:''}${kod.length===5&&!ch&&!sKodom?'':`<label>Kód z televízora<input id="kod" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${kod}" required></label>`}<label>Meno<input id="meno" maxlength="14" autocomplete="given-name" value="${es(meno)}" required></label><div class="dva" role="group" aria-label="Kto hrá">${[[1,'Dieťa','viac času na bonus, ľahšie príklady'],[0,'Dospelý','bez pomoci']].map(([v,t,p])=>`<button type="button" data-d="${v}" aria-pressed="${!!v===dieta}">${t}<small>${p}</small></button>`).join('')}</div><button class="hl">Hrať</button></form>`}
function cakanie(t){$('p').innerHTML=`<div class="str"><h1>${es(t)}</h1><p>Mobil aj notebook potrebujú internet. Najlepšie je, keď sú na rovnakej Wi-Fi.</p><button class="ti" data-a="spat">Zmeniť kód alebo meno</button></div>`}

// ---------- spojenie
// Staré spojenie sa nezahadzuje, kým nie je hotové nové: krátke zaseknutie Wi-Fi sa tak často vyrieši samo a mobil nie je odkázaný na párovaciu službu.
const TICHO=6000,ZNOVA=5000,VYPADOK='Slabý signál, vraciam ťa do hry...';
function zatvor(){for(const p of [stary,peer])if(p)p.destroy();stary=peer=conn=skus=null}
function novyPeer(){if(typeof Peer==='undefined'){cakanie('Chýba internet');siet('Skontroluj pripojenie a obnov stránku.');return}
 if(peer){if(conn&&conn.open&&conn.provider===peer){if(stary)stary.destroy();stary=peer}else peer.destroy()}
 skus=null;skusO=Date.now();const p=peer=new Peer({config:SP.ICE});
 p.on('open',()=>{if(p===peer)volaj()});
 p.on('disconnected',()=>{if(p===peer&&!p.destroyed)setTimeout(()=>{if(p===peer&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch{}},2000)});
 p.on('error',e=>{if(p!==peer||!hra)return;if(e.type==='peer-unavailable'&&!S&&Date.now()-zacal>12000){formular('Hru s týmto kódom sa nepodarilo nájsť. Skontroluj kód na televízore.');return}if(!conn)siet(S?VYPADOK:'Hľadám hru...')})}
function volaj(){if(!hra||!peer||!peer.open)return;if(skus)skus.close();skusO=Date.now();pokusov++;const k=skus=peer.connect('gaucovy-kviz-'+kod,{reliable:true});if(!k)return;
 k.on('open',()=>{if(k!==skus)return;const st=conn;skus=null;conn=k;vid=Date.now();pokusov=0;k.send({t:'ahoj',id,meno,dieta,preco});preco='';if(st)st.close();if(stary&&stary!==k.provider){stary.destroy();stary=null}});
 k.on('data',d=>{if(k!==conn||!d)return;vid=Date.now();
  // ozvalo sa pôvodné spojenie, nové už netreba
  if(skus){const x=skus;skus=null;x.close()}pokusov=0;siet('');
  if(d.t==='p')k.send({t:'p',x:d.x});else if(d.t==='stav'){S=d;koniecO=performance.now()+(d.zost||0);kresli()}else if(d.t==='plno')formular('Hra je plná, zmestí sa 8 hráčov.');else if(d.t==='von')formular('Hra ťa odpojila. Môžeš sa pripojiť znova.')});
 k.on('close',()=>{if(k===skus)skus=null;if(k===conn){conn=null;preco=preco||'spojenie sa zavrelo';if(S)siet(VYPADOK)}})}
function straz(){if(!hra||document.hidden)return;const t=Date.now();if(conn&&conn.open&&t-vid<TICHO)return;
 if(S){siet(VYPADOK);preco=preco||'slabá Wi-Fi'}if(t-skusO<ZNOVA)return;
 // každý štvrtý pokus začne úplne odznova, napríklad po zmene siete
 if(!peer||peer.destroyed||pokusov>=4||!peer.open){pokusov=0;novyPeer()}else volaj()}
setInterval(straz,1000);
const over=(kolko,x)=>{if(!hra)return;if(!conn||!conn.open||Date.now()-vid>kolko){preco=x;vid=0;skusO=0;straz()}};
addEventListener('online',()=>setTimeout(over,300,2500,'mobil stratil internet'));
const bdi=()=>{if(navigator.wakeLock&&!document.hidden)navigator.wakeLock.request('screen').catch(()=>{})};
document.addEventListener('visibilitychange',()=>{if(document.hidden||!hra)return;bdi();setTimeout(over,400,2500,'mobil bol zhasnutý')});
const posli=o=>{if(conn&&conn.open)conn.send(o)};
// správy s príznakom znova sa po výpadku zopakujú, aby sa nestratil výsledok
const A={posli(d,znova){const m={t:'h',q:S.qi,d};if(znova)posledna=m;posli(m)},farba:()=>FARBY[S.f]};

// ---------- kreslenie
function kresli(){const s=S;$('hl').hidden=false;$('hav').innerHTML=mono(s);$('hme').textContent=s.meno;$('hbo').textContent=s.faza==='lobby'?'':s.body;
 if(s.faza==='hra'){const k='hra'+s.qi+s.typ+!!s.d.kresli;if(k!==kluc||!G){zrus();kluc=k;odt(s.o);$('p').innerHTML='';G=HRAC[s.typ]($('p'),s.d,A);if(s.hot)G.stav(s.d,true);if(navigator.vibrate&&navigator.userActivation&&navigator.userActivation.hasBeenActive)navigator.vibrate(50)}else{G.stav(s.d,s.hot);if(!s.hot&&posledna&&posledna.q===s.qi)posli(posledna)}return}
 zrus();const dal=t=>s.ved?`<button class="hl" data-a="dalej">${t}</button>`:'',v=s.faza==='vysledok';let h='';odt(v?s.zisk?155:15:s.o);
 if(s.faza==='obnova')h=`<div class="str">${mono(s,'v')}<h1>Si späť v hre</h1><p>${s.ved?'Keď budú všetci na televízore, pokračuj.':'Hra bude o chvíľu pokračovať.'}</p>${dal('Pokračovať')}</div>`;
 else if(s.faza==='lobby')h=`<div class="str">${mono(s,'v')}<h1>Si v hre</h1><p>${s.ved?'Keď budú všetci na televízore, spusti hru.':'Čaká sa na začiatok. Sleduj televízor.'}</p>${dal('Začať')}<button class="ti" data-a="spat">Zmeniť meno</button></div>`;
 else if(s.faza==='uvod')h=s.kv?`<div class="str"><h1>${s.qi+1}. kolo</h1><p>Prečítaj si otázku na televízore.</p></div>`:`<div class="str"><h1>${es(s.nazov)}</h1><p>${es(s.popis)}</p>${dal('Začať hneď')}</div>`;
 else if(v)h=`<div class="str"><h1>${es(s.nad)}</h1>${s.zisk?`<div class="zisk">+${s.zisk}</div>`:''}${s.txt?`<p>${es(s.txt)}</p>`:''}<p>Priebežne ${s.por}. miesto z ${s.z}</p>${dal(s.posl?'Výsledky':'Ďalej')}</div>`;
 else h=`<div class="str">${mono(s,'v')}<h1>${s.por===1&&s.body?'Víťazstvo!':s.por+'. miesto'}</h1><p>Body: ${s.body}</p>${dal('Nová hra')}</div>`;
 if($('p').innerHTML!==h)$('p').innerHTML=h}
setInterval(()=>{$('cb').style.transform=`scaleX(${S&&S.faza==='hra'&&hra?Math.max(0,Math.min(1,(koniecO-performance.now())/S.trv)):0})`},100);

document.addEventListener('submit',e=>{e.preventDefault();const k=$('kod');if(k)kod=cistyKod(k.value);meno=$('meno').value.trim();if(kod.length!==5){formular('Kód má 5 znakov.');return}if(!meno){$('meno').focus();return}
 LS.set('meno',meno);LS.set('dieta',dieta?'1':'0');history.replaceState(null,'','#'+kod);hra=true;zacal=Date.now();bdi();cakanie('Pripájam sa...');pokusov=0;novyPeer()});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.d){dieta=d.d==='1';document.querySelectorAll('[data-d]').forEach(x=>x.setAttribute('aria-pressed',x===b));return}
 if(d.a==='spat'){posli({t:'odchod'});setTimeout(()=>formular('',true),150);return}
 if(d.a==='dalej'&&S)posli({t:'dalej',faza:S.faza,q:S.qi})});
addEventListener('hashchange',()=>{const k=cistyKod(location.hash.slice(1));if(k&&k!==kod){kod=k;formular()}});
formular()})();
