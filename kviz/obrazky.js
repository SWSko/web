// Obrázky k vysvetleniam: fotky z Wikimedia Commons, porovnania, časové osi, planéty a vlajky.
(()=>{'use strict';const{es}=SP,cis=v=>String(v).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,' ');
const graf=(j,P)=>{const m=Math.max(...P.map(p=>+p.v));return`<figure class="graf"><figcaption>${es(j)}</figcaption>${P.map(p=>`<div class="${p.z?'z':''}"><span>${es(p.n)}</span><i style="width:${Math.max(.6,Math.max(0,p.v)/m*100)}%"></i><b>${cis(p.v)}</b></div>`).join('')}</figure>`};
const PL=[['Merkúr',9,'#b5a89c'],['Venuša',15,'#e6c07a'],['Zem',16,'#5aa9e6'],['Mars',11,'#d9643a'],['Jupiter',46,'#d8a878'],['Saturn',38,'#e3cd96'],['Urán',24,'#9adbe0'],['Neptún',23,'#5877e0']];
const planety=z=>{let x=70;return`<figure class="plan"><svg viewBox="0 0 560 190"><circle cx="-120" cy="95" r="165" fill="#ffcf4d"/>${PL.map(([n,r,f])=>{x+=r;const s=`<g opacity="${n===z?1:.38}"><circle cx="${x}" cy="95" r="${r}" fill="${f}"/>${n==='Saturn'?`<ellipse cx="${x}" cy="95" rx="${r+13}" ry="7" fill="none" stroke="#f3e3b8" stroke-width="4"/>`:''}${n===z?`<text x="${Math.min(520,Math.max(90,x))}" y="172" text-anchor="middle" font-size="21" font-weight="700" fill="#fff">${n}</text>`:''}</g>`;x+=r+(n==='Jupiter'||n==='Saturn'?21:13);return s}).join('')}</svg></figure>`};
const os=t=>`<figure class="os">${t.split(';').map(x=>{const z=x[0]==='*',[r,...n]=x.replace('*','').split('=');return`<div class="${z?'z':''}"><b>${es(r)}</b><span>${es(n.join('='))}</span></div>`}).join('')}</figure>`;
const vlajka=([n,d,f])=>{const W=300,H=200;let s='',w=W;const r=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
 if(d==='v')s=f.map((c,i)=>r(i*W/f.length,0,W/f.length+.5,H,c)).join('');
 else if(d==='h')s=f.map((c,i)=>r(0,i*H/f.length,W,H/f.length+.5,c)).join('');
 else if(d==='k'){s=r(0,0,W,H,f[0]);const k=(c,t)=>r(110-t/2,0,t,H,c)+r(0,100-t/2,W,t,c);s+=f[2]?k(f[1],48)+k(f[2],24):k(f[1],38)}
 else if(d==='cz')s=r(0,0,W,100,'#fff')+r(0,100,W,100,'#d7141a')+'<path d="M0 0L150 100L0 200z" fill="#11457e"/>';
 else if(d==='jp')s=r(0,0,W,H,'#fff')+'<circle cx="150" cy="100" r="60" fill="#bc002d"/>';
 else if(d==='ch'){w=200;s=r(0,0,200,200,'#d52b1e')+r(80,40,40,120,'#fff')+r(40,80,120,40,'#fff')}
 else if(d==='si')s=r(0,0,W,67,'#fff')+r(0,66.6,W,67,'#005da4')+r(0,133.3,W,67,'#ed1c24')+'<path d="M50 32h56v36q0 34-28 48q-28-14-28-48z" fill="#005da4" stroke="#ed1c24" stroke-width="3"/><path d="M53 88l12-17 5 6 8-17 8 17 5-6 12 17q-7 17-25 26-18-9-25-26z" fill="#fff"/><g fill="#ffdd00"><circle cx="70" cy="43" r="4"/><circle cx="86" cy="43" r="4"/><circle cx="78" cy="53" r="4"/></g>';
 else if(d==='gr'){const h=H/9;s=Array.from({length:9},(_,i)=>r(0,i*h,W,h+.3,i%2?'#fff':'#0d5eaf')).join('')+r(0,0,h*5,h*5,'#0d5eaf')+r(h*2,0,h,h*5,'#fff')+r(0,h*2,h*5,h,'#fff')}
 return`<figure class="vlaj"><svg viewBox="0 0 ${w} ${H}">${s}</svg></figure>`};
const foto=k=>{const f=window.FOTKY&&FOTKY[k];return f?`<figure class="foto${/\.(svg|png|gif)/i.test(f[0])?' cela':''}"><img src="${es(f[0])}" alt="" onerror="this.parentNode.remove()"><figcaption>Foto: ${es(f[1]||'Wikimedia Commons')}, ${es(f[2])}</figcaption></figure>`:''};
const obr=t=>{if(!t)return'';const d=t.slice(2);if(t[0]==='w')return foto(d);if(t[0]==='p')return planety(d);if(t[0]==='r')return os(d);if(t[0]==='m')return`<figure class="vel${d.length>22?' dl':''}">${es(d)}</figure>`;
 if(t[0]==='s'){const[j,...p]=d.split('|');return graf(j,p.map(x=>{const[n,v]=x.replace('*','').split('=');return{n,v:+v,z:x[0]==='*'}}))}return''};
const nacitaj=t=>{if(t&&t[0]==='w'&&window.FOTKY&&FOTKY[t.slice(2)])new Image().src=FOTKY[t.slice(2)][0]};
window.OBR={obr,vlajka,graf,cis,nacitaj}})();
