// Simulácia zmeny: vozidlá, cestujúci, dispečerské zásahy. Beží v prehliadači aj v Node.
(function(G){'use strict';
const S=G.SIET,D=S.D,hyp=Math.hypot,min=Math.min,max=Math.max;
const MV=[15.5,16,19],TV=[6.5,6.5,7.5];
class Sim{
constructor(o){this.o=o;this.rs=(o.seed||1)>>>0;this.nastavRng();
 this.t0=o.od*60;this.t1=o.do*60;this.now=this.t0;const sz=S.zostav(o.uprav,o.den);Object.assign(this,{linky:sz.linky,vz:sz.vz.slice(),chyby:sz.chyby});
 this.zam=new Set((o.uprav&&o.uprav.vyluky)||[]);this.park=G.park(this.rng);if(o.stavy)for(const e of this.park)if(o.stavy[e.c]!==undefined)e.stav=o.stavy[e.c];if(o.servis)for(const e of this.park)if(o.servis.includes(e.c))e.kde='servis';this.limBus=[24,18,12][o.obt]+(o.viacBus||0);
 this.log=[];this.voz=[];this.ud=[];this.obs=new Map();this.obl=[];this.uid=1;this.hist=[];this.spokoj=88;this.sW=0;this.sN=0;this.sucet={pax:0,lost:0,dep:0,ok:0,sluz:0,plan:0,zas:0};this.fin=false;
 this.nastavPoc(o.pocasie==='premenlive'?'jasno':o.pocasie||'jasno');if(o.pocasie==='premenlive')this.planPocasia();
 const inSc=l=>!l.zrus&&(o.len==null||l.noc||l.m===o.len)&&(l.vl||l.noc||l.m===0||o.rozsah>=1&&l.m===1||o.rozsah>=2&&l.hlavna||o.rozsah>=3);
 this.akt=this.linky.map(inSc);for(const l of this.linky)l.st={pax:0,lost:0,lt:0,ct:0,mx:0,dep:0,ok:0,mesk:0,por:0,sluz:0,plan:0,ob:new Map(),hod:[],nez:0};
 this.linky.forEach(l=>{l.pol={obch:false,skrat:false}});
 this.por=sz.por.filter(p=>this.akt[p.li]).map((p,i)=>({i,c:p.c,li:p.li,t:p.t.map(t=>({...t,k:t.s+t.pr.reduce((a,b)=>a+b,0)*15})).filter(t=>t.k>this.t0&&t.s<this.t1+3600),ev:null})).filter(p=>p.t.length&&p.t[0].s<this.t1);this.por.forEach((p,i)=>p.i=i);
 this.dopytInit();this.pridel();
 const n=this.por.length;this.zdroje={dispecer:{n:'Dispečerské auto',k:n>200?3:2,v:[]},odtah:{n:'Odťahové vozidlo',k:n>200?3:2,v:[]},trolej:{n:'Čata trolejového vedenia',k:n>150?2:1,v:[]},kolaj:{n:'Čata koľajového zvršku',k:1,v:[]}};if(o.caty)for(const k in o.caty)this.zdroje[k].k+=o.caty[k];
 for(const p of this.por)this.zarad(p);if(this.zam.size)this.odsun();
 this.zapis('Zmena sa začala. Na linkách je '+this.por.length+' poradí.','info');if(this.mestoInit)this.mestoInit()}
zapis(txt,typ,x){this.log.push({t:this.now,txt,typ:typ||'info',...x});if(this.log.length>1500)this.log.shift()}
// ---------- dopyt
dopytInit(){this.dem=this.linky.map(l=>{const M=new Map();if(!this.akt[l.i])return M;for(const[k,v]of l.pary){const i=k/S.NS|0,j=k%S.NS;let n=M.get(i);if(!n)M.set(i,n={js:[],x:[],w:[],last:0,srv:0});n.js.push(j);n.x.push(v);n.w.push(0)}for(const n of M.values()){n.last=n.srv=this.now-150-this.rng()*200}return M});
 this.frek=this.linky.map(()=>new Array(32).fill(0));for(const p of this.por)for(const t of p.t)this.frek[p.li][min(31,t.s/3600|0)]++}
iv(li){const X=this.linky[li];if(X.nahr){let c=0;for(const v of this.voz)if(v.li===li&&v.st!=='koniec')c++;return X.nahr.T/max(1,c)}const h=min(31,this.now/3600|0),f=this.frek[li];return 7200/max(1,(f[h]+(f[h-1]||0))/(f[h-1]?2:1))}
dopln(li,st,n){const l=this.linky[li],dt=this.now-n.last;if(dt<=0)return;n.last=this.now;const f=this.fPoc<.9?1.08:1;for(let k=0;k<n.js.length;k++)n.w[k]+=S.intenzita(l,n.x[k],this.now,this.o.den)*S.smerny(st,n.js[k],this.now)*dt*f*(n.b||1)}
caka(li,st){const n=this.dem[li].get(st);if(!n)return 0;const l=this.linky[li],dt=max(0,this.now-n.last),f=this.fPoc<.9?1.08:1;return n.w.reduce((a,b,k)=>a+b+S.intenzita(l,n.x[k],this.now,this.o.den)*S.smerny(st,n.js[k],this.now)*dt*f*(n.b||1),0)}
nastavPoc(p){this.pocasie=p;this.fPoc={jasno:1,dazd:.95,sneh:.84,vietor:1,teplo:.97}[p]}
hodnot(sk,n,d,li,v){if(n<=0)return;if(d)this.strata(d,li,(100-sk)*n,v);const kb=this.now/600|0;let B=(this.strB=this.strB||[]).at(-1);if(!B||B.k!==kb){B={k:kb,n:0,d:{}};this.strB.push(B);if(this.strB.length>4)this.strB.shift()}B.n+=n;this.sW+=sk*n;this.sN+=n;const w=n/(n+(this.o.rozsah?4500:2200));this.spokoj+=(sk-this.spokoj)*w}
nastavRng(){this.rng=()=>{const s=this.rs=this.rs+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// ---------- pridelenie vozidiel
volne(m,k,ob){return this.park.filter(e=>e.kde==='depo'&&e.T.m===m&&(!k||e.T.k===k)&&(!ob||e.T.obo))}
pridel(){const f=e=>e.stav+this.rng()*25-(e.T.por>12?25:0);const byM=[0,1,2].map(m=>this.park.filter(e=>e.T.m===m).sort((a,b)=>f(b)-f(a)));
 const vel=l=>l.m===0?'k':l.vl?l.vl.k||'k':l.spicka>(l.m===1?56:52)?'k':l.spicka<24&&l.m===2?'m':'s';const pr=this.por.slice().sort((a,b)=>(this.linky[a.li].n==='3'?0:1)-(this.linky[b.li].n==='3'?0:1)||this.linky[b.li].spicka-this.linky[a.li].spicka);
 for(const p of pr){const l=this.linky[p.li],k=vel(l);const c=byM[l.m];let e=null;if(l.n==='3')e=c.find(e=>e.kde==='depo'&&e.T.obo);const sk={k:['k','s','m'],s:['s','k','m'],m:['m','s','k']}[k];for(const q of sk)if(!e)e=c.find(e=>e.kde==='depo'&&e.T.k===q);if(e){e.kde='linka';e.por_id=p.i;p.ev=e}}
 const z=this.o.zaloha||[3,3,6];this.zaloha=[];const ob=this.por.some(p=>this.obo(p))&&byM[0].find(e=>e.kde==='depo'&&e.T.obo);if(ob){ob.kde='zaloha';this.zaloha.push(ob)}for(const m of[0,1,2]){if(m===1&&this.o.rozsah<1&&this.o.typ!=='noc'||this.o.len!=null&&m!==2&&m!==this.o.len)continue;const vk=z[m]-Math.floor(z[m]/3);for(const e of byM[m].filter(e=>e.kde==='depo'&&e.T.k!=='m').sort((a,b)=>(a.T.k==='k'?0:1)-(b.T.k==='k'?0:1)).filter((e,i,A)=>e.T.k==='k'?i<vk:true).slice(0,z[m]-(m===0&&ob?1:0))){e.kde='zaloha';this.zaloha.push(e)}}}
// Južné mesto nemá slučku: treba obojsmerné vozidlo
obo(p){return p.obo??=p.t.some(t=>{const z=this.vz[t.z];return this.linky[p.li].m===0&&[z.st[0],z.st.at(-1)].some(s=>D.stan[s][0]==='Južné mesto')})}
hodi(p,e){return e.T.m!==this.linky[p.li].m?'Iná trakcia':this.obo(p)&&!e.T.obo?'Južné mesto nemá slučku, treba obojsmernú Škodu 30T':''}
vymenPred(p,e){const s=p.ev;if(s){s.kde='depo';s.por_id=null}if(this.zaloha.includes(e))this.zaloha.splice(this.zaloha.indexOf(e),1,...(s?[(s.kde='zaloha',s)]:[]));e.kde='linka';e.por_id=p.i;p.ev=e;const v=this.voz.find(v=>v.p===p);if(v)v.ev=e}
// ---------- plány a vozidlá
plan(t){const z=this.vz[t.z],c=S.casy(t.s,t.pr);return{path:z.path,cum:z.cum,z,stops:z.st.map((st,i)=>({st,s:z.s[i],t:c[i]}))}}
nove(p,ev){const v={id:this.uid++,p,ev,li:p.li,ti:0,st:'mimo',until:0,s:0,k:0,si:0,v:0,vn:0,mesk:0,pax:new Map(),n:0,x:0,y:0,a:0,dl:[p.li],plan:null,blok:0,nudz:0,vyk:{}};if(this.vodic)v.vod=this.vodic();this.voz.push(v);return v}
zarad(p){if(!p.ev)return;const v=this.nove(p,p.ev);const i=p.t.findIndex(t=>t.k>this.now);v.ti=i;const t=p.t[i];v.plan=this.plan(t);if(t.s>this.now){this.kZaciatku(v);return}
 const q=v.plan.stops;let a=0;while(a<q.length-2&&q[a+1].t<=this.now)a++;v.si=a+1;const u=min(1,max(0,(this.now-q[a].t)/(q[a+1].t-q[a].t)));v.s=q[a].s+(q[a+1].s-q[a].s)*u;v.st='ide';this.uk(v);this.rych(v,a);
 const l=this.linky[v.li],iv=this.iv(v.li);const dal=new Set(q.slice(a+1).map(x=>x.st));for(let i=0;i<=a;i++){const n=this.dem[v.li].get(q[i].st);if(n)for(let k=0;k<n.js.length;k++)if(dal.has(n.js[k])){const w=S.intenzita(l,n.x[k],this.now,this.o.den)*S.smerny(q[i].st,n.js[k],this.now)*iv;v.pax.set(n.js[k],(v.pax.get(n.js[k])||0)+w)}}let s=0;for(const x of v.pax.values())s+=x;const f=min(1,v.ev.T.kap*.95/(s||1));for(const[k,x]of v.pax)v.pax.set(k,x*f);v.n=s*f;v.zac=a+1;this.pocitaj(v,q.length-a-1);this.poz(v)}
pocCast(t,h){const z=this.vz[t.z];return t.x==null?(h?0:z.s.length):z.s.filter(x=>h?x>t.x:x<=t.x).length}
pocitaj(v,n){const c=v.p.t[v.ti];if(this.linky[v.li].pool&&c&&c.x!==undefined)n=this.pocCast(c,v.zac?1:0);const l=this.linky[v.li].st;l.plan+=n;this.sucet.plan+=n}
kZaciatku(v){const t=v.p.t[v.ti];v.plan=this.plan(t);const q=v.plan.stops;v.s=q[0].s;v.k=0;v.si=0;v.v=0;v.obch=false;const cak=t.s-this.now;v.st=cak>900?'mimo':'konecna';v.until=v.st==='mimo'?t.s-120:t.s;this.uk(v);this.poz(v);v.zac=0}
uk(v){const c=v.plan.cum;let k=min(v.k,v.plan.path.length-1);if(c[k]>v.s)k=0;while(k<v.plan.path.length-1&&c[k+1]<=v.s)k++;v.k=k}
poz(v){const p=S.bod(v.plan.path[v.k],v.s-v.plan.cum[v.k]);v.x=p[0];v.y=p[1];v.a=p[2]}
rych(v,a){const q=v.plan.stops,A=q[a],B=q[a+1],m=v.ev.T.m;if(!B)return;const d=B.s-A.s;let vn;if(B.volna)vn=TV[m];else{const T=max(15,B.t-A.t);vn=d/max(6,T-min(24,max(7,.26*T)))}v.vn=max(1.6,min(MV[m],vn))*(.93+this.rng()*.17)*(this.tempo?this.tempo(v):1)*(v.setri>this.now?.85:1)}
// ---------- spokojnosť: priemer celej zmeny a vplyv rozhodnutí, rovnaké číslo počas hry aj vo výsledku
strata(d,li,x,v){if(!(x>0))return;if(v&&v.zd){let b=null;for(const k in v.zd)if(!b||v.zd[k]>v.zd[b])b=k;if(b&&v.zd[b]>=120){const U=this.strU=this.strU||{};U[b]=(U[b]||0)+x}}const k=li??-1,o=(this.str=this.str||{}),q=o[d]=o[d]||{};q[k]=(q[k]||0)+x;const kb=this.now/600|0;let B=(this.strB=this.strB||[]).at(-1);if(!B||B.k!==kb){B={k:kb,n:0,d:{}};this.strB.push(B);if(this.strB.length>4)this.strB.shift()}const e=d+'|'+k;B.d[e]=(B.d[e]||0)+x}
spokojnost(){return max(0,min(100,(this.sW+4e4)/(this.sN+400)+(this.bon||0)))}
// rozhodnutie hráča zmení spokojnosť; rovnaké rozhodnutie sa počíta raz za 15 minút, spolu najviac +5 a −10 bodov
vplyv(b,txt,k){if(k){const z=this.vpl=this.vpl||{};if(z[k]>this.now-900)return 0;z[k]=this.now}this.bon=max(-10,min(5,(this.bon||0)+b));(this.rozh=this.rozh||[]).push({t:this.now,b,txt});if(this.rozh.length>300)this.rozh.shift();this.novyVpl={b,txt};return b}
// prečo spokojnosť klesá: body po dôvodoch a linkách, za celú zmenu alebo za posledných asi 30 minút
rozborSpok(ned){const m=new Map(),pr=(d,li,x)=>{const o=m.get(d)||{d,x:0,L:new Map()};o.x+=x;if(li>=0)o.L.set(li,(o.L.get(li)||0)+x);m.set(d,o)};let n=this.sN+400;if(ned){const T=(this.now/600|0)-3,A=(this.strB||[]).filter(b=>b.k>=T);n=A.reduce((a,b)=>a+b.n,0)||1;for(const b of A)for(const e in b.d){const[d,li]=e.split('|');pr(d,+li,b.d[e]/n)}}else{for(const d in this.str||{})for(const li in this.str[d])pr(d,+li,this.str[d][li]/n);let s=0;for(const o of m.values())s+=o.x;const z=100-(this.sW+4e4)/n-s;if(z>.3)pr('ine',-1,z)}return[...m.values()].map(o=>({d:o.d,x:o.x,L:[...o.L].sort((a,b)=>b[1]-a[1])})).sort((a,b)=>b.x-a.x)}
// kde vozidlo stratilo čas; vymaže sa, keď zasa ide načas
zdrz(v,d,s){if(s>0){const z=v.zd=v.zd||{};z[d]=(z[d]||0)+s}}
preco(v){return Object.entries(v.zd||{}).filter(x=>x[1]>=60).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([d,s])=>Math.round(s/60)+' min '+d).join(', ')}
// ---------- zastávka
obsluz(v){const q=v.plan.stops,s=q[v.si],konec=v.si>=q.length-1;let von=v.pax.get(s.st)||0;if(konec&&!v.presun){for(const[k,x]of v.pax)if(k!==s.st&&x>.3)this.spat(v,s.st,k,x);von=v.n;v.pax.clear();v.n=0}else{v.pax.delete(s.st);v.n=max(0,v.n-von)}
 if(von>0){const m=max(0,(this.now-s.t)/60);this.hodnot(max(0,100-m*4),von*.5,'mesk',v.li,v)}let dnu=0;const kap=v.ev.T.kap;
 if(!konec&&!v.expres&&!v.presun){const dal=new Set();for(let i=v.si+1;i<q.length;i++)dal.add(q[i].st);dal.delete(s.st);
  for(const li of v.dl){const n=this.dem[li].get(s.st);if(!n)continue;this.dopln(li,s.st,n);let ch=0;for(let k=0;k<n.js.length;k++)if(dal.has(n.js[k]))ch+=n.w[k];if(ch<=0)continue;const vol=max(0,kap-v.n),f=min(1,vol/ch);for(let k=0;k<n.js.length;k++)if(dal.has(n.js[k])){const w=n.w[k]*f;n.w[k]-=w;if(w>0)v.pax.set(n.js[k],(v.pax.get(n.js[k])||0)+w)}
   const b=ch*f;dnu+=b;v.n+=b;if(li!==v.li)this.linky[v.li].st.pax+=b;const l=this.linky[li].st;l.pax+=b;l.hod[this.now/1800|0]=(l.hod[this.now/1800|0]||0)+b;this.sucet.pax+=b;const navyse=max(0,(this.now-(s.t>n.srv+30?max(n.srv+this.iv(li),s.t):n.srv+this.iv(li)*1.25))/60);const pl=v.n/kap,sA=navyse*(l.oz&&l.oz.ok&&l.oz.do>this.now?2.5:5),sB=pl>.9?22:pl>.7?8:0,sC=min(100,sA+sB);this.hodnot(100-sC,b);if(sC>0){this.strata('cak',li,sC*b*sA/(sA+sB),v);this.strata('plne',li,sC*b*sB/(sA+sB))}n.srv=this.now;if((sB||f<1)&&this.plneZaz)this.plneZaz(li,s.st,v,pl,f<1?ch-b:0,sB*b);if(f<1){const z=ch-b;l.nez+=z;this.hodnot(35,z,'plne',li)}}}
 const l=this.linky[v.li].st;if(!v.presun){l.sluz++;this.sucet.sluz++}if(!konec){const k=s.st*2+(v.plan.z?v.plan.z.dir:0);const o=l.ob.get(k)||[0,0,0];o[0]+=v.n;o[1]+=kap;o[2]++;l.ob.set(k,o);l.mx=max(l.mx,v.n/kap)}return von+dnu}
// cestujúci, ktorí musia vystúpiť skôr, čakajú na ďalší spoj
spat(v,st,ciel,x){for(const li of v.dl){const n=this.dem[li].get(st);if(!n)continue;const k=n.js.indexOf(ciel);if(k>=0){n.w[k]+=x;this.hodnot(30,x,'vyst',v.li);return}}this.linky[v.li].st.lost+=x;this.sucet.lost+=x;this.hodnot(15,x,'vyst',v.li)}
vysyp(v){const q=v.plan.stops,st=q[max(0,v.si-1)].st;for(const[k,x]of v.pax)if(x>.3)this.spat(v,st,k,x);v.pax.clear();v.n=0}
odchod(v){const q=v.plan.stops,s=q[v.si],l=this.linky[v.li].st,m=this.now-s.t;v.mesk=m;if(m<60)v.zd=null;if(!v.presun){l.dep++;this.sucet.dep++;l.mesk+=max(0,m);if(m>=-75&&m<=180){l.ok++;this.sucet.ok++}}this.rych(v,v.si);v.si++;v.st='ide';if(v.expres&&m<45)v.expres=false}
prichod(v){const q=v.plan.stops,konec=v.si>=q.length-1;v.s=q[v.si].s;v.v=0;const n=this.obsluz(v),m=this.now-q[v.si].t;if(!v.presun)v.mesk=m;if(konec){this.koniecSpoja(v);return}
 let d=v.expres&&!n?3:min(75,7+n*(v.ev.T.k==='k'?.3:.42));if(v.n/v.ev.T.kap>.9)d+=8;if(d>35)this.zdrz(v,'nával v zastávkach',d-30);if(v.drz)this.zdrz(v,'čakanie na tvoj pokyn',v.drz*60);v.until=max(this.now+d,q[v.si].t-20);if(v.drz){v.until=max(v.until,this.now+v.drz*60);v.drz=0}v.st='zast'}
koniecSpoja(v){const p=v.p;if(v.presun){const pr=v.presun;v.presun=null;if(pr.spoj!==undefined){v.ti=pr.spoj;const L=this.linky[v.li];if(!L.pool&&!p.t[v.ti]){if(!(v.vrat&&this.vratPoradie(v)))this.doDepa(v);return}if(L.pool){const c=this.castSpoja(L,pr.st,pr.dir);if(!c){this.doDepa(v);return}p.t.length=v.ti;p.t.push(c.t);pr.m=c.i}const t=p.t[v.ti];t.odj=1;v.plan=this.plan(t);v.si=pr.m;v.s=v.plan.stops[pr.m].s;v.k=0;this.uk(v);v.pax.clear();v.n=0;v.zac=pr.m;this.pocitaj(v,v.plan.stops.length);v.st='zast';this.obsluz(v);v.until=max(this.now+15,v.plan.stops[pr.m].t);if(v.until-this.now>60)v.odst=v.until-8;return}}
 if(v.otoc){const o=v.otoc;v.otoc=null;v.plan=o.plan;v.presun=o;v.si=1;v.s=o.plan.stops[0].s;v.k=0;this.uk(v);v.vn=TV[v.ev.T.m];v.st='ide';return}
 v.ti++;if(p.cyk){const a=p.t[v.ti-1];if(!p.konci&&!(p.kol&&v.ti>=p.kol)&&this.now<this.t1){const z=p.cyk[v.ti%p.cyk.length];p.t.push({...z,s:max(this.now+60,a.k+90)});p.t.at(-1).k=p.t.at(-1).s+z.pr.reduce((x,y)=>x+y,0)*15}}
 if(v.vrat&&this.vratPoradie(v))return;const L=this.linky[v.li];if(L.pool&&!p.docas&&!v.stiahni){const c=this.now<(v.dok??1e9)-300?this.castSpoja(L,v.plan.stops.at(-1).st,null):null;p.t.length=v.ti;if(c)p.t.push(c.t)}
 if(v.stiahni||v.ti>=p.t.length){this.doDepa(v);return}this.dalsi(v)}
dalsi(v){if(v.drz)this.zdrz(v,'čakanie na tvoj pokyn',v.drz*60);const p=v.p,t=p.t[v.ti];if(this.now>t.s+90){v.plan=this.plan(t);const q=v.plan.stops;v.s=q[0].s;v.k=0;v.si=0;this.uk(v);v.st='konecna';v.until=this.now+75;v.zac=0;v.obch=false}else{this.kZaciatku(v);if(v.st==='konecna')v.until=max(t.s,this.now+50)}if(v.drz){v.until=max(v.until,this.now+v.drz*60);v.drz=0}if(this.prestavka)this.prestavka(v)}
doDepa(v){v.st='koniec';const e=v.ev;if(v.p.docas||v.stiahni||v.doZal){e.kde=e.stav<35?'servis':'zaloha';if(e.kde==='zaloha'&&!this.zaloha.includes(e))this.zaloha.push(e)}else e.kde='depo';e.por_id=null}
// ---------- prekážky
prek(link,o){const a=this.obs.get(link)||[];a.push(o);this.obs.set(link,a);o.link=link}
zrusPrek(id){for(const[k,a]of this.obs){const b=a.filter(o=>o.id!==id);if(b.length)this.obs.set(k,b);else this.obs.delete(k)}this.obl=this.obl.filter(o=>o.id!==id)}
// vzdialenosť po prekážku na úseku d od miesta off, alebo null; 0 rýchlosť = blokované
naUseku(d,m){const li=d>>1;if(this.zam.has(li))return{off:0,v:0,id:-1};const a=this.obs.get(li);if(!a)return null;let b=null;for(const o of a){if(!(o.mask&(1<<m))||o.smer&&o.smer!==(d&1?2:1))continue;const off=o.off==null?0:d&1?S.dlz(d)-o.off:o.off;if(!b||(o.v===0&&(b.v>0||off<b.off)))b={off,v:o.v,id:o.id}}return b}
blok(v){return d=>{const o=this.naUseku(d,v.ev.T.m);return!!o&&o.v===0}}
kde1(v){const d=v.plan.path[v.k];return{d,off:v.s-v.plan.cum[v.k]}}
// ---------- krok 1 s
krok(){if(this.fin)return;this.now++;const occ=this.occ=new Map();for(const v of this.voz){if(v.st==='koniec'||v.st==='mimo'||v.st==='konecna'||v.ev.T.m!==0||v.st==='nahrad'||v.odst>this.now)continue;const d=v.plan.path[v.k],a=occ.get(d);if(a)a.push(v);else occ.set(d,[v])}
 for(const v of this.voz)if(v.st!=='koniec')this.vozKrok(v);this.udKrok();if(this.now%20===0&&this.spravyKrok)this.spravyKrok();if(this.now%10===0&&this.prevadzkaKrok)this.prevadzkaKrok();
 if(this.now%60===0){this.zaznam();const s=this.sucet;this.hist.push([this.now,this.ziva().toc,this.spokojnost()]);this.voz=this.voz.filter(v=>v.st!=='koniec')}
 if(this.now%300===0)this.opust();if(this.now>=this.t1){this.zaver();this.fin=true;this.zapis('Koniec zmeny.','info')}}
opust(){for(const l of this.linky){if(!this.akt[l.i])continue;const iv=this.iv(l.i);if(iv>3500)continue;for(const[st,n]of this.dem[l.i]){const d=this.now-n.srv;if(d<iv*2.2+240)continue;this.dopln(l.i,st,n);let x=0;for(let k=0;k<n.w.length;k++){const w=n.w[k]*.22;n.w[k]-=w;x+=w}l.st.lost+=x;this.sucet.lost+=x;this.hodnot(this.maOznam&&this.maOznam(l.i)?40:5,x,'vzdali',l.i)}}}
vozKrok(v){const T=v.ev.T,m=T.m;v.ev.h+=1/3600;v.blok&&v.blokOd||(v.blokOd=0);
 if(v.st==='ide'||v.st==='zast'){const l=this.linky[v.li].st;l.lt+=v.n;l.ct+=T.kap}
 switch(v.st){
 case'mimo':if(this.now>=v.until){if(v.dep){v.dep=0;this.dalsi(v)}else{v.st='konecna';v.until=v.p.t[v.ti].s}}return;
 case'konecna':if(this.now>=v.until&&!v.stoj){if(v.vynech){v.vynech=0;if(!(v.vrat&&this.vratPoradie(v)))this.doDepa(v);return}const z=v.plan.stops,o=v.p.t[v.ti];if(o)o.odj=1;this.pocitaj(v,z.length);this.obsluz(v);this.odchod(v)}return;
 case'zast':if(this.now>=v.until&&!v.stoj&&!(v.cakaj&&this.cakajPripoj(v)))this.odchod(v);return;
 case'porucha':case'nahrad':return}
 if(v.stoj){v.v=0;return}
 let c=v.vn*this.fPoc;const dl=this.now-(v.plan.stops[v.si].t),neskoro=v.mesk>40;if(neskoro)c*=v.dobehni>this.now?1.3:1.13;if(v.n/T.kap>.92)c*=.95;c=min(c,MV[m]);let duv=0;const c0=c;if(this.fPoc<1)this.zdrz(v,'počasie',1-this.fPoc);
 for(const o of this.obl)if(o.mask&(1<<m)&&hyp(v.x-o.x,v.y-o.y)<o.r&&!(o.ele&&T.ag)){if(o.v===0){c=0;duv=o.id}else c*=o.v}
 if(c>0&&this.sem&&this.sem.length)c=min(MV[m],this.semRych(v,c,c0));const cum=v.plan.cum,P=v.plan.path;let zv=1e9;
 if(this.obs.size||this.zam.size)for(let k=v.k;k<P.length&&cum[k]-v.s<45;k++){const o=this.naUseku(P[k],m);if(!o)continue;const g=cum[k]+o.off-v.s;if(o.v===0){if(g>-2||k>v.k&&o.off===0){if(g-(k===v.k?14:8)<zv){zv=max(0,g-(k===v.k?14:8));duv=o.id}}}else if(k===v.k)c=min(c,o.v)}
 if(m===0)for(let k=v.k;k<P.length&&cum[k]-v.s<75;k++){const a=this.occ.get(P[k]);if(!a)continue;for(const w of a){if(w===v)continue;const ws=cum[k]+w.s-w.plan.cum[w.k],g=ws-v.s;if(g<0||g===0&&w.id>v.id)continue;const z=max(0,g-w.ev.T.dl-6);if(z<zv){zv=z;if(z<1)duv=w.blok||(w.st==='porucha'?-w.id:0)}}}
 if(c>0&&c<c0*.8&&zv>c)this.zdrz(v,'prejazd krokom',1-c/c0);const kr=min(c,zv);v.v=kr;if(kr<.05){if(!v.blokOd)v.blokOd=this.now;if(duv)v.blok=duv}else{v.blokOd=0;v.blok=0}
 v.s+=kr;while(v.k<P.length-1&&cum[v.k+1]<=v.s)v.k++;v.ev.km=(v.ev.km||0)+kr/1000;const b=v.plan.stops[v.si];if(v.s>=b.s){v.s=b.s;this.uk(v);this.poz(v);this.prichod(v);return}
 this.poz(v);if(!v.presun){const now=this.now;if(now%30===0)v.mesk=max(v.mesk,dl)}
 const pol=this.linky[v.li].pol;if((pol.obch||pol.skrat||pol.odklon!=null)&&!v.presun&&(this.now+v.id)%6===0){const r=this.preSebou(v,this.zam.size||pol.odklon!=null||pol.kde!=null?9000:2500);if(r!=null){let ok=false;if(pol.skrat&&this.zam.size)this.delena(this.linky[v.li]);if(pol.obch&&(v.skus||0)<this.now)ok=this.obchadzka(v,true)===true;if(pol.odklon!=null&&!v.odkl&&(v.skus||0)<this.now){const x=this.odklon(v,pol.odklon,true);ok=x===true||x==='Ešte nie je pri odbočke';if(!ok&&r-v.s<2500)ok=this.skrat(v,true)===true||this.obchadzka(v,true)===true}if(!ok&&pol.skrat&&(v.skus||0)<this.now){const T=pol.kde!=null&&v.plan.stops.slice(v.si).some(s=>s.st===pol.kde)?this.otocky(v,9).find(o=>o.st===pol.kde):null;ok=T?this.skrat(v,true,T)===true:pol.kde!=null&&r-v.s>2500?false:this.skrat(v,true)===true}if(!ok&&(v.skus||0)<this.now)v.skus=this.now+45}}}
// prvá blokovaná poloha na pláne do vzdialenosti
preSebou(v,dal){const c=v.plan.cum,P=v.plan.path,m=v.ev.T.m;for(let k=v.k;k<P.length&&c[k]-v.s<dal;k++){const o=this.naUseku(P[k],m);if(o&&o.v===0&&(k>v.k||c[k]+o.off>v.s-2))return c[k]+o.off}return null}
// ---------- zásahy
obchadzka(v,ticho){if(!v.plan||v.presun||v.st==='mimo'||v.st==='porucha')return'Teraz sa nedá';const b=this.preSebou(v,1e9);if(b==null)return'Na trase nič neprekáža';const m=v.ev.T.m,bit=S.okBit(m,v.ev.T.ag),n=m?1:0,q=v.plan.stops,bl=this.blok(v);let{d,off}=this.kde1(v);const o0=this.naUseku(d,m);if(o0&&o0.v===0&&o0.off>=off-2)return'Vozidlo už nemá kam odbočiť';
 const zac=v.st==='ide'?v.si:v.si+1,s0=off;let bi=zac;while(bi<q.length&&q[bi].s<b)bi++;let path,stops,vyn;
 // hľadá najneskoršiu zastávku pred prekážkou, z ktorej sa dá prekážka obísť
 const skus=c=>{path=[d];stops=[];vyn=[];if(v.st!=='ide')stops.push({...q[v.si],s:off});let cur=d,co=off,A=v.s;for(let i=zac;i<q.length;i++){if(i>c&&i<bi){vyn.push(q[i].st);continue}const st=q[i].st,d0=this.dNa(v.plan,q[i].s),pr=q[i].s-A;let zm=vyn.length>0,r=null;const ci=new Map();if(!bl(d0.d))ci.set(d0.d,d0.off);if(ci.size&&!(i===bi))r=S.trasa(m,cur,co,ci,pr+350,bl,bit);if(!r){zm=true;for(const[x,y]of S.cieleSt(st,m))if(!bl(x))ci.set(x,y);if(ci.size)r=S.trasa(m,cur,co,ci,max(pr*2.2,pr+(m?2500:4200)),bl,bit)}
   if(!r){if(i<bi||i-bi>9)return false;vyn.push(st);continue}for(const x of r.p.slice(1))path.push(x);cur=r.p.at(-1);co=ci.get(cur)??d0.off;stops.push({st,t:q[i].t,s:S.cumul(path)[path.length-1]+co,volna:zm||undefined});A=q[i].s}
  return stops.length>0&&stops.at(-1).st===q.at(-1).st&&path.length>1};
 let ok=false;for(let c=bi-1;c>=zac-1&&c>=bi-9&&!ok;c--)ok=skus(c);if(!ok)return'Obchádzka neexistuje';
 for(const st of vyn){const x=v.pax.get(st);if(x){v.pax.delete(st);v.n-=x;const naj=stops.at(-1).st;v.pax.set(naj,(v.pax.get(naj)||0)+x);v.n+=x;this.hodnot(45,x,'vynech',v.li)}}
 const l=this.linky[v.li].st;v.plan={path,cum:S.cumul(path),z:v.plan.z,stops,obch:true};v.k=0;v.s=s0;v.si=0;if(v.st==='ide')v.vn=TV[m];v.obch=true;v.blok=0;this.uk(v);v.vyn=vyn;if(!ticho)this.zapis(this.meno(v)+' ide obchádzkou'+(vyn.length?', vynechá '+vyn.slice(0,4).map(s=>D.stan[s][0]).join(', ')+(vyn.length>4?' a ďalšie':''):'')+'.','akcia',{voz:v.id});return true}
dNa(pl,s){let k=0;while(k<pl.path.length-1&&pl.cum[k+1]<=s)k++;return{d:pl.path[k],off:s-pl.cum[k]}}
// pri plánovanej výluke je pred ňou provizórny prejazd, na ktorom obojsmerná električka zmení smer
predVylukou(v,b){const P=v.plan.path,c=v.plan.cum;for(let k=v.k;k<P.length&&c[k]<=b+1;k++)if(this.zam.has(P[k]>>1))return true;return false}
// linky dotknuté plánovanou výlukou
vylLinky(){return this.vylL??=this.linky.filter(l=>this.akt[l.i]&&!l.nahr&&this.por.some(p=>p.li===l.i&&p.t.some(t=>this.vz[t.z].path.some(d=>this.zam.has(d>>1))))).map(l=>l.i)}
// vozidlá, ktoré by zmenu začali v zatvorenom úseku alebo tesne pred ním, začnú o zastávku skôr, aby sa ešte stihli otočiť
odsun(){for(const v of this.voz){if(v.st!=='ide'&&v.st!=='zast')continue;const P=v.plan.path,c=v.plan.cum,q=v.plan.stops;let k=v.k;while(k<P.length&&!this.zam.has(P[k]>>1))k++;if(k>=P.length)continue;while(k>0&&this.zam.has(P[k-1]>>1))k--;let j=-1;while(j+1<q.length&&q[j+1].s<c[k])j++;if(j<0||v.si<j||v.st==='ide'&&v.si<=j)continue;j=max(0,j-1);v.si=j;v.s=q[j].s;v.k=0;v.st='zast';v.until=this.now+20;v.blok=0;v.blokOd=0;this.uk(v);this.poz(v)}}
// delená prevádzka linky s obojsmernými vozidlami: každý spoj má časť pred výlukou (h0) a za ňou (h1), voľné časti si vozidlá berú podľa času
delena(l){if(l.pool||!this.vylLinky().includes(l.i))return;const ps=this.por.filter(p=>p.li===l.i&&!p.docas);if(!ps.length||!ps.every(p=>this.obo(p)))return;l.pool=ps.flatMap(p=>p.t).sort((a,b)=>a.s-b.s);
 for(const t of l.pool){const z=this.vz[t.z],k=z.path.findIndex(d=>this.zam.has(d>>1));t.x=k<0?null:z.cum[k]}
 for(const v of this.voz){if(v.li!==l.i||v.st==='koniec'||!v.p.t[v.ti])continue;const t=v.p.t[v.ti];v.dok=v.p.t.at(-1).k;if(t.x==null||v.st==='mimo'||v.st==='konecna'||v.s<t.x)t.h0=1;else t.h1=1}}
// najbližšia voľná časť spoja: z konečnej (dir==null) alebo zo zastávky pri výluke v danom smere
castSpoja(l,st,dir){let n=null,nc=1e9,ni=0;for(const t of l.pool){const z=this.vz[t.z];let i=0,c=t.s;if(dir==null){if(t.h0||z.st[0]!==st||c<this.now+40)continue}else{if(t.h1||t.x==null||z.dir!==dir)continue;i=z.st.indexOf(st);if(i<0||z.s[i]<t.x)continue;for(let j=0;j<i;j++)c+=t.pr[j]*15;if(c<this.now+10)continue}if(c<nc){n=t;nc=c;ni=i}}if(!n)return null;n[dir==null?'h0':'h1']=1;return{t:n,i:ni}}
// možnosti skrátenia: zastávky pred prekážkou, odkiaľ sa dá otočiť na ďalší spoj
otocky(v,lim){const o=[],p=v.p,L=this.linky[v.li],nt=L.pool?L.pool.find(t=>t.x!=null&&this.vz[t.z].dir!==v.plan.z.dir):p.t[v.ti+1];if(v.presun||v.otoc||v.st==='mimo'||v.st==='konecna'||v.st==='porucha')return o;const q=v.plan.stops,b=this.preSebou(v,1e9),m=v.ev.T.m,bl=this.blok(v),z=nt&&this.vz[nt.z],prov=v.ev.T.obo&&b!=null&&this.predVylukou(v,b);let po=v.st==='ide'?(prov&&v.si>0?v.si-1:v.si):v.si+1;for(let k=q.length-2;k>=po&&o.length<lim;k--){if(b!=null&&q[k].s>b-10)continue;const a=this.dNa(v.plan,q[k].s);if(!nt){if(prov){o.push({k,st:q[k].st,konci:1});break}continue}const A=D.stan[q[k].st];
  for(let j=0;j<z.st.length-1;j++){const B=D.stan[z.st[j]];if(z.st[j]!==q[k].st&&hyp(A[1]-B[1],A[2]-B[2])>260)continue;const c=this.dNa(z,z.s[j]);if(bl(c.d))continue;if(prov){o.push({k,st:q[k].st,m:j,r:{c:0,p:[c.d]},a:{d:c.d,off:c.off},c});break}const r=S.trasa(m,a.d,a.off,new Map([[c.d,c.off]]),1700,bl,S.okBit(m,v.ev.T.ag));if(r){o.push({k,st:q[k].st,m:j,r,a,c});break}}}return o}
skrat(v,ticho,ot){ot=ot||this.otocky(v,1)[0];if(!ot)return'Pred prekážkou sa nedá otočiť';const q=v.plan.stops;if(ot.k<v.si&&v.st==='ide'){v.si=ot.k;v.s=q[ot.k].s;v.k=0;v.blok=0;v.blokOd=0;this.uk(v);this.poz(v)}if(ot.konci){v.plan={...v.plan,stops:q.slice(0,ot.k+1)};if(!ticho)this.zapis(this.meno(v)+' skončí v zastávke '+D.stan[ot.st][0]+'.','akcia',{voz:v.id});return true}const cum=S.cumul(ot.r.p);const nz=this.linky[v.li].pool?null:v.p.t[v.ti+1].z;v.otoc={spoj:v.ti+1,m:ot.m,st:ot.st,dir:v.plan.z?1-v.plan.z.dir:0,plan:{path:ot.r.p,cum,stops:[{st:ot.st,s:ot.a.off,t:0},{st:nz==null?ot.st:this.vz[nz].st[ot.m],s:cum[ot.r.p.length-1]+ot.c.off,t:0}]}};v.plan={...v.plan,stops:q.slice(0,ot.k+1)};if(!ticho)this.zapis(this.meno(v)+' skracuje spoj do zastávky '+D.stan[ot.st][0]+'.','akcia',{voz:v.id});return true}
drz(v,minut){this.vplyv(minut>3?-.2:-.1,'Cestujúci vo vozidle čakajú','drz'+v.id);if(v.st==='zast'||v.st==='konecna')v.until=max(v.until,this.now)+minut*60;else v.drz=minut;this.zapis(this.meno(v)+' počká '+minut+' min '+(v.st==='ide'?'na najbližšej zastávke':'na mieste')+'.','akcia',{voz:v.id})}
stiahniLinku(li){let n=0;for(const v of this.voz){if(v.li!==li||v.st==='koniec')continue;v.stiahni=true;n++;const p=v.p;p.t.forEach((t,i)=>{if(i>v.ti)t.vyn=1});if(v.st==='konecna'||v.st==='mimo')this.doDepa(v)}for(const p of this.por)if(p.li===li)p.zrus=true;this.linky[li].stiah=true;this.zapis('Linka '+this.linky[li].n+' sa ruší do konca zmeny, '+n+' vozidiel ide do zálohy.','akcia')}
stiahni(v){this.vplyv(-.2,'Vozidlo chýba na linke','sti'+v.id);v.stiahni=true;this.zapis(this.meno(v)+' po dojazde na konečnú zatiahne do vozovne.','akcia',{voz:v.id})}
meno(v){const l=this.linky[v.li];return'Linka '+l.n+' ('+v.ev.c+')'}
// čas presunu z vozovne po bod
presunCas(ev,x,y){const dp=D.stan.find(s=>s[0]===G.DEPA[ev.T.depo]);return 150+hyp(dp[1]-x,dp[2]-y)*1.35/8.5}
// záloha prevezme poradie; pokračuje najbližším stihnuteľným spojom
nasad(p,ev,ticho,docasne){const nh=this.hodi(p,ev);if(nh)return nh;const st=this.voz.find(v=>v.p===p&&v.st!=='koniec');let i=st?max(0,st.ti):p.t.findIndex(t=>t.k>this.now);if(i<0)i=p.t.length;let c=0;const L=this.linky[p.li];if(L.pool&&!p.docas){p.t.length=min(p.t.length,st?st.ti+1:i);i=p.t.length;const t=L.pool.find(t=>!t.h0&&t.s+240>=this.now+this.presunCas(ev,D.stan[this.vz[t.z].st[0]][1],D.stan[this.vz[t.z].st[0]][2]));if(t){t.h0=1;p.t.push(t)}}for(;i<p.t.length;i++){const t=p.t[i],a=D.stan[this.vz[t.z].st[0]];c=this.presunCas(ev,a[1],a[2]);if(t.s+240>=this.now+c)break}if(i>=p.t.length)return'Poradiu už nezostáva spoj, ktorý by záloha stihla';
 this.zaloha=this.zaloha.filter(e=>e!==ev);ev.kde='linka';ev.por_id=p.i;const v=this.nove(p,ev);v.ti=i;v.st='mimo';v.dep=1;v.until=this.now+c;p.ev=ev;p.bez=false;if(st){st.nahr=v.id;if(docasne)st.vrat={p,id:v.id};else{st.vrat=null;st.stiahni=true}if(st.st==='konecna'&&i===st.ti)st.vynech=1;st.p={...p,t:p.t.slice(0,st.ti+1),vyr:1}}
 const od=p.t[i];if(!ticho)this.zapis('Záloha '+ev.c+' ('+ev.T.t+') prevezme poradie '+this.linky[p.li].n+'/'+p.c+(st?' za '+st.ev.c+(docasne?' dočasne':''):'')+' od '+hm(max(od.s,this.now+c))+' zo zastávky '+D.stan[this.vz[od.z].st[0]][0]+'.','akcia');return true}
docas(li,cyk,ev,nazov,dl,posun){const a=D.stan[this.vz[cyk[0].z].st[0]],c=this.presunCas(ev,a[1],a[2])+(posun||0);this.zaloha=this.zaloha.filter(e=>e!==ev);ev.kde='linka';const p={i:this.por.length,c:nazov,li,docas:true,ev,cyk,t:[]};const s=Math.ceil((this.now+c)/15)*15;p.t.push({...cyk[0],s,k:s+cyk[0].pr.reduce((x,y)=>x+y,0)*15});this.por.push(p);ev.por_id=p.i;const v=this.nove(p,ev);v.dl=dl||[li];v.st='mimo';v.until=s-60;v.plan=this.plan(p.t[0]);return p}
posila(li,dir,ev,kol){const l=this.linky[li],h=l.hl[dir]!=null?[l.hl[dir],l.hl[1-dir]]:[l.hl[1-dir]];const cyk=h.filter(x=>x!=null).map(z=>({z,pr:this.profZ(z,l.m)}));const p=this.docas(li,cyk,ev,'P'+(this.pc=(this.pc||0)+1));p.konci=false;p.kol=min(kol||2,cyk.length);this.zapis('Posila na linke '+l.n+': '+ev.c+' vyráža zo zastávky '+D.stan[this.vz[cyk[0].z].st[0]][0]+' o '+hm(p.t[0].s)+'.','akcia');return p}
profZ(z,m){for(const p of this.por)for(const t of p.t)if(t.z===z)return t.pr;return S.profil(m,this.vz[z])}
ziva(li){const s=li==null?this.sucet:this.linky[li].st;let d=s.dep,b=0;for(const v of this.voz){if(li!=null&&v.li!==li||!v.plan||v.presun||v.st==='mimo'||v.st==='koniec')continue;const q=v.plan.stops;for(let i=v.si;i<q.length&&q[i].t<this.now-180;i++){d++;b++}}return{toc:d?s.ok/d*100:100,po:b}}
obZiva(){let p=this.sucet.plan;for(const v of this.voz)if(v.plan&&!v.presun&&v.st!=='mimo'&&v.st!=='konecna'&&v.st!=='koniec')p-=v.plan.stops.slice(v.si).filter(x=>x.t>this.now-60).length;return p>0?min(100,this.sucet.sluz/p*100):100}
zaver(){const z=this.ziva();for(const l of this.linky)if(l.pool)for(const t of l.pool)for(const h of[0,1]){if(t['h'+h]||t.s<this.t0||t.s>this.t1-240)continue;const n=this.pocCast(t,h)*this.vahaN(l.i);l.st.plan+=n;this.sucet.plan+=n;if(!h)l.st.nezr=(l.st.nezr||0)+1}this.sucet.dep+=z.po;for(const v of this.voz)if(v.plan&&!v.presun&&v.st!=='mimo'&&v.st!=='konecna'&&v.st!=='koniec'){const n=v.plan.stops.slice(v.si).filter(x=>x.t>this.now-60).length;this.sucet.plan-=n;this.linky[v.li].st.plan-=n}
for(const p of this.por){if(p.docas)continue;const v=this.voz.find(v=>v.p===p&&v.st!=='koniec');p.t.forEach((t,i)=>{if(t.poc||t.odj||t.s<this.t0||t.s>this.t1-240)return;if(!v||v.ti<i||v.ti===i&&v.presun){const n=this.vz[t.z].st.length*this.vahaN(p.li),l=this.linky[p.li].st;l.plan+=n;this.sucet.plan+=n;l.nezr=(l.nezr||0)+1;if(v)l.nezM=(l.nezM||0)+1}})}for(const v of this.voz)if(v.plan&&!v.presun&&v.st!=='konecna'&&v.st!=='mimo'&&v.st!=='koniec'&&v.blokOd&&this.now-v.blokOd>300)this.sucet.zas++}
vysledok(){const s=this.sucet;const toc=s.dep?s.ok/s.dep*100:0,sp=this.spokojnost(),ob=s.plan?min(100,s.sluz/s.plan*100):0;const pen=this.pokutaR?this.pokutaR():0,body=max(0,Math.round(toc*.35+sp*.3+max(0,100-(100-ob)*1.6)*.35)-pen);return{pen,toc,sp,ob,pax:s.pax,lost:s.lost,body,zn:body>=92?'Výborne':body>=84?'Chválitebne':body>=74?'Dobre':body>=62?'Dostatočne':'Nedostatočne',hv:body>=92?5:body>=84?4:body>=74?3:body>=62?2:1}}
}
const hm=t=>{t=Math.floor(t/60);return((t/60|0)%24)+':'+String(t%60).padStart(2,'0')};
G.hm=hm;G.Sim=Sim;
})(typeof window!=='undefined'?window:globalThis);
