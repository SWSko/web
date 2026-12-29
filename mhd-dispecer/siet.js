// Sieť: dekódovanie dát, hľadanie trasy, dopyt, linky (skutočné aj vlastné). Beží v prehliadači aj v Node.
(function(G){'use strict';
const D=G.DATA,hyp=Math.hypot,NS=D.stan.length;
// ---------- úseky: d = 2*úsek + (1 ak proti smeru geometrie)
const L=D.links.map(([a,b,f,r,y,nm,g],id)=>{const p=[];let x=0,z=0;for(let i=0;i<g.length;i+=2){x+=g[i];z+=g[i+1];p.push(x,z)}const c=[0];for(let i=2;i<p.length;i+=2)c.push(c.at(-1)+hyp(p[i]-p[i-2],p[i+1]-p[i-1]));return{id,a,b,f,r,y,nm:D.ul[nm],p,c,L:Math.max(1,c.at(-1))}});
const od=d=>d&1?L[d>>1].b:L[d>>1].a,ku=d=>d&1?L[d>>1].a:L[d>>1].b,maska=d=>d&1?L[d>>1].r:L[d>>1].f,dlz=d=>L[d>>1].L;
const out=[];for(let i=0;i<L.length;i++)for(const d of[2*i,2*i+1])(out[od(d)]??=[]).push(d);
function bod(d,o){const l=L[d>>1],c=l.c;if(d&1)o=l.L-o;o=Math.max(0,Math.min(c.at(-1),o));let i=1;while(i<c.length-1&&c[i]<o)i++;const u=(o-c[i-1])/((c[i]-c[i-1])||1),p=l.p,j=2*i;const x=p[j-2]+(p[j]-p[j-2])*u,y=p[j-1]+(p[j+1]-p[j-1])*u;let a=Math.atan2(p[j+1]-p[j-1],p[j]-p[j-2]);if(d&1)a+=Math.PI;return[x,y,a]}
const uholZ=[],uholK=[];for(let d=0;d<2*L.length;d++){const l=dlz(d),k=Math.min(12,l),a=bod(d,0),b=bod(d,k),e=bod(d,l-k),f=bod(d,l);uholZ[d]=Math.atan2(b[1]-a[1],b[0]-a[0]);uholK[d]=Math.atan2(f[1]-e[1],f[0]-e[0])}
const povol=new Set();for(const v of D.vzory)for(let i=1;i<v[3].length;i++)povol.add(v[3][i-1]*8192+v[3][i]);
const odboc=(m,a,b)=>{if(povol.has(a*8192+b))return true;if((a^1)===b)return false;const c=Math.cos(uholZ[b]-uholK[a]);return m?c>-.9:c>.25};
class Halda{constructor(){this.h=[]}get n(){return this.h.length}push(k,v){const h=this.h;let i=h.push([k,v])-1;while(i){const p=(i-1)>>1;if(h[p][0]<=h[i][0])break;const t=h[p];h[p]=h[i];h[i]=t;i=p}}pop(){const h=this.h,t=h[0],l=h.pop();if(h.length){h[0]=l;let i=0;for(;;){let s=i;const a=2*i+1;if(a<h.length&&h[a][0]<h[s][0])s=a;if(a+1<h.length&&h[a+1][0]<h[s][0])s=a+1;if(s===i)break;const x=h[s];h[s]=h[i];h[i]=x;i=s}}return t}}
// trasa z (d0,off0) do niektorého z cieľov Map(d->off); zakaz(d) vyradí úsek; bit = maska povolenia
function trasa(m,d0,o0,ciele,max,zakaz,bit){bit=bit||(1<<m);const w=d=>dlz(d)*(L[d>>1].y?3:1);if(ciele.has(d0)&&ciele.get(d0)>=o0-1)return{c:Math.max(0,ciele.get(d0)-o0),p:[d0]};
 const dist=new Map([[d0,w(d0)-o0]]),prev=new Map(),hot=new Set(),H=new Halda();H.push(w(d0)-o0,d0);let best=null;
 while(H.n){const[k,d]=H.pop();if(hot.has(d))continue;hot.add(d);if(k>max||best&&k>best.c)break;for(const e of out[ku(d)]||[]){if(!(maska(e)&bit)||zakaz&&zakaz(e)||!odboc(m,d,e))continue;
   if(ciele.has(e)){const c=k+ciele.get(e);if((!best||c<best.c)&&c<=max)best={c,z:d,e}}
   const n=k+w(e);if(e!==d0&&n<(dist.get(e)??1e9)){dist.set(e,n);prev.set(e,d);H.push(n,e)}}}
 if(!best)return null;const p=[best.e];let q=best.z;while(q!==undefined){p.push(q);q=q===d0?undefined:prev.get(q)}return{c:best.c,p:p.reverse()}}
// ---------- polohy nástupíšť na sieti; trieda 0 koľaje, 1 cesty
const plPoz=[D.plat.map(()=>null),D.plat.map(()=>null)],plM=D.plat.map(()=>0);
for(const v of D.vzory){const m=D.linky[v[0]][1],n=m?1:0;v[2].forEach((pl,i)=>{const d=v[3][v[4][2*i]];plM[pl]|=1<<m;plPoz[n][pl]??={d,o:v[4][2*i+1]/1000*dlz(d)}})}
const stPl=Array.from({length:NS},()=>[]);D.plat.forEach((p,i)=>stPl[p[0]].push(i));
// najbližšia cesta k bodu (pre náhradnú dopravu pri električkových zastávkach)
function najblizsie(x,y,bit,r){const o=[];for(const l of L){if(!((l.f|l.r)&bit))continue;const p=l.p;let b=r,bo=0;for(let i=2;i<p.length;i+=2){const dx=p[i]-p[i-2],dy=p[i+1]-p[i-1],q=dx*dx+dy*dy||1,u=Math.max(0,Math.min(1,((x-p[i-2])*dx+(y-p[i-1])*dy)/q)),e=hyp(x-p[i-2]-dx*u,y-p[i-1]-dy*u);if(e<b){b=e;bo=l.c[i/2-1]+(l.c[i/2]-l.c[i/2-1])*u}}if(b<r){if(l.f&bit)o.push({d:l.id*2,o:bo,e:b});if(l.r&bit)o.push({d:l.id*2+1,o:l.L-bo,e:b})}}return o.sort((a,b)=>a.e-b.e).slice(0,8)}
const cieleSt=(s,m)=>{const M=new Map();const bit=1<<m;for(const pl of stPl[s])if(plM[pl]&bit||m===2&&plM[pl]&6){const q=plPoz[m?1:0][pl];if(q)M.set(q.d,q.o)}return M};
const nudz=new Map();function cieleBus(s){if(!nudz.has(s)){let M=cieleSt(s,2);if(!M.size){M=new Map();for(const q of najblizsie(D.stan[s][1],D.stan[s][2],4,170))M.set(q.d,q.o)}nudz.set(s,M)}return nudz.get(s)}
// ---------- vzory
function cumul(path){const c=[0];for(const d of path)c.push(c.at(-1)+dlz(d));return c}
const Z=D.vzory.map((v,i)=>{const cum=cumul(v[3]);return{i,li:v[0],dir:v[1],path:v[3],cum,st:v[2].map(p=>D.plat[p][0]),s:v[2].map((_,k)=>cum[v[4][2*k]]+v[4][2*k+1]/1000*dlz(v[3][v[4][2*k]]))}});
// vlastný vzor cez zoznam staníc (dynamické programovanie cez nástupištia)
function vzorCez(m,st,bus){const cs=st.map(s=>[...(bus?cieleBus(s):cieleSt(s,m))]);if(cs.some(c=>!c.length))return{chyba:st[cs.findIndex(c=>!c.length)]};let col=cs[0].map(()=>({c:0}));const cols=[col];
 for(let i=1;i<st.length;i++){const a=D.stan[st[i-1]],b=D.stan[st[i]],max=hyp(a[1]-b[1],a[2]-b[2])*3+2500;const nx=cs[i].map(()=>({c:1e9}));cs[i-1].forEach(([d,o],k)=>{if(col[k].c>1e8)return;cs[i].forEach((t,j)=>{const r=trasa(m,d,o,new Map([t]),max);if(r&&col[k].c+r.c<nx[j].c)nx[j]={c:col[k].c+r.c,k,p:r.p}})});if(!nx.some(x=>x.c<1e8))return{chyba:st[i-1],k:st[i]};col=nx;cols.push(col)}
 let k=col.reduce((b,x,i,a)=>x.c<a[b].c?i:b,0);const seg=[],at=[];for(let i=st.length-1;i>=0;i--){at.unshift(cs[i][k]);if(i){seg.unshift(cols[i][k].p);k=cols[i][k].k}}
 const path=[at[0][0]],ix=[0];for(const s of seg){path.push(...s.slice(1));ix.push(path.length-1)}const cum=cumul(path);return{path,cum,st:st.slice(),s:at.map((a,i)=>cum[ix[i]]+a[1])}}
// ---------- skutočné spoje
const cPor=q=>q.map(([c,f])=>{const t=[];let s=0;for(let i=0;i<f.length;i+=3){s+=f[i];t.push({z:f[i+1],s:s*15,pr:D.prof[f[i+2]]})}return{c,li:Z[t[0].z].li,t}}),zPor=cPor(D.por),dni={};
// poradia podľa druhu dňa: prac školský pracovný deň, prazd prázdniny, so sobota, ne nedeľa
const porDna=d=>!d||d==='prac'||!D.dni||!D.dni[d]?zPor:dni[d]??=cPor(D.dni[d]);
const casy=(s,pr)=>{const o=[s];for(const x of pr)o.push(o.at(-1)+x*15);return o};
// priemerná rýchlosť vrátane státia podľa úseku a trakcie (z GTFS)
const rych=[new Map(),new Map(),new Map()];{const hot=new Set();for(const p of zPor)for(const t of p.t){if(hot.has(t.z))continue;hot.add(t.z);const z=Z[t.z],m=D.linky[z.li][1];let k=0;for(let i=1;i<z.s.length;i++){const v=(z.s[i]-z.s[i-1])/Math.max(15,t.pr[i-1]*15);while(k<z.path.length&&z.cum[k]<z.s[i]){const o=rych[m].get(z.path[k])||[0,0];o[0]+=v;o[1]++;rych[m].set(z.path[k],o);k++}}}}
const zaklV=[5.4,4.8,6.2];const rychlost=(m,d)=>{const o=rych[m].get(d);return o?Math.max(2.5,Math.min(15,o[0]/o[1])):zaklV[m]};
function profil(m,z){const o=[];for(let i=1;i<z.s.length;i++){let t=0;for(let k=0;k<z.path.length;k++){const a=Math.max(z.cum[k],z.s[i-1]),b=Math.min(z.cum[k+1],z.s[i]);if(b>a)t+=(b-a)/rychlost(m,z.path[k])}o.push(Math.max(2,Math.round(t/15)))}return o}
// ---------- dopyt (herný model: gravitácia podľa skutočného počtu odchodov)
const W=D.stan.map(s=>Math.pow(s[3],.55));const cen=D.stan.findIndex(s=>s[0]==='Hodžovo nám.');const dc=D.stan.map(s=>hyp(s[1]-D.stan[cen][1],s[2]-D.stan[cen][2]));
const gr=(i,j)=>{const a=D.stan[i],b=D.stan[j],e=hyp(a[1]-b[1],a[2]-b[2])/1000;return e<.3?0:W[i]*W[j]*Math.min(1,e/1.4)*Math.exp(-e/4.5)};
const HOD=[.05,.03,.03,.03,.12,.35,.85,1,.75,.5,.45,.45,.5,.62,.85,1,1,.9,.65,.45,.3,.22,.17,.1];
const denny=t=>{const h=(t/3600)%24,i=Math.floor(h),u=h-i;return HOD[i]*(1-u)+HOD[(i+1)%24]*u};
const smerny=(i,j,t)=>{const h=t/3600%24,x=Math.max(-1,Math.min(1,(dc[i]-dc[j])/3000));return h<11?1+.35*x:h>13?1-.3*x:1};
let nasob=null;
function dopyt(linky,por,vz){ // linky[i].pary: Map(i*NS+j -> spoje/deň)
 const F=linky.map(()=>new Map()),tot=new Map(),cnt=new Map();for(const p of por)for(const t of p.t)cnt.set(t.z,(cnt.get(t.z)||0)+1);
 const maL=linky.map(()=>0);for(const[zi,c]of cnt){const z=vz[zi],f=F[z.li];maL[z.li]+=c;const dv=new Set();for(let a=0;a<z.st.length;a++)for(let b=a+1;b<z.st.length;b++){const k=z.st[a]*NS+z.st[b];if(z.st[a]===z.st[b]||dv.has(k))continue;dv.add(k);f.set(k,(f.get(k)||0)+c)}}
 const noc=i=>linky[i].noc;for(let i=0;i<F.length;i++)if(!noc(i))for(const[k,c]of F[i])tot.set(k,(tot.get(k)||0)+c);
 const pary=(i)=>{const o=new Map();for(const[k,c]of F[i]){const T=noc(i)?c:tot.get(k);let v=gr(k/NS|0,k%NS)*c/T*(noc(i)?1:Math.min(1.25,Math.sqrt(T/110)));if(v>0)o.set(k,v)}return o};
 return{F,tot,maL,P:F.map((_,i)=>pary(i))}}
// najväčšie zaťaženie na jeden spoj pre linku (pomer k páru), smerovo podľa vzoru
function maxNa(P,z,poc){let cur=0,mx=0;const add=z.st.map(()=>0);for(let a=0;a<z.st.length;a++)for(let b=a+1;b<z.st.length;b++){const v=P.get(z.st[a]*NS+z.st[b]);if(v&&z.st[a]!==z.st[b]){add[a]+=v;add[b]-=v}}for(const x of add){cur+=x;mx=Math.max(mx,cur)}return mx/poc}
function hlavny(li,dir,por,vz){const c=new Map();for(const p of por)if(p.li===li)for(const t of p.t)if(vz[t.z].dir===dir)c.set(t.z,(c.get(t.z)||0)+1);let b=null;for(const[z,n]of c){const q=n*(vz[z].st.length+4);if(!b||q>b[1])b=[z,q,n]}return b&&{z:b[0],n:b[2]}}
let K=1;
// ---------- zostavenie siete: skutočná + úpravy hráča
function zostav(uprav,den){uprav=uprav||{};const zr=new Set(uprav.zrusene||[]),vl=uprav.vlastne||[];for(const v of vl)if(v.nahradza)zr.add(v.nahradza);
 const linky=D.linky.map((l,i)=>({i,n:l[0],m:l[1],f:l[2],noc:l[0][0]==='N',hlavna:l[2]!=='#898989',zrus:zr.has(l[0])}));const vz=Z.slice();let por=porDna(den).map(p=>({...p}));
 const chyby=[];
 if(!nasob){const q=dopyt(linky,zPor,vz);const kl=linky.map((l,i)=>{const h=hlavny(i,0,zPor,vz)||hlavny(i,1,zPor,vz);return h?maxNa(q.P[i],vz[h.z],Math.max(1,q.maL[i]/2)):0});const s=kl.filter(x=>x>0).sort((a,b)=>a-b);K=1/s[s.length>>1];
  nasob=new Map();const ciel=(l,x)=>{const r=x*K;const base=l.noc?22:l.m===0?95:l.hlavna?62:34;return base*Math.pow(r,.4)/(r||1)};const kf=linky.map((l,i)=>kl[i]?ciel(l,kl[i]):0);
  linky.forEach((l,i)=>{if(l.noc)return;for(const[k,c]of q.F[i]){const o=nasob.get(k)||[0,0];o[0]+=c*kf[i];o[1]+=c;nasob.set(k,o)}});for(const[k,o]of nasob)nasob.set(k,o[0]/o[1]);nasob.noc=linky.map((l,i)=>l.noc?kf[i]:0)}
 for(const v of vl){const A=vzorCez(v.m,v.st),okr=v.st.length>2&&v.st[0]===v.st.at(-1),B=okr?null:vzorCez(v.m,v.st.slice().reverse());if(A.chyba!==undefined||B&&B.chyba!==undefined){chyby.push([v.n,A.chyba!==undefined?A:B]);continue}
  const li=linky.length;linky.push({i:li,n:v.n,m:v.m,f:v.f,noc:false,hlavna:true,vl:v});const zi=[];for(const[z,dir]of[[A,0],[B,1]]){if(!z)continue;z.i=vz.length;z.li=li;z.dir=dir;zi.push(z.i);vz.push(z)}
  por=por.concat(poradia(v,zi,li,vz))}
 por=por.filter(p=>!linky[p.li].zrus);const q=dopyt(linky,por,vz);const potreba=linky.map(()=>0);
 linky.forEach((l,i)=>{const P=q.P[i];const o=new Map();l.spojov=q.maL[i];let sum=0;for(const[k,v]of P){const f=l.noc?nasob.noc[i]:(nasob.get(k)??.55);const x=v*K*f;if(x>.01){o.set(k,x);sum+=x}}l.pary=o;l.den=sum;const h=[0,1].map(d=>hlavny(i,d,por,vz));l.hl=h.map(x=>x&&x.z);l.spicka=h.reduce((m,x)=>x?Math.max(m,maxNa(o,vz[x.z],Math.max(1,q.maL[i]/2))):m,0)});
 return{linky,vz,por,chyby}}
// intenzita príchodu cestujúcich na dvojicu zastávok za sekundu
const HODV=[.09,.06,.05,.05,.07,.12,.18,.28,.42,.58,.68,.72,.7,.68,.7,.72,.72,.68,.6,.5,.4,.32,.24,.16],DENF={prazd:.78,so:.8,ne:.68};
const vikend=t=>{const h=(t/3600)%24,i=Math.floor(h),u=h-i;return HODV[i]*(1-u)+HODV[(i+1)%24]*u};
const intenzita=(l,x,t,den)=>l.noc?x/18000:x/59400*1.45*(den==='so'||den==='ne'?vikend(t):denny(t))*(DENF[den]||1);
const interval=(v,t)=>{const h=t/3600;const x=h>=6&&h<9||h>=14&&h<18?v.h[0]:h>=20||h<6?v.h[2]:v.h[1];return x*60};
function poradia(v,zi,li,vz){const pr=zi.map(i=>profil(v.m,vz[i])),dl=pr.map(p=>p.reduce((a,b)=>a+b,0)*15),od=v.od*60,doo=v.do*60;const ev=[];zi.forEach((z,k)=>{for(let t=od+(k?interval(v,od)/2:0);t<=doo;t+=interval(v,t))ev.push([Math.round(t/15)*15,k])});ev.sort((a,b)=>a[0]-b[0]);const voz=[];
 for(const[t,k]of ev){const konc=zi.length>1?k:0;let b=null;for(const x of voz)if(x.kde===konc&&x.volny<=t&&(!b||x.volny>b.volny))b=x;if(!b){b={c:voz.length+1,li,t:[]};voz.push(b)}b.t.push({z:zi[k],s:t,pr:pr[k]});b.volny=t+dl[k]+Math.max(240,dl[k]*.08);b.kde=zi.length>1?1-k:0}
 return voz.map(({c,li,t})=>({c,li,t}))}
G.SIET={D,L,NS,Z,zPor,od,ku,maska,dlz,bod,trasa,cumul,plPoz,stPl,plM,cieleSt,cieleBus,vzorCez,profil,casy,zostav,intenzita,smerny,denny,rychlost,najblizsie,dc,interval,okBit:(m,ag)=>m===1&&ag?4:1<<m};
})(typeof window!=='undefined'?window:globalThis);
