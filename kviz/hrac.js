// Mobil: len zobrazuje stav, ktorý pošle televízor, a posiela odpovede. Po výpadku sa sám pripojí späť pod tým istým hráčom.
(()=>{'use strict';
const $=id=>document.getElementById(id),es=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),P='ABCD',AV=['🦊','🐻','🐸','🐼','🦁','🐙','🦄','🐝','🐧','🦉','🐢','🐳'];
// ?hrac=2 umožní dvoch hráčov v jednom prehliadači
const pr='kviz-h'+(new URLSearchParams(location.search).get('hrac')||''),LS={get:k=>{try{return localStorage.getItem(pr+k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(pr+k,v)}catch{}}};
let id=LS.get('id');if(!id){id=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('');LS.set('id',id)}
let meno=LS.get('meno')||'',av=LS.get('av')||AV[Math.floor(Math.random()*AV.length)],kod=cistyKod(location.hash.slice(1));
let peer=null,conn=null,hra=false,S=null,vid=0,pokus=0,opak=0,koniecO=0,posl='',zacal=0;
function cistyKod(k){return k.toUpperCase().replace(/[^A-Z2]/g,'').slice(0,5)}

function siet(t){$('siet').hidden=!t;$('siet').textContent=t||''}
function formular(ch){hra=false;S=null;zatvor();document.body.className='';$('hl').hidden=true;siet('');
 $('p').innerHTML=`<form class="str" id="f"><h1>Gaučový kvíz</h1>${ch?`<p role="alert" style="color:var(--B)">${es(ch)}</p>`:''}${kod.length===5&&!ch?'':`<label>Kód z televízora<input id="kod" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${kod}" required></label>`}<label>Meno<input id="meno" maxlength="14" autocomplete="given-name" value="${es(meno)}" required></label><div class="avy" role="group" aria-label="Obrázok hráča">${AV.map(a=>`<button type="button" data-av="${a}" aria-pressed="${a===av}">${a}</button>`).join('')}</div><button class="hl">Hrať</button></form>`}
function cakanie(t){$('p').innerHTML=`<div class="str"><h1>${es(t)}</h1><p>Mobil aj notebook potrebujú internet. Najlepšie je, keď sú na rovnakej Wi-Fi.</p><button class="ti" data-a="spat">Zmeniť kód alebo meno</button></div>`}

// ---------- spojenie
function zatvor(){clearTimeout(opak);pokus++;const c=peer;peer=null;conn=null;if(c)c.destroy()}
function spoj(){if(!hra)return;zatvor();if(typeof Peer==='undefined'){cakanie('Chýba internet');siet('Skontroluj pripojenie a obnov stránku.');return}
 const c=pokus,znova=ms=>{if(c!==pokus||!hra)return;clearTimeout(opak);opak=setTimeout(()=>{if(c===pokus)spoj()},ms)};peer=new Peer();
 znova(12000);// keby sa spojenie zaseklo bez chyby
 peer.on('open',()=>{if(c!==pokus)return;const k=conn=peer.connect('gaucovy-kviz-'+kod,{reliable:true});
  k.on('open',()=>{if(c!==pokus)return;clearTimeout(opak);vid=Date.now();k.send({t:'ahoj',id,meno,av})});
  k.on('data',d=>{if(c!==pokus||!d)return;vid=Date.now();if(d.t==='p')k.send({t:'p'});else if(d.t==='stav'){siet('');S=d;koniecO=performance.now()+(d.zost||0);kresli()}else if(d.t==='plno')formular('Hra je plná, zmestí sa 8 hráčov.');else if(d.t==='von')formular('Hra ťa odpojila. Môžeš sa pripojiť znova.')});
  k.on('close',()=>{if(c===pokus){siet('Spojenie vypadlo, pripájam znova...');znova(1200)}})});
 peer.on('error',e=>{if(c!==pokus)return;if(e.type==='peer-unavailable'){if(!S&&Date.now()-zacal>9000){formular('Hru s týmto kódom sa nepodarilo nájsť. Skontroluj kód na televízore.');return}}siet(S?'Spojenie vypadlo, pripájam znova...':'Hľadám hru...');znova(2500)})}
setInterval(()=>{if(hra&&conn&&conn.open&&Date.now()-vid>7000){siet('Spojenie vypadlo, pripájam znova...');spoj()}},1500);
const bdi=()=>{if(navigator.wakeLock&&!document.hidden)navigator.wakeLock.request('screen').catch(()=>{})};
document.addEventListener('visibilitychange',()=>{if(document.hidden||!hra)return;bdi();if(!conn||!conn.open||Date.now()-vid>4000)spoj()});
const posli=o=>{if(conn&&conn.open)conn.send(o)};

// ---------- kreslenie
function kresli(){const s=S,b=document.body,v=s.faza==='vysledok',spr=v&&s.odp===s.spr;b.className=v?(spr?'dobre':'zle'):'';$('hl').hidden=false;$('hav').textContent=s.av;$('hme').textContent=s.meno;$('hbo').textContent=s.faza==='lobby'?'':`${s.body} b.`;
 const dal=t=>s.ved?`<button class="hl" data-a="dalej">${t}</button>`:'';let h='';
 if(s.faza==='lobby')h=`<div class="str"><div class="velke">${es(s.av)}</div><h1>Si v hre</h1><p>${s.ved?'Keď budú všetci na televízore, spusti hru.':'Čaká sa na začiatok hry. Sleduj televízor.'}</p>${dal('Začať hru')}<button class="ti" data-a="spat">Zmeniť meno</button></div>`;
 else if(s.faza==='citaj')h=`<div class="str"><h1>Otázka ${s.qi+1} z ${s.n}</h1><p>Prečítaj si ju na televízore.</p></div>`;
 else if(s.faza==='odpoved')h=`<div class="cas"><b id="cb"></b></div><div class="mo">${s.m.map((m,i)=>`<button class="m${s.odp===i?' moja':''}" style="--k:var(--${P[i]})" data-i="${i}" ${s.odp!==null?'disabled':''}><b>${P[i]}</b><span>${es(m)}</span></button>`).join('')}</div><div class="pod">${s.odp!==null?'Odpoveď odoslaná':'Ťukni na odpoveď'}</div>`;
 else if(v)h=`<div class="str"><h1>${spr?'Správne':s.odp===null?'Čas vypršal':'Nesprávne'}</h1>${spr?`<div class="velke" style="font-weight:800">+${s.zisk}</div>`:`<p>Správna odpoveď je ${P[s.spr]}: ${es(s.m[s.spr])}</p>`}<p>${s.por}. miesto z ${s.z}</p>${dal(s.posl?'Výsledky':'Ďalšia otázka')}</div>`;
 else h=`<div class="str"><div class="velke">${es(s.av)}</div><h1>${s.por===1&&s.body?'Víťazstvo!':s.por+'. miesto'}</h1><p>${s.body} bodov</p>${dal('Nová hra')}</div>`;
 // rovnaký obsah sa neprekresľuje, aby sa nestratil ťuk
 if(h!==posl||!$('p').firstChild||$('f')){posl=h;$('p').innerHTML=h;const kl=s.faza+s.qi;if(kl!==kresli.kl){kresli.kl=kl;if(s.faza==='odpoved'&&navigator.vibrate)try{navigator.vibrate(60)}catch{}}}}
setInterval(()=>{const c=$('cb');if(c&&S)c.style.transform=`scaleX(${Math.max(0,Math.min(1,(koniecO-performance.now())/S.trv))})`},100);

document.addEventListener('submit',e=>{e.preventDefault();const k=$('kod');if(k)kod=cistyKod(k.value);meno=$('meno').value.trim();if(kod.length!==5){formular('Kód má 5 znakov.');return}if(!meno){$('meno').focus();return}
 LS.set('meno',meno);LS.set('av',av);history.replaceState(null,'','#'+kod);hra=true;zacal=Date.now();posl='';bdi();cakanie('Pripájam sa...');spoj()});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.av){av=d.av;document.querySelectorAll('[data-av]').forEach(x=>x.setAttribute('aria-pressed',x===b));return}
 if(d.a==='spat'){posli({t:'odchod'});setTimeout(()=>{const k=kod;kod='';formular();kod=k;const i=document.getElementById('kod');if(i)i.value=k},150);return}
 if(!S)return;
 if(d.a==='dalej')posli({t:'dalej',faza:S.faza,q:S.qi});
 // odpoveď je potvrdená až vtedy, keď ju televízor vráti v stave
 else if(d.i&&conn&&conn.open)posli({t:'odp',q:S.qi,i:+d.i})});
addEventListener('hashchange',()=>{const k=cistyKod(location.hash.slice(1));if(k&&k!==kod){kod=k;formular()}});
formular()})();
