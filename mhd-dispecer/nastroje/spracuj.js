// GTFS + OpenStreetMap -> data.js.  Pouzitie: node spracuj.js <gtfs_priecinok> <osm_priecinok> <vystup data.js> [stary data.js]
// Styri dni: skolsky pracovny den je hlavny (zastavky, dopyt), ostatne su v poli dni. Stary subor drzi rovnake cisla usekov, aby sedeli ulozene siete hracov.
const fs=require('fs');const[,,G,O,OUT,STARY]=process.argv;const DNI={prac:'20270119',prazd:'20270104',so:'20270123',ne:'20270124'},DEN=DNI.prac;
const LA=48.148,LO=17.109,KX=111320*Math.cos(LA*Math.PI/180),KY=111200;
const P=(la,lo)=>[(lo-LO)*KX,-(la-LA)*KY],D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
// ---------- GTFS
function csv(f){const t=fs.readFileSync(`${G}/${f}.txt`,'utf8').replace(/^\ufeff/,'').split(/\r?\n/);const sp=l=>l.includes('"')?[...l.matchAll(/("([^"]*)"|[^,]*)(,|$)/g)].map(m=>m[2]??m[1]):l.split(',');const h=sp(t[0]);return t.slice(1).filter(Boolean).map(l=>{const c=sp(l),o={};h.forEach((k,i)=>o[k]=c[i]);return o})}
const CAL=csv('calendar'),CD=csv('calendar_dates');const actD=k=>{const DEN=DNI[k],wd=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'][new Date(DEN.replace(/(....)(..)(..)/,'$1-$2-$3T12:00')).getDay()];const ex={};for(const e of CD)if(e.date===DEN)ex[e.service_id]=e.exception_type;return new Set(CAL.filter(c=>ex[c.service_id]==='1'||c[wd]==='1'&&ex[c.service_id]!=='2').map(c=>c.service_id))};
const AKT=Object.keys(DNI).map(k=>[k,actD(k)]);for(const[k,s]of AKT)console.log(k,DNI[k],[...s].join(' '));
const RT={};for(const r of csv('routes'))RT[r.route_id]=r;
const SKIP=new Set(['Šk','963','27']);
const trips={};for(const t of csv('trips'))if(AKT.some(x=>x[1].has(t.service_id))&&!SKIP.has(RT[t.route_id].route_short_name))trips[t.trip_id]={t,st:[]};
const sec=s=>{const[a,b,c]=s.split(':');return a*3600+b*60+ +c};
{const t=fs.readFileSync(`${G}/stop_times.txt`,'utf8').split('\n');for(let i=1;i<t.length;i++){const k=t[i].indexOf(',');const x=trips[t[i].slice(0,k)];if(!x)continue;const c=t[i].split(',');x.st.push([+c[4],sec(c[2]),c[3]])}}
const S={};for(const s of csv('stops'))S[s.stop_id]={n:s.stop_name,c:s.stop_code,p:P(+s.stop_lat,+s.stop_lon)};
const mode=r=>r.route_type==='0'?0:r.route_type==='11'?1:2;
// ---------- OSM siete
const J=f=>JSON.parse(fs.readFileSync(`${O}/${f}`,'utf8')).elements;
const node={};const mk=()=>({e:[],out:new Map(),grid:new Map()});const net=[mk(),mk()];
function addSeg(n,a,b,cost,w){const g=net[n],i=g.e.length,l=D(node[a],node[b]);g.e.push({a,b,l,c:l*cost,w,i});if(!g.out.has(a))g.out.set(a,[]);g.out.get(a).push(i);
 const A=node[a],B=node[b],k=Math.max(1,Math.ceil(l/40));const seen=new Set();for(let j=0;j<=k;j++){const q=Math.floor((A[0]+(B[0]-A[0])*j/k)/60)+','+Math.floor((A[1]+(B[1]-A[1])*j/k)/60);if(!seen.has(q)){seen.add(q);if(!g.grid.has(q))g.grid.set(q,[]);g.grid.get(q).push(i)}}}
const nodesOf=w=>w.nodes.forEach((n,i)=>{const g=w.geometry[i];if(g)node[n]=P(g.lat,g.lon)});
const tram=J('tram.json');for(const w of tram){nodesOf(w);const ow=w.tags.oneway,pd=w.tags['railway:preferred_direction'];const c=w.tags.service==='yard'?3:w.tags.service?1.3:1;for(let i=1;i<w.nodes.length;i++){if(ow!=='-1')addSeg(0,w.nodes[i-1],w.nodes[i],c*(pd==='backward'?4:1),w);if(ow!=='yes')addSeg(0,w.nodes[i],w.nodes[i-1],c*(pd==='forward'||!ow?2:1),w)}}
const HC={motorway:1,trunk:1,primary:1,secondary:1,tertiary:1.02,unclassified:1.2,residential:1.35,living_street:1.6,service:1.7,pedestrian:2,busway:.8};
const seenW=new Set();for(const f of['roads1.json','roads2.json','roads3.json','roads4.json','bus_access.json'])for(const w of J(f)){if(seenW.has(w.id)||w.type!=='way')continue;seenW.add(w.id);const t=w.tags;nodesOf(w);
 const bus=/yes|designated/.test((t.bus||'')+(t.psv||''));if(!bus&&(t.access==='no'||t.motor_vehicle==='no'||t.vehicle==='no'||t.highway==='pedestrian'))continue;
 let c=HC[t.highway.replace('_link','')]||1.3;if(bus)c*=.8;const rb=t.junction==='roundabout'||t.junction==='circular';const ow=t.oneway==='yes'||rb||t.highway==='motorway';
 const back=t['oneway:bus']==='no'||t['oneway:psv']==='no'||/opposite/.test((t.busway||'')+(t['busway:left']||''))||/yes|designated/.test(t['bus:backward']||'');
 for(let i=1;i<w.nodes.length;i++){if(t.oneway!=='-1'||back)addSeg(1,w.nodes[i-1],w.nodes[i],c,w);if(!ow||back)addSeg(1,w.nodes[i],w.nodes[i-1],c,w)}}
console.log('segmenty',net[0].e.length,net[1].e.length);
const ang=(a,b,c)=>{const A=node[a],B=node[b],C=node[c],u=[B[0]-A[0],B[1]-A[1]],v=[C[0]-B[0],C[1]-B[1]];return(u[0]*v[0]+u[1]*v[1])/((Math.hypot(...u)||1)*(Math.hypot(...v)||1))};
let volne=false;const okTurn=(n,e,f)=>{if(volne)return e.a!==f.b||n;if(e.a===f.b)return false;const c=ang(e.a,e.b,f.b);return n?c>-.94:c>.1||e.l<1.5||f.l<1.5&&c>-.3};
function cand(n,p,stopR){const g=net[n],m=new Map(),r=Math.ceil(stopR/60),X=Math.floor(p[0]/60),Y=Math.floor(p[1]/60);for(let x=X-r;x<=X+r;x++)for(let y=Y-r;y<=Y+r;y++)for(const i of g.grid.get(x+','+y)||[]){if(m.has(i))continue;const e=g.e[i],A=node[e.a],B=node[e.b];const u=Math.max(0,Math.min(1,((p[0]-A[0])*(B[0]-A[0])+(p[1]-A[1])*(B[1]-A[1]))/(e.l*e.l||1)));const q=[A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u],d=D(p,q);if(d>stopR)continue;const side=(B[0]-A[0])*(p[1]-A[1])-(B[1]-A[1])*(p[0]-A[0]);m.set(i,{i,u,d,c:d*4+(side<0&&d>2?(n?45:10):0)+(e.c/e.l-1)*20})}
 return[...m.values()].sort((a,b)=>a.c-b.c).slice(0,n?9:7)}
class Heap{constructor(){this.h=[]}push(k,v){const h=this.h;h.push([k,v]);let i=h.length-1;while(i){const p=(i-1)>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p}}pop(){const h=this.h,t=h[0],l=h.pop();if(h.length){h[0]=l;let i=0;for(;;){let s=i,a=2*i+1;if(a<h.length&&h[a][0]<h[s][0])s=a;if(a+1<h.length&&h[a+1][0]<h[s][0])s=a+1;if(s===i)break;[h[s],h[i]]=[h[i],h[s]];i=s}}return t}get n(){return this.h.length}}
function route(n,A,Bs,max){const g=net[n],dist=new Map(),prev=new Map(),H=new Heap(),res=new Map(),want=new Map(Bs.map(b=>[b.i,b]));const e0=g.e[A.i];
 if(want.has(A.i)&&want.get(A.i).u>=A.u)res.set(A.i,{c:(want.get(A.i).u-A.u)*e0.c,p:[A.i]});
 const st=(1-A.u)*e0.c;dist.set(A.i,st);H.push(st,A.i);const done=new Set();
 while(H.n){const[k,i]=H.pop();if(done.has(i))continue;done.add(i);if(k>max)break;const e=g.e[i];for(const j of g.out.get(e.b)||[]){const f=g.e[j];if(!okTurn(n,e,f))continue;const turn=n?(1-ang(e.a,e.b,f.b))*12:0;
   if(want.has(j)&&!res.has(j)){const p=[j];let q=i;while(q!==undefined){p.push(q);q=q===A.i?undefined:prev.get(q)}res.set(j,{c:k+turn+want.get(j).u*f.c,p:p.reverse()})}
   const nk=k+turn+f.c;if(nk<(dist.get(j)??1e9)&&!done.has(j)&&j!==A.i){dist.set(j,nk);prev.set(j,i);H.push(nk,j)}}if(res.size===want.size)break}
 return res}
// ---------- vzory
const pats=new Map(),tl=[];const PRAC=AKT[0][1];for(const id of Object.keys(trips).sort((a,b)=>PRAC.has(trips[b].t.service_id)-PRAC.has(trips[a].t.service_id))){const x=trips[id];x.st.sort((a,b)=>a[0]-b[0]);if(x.st.length<2)continue;const r=RT[x.t.route_id];const k=x.t.route_id+'|'+x.st.map(s=>s[2]).join();if(!pats.has(k))pats.set(k,{r:x.t.route_id,m:mode(r),dir:+x.t.direction_id,st:x.st.map(s=>s[2]),n:0});const p=pats.get(k);p.n++;tl.push({p,s:x.st[0][1],d:x.st.slice(1).map((s,i)=>s[1]-x.st[i][1]),b:id.split('_').slice(0,2).join('_'),sv:x.t.service_id})}
console.log('vzory',pats.size,'spoje',tl.length);
const cc=[new Map(),new Map()],pc=new Map();const CA=(n,s)=>{if(!cc[n].has(s))cc[n].set(s,cand(n,S[s].p,n?45:40));return cc[n].get(s)};
const CF=`${O}/cesty-cache.json`,sig=net[0].e.length+'_'+net[1].e.length;let CX={};try{const c=JSON.parse(fs.readFileSync(CF));if(c.sig===sig)CX=c.d}catch{}
const pair=(n,a,b)=>{const k=n+a+b;if(!pc.has(k)&&CX[k])pc.set(k,CX[k].map(r=>new Map(r)));if(!pc.has(k)){const A=CA(n,a),B=CA(n,b),d=D(S[a].p,S[b].p);let R=A.map(x=>route(n,x,B,d*2.2+900));if(!R.some(r=>r.size))R=A.map(x=>route(n,x,B,d*5+4000));if(!R.some(r=>r.size)){volne=true;R=A.map(x=>route(n,x,B,d*5+4000));volne=false;console.log('  volne odbocenie',S[a].n,'>',S[b].n,R.some(r=>r.size))}if(R.some(r=>r.size))CX[k]=R.map(r=>[...r]);pc.set(k,R)}return pc.get(k)};
const bad=[];let done=0;for(const p of pats.values()){const n=p.m?1:0;let col=CA(n,p.st[0]).map(c=>({c:c.c,pr:null,path:null}));let fail=null;const cols=[col];
 for(let i=1;i<p.st.length;i++){const R=pair(n,p.st[i-1],p.st[i]),B=CA(n,p.st[i]);const nx=B.map(b=>{let best={c:1e9};R.forEach((r,ai)=>{const q=r.get(b.i);if(!q)return;const c=cols[i-1][ai].c+q.c+b.c;if(c<best.c)best={c,pr:ai,path:q.p}});return best});if(!nx.some(x=>x.c<1e8)){fail=i;break}cols.push(nx)}
 if(fail!=null){bad.push([RT[p.r].route_short_name,p.n,S[p.st[fail-1]].n+' > '+S[p.st[fail]].n,CA(n,p.st[fail-1]).length,CA(n,p.st[fail]).length]);p.bad=1;continue}
 let k=cols.at(-1).reduce((b,x,i,a)=>x.c<a[b].c?i:b,0);const segs=[],at=[];for(let i=cols.length-1;i>=0;i--){at.unshift(CA(n,p.st[i])[k]);if(i){segs.unshift(cols[i][k].path);k=cols[i][k].pr}}
 p.e=[segs[0][0]];p.at=[[0,at[0].u]];for(let i=0;i<segs.length;i++){for(const e of segs[i].slice(1))p.e.push(e);p.at.push([p.e.length-1,at[i+1].u])}
 let L=0,A=0;for(const e of p.e)L+=net[n].e[e].l;for(let i=1;i<p.st.length;i++)A+=D(S[p.st[i-1]].p,S[p.st[i]].p);p.L=L;p.ratio=L/A;done++}
fs.writeFileSync(CF,JSON.stringify({sig,d:CX}));
console.log('zmapovane',done,'zlyhalo',bad.length);bad.forEach(b=>console.log('  ',b.join(' | ')));
for(const p of[...pats.values()].filter(p=>p.ratio>1.45))console.log('  dlhe',RT[p.r].route_short_name,p.n,p.ratio.toFixed(2),S[p.st[0]].n,'>',S[p.st.at(-1)].n);
for(const p of pats.values())if(p.e){const n=p.m?1:0;for(let i=1;i<p.st.length;i++){let l=0;for(let j=p.at[i-1][0]+1;j<=p.at[i][0];j++)l+=net[n].e[p.e[j]].l;const d=D(S[p.st[i-1]].p,S[p.st[i]].p);if(l>d*2.5+500&&p.n>5)console.log('  obchadzka',RT[p.r].route_short_name,S[p.st[i-1]].n,'>',S[p.st[i]].n,Math.round(d),Math.round(l))}}
// ---------- kontrakcia siete
const links=[],out=[];
for(const n of[0,1]){const g=net[n],use=new Map(),und=(a,b)=>a<b?a+'_'+b:b+'_'+a;const mark=(e,m)=>use.set(e.i,(use.get(e.i)||0)|m);
 for(const p of pats.values())if(p.e&&(p.m?1:0)===n)for(const i of p.e)mark(g.e[i],1<<p.m);
 for(const e of g.e){if(!n){mark(e,1)}else{const t=e.w.tags;if(/^(trunk|primary|secondary|tertiary)(_link)?$/.test(t.highway))mark(e,4);if(t.trolley_wire==='yes')mark(e,2);if(use.has(e.i))use.set(e.i,use.get(e.i)|4)}}
 // neorientovane hrany s maskou vpred/vzad
 const U=new Map();for(const[i,m]of use){const e=g.e[i],k=und(e.a,e.b);if(!U.has(k))U.set(k,{a:e.a,b:e.b,f:0,r:0,y:e.w.tags.service==='yard'?1:0,br:/yes|viaduct/.test(e.w.tags.bridge||'')?1:0,nm:e.w.tags.name||''});const u=U.get(k);if(u.a===e.a)u.f|=m;else u.r|=m}
 const adj=new Map();for(const[k,u]of U)for(const x of[u.a,u.b]){if(!adj.has(x))adj.set(x,[]);adj.get(x).push(k)}
 const other=(u,x)=>u.a===x?u.b:u.a,mf=(u,x)=>u.a===x?[u.f,u.r]:[u.r,u.f];const seen=new Set(),pos=new Map();
 const jn=x=>{const a=adj.get(x);if(a.length!==2)return true;const[u,v]=a.map(k=>U.get(k));const[o,i]=mf(v,x),[o2,i2]=mf(u,x);return!(i2===o&&o2===i)||u.y!==v.y};
 const walk=(x,k)=>{const ns=[x],ks=[];let c=x,l=0;for(;;){seen.add(k);const u=U.get(k);ks.push([k,c]);c=other(u,c);ns.push(c);l+=D(node[u.a],node[u.b]);if(jn(c)||c===x||l>450&&n===0||l>900)break;k=adj.get(c).find(z=>z!==k);if(seen.has(k))break}
  const u=U.get(ks[0][0]),[f,r]=mf(u,x);const id=links.length;let cum=0;for(const[k,from]of ks){const u=U.get(k),L=D(node[u.a],node[u.b]);pos.set(k,{id,from,s:cum,L});cum+=L}const nmC={};ks.forEach(([k])=>{const m=U.get(k).nm;if(m)nmC[m]=(nmC[m]||0)+1});links.push({n,a:ns[0],b:ns.at(-1),ns,f,r,y:u.y,L:cum,nm:Object.keys(nmC).sort((a,b)=>nmC[b]-nmC[a])[0]||''})};
 for(const pass of[0,1])for(const[x,a]of adj)for(const k of a)if(!seen.has(k)&&(pass||jn(x)))walk(x,k);
 for(const p of pats.values())if(p.e&&(p.m?1:0)===n){const path=[],map=[];for(const i of p.e){const e=g.e[i],q=pos.get(und(e.a,e.b)),rev=q.from!==e.a,d=q.id*2+(rev?1:0);const s0=rev?links[q.id].L-q.s-q.L:q.s;const last=map.at(-1);if(path.at(-1)!==d||last&&s0<last[1]-.01)path.push(d);map.push([path.length-1,s0,q.L])}
  p.path=path;p.sp=p.at.map(([k,u])=>[map[k][0],Math.round((map[k][1]+u*map[k][2])/links[path[map[k][0]]>>1].L*1000)])}}
function dp(ps,t){if(ps.length<3)return ps;const k=new Uint8Array(ps.length);k[0]=k[ps.length-1]=1;const st=[[0,ps.length-1]];while(st.length){const[a,b]=st.pop();let m=0,j=-1;const A=ps[a],B=ps[b],l=D(A,B);for(let i=a+1;i<b;i++){const p=ps[i];let d;if(l<.01)d=D(p,A);else{const u=Math.max(0,Math.min(1,((p[0]-A[0])*(B[0]-A[0])+(p[1]-A[1])*(B[1]-A[1]))/l/l));d=Math.hypot(p[0]-A[0]-(B[0]-A[0])*u,p[1]-A[1]-(B[1]-A[1])*u)}if(d>m){m=d;j=i}}if(m>t){k[j]=1;st.push([a,j],[j,b])}}return ps.filter((_,i)=>k[i])}
const nid=new Map();const ni=x=>{if(!nid.has(x))nid.set(x,nid.size);return nid.get(x)};
const delta=ps=>{const o=[];let x=0,y=0;for(const p of ps){const X=Math.round(p[0]),Y=Math.round(p[1]);o.push(X-x,Y-y);x=X;y=Y}return o};
const names=[''],nmi=x=>{let i=names.indexOf(x);if(i<0){i=names.length;names.push(x)}return i};
const LK=links.map(l=>[ni(l.a),ni(l.b),l.f,l.r,l.y,nmi(l.nm),delta(dp(l.ns.map(x=>node[x]),l.n?3:2))]);
// ---------- zastavky
const good=[...pats.values()].filter(p=>p.path);const plId=new Map(),stId=new Map(),PL=[],ST=[];
const cnt={};for(const t of tl)if(PRAC.has(t.sv))for(const s of t.p.st)cnt[S[s].c]=(cnt[S[s].c]||0)+1;
for(const p of good)for(const s of p.st)if(!plId.has(s)){const x=S[s];if(!stId.has(x.c)){stId.set(x.c,ST.length);ST.push([x.n,0,0,cnt[x.c]||1,0])}const z=ST[stId.get(x.c)];z[1]+=x.p[0];z[2]+=x.p[1];z[4]++;plId.set(s,PL.length);PL.push([stId.get(x.c),Math.round(x.p[0]),Math.round(x.p[1])])}
for(const z of ST){z[1]=Math.round(z[1]/z[4]);z[2]=Math.round(z[2]/z[4]);z.length=4}
// ---------- linky, vzory, spoje
const LN=[],li={};for(const p of good){if(li[p.r]===undefined){li[p.r]=LN.length;const r=RT[p.r];LN.push([r.route_short_name,p.m,'#'+r.route_color])}}
good.forEach((p,i)=>p.i=i);const PT=good.map(p=>[li[p.r],p.dir,p.st.map(s=>plId.get(s)),p.path,p.sp.flat()]);
const PF=[],pfi=new Map();const porDna=svc=>{const bl=new Map();for(const t of tl)if(t.p.path&&svc.has(t.sv)){if(t.d.some(x=>x%15)||t.s%15)console.log('nie nasobok 15 s');const k=t.d.map(x=>x/15).join();if(!pfi.has(k)){pfi.set(k,PF.length);PF.push(t.d.map(x=>x/15))}if(!bl.has(t.b))bl.set(t.b,[]);bl.get(t.b).push([t.s/15,t.p.i,pfi.get(k)])}
return[...bl].map(([k,v])=>[+k.split('_')[1],v.sort((a,b)=>a[0]-b[0]).flatMap((x,i,a)=>[x[0]-(i?a[i-1][0]:0),x[1],x[2]])])};const PORD=Object.fromEntries(AKT.map(([k,s])=>[k,porDna(s)])),BL=PORD.prac;
// ---------- pozadie
const BX=[-14000,-13500,11500,16000];const clip=ps=>{for(const[ax,s,v]of[[0,1,BX[0]],[0,-1,BX[2]],[1,1,BX[1]],[1,-1,BX[3]]]){const o=[];for(let i=0;i<ps.length;i++){const a=ps[i],b=ps[(i+1)%ps.length],ia=(a[ax]-v)*s>=0,ib=(b[ax]-v)*s>=0;if(ia)o.push(a);if(ia!==ib){const u=(v-a[ax])/(b[ax]-a[ax]);o.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u])}}ps=o;if(!ps.length)break}return ps};
const geo=w=>w.geometry.filter(Boolean).map(g=>P(g.lat,g.lon));const area=r=>{let s=0;for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length];s+=a[0]*b[1]-b[0]*a[1]}return Math.abs(s/2)};
const rings=ws=>{ws=ws.map(w=>w.slice());const o=[];while(ws.length){let r=ws.shift(),g=true;while(g&&D(r[0],r.at(-1))>.1){g=false;for(let i=0;i<ws.length;i++){const w=ws[i];if(D(w[0],r.at(-1))<.1)r=r.concat(w.slice(1));else if(D(w.at(-1),r.at(-1))<.1)r=r.concat(w.slice(0,-1).reverse());else continue;ws.splice(i,1);g=true;break}}o.push(r)}return o};
const BG={w:[],f:[],r:[]};const ap=(k,o,i,min,t)=>{for(let r of o){if(D(r[0],r.at(-1))>1)continue;r=dp(clip(r),t);if(r.length>3&&area(r)>min)BG[k].push([delta(r),...i.map(h=>dp(clip(h),t)).filter(h=>h.length>3&&area(h)>min).map(delta)]);i=[]}};
for(const f of['bg1.json','bg2.json'])for(const e of J(f)){const t=e.tags||{};if(t.railway){BG.r.push(delta(dp(geo(e),8)));continue}const w=t.natural==='water';const[o,i]=e.type==='way'?[[geo(e)],[]]:['outer','inner'].map(r=>rings(e.members.filter(m=>m.geometry&&(m.role===r||r==='outer'&&!m.role)).map(geo)));ap(w?'w':'f',o,i,w?6000:60000,w?9:25)}
// rovnake cisla usekov ako v starom subore
if(STARY){global.window={};require(require('path').resolve(STARY));const ol=window.DATA.links,on={},nn={};const uz=(L,o)=>{L.forEach(l=>{o[l[0]]??=[l[6][0],l[6][1]]})};const kl=l=>l[6].join(),mapa=new Map();ol.forEach((l,i)=>{const k=kl(l);if(!mapa.has(k))mapa.set(k,[]);mapa.get(k).push(i)});const nove=new Array(LK.length).fill(-1),volne=new Set(ol.keys());LK.forEach((l,i)=>{const q=mapa.get(kl(l));if(q&&q.length){nove[i]=q.shift();volne.delete(nove[i])}});let zm=0;const kon=ol.length;let dal=kon;const st=l=>{let x=0,y=0;for(let i=0;i<l[6].length;i+=2){x+=l[6][i];y+=l[6][i+1]}return[(l[6][0]+x)/2,(l[6][1]+y)/2]};LK.forEach((l,i)=>{if(nove[i]>=0)return;zm++;let b=null,e=1e9;for(const j of volne){const d=D(st(l),st(ol[j]));if(d<e){e=d;b=j}}if(b!=null){nove[i]=b;volne.delete(b)}else nove[i]=dal++});console.log('useky: stare',ol.length,'nove',LK.length,'zmenene',zm,'nepouzite',volne.size);const N=[];LK.forEach((l,i)=>N[nove[i]]=l);for(const j of volne)N[j]=[...ol[j].slice(0,2).map(()=>0),0,0,1,0,ol[j][6]];LK.length=0;for(const l of N)LK.push(l);for(const p of PT)p[3]=p[3].map(d=>nove[d>>1]*2+(d&1));const os=window.DATA.stan;console.log('zastavky rovnake',os.every((s,i)=>s[0]===ST[i][0]),os.length,ST.length)}
const data={dni:{prazd:PORD.prazd,so:PORD.so,ne:PORD.ne},datumy:DNI,den:DEN,gtfs:csv('feed_info')[0].feed_version,links:LK,ul:names,stan:ST,plat:PL,linky:LN,vzory:PT,prof:PF,por:BL,bg:BG};
fs.writeFileSync(OUT,'window.DATA='+JSON.stringify(data)+';');
const sz=k=>(JSON.stringify(data[k]).length/1e3|0)+'k';console.log('linky',LN.length,'vzory',PT.length,'profily',PF.length,'poradia',BL.length,'spoje',tl.length,'useky',LK.length,'uzly',nid.size,'stanice',ST.length,'MB',(fs.statSync(OUT).size/1e6).toFixed(2),Object.keys(data).filter(k=>typeof data[k]==='object').map(k=>k+':'+sz(k)).join(' '));
