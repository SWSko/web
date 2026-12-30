// Život v meste a rozhodovanie: telefonáty vodičov, rozpočet, predpoveď, chránené linky, kalendár podujatí, povahy vodičov, vlaky, vypravenie a ciele zmeny. Rozširuje triedu Sim.
(function(G){'use strict';
const S=G.SIET,D=S.D,U=G.UDAL,P=G.Sim.prototype,min=Math.min,max=Math.max,hm=G.hm,N=i=>D.stan[i][0],ST=n=>D.stan.findIndex(s=>s[0]===n),ziv=v=>v.plan&&!v.presun&&(v.st==='ide'||v.st==='zast');
// ---------- začiatok zmeny (aj doplnenie staršej uloženej hry)
P.mestoInit=function(){if(this.roz)return;const h=(this.t1-this.t0)/3600;this.roz={lim:Math.round(h*(200+1.9*this.por.length)*[1.2,1.1,1.55][this.o.obt]/50)*50,min:0,m:{}};this.vlaky=[];this.pred=[];this.naslH=[];this.nHov=0;this.kal=[];this.volniVodici();this.planKal();
 const z=Object.keys(CIELE).filter(k=>CIELE[k].da(this));this.ciele3=[];while(z.length&&this.ciele3.length<3)this.ciele3.push(z.splice(this.rng()*z.length|0,1)[0])};
// ---------- rozpočet zmeny: zásahy niečo stoja, prekročenie uberá body
const CE=G.CENY={dispecer:30,odtah:120,trolej:240,kolaj:240,smer:90,okruh:160,autobus:220,nahrada:60,vod:90,nad:60};
P.plat=function(k,n){if(!this.roz)return;const x=CE[k]*(n??1);this.roz.min+=x;this.roz.m[k]=(this.roz.m[k]||0)+x};
// zásah na cudzom majetku podnik neplatí, aj keď naň čaká
const CUDZ={'auto.odtah':'majiteľ auta','nehoda.policia':'vinník nehody','voda.vod':'vodárne','kamion.odt':'majiteľ kamiónu','cisterna.chem':'majiteľ cisterny'};
P.platiIny=function(u,o){return CUDZ[(o.kand||u.k)+'.'+(o.o0||o.k)]||''};
P.cenaVolby=function(u,o){return(o.c&&!this.platiIny(u,o)?CE[o.c]:0)+(o.vod?CE.vod*(u.v0?u.v0.length:1):0)+(o.k==='nad'||o.k==='ins'?CE.nad*(u.v0?u.v0.length:1):0)};
P.pokutaR=function(){const r=this.roz;return r&&r.min>r.lim?min(10,Math.ceil((r.min/r.lim-1)*10)):0};
const obal=(m,f)=>{const p=P[m];P[m]=function(...a){return f.call(this,p,a)}};
obal('vyjazd',function(p,a){const u=a[1],r=u&&u.riesi;if(!(r&&this.platiIny(u,r.v)))this.plat(a[0]);return p.apply(this,a)});
obal('ries',function(p,a){const r=p.apply(this,a);if(r===true){const u=a[0],o=u.riesi.v,n=u.v0?u.v0.length:1;if(o.vod)this.plat('vod',n);if(o.k==='nad'||o.k==='ins')this.plat('nad',n)}return r});
obal('posila',function(p,a){const r=p.apply(this,a);this.plat((a[3]||2)>1?'okruh':'smer');return r});
obal('nahradna',function(p,a){const r=p.apply(this,a);if(typeof r!=='string')this.plat('autobus',a[3].length);return r});
obal('vystriedaj',function(p,a){const r=p.apply(this,a);if(r===true)this.plat('vod');return r});
obal('nahradVoz',function(p,a){const r=p.apply(this,a);if(typeof r!=='string')this.plat('nahrada');return r});
// ---------- chránené linky: pomocník im dá zálohu prvým a posledné vozidlo drží len pre ne
P.prepniPrio=function(li){const l=this.linky[li];if(!l.prio&&this.linky.filter(x=>x.prio).length>=3)return'Chrániť môžeš najviac tri linky';l.prio=l.prio?0:1;this.zapis('Linka '+l.n+(l.prio?' má prednosť pri zálohe.':' už nemá prednosť.'),'akcia');return true};
P.pomSmie=function(p){const l=this.linky[p.li];if(l.prio)return true;const c=this.linky.some(x=>x.prio&&x.m===l.m&&!x.stiah);return!c||this.zaloha.filter(e=>e.T.m===l.m).length>1};
// ---------- povahy vodičov podľa mena; v kariére sa nováčik po troch službách zaučí
const POV=G.POVAHY={novacik:['Nováčik','jazdí opatrnejšie, meškanie doháňa ťažšie',.975,.955,1],skuseny:['Skúsený','meškanie dobehne rýchlejšie',1,1.06,.9],svizny:['Svižný','ide rýchlejšie, vozidlo dostáva zabrať',1.03,1.05,1.3],pokojny:['Pokojný','šetrí vozidlo, menej porúch',1,1,.75]};
P.povaha=function(n){let h=7;for(let i=0;i<n.length;i++)h=h*31+n.charCodeAt(i)>>>0;h=(h^h>>>9)%10;const k=h<2?'novacik':h<5?'skuseny':h<7?'svizny':'pokojny';return k==='novacik'&&this.o.sluzby&&this.o.sluzby[n]>=3?'skuseny':k};
P.pov=function(v){return v.vod?(v.vod.pk&&v.vod.pn===v.vod.n?v.vod.pk:(v.vod.pn=v.vod.n,v.vod.pk=this.povaha(v.vod.n))):'pokojny'};
P.tempo=function(v){const p=POV[this.pov(v)];return v.mesk>60?p[3]:p[2]};P.riziko=function(v){return POV[this.pov(v)][4]};
obal('vodic',function(p,a){const z=this.o.posadka;if(z&&z.length){const n=z.splice(this.rng()*z.length|0,1)[0];return{n,j:this.rng()*3.3*3600}}return p.apply(this,a)});
// ---------- opatrenia: skrátenie, obchádzka alebo autobusy sú tiež rozhodnutie, udalosť potom nečaká na ďalšie
P.opatrenie=function(u,k,n,L){if(!u||u.stav==='hotovo')return;const a=u.opatr=u.opatr||[],o=a.find(o=>o.k===k);if(o)o.L=[...new Set([...o.L,...L])];else{a.push({k,n,L:[...L],t:this.now});if(this.udZaz)this.udZaz(u,n)}if(u.stav==='nova')u.stav='opatr'};
P.stojaPri=function(u){return this.voz.filter(v=>v.id!==u.v&&v.blokOd&&this.now-v.blokOd>45&&(v.blok===u.id||u.v&&v.blok===-u.v))};
obal('nahrad',function(p,a){const U=this.ud.filter(u=>u.stav!=='hotovo'&&(u.id===a[6]||this.stojaPri(u).some(v=>v.li===a[0])));const r=p.apply(this,a);if(typeof r!=='string')for(const u of U)this.opatrenie(u,a[1]==='nic'?'nic':'bus',a[1]==='nic'?'Linka sa nevypraví':'Náhradné autobusy',[a[0]]);return r});
// ---------- telefonáty: vodič čaká na odpoveď, inak rozhodne sám
const HOV=G.HOVORY={
dvere:{vh:3,da:()=>true,t:()=>'Zadné dvere sa nedovierajú, musím ich pritlačiť rukou. Mám pokračovať?',o:[['ano','Pokračuj, dávaj pozor'],['skus','Zastav a skontroluj ich'],['kon','Dojazdi a zájdi do zálohy']],f(s,v,k){if(k==='ano'){s.neskor(v,'dvere',.4);return[.1,'Dobre, idem ďalej.']}if(k==='skus'){s.drzT(v,3);return[.2,'Bol v nich konár. Už sa zatvárajú.']}s.stiahni(v);return[.2,'Rozumiem, na konečnej končím.']}},
kontrolka:{vh:3,da:(s,v)=>v.ev.stav<85,t:(s,v)=>`Svieti mi červená kontrolka a cítim vibrácie. Vozidlo má stav ${Math.round(v.ev.stav)} %. Čo s tým?`,o:[['ano','Jazdi ďalej, uvidíme'],['pom','Jazdi ďalej, ale pomaly'],['tech','Technik ťa počká na konečnej']],f(s,v,k){if(k==='ano'){s.neskor(v,'porucha',min(.7,(105-v.ev.stav)/100));return[0,'Ako povieš.']}if(k==='pom'){v.setri=s.now+1200;s.neskor(v,'porucha',min(.25,(105-v.ev.stav)/260));return[.1,'Idem opatrne, trochu mešknem.']}if(s.zdroje.dispecer.v.length>=s.zdroje.dispecer.k){s.neskor(v,'porucha',.3);return[-.1,'Technik je v teréne? Tak idem ďalej na riziko.']}s.vyslat('dispecer',15,v.plan.stops.at(-1).st);v.ev.stav=min(100,v.ev.stav+30);v.drz=3;return[.3,'Super, uvidíme sa na konečnej.']}},
zavrat:{vh:2,da:()=>true,t:(s,v)=>'Točí sa mi hlava. Do konečnej to azda zvládnem, ale nie som si istý.'.replace('nie som si istý','istota to nie je'),o:[['ano','Skús to dojazdiť'],['stop','Hneď zastav a oddýchni si'],['vym','Na konečnej ťa vystriedame']],f(s,v,k){if(k==='ano'){s.neskor(v,'zdravie',.45);return[-.1,'Skúsim.']}if(k==='stop'){s.drzT(v,6);return[.2,'Ďakujem, za chvíľu mi bude lepšie.']}const r=s.vystriedaj(v);if(r!==true){s.neskor(v,'zdravie',.3);return[-.1,'Vraj nikto nie je voľný. Tak to nejako vydržím.']}s.neskor(v,'zdravie',.1);return[.3,'Vďaka, dovtedy to zvládnem.']}},
hadka:{vh:3,da:(s,v)=>v.n>25,t:()=>'Vzadu sa hádajú dvaja cestujúci a začína to byť hlučné. Mám zastaviť?',o:[['ano','Jazdi ďalej, upokoja sa'],['hlas','Vyzvi ich cez reproduktor'],['mp','Zastav, volám mestskú políciu']],f(s,v,k){if(k==='ano'){s.neskor(v,'vytrznost',.4);return[0,'Dobre, sledujem ich v zrkadle.']}if(k==='hlas'){s.neskor(v,'vytrznost',.15);return[.2,'Pomohlo to, sú ticho.']}s.drzT(v,5);return[.1,'Čakáme. Ostatní cestujúci sa mračia.']}},
kocik:{vh:2,da:(s,v)=>v.si>0&&v.si<v.plan.stops.length-2,t:(s,v)=>`Na zastávke ${N(v.plan.stops[min(v.si,v.plan.stops.length-1)].st)} dobieha škôlka, asi dvadsať detí. Mám počkať?`,o:[['ano','Počkaj na ne'],['nie','Nečakaj, máš poriadok']],f(s,v,k){if(k==='ano'){s.drzT(v,2);return[.4,'Deti mávajú, ideme.']}return[-.2,'Učiteľka sa nepotešila.']}},
zhluk:{vh:5,da:(s,v)=>s.predoMnou(v)<s.iv(v.li)*.35,t:(s,v)=>`Idem tesne za ďalšou ${v.ev.T.m===0?'električkou':v.ev.T.m===1?'linkou, trolejbus predo mnou':'linkou, autobus predo mnou'} a vozím vzduch. Mám sa zdržať?`.replace('ďalšou linkou, trolejbus predo mnou','trolejbusom našej linky').replace('ďalšou linkou, autobus predo mnou','autobusom našej linky').replace('ďalšou električkou','električkou našej linky'),o:[['ano','Zdrž sa 3 minúty'],['nie','Pokračuj podľa poriadku']],f(s,v,k){if(k==='ano'){s.drzT(v,3);return[.3,'Dobre, spravím medzeru.']}return[0,'Rozumiem, idem.']}},
plno:{vh:4,da:(s,v)=>v.n/v.ev.T.kap>.85,t:()=>'Mám plno, ľudia stoja na schodoch. Mám ďalšie zastávky prejsť bez naberania?',o:[['ano','Áno, len vystupovanie'],['nie','Nie, zastavuj všade'],['pos','Zastavuj, posielam posilu']],f(s,v,k){if(k==='ano'){v.expres=true;return[.1,'Beriem len vystupujúcich.']}if(k==='nie')return[-.1,'Dobre, ale bude to trvať.'];const l=s.linky[v.li],d=v.plan.z?v.plan.z.dir:0,r=s.posilaK(null,v.li,l.hl[d]!=null?d:1-d,2);return typeof r==='string'?[-.1,'Vraj v zálohe nič nie je. Škoda.']:[.3,'Výborne, ľuďom to poviem.']}},
strata:{vh:2,da:(s,v)=>v.n>5,t:()=>'Na sedadle ostala taška s notebookom. Pani, ktorej patrí, práve vystúpila. Mám na ňu zatrúbiť?',o:[['ano','Zastav a zavolaj na ňu'],['nie','Odovzdaj tašku na konečnej']],f(s,v,k){if(k==='ano'){s.drzT(v,1);return[.3,'Stihla to, veľmi ďakuje.']}return[.1,'Dobre, zapíšem ju do nálezov.']}}
};
P.vyslat=function(k,m,st){const u={x:D.stan[st][1],y:D.stan[st][2]},c=this.cestaCaty(u,k);return this.vyjazd(k,u,this.now+c,this.now+max(m*60,c+180))};
P.drzT=function(v,m){if(v.st==='zast'||v.st==='konecna')v.until=max(v.until,this.now)+m*60;else v.drz=max(v.drz||0,m)};
P.neskor=function(v,k,p){if(this.rng()<p)this.naslH.push({t:this.now+this.rnd(240,780),k,v:v.id})};
// odstup v sekundách od vozidla vpredu na rovnakej trase
P.predoMnou=function(v){let b=1e9;for(const w of this.voz)if(w!==v&&w.li===v.li&&ziv(w)&&w.plan.z===v.plan.z){const g=w.s-v.s;if(g>0&&g<b)b=g}return b/5.5};
P.novyHovor=function(k,v){const V=v?[v]:this.voz.filter(v=>ziv(v)&&!v.stoj&&!v.blokOd&&!v.stiahni&&!v.p.docas&&!this.linky[v.li].nahr&&v.si>0&&v.si<v.plan.stops.length-1);if(!V.length)return null;for(let i=0;i<8;i++){const w=V[this.rng()*V.length|0];if(!v&&this.pov(w)==='skuseny'&&this.rng()<.5)continue;const K=(k?[k]:Object.keys(HOV)).filter(q=>q!==this.poslH&&HOV[q].da(this,w));if(!K.length)continue;let r=this.rng()*K.reduce((a,q)=>a+this.vahaHov(q),0),z=K.at(-1);for(const q of K){r-=this.vahaHov(q);if(r<=0){z=q;break}}this.poslH=z;return this.hovor=this.novyH={id:this.uid++,v:w.id,li:w.li,m:w.ev.T.m,c:w.ev.c,n:w.vod?w.vod.n:'Vodič',k:z,txt:HOV[z].t(this,w),o:HOV[z].o.map(([k,n])=>({k,n})),t:this.now,do:this.now+360}}return null};
P.odpovedzH=function(id,k){const h=this.hovor;if(!h||h.id!==id||h.hot)return'Hovor sa už skončil';const v=this.voz.find(v=>v.id===h.v&&v.st!=='koniec'&&v.plan);h.hot=this.now;this.nHov++;if(!v){h.re='Už som na konečnej, vybavené.';return true}const[b,re]=HOV[h.k].f(this,v,k);h.re=re;h.odp=h.o.find(o=>o.k===k).n;if(b)this.vplyv(b,'Pokyn vodičovi');this.zapis(this.meno(v)+', '+h.n+': '+h.odp.toLowerCase()+'.','akcia',{voz:v.id});return true};
// ---------- kalendár podujatí: vopred známe konce, dá sa k nim naplánovať posila
const KAL=[['Koniec hokeja','Zimný štadión',16.5,22.5,450,900],['Koniec futbalu','Tehelná',16.5,22,400,900],['Divadlo končí','Nové SND',21,23.9,200,450],['Koncert na námestí','Hodžovo nám.',18,23.5,250,600],['Trh na mýte','Trnavské mýto',7,12,150,320],['Vianočné trhy','Centrum',10.5,21.5,250,550],['Výstava v botanickej','Botanická záhrada',10,17,120,280],['Výpredaj v Avione','Avion Shop. Park',10,20,200,420],['Zájazd dôchodcov','Hlavná stanica',7,17,110,220],['Školský výlet','Zlaté piesky',8,15,120,260],['Kúpalisko sa zatvára','Zlaté piesky',17,19,250,500,'teplo']];
U.podujatie={n:'Koniec podujatia',vh:0,zvl(u,x){const n=G.prival(this,u,x.kal.st,x.kal.lud);if(!n)return false;u.n=x.kal.n;u.txt=`${x.kal.n}. Na zastávku ${N(x.kal.st)} prišlo asi ${n} ľudí naraz.`;u.kal=x.kal.id},auto:[30,45],v:[]};
// náhodné konce zápasov a koncertov nahradil kalendár
U.zapas.vh=0;U.koncert.vh=0;
P.planKal=function(){if(this.o.typ==='noc')return;const T=this.t1-this.t0,a=this.t0+T*.22,b=this.t1-1500,K=KAL.map(x=>[...x]).filter(x=>(!x[6]||x[6]===this.pocasie)&&max(a,x[2]*3600)<min(b,x[3]*3600)&&G.linkyV(this,ST(x[1])).length),n=min(K.length,T>9000?2+(this.rng()<.4?1:0):T>5400?2:1);
 for(let i=0;i<n&&K.length;i++){const x=K.splice(this.rng()*K.length|0,1)[0],t=this.rnd(max(a,x[2]*3600),min(b,x[3]*3600));if(this.kal.some(k=>Math.abs(k.t-t)<1200||k.st===ST(x[1])))continue;this.kal.push({id:this.uid++,n:x[0],st:ST(x[1]),t:Math.round(t/300)*300,lud:Math.round(this.rnd(x[4],x[5])*[.7,1,1.25][this.o.obt]*(this.o.rozsah?1:.75)/10)*10})}
 for(const x of this.o.planUd||[])if(x.k==='zapas')this.kal.push({id:this.uid++,n:'Koniec hokeja',st:ST('Zimný štadión'),t:this.t0+x.po*60,lud:700,pevny:1});this.kal.sort((x,y)=>x.t-y.t)};
// linka a smer, ktoré odvezú zo zastávky najviac ľudí
P.linkaKal=function(k){const L=G.linkyV(this,k.st).filter(l=>this.vzorLinky(l.i)).sort((a,b)=>(this.vhodne(b.i).length?1000:0)-(this.vhodne(a.i).length?1000:0)+b.spicka-a.spicka);for(const l of L){let b=null;l.hl.forEach((h,d)=>{if(h==null)return;const i=this.vz[h].st.indexOf(k.st);if(i>=0&&i<this.vz[h].st.length-1&&(!b||this.vz[h].st.length-i>b[1]))b=[d,this.vz[h].st.length-i]});if(b)return{li:l.i,dir:b[0]}}return null};
P.planPosilu=function(id){const k=this.kal.find(k=>k.id===id);if(!k||k.hot)return'Podujatie sa už skončilo';if(k.pos){if(k.pos.p!=null)return'Posila je už na ceste';k.pos=null;return'Posila je zrušená'}const q=this.linkaKal(k);if(!q)return'Zo zastávky nejde vhodná linka';k.pos=q;this.zapis('K podujatiu '+k.n+' ('+N(k.st)+') je naplánovaná posila linky '+this.linky[q.li].n+'.','akcia');return true};
P.kalKrok=function(){const T=this.now;for(const k of this.kal){if(k.pos&&k.pos.p==null&&!k.hot){const{li,dir}=k.pos,e=this.vhodne(li)[0];if(e){const c=this.casPosily(li,dir,e,1),i=c.st.indexOf(k.st);if(c.t[i]>=k.t+60){const p=this.posila(li,dir,e,1);p.spat=c.spat;k.pos.p=p.i;k.pos.o=c.t[i];this.vplyv(.4,'Posila vopred k podujatiu','kal'+k.id)}}}
  if(!k.hot&&T>=k.t){k.hot=T;if(k.pevny){const u=this.ud.find(u=>u.k==='zapas'&&T-u.t0<600);if(u&&k.pos&&k.pos.p!=null)this.kUdPos(u,k)}else{const u=this.vytvor('podujatie',null,{kal:k});if(u&&k.pos&&k.pos.p!=null)this.kUdPos(u,k)}}}};
P.kUdPos=function(u,k){u.riesi={v:{k:'posila',n:'Posila '+this.por[k.pos.p].ev.c+' naplánovaná vopred'},pr:this.now,kon:max(this.now+300,k.pos.o+60),od:this.now};u.stav='riesi';if(this.udZaz)this.udZaz(u,u.riesi.v.n)};
// ---------- meškajúce vlaky na Hlavnej stanici: počkajú spoje na ľudí?
const ODK=['Žiliny','Košíc','Kútov','Trnavy','Nových Zámkov','Viedne','Komárna','Brna'];
P.vlakyKrok=function(){const T=this.now,hs=this.hst??=ST('Hlavná stanica'),V=this.vlaky;if(T%60===0&&!this.bezHovorov&&T>this.t0+900&&T<this.t1-1200&&!V.some(v=>!v.hot)&&T>=(this.vlakOd||0)){const h=T/3600%24;if(h>5&&h<23&&this.rng()<[.02,.035,.05][this.o.obt]){const L=G.linkyV(this,hs);if(L.length){const t=T+Math.round(this.rnd(360,600)/60)*60;V.push(this.novyVlak={id:this.uid++,z:ODK[this.rng()*ODK.length|0],m:Math.round(this.rnd(6,28)),t,n:Math.round(this.rnd(60,190)/10)*10,L:L.slice(0,6).map(l=>l.i)});this.vlakOd=T+[3000,2400,1800][this.o.obt]}}}
 for(const v of V){if(v.hot){if(v.cak&&T<v.t+150)continue;continue}if(v.ano)for(const w of this.voz){if(!v.L.includes(w.li)||w.stoj||w.presun||!w.plan||w.st!=='konecna'&&w.st!=='zast')continue;const q=w.plan.stops[w.si];if(q&&q.st===hs&&w.si<w.plan.stops.length-1&&w.until<v.t+100&&w.until>v.t-420){this.zdrz(w,'čakanie na vlak',v.t+100-max(T,w.until));w.until=v.t+100;(v.w=v.w||[]).push(w.id)}}
  if(T>=v.t){v.hot=T;const n=G.prival(this,{},hs,v.n);const c=(v.w||[]).filter(i=>this.voz.some(w=>w.id===i&&w.until>=T)).length;v.cak=c;if(v.ano){this.hodnot(92,v.n*.6,'pripoj',v.L[0]);this.vplyv(c?.4:.1,c?'Spoje počkali na vlak':'Pokyn počkať na vlak')}else if(v.nie){this.hodnot(35,v.n*.4,'pripoj',v.L[0])}else{this.hodnot(25,v.n*.4,'pripoj',v.L[0]);this.vplyv(-.2,'Na vlak nikto nereagoval')}this.zapis('Vlak z '+v.z+' prišiel o '+hm(T)+', na MHD prestupuje asi '+n+' ľudí'+(c?', počkalo '+c+' voz.':'')+'.',v.ano?'dobre':'info')}}
 if(V.length>12)V.shift()};
P.vlakOdp=function(id,ano){const v=this.vlaky.find(v=>v.id===id);if(!v||v.hot)return'Vlak už prišiel';v.ano=ano?1:0;v.nie=ano?0:1;this.zapis('Vlak z '+v.z+': spoje na Hlavnej stanici '+(ano?'počkajú do '+hm(v.t+100):'nečakajú')+'.','akcia');return true};
// ---------- predpoveď na 20 minút dopredu
P.obsNaj=function(li){const a=[];for(const v of this.voz)if(v.li===li&&ziv(v))a.push(v.n/v.ev.T.kap);if(!a.length)return 0;a.sort((x,y)=>y-x);const n=Math.max(1,Math.ceil(a.length/3));return a.slice(0,n).reduce((x,y)=>x+y,0)/n};
P.predKrok=function(){const T=this.now,O=[],x={x:1,noc:false};if(this.o.typ!=='noc'&&T>this.t0+600&&T<this.t1-1500)for(const l of this.linky){if(!this.akt[l.i]||l.nahr||l.stiah)continue;const iv=this.iv(l.i);if(iv>2400)continue;const o=this.obsNaj(l.i),r=S.intenzita(l,1,T+1200,this.o.den)/S.intenzita(l,1,T,this.o.den),b=min(1,o*(1+(r-1)*1.1));
  if(o>=.68&&o<.85&&r>=1&&!this.voz.some(v=>v.li===l.i&&v.p.docas))O.push({id:'p'+l.i,li:l.i,m:l.m,k:'pos',o:b,txt:'je už na '+Math.round(o*100)+' % a ľudí pribúda, do 20 min môže byť plná'});
  if(iv<1500){const n=this.tesne(l.i).length;if(n)O.push({id:'z'+l.i,li:l.i,m:l.m,k:'int',o:.5+n*.1,txt:n>1?'zhlukuje sa, '+n+(n<5?' dvojice idú':' dvojíc ide')+' tesne za sebou':'zhlukuje sa, dve vozidlá idú tesne za sebou'})}}
 for(const k of this.kal)if(!k.hot&&!k.pos&&k.t-T<2700)O.push({id:'k'+k.id,kal:k.id,k:'kal',o:2,m:null,txt:k.n+' o '+hm(k.t)+', '+N(k.st)+', asi '+k.lud+' ľudí'});
 const st=new Map(this.pred.map(p=>[p.id,p]));this.pred=O.sort((a,b)=>(b.li!=null&&this.linky[b.li].prio?1:0)-(a.li!=null&&this.linky[a.li].prio?1:0)||b.o-a.o).slice(0,4).map(p=>({...p,t:st.get(p.id)?.t??T}));const n=this.pred.find(p=>p.t===T&&p.k!=='int');if(n&&T>(this.predT||0)){this.predT=T+900;this.novaPred=n}};
// posila podľa predpovede ide smerom, v ktorom sú vozidlá plnšie
P.posilaPred=function(li){const l=this.linky[li],e=this.vhodne(li)[0];if(!e)return'V zálohe nie je vhodné vozidlo';const o=[0,0];for(const v of this.voz)if(v.li===li&&ziv(v)&&v.plan.z)o[v.plan.z.dir]=max(o[v.plan.z.dir],v.n/v.ev.T.kap);let d=o[1]>o[0]?1:0;if(l.hl[d]==null)d=1-d;const c=this.casPosily(li,d,e,2),p=this.posila(li,d,e,2);p.spat=c.spat;this.vplyv(.3,'Posila podľa predpovede','pp'+li);this.pred=this.pred.filter(p=>p.id!=='p'+li);return e};
// ---------- ranné vypravenie: kým sa čas nepohne, dajú sa vozidlá na linkách prehodiť
P.mozeVyprav=function(){return this.now-this.t0<60};
P.lepsie=function(p){const e=p.ev;if(!e)return null;let b=null;for(const x of this.park){if(x.kde!=='depo'&&x.kde!=='zaloha'||x.T.m!==e.T.m||this.hodi(p,x)||x.T.k!==e.T.k)continue;const sk=x.stav-(x.kde==='zaloha'?25:0);if(!b||sk>b.sk)b={sk,x}}return b&&b.x.stav>e.stav+8?b.x:null};
P.prehod=function(p,x){if(!this.mozeVyprav())return'Vozidlá sú už na trati';const v=this.voz.find(v=>v.p===p);this.vymenPred(p,x);if(v)v.n=min(v.n,x.T.kap);return true};
// vozidlo ide z linky do servisu a nahradí ho iné z vozovne (kariéra)
P.doServisu=function(p){const e=p.ev;let b=null;for(const x of this.park)if(x.kde==='depo'&&x.T.m===e.T.m&&!this.hodi(p,x)&&(!b||(x.T.k===e.T.k)-(b.T.k===e.T.k)>0||x.T.k===b.T.k&&x.stav>b.stav))b=x;if(!b)return'Vo vozovni nie je náhradné vozidlo';const r=this.prehod(p,b);if(r!==true)return r;e.kde='servis';return b};
P.vypravVsetky=function(lim){let n=0;for(const p of this.por.slice().sort((a,b)=>(a.ev?.stav??100)-(b.ev?.stav??100))){if(p.docas||!p.ev||p.ev.stav>=lim)continue;const x=this.lepsie(p);if(x&&this.prehod(p,x)===true)n++}return n};
// ---------- ciele zmeny
const vcas=s=>(s.udH||[]).filter(h=>U[h.k]&&U[h.k].v.length),re=h=>h.z.length?h.z[0][0]-h.t0:null,nez=s=>s.linky.reduce((a,l)=>a+(l.st.nezr||0),0);
P.bezZ=function(){return vcas(this).filter(h=>h.hot&&h.sam&&!h.z.length).length};
const CIELE=G.CIELE={
nezr:{n:'Vynechaj najviac pár spojov',da:s=>s.o.typ!=='noc',f:s=>{const n=nez(s),m=Math.ceil(s.por.length*.06);return[n<=m,'vynechané '+n+', povolených '+m+(!s.fin&&s.hrozi().n?', hrozí '+s.hrozi().n:'')]}},
rychlo:{n:'Rozhodni každú udalosť do 5 minút',da:()=>true,f:s=>{const n=vcas(s).filter(h=>{const r=re(h);return r==null?(h.hot||s.now)-h.t0>300:r>300}).length;return[n===0,n?'neskoro: '+n:'zatiaľ všetky']}},
presne:{n:'Presnosť aspoň 90 %',da:s=>s.pocasie!=='sneh',f:s=>{const x=s.ziva().toc;return[x>=90,Math.floor(x)+' %']}},
spok:{n:'Spokojnosť aspoň 78 %',da:()=>true,f:s=>{const x=s.spokojnost();return[x>=78,Math.floor(x)+' %']}},
rozp:{n:'Zmesti sa do rozpočtu',da:()=>true,f:s=>[s.roz.min<=s.roz.lim,Math.round(s.roz.min/s.roz.lim*100)+' % minutých']},
sprav:{n:'Neignoruj žiadnu správu ani telefonát',da:()=>true,f:s=>[!(s.nicB||s.nicH),s.nicB||s.nicH?'niekto ostal bez odpovede':'zatiaľ všetko']},
poruch:{n:'Najviac 5 porúch vozidiel',da:s=>s.por.length<260,f:s=>{const n=(s.porHist||[]).length;return[n<=5,'poruchy: '+n]}},
vyst:{n:'Nikoho nenechaj bez zásahu',da:()=>true,f:s=>{const n=s.bezZ();return[n===0,n?'bez zásahu: '+n:'zatiaľ nikto']}}
};
P.cieleStav=function(){return(this.ciele3||[]).map(k=>{const[ok,t]=CIELE[k].f(this);return{k,n:CIELE[k].n,ok,t}})};
// ---------- krok každých 10 s
obal('prevadzkaKrok',function(p,a){p.apply(this,a);if(!this.roz)this.mestoInit();const T=this.now,h=this.hovor;
 if(h&&!h.hot&&T>=h.do)this.hovorSam(h);
 if(h&&h.hot&&T-h.hot>240)this.hovor=null;
 if((!h||h.hot)&&!this.bezRadia&&!this.bezHovorov&&T>this.t0+420&&T<this.t1-900&&T>=(this.hovOd||0)&&this.rng()<.02){if(this.novyHovor())this.hovOd=T+[1500,960,600][this.o.obt]}
 if(this.naslH.length)this.naslH=this.naslH.filter(x=>{if(T<x.t)return true;const v=this.voz.find(v=>v.id===x.v&&ziv(v)&&!v.stoj);if(v&&v.si>0&&v.si<v.plan.stops.length-1&&T<this.t1-600)x.k==='porucha'?this.pokazene(v):this.vytvor(x.k,v,{z:'Telefonát vodiča'});return false});
 this.vlakyKrok();if(T%60===0)this.kalKrok();if(T%120===0)this.predKrok()});
})(typeof window!=='undefined'?window:globalThis);
