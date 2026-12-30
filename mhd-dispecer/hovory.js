// Telefonáty dispečingu. Každý má viac situácií: [text, skryté riziko 0 až 1, podmienka]. Podľa textu sa dá odhadnúť, ktorá odpoveď je tentoraz správna.
// Odpoveď: [popis, ...[váha, 'čo povie | hneď | neskôr']]; váha 'r' rastie s rizikom, 'R' klesá.
// Hneď: c dôvera, v vodiči, t technika, m polícia a mesto, x médiá, d zdržanie v min, e eurá; S stiahnuť vozidlo, T technik, P posila, B dohnať, X nenaberať, O pomaly, Y vystriedať, L vodič navyše, l vodič menej, r rozpočet hore, R rozpočet dole.
// Neskôr: následok:šanca:od-do minút.
(function(G){'use strict';
const N=i=>G.SIET.D.stan[i][0],dalsia=v=>N(v.plan.stops[Math.min(v.si,v.plan.stops.length-1)].st),hyp=Math.hypot;
G.HOVORY={
dvere:{vh:3,s:[['Zadné dvere sa nedovierajú, musím ich pritlačiť rukou.',.35],['Zadné dvere sa za jazdy pootvorili asi na dva prsty. Ľudia sa radšej odsunuli.',.9],['Dvere sa zavrú až na tretí pokus. V lište je asi kamienok.',.1]],o:{
 ano:['Pokračuj, dávaj na ne pozor',['R','Držia. Idem ďalej.|v1'],['r','Ako poviete, ale nepáči sa mi to.|v-3|u.dvere:.8:3-9;viral:.3:8-18']],
 skus:['Zastav a skontroluj ich',['R','Bol v nich konár, už sa zatvárajú.|d3 v2 t1 c1'],['r','Rameno je ohnuté. Podopreté je, ale na ako dlho?|d4 v1|u.dvere:.3:10-24']],
 kon:['Dojazdi a zájdi do zálohy',[1,'Rozumiem, na konečnej končím.|S v1 t2|medzera:.65:9-18']]}},
kontrolka:{vh:3,s:[['Svieti mi oranžová kontrolka, ale vozidlo ide normálne.',.12],['Svieti mi červená kontrolka a volant sa chveje.',.9,(s,v)=>v.ev.T.m>0],['Svieti mi červená kontrolka a cítim vibrácie od podvozka.',.85,(s,v)=>v.ev.T.m===0],['Kontrolka bliká len v zákrutách. Možno je to iba kábel.',.4]],o:{
 ano:['Jazdi ďalej, sleduj to',['R','Zhasla sama. Falošný poplach.|v1'],['r','Dobre, ale zapíšte si, že to hlásim.|v-3 t-4|porucha:.85:3-10']],
 pom:['Jazdi ďalej, ale pomaly',['R','Idem opatrne, trochu mešknem.|O c-1'],['r','Idem krokom, vibrácie neprestali.|O c-1 v-1|porucha:.45:8-20']],
 tech:['Technik ťa počká na konečnej',['r','Dobre, že ste ho poslali. Vraj to viselo na vlásku.|T v4 t6'],['R','Technik len vymenil poistku. Aspoň máme istotu.|T v2 t2']]}},
zavrat:{vh:2,s:[['Točí sa mi hlava, ale do konečnej to azda zvládnem.',.55],['Rozmazane vidím a potím sa. Radšej volám hneď.',.95],['Nemám dnes obed a trochu sa mi točí hlava.',.2]],o:{
 ano:['Skús to dojazdiť',['R','Už je lepšie, rožok pomohol.|v-1'],['r','Skúsim.|v-5|unava:.8:2-7;ucho:.5:10-25']],
 stop:['Hneď zastav a oddýchni si',['r','Ďakujem. Päť minút a uvidíme.|d6 v5 c-1|chor:.3:15-35'],['R','Stačila minúta a voda. Ideme.|d3 v3']],
 vym:['Na konečnej ťa vystriedame',['R','Vďaka, dovtedy to dám.|Y v4'],['r','Dovtedy to nejako vydržím.|Y v2|unava:.35:3-8']]}},
hadka:{vh:3,da:(s,v)=>v.n>22,s:[['Vzadu sa hádajú dvaja cestujúci a začína to byť hlučné.',.45],['Dvaja chlapi sa vzadu strkajú, jeden drží fľašu.',.95],['Dve panie sa hádajú, či má byť otvorené okno.',.05]],o:{
 ano:['Jazdi ďalej, upokoja sa',['R','Už sa smejú. Dobre, že sa nestálo.|c1 v1'],['r','Sledujem ich v zrkadle.|v-4|u.vytrznost:.8:1-6;viral:.35:8-18']],
 hlas:['Vyzvi ich cez reproduktor',['R','Pomohlo to, sú ticho.|v2 c1'],['r','Teraz kričia na mňa.|v-3|u.vytrznost:.5:1-5']],
 mp:['Zastav, volám mestskú políciu',['r','Hliadka si ich odviedla. Ľudia tlieskali.|d5 v5 c3 m1'],['R','Policajti sa pýtajú, či to myslíme vážne.|d6 c-4 m-6|viral:.25:5-14']]}},
skolka:{vh:2,da:(s,v)=>v.si>0&&v.si<v.plan.stops.length-2,s:[[(s,v)=>`Na zastávke ${dalsia(v)} dobieha škôlka, asi dvadsať detí.`,.3],[(s,v)=>`Škôlka je ešte cez dva prechody od zastávky ${dalsia(v)} a učiteľka máva. Bude to chvíľu trvať.`,.8]],o:{
 ano:['Počkaj na ne',['R','Deti mávajú, ideme.|d2 c3 v1|pochvala:.25:8-20'],['r','Obúvali sme aj stratenú topánku. Štyri minúty sú preč.|d4 c-1']],
 nie:['Nečakaj, máš poriadok',['r','Učiteľka len mávla rukou, vraj pôjdu ďalším.|v0'],['R','Boli už pri dverách. Dve plačú.|c-4 v-2|viral:.35:5-15']]}},
zhluk:{vh:4,da:(s,v)=>(v.mesk||0)<=30&&!v.blokOd&&s.predoMnou(v)<s.iv(v.li)*.35,s:[['Idem tesne za kolegom z našej linky a vozím vzduch. Mám sa zdržať?',.3],['Vozidlo našej linky je tesne predo mnou, ale za mnou nikto dlho nejde.',.8]],o:{
 ano:['Zdrž sa 3 minúty',['R','Dobre, spravím medzeru.|d3 c2 v1'],['r','Stojím a ľudia za mnou čakajú o to dlhšie.|d3 c-3']],
 pred:['Vymeňte sa, ber zastávky namiesto neho',['r','Striedame sa, funguje to.|c3 v2'],['R','Zmätok, ľudia nevedia, kam nastúpiť.|c-2']],
 nie:['Pokračuj podľa poriadku',['R','Idem, obaja poloprázdni.|c-1'],['r','Rozumiem, aspoň nebude diera za nami.|c1']]}},
plno:{vh:4,da:(s,v)=>v.n/v.ev.T.kap>.8,s:[['Mám plno, ľudia stoja na schodoch.',.5],['Mám plno a na ďalšej zastávke vidím ďalší dav aj s kočíkmi.',.85],['Vpredu je plno, vzadu sa dá tancovať. Ľudia sa nechcú posunúť.',.1]],o:{
 ano:['Ďalej ber len vystupujúcich',['r','Pomohlo to, ide sa svižnejšie. Vonku nadávajú.|X c-2 v3'],['R','Ľudia vonku vidia voľné miesta a búchajú na dvere.|X c-6|viral:.35:4-12']],
 pros:['Popros ich, nech sa posunú',['R','Posunuli sa a zmestili sme všetkých.|d1 c4 v1'],['r','Niet kam. Jednej pani prišlo mdlo.|d2 c-2 v-2|u.zdravie:.3:2-8']],
 pos:['Zastavuj, posielam posilu',['r','Výborne, ľuďom to poviem.|P c4 v3'],['R','Dobre, ale mne už polovica vystúpila.|P c1']]}},
strata:{vh:2,da:(s,v)=>v.n>5,s:[['Na sedadle ostala taška s notebookom. Majiteľka práve vystúpila a ešte ju vidím.',.1],['Na sedadle ostal školský vak, dieťa už zašlo za roh.',.7]],o:{
 ano:['Zastav a zavolaj na ňu',['R','Stihlo sa to, veľmi ďakuje.|d1 c3 v2|pochvala:.3:6-18'],['r','Nikde nikoho. Dve minúty sú preč a ľudia šomrú.|d2 c-2']],
 nie:['Odovzdaj to na konečnej',['r','Dobre, zapíšem to do nálezov.|c1'],['R','Beží za nami a máva. Ľudia to vidia tiež.|c-4']]}},
wc:{vh:2.2,s:[['Potrebujem si súrne odskočiť. Do konečnej to nevydržím.',.9],['Hodilo by sa mi odskočiť si, ale do konečnej mi chýba osem minút.',.3]],o:{
 ano:['Zastav, máš tri minúty',['r','Práca hneď vyzerá krajšie.|d3 v5 c-1'],['R','Dobre. Ľudia vo dverách sa pýtajú, na čo čakáme.|d3 v2 c-3']],
 kon:['Na konečnej ti pridám čas',['R','To je férové.|v3'],['r','Skúsim to, ale pôjdem rýchlo.|v-1|brzda:.3:2-7']],
 nie:['Musíš vydržať',['R','No dobre.|v-3'],['r','To si zapamätám.|v-9|ucho:.8:6-20;chor:.2:15-30']]}},
spi:{vh:2,da:(s,v)=>v.n>3,s:[['Vzadu spí cestujúci a nedá sa zobudiť. Dýcha, ale má studené ruky.',.9],['Vzadu spí mladík, cítiť z neho včerajšiu oslavu.',.2]],o:{
 zz:['Zastav, volám záchranku',['r','Lekár vraví, že sme prišli včas.|d6 c4 v4|pochvala:.5:10-25'],['R','Záchranári ho zobudili a vynadali nám.|d6 c-4 m-5']],
 skus:['Skús ho zobudiť ešte raz',['R','Prebral sa a pýta sa, či je v Rači.|d1 c1 v1'],['r','Otvoril oči a znova odpadol.|d1 v-2|u.zdravie:.9:1-3']],
 ano:['Nechaj ho spať do konečnej',['R','Chrápe na celé vozidlo.|c0'],['r','Nemám z toho dobrý pocit.|v-4|u.zdravie:.85:2-7;viral:.4:12-25']]}},
kufor:{vh:2.2,da:(s,v)=>v.n>5,s:[['Pri dverách stojí kufor a nikto sa k nemu nehlási.',.35],['Pri dverách stojí taška, z ktorej trčia drôty. Nikto sa k nej nehlási.',.8],['Pri dverách stojí ružový detský kufrík s jednorožcom.',.05]],o:{
 hlas:['Opýtaj sa cez rozhlas',['R','Prihlásila sa majiteľka, zaspala vpredu.|c2 v1'],['r','Nikto. A ľudia sa začali tlačiť k dverám.|c-3 v-2|u.predmet:.6:1-4']],
 pol:['Zastav, vysaď ľudí, volám políciu',['r','Pyrotechnik vraví, že postup bol správny. Bola to vysielačka.|d8 c1 v5 m4'],['R','Polícia otvorila kufor plný plyšákov. Videa už idú von.|d8 c-5 m-6|viral:.6:3-10']],
 ano:['Vezmi ho na konečnú',['R','Dobre, odovzdám ho.|v0'],['r','Cestujúci si ho všimli a spustili paniku.|c-5 v-3|viral:.6:3-12']]}},
uzko:{vh:2,da:(s,v)=>v.ev.T.m>0,s:[['Stavbári zúžili cestu. Prejdem, ale len na centimetre.',.7],['Pri kraji stojí dodávka. Zrkadlo by malo prejsť.',.35]],o:{
 pom:['Prejdi krokom, niekto ťa navedie',[1,'Navádza ma stavbár, ideme.|d2 v2']],
 ano:['Prejdi, stíhaš poriadok',['R','Prešlo to. Bez dychu, ale prešlo.|v-1 c1'],['r','Zatajte dych.|v-4|u.zrazka:.55:1-3;pokuta:.5:10-25']],
 dis:['Počkaj, vybavím odsunutie',['r','Odtiahli to. Cesta je voľná aj pre ostatných.|d4 m2 c2 v2'],['R','Čakám zbytočne, prešiel by aj kamión.|d5 c-3']]}},
smerovka:{vh:1.8,da:(s,v)=>v.ev.T.m>0,s:[['Nesvieti mi ľavá smerovka. Mám ešte dva okruhy.',.5],['Nesvieti mi ani jedna smerovka a stmieva sa.',.9,s=>s.now>61200],['Smerovka bliká dvojnásobne rýchlo, zrejme odchádza žiarovka.',.15]],o:{
 kon:['Vymeň žiarovku na konečnej',['R','Náhradnú mám v kabíne.|v2 t2'],['r','Dovtedy si dám pozor.|v0 t1|u.nehoda:.2:3-10']],
 ano:['Jazdi, kým sa dá',['R','Zatiaľ svieti.|t-1'],['r','Z kabíny rukou znamenie nedám.|v-4 t-2|u.nehoda:.45:3-12;pokuta:.3:10-25']],
 zal:['Dojazdi a vymeň vozidlo',['r','Rozumiem, tak je to správne.|S v2 t2|medzera:.6:9-18'],['R','Pre jednu žiarovku? Dobre.|S v-1|medzera:.7:9-18']]}},
oslava:{vh:1.2,s:[['Pani na prvom sedadle má dnes deväťdesiat. Môžem jej cez rozhlas zablahoželať?',.1],['Partia vzadu ma prosí, nech cez rozhlas pozdravím ženícha. Už tretíkrát.',.75]],o:{
 ano:['Jasné, pridaj aj pozdrav od nás',['R','Spievalo celé vozidlo!|c4 v4 x-3|pochvala:.4:5-15'],['r','Teraz chcú mikrofón. A pesničku.|c-2 v-1|staznost:.4:5-15']],
 nie:['Rozhlas je len na hlásenia',['r','Zafučali a dali pokoj.|v1'],['R','Škoda. Poviem jej to osobne.|v-2 c-1']]}},
automat:{vh:2,da:(s,v)=>v.n>5,s:[['Automat na lístky nefunguje a ľudia sa ma pýtajú, čo majú robiť.',.4],['Automat zobral pani dvadsaťeurovku a lístok nevydal.',.7]],o:{
 ano:['Nech idú, poruchu zapíšem',['R','To im poviem hneď.|c3 v2 e40'],['r','Pani chce svoje peniaze a nemá od vás nič písomné.|c-2 e40|staznost:.5:6-18']],
 apl:['Odkáž ich na aplikáciu',['R','Mladší už klikajú.|c1'],['r','Pani ukazuje telefón s tlačidlami.|c-3']],
 pot:['Zapíš meno a vráť im to na pokladni',['r','Pani sa upokojila, má to napísané.|d1 c4 v1'],['R','Zapisujem dvadsať mien, stojíme.|d4 c-2 v-3']]}},
otazky:{vh:2.5,da:(s,v)=>s.ud.some(u=>u.stav!=='hotovo'&&u.x&&hyp(u.x-v.x,u.y-v.y)<1500&&u.v!==v.id),s:[['Cestujúci sa pýtajú, čo je to vpredu a či majú vystúpiť.',.5],['Ľudia už vidia majáky a niektorí chcú von medzi zastávkami.',.8]],o:{
 pravda:['Povedz im pravdu aj odhad času',[1,'Upokojili sa. Aspoň vedia, na čom sú.|c4 v2']],
 nic:['Povedz, že o chvíľu pôjdeš',['R','Zatiaľ mi veria.|c-1'],['r','Už mi neverí nikto.|c-5 v-3|viral:.35:4-12']],
 von:['Otvor dvere, nech idú pešo',['R','Pár ich vystúpilo a poďakovalo.|c2'],['r','Vyšli medzi autá, jeden takmer spadol.|c-2 m-4 x4|u.zdravie:.2:1-4']]}},
kolega:{vh:1.8,da:(s,v)=>s.predoMnou(v)<900,s:[['Vozidlo našej linky predo mnou má plno a u mňa je voľno.',.3],['Kolega predo mnou je plný, ale ja mám za sebou dlhú medzeru.',.8]],o:{
 pred:['Nabliž sa a preber ľudí',['R','Idem si po nich.|B c3 v1'],['r','Ľudia sú u mňa, no za mnou je ešte väčšia diera.|B c-3']],
 drz:['Drž si odstup',['r','Dobre, idem podľa poriadku.|c1'],['R','Ľudia nechápu, prečo sa vlečiem poloprázdnym vozidlom.|c-2']]}},
sneh:{vh:4,da:s=>s.pocasie==='sneh',s:[['Na schodoch mám ľad a ľudia sa kĺžu.',.7],['Koľaje pod snehom nevidím, idem podľa pamäti.',.8,(s,v)=>v.ev.T.m===0],['Do kopca mi prekĺzavajú kolesá.',.75,(s,v)=>v.ev.T.m>0]],o:{
 ano:['Zastav a posyp',[1,'Posypané, ideme bezpečne.|d3 v2 c1']],
 pom:['Pokračuj krokom',['R','Pomaly, ale ideme.|O v1 c-1'],['r','Idem krokom, aj tak ma to ťahá.|O v-1 c-1|u.zdravie:.2:3-10']],
 nie:['Pokračuj, stíhaš poriadok',['R','Vyšlo to.|c1 v-2'],['r','Vy sedíte v teple.|v-6|u.zdravie:.45:2-9;ucho:.6:8-20']]}},
teplo:{vh:4,da:s=>s.pocasie==='teplo',s:[['V kabíne mám štyridsať stupňov a došla mi voda.',.8],['Klimatizácia v kabíne len fúka teplý vzduch.',.45]],o:{
 voda:['Dispečer ti privezie vodu',[1,'Ste poklad.|T v6 c0']],
 kon:['Na konečnej máš päť minút v tieni',['R','Dovtedy to dám.|v3'],['r','Dovtedy ešte štyri zastávky. Skúsim.|v1|unava:.3:3-9']],
 nie:['Ešte vydrž',['R','Dobre.|v-4'],['r','Ľahko sa to hovorí z klimatizovanej miestnosti.|v-9|unava:.55:3-10;ucho:.7:8-20']]}},
pes:{vh:2,da:(s,v)=>v.n>4,s:[['Nastúpil pán s veľkým psom bez košíka. Pes spí, ale ľudia sa boja.',.25],['Nastúpil pes bez košíka, vrčí na deti a majiteľ sa smeje.',.9]],o:{
 kos:['Bez košíka nech vystúpia',['r','Vystúpili a deti prestali plakať.|d2 c3 v2'],['R','Pán ukazuje preukaz asistenčného psa. Celý voz na mňa pozerá.|d3 c-6 x6|viral:.6:4-14']],
 vzad:['Nech prejde dozadu od ľudí',['R','Pes si ľahol a je pokoj.|c2 v1'],['r','Po ceste dozadu chňapol po kabelke.|c-4 v-2|u.zdravie:.3:1-5;staznost:.6:6-15']],
 ano:['Nechaj to tak',['R','Pes medzitým zaspal ešte tvrdšie.|c0'],['r','Jedna pani vystúpila v slzách.|c-4 v-2|viral:.4:5-15']]}},
skor:{vh:1.8,s:[['Dcéra má o hodinu vystúpenie. Dalo by sa dnes skončiť skôr?',.3],['Volali mi z nemocnice kvôli mame. Potrebujem skončiť čo najskôr.',.95],['Kamaráti ma volajú na hokej. Nešlo by to dnes skôr?',.02]],o:{
 vym:['Na konečnej ťa vystriedame',['r','Toto vám nezabudnem.|Y v10|ucho:.8:8-20;pomoc:.25:15-35'],['R','Paráda, vďaka!|Y v4']],
 nie:['Dnes to nejde, chýbajú ľudia',['R','Chápem, bol to len pokus.|v-1'],['r','Takže mama počká. Rozumiem.|v-14|ucho:1:4-12;chor:.6:6-20']],
 usk:['Dokonči okruh a uvidíme',['R','Dobre, ozvem sa.|v1'],['r','Neviem sa sústrediť, ale idem.|v-4|unava:.35:3-10;znova:.7:8-15']]}},
skor2:{vh:0,s:[['Volám znova kvôli tej nemocnici. Okruh je hotový, čo teraz?',.95]],o:{
 vym:['Choď, na konečnej ťa vystriedame',[1,'Ďakujem. Naozaj.|Y v9|ucho:.8:6-15']],nie:['Ešte jeden okruh',[1,'Tak teda nie. Vypínam vysielačku.|v-14 S|ucho:1:3-10;medzera:.9:6-14;chor:.7:6-18']]}},
brzdy:{vh:2.6,s:[['Pri brzdení to pískne, inak brzdí dobre.',.2],['Brzdový pedál ide hlbšie než ráno.',.95],['Brzdy cítiť spáleninou po každej zastávke.',.75]],o:{
 ano:['Jazdi ďalej',['R','Píska, ale ide.|c-1 t-1'],['r','Beriem to na vedomie, nie na zodpovednosť.|v-6 t-5|u.zrazka:.45:3-11;porucha:.6:4-12']],
 tech:['Technik ťa počká na konečnej',['r','Technik neveril, že sa s tým dalo dôjsť.|T v5 t7'],['R','Len prach na kotúčoch, vyčistené.|T v2 t2']],
 stop:['Okamžite odstav vozidlo',['r','Odstavené. Správne rozhodnutie, bol tam únik.|S v6 t6 c-1|medzera:.8:6-14'],['R','Kvôli písknutiu? Dvesto ľudí hľadá iný spoj.|S c-5 v-2|medzera:.9:6-14']]}},
opity:{vh:2.2,da:(s,v)=>v.si>1,s:[['Na zastávke chce nastúpiť pán, ktorý sotva stojí. Je pokojný.',.3],['Nastupuje opitý chlap a nadáva každému, kto sa naňho pozrie.',.9]],o:{
 vez:['Vezmi ho, posaď ho k sebe',['R','Sedí a rozpráva mi o vnúčatách.|c2 v1'],['r','Už pľuje na sedadlo.|c-4 v-5|u.vytrznost:.75:1-6']],
 nie:['Neber ho, zavri dvere',['r','Ostal na zastávke, ľudia si vydýchli.|c2 v3'],['R','Spadol pri obrubníku a niekto to natočil.|c-5 x6 m-3|viral:.6:4-12']],
 mp:['Neber ho, posielam k nemu hliadku',['R','Hliadka ho odviezla domov.|d1 c2 m-1 v2'],['r','Rozkopol zastávku, ale hliadka ho už má.|d2 v2 m1 e60']]}},
vozik:{vh:2.4,da:(s,v)=>v.n>2,s:[['Na zastávke čaká pán na vozíku a plošina sa zasekla v polovici.',.6],['Pán na vozíku sa nezmestí, na mieste stoja tri kočíky.',.35]],o:{
 pom:['Vystúp a pomôž mu s ľuďmi',['R','Traja cestujúci pomohli a je dnu.|d3 c5 v2|pochvala:.45:6-18'],['r','Trvalo to päť minút, ale je dnu.|d5 c4 v1']],
 dal:['Nech počká na ďalší spoj',['R','Povedal, že je na to zvyknutý. To ma mrzí.|c-3 v-3|viral:.3:5-15'],['r','Čaká už na tretí spoj. Volá mu známy z novín.|c-6 x10 v-3|novinar:.7:5-15']],
 taxi:['Pošlem mu taxi na náš účet',[1,'Pán bol prekvapený a poďakoval.|c4 e35 v1|pochvala:.3:8-20']]}},
mimo:{vh:1.8,da:(s,v)=>v.n>4&&v.si>1,s:[['Mladá žena ma prosí zastaviť mimo zastávky, vraj ju niekto sleduje.',.9],['Pán chce vystúpiť priamo pred svojou bránou, vraj ho bolia nohy.',.1]],o:{
 ano:['Zastav na bezpečnom mieste',['r','Vystúpila pri otvorenom obchode a ten druhý ostal dnu.|d1 c5 v3|pochvala:.5:8-20'],['R','Teraz chcú traja ďalší ku svojej bráne.|d2 c-2']],
 nie:['Len na zastávke',['R','Zamrmlal a sadol si.|v1'],['r','Vystúpila na zastávke a on za ňou.|c-6 x8 v-5|viral:.7:4-12;novinar:.4:10-20']],
 pol:['Nech ostane vpredu, volám políciu',['r','Hliadka čakala na zastávke. Ten muž je u nich.|c5 m3 v5|pochvala:.5:8-20'],['R','Kvôli bolavým nohám? Hliadka sa nesmiala.|m-7 c-1']]}},
revizor:{vh:2,da:(s,v)=>v.n>10,s:[['Revízori chcú, aby vozidlo stálo, kým príde polícia. Ide o jeden lístok.',.25],['Revízorom ušiel chlap, ktorý jedného z nich udrel. Je ešte vnútri.',.95]],o:{
 stoj:['Zavri dvere a čakaj na políciu',['r','Polícia ho zobrala. Revízor je v poriadku.|d6 v5 m3 c1'],['R','Osemdesiat ľudí mešká kvôli jednému lístku.|d6 c-6 v-2|viral:.45:4-12']],
 jed:['Jazdi, vybavia to na zastávke',['R','Vystúpili spolu a hádajú sa vonku.|c2 v1'],['r','Rozrazil dvere a ušiel.|v-6 m-3 c-2 t-2|ucho:.6:6-16']]}},
hudba:{vh:1.6,da:(s,v)=>v.n>18,s:[['Fanúšikovia spievajú a skáču, vozidlo sa hojdá.',.7],['Dôchodcovia vzadu nahlas spievajú, zatiaľ to nikomu neprekáža.',.05]],o:{
 nechaj:['Nechaj ich spievať',['R','Pridali sa aj ostatní. Mám zimomriavky.|c4 v3 x-4|pochvala:.35:5-15'],['r','Práve odpadla lišta zo stropu.|t-4 c-2 v-2|u.okno:.45:2-8']],
 ticho:['Vyzvi ich, nech prestanú',['r','Sadli si a len pískajú.|c1 v1'],['R','Prestali a urazili sa. Vraj nikomu neprekážali.|c-3']],
 stop:['Zastav, kým sa neupokoja',['r','Po troch minútach pochopili.|d3 c-1 v3'],['R','Vozidlo na nás pozerá ako na bláznov.|d3 c-4']]}},
tuk:{vh:2,da:(s,v)=>v.ev.T.m>0,s:[['Pri rozjazde mi zrkadlo ťuklo do auta. Škrabanec, vodič auta je pokojný.',.2],['Ťukli sme sa zrkadlami a vodič auta mi stojí pred vozidlom a kričí.',.8]],o:{
 pap:['Spíšte to a pokračuj',['R','Dve minúty, podpis a hotovo.|d2 v2 e30'],['r','Nechce podpísať nič, stojíme.|d5 v-2|pokuta:.4:12-30']],
 pol:['Počkaj na políciu',['r','Polícia mu vysvetlila, čo je prednosť.|d7 v4 m-1'],['R','Čakáme na hliadku pre škrabanec.|d7 c-4 m-4']],
 jed:['Pokračuj, vyrieši sa to neskôr',['R','Mávol rukou, že nič sa nestalo.|c1'],['r','Ide za mnou a trúbi. Vraj ide o útek od nehody.|v-6 m-6|pokuta:.8:8-20;viral:.4:5-15']]}},
buch:{vh:2.2,da:(s,v)=>v.ev.T.m===0,s:[['Na výhybke to pod kolesami tresklo. Od včera je to horšie.',.85],['Na výhybke to buchlo, asi kamienok.',.2]],o:{
 cata:['Pošlem tam čatu koľají',['r','Čata našla prasknutý svar. Dobrá robota.|e120 t7 v3 m0'],['R','Čata našla kamienok. Stálo to 120 €.|e120 v1']],
 pom:['Prechádzajte tam krokom',['R','Dobre, poviem to aj ostatným.|c-1 v1'],['r','Krokom to drží, zatiaľ.|c-1|u.kolajnica:.35:8-20']],
 nic:['Zapíšem to, jazdi ďalej',['R','V poriadku.|v0'],['r','Keď sa niečo stane, v denníku to je.|v-3 t-3|u.kolajnica:.65:4-14;u.vykolajenie:.12:8-18']]}},
zberac:{vh:2.2,da:(s,v)=>v.ev.T.m===1,s:[['Zberač mi už druhýkrát vypadol z troleja, vždy na tom istom mieste.',.85],['Zberač vypadol, asi od rýchlej zákruty.',.2]],o:{
 nas:['Nasaď ho a pokračuj',['R','Nasadený, ideme.|d1 v0'],['r','Nasadený. Kolega za mnou hlási to isté.|d1 v-2 t-2|u.trolej:.5:4-14']],
 cata:['Čata pozrie trolej na tom mieste',['r','Držiak visel na jednej skrutke.|e240 t6 v3'],['R','Trolej je v poriadku.|e240']],
 pom:['Jazdite tam pomaly',['R','Dobre.|c-1'],['r','Pomaly to prejde, ale iskrí.|c-1|u.trolej:.25:8-20']]}},
nafta:{vh:2,da:(s,v)=>v.ev.T.m===2&&!/elek|vodík/i.test(v.ev.T.n||''),s:[['Svieti mi rezerva. Ráno niekto nenatankoval.',.75],['Palivomer skáče, raz ukazuje polovicu, raz nulu.',.5]],o:{
 ano:['Na dva okruhy to vystačí',['R','Vystačilo.|v-1'],['r','Tak uvidíme.|v-3|porucha:.7:6-16;ucho:.4:10-20']],
 tank:['Na konečnej choď natankovať',[1,'Idem tankovať a hneď sa vraciam.|S v2|medzera:.6:8-16']],
 vym:['Technik ti dovezie kanister',[1,'Dvadsať litrov do večera stačí.|T v3 e60']]}},
video:{vh:1.8,da:(s,v)=>v.n>6,s:[['Mladík nakrúca mňa aj prístrojovú dosku a komentuje to naživo.',.6],['Dievča nakrúca video o tom, ako sa jazdí v kabíne. Pýta sa na povolenie.',.1]],o:{
 ano:['Usmej sa a jazdi',['R','Video má tisíc srdiečok.|c3 v2 x-6|pochvala:.4:6-16'],['r','Číta mi komentáre nahlas.|v-3 x5|brzda:.2:2-8']],
 nie:['Popros o koniec nakrúcania',['r','Prestal, ale hovorí, že má na to právo.|v2 x3'],['R','Bola sklamaná.|c-2']],
 von:['Nech vystúpi',['r','Vystúpil a nakrúca ďalej zvonku.|v3 c-2 x8|viral:.6:3-10'],['R','Vysadiť ju za úsmev do kamery?|c-6 x12|viral:.8:3-10;novinar:.4:8-18']]}},
strecha:{vh:3.5,da:s=>s.pocasie==='dazd',s:[['Cez strop mi kvapká na sedadlá.',.3],['Voda tečie po stene priamo k elektrike.',.95]],o:{
 ano:['Presaď ľudí a pokračuj',['R','Máme v rade voľných šesť sedadiel. Mokrých.|c-1'],['r','Práve zablikali všetky svetlá.|v-4 t-4|u.dym:.4:3-9;porucha:.5:3-10']],
 zal:['Dojazdi a zájdi do zálohy',['r','Rozumné. V rozvádzači bola voda.|S v4 t5|medzera:.7:8-16'],['R','Kvôli kvapkám? Dobre.|S c-2|medzera:.8:8-16']],
 tech:['Technik to na konečnej utesní',['R','Páska a je pokoj.|T v2 t2'],['r','Technik vypol polovicu okruhov, ale ide to.|T v3 t4']]}},
bezci:{vh:2,da:(s,v)=>v.mesk>90&&v.n>6,s:[['Meškám a ľudia mi vravia, že im o chvíľu ide vlak.',.7],['Meškám, ale prípoj na konečnej má kolega a vie o mne.',.15]],o:{
 doh:['Pridaj, kde sa dá',['R','Dobieham bez problémov.|B c2'],['r','Pridávam. Na semaforoch už neváham.|B v-2 c1|brzda:.35:2-8;pokuta:.25:10-25']],
 vyn:['Vynechaj málo používané zastávky',['r','Vlak stihli všetci. Dvaja pešo nadávajú.|X c2'],['R','Vynechali sme tri zastávky a nič to neprinieslo.|X c-4|staznost:.5:6-15']],
 kl:['Jazdi bezpečne, ospravedlň sa',['R','Dobre, pochopili to.|v3 c1'],['r','Pätnásť ľudí práve videlo odchádzať vlak.|v3 c-4|viral:.25:5-14']]}},
nadcas:{vh:1.6,s:[['Počuť, že večer chýba človek. Môžem si to zobrať, ak mi dáte zajtra voľno.',.2],['Zoberiem si aj večer, ale jazdím už desiatu hodinu.',.9]],o:{
 ano:['Dohodnuté, ďakujem',['R','Dohodnuté.|L v4'],['r','Dobre. Kávu mám.|L v1|unava:.6:5-15;pokuta:.3:15-35']],
 nie:['Ďakujem, ale choď si oddýchnuť',['r','Asi máte pravdu.|v5'],['R','Ako chcete, ponuka bola.|v-2']]}},
jedlo:{vh:1.6,da:(s,v)=>v.n>5,s:[['Niekto si vzadu otvoril rybu s cibuľou. Ľudia vystupujú aj predčasne.',.6],['Niekto si vzadu rozbalil kebab, trochu ho cítiť.',.3]],o:{
 rozh:['Popros o ohľad cez rozhlas',['R','Ospravedlnil sa a odložil ho.|c2 v1'],['r','Dojedol a zapýtal si servítku.|c-1']],
 zast:['Zastav a vyvetraj',['r','Dýcha sa hneď lepšie.|d2 c2'],['R','Kým vetráme, ľudia nadávajú na meškanie.|d2 c-2']],
 nic:['To vydržíte',['R','Vydržíme.|v0'],['r','Štyria prestúpili na zadné vozidlo.|c-3 v-2']]}},
par:{vh:2,da:(s,v)=>s.linky[v.li].st.dep>12,s:[['Na konečnej nemám kde stáť, blokujú ju zásobovacie autá.',.6],['Na konečnej stojí jedno auto s blikačkami, vraj hneď odíde.',.2]],o:{
 pol:['Volám mestskú políciu',['r','Tri papuče a máme konečnú späť.|m-1 v3 c1'],['R','Odišiel skôr, než prišla hliadka.|m-5']],
 cak:['Počkaj, vybavia to',['R','Už odišiel.|d1 v1'],['r','Stojíme v druhom rade a trúbia na nás.|d5 v-3 c-2']],
 skor:['Otoč sa o zastávku skôr',['r','Funguje to, len poslednú zastávku treba dôjsť pešo.|c-1 v2'],['R','Ľudia nechápu, prečo vystupujú inde.|c-4']]}}
};
// ---------- volajú aj iní: vedenie, novinári, polícia, vozovňa
G.HOVORY_ORG={
novinar:{kto:'Novinárka',vh:.5,s:[['Dostali sme video z vašej linky. O desať minút to ide von. Vyjadríte sa?',.7],['Pripravujeme článok o dnešnej doprave. Čo sa u vás deje?',.3]],o:{
 pravda:['Povedať, čo sa stalo a čo robíme',['R','Ďakujem, napíšem aj vašu stranu.|c4 x-20'],['r','Oceňujem to. Titulok však bude ostrý.|c1 x-12']],
 nic:['Bez komentára',['R','Dobre, napíšem to bez vás.|x10 c-3'],['r','Takže „dispečing mlčí“. Ďakujem.|x18 c-7|vedenie2:1:4-10']],
 zvon:['Zvaliť to na vodiča',['R','Zaujímavé. Overím si to.|v-10 x4|ucho:1:3-10'],['r','Vodič nám pred chvíľou tvrdil opak.|v-14 x20 c-6|ucho:1:3-8;vedenie2:.8:4-10']]}},
vedenie:{kto:'Riaditeľ prevádzky',vh:.35,s:[['Volajú mi z magistrátu, čo sa to dnes deje. Čo im mám povedať?',.7],['Pozerám na čísla. Potrebujete niečo, alebo to zvládnete?',.35]],o:{
 pomoc:['Potrebujeme peniaze na zásahy',['r','Dobre, uvoľním vám 300 €. Ale chcem výsledok.|r c0'],['R','Podľa čísel to zvládate aj bez toho.|v-1']],
 plan:['Vysvetliť, čo sa rieši a dokedy',['R','Toto chcem počuť. Ďakujem.|c2 m4 x-6'],['r','Plán beriem. O hodinu si ho overím.|m2 x-4|vedenie2:.5:20-40']],
 vina:['Povedať, že za to môžu iní',['R','To mi nestačí.|m-5 R'],['r','To už mi dnes povedali traja. Rozpočet krátim.|m-6 R v-4']]}},
odbory:{kto:'Zástupca vodičov',vh:.3,s:[['Ľudia sa sťažujú, že ich dispečing neberie vážne. Hrozí, že nikto nezoberie nadčas.',.8],['Vodiči chcú vedieť, kedy budú mať dnes prestávky.',.4]],o:{
 sluz:['Sľúbiť prestávky a dodržať ich',[1,'Dobre, odkážem to ďalej.|v14 c-1']],
 pen:['Ponúknuť odmenu za dnešok',['R','To sa bude počúvať dobre.|v12 e200'],['r','Peniaze vezmú, ale ide im o slušnosť.|v7 e200']],
 nie:['Teraz na to nie je čas',['R','Vyriadim. Nepoteší ich to.|v-6'],['r','Tak si dnes hľadajte náhradníkov sami.|v-14 l l|chor:.8:4-15']]}},
policajt:{kto:'Operačné stredisko polície',vh:.3,s:[['Dnes nás voláte ku každej maličkosti. Hliadky chýbajú inde.',.8],['Od vás dnes prichádza dosť hlásení. Zatiaľ to stíhame, ale ako to bude ďalej?',.2]],o:{
 osp:['Sľúbiť, že budeme volať len k vážnym veciam',['r','Dobre, platí. Volajte k vážnym veciam.|m16'],['R','Ďakujeme, tak na tom budeme robiť spolu.|m8']],
 ano:['Ponúknuť im pomoc našich dispečerov',['R','Vďaka, máte to u nás.|m12 c-2|pomocP:.6:10-25'],['r','Pomoc berieme, ale nabudúce zvážte, kedy voláte.|m7']],
 nie:['Odmietnuť, budeme volať vždy',['R','Zapamätáme si to.|m-10 c2'],['r','Tak sa nečudujte, keď prídeme neskôr.|m-14']]}},
dielna:{kto:'Majster z dielne',vh:.4,s:[['Tri vozidlá na linkách mali byť včera v servise. Každú chvíľu sa môžu pokaziť.',.9],['Môžem dnes prezrieť dve vozidlá, ak mi ich pošlete.',.4]],o:{
 pos:['Pošli mechanika na konečné',[1,'Dobre, obíde ich jedného po druhom.|t12 e180 v2']],
 ano:['Vydržia do večera',['R','Uvidíme.|t-3'],['r','Vaše slovo si zapisujem.|t-10|porucha:.9:4-12;porucha:.6:12-26']],
 noc:['V noci ich zober všetky',['R','V noci mám dvoch ľudí, ale stihnem to.|t5'],['r','Do noci je ďaleko.|t2|porucha:.55:8-22']]}},
starosta:{kto:'Starosta mestskej časti',vh:.7,s:[['Ľudia mi píšu, že u nás stoja na zastávke a nič nejde. Je to pravda?',.6],['Ľudia sa ma pýtajú, či u nás dnes spoje jazdia načas. Čo im mám povedať?',.35]],o:{
 pravda:['Povedať pravdu aj s odhadom',['r','Dám to ľuďom vedieť. Vďaka za rovinu.|c4 m5'],['R','Aha, tak u vás je všetko v poriadku. Dobre.|c1 m2']],
 slub:['Sľúbiť, že všetko pôjde načas',['R','Výborne, počítam s tým.|m5 c1'],['r','Zverejnil som váš sľub.|m3 c2|nesplnene:.7:10-25']],
 odm:['Poslať ho na zákaznícku linku',['R','Tam som už bol dvadsiaty v poradí.|m-6'],['r','Aj toto zverejním.|m-9 c-3 x8']]}},
skola:{kto:'Riaditeľka školy',vh:.7,s:[['O pol hodiny ideme so 120 deťmi do divadla. Zmestíme sa?',.75],['Trieda ide na plaváreň, 24 detí. Zmestíme sa do jedného spoja?',.1]],o:{
 pos:['Pripraviť pre nich miesto navyše',['r','Úžasné, deti sú nadšené.|c5 e150 m3|pochvala:.6:10-25'],['R','To ste nemuseli, ale ďakujeme.|c2 e150']],
 roz:['Poprosiť, nech sa rozdelia',['r','Dobre, pôjdeme v troch skupinách.|c3 m1'],['R','Dvadsaťštyri detí na tri skupiny? No dobre.|c-1']],
 ano:['Nech prídu, zmestia sa',['R','Ďakujem, tešíme sa.|c2'],['r','Super, ideme na zastávku!|c1|deti:.8:12-25']]}},
kolegaD:{kto:'Dispečer nočnej zmeny',vh:.6,s:[['Chýba mi na večer jeden vodič. Pustíš mi niekoho zo svojich?',.5],['Mám navyše jedného vodiča, nehodí sa ti?',.1]],o:{
 ano:['Áno, dohodnuté',['r','Zachránilo ma to. Nabudúce som na rade ja.|l v4 m2'],['R','Posielam ho k tebe.|L v3']],
 nie:['Nie, dnes sa to nehodí',['r','Dobre, nočná linka teda pôjde s dierou.|v-4 c-1'],['R','Ako chceš, ostane doma.|v0']]}},
stratene:{kto:'Zákaznícka linka',vh:.6,s:[['Máme tu dvadsať hovorov o tom istom spoji. Čo máme ľuďom hovoriť?',.6],['Pár ľudí sa pýta, či dnes jazdia všetky linky. Čo im máme povedať?',.05]],o:{
 pres:['Dať im presné informácie',['r','Konečne vieme, čo povedať.|c5'],['R','To im stačilo, ďakujeme.|c3']],
 vseo:['Povedať, že sa na tom pracuje',['R','Dobre.|c-1'],['r','To už hovoríme hodinu.|c-4 x4']],
 zav:['Nech volajú neskôr',[1,'Ako poviete.|c-5 x6|viral:.35:4-12']]}},
sponzor:{kto:'Televízia',vh:.4,s:[['Radi by sme nakrútili pol dňa vo vašej električke. Môžeme zajtra?',.2],['Nakrúcame reláciu o najhorších zastávkach v meste. Zapojíte sa?',.8]],o:{
 ano:['Áno, pomôžeme vám',['R','Skvelé, bude to pekný príbeh.|c3 v3 x4|pochvala:.5:8-20'],['r','Výborne. Začneme tou s rozbitou lavičkou.|c-3 x12 m-2']],
 nie:['Teraz sa to nehodí',['r','Dobre, nájdeme si iných.|x2'],['R','Škoda, chceli sme vás pochváliť.|x-2 c-1']]}}
};
})(typeof window!=='undefined'?window:globalThis);
