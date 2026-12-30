// Kresby vozidiel: pohľad z boku (SVG) a zhora (plátno). Počty článkov, dverí a náprav podľa iMHD, tvary a farby sú zjednodušené.
(function(G){'use strict';
// c dĺžky článkov v m, d dvere [článok, stred v m], n nápravy alebo podvozky [článok, m, podvozok], h čelo, s strecha, r retro náter
const T5={c:[8.4,5.6,4.5,5.6,8.4],d:[[0,3.1],[1,2.8],[2,2.25],[3,2.8],[4,5.3]],n:[[0,5.9,1],[1,5,1],[3,.6,1],[4,2.5,1]],h:'sikme',s:'tram',v:3.55};
const bus=(c,d,n,o)=>({c,d,n,h:'bus',v:3,...o});
const K={
'Škoda 29T':T5,'Škoda 30T':{...T5,obo:1},
'Tatra T6A5 (dvojica)':{c:[14.6],par:1,d:[[0,1.7],[0,7.3],[0,12.9]],n:[[0,4,1],[0,10.6,1]],h:'hranate',s:'tram',v:3.1},
'Tatra T3 (dvojica)':{c:[14],par:1,d:[[0,1.7],[0,7],[0,12.3]],n:[[0,3.8,1],[0,10.2,1]],h:'oble',s:'tram',v:3.05,r:1},
'Tatra K2':{c:[10.2,10.2],d:[[0,1.6],[0,7.9],[1,2.4],[1,8.4]],n:[[0,4.2,1],[1,.1,1],[1,5.9,1]],h:'oble',s:'tram',v:3.05,r:1},
'Škoda 31 Tr SOR':bus([10.6,7.9],[[0,1.3],[0,4.6],[0,8.3],[1,1.7],[1,5.9]],[[0,2.75],[0,9.6],[1,3.8]],{s:'trol'}),
'Škoda 27 Tr Solaris':bus([10.6,7.4],[[0,1.3],[0,5.4],[1,1.5],[1,5.5]],[[0,2.7],[0,8.6],[1,3.6]],{s:'trol',h:'kvapka'}),
'Škoda-Solaris Trollino 24':bus([10.2,6.7,7.6],[[0,1.3],[0,5.4],[1,1.5],[2,1.5],[2,5.6]],[[0,2.7],[0,8.6],[1,4.4],[2,3.8]],{s:'trol',h:'kvapka'}),
'Škoda 30 Tr SOR':bus([12.2],[[0,1.3],[0,4.6],[0,7.4],[0,10.9]],[[0,2.75],[0,8.95]],{s:'trol'}),
'SOR TNS 12':bus([12],[[0,1.3],[0,5.6],[0,10.2]],[[0,2.7],[0,8.6]],{s:'trol',h:'hranate'}),
'SOR NS 18':bus([10.6,8],[[0,1.3],[0,5.6],[1,1.6],[1,5.6]],[[0,2.7],[0,8.6],[1,4]],{h:'hranate'}),
'Otokar Kent C 18,75':bus([10.7,8.05],[[0,1.3],[0,5.6],[1,1.6],[1,5.7]],[[0,2.7],[0,8.6],[1,4]],{h:'kvapka'}),
'SOR NB 18 City':bus([10.6,7.9],[[0,1.3],[0,4.6],[0,8.3],[1,1.7],[1,5.9]],[[0,2.75],[0,9.6],[1,3.8]]),
'Mercedes-Benz CapaCity':bus([10.8,8.7],[[0,1.3],[0,5.6],[1,1.6],[1,5]],[[0,2.7],[0,8.55],[1,3.5],[1,7]],{h:'oble'}),
'SOR NS 12 Diesel':bus([12],[[0,1.3],[0,5.6],[0,10.2]],[[0,2.7],[0,8.6]],{h:'hranate'}),
'Iveco Urbanway 12M':bus([12],[[0,1.3],[0,5.8],[0,10.4]],[[0,2.7],[0,8.8]],{h:'oble'}),
'SOR NB 12 City':bus([12.2],[[0,1.3],[0,4.6],[0,7.4],[0,10.9]],[[0,2.75],[0,8.95]]),
'SOR NS 12 Electric':bus([12],[[0,1.3],[0,5.6],[0,10.2]],[[0,2.7],[0,8.6]],{h:'hranate',s:'elek'}),
'Solaris Urbino 10':bus([9.9],[[0,1.3],[0,5.2],[0,8.6]],[[0,2.7],[0,7.1]],{h:'kvapka'}),
'Solaris Urbino 8,6':bus([8.6],[[0,1.3],[0,4.9]],[[0,2.7],[0,6.4]],{h:'kvapka',cx:3.85})};
K['Škoda 30 TrDG SOR']=K['Škoda 30 Tr SOR'];
const dl=k=>k.c.reduce((a,b)=>a+b,0)+(k.c.length-1)*.35;
const es=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const CER='#c4161c',f1=x=>+x.toFixed(2);
// jeden voz od polohy X; čelo vľavo
function voz(k,X,o,druhy){const V=k.v,y0=.55,y1=V,sp=k.r?'#efe3c8':'#3a3a40';let g='',x=X;const N=k.c.length,Y=h=>f1(3.9-h);const bok=y1-.28;
 // podvozky a kolesá
 let kol='';const zac=[];let q=X;for(const c of k.c){zac.push(q);q+=c+.35}
 for(const[a,m,p]of k.n){const cx=zac[a]+m;if(p)kol+=`<rect x="${f1(cx-1.25)}" y="${Y(.62)}" width="2.5" height=".34" rx=".12" fill="#2b2a30"/>`+[-.85,.85].map(d=>`<circle cx="${f1(cx+d)}" cy="${Y(.36)}" r=".34" fill="#1d1c21"/><circle cx="${f1(cx+d)}" cy="${Y(.36)}" r=".14" fill="#8b8790"/>`).join('');
  else kol+=`<path d="M${f1(cx-.68)} ${Y(.42)}a.68 .68 0 0 1 1.36 0z" fill="#17161a"/><circle cx="${f1(cx)}" cy="${Y(.48)}" r=".48" fill="#1d1c21"/><circle cx="${f1(cx)}" cy="${Y(.48)}" r=".22" fill="#a9a5ad"/>`}
 k.c.forEach((c,i)=>{const a=zac[i],b=a+c,pr=i===0,po=i===N-1;if(i)g+=`<rect x="${f1(a-.45)}" y="${Y(y1-.12)}" width=".55" height="${f1(y1-.75)}" fill="#26252a"/><path d="M${f1(a-.3)} ${Y(y1-.2)}V${Y(.7)}M${f1(a-.12)} ${Y(y1-.2)}V${Y(.7)}" stroke="#55525b" stroke-width=".05"/>`;
  // obrys článku podľa čela
  const sk={sikme:[1.5,.35],kvapka:[.75,.5],hranate:[.32,.3],oble:[.4,.85],bus:[.22,.35]}[k.h],zv=k.obo||k.h==='sikme';const L=pr?`M${f1(a+.12)} ${Y(y0)}L${f1(a)} ${Y(1.25)}Q${f1(a+sk[0]*.35)} ${Y(y1-sk[1])} ${f1(a+sk[0])} ${Y(y1)}`:`M${f1(a)} ${Y(y0)}V${Y(y1)}`;
  const e=po?(zv?sk[0]:.18):0,P=po?`L${f1(b-e)} ${Y(y1)}Q${f1(b-e*.35)} ${Y(y1-.35)} ${f1(b)} ${Y(1.25)}L${f1(b-.08)} ${Y(y0)}Z`:`L${f1(b)} ${Y(y1)}V${Y(y0)}Z`;const id='o'+o.id+(druhy?'b':'a')+i;
  g+=`<clipPath id="${id}"><path d="${L}${P}"/></clipPath><path d="${L}${P}" fill="${CER}"/><g clip-path="url(#${id})">`;
  const ok0=k.r?1.55:1.28,ok1=y1-.42;g+=k.r?`<rect x="${f1(a)}" y="${Y(y1)}" width="${f1(c)}" height="${f1(y1-1.42)}" fill="${sp}"/>`:`<rect x="${f1(a)}" y="${Y(ok1+.1)}" width="${f1(c)}" height="${f1(ok1-ok0+.2)}" fill="#232228"/><rect x="${f1(a)}" y="${Y(.78)}" width="${f1(c)}" height=".25" fill="#8d8b90"/>`;
  // okná s cestujúcimi
  const dv=k.d.filter(d=>d[0]===i).map(d=>a+d[1]),sir=k.r||k.h==='hranate'&&k.s==='tram'?1.15:1.3,od=a+(pr?1.0:.25),dok=b-(po?(zv?1.6:.5):.25);let w=[];let r=od;const zab=dv.map(d=>[d-sir/2-.12,d+sir/2+.12]);if(pr){r=od+.1}
  for(const z of[...zab,[dok,dok]]){const l=z[0]-r;if(l>.45){const n=Math.max(1,Math.round(l/1.5)),s=l/n;for(let j=0;j<n;j++)w.push([r+j*s+.06,s-.12])}r=Math.max(r,z[1])}
  let ii=i*7+(druhy?31:0);for(const[wx,ww]of w){g+=`<rect x="${f1(wx)}" y="${Y(ok1)}" width="${f1(ww)}" height="${f1(ok1-ok0)}" rx=".1" fill="${o.noc?'#e9cf8a':'#b9d3dd'}"/>`;const m=Math.max(1,Math.floor(ww/.52));for(let j=0;j<m;j++){ii++;if(((ii*37)%100)/100<o.pl){const px=wx+(j+.5)*ww/m,h=ok0+.62+((ii*13)%5)*.05;g+=`<path d="M${f1(px-.22)} ${Y(ok0)}v-.28q.22-.3 .44 0v.28z" fill="#3d3a47"/><circle cx="${f1(px)}" cy="${Y(h)}" r=".15" fill="#3d3a47"/>`}}}
  // dvere
  for(const d of dv){g+=`<rect x="${f1(d-sir/2)}" y="${Y(y1-.38)}" width="${sir}" height="${f1(y1-.38-.6)}" rx=".08" fill="${k.r?'#b3141a':'#2f2d34'}"/>`;for(const s of[-1,1])g+=`<rect x="${f1(d+(s<0?-sir/2+.09:.05))}" y="${Y(y1-.5)}" width="${f1(sir/2-.14)}" height="${f1(y1-1.35)}" rx=".07" fill="${o.noc?'#f0dba2':'#cfe2e9'}"/>`}
  // predné sklo a svetlá
  if(pr)g+=`<path d="M${f1(a-.1)} ${Y(1.35)}L${f1(a+.78)} ${Y(1.35)}L${f1(a+.95)} ${Y(ok1)}L${f1(a+Math.min(sk[0],.9)*.55)} ${Y(ok1+.12)}Z" fill="${o.noc?'#8aa3b0':'#a8c7d3'}"/><rect x="${f1(a+.02)}" y="${Y(1.08)}" width=".34" height=".2" rx=".1" fill="#fff2b8"/>`;if(po)g+=`<rect x="${f1(b-.32)}" y="${Y(1.1)}" width=".24" height=".32" rx=".06" fill="${zv?'#ffd9a0':'#ff5a4a'}"/>`;
  if(o.por)g+=`<rect class="bli" x="${f1(a+.05)}" y="${Y(.98)}" width=".32" height=".22" fill="#ffb000"/><rect class="bli" x="${f1(b-.4)}" y="${Y(.98)}" width=".32" height=".22" fill="#ffb000"/>`;g+='</g>';
  // strecha
  if(k.s==='tram'&&!k.r&&N>1)g+=`<rect x="${f1(a+(pr?2:.4))}" y="${Y(y1+.3)}" width="${f1(c-(pr||po?2.6:.8))}" height=".32" rx=".1" fill="#77747c"/>`;else if(k.s!=='tram'&&c>5)g+=`<rect x="${f1(a+c*.4)}" y="${Y(y1+.22)}" width="${f1(c*.32)}" height=".24" rx=".08" fill="${CER}"/>`;if(k.s==='elek')g+=`<rect x="${f1(a+1.6)}" y="${Y(y1+.3)}" width="2.6" height=".32" rx=".08" fill="#77747c"/>`});
 // zberač
 if(k.s==='tram'&&!druhy){const p=N>2?zac[2]+2.2:N>1?zac[0]+7:zac[0]+7.3;g+=`<path d="M${f1(p-.7)} ${Y(y1+.12)}L${f1(p+.5)} ${Y(y1+.45)}L${f1(p-.2)} ${Y(y1+.75)}M${f1(p-.8)} ${Y(y1+.76)}h1.3" stroke="#3a3840" stroke-width=".09" fill="none"/>`}
 if(k.s==='trol'){const p=zac.at(-1)+1.2;for(const d of[0,.25])g+=`<path d="M${f1(p+d)} ${Y(y1+.12)}L${f1(p+5.6+d)} ${Y(y1+.78)}" stroke="#3a3840" stroke-width=".08"/>`}
 // evidenčné číslo a linka
 const cx=zac[0]+(k.cx||(k.n[0][2]?(k.d[0][1]+k.n[0][1])/2+.35:k.d[1][1]+1.12));g+=`<text x="${f1(cx)}" y="${Y(1)}" font-size=".55" font-weight="700" fill="#fff" text-anchor="middle" font-family="Barlow Condensed,Bahnschrift,sans-serif">${es(o.c)}</text>`;
 if(o.l&&!druhy)g+=`<rect x="${f1(X+(k.h==='sikme'?1.75:1.05))}" y="${Y(y1-.07)}" width="${f1(o.ciel?5.2:1.2)}" height=".5" rx=".06" fill="#17161a"/><text x="${f1(X+(k.h==='sikme'?1.9:1.2))}" y="${Y(y1-.46)}" font-size=".46" font-weight="700" fill="#ffb52e" font-family="Barlow Condensed,Bahnschrift,sans-serif">${es(o.l)}${o.ciel?'  '+es(o.ciel.slice(0,18)):''}</text>`;
 return g+kol}
let uid=0;
const KR=G.KRESBA={K,dl:t=>dl(K[t])};
// o: c číslo, l linka, ciel, pl obsadenosť 0–1, por porucha, noc
KR.bok=(typ,o)=>{const k=K[typ];if(!k)return'';o={pl:0,...o,id:(typ+(o.c||'')).replace(/\W/g,'')+(o.m||'')};o.pl=Math.round(Math.min(1,o.pl)*12)/12;const L=dl(k),W=k.par?L*2+.7:L,c=String(o.c||'').split('+');
 let g=voz(k,.3,{...o,c:c[0]});if(k.par)g+=`<path d="M${f1(L+.25)} 3.3h.8" stroke="#2b2a30" stroke-width=".14"/>`+voz(k,L+1,{...o,c:c[1]||''},true);
 const B=k.s==='tram'?`<path d="M0 3.9H${f1(W+.6)}" stroke="#8b8790" stroke-width=".1"/>`:`<path d="M0 3.92H${f1(W+.6)}" stroke="#8b878077" stroke-width=".08"/>`;const M=o.sir||0;
 return`<svg class="kres" viewBox="0 -.9 ${f1(Math.max(W+.6,M))} 4.95" role="img" aria-label="${es(typ+' '+(o.c||''))}">${B}${g}</svg>`};
// pohľad zhora: bod(d) vráti [x,y] na obrazovke d metrov za čelom, m = mierka px/m
KR.zhora=(c,typ,bod,m,f,sir,por)=>{const k=K[typ],vozy=k.par?[0,dl(k)+.7]:[0];const w=sir;for(const z of vozy){let q=z;k.c.forEach((d,i)=>{const a=bod(q),b=bod(q+d);const an=Math.atan2(a[1]-b[1],a[0]-b[0]),l=Math.hypot(a[0]-b[0],a[1]-b[1]);if(i){const p=bod(q-.35);c.strokeStyle='#26252a';c.lineWidth=w*.78;c.lineCap='butt';c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(a[0],a[1]);c.stroke()}
  c.save();c.translate((a[0]+b[0])/2,(a[1]+b[1])/2);c.rotate(an);const pr=i===0,po=i===k.c.length-1,r1=pr?w*.38:w*.08,r0=po?(k.obo||k.h==='sikme'?w*.38:w*.14):w*.08;c.shadowColor='#0006';c.shadowBlur=w*.35;c.fillStyle=CER;c.beginPath();c.roundRect(-l/2,-w/2,l,w,[r0,r1,r1,r0]);c.fill();c.shadowBlur=0;c.fillStyle=k.r?'#efe3c8':'#d9d6d8';c.beginPath();c.roundRect(-l/2+w*.16,-w*.33,Math.max(1,l-w*(pr?.75:.32)),w*.66,w*.1);c.fill();
  if(pr){c.fillStyle='#24303a';c.beginPath();c.roundRect(l/2-w*.42,-w*.36,w*.24,w*.72,w*.08);c.fill()}if(w>7){c.fillStyle='#8d8b90';if(l>w*2)c.fillRect(-l*.22,-w*.2,l*.3,w*.4)}if(por){c.fillStyle='#ffb000';for(const s of[-1,1])c.fillRect(pr?l/2-w*.2:-l/2,s*w*.4-w*.09,w*.18,w*.18)}c.restore();
  if(pr&&!z&&f){const p=bod(q+d*.5);c.fillStyle=f;c.beginPath();c.arc(p[0],p[1],w*.26,0,7);c.fill()}q+=d+.35})}};
// ---------- výjazdové autá: dispečerské auto, odťah, montážna plošina a čata koľají; čelo vľavo, y nadol v metroch
const kolA=(x,r)=>`<circle cx="${x}" cy="${f1(2.3-r)}" r="${r}" fill="#1b1a1e"/><circle cx="${x}" cy="${f1(2.3-r)}" r="${f1(r*.62)}" fill="#b9b6be"/><circle cx="${x}" cy="${f1(2.3-r)}" r="${f1(r*.2)}" fill="#4a4850"/>`+[0,72,144,216,288].map(u=>`<path d="M${x} ${f1(2.3-r)}l${f1(Math.cos(u/57.3)*r*.58)} ${f1(Math.sin(u/57.3)*r*.58)}" stroke="#6d6a73" stroke-width=".05"/>`).join('');
const majak=(x,y,w)=>`<rect x="${x}" y="${y}" width="${w}" height=".07" rx=".03" fill="#1b1a1e"/>`+[['a',x+.04],['b',x+w*.5+.02]].map(([k,X])=>`<g class="maj ${k} zar" fill="#ffb000">${[.5,.38,.27,.17].map(r=>`<circle cx="${f1(X+w*.22)}" cy="${f1(y-.05)}" r="${r}" fill-opacity=".28"/>`).join('')}</g><rect class="maj ${k}" x="${f1(X)}" y="${f1(y-.13)}" width="${f1(w*.5-.07)}" height=".14" rx=".05" fill="#ffb000"/>`).join('')+`<rect x="${f1(x+w*.5-.04)}" y="${f1(y-.12)}" width=".08" height=".12" fill="#e9e7ea"/>`;
const sach=(x,y,w,a,b)=>{let g=`<rect x="${x}" y="${y}" width="${w}" height=".2" fill="${a}"/>`;for(let i=0,q=x;q<x+w-.01;q+=.2,i++)g+=`<rect x="${f1(q)}" y="${f1(y+(i%2?.1:0))}" width="${f1(Math.min(.2,x+w-q))}" height=".1" fill="${b}"/>`;return g};
const kab=(f,sk)=>`<path d="M.22 1.95L.2 1.3Q.22 1.12.34 1.02L.62.42Q.7.28.9.28H1.95V1.95z" fill="${f}"/><path d="M.42 1.05L.72.46Q.76.4.86.4H1.02V1.05z" fill="${sk}"/><path d="M1.12.4H1.8V1.05H1.12z" fill="${sk}"/><path d="M1.07 1.12V1.85M1.68 1.22h.16" stroke="#0005" stroke-width=".04"/><rect x=".2" y="1.42" width=".2" height=".16" rx=".05" fill="#fff2b8"/><rect x=".12" y="1.72" width=".6" height=".2" rx=".06" fill="#2f2d34"/><rect x=".3" y=".62" width=".12" height=".34" rx=".04" fill="#1b1a1e"/>`;
const AUTA={
dispecer:{n:'Dispečerské auto',L:4.9,k(sk){return`<ellipse cx="2.45" cy="2.32" rx="2.45" ry=".07" fill="#0003"/><clipPath id="adk"><path d="M.16 1.96Q.06 1.62.2 1.46.4 1.28 1.3 1.17L1.98.7Q2.12.6 2.4.6H4.02Q4.28.6 4.42.8L4.68 1.2Q4.84 1.36 4.82 1.96z"/></clipPath><g clip-path="url(#adk)"><rect width="5" height="2.4" fill="#fbfafb"/><rect y="1.74" width="5" height=".3" fill="#3a3840"/><path d="M0 1.5L1.3 1.36H5V1.56H0z" fill="${CER}"/>${sach(2.02,1.36,2.2,'#ffd23f',CER)}</g><path d="M1.42 1.16L2.06.75Q2.14.7 2.3.7H2.62V1.16z" fill="${sk}"/><path d="M2.7.7H3.52V1.16H2.7z" fill="${sk}"/><path d="M3.6.7H4.02Q4.2.7 4.28.82L4.48 1.16H3.6z" fill="${sk}"/><path d="M1.98.78L1.6 1.1M3.02.74L2.8 1.12" stroke="#fff8" stroke-width=".05"/><path d="M1.5 1.2Q1.46 1.6 1.6 1.76M2.66 1.2V1.78M3.56 1.2Q3.6 1.5 3.42 1.74" stroke="#0004" stroke-width=".03" fill="none"/><path d="M2.36 1.27h.2M3.24 1.27h.2" stroke="#4a4850" stroke-width=".05"/><path d="M1.66 1.08l-.2-.02v.13h.2z" fill="${CER}"/><path d="M.22 1.44Q.34 1.32.74 1.28L.62 1.44z" fill="#fff2b8" stroke="#8b8790" stroke-width=".02"/><path d="M4.62 1.2L4.76 1.4 4.6 1.38z" fill="#d4212a"/><rect x=".1" y="1.7" width=".34" height=".1" rx=".04" fill="#1b1a1e"/><text x="3.04" y="1.7" font-size=".15" font-weight="700" text-anchor="middle" fill="#1b1a1e" font-family="Barlow Condensed,Bahnschrift,sans-serif">DISPEČING</text><path d="M4.05.6l.16-.34" stroke="#2f2d34" stroke-width=".03"/><path d="M.6 1.98a.44.44 0 0 1 .88 0zM3.42 1.98a.44.44 0 0 1 .88 0z" fill="#17161a"/>${kolA(1.04,.36)}${kolA(3.86,.36)}${majak(2.5,.53,.9)}`}},
odtah:{n:'Odťahové vozidlo',L:7.2,k(sk){return`<ellipse cx="3.6" cy="2.32" rx="3.6" ry=".07" fill="#0003"/><rect x="1.9" y="1.72" width="5.1" height=".16" fill="#2f2d34"/>${kab('#f0a400',sk)}<rect x="2.05" y="1.3" width="1.5" height=".44" rx=".05" fill="#f0a400"/><path d="M2.2 1.52h1.2" stroke="#1b1a1e" stroke-width=".06"/><path d="M3.55 1.56H6.95V1.74H3.55z" fill="#d18e00"/><path d="M2.7 1.3L3.1.62 6.3 .9 6.3 1.06 3.24.84 3 1.3z" fill="#4a4850"/><path d="M6.2.98V1.36" stroke="#1b1a1e" stroke-width=".05"/><path d="M6.2 1.36q.16.02.12.14t-.18.02" stroke="#1b1a1e" stroke-width=".05" fill="none"/><rect x="6.86" y="1.56" width=".12" height=".18" fill="#d4212a"/>${kolA(1.2,.42)}${kolA(4.75,.42)}${kolA(5.72,.42)}${majak(.95,.21,.8)}`}},
trolej:{n:'Montážna plošina',L:7.2,k(sk){return`<ellipse cx="3.6" cy="2.32" rx="3.6" ry=".07" fill="#0003"/><rect x="1.9" y="1.72" width="5" height=".16" fill="#2f2d34"/>${kab('#fbfafb',sk)}<rect x="2.05" y=".98" width="4.8" height=".76" rx=".05" fill="${CER}"/><path d="M3.25 1.04v.64M4.45 1.04v.64M5.65 1.04v.64" stroke="#0004" stroke-width=".03"/>${sach(2.05,1.52,4.8,'#fbfafb',CER)}<path d="M5.6.98L2.9.6" stroke="#8b8790" stroke-width=".16"/><path d="M5.6.98v-.2" stroke="#4a4850" stroke-width=".3"/><rect x="2.2" y=".34" width="1.1" height=".44" rx=".04" fill="none" stroke="#ffd23f" stroke-width=".07"/><path d="M2.75.34v.44M2.2.56h1.1" stroke="#ffd23f" stroke-width=".04"/>${kolA(1.2,.42)}${kolA(5.4,.42)}${majak(.95,.21,.8)}`}},
kolaj:{n:'Dielenské auto koľají',L:5.9,k(sk){return`<ellipse cx="2.95" cy="2.32" rx="2.95" ry=".07" fill="#0003"/><path d="M.16 1.98L.14 1.5Q.18 1.3.5 1.22L1.02 1.1 1.62.42Q1.72.3 1.95.3H5.5Q5.72.3 5.74.52L5.8 1.98z" fill="#f07818"/><path d="M1.16 1.1L1.7.5Q1.76.44 1.86.44H2.36V1.1z" fill="${sk}"/><path d="M2.44 1.16V1.9M3.7.5V1.9M2.1 1.24h.2" stroke="#0005" stroke-width=".04"/><rect x="2.5" y="1.3" width="3.28" height=".2" fill="#fbfafb"/>${sach(2.5,1.3,3.28,'#fbfafb','#d4212a')}<path d="M3.1.22H5.4M3.3.3v-.1M5.2.3v-.1" stroke="#8b8790" stroke-width=".07"/><rect x=".16" y="1.4" width=".26" height=".15" rx=".05" fill="#fff2b8"/><rect x="5.68" y="1.1" width=".1" height=".34" fill="#d4212a"/><rect x=".1" y="1.78" width=".5" height=".16" rx=".05" fill="#2f2d34"/>${kolA(1.15,.38)}${kolA(4.65,.38)}${majak(1.95,.24,.8)}`}}};
KR.AUTA=AUTA;
// maj 1 majáky blikajú; šírka viewBoxu je rovnaká, aby boli autá v mierke
KR.auto=(k,o)=>{const a=AUTA[k];if(!a)return'';o=o||{};return`<svg class="kauto${o.maj?' svieti':''}" viewBox="-.35 -.3 ${o.tes?f1(a.L+.7):8} 2.75" role="img" aria-label="${es(a.n)}">${a.k(o.noc?'#8aa3b0':'#9fc3d1').replaceAll('adk','adk'+(o.id||''))}</svg>`};
// pohľad zhora: stred x, y, uhol jazdy, w šírka v px, maj svietia majáky, t čas v ms, kl bez blikania
KR.autoZhora=(c,k,x,y,a,w,maj,t,kl)=>{const vel=k==='dispecer'?2.25:k==='kolaj'?2.4:2.9,l=w*vel,F={dispecer:'#fbfafb',odtah:'#f0a400',trolej:'#fbfafb',kolaj:'#f07818'}[k];const q=t%1000,A=kl?.6:q<120||q>200&&q<320?1:0,B=kl?.6:q>=500&&q<620||q>700&&q<820?1:0,mx=k==='dispecer'?-l*.02:k==='kolaj'?l*.1:l*.26;
 c.save();c.translate(x,y);c.rotate(a);
 if(maj)for(const[s,z]of[[-1,A],[1,B]])if(z){const g=c.createRadialGradient(mx,s*w*.3,0,mx,s*w*.3,w*2.1);g.addColorStop(0,'rgba(255,176,0,'+.75*z+')');g.addColorStop(1,'rgba(255,176,0,0)');c.fillStyle=g;c.beginPath();c.arc(mx,s*w*.3,w*2.1,0,7);c.fill()}
 const R=(X,Y,W,H,r,f)=>{c.fillStyle=f;c.beginPath();c.roundRect(X*l,Y*w,W*l,H*w,r*w);c.fill()};
 c.shadowColor='#0009';c.shadowBlur=w*.35;c.fillStyle='#1b1a1e';c.beginPath();c.roundRect(-l/2-1.2,-w/2-1.2,l+2.4,w+2.4,w*.3);c.fill();c.shadowBlur=0;
 if(k==='dispecer'||k==='kolaj'){const van=k==='kolaj';R(-.5,-.5,1,1,.28,F);for(const s of[-.5,.34])R(van?-.46:-.44,s,.86,.16,.05,van?'#fbfafb':CER);R(van?.16:.08,-.38,van?.14:.17,.76,.12,'#24303a');if(!van)R(-.4,-.36,.11,.72,.1,'#24303a');R(van?-.42:-.27,-.36,van?.56:.33,.72,.08,van?'#d9640c':'#e9e7ea')}
 else{R(-.5,-.46,.72,.92,.08,k==='odtah'?'#4a4850':CER);R(.24,-.5,.26,1,.2,F);R(.36,-.4,.08,.8,.08,'#24303a');if(k==='odtah'){R(-.48,-.1,.66,.2,.05,'#f0a400');R(-.5,-.22,.05,.44,.03,'#fbfafb')}else{R(-.42,-.09,.6,.18,.05,'#d9d6d8');R(-.02,-.3,.2,.6,.05,'#ffd23f')}}
 for(const s of[-.42,.24])R(.455,s,.04,.18,.04,'#fff2b8');
 R(mx/l-.045,-.42,.09,.84,.06,'#1b1a1e');for(const[s,z]of[[-.4,maj&&A],[.06,maj&&B]])R(mx/l-.035,s,.07,.34,.05,z?'#ffe08a':'#e08a00');c.restore()};
})(typeof window!=='undefined'?window:globalThis);
