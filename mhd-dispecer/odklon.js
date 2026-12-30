// Odklon linky na inú konečnú: po trati inej linky ku skutočnej otočke a späť na vlastnú trasu za prekážkou. Rozširuje triedu Sim.
(function(G){'use strict';
const S=G.SIET,D=S.D,P=G.Sim.prototype,max=Math.max,N=i=>D.stan[i][0];
const hrana=(z,s)=>{let k=0;while(k<z.path.length-1&&z.cum[k+1]<=s)k++;return{k,d:z.path[k],off:s-z.cum[k]}};
const cista=(z,s,bl)=>{const h=hrana(z,s),n=z.path.length-1;for(let k=h.k;k<=n;k++)if(bl(z.path[k],k===h.k?h.off:undefined,k===n?z.s.at(-1)-z.cum[k]:undefined))return false;return true};
// skutočné trasy podľa trakcie, bez výjazdov z vozovne
const TR=[0,1].map(m=>S.Z.filter(z=>D.linky[z.li][1]===m&&z.st.length>3&&![z.st[0],z.st.at(-1)].some(s=>/^Depo /.test(N(s)))));
// otočenie pri tuneli: herná konečná na oboch jeho koncoch pre všetky električky
const TUN=G.TUNEL=['Kapucínska','Kráľovské údolie'].map(n=>D.stan.findIndex(x=>x[0]===n));{const V=new Set();for(const z of TR[0].slice())for(const TU of TUN){const i=z.st.indexOf(TU);if(i<2||i>z.st.length-2)continue;const k=hrana(z,z.s[i]).k,c=z.li+'|'+z.path.slice(0,k+1).join();if(V.has(c))continue;V.add(c);TR[0].push({...z,st:z.st.slice(0,i+1),s:z.s.slice(0,i+1),path:z.path.slice(0,k+1),cum:z.cum.slice(0,k+2)})}}
// všetky odklony pre vozidlo; T obmedzí hľadanie na jednu konečnú
P.odklony=function(v,T){const m=v.ev.T.m,O=new Map();if(m>1||!v.plan||v.presun||v.odkl||v.otoc||v.p.docas||this.linky[v.li].pool||v.st!=='ide'&&v.st!=='zast'&&v.st!=='konecna')return[];const b=this.preSebou(v,1e9);if(b==null)return[];
 // na hrane rozhoduje aj poloha: prekážka za poslednou zastávkou nevadí
 const bl=(d,od=-1e9,po=1e9)=>{const o=this.naUseku(d,m);return!!o&&o.v===0&&(o.id===-1||o.off>od-2&&o.off<po+10)},bit=S.okBit(m,v.ev.T.ag),q=v.plan.stops,zac=v.st==='ide'?v.si:v.si+1,cur=hrana(v.plan,v.s);let bi=zac;while(bi<q.length&&q[bi].s<b-10)bi++;const nt=v.p.t[v.ti+1],z=nt&&this.vz[nt.z];if(!z)return[];
 for(let i=bi-1;i>=zac&&i>=bi-12;i--){const a=hrana(v.plan,q[i].s);if(v.plan.path.slice(cur.k,a.k+1).some((d,k)=>k&&bl(d)))continue;
  for(const W of TR[m]){const e=W.st.at(-1);if(T!=null&&e!==T||O.has(e)||e===q.at(-1).st)continue;const j=W.st.indexOf(q[i].st);if(j<0||j>W.st.length-2)continue;const w=hrana(W,W.s[j]);if(w.d!==a.d||!cista(W,W.s[j],bl))continue;
   const s=this.spatNaTrat(m,W,z,bl,bit);if(s)O.set(e,{T:e,i,j,W,...s,odb:q[i].st,vl:this.linky[W.li]})}}
 return[...O.values()]};
// návrat: z otočky po trase inej linky (alebo priamo) na najbližšiu voľnú zastávku ďalšieho spoja
P.spatNaTrat=function(m,W,z,bl,bit){const T=W.st.at(-1),k=hrana(W,W.s.at(-1));let naj=null;const skus=(R,g)=>{const c=hrana(R,R.s[g]);if(bl(c.d,c.off))return;// v otočke prejde na odchodové nástupište rovnako ako na bežnej konečnej
  const x=S.bod(k.d,k.off),y=S.bod(c.d,c.off);if(Math.hypot(x[0]-y[0],x[1]-y[1])>400)return;const r={c:c.d===k.d?0:360,p:[c.d],o:c.off};for(let h=g;h<R.st.length;h++){const J=z.st.indexOf(R.st[h]);if(J<0||J>z.st.length-2||hrana(z,z.s[J]).d!==hrana(R,R.s[h]).d)continue;const A=hrana(R,R.s[g]).k,B=hrana(R,R.s[h]).k;if(R.path.slice(A,B+1).some((d,k)=>bl(d,k?undefined:c.off)))return;if(!cista(z,z.s[J],bl))continue;const dl=r.c+R.s[h]-R.s[g];if(!naj||J<naj.J||J===naj.J&&dl<naj.dl)naj={R,g,h,J,r,dl};return}};
 for(const R of TR[m]){const g=R.st.indexOf(T);if(g>=0&&g<R.st.length-1)skus(R,g)}{const g=z.st.indexOf(T);if(g>=0)skus(z,g)}return naj};
P.odklon=function(v,T,ticho){const o=this.odklony(v,T)[0];if(!o)return'Na túto konečnú sa už nedá odbočiť';if(ticho&&o.i>v.si+1)return'Ešte nie je pri odbočke';const m=v.ev.T.m,q=v.plan.stops,cur=hrana(v.plan,v.s),a=hrana(v.plan,q[o.i].s),w=hrana(o.W,o.W.s[o.j]),zac=v.st==='ide'?v.si:v.si+1,z0=v.plan.z;
 // cesta tam
 const path=v.plan.path.slice(cur.k,a.k+1),n0=path.length-1;path.push(...o.W.path.slice(w.k+1));const cum=S.cumul(path),st=[],z1=v.plan.cum[cur.k];if(v.st!=='ide')st.push({...q[v.si],s:cur.off});for(let i=zac;i<=o.i;i++)st.push({...q[i],s:q[i].s-z1});const pw=S.profil(m,o.W);let t=q[o.i].t;const zw=cum[n0]-o.W.cum[w.k];for(let j=o.j+1;j<o.W.st.length;j++){t+=pw[j-1]*15;st.push({st:o.W.st[j],t,s:o.W.s[j]+zw})}
 // cesta späť a pokračovanie vlastným spojom
 const nt=v.p.t[v.ti+1],pz=this.plan(nt),R=o.R,g=hrana(R,R.s[o.g]),h=hrana(R,R.s[o.h]),J=hrana(pz.z,pz.z.s[o.J]),p2=o.r.p.slice();const zr=()=>S.cumul(p2)[p2.length-1];const rA=zr()-R.cum[g.k];p2.push(...R.path.slice(g.k+1,h.k+1));const rB=zr()-pz.z.cum[J.k];p2.push(...pz.z.path.slice(J.k+1));const pr=S.profil(m,R),s2=[];let tt=pz.stops[o.J].t;for(let i=o.h-1;i>o.g;i--){tt-=pr[i]*15;s2.unshift({st:R.st[i],t:tt,s:R.s[i]+rA})}tt-=(o.h>o.g?pr[o.g]*15:0)+Math.round(o.r.c/6);s2.unshift({st:o.T,t:tt,s:o.r.o});for(let i=o.J;i<pz.stops.length;i++)if(pz.stops[i].st!==o.T||i>o.J)s2.push({...pz.stops[i],s:pz.stops[i].s+rB});
 for(let i=1;i<s2.length;i++)if(!(s2[i].s>s2[i-1].s-1))return'Odklon sa nedá postaviť';for(let i=1;i<st.length;i++)if(!(st[i].s>st[i-1].s-1))return'Odklon sa nedá postaviť';
 // kto cestuje za odbočku, prestúpi v nej
 const zast=new Set(st.map(x=>x.st));for(const[c,x]of[...v.pax])if(!zast.has(c)){v.pax.delete(c);v.pax.set(q[o.i].st,(v.pax.get(q[o.i].st)||0)+x);this.hodnot(45,x,'vynech',v.li)}
 v.plan={path,cum,z:z0,stops:st,obch:true};v.k=0;v.s=cur.off;v.si=0;v.obch=true;v.odkl=o.T;v.blok=0;v.blokOd=0;v.vyn=q.slice(o.i+1).map(x=>x.st);v.dl=[...new Set([v.li,o.W.li,R.li])];this.uk(v);if(v.st==='ide')this.rych(v,0);if(v.st==='ide'&&st.length>1)v.vn=max(v.vn,5);
 v.otoc={odkl:1,spoj:v.ti+1,plan:{path:p2,cum:S.cumul(p2),z:pz.z,stops:s2,obch:true}};if(!ticho)this.zapis(this.meno(v)+(TUN.includes(o.T)?' sa otočí pri tuneli v zastávke '+N(o.T)+'.':' ide na '+N(o.T)+', odbočí v zastávke '+N(o.odb)+'.'),'akcia',{voz:v.id});return true};
{const p=P.koniecSpoja;P.koniecSpoja=function(v){const o=v.otoc;if(o&&o.odkl&&!v.presun){v.otoc=null;if(v.stiahni){this.doDepa(v);return}v.ti=o.spoj;v.plan=o.plan;v.si=0;v.s=o.plan.stops[0].s;v.k=0;this.uk(v);v.pax.clear();v.n=0;v.zac=0;this.pocitaj(v,this.vz[v.p.t[v.ti].z].st.length);v.st='zast';this.obsluz(v);v.until=max(this.now+60,v.plan.stops[0].t);if(v.until-this.now>60&&v.ev.T.m===0)v.odst=v.until-8;return}
 if(v.odkl){v.odkl=null;if(!v.p.docas)v.dl=[v.li]}return p.call(this,v)}}
// ---------- možnosti pre celú linku, aby si hráč vybral, kam bude jazdiť
P.moznostiLinky=function(li){const C=this.cenM(),k='M'+li;if(C.has(k))return C.get(k);const l=this.linky[li],r={obch:this.cenaObchL([li].reduce((s,x)=>s.add(x),new Set())),skrat:[],odk:[]};let n=0;
 const V=this.voz.filter(v=>v.li===li&&(v.st==='ide'||v.st==='zast'||v.st==='konecna')&&!v.p.docas&&v.plan&&!v.presun&&this.preSebou(v,1e9)!=null).sort((a,b)=>(a.st==='konecna'?0:1)-(b.st==='konecna'?0:1)||a.s-b.s);const smer=new Set();
 for(const v of V){const d=v.plan.z.dir,c=(v.st==='konecna'?'k':'i')+d;if(smer.has(c)||n>6)continue;n++;const w=v.st==='konecna'?{...v,st:'zast'}:v;const A=this.odklony(v),B=this.otocky(w,3);if(A.length||B.length)smer.add(c);for(const o of A){if(r.odk.some(x=>x.T===o.T))continue;r.odk.push({T:o.T,via:o.vl.i,odb:o.odb,spat:o.R.st[o.h],vyn:v.plan.stops.length-1-v.plan.stops.findIndex(s=>s.st===o.odb),nove:o.W.st.length-1-o.j})}for(const o of B)if(!r.skrat.includes(o.st))r.skrat.push(o.st)}
 if(r.odk.some(o=>o.T===TUN[0]))r.odk=r.odk.filter(o=>o.T!==TUN[1]);r.odk=r.odk.sort((a,b)=>a.vyn-b.vyn||TUN.includes(b.T)-TUN.includes(a.T)||a.nove-b.nove).slice(0,5);r.skrat=r.skrat.slice(0,4);C.set(k,r);return r};
P.smerLinky=function(li,k,x,uid){const l=this.linky[li],u=this.ud.find(u=>u.id===uid);l.pol.obch=k==='obch';l.pol.skrat=k==='skrat';l.pol.kde=k==='skrat'?x:null;l.pol.odklon=k==='odk'?x:null;l.pol.ud=uid??null;for(const v of this.voz)if(v.li===li)v.skus=0;const n=k==='obch'?'Obchádzka':k==='odk'?TUN.includes(x)?'Otočenie pri tuneli':'Odklon na '+N(x):x!=null?'Otáčanie v zastávke '+N(x):'Otáčanie pred prekážkou';
 if(u&&u.opatr){for(const o of u.opatr)if(o.k!=='bus')o.L=o.L.filter(i=>i!==li);u.opatr=u.opatr.filter(o=>o.L.length)}if(u)this.opatrenie(u,k+(x??''),n,[li]);this.vplyv(.2,'Linka sa vyhne prekážke','smer'+li);this.zapis('Linka '+l.n+': '+n.charAt(0).toLowerCase()+n.slice(1)+'.','akcia');return n};
// po odstránení prekážky sa linka vráti na svoju trasu
{const p=P.vyries;P.vyries=function(u,...a){const r=p.call(this,u,...a);for(const l of this.linky)if(l.pol.ud===u.id){l.pol={obch:false,skrat:false}}return r}}
})(typeof window!=='undefined'?window:globalThis);
