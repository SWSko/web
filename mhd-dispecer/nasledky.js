// Následky rozhodnutí: päť nálad mesta, reťaze „urobíš toto, stane sa toto“ a prísnejšia spokojnosť. Rozširuje triedu Sim.
(function(G){'use strict';
const S=G.SIET,D=S.D,U=G.UDAL,P=G.Sim.prototype,min=Math.min,max=Math.max,hm=G.hm,N=i=>D.stan[i][0],HOV=G.HOVORY,ORG=G.HOVORY_ORG;
const obal=(m,f)=>{const p=P[m];P[m]=function(...a){return f.call(this,p,a)}},ziv=v=>v&&v.plan&&!v.presun&&(v.st==='ide'||v.st==='zast'),mu=(x,a=0,b=100)=>max(a,min(b,x));
const VAHA=.38; // koľko bodov spokojnosti má jeden bod dôvery
// ---------- stav: c dôvera cestujúcich, v nálada vodičov, t technika, m polícia a mesto, x pozornosť médií
P.nasI=function(){return this.nas||(this.nas={st:{c:72,v:70,t:72,m:70,x:10},stopy:[],fr:[],pam:{},sit:{},cak:[],org:{},pol:0,mal:{},tr:0})};
const PR=x=>mu(100-(100-x)*1.3);
P.jazdaKv=function(){return PR((this.sW+400*88)/(this.sN+400))*.62+PR(this.spokoj)*.38};
P.spokojnost=function(){return mu(this.jazdaKv()*(1-VAHA)+this.nasI().st.c*VAHA)};
// zmení nálady, vráti skutočnú zmenu spokojnosti. Dobré skutky majú klesajúci účinok, zlé zosilňujú médiá.
P.zmenN=function(z){const n=this.nasI(),st=n.st,o={sp:0};for(const k of'cvtmx'){let d=z[k];if(!d)continue;if(k==='c'&&d<0)d*=1+st.x/90;else if(k!=='x'&&d>0)d*=mu((100-st[k])/32,.12,1);const a=st[k];st[k]=mu(a+d);d=st[k]-a;if(k==='c'){o.sp=d*VAHA;this.bon=(this.bon||0)+o.sp}if(Math.abs(d)>=.05)o[k]=d}return o};
const pric=(b,o)=>{for(const k in o)b[k]=(b[k]||0)+o[k];return b};
// stopa = rozhodnutie a všetko, čo z neho vzniklo
P.stopa=function(txt,x){const n=this.nasI(),o={id:this.uid++,t:this.now,txt,b:{sp:0},kr:[],...x};n.stopy.push(o);if(n.stopy.length>120){const i=n.stopy.findIndex(q=>q!==o&&!n.fr.some(f=>f.id===q.id)&&!this.ud.some(u=>u.stopa===q.id));n.stopy.splice(max(0,i),1)}return o.id};
P.stopaI=function(id){return this.nasI().stopy.find(o=>o.id===id)};
P.krokN=function(id,txt,z,ticho){const o=this.stopaI(id),b=this.zmenN(z||{});if(o){pric(o.b,b);if(txt)o.kr.push({t:this.now,txt,b});o.pos=this.now}if(b.sp)(this.rozh=this.rozh||[]).push({t:this.now,b:b.sp,txt:txt||(o?o.txt:'')});if(this.rozh&&this.rozh.length>300)this.rozh.shift();if(txt&&!ticho){this.zapis(txt,b.sp<-.05||b.x>4?'zle':b.sp>.05?'dobre':'info');if((this.dohry=this.dohry||[]).push({id,txt,b})>12)this.dohry.shift()}return b};
// naplánuje následok: po = minúty [od, do], p = šanca
P.potom=function(id,k,p,po,d){const r=this.rng(),t=this.rnd(po[0]*60,po[1]*60);if(r>=p)return false;this.nasI().fr.push({t:this.now+t,id,k,d:d||{}});const o=this.stopaI(id);if(o)o.ziva=1;return true};
const zVoz=(s,d)=>s.voz.find(v=>v.id===d.v&&ziv(v)&&!v.stoj&&v.si>0&&v.si<v.plan.stops.length-1);
const nova=(s,k,v,d,id,txt)=>{if(k==='vykolajenie'&&!v)v=s.vyber(s.voz.filter(v=>ziv(v)&&v.ev.T.m===0&&!v.stoj&&v.si>0&&v.si<v.plan.stops.length-1));if(U[k]&&U[k].vozidlo&&!v)return null;if(s.now>s.t1-600||s.ud.filter(u=>u.stav==='nova').length>3)return null;const u=k==='porucha'?s.pokazene(v):s.vytvor(k,v||null,{z:'Dohra rozhodnutia',...(d.st!=null?{pri:d.st}:{})});if(!u||typeof u!=='object')return null;u.stopa=id;return[txt+(u.miesto?' ('+u.miesto+')':'')+'.',{}]};
const vb=(s,a)=>a[s.rng()*a.length|0];
// ---------- čo sa môže stať neskôr. Vráti [text, zmena nálad] alebo null, keď už nie je čo.
const EF=G.NASLEDKY={
porucha:(s,d,o)=>{const v=zVoz(s,d);return v&&nova(s,'porucha',v,d,o.id,'Vozidlo '+v.ev.c+' sa pokazilo práve na tom, čo sa hlásilo')},
medzera:(s,d,o)=>{const l=s.linky[d.li];if(!l||!s.akt[d.li])return null;const q=d.p!=null&&s.por[d.p];if(q&&q.ev)return['Medzeru na linke '+l.n+' zaplnilo vozidlo zo zálohy, na zastávkach si to nikto nevšimol.',{c:1}];if(q&&q.zrus)return null;return s.maOznam(d.li)?['Na linke '+l.n+' chýba vozidlo, ale ľudia to vedia z oznamu.',{c:-.5}]:['Na linke '+l.n+' chýba vozidlo a na zastávkach stoja dva razy dlhšie.',{c:-3.5,x:2}]},
ucho:(s,d)=>d.z>0?[vb(s,['V bufete sa rozpráva, že na dispečing je spoľahnutie.','Vodiči si odovzdali, ako dispečing pomohol. Nálada stúpla.','Kolegovia na konečnej to ocenili.','Vodiči hovoria, že dnes na dispečingu sedí človek.','Vo vozovni padla pochvala na dispečing. Počuli ju všetci.','Kto má dnes problém, volá bez obáv.']),{v:4}]:[vb(s,['Na konečnej sa šomre, že dispečing vodičov nepočúva.','Príbeh z vysielačky už pozná celá vozovňa. Nepáči sa im.','Vodiči si medzi sebou píšu, že na dispečing sa radšej nevolá.','V šatni niekto prekrútil heslo podniku. Smejú sa všetci okrem dispečingu.','Vodiči si radšej poradia medzi sebou.','Na konečnej sa rozoberá, ako dispečing odbil kolegu.']),{v:-6}],
viral:(s,d,o)=>[vb(s,['Cestujúci to zverejnil a príspevok zdieľajú stovky ľudí.','Video z vozidla sa šíri po sociálnych sieťach.','V skupine mestskej časti sa o tom píše už štvrtý príspevok.','Pod príspevkom o MHD pribúdajú nahnevané komentáre.','Fotka z vozidla má viac pozretí než predpoveď počasia.','Niekto z toho spravil vtipný obrázok a posiela ho celé mesto.','Cestujúca to opísala krok za krokom aj s číslom vozidla.','Video sa dostalo do skupiny s tridsiatimi tisícmi členov.']),{c:-4,x:16},()=>s.potom(o.id,'novinar',.55,[6,16])],
novinar:(s,d,o)=>{s.nasI().cak.push({k:'novinar',id:o.id});return null},
pochvala:s=>[vb(s,['Cestujúca napísala na sieť, ako jej MHD pomohla.','Poďakovanie dispečingu sa dostalo do miestnych správ.','Rodič poslal pochvalu priamo vedeniu podniku.','Pod príspevkom o MHD sú dnes samé srdiečka.','Dôchodkyňa zavolala len preto, aby poďakovala.','Cestujúci opísal dnešnú cestu ako najlepšiu za rok.']),{c:4,v:2,x:-6}],
staznost:s=>[vb(s,['Prišla písomná sťažnosť aj s menami svedkov.','Traja cestujúci poslali rovnakú sťažnosť.','Na zákazníckej linke sa ľudia dožadujú vysvetlenia.','Sťažnosť prišla aj na magistrát, vedenie je v kópii.','Cestujúci žiada meno zodpovedného.','Sťažnosť má tri strany a prílohu s fotkami.']),{c:-3,x:4}],
chor:s=>{if(!s.volniVodici().length)return['Vodič sa po zmene hlási na maródku a náhradu niet kde vziať.',{v:-4}];s.vodici.pop();return['Vodič ostal zajtra doma a pohotovosť prišla o jedného človeka.',{v:-2}]},
pomoc:s=>{s.vodici.push({n:s.meno1(),od:s.now});return['Vodič po službe ostal a prihlásil sa do pohotovosti.',{v:1}]},
pokuta:(s,d)=>{const e=d.e||200;if(s.roz){s.roz.min+=e;s.roz.m.pokuta=(s.roz.m.pokuta||0)+e}return['Prišla faktúra za škodu: '+e+' €.',{m:-2}]},
brzda:(s,d,o)=>{const v=zVoz(s,d);return v&&nova(s,'zdravie',v,d,o.id,'Vodič '+v.ev.c+' v náhlení prudko zabrzdil a cestujúci spadol')},
unava:(s,d,o)=>{const v=zVoz(s,d);return v&&nova(s,'zdravie',v,d,o.id,'Vodičovi '+v.ev.c+' prišlo zle')},
oznamKon:(s,d,o)=>{const u=s.ud.find(u=>u.id===d.u);if(!d.nic&&(!u||u.stav==='hotovo'))return null;const Z=d.L.filter(i=>!s.maOznam(i)),n=Z.map(i=>s.linky[i].n).slice(0,4).join(', ');return Z.length?['O zmene na linke '+n+' nikto nepovedal. Ľudia čakajú na nesprávnom mieste.',{c:-4-min(3,Z.length),x:4},()=>s.potom(o.id,'viral',.25,[5,12])]:['Oznam bol včas, ľudia prešli na iné spoje.',{c:2.5}]},
policia:s=>['Polícia žiada, aby ju dispečing volal len k vážnym veciam.',{m:-7}],
hasici:s=>['Veliteľ hasičov sa sťažoval, že MHD prešla cez zásah priskoro.',{m:-9,x:4}],
zvar:(s,d,o)=>s.ud.some(u=>u.id===o.ud&&u.stav==='hotovo')?null:['Všetky spoje cez poškodený úsek idú krokom a meškanie narastá.',{c:-3}],
nevystupi:s=>['Cestujúci s kočíkom sa cez zamknuté dvere nedostal von a prešiel zastávku.',{c:-3,x:3}],
babatko:s=>['Dieťatko aj mama sú v poriadku. O pôrode v MHD píšu všetky noviny.',{c:7,v:6,x:-15}],
znova:(s,d,o)=>{s.nasI().cak.push({k:'skor2',id:o.id,v:d.v});return null},
vedenie2:(s,d,o)=>{s.nasI().cak.push({k:'vedenie',id:o.id});return null},
pomocP:s=>['Polícia vrátila láskavosť a pustila spoje cez križovatku prednostne.',{m:4,c:3}],
nesplnene:s=>s.ziva().toc<82?['Starosta zverejnil, že sľub dispečingu neplatí.',{c:-5,m:-6,x:8}]:['Starosta napísal, že dispečing slovo dodržal.',{c:4,m:4}],
deti:(s,d,o)=>nova(s,'napor',null,d,o.id,'Prišlo 120 detí naraz a na zastávke ostal dav')
};
for(const k in U)EF['u.'+k]=(s,d,o)=>{const voz=U[k].vozidlo,v=voz?zVoz(s,d):null;if(voz&&!v)return null;return nova(s,k,v,d,o.id,vb(s,['Dohra je tu: ','Vypomstilo sa to: ','Skončilo sa to inak: ','Toto sa dalo čakať: ','A je tu pokračovanie: ','Riziko nevyšlo: '])+U[k].n.toLowerCase())};
// ---------- pôvodné drobné vplyvy (správy, hlásenia, posily) idú cez dôveru
P.vplyv=function(b,txt,k){if(k){const z=this.vpl=this.vpl||{};if(z[k]>this.now-900)return 0;z[k]=this.now}const o=this.zmenN({c:b>0?b*1.8:b*6.5});(this.rozh=this.rozh||[]).push({t:this.now,b:o.sp,txt});if(this.rozh.length>300)this.rozh.shift();if(Math.abs(o.sp)>=.05)this.novyVpl={b:o.sp,txt};return b};
P.vplyvSpravy=function(b,nic){const m=this._m,q=this.nasI().mal;if(b>0&&m){const k='s'+m.k;b*=Math.pow(.6,q[k]||0);q[k]=(q[k]||0)+1}this.bonS=(this.bonS||0)+b;this.vplyv(b,nic?'Správa ostala bez odpovede':b<0?'Odpoveď cestujúceho nepotešila':'Odpoveď cestujúcemu pomohla');if(nic&&this.rng()<.2){const id=this.stopa('Správa cestujúceho ostala bez odpovede',{typ:'spr'});this.potom(id,'viral',1,[3,12])}};
obal('odpovedz',function(p,a){const m=(this.spravy||[]).find(m=>m.id===a[0]);this._m=m;let r;try{r=p.apply(this,a)}finally{delete this._m}if(m&&m.hot===this.now&&m.b!=null&&(m.b<=-.5||m.b>=.5)){const id=this.stopa('Cestujúcemu: '+m.odp,{typ:'spr',li:m.li});if(m.b<0){this.potom(id,'viral',.45,[4,14]);this.potom(id,'staznost',.3,[10,30])}else this.potom(id,'pochvala',.16,[8,25])}return r});
// ---------- telefonáty: situácia má skrytú pravdu, tá istá odpoveď raz pomôže a inokedy uškodí
const rozloz=t=>{const[re,z='',po='']=t.split('|').map(x=>x.trim()),o={re,z:{},f:{},po:[]};for(const w of z.split(/\s+/).filter(Boolean)){const g=/^([cvtmxde])(-?[\d.]+)$/.exec(w);if(g)('de'.includes(g[1])?o.f:o.z)[g[1]]=+g[2];else o.f[w]=1}for(const w of po.split(';').map(x=>x.trim()).filter(Boolean)){const[k,p,t]=w.split(':'),c=t.split('-').map(Number);o.po.push([k,+p,c])}return o};
const jeOrg=h=>!!h.kto,def=h=>jeOrg(h)?ORG[h.k]:HOV[h.k];
const vahaR=(w,r)=>w==='r'?r:w==='R'?1-r:w;
function nalada(s,n){const x=s.nasI().pam[n]||0;return x<=-3?vb(s,['Minule ste mi veľmi nepomohli, ale skúšam to znova. ','Po poslednej skúsenosti volám len z povinnosti. ','Dúfam, že dnes ma vypočujete. ','Viem, že mi asi neporadíte, ale hlásim. ']):x>=3?vb(s,['Vďaka za minule. ','Vy ste mi už raz pomohli, tak volám zas. ','Dobre, že ste to práve vy. ','S vami sa dobre jazdí. ']):''}
P.vyberHovoru=function(M,w){const n=this.nasI(),K=Object.keys(M).filter(k=>k!==this.poslH&&(!M[k].da||M[k].da(this,w)));if(!K.length)return null;const vh=k=>M[k].vh*Math.pow(.3,min(5,(this.pocH&&this.pocH[k])||0))*(this.o.vid&&this.o.vid[k]?.3:1);let r=this.rng()*K.reduce((a,k)=>a+vh(k),0),z=K.at(-1);for(const k of K){r-=vh(k);if(r<=0){z=k;break}}return z};
P.novyHovor=function(k,v,id0){const n=this.nasI(),org=k?!!ORG[k]&&!HOV[k]:this.rng()<.2;let w=null,M=HOV,z=k;
 if(org){M=ORG;z=k||this.vyberHovoru(ORG);if(!z)return this.novyHovor(null,v||this.vyber(this.voz.filter(ziv)))}
 else{const V=v?[v]:this.voz.filter(v=>ziv(v)&&!v.stoj&&!v.blokOd&&!v.stiahni&&!v.p.docas&&!this.linky[v.li].nahr&&v.si>0&&v.si<v.plan.stops.length-1);if(!V.length)return null;for(let i=0;i<6;i++){w=V[this.rng()*V.length|0];z=k||this.vyberHovoru(HOV,w);if(z)break}if(!z)return null}
 const d=M[z],I=d.s.map((x,i)=>i).filter(i=>!d.s[i][2]||d.s[i][2](this,w)),nov=I.filter(i=>!n.sit[z+i]&&!(this.o.vid&&this.o.vid[z+i])),i=vb(this,nov.length?nov:I),[t,r]=d.s[i];n.sit[z+i]=1;this.poslH=z;(this.pocH=this.pocH||{})[z]=(this.pocH[z]||0)+1;
 const o=Object.keys(d.o).filter(q=>!d.o[q][0].ak||d.o[q][0].ak(this,w)).map(q=>({k:q,n:d.o[q][0]}));for(let j=o.length-1;j>0;j--){const q=this.rng()*(j+1)|0;[o[j],o[q]]=[o[q],o[j]]}
 const men=w?(w.vod?w.vod.n:'Vodič'):d.kto,txt=(typeof t==='function'?t(this,w):t);
 return this.hovor=this.novyH={id:this.uid++,v:w?w.id:null,li:w?w.li:null,m:w?w.ev.T.m:null,c:w?w.ev.c:'',n:men,kto:w?'':d.kto,k:z,r,txt:(w?nalada(this,men):'')+txt,o,t:this.now,do:this.now+360,st0:id0||0}};
// vykoná výsledok: hneď zmení nálady a naplánuje dohru
P.vykonajH=function(h,k,v,sam){const d=def(h),O=d.o[k].slice(1),r=h.r??.5;let w=this.rng()*O.reduce((a,x)=>a+vahaR(x[0],r),0),x=O.at(-1);for(const q of O){w-=vahaR(q[0],r);if(w<=0){x=q;break}}const f=rozloz(x[1]);let re=f.re;const n=this.nasI();
 if(v){if(f.f.d)this.drzT(v,f.f.d);if(f.f.S)this.stiahni(v);if(f.f.B)v.dobehni=this.now+700;if(f.f.X)v.expres=true;if(f.f.O)v.setri=this.now+1200;if(f.f.Y){const q=this.vystriedaj(v);if(q!==true){re='Vraj nikto nie je voľný. Tak to nejako vydržím.';f.z={v:-3};f.po=[['unava',.45,[4,12]]]}}
  if(f.f.T){if(this.zdroje.dispecer.v.length>=this.zdroje.dispecer.k){re='Technik je v teréne? Tak idem ďalej na vlastné riziko.';f.z={v:-3};f.po=[['porucha',.5,[4,14]]]}else{this.vyslat('dispecer',15,v.plan.stops.at(-1).st);v.ev.stav=min(100,v.ev.stav+30);v.drz=3}}
  if(f.f.P){const l=this.linky[v.li],di=v.plan.z?v.plan.z.dir:0,q=this.posilaK(null,v.li,l.hl[di]!=null?di:1-di,2);if(typeof q==='string'){re='Vraj v zálohe nič nie je. Povedať to musím ja.';f.z={c:-2,v:-2};f.po=[]}}}
 if(f.f.e&&this.roz){this.roz.min+=f.f.e;this.roz.m.ine=(this.roz.m.ine||0)+f.f.e}if(f.f.r&&this.roz)this.roz.lim+=300;if(f.f.R&&this.roz)this.roz.lim=max(300,this.roz.lim-300);if(f.f.L)this.vodici.push({n:this.meno1(),od:this.now});if(f.f.l&&this.volniVodici().length)this.vodici.pop();
 const nk=d.o[k][0],id=h.st0&&this.stopaI(h.st0)?h.st0:this.stopa((h.kto||h.n)+': '+nk,{typ:'hov',li:h.li,voz:h.v});
 h.b=this.krokN(id,(h.st0||sam?nk+'. ':'')+re,f.z,1);h.re=re;h.st0=id;if(v)n.pam[h.n]=mu((n.pam[h.n]||0)+(f.z.v||0),-9,9);for(const[q,p,t]of f.po)h.po=this.potom(id,q,p,t,{v:h.v,li:h.li,z:f.z.v||(f.z.c||0)})||h.po;h.riz=f.po.length>0;return id};
P.odpovedzH=function(id,k){const h=this.hovor;if(!h||h.id!==id||h.hot)return'Hovor sa už skončil';const d=def(h),v=h.v!=null?this.voz.find(v=>v.id===h.v&&v.st!=='koniec'&&v.plan):null;h.hot=this.now;this.nHov++;h.odp=(h.o.find(o=>o.k===k)||{}).n;if(!d||!d.o[k]||h.v!=null&&!v){h.re='Už som na konečnej, vybavené.';return true}
 // nahnevaný vodič si to občas urobí po svojom
 let q=k;if(v&&this.nasI().st.v<42&&this.rng()<.3){const z=h.o.filter(o=>o.k!==k);if(z.length){q=vb(this,z).k;h.svoj=1}}this.vykonajH(h,q,v);if(h.svoj)h.re='Počuť vás zle, robím to po svojom: '+d.o[q][0].toLowerCase()+'. '+h.re;
 this.zapis((v?this.meno(v)+', ':'')+h.n+': '+h.odp.toLowerCase()+'.','akcia',v?{voz:v.id}:{});return true};
P.hovorSam=function(h){const v=h.v!=null?this.voz.find(v=>v.id===h.v&&v.st!=='koniec'&&v.plan):null,d=def(h);this.nicH=(this.nicH||0)+1;h.hot=this.now;h.sam=1;if(!d||h.v!=null&&!v){h.re='Hovor sa skončil bez odpovede.';this.zmenN({v:-2});return}
 if(!v){const id=this.stopa(h.kto+': bez odpovede',{typ:'hov'});h.b=this.krokN(id,h.kto+' nikto nezdvihol.',{m:-4,x:5,c:-1},1);h.re='Telefón zvonil naprázdno.';return}const k=vb(this,h.o).k;this.vykonajH(h,k,v,1);this.krokN(h.st0,'Dispečing sa neozval, vodič sa rozhodol bez neho.',{v:-4},1);h.re='Nikto sa neozval, tak rozhodnutie ostalo na mne: '+d.o[k][0].toLowerCase()+'. '+h.re};
// ---------- udalosti: záleží na voľbe, rýchlosti aj na tom, koho sa dotkla
const AFT={
'porucha.restart':[['porucha',.38,[7,18]]],'porucha.technik':{z:{t:4},stav:18},'porucha.odtah':{z:{t:3},po:[['medzera',.8,[6,14]]]},'zrazka.policia':{po:[['medzera',.7,[6,14]],['pokuta',.25,[15,40]]]},
'nehoda.pruh':[['u.nehoda',.24,[5,14]]],'voda.pruh':[['u.kanal',.22,[8,20]]],'kamion.chod':[['u.nehoda',.2,[4,12]]],'cisterna.chem':{z:{m:2}},'dunaj.krok':[['porucha',.25,[5,15]]],'zaplava.krok':[['u.kolona',.2,[5,12]]],
'vyhybka.disp':{z:{t:-2},po:[['u.vyhybka',.3,[12,30]]]},'vyhybka.cata':{z:{t:3}},'zavej.disp':[['u.zavej',.3,[15,30]]],'kolajnica.pomaly':[['zvar',.9,[12,25]]],'kolajnica.oprava':{z:{t:4}},'horuca.krop':[['u.horuca',.3,[15,35]]],
'napatie.zap':[['u.napatie',.28,[10,25]]],'meniaren.sus':[['u.napatie',.3,[8,20]]],'namraza.jazda':{z:{t:-2}},'namraza.odl':{z:{t:2}},
'vodic.nad':{z:{v:-7},po:[['chor',.4,[12,30]],['ucho',.4,[8,20]]]},'vodic.zal':{z:{v:2}},'vodici.ins':{z:{v:2}},'vodici.poh':{z:{v:-3}},
'vytrznost.vod':{z:{v:-4},po:[['ucho',.4,[8,20]]]},'vytrznost.mp':{z:{v:5}},'revizor.pust':[['viral',.15,[6,15]]],'revizor.mp':[['viral',.35,[5,14]]],
'zdravie.zz':{z:{c:2,v:2},po:[['pochvala',.3,[10,25]]]},'zdravie.disp':[['staznost',.2,[8,20]]],'klima.vet':[['u.klima',.3,[8,18]]],'klima.zz':{z:{c:2}},
'predmet.maj':[['viral',.3,[4,12]]],'predmet.pyro':{z:{v:3}},'poziar.most':[['hasici',.35,[5,15]]],'plyn.mer':[['hasici',.35,[5,15]]],'most.pruh':[['hasici',.2,[5,15]]],'lesenie.pruh':[['hasici',.25,[6,15]]],'bomba.kor':[['hasici',.4,[5,15]]],
'dvere.zam':[['nevystupi',.5,[4,12]]],'dvere.tech':{z:{t:2},stav:10},'dym.vod':[['u.dym',.3,[5,14]]],'dym.has':{z:{m:2,v:3}},'okno.zam':[['staznost',.4,[6,16]]],'farba.zad':[['staznost',.45,[5,15]]],'osy.vet':[['u.osy',.25,[4,12]]],
'porod.zz':[['babatko',.75,[15,35]]],'porod.nem':[['babatko',.6,[10,25]],['viral',.2,[5,12]]],'dieta.mama':{z:{c:4}},'dieta.dis':{z:{c:3},po:[['pochvala',.6,[8,20]]]},'kluce.cest':[['pochvala',.3,[8,20]]],'kluce.dis':{z:{v:2}},
'vybity.odtah':[['medzera',.7,[6,14]]],'protest.pol':{z:{m:-2}},'kolona.sem':{z:{m:-2}},'navsteva.okno':[['hasici',.15,[4,10]]]};
const POL=/^(policia|majitel|mp|pol|hl)$/;
obal('vytvor',function(p,a){const u=p.apply(this,a);if(u&&u.opts&&typeof u==='object'){const m=this.nasI().st.m,f=m<35?1.7:m<55?1.3:m>84?.75:1;if(f!==1)u.opts=u.opts.map(o=>o.ext?{...o,ext:o.ext.map(x=>x*f)}:o)}return u});
obal('ries',function(p,a){const[u,k]=a,o=u.opts.find(o=>o.k===k),r=p.apply(this,a);if(r!==true)return r;const n=this.nasI(),t=o.n+' ('+u.n.toLowerCase()+', '+u.miesto+')';if(u.stopa&&this.stopaI(u.stopa))this.krokN(u.stopa,'Rozhodnutie: '+o.n.toLowerCase()+'.',{},1);else u.stopa=this.stopa(t,{typ:'ud',ud:u.id});
 if(POL.test(o.o0||o.k)){n.pol++;if(n.pol>3)this.potom(u.stopa,'policia',.35,[2,8])}return r});
obal('dokonci',function(p,a){const u=a[0],o=u.riesi&&u.riesi.v,r=p.apply(this,a);if(o&&u.stav!=='hotovo'&&u.stav!=='pomaly'&&!u.riesi&&u.stopa)this.krokN(u.stopa,o.n+' nepomohlo, stratil sa čas.',{c:-1.5,...(o.ext?{m:-2}:{}),...(u.v?{v:-1}:{})},1);if(o&&u.stav==='pomaly')this.dohraUd(u,o);return r});
P.dohraUd=function(u,o){if(!o||!u.stopa)return;const A=AFT[(o.kand||u.k)+'.'+(o.o0||o.k)];if(!A)return;const v=this.udVoz(u),d={v:u.v,li:v?v.li:u.li,...(v&&v.p&&!v.p.docas?{p:v.p.i}:{}),...(u.st!=null?{st:u.st}:{})};if(!Array.isArray(A)){if(A.z)this.krokN(u.stopa,'',A.z,1);if(A.stav&&v)v.ev.stav=min(100,v.ev.stav+A.stav)}for(const[k,p,t]of Array.isArray(A)?A:A.po||[])if(k!=='medzera'||d.li!=null)this.potom(u.stopa,k,p,t,d)};
obal('vyries',function(p,a){const u=a[0],o=u.riesi&&u.riesi.v,uz=u.stav==='hotovo';if(!uz)this.sledUd(u);const r=p.apply(this,a);if(uz||['plany','neist','podujatie','napor','zapas','koncert','ludia','skola','obchod','lod'].includes(u.k))return r;
 const dl=Math.round((this.now-u.t0)/60),l=Math.round(u.najL||0),n=u.najV||0,kto=n?`uviazlo ${n} voz. a asi ${l} ľudí`:'nikto neuviazol';
 if(!u.zas&&!u.opatr&&!u.trvale){if(!u.stopa)u.stopa=this.stopa(u.n+' ('+u.miesto+'): bez zásahu',{typ:'ud',ud:u.id});this.krokN(u.stopa,`Nikto nezasiahol, trvalo to ${dl} min, ${kto}.`,{c:-3-min(7,l/45),v:n?-2:0,x:3+min(8,n*1.5)});if(l>150)this.potom(u.stopa,'viral',.5,[3,10])}
 else{if(!u.stopa)u.stopa=this.stopa(u.n+' ('+u.miesto+')',{typ:'ud',ud:u.id});const L=this.voz.filter(v=>v.zd&&v.zd[u.id]).map(v=>v.li),oz=L.length&&L.some(i=>this.maOznam(i)),b=dl<=9?2.2:dl<=18?.4:-1-min(4,(dl-18)/9);let c=b-min(4,l/90)*min(1,dl/12);if(c<0&&oz)c*=.45;this.krokN(u.stopa,`Vyriešené za ${dl} min, ${kto}.${oz&&n?' Oznam na zastávkach škodu zmiernil.':''}`,{c,m:o&&o.ext&&dl<12?1.5:0,x:c<-3?4:0},1);this.dohraUd(u,o)}return r});
P.sledUd=function(u){const V=this.stojaPri(u);let l=0;for(const v of V)l+=v.n;const w=this.udVoz(u);if(w)l+=w.n;u.najV=max(u.najV||0,V.length);u.najL=max(u.najL||0,l)};
obal('opatrenie',function(p,a){const[u,k,n,L]=a,nove=u&&u.stav!=='hotovo'?L.filter(i=>!(u.ozK=u.ozK||[]).includes(i)):[],r=p.apply(this,a);if(nove.length&&k!=='bus'){u.ozK.push(...nove);if(!u.stopa)u.stopa=this.stopa(n+' ('+u.n.toLowerCase()+', '+u.miesto+')',{typ:'ud',ud:u.id});else this.krokN(u.stopa,n+': '+nove.map(i=>this.linky[i].n).join(', ')+'.',{},1);this.potom(u.stopa,'oznamKon',1,[7,9],{u:u.id,L:nove,nic:k==='nic'})}return r});
// ---------- bežné pokyny
P.mala=function(k,txt,z,x){const m=this.nasI().mal,q=m['p'+k];let id=q&&this.now-q[1]<900&&this.stopaI(q[0])?q[0]:0;if(!id){id=this.stopa(txt,x);m['p'+k]=[id,this.now]}this.krokN(id,'',z,1);return id};
obal('dohanaj',function(p,a){const V=a[0].filter(v=>ziv(v)&&!(v.dobehni>this.now)),r=p.apply(this,a);if(V.length){const li=V[0].li,id=this.mala('doh'+li,'Linka '+this.linky[li].n+': dohnať meškanie',{v:-1-min(2,V.length*.3)},{typ:'pok',li});this.potom(id,'brzda',min(.3,.07*V.length),[3,12],{v:V[0].id,li});if(V.length>4)this.potom(id,'ucho',.35,[8,20],{z:-1})}return r});
obal('skrat',function(p,a){const v=a[0],n=v.n,r=p.apply(this,a);if(r===true&&n>8&&this.now%20){const oz=this.maOznam(v.li);this.mala('skr'+v.li,'Linka '+this.linky[v.li].n+': skrátený spoj',{c:-min(3,n/35)*(oz?.4:1)},{typ:'pok',li:v.li})}return r});
obal('vystriedaj',function(p,a){const r=p.apply(this,a);if(r===true)this.zmenN({v:3});return r});
obal('oznam',function(p,a){const r=p.apply(this,a);if(typeof r==='string'&&!this.bezTab)this.zmenN({x:4});return r});
// ---------- spätný účinok nálad na mesto
obal('riziko',function(p,a){const t=this.nasI().st.t;return p.apply(this,a)*(t>=70?1-(t-70)/90:1+(70-t)/40)});
obal('tempo',function(p,a){const v=this.nasI().st.v;return p.apply(this,a)*(v<50?1-(50-v)*.0011:v>82?1.012:1)});
const PRAH=[['novinar',st=>st.x>52,2700],['vedenie',st=>st.c<45,3000],['odbory',st=>st.v<40,3000],['policajt',st=>st.m<42,3000],['dielna',st=>st.t<50,3000]];
obal('prevadzkaKrok',function(p,a){p.apply(this,a);const n=this.nasI(),st=n.st,T=this.now;
 st.c+=(mu(PR(this.spokoj)-14,8,86)-st.c)*.0016;st.v+=(66-st.v)*.0005;st.m+=(68-st.m)*.0006;st.t+=(68-st.t)*.0003;st.x=max(0,st.x-.055);
 for(const u of this.ud)if(u.stav!=='hotovo'&&T%30===0)this.sledUd(u);
 const F=n.fr.filter(f=>T>=f.t);if(F.length){n.fr=n.fr.filter(f=>T<f.t);for(const f of F){const o=this.stopaI(f.id);if(!o)continue;const r=EF[f.k]&&EF[f.k](this,f.d,o);if(r){this.krokN(f.id,r[0],r[1]);if(r[2])r[2]()}o.ziva=n.fr.some(x=>x.id===f.id)?1:0}}
 if(T%60===0&&T>this.t0+900&&T<this.t1-600){for(const[k,f,od]of PRAH)if(f(st)&&!(n.org[k]>T-od)&&!n.cak.some(c=>c.k===k)){n.org[k]=T;n.cak.push({k})}
  if(T-n.tr>1800&&(st.v<36||st.v>86)){n.tr=T;if(this.rng()<.6){const id=this.stopa(st.v<36?'Zlá nálada medzi vodičmi':'Vodiči ťahajú za jeden povraz',{typ:'st'}),r=EF[st.v<36?'chor':'pomoc'](this);this.krokN(id,r[0],r[1])}}}
 const h=this.hovor;if(n.cak.length&&(!h||h.hot&&T-h.hot>40)&&T-(n.posH||0)>420&&!this.bezHovorov&&T<this.t1-400){n.posH=T;const c=n.cak.shift(),v=c.v!=null?this.voz.find(v=>v.id===c.v&&ziv(v)):null;if(c.v==null&&(ORG[c.k])||v&&!this.bezRadia){n.org[c.k]=T;this.novyHovor(c.k,v,c.id)}}});
// ---------- prehľad pre hráča
G.NAS={AFT,PRAH,rozloz,vahaR,vb,nova,get DOBRE(){return DOBRE}};
P.dohraStopy=function(o){return this.nasI().fr.some(f=>f.id===o.id)||this.ud.some(u=>u.stopa===o.id&&u.stav!=='hotovo')};
const DOBRE=new Set(['pochvala','babatko','medzera','pomoc','ucho']);
P.mozeDohra=function(u,o){const A=AFT[(o.kand||u.k)+'.'+(o.o0||o.k)],L=Array.isArray(A)?A:A&&A.po;return!!L&&L.some(x=>!DOBRE.has(x[0]))};
P.najStopy=function(n){return this.nasI().stopy.filter(o=>o.kr.length&&Math.abs(o.b.sp)>=.3).sort((a,b)=>Math.abs(b.b.sp)-Math.abs(a.b.sp)).slice(0,n)};
})(typeof window!=='undefined'?window:globalThis);
