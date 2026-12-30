// Jednotlivé typy kôl na televízore. Každý typ: priprav (zadanie), mobil (čo dostane telefón), sprava (čo telefón poslal), tv/vysl (kreslenie), vyhodnot (body).
window.TVHRY=T=>{'use strict';
const{es,FARBY,mono,DX,DY,bludSvg}=SP,{obr,vlajka,graf,cis,nacitaj}=OBR,{mies,vez,hraci,hotovo,N}=T,$=id=>document.getElementById(id),R=n=>Math.floor(Math.random()*n);
const BODY=[1000,850,700,600,500,400,300,200],sek=ms=>(ms/1000).toFixed(1).replace('.',',')+' s';
// body podľa poradia, rovnaký výsledok = rovnaké body
const podla=(z,kluc)=>{const s=z.map(h=>[h,kluc(h)]).sort((a,b)=>a[1]-b[1]);s.forEach(([h,k])=>{h.zisk=BODY[s.findIndex(x=>x[1]===k)]})};
const zoradeni=()=>hraci().sort((a,b)=>b.zisk-a.zisk);
const tabulka=(txt)=>`<ol class="tab">${zoradeni().map(h=>`<li>${mono(h)}<b>${es(h.meno)}</b><span>${es(txt(h))}</span><em>${h.zisk?'+'+h.zisk:'0'}</em></li>`).join('')}</ol>`;
const uvodHry=(n,p)=>`<div class="uv"><h1>${es(n)}</h1><p>${es(p)}</p></div>`;
// preteky: kto dokončí, dostane body podľa poradia, ostatní podľa toho, kam sa dostali
const preteky=postup=>{podla(hraci().filter(h=>h.k.ciel),h=>h.k.ciel);for(const h of hraci())if(!h.k.ciel)h.zisk=Math.round(postup(h)*20)*10};
const moznosti=(m,spr,kto)=>`<div class="mo${m.some(x=>x.length>20)?' dl':''}">${m.map((x,i)=>`<div class="${spr===undefined?'':i===spr?'dobra':'zla'}"><b>${'ABCDEF'[i]}</b><span>${es(x)}</span>${kto?`<i>${kto(i).map(h=>mono(h)).join('')}</i>`:''}</div>`).join('')}</div>`;

const kviz={cas:()=>N.cas,otazka:true,
 priprav(){const v=T.otazka();const K={tema:v.k,t:v.t,o:v.o,vl:v.vl,vys:v.vys,m:mies(v.m)};K.spr=K.m.indexOf(v.m[0]);nacitaj(K.o);return K},
 citanie:K=>2200+K.t.length*45,
 tv:(K,cita)=>`<div class="ot${K.t.length>70?' dl':''}">${K.vl?vlajka(K.vl):''}<h1>${es(K.t)}</h1></div><div class="${cita?'skry':''}">${moznosti(K.m)}</div>`,
 mobil:(K,h)=>({m:K.m,moj:h.k.i??null}),
 sprava(K,h,d,zost){if(Number.isInteger(d.i)&&d.i>=0&&d.i<4){h.k.i=d.i;h.k.zost=zost;hotovo(h)}},
 // dieťaťu ubúda bonus za rýchlosť o polovicu pomalšie
 vyhodnot(K){for(const h of hraci())h.zisk=h.k.i===K.spr?500+Math.round((h.dieta?1-(1-h.k.zost)/2:h.k.zost)*50)*10:0},
 vysl(K){const o=K.vl?vlajka(K.vl):obr(K.o);return`<div class="vy${o?'':' bez'}"><div><p class="mt">${es(K.t)}</p><h1>${es(K.m[K.spr])}</h1><p class="vs">${es(K.vys)}</p></div>${o}</div>${moznosti(K.m,K.spr,i=>hraci().filter(h=>h.k.i===i))}`},
 moje:(K,h)=>h.k.i===K.spr?['Správne','']:[h.k.i===undefined?'Čas vypršal':'Nesprávne','Správna odpoveď: '+K.m[K.spr]]};

const odhad={nazov:'Odhad',popis:'Napíš číslo. Vyhráva ten, kto je najbližšie.',cas:()=>40,otazka:true,
 priprav(){const o=vez('odhad',ODHADY,o=>o[0]);return{t:o[0],j:o[1],s:o[2],vys:o[3]}},citanie:K=>2200+K.t.length*45,
 tv:K=>`<div class="ot"><h1>${es(K.t)}</h1></div><p class="mt">${K.j?'Odpoveď v jednotkách: '+es(K.j):'Napíš rok'}</p>`,
 mobil:(K,h)=>({j:K.j,moj:h.k.v??null}),
 sprava(K,h,d){if(Number.isSafeInteger(d.v)&&d.v>=0&&d.v<1e9){h.k.v=d.v;hotovo(h)}},
 vyhodnot(K){podla(hraci().filter(h=>h.k.v!==undefined),h=>Math.abs(h.k.v-K.s))},
 vysl(K){const c=v=>K.j?cis(v):v;return`<div class="vy"><div><p class="mt">${es(K.t)}</p><h1>${c(K.s)} ${es(K.j)}</h1><p class="vs">${es(K.vys)}</p></div>${tabulka(h=>h.k.v===undefined?'bez tipu':h.k.v===K.s?c(h.k.v)+' presne':`${c(h.k.v)} (${h.k.v>K.s?'+':'−'}${cis(Math.abs(h.k.v-K.s))})`)}</div>`},
 moje:(K,h)=>[h.k.v===undefined?'Bez tipu':h.k.v===K.s?'Presne!':`Tvoj tip: ${K.j?cis(h.k.v):h.k.v}`,`Správne: ${K.j?cis(K.s):K.s} ${K.j}`]};

const zorad={nazov:'Zoraď',popis:'Ťukaj na štyri položky v správnom poradí.',cas:()=>40,otazka:true,
 priprav(){const o=vez('zorad',PORADIA,o=>o[0]+o[2][0][0]);let m;do m=mies([0,1,2,3]);while(m.every((x,i)=>x===i));return{t:o[0],j:o[1],p:o[2],vys:o[3],m}},citanie:K=>2500+K.t.length*45,
 tv:(K,c)=>`<div class="ot"><h1>${es(K.t)}</h1></div><div class="${c?'skry':''}">${moznosti(K.m.map(i=>K.p[i][0]))}</div>`,
 mobil:(K,h)=>({t:K.t,m:K.m.map(i=>K.p[i][0]),moj:h.k.p||null}),
 sprava(K,h,d,zost){if(Array.isArray(d.p)&&d.p.length===4&&new Set(d.p).size===4&&d.p.every(i=>i>=0&&i<4)){h.k.p=d.p;h.k.d=d.p.filter((x,i)=>K.m[x]===i).length;h.k.zost=zost;hotovo(h)}},
 vyhodnot(){for(const h of hraci())h.zisk=h.k.d===4?600+Math.round((h.dieta?1-(1-h.k.zost)/2:h.k.zost)*40)*10:(h.k.d||0)*150},
 vysl:K=>`<div class="vy"><div><p class="mt">${es(K.t)}</p>${graf(K.j,K.p.map(([n,v])=>({n,v,z:1}))).replace('class="graf"',`class="graf${K.j==='rok'?' roky':''}"`)}<p class="vs">${es(K.vys)}</p></div>${tabulka(h=>h.k.p?`${h.k.d} zo 4 na mieste`:'bez odpovede')}</div>`,
 moje:(K,h)=>[h.k.d===4?'Všetko správne':h.k.p?`${h.k.d} zo 4 na mieste`:'Čas vypršal','']};

const cesta=(b,n)=>{const d=Array(n*n).fill(-1),q=[0];d[0]=0;for(const i of q)for(let s=0;s<4;s++)if(b[i]&1<<s){const j=i+DX[s]+DY[s]*n;if(d[j]<0){d[j]=d[i]+1;q.push(j)}}return d[n*n-1]};
const bludisko={nazov:'Bludisko',popis:'Potiahni prstom smerom, kam chceš ísť. Kto prvý príde do cieľa?',cas:()=>90,n:12,
 priprav(){const n=this.n;let b,D;do{b=Array(n*n).fill(0);const vid=new Set([0]),st=[0];while(st.length){const i=st[st.length-1],x=i%n,y=i/n|0,m=[0,1,2,3].filter(s=>{const X=x+DX[s],Y=y+DY[s];return X>=0&&Y>=0&&X<n&&Y<n&&!vid.has(Y*n+X)});if(!m.length){st.pop();continue}const s=m[R(m.length)],j=i+DX[s]+DY[s]*n;b[i]|=1<<s;b[j]|=1<<(s+2)%4;vid.add(j);st.push(j)}
   // pár stien navyše preč, aby existovalo viac ciest
   for(let k=0;k<8;k++){const x=R(n-1),y=R(n-1),s=1+R(2),i=y*n+x,j=i+DX[s]+DY[s]*n;b[i]|=1<<s;b[j]|=1<<(s+2)%4}D=cesta(b,n)}while(D<30||D>56);return{b,n}},
 tv:K=>`<div class="hra">${bludSvg(K.b,K.n,hraci().map((h,i)=>`<circle id="bb${es(h.id)}" r=".3" fill="${FARBY[h.f]}" stroke="#17131f" stroke-width=".06" style="transform:${K.H.poz(K,h,i)}"/>`).join(''))}<div><h1>Bludisko</h1><p>Zľava hore do bieleho cieľa vpravo dole.</p><ol class="ciel" id="ciel"></ol></div></div>`,
 poz(K,h,i){const p=h.k.p||0,o=(i%3-1)*.12,u=((i/3|0)-1)*.12;return`translate(${p%K.n+.5+o}px,${(p/K.n|0)+.5+u}px)`},
 obnov(K){hraci().forEach((h,i)=>{const e=$('bb'+h.id);if(e)e.style.transform=this.poz(K,h,i)});ciele()},
 mobil:(K,h)=>({b:K.b,n:K.n,moj:h.k.p||0,ciel:h.k.ciel||0}),
 sprava(K,h,d,z,t){if(Number.isInteger(d.p)&&d.p>=0&&d.p<K.n*K.n){h.k.p=d.p;if(d.p===K.n*K.n-1){h.k.ciel=t;hotovo(h)}else this.obnov(K)}},
 vyhodnot(K){preteky(h=>{const p=h.k.p||0;return(p%K.n+(p/K.n|0))/(2*K.n-2)})},
 vysl:K=>`<div class="hra">${bludSvg(K.b,K.n)}<div><h1>${kto()}</h1>${tabulka(h=>h.k.ciel?sek(h.k.ciel):'nedošlo do cieľa')}</div></div>`,
 moje:(K,h)=>[h.k.ciel?'V cieli za '+sek(h.k.ciel):'Tentoraz bez cieľa','']};
const kto=()=>{const z=zoradeni().filter(h=>h.k.ciel);return z.length?'Najrýchlejší čas: '+es(z[0].meno):'Do cieľa nikto'};
const ciele=()=>{const e=$('ciel');if(e)e.innerHTML=hraci().filter(h=>h.k.ciel).sort((a,b)=>a.k.ciel-b.k.ciel).map(h=>`<li>${mono(h)}<b>${es(h.meno)}</b><span>${sek(h.k.ciel)}</span></li>`).join('')};

const SYM=['🚲','⚽','🎸','🚀','🍕','🎧','⛺','🌵','📷','🎲','🧭','⏰','🛹','🥝','🪁','🔑'];
const pexeso={nazov:'Pexeso',popis:'Každý hľadá dvojice na svojom mobile. Všetci majú rovnaké karty.',cas:()=>100,
 priprav(){const s=mies(SYM).slice(0,8);return{k:mies([...s,...s])}},
 tv:K=>`<div class="hra st"><div><h1>Pexeso</h1><p>Osem dvojíc. Kto ich nájde prvý?</p></div><div class="doky" id="doky">${K.H.dosky(K)}</div></div>`,
 dosky:K=>hraci().map(h=>`<div class="dok"><div style="--f:${FARBY[h.f]}">${K.k.map((s,i)=>`<i class="${(h.k.m||[]).includes(i)?'n':''}">${(h.k.m||[]).includes(i)?s:''}</i>`).join('')}</div><b>${es(h.meno)}</b><span>${h.k.ciel?sek(h.k.ciel):(h.k.m||[]).length/2+' z 8'}</span></div>`).join(''),
 obnov(K){const e=$('doky');if(e)e.innerHTML=this.dosky(K)},
 mobil:(K,h)=>({k:K.k,moj:h.k.m||[]}),
 sprava(K,h,d,z,t){if(!Array.isArray(d.m)||d.m.length>16)return;h.k.m=[...new Set(d.m)].filter(i=>i>=0&&i<16);if(h.k.m.length===16){h.k.ciel=t;hotovo(h)}this.obnov(K)},
 vyhodnot(){preteky(h=>(h.k.m||[]).length/16)},
 vysl:K=>`<div class="hra st"><div><h1>${kto().replace('Do cieľa nikto','Všetky dvojice nenašiel nikto')}</h1></div>${tabulka(h=>h.k.ciel?sek(h.k.ciel):(h.k.m||[]).length/2+' z 8 dvojíc')}</div>`,
 moje:(K,h)=>[h.k.ciel?'Hotovo za '+sek(h.k.ciel):(h.k.m||[]).length/2+' z 8 dvojíc','']};

const postreh={nazov:'Postreh',popis:'Čakaj, kým mobil zbelie. Potom ťukni čo najrýchlejšie. Trikrát.',cas:()=>35,
 priprav:()=>({p:[0,0,0].map(()=>1500+R(3000))}),
 tv:K=>`<div class="hra st"><div><h1>Postreh</h1><p>Predčasný ťuk stojí celú sekundu.</p></div><div id="post">${K.H.riadky()}</div></div>`,
 riadky:()=>`<ol class="tab">${hraci().map(h=>`<li>${mono(h)}<b>${es(h.meno)}</b>${[0,1,2].map(i=>`<span class="ms">${(h.k.c||[])[i]===undefined?'·':h.k.c[i]+' ms'}</span>`).join('')}</li>`).join('')}</ol>`,
 mobil:(K,h)=>({p:K.p,moj:h.k.c||[]}),
 sprava(K,h,d){if(!Array.isArray(d.c)||d.c.length>3)return;h.k.c=d.c.map(x=>Math.max(80,Math.min(3000,x|0)));if($('post'))$('post').innerHTML=this.riadky();if(h.k.c.length===3){h.k.s=Math.round((h.k.c[0]+h.k.c[1]+h.k.c[2])/3);hotovo(h)}},
 vyhodnot(){podla(hraci().filter(h=>h.k.s),h=>h.k.s)},
 vysl:()=>`<div class="hra st"><div><h1>${zoradeni()[0]&&zoradeni()[0].k.s?'Najlepší postreh: '+es(zoradeni()[0].meno):'Nikto nedokončil'}</h1><p>Bežný človek zareaguje na svetlo asi za 250 tisícin sekundy.</p></div>${tabulka(h=>h.k.s?`priemer ${h.k.s} ms`:'nedokončené')}</div>`,
 moje:(K,h)=>[h.k.s?`Priemer ${h.k.s} ms`:'Nedokončené','']};

const pocitanie={nazov:'Počítanie',popis:'Čo najviac príkladov za 40 sekúnd. Deti majú ľahšie.',cas:()=>40,
 priprav:()=>({}),
 tv:K=>`<div class="hra st"><div><h1>Počítanie</h1><p>Každý správny príklad posunie čiaru ďalej.</p></div><div id="poc">${K.H.ciary()}</div></div>`,
 ciary:()=>{const m=Math.max(10,...hraci().map(h=>h.k.n||0));return`<ol class="tab ci">${hraci().map(h=>`<li>${mono(h)}<b>${es(h.meno)}</b><u><i style="width:${(h.k.n||0)/m*100}%;background:${FARBY[h.f]}"></i></u><span>${h.k.n||0}</span></li>`).join('')}</ol>`},
 mobil:(K,h)=>({dieta:h.dieta,moj:h.k.n||0}),
 sprava(K,h,d){if(Number.isInteger(d.n)&&d.n>(h.k.n||0)&&d.n<=80){h.k.n=d.n;if($('poc'))$('poc').innerHTML=this.ciary()}},
 vyhodnot(){podla(hraci().filter(h=>h.k.n),h=>-h.k.n)},
 vysl:()=>`<div class="hra st"><div><h1>${zoradeni()[0]&&zoradeni()[0].k.n?'Najviac príkladov: '+es(zoradeni()[0].meno):'Bez výsledku'}</h1></div>${tabulka(h=>(h.k.n||0)+' správne')}</div>`,
 moje:(K,h)=>[`Správne: ${h.k.n||0}`,'']};

const slovo={nazov:'Prešmyčka',popis:'Z rozhádzaných písmen zlož slovo.',cas:()=>70,
 priprav(){const s=vez('slovo',SLOVA,s=>s[0]);let p;do p=mies(s[0]);while(p.join('')===s[0]);return{s:s[0],h:s[1],p}},
 tv:K=>`<div class="hra sl"><p class="mt">Pomôcka: ${es(K.h)}</p><div class="pis">${K.p.map(x=>`<b>${es(x)}</b>`).join('')}</div><p class="mt" id="pom">&nbsp;</p><ol class="ciel ri" id="ciel"></ol></div>`,
 cas2(K,z){const e=$('pom');if(e&&z<35000)e.textContent=`Začína sa na ${K.s[0]}${z<15000?' a končí na '+K.s[K.s.length-1]:''}`},
 mobil:(K,h)=>({p:K.p,h:K.h,s:K.s,moj:h.k.ciel||0}),
 sprava(K,h,d,z,t){if(d.s===K.s){h.k.ciel=t;hotovo(h);ciele()}},
 vyhodnot(){preteky(()=>0)},
 vysl:K=>`<div class="hra st"><div><p class="mt">${es(K.h)}</p><h1 class="slo">${es(K.s)}</h1></div>${tabulka(h=>h.k.ciel?sek(h.k.ciel):'nezložené')}</div>`,
 moje:(K,h)=>[h.k.ciel?'Zložené za '+sek(h.k.ciel):'Nezložené','Slovo: '+K.s]};

const kreslenie={nazov:'Kresli a hádaj',popis:'Jeden kreslí na mobile, ostatní hádajú podľa televízora.',cas:()=>75,min:2,
 priprav(){const s=vez('kresby',KRESBY,s=>s[0]),z=hraci().filter(h=>h.on),m=Math.min(...z.map(h=>h.kr||0)),h=z.filter(h=>(h.kr||0)===m)[0];h.kr=(h.kr||0)+1;const m2=mies(s);return{m:m2,spr:R(6),kto:h.id,meno:h.meno,c:[]}},
 popisK:K=>`Kreslí ${K.meno}. Ostatní hádajú, každý má jediný pokus.`,
 tv:K=>`<div class="hra"><canvas id="pl" width="900" height="900"></canvas><div><h1>Kreslí ${es(K.meno)}</h1><p>Čo je to? Vyber na mobile. Rýchlejší dostane viac.</p>${moznosti(K.m)}</div></div>`,
 kresli(K,od){const c=$('pl');if(!c)return;const g=c.getContext('2d');g.strokeStyle='#17131f';g.lineWidth=13;g.lineCap=g.lineJoin='round';if(!od)g.clearRect(0,0,900,900);for(const s of K.c.slice(od)){g.beginPath();g.moveTo(s[0]*.9,s[1]*.9);for(let i=2;i<s.length;i+=2)g.lineTo(s[i]*.9,s[i+1]*.9);if(s.length===2)g.lineTo(s[0]*.9+.1,s[1]*.9);g.stroke()}},
 po(K){this.kresli(K,0)},
 mobil:(K,h)=>K.kto===h.id?{kresli:1,s:K.m[K.spr],c:K.c}:{m:K.m,moj:h.k.i??null,kto:K.meno},
 caka:(K,h)=>K.kto!==h.id,
 sprava(K,h,d,zost){if(h.id===K.kto){if(d.zmaz){K.c=[];this.kresli(K,0)}else if(Array.isArray(d.c)&&d.c.length>1&&d.c.length<400&&d.c.length%2===0&&K.c.length<4000){K.c.push(d.c.map(x=>Math.max(0,Math.min(1000,+x||0))));this.kresli(K,K.c.length-1)}}
  else if(Number.isInteger(d.i)&&d.i>=0&&d.i<6){h.k.i=d.i;h.k.zost=zost;hotovo(h)}},
 vyhodnot(K){const o=hraci().filter(h=>h.id!==K.kto),d=o.filter(h=>h.k.i===K.spr);for(const h of d)h.zisk=500+Math.round(h.k.zost*50)*10;const k=hraci().find(h=>h.id===K.kto);if(k&&o.length)k.zisk=Math.round(d.length/o.length*80)*10},
 vysl:K=>`<div class="hra"><canvas id="pl" width="900" height="900"></canvas><div><p class="mt">Kreslí ${es(K.meno)}</p><h1>${es(K.m[K.spr])}</h1>${tabulka(h=>h.id===K.kto?'kreslí':h.k.i===undefined?'bez tipu':K.m[h.k.i])}</div></div>`,
 moje:(K,h)=>h.id===K.kto?['Koniec kreslenia','Čím viac ľudí uhádne, tým viac bodov.']:[h.k.i===K.spr?'Uhádnuté':'Tentoraz nie','Bolo to: '+K.m[K.spr]]};

const HRY={kviz,odhad,zorad,bludisko,pexeso,postreh,pocitanie,slovo,kreslenie};HRY.uvod=uvodHry;return HRY};
