// Druhá polovica následkov: ďalšie dohry, vplyv nálad na seba navzájom, následky ďalších zásahov, správy cestujúcich a ciele zmeny.
(function(G){'use strict';
const S=G.SIET,D=S.D,P=G.Sim.prototype,SP=G.SPRAVY,EF=G.NASLEDKY,CI=G.CIELE,{AFT,DOBRE,PRAH,rozloz,vahaR,vb,nova}=G.NAS,min=Math.min,max=Math.max,N=i=>D.stan[i][0];
const obal=(m,f)=>{const p=P[m];P[m]=function(...a){return f.call(this,p,a)}};
const plat=(s,k,e)=>{if(s.roz){s.roz.min+=e;s.roz.m[k]=(s.roz.m[k]||0)+e}};
// ---------- čo ešte sa môže stať neskôr
Object.assign(EF,{
peticia:s=>[vb(s,['Obyvatelia spísali petíciu za spoľahlivejšiu MHD.','Na zastávke visí petícia a ľudia sa pri nej zastavujú.','Petíciu proti výpadkom podpísalo za hodinu dvesto ľudí.']),{c:-4,m:-3,x:4}],
rozhlas:s=>[vb(s,['V rádiu pochválili, ako rýchlo dispečing informuje.','Moderátor ranného vysielania poďakoval dispečerom.','Rádio prečítalo váš oznam a ľudia vedeli, čo robiť.']),{c:3,x:-5}],
uznanie:s=>[vb(s,['Vodiči si na nástenku napísali: „Dnes to držalo spolu.“','Zástupca vodičov prišiel dispečingu poďakovať.','V jedálni sa dnes o dispečingu hovorí pekne.']),{v:5}],
vypoved:s=>{if(s.volniVodici().length)s.vodici.pop();return[vb(s,['Vodič podal výpoveď, pohotovosť je o jedného slabšia.','Skúsený vodič odchádza k inému dopravcovi.','Jeden z pohotovosti odovzdal uniformu.']),{v:-5}]},
hliadka:s=>[vb(s,['Hliadka sama od seba postráži rušnú križovatku.','Mestská polícia dnes stráži vyhradené pruhy.','Policajti uvoľnili konečnú skôr, než bolo treba volať.']),{m:3,c:1.5}],
kontrola:s=>s.ziva().toc>=85?[vb(s,['Kontrola z magistrátu odišla spokojná.','Audítor z magistrátu nenašiel, čo vytknúť.']),{m:6,x:-3}]:[vb(s,['Kontrola z magistrátu stála na zastávke dvadsať minút.','Audítor z magistrátu si odniesol plný zápisník výhrad.']),{m:-6,x:4}],
servis:s=>[vb(s,['Dielňa našla chybu skôr, než sa prejavila.','Mechanici stihli opraviť aj to, čo nikto nehlásil.','Preventívna prehliadka zabránila ďalšej poruche.']),{t:5}],
hrdza:s=>[vb(s,['Dielňa našla na vozidle ďalšiu škodu.','Pod kapotou sa ukázal väčší problém, než sa čakalo.','Oprava odhalila ohnutý rám, vozidlo ostáva v dielni.']),{t:-5}],
diely:s=>[vb(s,['Náhradné diely sa minuli, oprava čaká.','Dielňa si požičiava diely z odstavených vozidiel.','Bez dielov mechanici len pozerajú.']),{t:-4,v:-1}],
vlog:s=>[vb(s,['Mladý vloger natáča seriál „Čakám na MHD“.','Vtipné video o zastávke má tisíce pozretí. Vtipné je pre iných.','Na internete koluje obrázok s vaším dispečingom.']),{x:10,c:-2}],
zabudnute:s=>[vb(s,['Médiá si našli inú tému.','Futbal vytlačil MHD z titulných strán.','O dnešnej doprave už noviny nepíšu.']),{x:-12}],
odkaz:s=>[vb(s,['Škola poslala ďakovný list aj s kresbami.','Na dispečing prišiel kôš jabĺk od záhradkárov.','Dom seniorov poslal vodičom koláče.']),{c:2,v:2,m:2}],
zranenie:s=>{plat(s,'pokuta',250);return[vb(s,['Zranený cestujúci žiada odškodné 250 €.','Prišiel list od právnika, škoda je 250 €.']),{c:-2.5,x:3}]},
poslanec:s=>[vb(s,['Poslanec sa pýta na zastupiteľstve, čo robí dispečing.','Poslankyňa žiada mimoriadnu správu o MHD.','Na zastupiteľstve padlo slovo „katastrofa“.']),{m:-5,x:6}],
stavka:s=>s.nasI().st.v<45?['Vodiči hovoria o štrajkovej pohotovosti.',{v:-6,x:10,m:-3}]:['O štrajku sa hovorilo, ale väčšina bola proti.',{v:-1}],
ucen:s=>[vb(s,['Nový vodič sa rýchlo zaučil a jazdí hladko.','Skúsený vodič naučil nováčika šetriť brzdy.']),{v:3,t:2}],
dar:s=>{if(s.roz)s.roz.lim+=200;return[vb(s,['Mestská časť prispela na posily sumou 200 €.','Obchodné centrum zaplatilo 200 € za spoje navyše.']),{m:3}]},
reklamacia:s=>{plat(s,'pokuta',80);return[vb(s,['Pokladňa vracala ľuďom peniaze za lístky, spolu 80 €.','Uznané reklamácie stáli 80 €.']),{c:-1}]},
zastavka:s=>[vb(s,['Niekto v hneve rozbil sklo na zastávke.','Automat na zastávke dostal kopanec a zhasol.']),{c:-2,m:-2}],
susedia:s=>[vb(s,['Obyvatelia ulice sa sťažovali mestu na hluk.','Domová schôdza spísala sťažnosť na nočné škrípanie.']),{c:-1.5,m:-3}],
rekord:s=>s.ziva().toc>=90?['Mesto zverejnilo čísla: dnes jazdí MHD najpresnejšie za celý týždeň.',{c:3,v:2,x:-4}]:null,
taxik:s=>[vb(s,['Ľudia si radšej zavolali taxíky a kolóny hustnú.','Spolujazda dnes zarába na vašich cestujúcich.']),{c:-3,m:-1}],
smer:(s,d,o)=>nova(s,'napor',null,d,o.id,'Na zastávke ostal dav, s ktorým nikto nerátal')
});
for(const k of['rozhlas','uznanie','hliadka','servis','zabudnute','odkaz','ucen','dar','rekord'])DOBRE.add(k);
// ---------- následky zásahov, ktoré doteraz žiadne nemali
Object.assign(AFT,{
'auto.odtah':{z:{m:1},po:[['hliadka',.2,[8,20]]]},'auto.majitel':[['susedia',.15,[8,20]]],'nehoda.policia':{z:{m:1},po:[['hliadka',.2,[8,20]]]},'napatie.cata':{z:{t:3},po:[['servis',.25,[8,20]]]},'trolej.cata':{z:{t:2},po:[['diely',.25,[10,25]]]},
'strom.hasici':{z:{m:2}},'voda.vod':{z:{m:2},po:[['susedia',.2,[10,25]]]},'poziar.has':{z:{m:4}},'plyn.ply':{z:{m:4}},'most.cist':{z:{m:3}},
'zachranari.pre':[['poslanec',.2,[8,20]],['viral',.2,[5,15]]],'zachranari.dis':{z:{m:3,c:1}},'vykolajenie.nak':{z:{t:-1},po:[['hrdza',.45,[10,25]]]},'vykolajenie.zer':{z:{t:2},po:[['vlog',.3,[6,16]]]},
'vysielacky.zal':[['stavka',.15,[10,25]]],'vysielacky.it':{z:{v:2,t:2}},'meniaren.cata':{z:{t:4},po:[['servis',.3,[10,25]]]},'zavej.cata':{z:{t:2,c:1}},'zaplava.has':{z:{m:3}},'horuca.cata':{z:{t:3}},
'vlaky.inf':[['rozhlas',.35,[6,16]],['smer',.25,[5,15]]],'dieta.hl':{z:{m:2},po:[['viral',.2,[6,15]]]},'zviera.vod':{z:{v:-2},po:[['vlog',.25,[5,14]]]},'zviera.odch':{z:{m:1},po:[['odkaz',.2,[10,25]]]},
'smeti.vol':[['susedia',.2,[8,20]]],'smeti.dis':{z:{m:1}},'kanal.vod':{z:{m:2}},'kanal.kuz':[['hrdza',.2,[8,20]]],'kamion.cuv':{z:{m:1},po:[['hliadka',.2,[8,20]]]},'kamion.odt':{z:{m:1}},'zeriav.cata':{z:{t:2},po:[['diely',.2,[10,25]]]},
'dron.cata':{z:{t:1},po:[['vlog',.3,[5,14]]]},'dron.has':{z:{m:1}},'semaf.pol':{z:{m:1},po:[['hliadka',.2,[10,25]]]},'semaf.res':[['u.semaf',.25,[8,20]]],'olej.has':{z:{m:1}},'olej.cis':[['u.nehoda',.15,[5,14]]],
'film.dis':[['odkaz',.25,[10,25]],['vlog',.2,[8,20]]],'film.mp':{z:{m:-1,x:3}},'lesenie.has':{z:{m:2}},'svadba.mp':{z:{m:-1},po:[['vlog',.2,[5,14]]]},'cyklo.dis':{z:{m:1},po:[['rozhlas',.2,[8,20]]]},
'osy.has':{z:{c:1,m:1}},'okno.tech':{z:{t:2,c:1}},'farba.tiah':{z:{t:1},po:[['medzera',.6,[6,14]]]},'gps.nav':{z:{v:2},po:[['vlog',.25,[5,14]]]},'gps.dis':{z:{v:3}},'bomba.pyr':{z:{m:5},po:[['rozhlas',.3,[10,25]]]},
'dunaj.bar':{z:{m:4}},'tabule.res':[['u.tabule',.3,[10,25]]],'tabule.it':{z:{t:2,c:1}},'silv.okno':{z:{m:2},po:[['hliadka',.25,[10,25]]]},'vybity.mob':{z:{t:-1},po:[['u.vybity',.2,[15,35]]]}});
// ---------- volá aj ten, koho ste ešte nepočuli
PRAH.push(['influencer',st=>st.x>38,3600],['primator',st=>st.m<34,4200],['senior',st=>st.c<36,3600],['sklad',st=>st.t<44,3600],['poistovna',st=>st.t<38,4200]);
// ---------- nálady menia jedna druhú: [nálada, podmienka, vety, zmena, dohra]
const NAV=[
['c',x=>x<35,['Ľudia radšej sadajú do áut a kolóny hustnú.','Na zastávkach sa nadáva a vodiči to počujú.','Cestujúci sa medzi sebou varujú pred MHD.'],{m:-2,v:-2},['taxik',.4,[5,15]]],
['c',x=>x>80,['Ľudia vodičom pri vystupovaní ďakujú.','Cestujúci sami uvoľňujú dvere a nastupuje sa rýchlejšie.','Na zastávke niekto napísal „Ďakujeme, MHD“.'],{v:3,m:1}],
['v',x=>x<40,['Vodiči už drobné poruchy nehlásia, vraj to nemá zmysel.','Zo zastávok sa odchádza bez pozdravu aj bez čakania.','Vodiči si berú prestávky presne na sekundu.'],{t:-4,c:-2},['vypoved',.35,[8,20]]],
['v',x=>x>80,['Vodiči si pred jazdou sami skontrolovali svetlá aj dvere.','Vodiči čakajú na dobiehajúcich a ľudia sa usmievajú.','Skúsení vodiči radia novým bez toho, aby ich niekto prosil.'],{t:3,c:2}],
['t',x=>x<50,['Vo vozidlách svieti každé druhé svetlo a všetko hrkoce.','Vodiči si píšu, ktorým vozidlám sa radšej vyhnúť.','Cestujúci fotia pásku, ktorá drží dvere pokope.'],{c:-3,v:-3},['vlog',.35,[5,15]]],
['t',x=>x>80,['Dielňa má čas, tak umyla aj vozidlá.','Vozidlá jazdia ticho a vodiči si to pochvaľujú.','Technici stihli namazať aj škrípajúce dvere.'],{c:2,v:2}],
['m',x=>x<45,['Semafory už MHD neuprednostnia.','Mesto dalo povolenie na výkop a nikomu to nepovedalo.','Hliadky majú vraj dôležitejšiu prácu než vyhradené pruhy.'],{c:-2,v:-1},['u.kolona',.3,[5,15]]],
['m',x=>x>80,['Mesto pustilo električky cez križovatky prednostne.','Mestská polícia dnes stráži vyhradené pruhy.','Magistrát ohlásil výkop vopred. Prvýkrát.'],{c:2.5,v:1}],
['x',x=>x>50,['Na zastávkach stoja kamery a vodiči sú nervózni.','Pod každou správou o MHD sa hádajú stovky ľudí.','Novinári volajú rovno vodičom.'],{v:-3,c:-1.5,m:-2},['poslanec',.35,[6,18]]],
['x',(x,s)=>x<1&&s.now-s.t0>5400,['Noviny dnes o MHD nepíšu. To je najlepšia správa.','Médiá si dispečing nevšímajú, v práci je pokoj.','Najčítanejšia správa dňa je o počasí.'],{v:1.5,m:1}]];
obal('prevadzkaKrok',function(p,a){p.apply(this,a);const T=this.now;if(T%60||T<this.t0+1500||T>this.t1-600)return;const n=this.nasI();if(T-(n.tr2||this.t0)<1500)return;const M=NAV.filter(q=>q[1](n.st[q[0]],this));if(!M.length)return;n.tr2=T;const q=vb(this,M),z=n.poN=n.poN||{},k=NAV.indexOf(q),t=q[2][(z[k]=(z[k]??-1)+1)%q[2].length],id=this.stopa({c:'Dôvera cestujúcich',v:'Nálada vodičov',t:'Stav techniky',m:'Polícia a mesto',x:'Pozornosť médií'}[q[0]]+(n.st[q[0]]>60?' je vysoko':q[0]==='x'&&n.st.x>50?' je vysoko':q[0]==='x'?' opadla':' je nízko'),{typ:'st'});this.krokN(id,t,q[3]);if(q[4])this.potom(id,...q[4])});
// ---------- správy cestujúcich, ktoré hýbu aj vodičmi, technikou, mestom a médiami
// [popis, ...[váha, 'odpoveď | nálady | neskôr']], D dispečer na miesto, K čata koľají, V treba vysielačku, S stiahnuť, d zdržanie, e eurá
const jaz=s=>s.voz.filter(v=>v.plan&&!v.presun&&(v.st==='ide'||v.st==='zast')&&v.si>0&&v.si<v.plan.stops.length-2&&!s.linky[v.li].nahr);
const kde=v=>v.plan.stops[min(v.si,v.plan.stops.length-1)].st;
const MA=/(^| )(D|K|V)( |$)/,vlajka=(O,f)=>O.slice(1).some(([,t])=>(t.split('|')[1]||'').trim().split(/\s+/).includes(f));
const NS={
sofer:{typ:'staznost',vh:3.4,v:v=>v.n>3,s:[['Vodič linky {l} telefonuje a jednou rukou drží volant.',.8],['Vodič linky {l} stále s niekým hovorí. Možno je to len vysielačka.',.1]],o:{
 vol:['Hneď vodiča upozorniť',['r','Telefón je preč. Ďakujem.|V c3 t1 v-1'],['R','Bola to vysielačka, je mi trápne.|V v-3 c1']],
 zap:['Zapísať na pohovor',['R','V poriadku.|v-2'],['r','A dovtedy sa mám modliť?|c-3 v-1|viral:.35:4-12']],
 dik:['Vodičom veríme',['R','Máte pravdu, ospravedlňujem sa.|v3'],['r','Mám to na videu.|c-4 x4|viral:.6:3-10']]}},
slusny:{typ:'info',vh:2.2,v:()=>true,s:[['Vodič linky {l} pomohol babke s taškou až na chodník.',.05],['Vodič linky {l} je veľmi milý, celú cestu sa rozpráva s deťmi za kabínou.',.7]],o:{
 poc:['Odkázať mu pochvalu',['R','Vodičovi sa určite zdvihne nálada.|V v5 c2|pochvala:.3:6-16'],['r','Aj za jazdy? Čudné, ale dobre.|V v2 c-2']],
 ver:['Zverejniť príbeh',['R','Už to zdieľam.|c4 v3 x-6|rozhlas:.35:8-20'],['r','Pod príspevkom píšu, že vodič sa má pozerať na cestu.|c-2 x7 v-2']],
 dik:['Poďakovať za správu',[1,'Nemáte za čo.|c0.8']]}},
spina:{typ:'staznost',vh:2.8,v:v=>v.ev.stav<85,s:[['Vozidlo {c} je lepkavé od podlahy po strop.',.7],['Vo vozidle {c} je pod sedadlom pár papierikov.',.05]],o:{
 cis:['Vyčistí sa na konečnej',['r','Rozdiel vidno na prvý pohľad.|c4 t1 e40'],['R','Kvôli papieriku? Ste dôslední.|c2 e40']],
 noc:['Vyčistíme ho v noci',['R','Jasné, vydrží.|c0.5'],['r','A dnes si mám kam sadnúť?|c-3|staznost:.3:6-16']],
 lud:['Špinia to cestujúci',['R','To máte pravdu.|c0'],['r','Takže som na vine ja.|c-5 x3|viral:.4:4-12']]}},
hrkot:{typ:'info',vh:2.6,v:v=>v.ev.stav<75,s:[['Pod podlahou vozidla {c} niečo búcha pri každom kolese.',.85],['Vo vozidle {c} trochu hrká okno. Dá sa to opraviť?',.15]],o:{
 tech:['Technik to pozrie na konečnej',['r','Technik vyniesol poriadny kus železa.|D t6 v2 c2'],['R','Stačil papierik do rámu.|D t1 c1']],
 sta:['Stiahnuť vozidlo',['r','Radšej počkám na ďalší spoj.|S t4 c1|medzera:.6:7-15'],['R','Kvôli oknu? Meškám.|S c-3|medzera:.7:7-15']],
 nic:['Vziať na vedomie',['R','Hrká ďalej.|c0'],['r','Búcha to čoraz viac.|t-4 c-1|porucha:.7:4-12']]}},
radar:{typ:'staznost',vh:2.2,v:v=>v.ev.T.m>0&&v.n>2,s:[['Linka {l} letí ako na pretekoch, držím sa oboma rukami.',.8],['Linka {l} ide rýchlejšie než zvyčajne. Je to v poriadku?',.1]],o:{
 spom:['Povedať vodičovi, nech spomalí',['r','Už sa dá aj sedieť.|V c3 v-1'],['R','Teraz sa vlečieme a budem meškať.|V c-2 v-1']],
 vysv:['Vysvetliť, že doháňa meškanie',['R','Rozumiem, ďakujem.|c2'],['r','Radšej neskoro než v nemocnici.|c-3|brzda:.4:2-8;staznost:.3:6-16']],
 dik:['Poďakovať za správu',['R','Nemáte za čo!|c1'],['r','Dávam to na internet.|c-3 x4|viral:.5:4-12']]}},
stlp:{typ:'info',vh:2,st:1,s:[['Pri zastávke {z} sa nakláňa stĺp trakčného vedenia.',.75],['Pri zastávke {z} sa zo stĺpa odlepila výstražná nálepka.',.02]],o:{
 dis:['Dispečer to preverí',['r','Prišiel, zavolal čatu a stĺp zaistili.|D t4 c2 m1'],['R','Prišiel a nálepku vymenil.|D c0.5']],
 cat:['Ohlásiť mestu',['r','Mesto uzavrelo chodník. Rýchlosť obdivujem.|m3 c1'],['R','Mesto odpísalo, že stĺp je váš.|m-4']],
 nic:['Vziať na vedomie',['R','Dobre, hlavne že o tom viete.|c0'],['r','Snáď vydrží.|t-3|u.trolej:.5:5-16']]}},
dieraCh:{typ:'staznost',vh:2.2,st:1,s:[['Na zastávke {z} je diera, zapadol mi do nej kočík.',.7],['Na zastávke {z} je menšia mláka, dá sa obísť.',.03]],o:{
 dis:['Dispečer ju zakryje',['r','Doska a kužeľ, výborne.|D c4 m1'],['R','Prišiel a mláku zamietol.|D c1']],
 mes:['Posunúť to mestu',['r','Mesto prisľúbilo opravu do piatku.|m-1 c1'],['R','Mesto odpísalo, že mláky nerieši.|m-4']],
 osp:['Ospravedlniť sa',['R','Nič sa nestalo.|c1'],['r','Ospravedlnením dieru nezasypete.|c-3|zranenie:.35:6-18']]}},
novin:{typ:'otazka',vh:1.8,s:[['Píšem o MHD diplomovku. Koľko ľudí dnes veziete?',.1],['Píšem článok, prečo dnes MHD zlyháva. Dáte mi čísla?',.8]],o:{
 cis:['Poslať presné čísla',['R','Ďakujem, máte tam poďakovanie.|c2 x-3'],['r','Vďaka. Čísla hovoria v tom váš prospech aj neprospech.|x-3 c1']],
 poz:['Pozvať na dispečing',['r','To zmenilo môj pohľad. Článok bude iný.|x-9 c3 v1'],['R','To bude najlepšia kapitola!|c2 v2']],
 nie:['Čísla neposkytujeme',['R','Škoda, pomohlo by mi to.|c-2'],['r','Aj to je odpoveď. Do článku.|x9 c-3|novinar:.5:5-15']]}},
kamera:{typ:'info',vh:1.8,v:v=>v.n>5,s:[['Vo vozidle {c} niekto kradne z tašiek. Má zelenú bundu.',.9],['Vo vozidle {c} si muž obzerá tašky ľudí. Možno len hľadá miesto.',.05]],o:{
 pol:['Hliadka počká na zastávke',['r','Mali ho aj s troma peňaženkami.|m3 c5 v2|pochvala:.4:6-18'],['R','Hľadal si len miesto a hliadka ho vypočúvala.|m-6 c-2|staznost:.4:5-15']],
 vod:['Vodič upozorní ľudí v rozhlase',['r','Ten muž rýchlo vystúpil.|V c3 v1'],['R','Ľudia si chytili tašky, ale nič sa nedialo.|V c-1']],
 dik:['Poďakovať',['R','Už si sadol, je to v poriadku.|c0'],['r','Práve som prišla o peňaženku aj ja.|c-6 x3|viral:.4:4-14']]}},
revi:{typ:'staznost',vh:2.4,v:v=>v.n>8,s:[['Revízori v linke {l} kričia na dôchodkyňu.',.8],['Revízor v linke {l} mi dal pokutu, chýbala mi jedna zóna. Mal pravdu?',.1]],o:{
 zas:['Preveriť to s vedúcim kontroly',['r','Revízor sa jej ospravedlnil.|c4 v-1 x-2'],['R','Revízor mal pravdu a zbytočne ho vypočúvali.|v-4 c-2']],
 pov:['Vysvetliť pravidlá',['R','Rozumiem, nabudúce si kúpim správny lístok.|c1'],['r','Tie pozná, ale kričať netreba.|c-3|viral:.4:4-12']],
 poc:['Zastať sa revízora',['R','Dobre, pravidlá sú pravidlá.|v3 c1'],['r','Zastávate sa ho? Za krik?|c-5 x5|viral:.5:4-12;peticia:.2:12-30']]}},
hudbaV:{typ:'staznost',vh:2,v:()=>true,s:[['Vodič linky {l} má tak nahlas hudbu, že nepočujem zastávky.',.7],['Vodič linky {l} má zapnuté rádio, zastávky však počuť.',.05]],o:{
 vyp:['Poprosiť vodiča, nech stíši',['r','Stíšil a ospravedlnil sa do mikrofónu.|V c3 v-1'],['R','Vypol ho, hoci nikomu neprekážalo.|V v-4 c-1']],
 nech:['Nechať ho tak',['R','Máte pravdu, nikomu neprekáža.|v2 c1'],['r','Prešla som dve zastávky.|c-4|staznost:.35:5-15']],
 osp:['Ospravedlniť sa',[1,'Aspoň ste odpísali.|c0.7']]}},
skolaO:{typ:'otazka',vh:1.8,s:[['Zajtra ideme s triedou do múzea. Dá sa objednať miesto?',.3],['Zajtra ideme na výlet, je nás len desať. Treba to hlásiť vopred?',.02]],o:{
 ano:['Áno, pripravíme miesto',['R','Ďakujeme, deti sa tešia.|c3 v3 x-3|odkaz:.6:10-25'],['r','Skvelé, spolieham sa na to.|c2 e60']],
 roz:['Poradiť menej plný spoj',['r','To je praktické, ďakujem.|c2 m1'],['R','Dobre, pôjdeme o deviatej.|c0']],
 nie:['Teraz to neriešime',['R','Škoda, stačila krátka odpoveď.|c-3 v-1'],['r','Dobre, pôjdeme pešo.|c-2 m-1']]}},
kabel:{typ:'info',vh:2,st:1,s:[['Na zastávke {z} iskrí svetlo a kvapká naň voda.',.9],['Na zastávke {z} bliká svetlo, inak je všetko suché.',.15]],o:{
 dis:['Dispečer ho odpojí',['r','Odpojené. Hasič vraví, že to bolo o chvíľu.|D c4 m3 t2'],['R','Už nebliká, ale ani nesvieti.|D c0.5']],
 has:['Volať hasičov',['r','Hasiči prišli za štyri minúty.|m2 c4'],['R','Hasiči vymenili žiarovku. Neradi.|m-6']],
 zap:['Zapísať poruchu',['R','To stačí.|t1'],['r','A keď to niekoho kopne?|c-4 t-2|zranenie:.4:5-15']]}},
senio:{typ:'staznost',vh:2.4,v:v=>v.n>2,s:[['Vodič linky {l} sa rozbehol, kým som si sadala. Skoro som spadla.',.6],['Vodič linky {l} sa rozbehol trochu prudko. Nič sa mi nestalo.',.05]],o:{
 odk:['Odkázať vodičovi, nech počká',['r','Už čaká na každého. Ďakujem.|V c4 v-1'],['R','Vodič sa ospravedlnil, ďakujem.|V c1 v-1']],
 osp:['Ospravedlniť sa',['R','Ďakujem, to mi stačí.|c1'],['r','Dobre. Budem sa držať.|c1|zranenie:.15:8-20']],
 rad:['Poradiť, nech sa drží',['R','Držím sa, nebojte sa.|c0'],['r','Mám osemdesiat a dve tašky.|c-5|staznost:.5:5-15']]}},
vypni:{typ:'info',vh:1.6,v:v=>v.ev.T.m===2,s:[['Autobus {c} pred nami dymí ako rušeň.',.85],['Z autobusu {c} ide biela para. Je to v poriadku?',.1]],o:{
 sta:['Stiahnuť na kontrolu',['r','Dielňa našla prasknuté tesnenie.|S t6 m1|medzera:.5:7-15'],['R','Bola to naozaj len para.|S c-2|medzera:.6:7-15']],
 tech:['Technik ho skontroluje',['r','Technik doplnil olej, dym ustal.|D t5'],['R','Všetko v norme.|D t1']],
 dik:['Poďakovať',['R','Nemáte za čo.|c0.5'],['r','Dýcham to už tretiu križovatku.|t-4 c-2 m-2|porucha:.5:4-14']]}},
dobro:{typ:'otazka',vh:1.8,s:[['Robíme zbierku pre útulok, smieme dať plagáty do vozidiel?',.05],['Chceme dnes v bežnej električke usporiadať diskotéku. Smieme?',.85]],o:{
 ano:['Áno, súhlasíme',['R','Útulok ďakuje!|c4 x-4 m1|odkaz:.4:10-25'],['r','Výborne, reproduktory už nesieme!|c-2 v-5 t-2|viral:.4:8-20']],
 maj:['Ponúknuť vlastné vozidlo',['r','Vlastná električka? Ste úžasní.|c3 e140 x-5'],['R','Stačili by nám plagáty, ale ďakujeme.|c2 e140']],
 nie:['Odmietnuť',['r','Tak v parku. Dobre.|v1'],['R','Ani pre útulok?|c-4 x3']]}},
strasidlo:{typ:'info',vh:1.6,v:v=>v.n>3,s:[['Vo vozidle {c} je veľký pavúk. Čo máme robiť?',.4],['Vo vozidle {c} sa plazí had! Naozajstný!',.9]],o:{
 sta:['Vyprázdniť vozidlo, volať odchyt',['r','Had je späť u majiteľa. Kričali sme všetci.|S c2 v3 m1|vlog:.5:4-12;medzera:.5:7-15'],['R','Vyprázdnili ste autobus kvôli pavúkovi?|S c-3|medzera:.6:7-15']],
 vod:['Vodič to skontroluje',['R','Vyniesol ho v pohári. Hrdina.|V c3 v1 d1'],['r','Vodič vybehol skôr než my.|V v-7 c-1 d3|viral:.5:4-12']],
 nic:['Odporučiť presadnúť si',['R','Dobre, presadám dopredu.|c-1'],['r','Presadnúť si? K HADOVI?|c-6 x5|viral:.7:3-10']]}},
mobilA:{typ:'staznost',vh:2.4,s:[['Aplikácia mi strhla dvojnásobok za lístok.',.6],['Aplikácia mi strhla lístok dvakrát, jeden sa už vrátil. Je to v poriadku?',.1]],o:{
 vrat:['Vrátiť peniaze hneď',['r','Rýchlejšie ako banka. Ďakujem.|c4 e10'],['R','Už mi ich vrátili, ale ďakujem.|c1 e10']],
 form:['Poslať na formulár',['R','Formulár kvôli jednej otázke?|c-1'],['r','Formulár má osem strán.|c-4|staznost:.3:6-16;reklamacia:.4:8-20']],
 osp:['Ospravedlniť sa',['R','Nič sa nestalo.|c0.5'],['r','A peniaze?|c-2|reklamacia:.4:8-20']]}},
cyklista:{typ:'staznost',vh:1.8,v:v=>v.ev.T.m>0,s:[['Autobus {c} ma pri predbiehaní skoro vytlačil z cesty.',.75],['Autobus {c} ma predbehol dosť blízko, ale nič sa nestalo.',.15]],o:{
 poh:['Preveriť s vodičom',['r','Ospravedlnil sa, mal slepý uhol.|V c3 m1 v-1'],['R','Vodič si to pamätá, odstup vraj dodržal.|V v-2']],
 osp:['Ospravedlniť sa a poslať na školenie',['r','To oceňujem, komunita to uvidí.|c3 m2 v-2 x-3'],['R','Školenie je azda priveľa.|v-5']],
 dik:['Poďakovať za správu',['R','Nemáte za čo.|c1 v1'],['r','Ďakujete mi za to, že žijem?|c-5 x6|viral:.5:4-12;poslanec:.25:10-25']]}},
turistaS:{typ:'otazka',vh:1.8,st:1,s:[['Stojíme na {z}, päťdesiat turistov. Smieme nastúpiť naraz?',.7],['Stojíme na {z}, šesť turistov s kuframi. Zmestíme sa naraz?',.03]],o:{
 dva:['Poradiť dva spoje po sebe',['r','Sprievodkyňa vás chváli.|c3 v2'],['R','Dva spoje pre šiestich? No dobre.|c-1']],
 ano:['Áno, nastúpte',['R','Zmestili sme sa.|c1'],['r','Zmestili sme sa. Tí ostatní nie.|c-3 v-3|smer:.3:4-12']],
 bus:['Poslať dispečera na miesto',['r','Rozdelil nás ako učiteľ.|D c4 m1'],['R','Pomohol nám s kuframi.|D c2']]}},
cakaren:{typ:'staznost',vh:2.2,st:1,s:[['Na zastávke {z} spí pán na lavičke a neodpovedá.',.75],['Na zastávke {z} podriemkava pán na lavičke, inak vyzerá v poriadku.',.1]],o:{
 zz:['Volať záchranku',['r','Bol podchladený. Prišli včas.|c5 m1'],['R','Záchranári zobudili pána, ktorý čakal na spoj.|m-6 x3']],
 dis:['Dispečer sa pozrie',['r','Zohnal mu teplé miesto. Pekné od vás.|D c4 m2'],['R','Len čaká na spoj, je v poriadku.|D c2']],
 mp:['Poslať mestskú políciu',['r','Odviezli ho do útulku.|m-1 c2'],['R','Policajti zobudili pána, ktorý čakal na spoj.|m-5']]}},
oznamZ:{typ:'staznost',vh:2.4,st:1,s:[['Na zastávke {z} visí tri mesiace starý oznam o výluke.',.6],['Na zastávke {z} je v ozname preklep, ale rozumieť mu je.',.05]],o:{
 dis:['Dispečer ho vymení',['r','Už sa dá veriť tomu, čo visí.|D c3'],['R','Už je tam správny, ďakujem.|D c0.5']],
 zap:['Zapísať podnet',['R','Dobre.|c0.5'],['r','Ľudia tu čakajú na spoj, ktorý nejde.|c-3|peticia:.2:10-25']],
 dik:['Poďakovať',['R','Nemáte za čo.|c1'],['r','A zvesí ho kto?|c-2.5']]}},
klima2:{typ:'staznost',vh:2.4,v:v=>v.n>3,da:s=>s.pocasie!=='sneh',s:[['Vo vozidle {c} je klimatizácia na najvyššom stupni, mrzneme.',.5],['Vodič vo vozidle {c} odmieta otvoriť okno, vraj mu fúka.',.7]],o:{
 vod:['Povedať vodičovi',['R','Prestavil to, je tu príjemne.|V c3'],['r','Otvoril, ale celú cestu frfle.|V c2 v-3']],
 zap:['Zapísať do servisu',['r','Dielňa nastaví regulátor.|t2 c0.5'],['R','To mi teraz nepomôže.|c-1.5 t1']],
 rad:['Poradiť presadnúť si',['R','Vzadu je lepšie.|c0.5'],['r','Všade je rovnako.|c-3']]}},
pracaV:{typ:'otazka',vh:1.6,s:[['Hľadáte vodičov? Mám preukaz aj chuť.',.1],['Hľadáte vodičov? Preukaz mi vrátia o mesiac.',.9]],o:{
 poz:['Pozvať na pohovor dnes',['R','O hodinu som u vás!|v4 c1|ucen:.5:15-35'],['r','Prišiel som na mopede. Bez preukazu.|v-2 m-3']],
 for:['Poslať formulár',['R','Dobre, vyplním ho večer.|c1'],['r','Kolónku „tresty“ vynechám.|c0']],
 nie:['Nikoho nehľadáme',['r','Skúsim taxík.|v1'],['R','A pritom vraj vodiči chýbajú.|c-2 v-3 x2']]}},
kvietok:{typ:'info',vh:1.6,st:1,s:[['Na zastávke {z} sme s deťmi zasadili kvety. Môžu tam ostať?',.03],['Na zastávke {z} niekto vysypal hlinu na koľaje.',.75]],o:{
 dik:['Poďakovať a pochváliť',['R','Deti sa tešia. Prídeme polievať.|c4 m2 x-3|rozhlas:.25:8-20'],['r','Pochváliť? Za hlinu na koľajach?|c-3 t-2|u.vykolajenie:.08:5-14']],
 dis:['Poslať dispečera',['r','Vyčistil to skôr, než prišla električka.|D t3 c2'],['R','Dispečer potvrdil, že neprekážajú.|D c1 v1']],
 mes:['Odovzdať mestu',['r','Mesto poslalo čističov.|m1 t1'],['R','Mesto chce za kvety povolenie.|c-4 m-2']]}},
vynechal:{typ:'staznost',vh:3,v:v=>v.n/v.ev.T.kap>.4,s:[['Linka {l} práve prešla zastávku bez zastavenia. Mával som!',.7],['Linka {l} nezastavila. Možno preto, že stojím ďaleko od označníka.',.1]],o:{
 vys:['Zistiť, prečo nezastavila',['r','Vodič vás nevidel, dáva si pozor.|V c3 v-1'],['R','Vodič tam nikoho nevidel. Nabudúce prídem bližšie.|V c1']],
 osp:['Ospravedlniť sa',['R','Nič sa nedeje, idem ďalším.|c1'],['r','Ospravedlnením sa domov nedostanem.|c-3']],
 plno:['Povedať, že bola plná',['R','Možno aj bola.|c0'],['r','Videl som prázdne sedadlá.|c-5|viral:.4:4-12;peticia:.2:12-28']]}},
lekar:{typ:'otazka',vh:1.8,s:[['O štyridsať minút mám operáciu a spoj mešká. Čo mám robiť?',.9],['O dve hodiny mám prehliadku a spoj mešká. Stihnem to?',.1]],o:{
 taxi:['Poslať taxi na náš účet',['r','Stihol som to. Nezabudnem vám to.|c6 e35 x-4|pochvala:.6:8-20'],['R','Stihlo by sa to aj autobusom, ale ďakujem.|c1 e35']],
 spoj:['Nájsť najrýchlejší prestup',['r','Beriem to, snáď to stihnem.|c1|peticia:.1:10-20'],['R','Ďakujem, to stihnem.|c2']],
 osp:['Ospravedlniť sa',['R','Nič to, mám ešte čas.|c0'],['r','Volám do nemocnice, že neprídem.|c-6 x3|viral:.4:5-14']]}},
zlava:{typ:'otazka',vh:1.8,s:[['Otec má zľavu zo zákona, no kontrola mu dala pokutu. Čo teraz?',.8],['Otec dostal pokutu, preukaz na zľavu nechal doma. Čo teraz?',.2]],o:{
 zru:['Pokutu preveríme a zrušíme',['r','Otec vás pozdravuje.|c4 v-1 m1'],['R','Rýchlo vybavené, ďakujeme.|c1']],
 pok:['Nech príde s preukazom na pokladňu',['R','Dobre, zajtra sa tam zastaví.|c1'],['r','Má osemdesiat a zlé nohy.|c-3|staznost:.4:6-16']],
 nie:['Pravidlá platia pre všetkých',['R','Rozumieme, preukaz mal mať pri sebe.|c-1'],['r','Zákon tiež. Idem s tým ďalej.|c-5 m-3|poslanec:.35:8-20;novinar:.25:8-18']]}},
zlodej:{typ:'info',vh:1.6,st:1,s:[['Na zastávke {z} niekto odskrutkúva cestovné poriadky.',.8],['Na zastávke {z} niekto vymieňa poriadky, má vestu dopravcu. Je to váš človek?',.05]],o:{
 pol:['Volať políciu',['r','Zberateľ. Doma mal celú linku.|m3 c2|vlog:.3:5-14'],['R','Zadržali vášho vlastného pracovníka.|m-6 v-5']],
 dis:['Poslať dispečera',['r','Ušiel, ale poriadky ostali.|D c2'],['R','Pracovníci si podali ruky.|D v1']],
 dik:['Vziať na vedomie',['R','Vyzerá to pekne.|c0.5'],['r','Už tu nie je žiadny poriadok. Doslova.|c-4 m-1|staznost:.4:5-15']]}}
};
for(const k in NS){const d=NS[k];SP[k]={typ:d.typ,vh:d.vh,vlastne:1,
 mk(s){if(d.da&&!d.da(s))return;const V=d.v||d.st?s.vyber(jaz(s).filter(d.v||(()=>true))):null;if((d.v||d.st)&&!V)return;const n=s.nasI(),I=d.s.map((x,i)=>i),cer=I.filter(i=>!n.sit['s'+k+i]),i=vb(s,cer.length?cer:I);n.sit['s'+k+i]=1;const st=V?d.st?V.plan.stops[V.si+1].st:kde(V):null,t=d.s[i][0].replace('{l}',V?s.linky[V.li].n:'').replace('{c}',V?V.ev.c:'').replace('{z}',V?N(st):'');
  return{r:d.s[i][1],txt:t,...(V?{li:V.li,ps:st}:{}),...(V&&d.v?{v:V.id}:{}),...(V&&d.st?{st}:{}),opts:Object.keys(d.o).map(q=>({k:q,n:d.o[q][0]}))}},
 ok(s,m,q){const O=d.o[q];if(vlajka(O,'D')&&s.zdroje.dispecer.v.length>=s.zdroje.dispecer.k)return'dispečerské auto je v teréne';return vlajka(O,'V')&&s.bezRadia?'vysielačky nejdú':''},
 od(s,m,q){const O=d.o[q].slice(1);let w=s.rng()*O.reduce((a,x)=>a+vahaR(x[0],m.r),0),x=O.at(-1);for(const y of O){w-=vahaR(y[0],m.r);if(w<=0){x=y;break}}const f=rozloz(x[1]),v=m.v!=null?s.voz.find(v=>v.id===m.v&&v.st!=='koniec'&&v.plan):null;
  if(f.f.D)s.vyslat('dispecer',10,m.st??(v?v.plan.stops.at(-1).st:m.ps));if(f.f.e)plat(s,'ine',f.f.e);if(f.f.S&&v)s.stiahni(v);if(f.f.d&&v)s.drzT(v,f.f.d);
  m.f=f;const z=f.z,b=(z.c||0)+(z.v||0)*.6+(z.t||0)*.5+(z.m||0)*.6-(z.x||0)*.4;return[b/6,f.re]}}}
obal('vahaSp',function(p,a){const d=SP[a[0]];return d.vlastne?d.vh*this.opak('pocS',a[0]):p.apply(this,a)});
// nálady hýbu priamo, preto sa takáto odpoveď neráta ešte raz cez dôveru
obal('vplyvSpravy',function(p,a){const m=this._m;if(m&&m.f){this.bonS=(this.bonS||0)+a[0];return}return p.apply(this,a)});
obal('odpovedz',function(p,a){const m=(this.spravy||[]).find(m=>m.id===a[0]),bolo=m&&m.hot,r=p.apply(this,a);if(!m||bolo||m.hot!==this.now||!m.f)return r;const f=m.f;delete m.f;const id=this.stopa('Cestujúcemu: '+m.odp,{typ:'spr',li:m.li});m.bz=this.krokN(id,m.re,f.z,1);for(const[k,q,t]of f.po)if(k!=='medzera'||m.li!=null)m.po=this.potom(id,k,q,t,{v:m.v,li:m.li,z:f.z.v||f.z.c||0,...(k.startsWith('u.')&&m.st!=null?{st:m.st}:{})})||m.po;return r});
// ---------- ďalšie ciele zmeny
const nal=(k,x)=>s=>{const y=s.nasI().st[k];return[k==='x'?y<=x:y>=x,'teraz '+Math.round(k==='x'?100-y:y)]};
Object.assign(CI,{
dov:{n:'Skonči s dôverou cestujúcich aspoň 62',da:()=>true,f:nal('c',62)},
nalV:{n:'Skonči s náladou vodičov aspoň 74',da:()=>true,f:nal('v',74)},
tech:{n:'Skonči so stavom techniky aspoň 74',da:()=>true,f:nal('t',74)},
mesto:{n:'Skonči u polície a mesta aspoň na 70',da:()=>true,f:nal('m',70)},
med:{n:'Skonči u novinárov aspoň na 88',da:()=>true,f:nal('x',12)},
siete:{n:'Nech sa nič zlé nedostane na sociálne siete',da:()=>true,f:s=>{const n=s.nasI().vir||0;return[!n,n?'príspevky: '+n:'zatiaľ nič']}},
dohry:{n:'Najviac 4 zlé dohry rozhodnutí',da:()=>true,f:s=>{const n=s.nasI().zle||0;return[n<=4,'zlé dohry: '+n]}},
telef:{n:'Zdvihni každý telefonát do 2 minút',da:()=>true,f:s=>{const n=s.nasI().nesk||0,h=s.hovor,c=h&&!h.hot&&s.now-h.t>120?1:0;return[!(n+c),n+c?'neskoro: '+(n+c):'zatiaľ všetky']}}});
obal('krokN',function(p,a){const b=p.apply(this,a);if(a[1]&&!a[3]&&b.sp<-.05){const n=this.nasI();n.zle=(n.zle||0)+1}return b});
obal('odpovedzH',function(p,a){const h=this.hovor,t=h&&!h.hot?this.now-h.t:0,r=p.apply(this,a);if(r===true&&t>120){const n=this.nasI();n.nesk=(n.nesk||0)+1}return r});
obal('hovorSam',function(p,a){const n=this.nasI();n.nesk=(n.nesk||0)+1;return p.apply(this,a)});
{const f=EF.viral;EF.viral=(s,d,o)=>{const n=s.nasI();n.vir=(n.vir||0)+1;return f(s,d,o)}}
G.SPRAVY_NOVE=NS;
})(typeof window!=='undefined'?window:globalThis);
