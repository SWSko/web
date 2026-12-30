// Úvodná obrazovka: výber zmeny a toho, čo sa v nej má diať.
(function(){'use strict';
const UI=window.UI,{es,ik,A,LS}=UI,M=MAPA,{SM,RO,RO3,RZ,DNI,OB,PO}=UI.KON,V=UI.volba(),$=id=>document.getElementById(id);
M.IK.telefon='M-4 -6.5h2.6l1.3 3.4-1.8 1.4a8.5 8.5 0 0 0 3.6 3.6l1.4-1.8 3.4 1.3V4a2 2 0 0 1-2 2A11 11 0 0 1-6-4.500a2 2 0 0 1 2-2z';
let zal=0,dalN=false;
const HRA={ud:1,ho:1,sp:1,dh:1,vo:1,pe:'pev'};V.hra={...HRA,...(V.hra||{})};
const CAST=[['ud','porucha','Udalosti','poruchy, nehody, výluky, podujatia'],['ho','telefon','Telefonáty','vodiči, polícia, vedenie, novinári'],['sp','ludia','Správy cestujúcich','otázky, sťažnosti, pochvaly'],['dh','graf','Dohry rozhodnutí','čo spravíš teraz, vráti sa neskôr'],['vo','vodici','Vodiči a batérie','prestávky, únava, nabíjanie elektrobusov'],['pom','hotovo','Pomocník','odporučí riešenie pri udalosti']];
const PRED=[['vse','Všetko',{ud:1,ho:1,sp:1,dh:1,vo:1,pe:'pev'}],['uda','Len udalosti',{ud:1,ho:0,sp:0,dh:0,vo:0,pe:'bez'}],['bpe','Bez peňazí',{ud:1,ho:1,sp:1,dh:1,vo:1,pe:'bez'}],['jaz','Pokojná jazda',{ud:0,ho:0,sp:0,dh:0,vo:0,pe:'bez'}]];
const PE=[['bez','Bez peňazí','nič nestojí nič'],['mak','Voľný rozpočet','prekročenie uberie body'],['pev','Pevný rozpočet','keď sa minie, platené zásahy sa zamknú']];
const pom=()=>LS.get('pom',null)??+V.obt<2,zap=k=>k==='pom'?pom():!!V.hra[k],sedi=h=>Object.keys(h).every(k=>V.hra[k]===h[k]);
const plna=()=>['ud','ho','sp','dh','vo'].every(k=>V.hra[k])&&V.hra.pe!=='bez';
const vyb=(id,o,v,c)=>`<div class="seg ${c||''}">${o.map(([k,a,b])=>`<button data-a="volba" data-k="${id}" data-v="${k}" aria-pressed="${String(v)===String(k)}"><b>${a}</b>${b?`<small>${b}</small>`:''}</button>`).join('')}</div>`;
const sel=(k,n,o,dis)=>`<label class="pol">${n}<select id="${k}" data-k="${k}" ${dis?'disabled':''}>${o.map(([v,t])=>`<option value="${v}" ${v===V[k]?'selected':''}>${t}</option>`).join('')}</select></label>`;
const blok=(n,h,x)=>`<section><h2>${n}${x||''}</h2>${h}</section>`;
const cas=()=>SM[V.smena][1],siet=()=>V.smena==='noc'?'Nočná sieť':(RO3.find(r=>r[0]==V.rozsah)||RZ(V.rozsah))[1];
const volna=()=>{const up=EDITOR.uprav(),uz=up.vlastne.length+up.zrusene.length+up.vyluky.length,rz=RZ(V.rozsah),noc=V.smena==='noc',vyp=CAST.filter(c=>!zap(c[0])).length;
 return blok('Kedy',vyb('smena',Object.entries(SM).map(([k,v])=>[k,v[1].replace(' – ','–'),v[0]]),V.smena,'cas'))
 +blok('Čo riadiš',noc?'<p class="mal">Dobiehajú denné električky a z Hlavnej stanice vyrážajú nočné linky. Stráž prípoje.</p>':vyb('rozsah',RO3.concat(RO3.some(r=>r[0]==V.rozsah)?[]:[RZ(V.rozsah)]),V.rozsah))
 +blok('Náročnosť',vyb('obt',OB.map((o,i)=>[i,o,['menej udalostí, viac zálohy','ako v bežný deň','veľa naraz, málo zálohy'][i]]),V.obt))
 +blok('Vzhľad mapy',UI.kVzh())
 +blok('Čo bude v hre',`<div class="pred">${PRED.map(([k,n,h])=>`<button data-a="pred" data-v="${k}" aria-pressed="${sedi(h)}">${n}</button>`).join('')}</div>
 <div class="cast">${CAST.map(([k,i,n,p])=>`<button role="switch" data-a="cast" data-v="${k}" aria-checked="${zap(k)}">${ik(i,'n')}<span><b>${n}</b><small>${p}</small></span><i></i></button>`).join('')}</div>
 <h3>Peniaze</h3>${vyb('pe',PE,V.hra.pe)}${plna()?'':'<p class="mal">Do rekordov a odznakov sa ráta len hra so všetkými časťami a s rozpočtom.</p>'}`)
 +`<section><button class="dal" data-a="uv-dal" aria-expanded="${dalN}">Deň, počasie a ďalšie<small>${DNI[V.dni]}, ${PO[V.poc].toLowerCase()}, ${V.vyl==='ano'?'s výlukou':'bez výluky'}, ${V.siet==='vlastna'?'moja sieť':'skutočné linky'}</small></button>${dalN?`<div class="rad sel">${sel('dni','Deň',Object.entries(DNI))}${sel('poc','Počasie',Object.entries(PO))}${sel('vyl','Výluka',[['nie','Žiadna'],['ano','Oprava koľajníc']],rz[4]&&!noc)}${sel('siet','Linky',[['real','Skutočné'],['vlastna','Moja sieť'+(uz?' ('+uz+' zmien)':'')]])}</div>${noc?'':'<h3>Iný rozsah siete</h3>'+vyb('rozsah',RO.filter(r=>!RO3.some(x=>x[0]==r[0])),V.rozsah)}`:''}</section>`};
UI.kVzh=()=>`<div class="vzh" role="group" aria-label="Vzhľad mapy">${M.VZH.map(([k,n,p])=>`<button data-a="vzh" data-v="${k}" aria-pressed="${M.vzh===k}"><img src="vzhlad-${k}.jpg" alt="" width="320" height="180"><span>${n}<small>${p}</small></span></button>`).join('')}</div>`;
A.vzh=b=>{M.nastavVzh(b.dataset.v);LS.set('vzh',M.vzh);if(UI.s)UI.kresli();else UI.kUvod()};
UI.kUvod=()=>{const e=$('start'),t0=e.querySelector('.uvt'),y=t0&&t0.dataset.z==zal?t0.scrollTop:0,f=e.contains(document.activeElement)?document.activeElement.dataset:null,po=$('pokr')?.innerHTML||'',rk=LS.get('rekord',{})[V.smena];
 e.innerHTML=`<div class="uv"><header><h1>Dispečer bratislavskej MHD</h1><nav><button data-a="navod">Návod${LS.get('navod',0)?'':'<em>začni tu</em>'}</button><button data-a="editor">Prerobiť linky</button><button data-a="zdroje">O hre</button></nav></header>
 <div class="tabs" role="tablist">${['Voľná hra','Scenáre','Kariéra','Týždeň','Odznaky'].map((n,i)=>`<button role="tab" data-a="zal" data-v="${i}" aria-selected="${i===zal}">${n}</button>`).join('')}</div>
 <div class="uvt" data-z="${zal}"><div id="pokr">${po}</div>${zal===1?UI.scenare():zal===2?UI.kariera():zal===3?UI.kTyzden():zal===4?UI.kOdznaky():volna()}</div>
 ${zal?'':`<footer><div class="tab"><b>${cas()}</b><span>${es(siet())}</span><small>${OB[V.obt]} zmena${rk?', rekord '+rk+' b.':''}</small></div><button class="hl velke" data-a="start">Začať zmenu</button></footer>`}</div>`;
 e.querySelector('.uvt').scrollTop=y;if(f&&f.a)try{e.querySelector(`[data-a="${f.a}"]${f.k?`[data-k="${f.k}"]`:''}${f.v!==undefined?`[data-v="${f.v}"]`:''}`)?.focus({preventScroll:true})}catch{}UI.pokracovanie()};
const v0=A.volba;Object.assign(A,{zal(b){zal=+b.dataset.v;UI.kUvod()},'uv-dal'(){dalN=!dalN;UI.kUvod()},volba(b){const{k,v}=b.dataset;if(k==='pe'){V.hra.pe=v;uloz();UI.kUvod()}else if(k==='obt'){V.obt=v;uloz();UI.kUvod()}else{v0(b);uloz()}},
 pred(b){V.hra={...PRED.find(p=>p[0]===b.dataset.v)[2]};uloz();UI.kUvod()},cast(b){const k=b.dataset.v;if(k==='pom')LS.set('pom',!pom());else V.hra[k]=V.hra[k]?0:1;uloz();UI.kUvod()}});
const uloz=()=>LS.set('volba',{...V,seed:undefined});
if(!UI.s&&$('start').innerHTML==='')UI.uvod();
})();
