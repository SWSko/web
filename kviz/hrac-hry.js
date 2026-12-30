// Ovládanie jednotlivých kôl na mobile. Každá funkcia nakreslí hru do prvku e a vráti {stav(d, hotovo)}, ktoré sa volá pri každej správe z televízora.
window.HRAC=(()=>{'use strict';
const{es}=SP,R=n=>Math.floor(Math.random()*n),nic={stav(){}};
const vyber=(e,m,cls,d,A)=>{e.innerHTML=`<div class="mo ${cls}">${m.map((x,i)=>`<button class="m"><b>${'ABCDEF'[i]}</b><span>${es(x)}</span></button>`).join('')}</div>${d.pol===undefined?'':'<button class="pol">50 na 50</button>'}<div class="pod"></div>`;
 const P=e.querySelector('.pol');if(P)P.onclick=()=>{P.disabled=true;A.posli({pol:1})};
 const B=[...e.querySelectorAll('.m')],o={stav(d){B.forEach((b,i)=>{const x=!!d.skry&&d.skry.includes(i);b.disabled=d.moj!==null||x;b.classList.toggle('prec',x);b.classList.toggle('moja',d.moj===i)});e.querySelector('.pod').textContent=d.moj===null?'Ťukni na odpoveď':'Odpoveď odoslaná';if(P){P.hidden=!d.pol||d.moj!==null;P.disabled=false}}};
 // odpoveď je potvrdená až vtedy, keď ju televízor vráti v stave
 B.forEach((b,i)=>b.onclick=()=>A.posli({i}));o.stav(d);return o};
const klavesy=(ok)=>[1,2,3,4,5,6,7,8,9].map(x=>`<button data-k="${x}">${x}</button>`).join('')+`<button data-k="x" aria-label="Zmazať číslicu">⌫</button><button data-k="0">0</button><button data-k="ok" class="ok">${ok}</button>`;
const hotove=(e,t,p='Sleduj televízor.')=>{e.innerHTML=`<div class="str"><h1>${es(t)}</h1><p>${es(p)}</p></div>`};
const H={
kviz:(e,d,A)=>vyber(e,d.m,'',d,A),
odhad(e,d,A){let v='';const o={stav(d,hot){if(hot)hotove(e,`Tvoj tip: ${d.moj} ${d.j}`)}};if(d.moj!==null){o.stav(d,true);return o}
 e.innerHTML=`<div class="vys" id="v"></div><div class="klav">${klavesy('OK')}</div>`;const k=()=>{e.querySelector('#v').innerHTML=`${v||'0'} <small>${es(d.j)}</small>`};k();
 e.querySelector('.klav').onclick=x=>{const b=x.target.closest('button');if(!b)return;const c=b.dataset.k;if(c==='ok'){if(v)A.posli({v:+v},1);return}v=c==='x'?v.slice(0,-1):(v+c).replace(/^0+(?=\d)/,'').slice(0,7);k()};return o},
zorad(e,d,A){let p=[];const o={stav(d,hot){if(hot)hotove(e,'Poradie odoslané',d.moj.map(i=>d.m[i]).join(', '))}};if(d.moj){o.stav(d,true);return o}
 const k=()=>{e.innerHTML=`<div class="zad">${es(d.t)}</div><div class="mo">${d.m.map((x,i)=>{const n=p.indexOf(i);return`<button class="m ${n<0?'':'moja'}" data-i="${i}" ${n<0?'':'style="background:var(--ok)"'}><b>${n<0?'':n+1}</b><span>${es(x)}</span></button>`}).join('')}</div><button class="hl" style="margin-top:12px" ${p.length<4?'disabled':''}>Odoslať</button>`;
  e.querySelectorAll('.m').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,n=p.indexOf(i);if(n<0)p.push(i);else p.splice(n,1);if(p.length===3)p.push([0,1,2,3].find(x=>!p.includes(x)));k()});e.querySelector('.hl').onclick=()=>A.posli({p},1)};k();return o},
pexeso(e,d,A){const m=new Set(d.moj);let o1=-1,o2=-1,ca=0;const o={stav(d,hot){if(hot)hotove(e,'Všetky dvojice!')},koniec(){clearTimeout(ca)}};if(m.size===16){o.stav(d,true);return o}
 e.innerHTML=`<div class="pex">${d.k.map((_,i)=>`<button data-i="${i}" aria-label="Karta ${i+1}"></button>`).join('')}</div>`;const B=[...e.querySelectorAll('button')],k=()=>B.forEach((b,i)=>{const v=m.has(i)||i===o1||i===o2;b.textContent=v?d.k[i]:'';b.className=m.has(i)?'n':v?'o':''});k();
 const zavri=()=>{clearTimeout(ca);o1=o2=-1;k()};
 B.forEach((b,i)=>b.onpointerdown=()=>{if(m.has(i)||i===o1&&o2<0)return;if(o2>=0)zavri();if(o1<0){o1=i;k();return}o2=i;if(d.k[o1]===d.k[o2]){m.add(o1);m.add(o2);o1=o2=-1;k();A.posli({m:[...m]},1)}else{k();ca=setTimeout(zavri,900)}});return o},
postreh(e,d,A){const c=[...d.moj];let t0=0,ca=0,stav='';const o={stav(d,hot){if(hot&&stav!=='x'){stav='x';hotove(e,c.map(x=>x+' ms').join(' · '))}},koniec(){clearTimeout(ca)}};if(c.length===3){o.stav(d,true);return o}
 e.innerHTML='<button class="pos"></button>';const b=e.firstChild;
 const kolo=()=>{stav='c';b.className='pos';b.textContent=`Pokus ${c.length+1} z 3. Čakaj...`;ca=setTimeout(()=>{b.className='pos ide';b.textContent='Teraz!';t0=performance.now();stav='t';requestAnimationFrame(()=>{if(stav==='t')t0=performance.now()})},d.p[c.length])};
 const daj=(x,t)=>{clearTimeout(ca);c.push(x);stav='p';b.className='pos';b.textContent=t;A.posli({c:[...c]},1);if(c.length<3)ca=setTimeout(kolo,1300)};
 b.onpointerdown=()=>{if(stav==='t'){const x=Math.round(performance.now()-t0);daj(x,x+' ms')}else if(stav==='c')daj(1000,'Priskoro! +1 sekunda')};kolo();return o},
pocitanie(e,d,A){let n=d.moj,v='',P;const novy=()=>{let a,b;const t=R(3);if(d.dieta){if(t===0){a=2+R(17);b=1+R(20-a+1)||1;P=[`${a} + ${b}`,a+b]}else if(t===1){a=6+R(15);b=1+R(a-1);P=[`${a} − ${b}`,a-b]}else{a=[2,3,4,5,10][R(5)];b=2+R(8);P=[`${a} × ${b}`,a*b]}}else if(t===0){a=17+R(70);b=14+R(70);P=[`${a} + ${b}`,a+b]}else if(t===1){a=40+R(60);b=13+R(a-20);P=[`${a} − ${b}`,a-b]}else{a=3+R(7);b=6+R(13);P=[`${a} × ${b}`,a*b]}v=''};novy();
 e.innerHTML=`<div class="vys" id="v"></div><div class="klav">${klavesy('Iný')}</div><div class="pod"></div>`;const V=e.querySelector('#v'),k=()=>{V.textContent=`${P[0]} = ${v||'?'}`;e.querySelector('.pod').textContent='Správne: '+n};k();
 e.querySelector('.klav').onpointerdown=x=>{const b=x.target.closest('button');if(!b)return;const c=b.dataset.k;if(c==='ok')novy();else if(c==='x')v=v.slice(0,-1);else{v+=c;if(v.length>=String(P[1]).length){if(+v===P[1]){n++;A.posli({n},1);novy()}else{v='';V.classList.remove('zle');void V.offsetWidth;V.classList.add('zle')}}}k()};return nic},
slovo(e,d,A){let p=[];const o={stav(d,hot){if(hot)hotove(e,'Máš to!',d.s)}};if(d.moj){o.stav(d,true);return o}
 const k=()=>{e.innerHTML=`<div class="str"><p>Pomôcka: ${es(d.h)}</p><div class="sl">${d.p.map((_,i)=>`<span>${p[i]===undefined?'':es(d.p[p[i]])}</span>`).join('')}</div><div class="sl">${d.p.map((x,i)=>`<button data-i="${i}" class="${p.includes(i)?'p':''}">${es(x)}</button>`).join('')}</div><div class="dva"><button data-z="1">Späť o písmeno</button><button data-z="2">Zmazať všetko</button></div></div>`};k();
 e.onclick=x=>{const b=x.target.closest('button');if(!b||b.dataset.a)return;if(b.dataset.z){p=b.dataset.z==='1'?p.slice(0,-1):[]}else p.push(+b.dataset.i);k();if(p.length===d.p.length){const s=p.map(i=>d.p[i]).join('');if(s===d.s)A.posli({s},1);else e.querySelector('.sl').classList.add('zle')}};o.koniec=()=>{e.onclick=null};return o},
kreslenie(e,d,A){if(!d.kresli)return vyber(e,d.m,'sest',d,A);
 e.innerHTML=`<div class="zad">Nakresli: ${es(d.s)}</div><canvas id="kr" width="800" height="800"></canvas><div class="pod">Nepíš písmená ani čísla.</div><button class="ti" id="zm">Zmazať a začať znova</button>`;
 const c=e.querySelector('#kr'),g=c.getContext('2d');g.lineWidth=11;g.lineCap=g.lineJoin='round';g.strokeStyle='#17131f';let b=null,ca=0;const ciara=s=>{g.beginPath();g.moveTo(s[0]*.8,s[1]*.8);for(let i=2;i<s.length;i+=2)g.lineTo(s[i]*.8,s[i+1]*.8);if(s.length===2)g.lineTo(s[0]*.8+.1,s[1]*.8);g.stroke()};d.c.forEach(ciara);
 const bod=v=>{const r=c.getBoundingClientRect();return[Math.round((v.clientX-r.left)/r.width*1000),Math.round((v.clientY-r.top)/r.height*1000)]};
 // ťah sa posiela po kúskoch, aby ho televízor ukazoval naživo
 const von=()=>{clearTimeout(ca);ca=0;if(b){A.posli({c:b});b=b.slice(-2)}};
 c.onpointerdown=v=>{c.setPointerCapture(v.pointerId);b=bod(v);ciara(b);von()};c.onpointermove=v=>{if(!b)return;const q=bod(v),l=b.slice(-2);if(Math.hypot(q[0]-l[0],q[1]-l[1])<4)return;ciara([...l,...q]);b.push(...q);if(!ca)ca=setTimeout(von,60)};c.onpointerup=c.onpointercancel=()=>{if(b&&b.length>2)von();b=null};
 e.querySelector('#zm').onclick=()=>{g.clearRect(0,0,800,800);A.posli({zmaz:1})};return{stav(){},koniec(){clearTimeout(ca)}}}
};return H})();
