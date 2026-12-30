// Druhá polovica telefonátov. Rovnaký zápis ako v hovory.js.
(function(G){'use strict';
const N=i=>G.SIET.D.stan[i][0],dalsia=v=>N(v.plan.stops[Math.min(v.si,v.plan.stops.length-1)].st),el=(s,v)=>v.ev.T.m===0,cesta=(s,v)=>v.ev.T.m>0,ludia=n=>(s,v)=>v.n>n;
Object.assign(G.HOVORY,{
stierace:{vh:3.2,da:s=>s.pocasie==='dazd'||s.pocasie==='sneh',s:[['Stierač len rozmazáva vodu, ale cestu vidím.',.3],['Stierač odletel. Vidím len šmuhy.',.95]],o:{
 ano:['Jazdi opatrne ďalej',['R','Ide to, len pomalšie.|O v0'],['r','Pozerám sa bočným oknom. Vážne.|v-6 t-2|u.nehoda:.5:2-8']],
 tech:['Technik ťa počká na konečnej',['r','Nový stierač je na mieste, konečne vidím.|T v4 t4'],['R','Stačilo utrieť gumičku.|T v2 t1']],
 stop:['Zastav, kým dážď zoslabne',['r','Stojíme, ale všetci sme celí.|d6 v4 c-1'],['R','Stojíme a okolo nás všetci jazdia.|d6 c-4']]}},
sedadlo:{vh:1.6,s:[['Sedadlo mi kleslo až na podlahu, cez volant ledva vidím.',.8],['Sedadlo mi vŕzga pri každej jame.',.1],['Opierka sa zlomila, sedím ako na stoličke bez operadla.',.6]],o:{
 vydrz:['Dnes to ešte vydrž',['R','Vŕzgame spolu.|v-1'],['r','Chrbát vám pošle účet.|v-6|chor:.4:15-35']],
 podl:['Podlož si ho dekou na konečnej',['R','Deka funguje.|v1'],['r','Deka nestačila, ale je to lepšie.|v-1 t-1']],
 tech:['Pošlem technika',['r','Opravené, zase vidím svet.|T v5 t4'],['R','Technik ho namazal a smial sa.|T v2 t1']]}},
rozhlas:{vh:1.8,da:ludia(3),s:[['Hlásenie zastávok je o dve zastávky pozadu. Ľudia vystupujú zle.',.8],['Hlásenie zastávok chrapčí, ale rozumieť mu je.',.15]],o:{
 sam:['Hlás zastávky do mikrofónu',['r','Hlásim. Vraj mám príjemný hlas.|c4 v1|pochvala:.25:8-20'],['R','Hlásim naraz so strojom, je to zmätok.|c-2 v-1']],
 vyp:['Vypni hlásenie úplne',['R','Ticho, nikomu nechýba.|c0'],['r','Nevidiaci pán vystúpil inde, než chcel.|c-6 x5|staznost:.6:5-15']],
 res:['Skús systém reštartovať',['R','Nabehol, už hlási správne.|d1 t1 c1'],['r','Nabehol v nemčine.|d1 c-2 x3']]}},
kurenie:{vh:3,da:s=>s.pocasie==='sneh'||s.pocasie==='vietor',s:[['V celom vozidle nejde kúrenie a vezú sa tu aj deti.',.7],['Kúrenie beží naplno a nedá sa vypnúť, ľudia sa vyzliekajú.',.5],['Kúri mi len pod jedným sedadlom, tam sa tlačia všetci.',.2]],o:{
 nic:['Povedz ľuďom, že to do konečnej vydržia',['R','Dobre, zatiaľ to berú.|c-1'],['r','Nevydržia. Nadávajú mne, nie vám.|c-5 v-4|viral:.3:5-14;chor:.3:15-35']],
 zal:['Dojazdi a vymeň vozidlo',['r','Dobre, v tomto sa naozaj nedalo jazdiť.|S v4 t3|medzera:.6:8-16'],['R','Kvôli tomuto? Dalo sa to vydržať.|S c-2|medzera:.7:8-16']],
 tech:['Technik to skúsi oživiť',['R','Vymenil poistku a kúrenie ide normálne.|T c2 v3 t3'],['r','Opravil to len napoly, ale je lepšie.|T c1 v1 t2']]}},
sprejer:{vh:1.8,da:(s,v)=>v.si>0,s:[['Na konečnej mi niekto posprejoval celý bok, aj okná.',.6],['Dvaja mladí práve sprejujú zadnú časť vozidla. Vidím ich.',.9]],o:{
 pol:['Zavri dvere, volám políciu',['r','Chytili ich aj s farbami.|d5 m3 v4 c1'],['R','Polícia prišla, sprejeri nie.|d5 m-4']],
 krik:['Odožeň ich trúbením',['r','Utiekli, jeden stratil topánku.|v1 t-2'],['R','Trúbim na prázdnu ulicu.|c-1']],
 jed:['Jazdi, umyje sa to v noci',['R','Dobre, ľuďom sa to vraj aj páči.|t-1 c0'],['r','Cez okná nič nevidno a nápis nie je slušný.|t-3 c-4 x6|viral:.4:5-15']]}},
holub:{vh:1.4,da:ludia(2),s:[['Po vozidle lieta holub a ľudia sa zakrývajú taškami.',.7],['Holub sedí pri dverách a vezie sa už tretiu zastávku.',.1]],o:{
 dvere:['Otvor všetky dvere a počkaj',['r','Vyletel. Zanechal po sebe pamiatku.|d2 c2 t-1'],['R','Vystúpil sám, na svojej zastávke.|d1 c1']],
 nech:['Nech sa vezie',['R','Ľudia si ho fotia, vraj má lístok.|c3 x-3|pochvala:.3:5-15'],['r','Vletel mi do kabíny!|v-5|brzda:.4:1-4']],
 chyt:['Skús ho chytiť do bundy',['R','Mám ho. Bunda pôjde do čistiarne.|d2 v1 c2'],['r','Mám škrabance, holub má slobodu.|d3 v-4']]}},
prvyden:{vh:2.2,s:[['Mám dnes prvý deň bez školiteľa a nie si som istý trasou odklonu.',.7],['Mám dnes prvý deň bez školiteľa. Len hlásim, že to ide.',.1]],o:{
 nav:['Navádzam ťa krok za krokom',['r','Ďakujem, bez vás by som skončil na diaľnici.|v7 c1|ucho:.5:8-20'],['R','Vďaka, ale to som už vedel.|v1']],
 mapa:['Pozri si mapu v kabíne',['R','Mám ju, idem.|v1'],['r','Mapa je z minulého roka.|v-3 c-2|u.gps:.6:2-8']],
 chval:['Výborne, len tak ďalej',['R','To mi pomohlo viac, než si myslíte.|v5'],['r','Ďakujem, ale kam mám odbočiť?|v-3|u.gps:.5:1-6']]}},
kluckar:{vh:2,da:cesta,s:[['Kolobežkár sa mi drží zadného nárazníka a vezie sa.',.9],['Kolobežkár kľučkuje medzi autami a kontroluje si správy.',.65],['Predo mnou ide kolobežkár prostriedkom pruhu a nechce uhnúť.',.35]],o:{
 stop:['Zastav a pohovor si s ním',['r','Pustil sa a ušiel. Žije, to stačí.|d2 v2 m1'],['R','Povedal mi, nech si kúpim kolobežku.|d2 v-3']],
 ano:['Ignoruj ho',['R','Odbočil do parku.|v0'],['r','Nevidím ho v zrkadle a to je najhoršie.|v-3|u.nehoda:.4:1-6;viral:.3:4-12']],
 pol:['Nahlásim ho hliadke',['r','Hliadka ho čakala na ďalšej križovatke.|m2 v3'],['R','Hliadka sa pýtala, či je kolobežka už zločin.|m-5']]}},
turnaj:{vh:1.8,da:ludia(10),s:[['Pätnásť detí v dresoch ide na finále a meškáme.',.5],['Deti v dresoch idú na tréning a boja sa, že prídu o minútu neskôr.',.1]],o:{
 rych:['Pridaj, kde sa dá',['R','Deti tlieskajú pri každej zelenej.|B c3 v2'],['r','Pridávam, tréner mi diktuje sekundy.|B c1 v-2|brzda:.35:2-7']],
 volaj:['Zavolám organizátorom, nech počkajú',['r','Počkajú! Tréner vás pozýva na zápas.|c5 v2 x-3|pochvala:.5:8-20'],['R','Počkali by aj tak, ale potešili sa.|c2']],
 nic:['Ideme podľa poriadku',['R','V poriadku, deti spievajú aj tak.|c0'],['r','Zápas začal bez brankára.|c-4|staznost:.4:8-20']]}},
drahokam:{vh:1.4,da:ludia(3),s:[['Pani prišla o prsteň, spadol niekam pod sedadlá. Plače.',.7],['Pánovi spadla minca pod podlahovú lištu a nechce vystúpiť.',.05]],o:{
 hlad:['Dve minúty hľadajte spolu',['r','Našli ho deti! Bol v ryhe pri dverách.|d2 c5 v2|pochvala:.5:6-18'],['R','Hľadáme dvadsať centov. Vážne.|d2 c-4']],
 kon:['Prehľadaj to na konečnej',['r','Dobre, vzal som si jej číslo.|c1 v1'],['R','Pán súhlasil a vystúpil.|c1']],
 nie:['Teraz na to nie je čas',['R','Dobre, dám mu dvadsať centov ja.|v0'],['r','Povedala, že bol po mame.|c-5 v-4|viral:.35:6-16']]}},
sprievod:{vh:1.8,da:ludia(3),s:[['Nevidiaci pán nastúpil sám a jeho zastávka je dnes vynechaná.',.8],['Nevidiaca pani o chvíľu vystupuje, trasu pozná. Mám jej nejako pomôcť?',.05]],o:{
 dov:['Zastav a odprevaď na chodník',['r','Odprevadené až k prechodu. Stálo to za to.|d3 c5 v4|pochvala:.5:8-20'],['R','Pani sa čudovala, že ju držím za lakeť.|d2 c-2']],
 pov:['Povedz, na čo si dať pozor',['R','Poďakovala a vystúpila s úsmevom.|c2'],['r','Vysvetľujem, ale okolie nepozná.|c-3 v-2']],
 spoj:['Nech vystúpi ďalej a vráti sa protismerom',['R','Zbytočne sme ju previezli ďalej.|c-4'],['r','Nejaký študent sa ponúkol, že pôjde s ním.|c2 x-1']]}},
diabetik:{vh:2,da:ludia(3),s:[['Pán v prvom rade sa trasie, vraj má cukrovku a nič nejedol.',.85],['Pani v prvom rade sa trasie. Vraj je jej len zima.',.2]],o:{
 cukor:['Zožeň sladký nápoj od ľudí',['r','Študentka dala kolu, už sa mu vracia farba.|d2 c5 v3|pochvala:.4:8-20'],['R','Pani kolu odmietla, ale poďakovala.|c1']],
 zz:['Zastav, volám záchranku',['r','Záchranári prišli rýchlo, je v poriadku.|d6 c3 v3'],['R','Záchranári jej dali deku.|d6 c-4 m-5']],
 ano:['Jazdi ďalej a sleduj to',['R','Už si obliekla sveter.|c0'],['r','Kĺže sa mu hlava k oknu.|v-5|u.zdravie:.85:1-5;viral:.3:10-20']]}},
klucovy:{vh:1.5,s:[['Na konečnej je zamknutá toaleta a kľúč nikto nemá.',.5],['Na konečnej netečie voda ani v umyvárni, už tretí deň.',.8]],o:{
 dis:['Dispečer to pôjde vyriešiť',[1,'Konečne niekto prišiel. Kolegovia tlieskajú.|T v7|ucho:.5:8-18']],
 zap:['Zapíšem to na zajtra',['R','Dobre, dnes pôjdem do kaviarne.|v-1'],['r','To už zapisovali včera aj predvčerom.|v-6|ucho:.5:6-18']],
 kav:['Choď do kaviarne na náš účet',[1,'Aj káva v cene? Vďaka.|v4 e15 d1']]}},
kocik:{vh:2,da:ludia(12),s:[['Traja rodičia s kočíkmi sa hádajú o jedno miesto.',.6],['Dva kočíky stoja v uličke a ľudia sa nedostanú k dverám.',.4]],o:{
 pom:['Vystúp a pomôž im',['r','Vyriešené, dva kočíky sú vedľa seba.|d2 c4 v2'],['R','Posunuli sme ich vedľa seba, dá sa prejsť.|d2 c3 v1']],
 poc:['Jeden nech počká na ďalší spoj',['R','Jedna mama vystúpila, ale nebola rada.|c-2'],['r','Vystúpila tá, čo má najbližšie k plaču.|c-5|staznost:.5:6-16']],
 cest:['Popros cestujúcich, nech uvoľnia miesto',['R','Ľudia pomohli, ide sa.|c3 v1'],['r','Nikto sa nepohol, všetci pozerajú do mobilov.|c-3 v-2']]}},
mobil:{vh:1.8,s:[['Kolega z protismeru jazdí s mobilom pri uchu. Je mi to blbé hlásiť.',.85],['Kolega z protismeru má pri jazde slúchadlo v uchu. Mám to hlásiť?',.15]],o:{
 vyr:['Zavolám mu hneď vysielačkou',['r','Už telefón odložil. Len nehovorte, že odo mňa.|t1 c1 v-1|ucho:.3:8-20'],['R','Je to povolené hands-free, všetko je v poriadku.|v0']],
 veda:['Dohovorím mu po zmene',['R','To stačí.|v0'],['r','Snáď dovtedy nikoho nezrazí.|v-2|u.nehoda:.35:4-14;viral:.35:4-14']],
 nic:['Nestaraj sa do toho',['R','Dobre, dobre.|v-2'],['r','Tak nabudúce nehlásim nič.|v-6 t-2|u.nehoda:.4:4-14']]}},
zavora:{vh:1.8,da:cesta,s:[['Závora pri garáži spadla cez vyhradený pruh, dá sa zdvihnúť rukou.',.3],['Závora pri garáži visí nad cestou na jednom kábli.',.85]],o:{
 zdv:['Zdvihni ju a prejdi',['R','Zdvihnuté, prešli aj traja za mnou.|d1 v1 c1'],['r','Spadla mi na strechu.|d2 v-4 t-4|pokuta:.4:10-25']],
 mp:['Privolám mestskú políciu',['r','Zastavili dopravu a zložili ju bezpečne.|d5 m3 v2'],['R','Hliadka ju zdvihla jednou rukou a odišla.|d5 m-4 c-2']],
 ob:['Obíď ju druhým pruhom',['R','Obišlo sa to ľahko.|c1'],['r','V protismere trúbili, ale prešlo to.|v-3|u.zrazka:.25:1-3']]}},
piesok:{vh:2.2,da:(s,v)=>el(s,v)&&s.pocasie!=='teplo',s:[['Došiel mi piesok do pieskovača a koľajnice sú mokré.',.85],['Pieskovač sype aj vtedy, keď nemá.',.25]],o:{
 dop:['Doplň ho na konečnej',['R','Doplnené aj nastavené.|d2 t3 v1'],['r','Do konečnej pôjdem ako po masle.|t2 v-1|u.zrazka:.2:2-6']],
 pom:['Brzdi o zastávku skôr',['R','Dobre, idem s rezervou.|O v1'],['r','Brzdím v predstihu, aj tak to kĺže.|O c-1|brzda:.25:3-9']],
 ano:['Jazdi, veď to prejde',['R','Prejde.|t-2'],['r','Práve som prešiel zastávku o celé vozidlo.|c-4 v-5 t-2|u.zrazka:.35:2-8']]}},
zastavka:{vh:2,da:(s,v)=>v.si>0&&v.si<v.plan.stops.length-2,s:[[(s,v)=>`Na zastávke ${dalsia(v)} parkujú taxíky, ľudia nastupujú z cesty.`,.7],[(s,v)=>`Na zastávke ${dalsia(v)} stojí jedno taxi a vodič hneď ide preč.`,.1]],o:{
 pol:['Volám mestskú políciu',['r','Päť pokút a prázdna zastávka.|m2 c3 v3'],['R','Taxík odišiel skôr, než som zavesil.|m-4']],
 pred:['Zastav pred nimi a pusť plošinu',['R','Vyšlo to, nikto nešiel cez cestu.|c2 v1'],['r','Nastúpili, ale jeden kočík išiel cez obrubník.|c-1 v-1|staznost:.3:6-15']],
 vyn:['Zastávku vynechaj',['r','Ľudia na zastávke na mňa kričia.|c-5 v-2|viral:.3:4-12'],['R','A pritom tam bolo miesta dosť.|c-6|staznost:.5:5-14']]}},
protik:{vh:1.8,da:ludia(8),s:[['Muž rozdáva letáky proti MHD a zdržuje dvere.',.6],['Dievča rozdáva letáky na koncert a nikomu neprekáža. Mám zasiahnuť?',.05]],o:{
 zak:['Vyzvi ich, nech prestanú',['r','Muž vystúpil a ide k ďalšej linke.|c2 v2'],['R','Vystúpila sklamaná a ľudia za ňou.|c-3']],
 nech:['Nech rozdáva, zákon to dovoľuje',['R','Letáky rozdala a vystúpila.|c2 v2'],['r','Hádajú sa o cenu lístka a stojíme.|d2 c-3 x4']],
 rec:['Porozprávajte sa na konečnej',['r','Vypočuli sme sa. Leták prepíše.|v1 c2 x-8 m2'],['R','Porozprávali sme sa, je to v poriadku.|c1']]}},
smrad:{vh:2.2,s:[['V kabíne cítiť benzín a začína ma bolieť hlava.',.95],['V kabíne trochu cítiť čistiaci prostriedok po umývaní.',.02]],o:{
 stop:['Vypni motor a vyveď ľudí',['r','Hadička bola prasknutá. Dobre, že sme nešli ďalej.|S d3 v6 t4 c1|medzera:.7:8-16'],['R','Vyviedli sme štyridsať ľudí a bol to len čistiaci prostriedok.|d3 c-5 x4|viral:.3:4-12']],
 vet:['Otvor okná a jazdi',['R','Vyvetralo sa to, je dobre.|v1'],['r','Hlava bolí stále viac.|v-6|unava:.6:2-7;u.dym:.35:3-10']],
 tech:['Technik to skontroluje na konečnej',['r','Technik vozidlo hneď odstavil.|T S t6 v3|medzera:.5:8-16'],['R','Technik nič nenašiel, len čistiaci prostriedok.|T v1']]}},
pristup:{vh:1.8,da:cesta,s:[['Kopú cestu a navigácia ma vedie na chodník.',.7],['Kopú cestu, značky obchádzky vyzerajú jasne. Mám ísť podľa nich?',.1]],o:{
 disp:['Povediem ťa z mapy',['r','Vy ste lepší než navigácia.|v5 c1'],['R','Značky stačili, ale vďaka.|v1']],
 znac:['Riaď sa značkami',['R','Išlo to samo.|v1'],['r','Značky ma vrátili na začiatok.|d5 v-3 c-3']],
 cuv:['Otoč sa a vráť sa na trasu',['r','Otočené na tri razy, ľudia zatlieskali.|d3 v1'],['R','Zbytočná otočka, cesta bola voľná.|d4 c-3']]}},
strajk:{vh:1.8,s:[['Kolegovia hovoria, že zajtra radšej ostanú doma. Mám im niečo odkázať?',.8],['Kolegom sa nepáči rozpis služieb na zajtra. Čo im mám povedať?',.2]],o:{
 poc:['Sadnem si s nimi a prejdeme to',['r','To ich prekvapilo. V dobrom.|v10|ucho:.6:6-18'],['R','Dobre, to im stačí.|v4']],
 odm:['Sľúb im odmenu',['R','Potešili sa.|v6 e120'],['r','Berú, ale o peniaze im nešlo.|v3 e120']],
 poh:['Komu sa nepáči, za toho nájdeme iného',['R','Fú, chceli sa len porozprávať.|v-8'],['r','To im teda neodkážem.|v-15 x5|chor:.9:5-15;ucho:1:3-10']]}},
zapalky:{vh:1.6,da:ludia(5),s:[['Vzadu niekto fajčí a hlásič dymu zatiaľ mlčí.',.6],['Niekto hodil nedofajčený ohorok do koša a dymí sa z neho.',.9],['Vzadu niekto fajčí elektronickú cigaretu, cítiť jahody.',.2]],o:{
 vyz:['Vyzvi ho cez rozhlas',['R','Schoval to a červená sa.|c2 v1'],['r','Povedal, nech si hľadím cestu.|c-2 v-4|u.vytrznost:.35:1-6']],
 stop:['Zastav a pošli ho von',['r','Vystúpil a dofajčil na dáždi.|d2 c3 v3'],['R','Ľudia radšej vdychujú jahody než stoja.|d2 c-3']],
 nic:['Do konečnej to vydržíš',['R','Vydržím, voňajú pekne.|c0'],['r','Astmatička vystupuje predčasne.|c-5 v-2|u.dym:.2:2-8;staznost:.5:6-16']]}},
napojenie:{vh:2,da:el,s:[['Vypadáva mi pohon, pomôže až vypnúť a zapnúť.',.7],['Vozidlo sa rozbieha len na druhý pokus.',.5],['Na chvíľu bliklo svetlo a zase je dobre.',.1]],o:{
 res:['Reštartuj vozidlo na zastávke',['R','Naskočilo a drží.|d2 t1'],['r','Naskočilo, ale o dve zastávky je to späť.|d3 t-2 v-2|porucha:.6:4-12']],
 zal:['Dojazdi a zájdi do zálohy',['r','Rozumná voľba, už sa ani nerozbiehalo.|S t5 v3|medzera:.6:8-16'],['R','Kvôli bliknutiu?|S c-2|medzera:.7:8-16']],
 ano:['Jazdi, kým to pôjde',['R','Pôjde.|t-1'],['r','Dobre, ale nabudúce ma budete ťahať.|v-4 t-5|porucha:.85:3-9']]}},
lanovka:{vh:1.6,da:ludia(6),s:[['Skupina s veľkými batohmi chce nastúpiť, ponáhľajú sa na vlak.',.4],['Šesť ľudí s bicyklami chce nastúpiť naraz.',.7]],o:{
 ano:['Vezmi ich všetkých',['R','Zmestili sa a poďakovali.|c3 v1'],['r','Nedá sa prejsť a ľudia sa hnevajú.|c-4 t-2|staznost:.5:5-14']],
 dva:['Vezmi len toľkých, koľko sa zmestí',['r','Rozdelili sa a pochopili to.|c2 v2'],['R','Dvaja ostali vonku a miesta bolo dosť.|c-3']],
 nie:['Nech počkajú na ďalší',['r','Pohundrali, ale vo vozidle je pokoj.|v2 c-1'],['R','Vlak im ušiel a pýtajú sa na moje meno.|c-5|staznost:.6:6-16']]}},
prach:{vh:1.8,da:(s,v)=>s.linky[v.li].st.dep>6,s:[['Vozidlo som prevzal špinavé, na sedadlách je blato.',.6],['Niekto na zadnom sedadle rozlial olej a šmýka sa to.',.85],['Pri dverách je trochu piesku, inak je čisto. Mám s tým niečo robiť?',.02]],o:{
 cis:['Upratovačka príde na konečnú',['r','Vonia tu citrón. Ľudia si to všimli.|c4 v3 e40'],['R','Pozametala to za minútu.|e40 v1']],
 sam:['Utri to, čo stíhaš',['R','Hotovo, stačilo to zamiesť.|v0'],['r','Nie som upratovačka, ale dobre.|v-5 c1']],
 nic:['Vybavia to v noci',['R','Jasné.|v0'],['r','Pani v bielom kabáte si práve sadla.|c-5 v-2|staznost:.7:5-15;pokuta:.3:15-30']]}},
otcovia:{vh:1.4,s:[['Manželka má zajtra termín v pôrodnici. Môžem mať dnes pri sebe zapnutý telefón?',.05],['Manželka je v pôrodnici a začalo sa to. Čo mám robiť?',.95]],o:{
 vym:['Na konečnej ťa hneď vystriedame',['r','Letím! Meno dostane po vás, ak sa dá.|Y v12|ucho:1:6-15;babatko:.4:20-40'],['R','Dnes ešte netreba, ale ďakujem.|Y v2']],
 roz:['Jazdi ďalej a maj telefón poruke',['R','Vďaka, to mi stačí.|v5'],['r','Telefón zvoní každú chvíľu, neviem sa sústrediť.|v-5|brzda:.4:1-5']],
 doj:['Najprv dokonči zmenu',['R','Dobre, telefón teda vypnem.|v-3'],['r','To nemyslíte vážne.|v-15 S|ucho:1:3-9;medzera:.8:6-14;novinar:.3:10-20']]}},
semafor:{vh:2,da:cesta,s:[['Semafor nám svieti na červeno už štvrtú minútu.',.85],['Semafor púšťa menej áut než inokedy, ale ide to.',.15],['Semafor bliká na oranžovo a autá sa tlačia zo všetkých strán.',.6]],o:{
 pol:['Ohlásim to a príde hliadka',['r','Policajt nás púšťa rukou, ide to.|d2 m3 c2'],['R','Hliadka prišla v okamihu, keď padla zelená.|m-5']],
 cerv:['Prejdi opatrne na červenú',['R','Prešlo to, ale nie je mi z toho dobre.|v-4 m-3'],['r','Prešli sme. Fotka z kamery príde poštou.|v-4 m-5|pokuta:.7:8-22;u.nehoda:.25:1-3']],
 cak:['Počkaj, naskočí to',['R','Už je zelená.|d1'],['r','Stojíme a za nami je kolóna až po most.|d6 c-4 v-2']]}},
zena:{vh:1.8,da:ludia(6),s:[['Muž obťažuje slečnu pri okne, ona sa bojí ozvať.',.95],['Dvaja sa pri okne hádajú, no asi sú to manželia.',.3]],o:{
 pri:['Presaď ju dopredu k sebe',['r','Sedí pri mne a chlap stíchol.|c5 v3|pochvala:.5:8-20'],['R','Vraj sú svoji dvadsať rokov. Obaja sa smiali.|c1']],
 pol:['Zastav, volám políciu',['r','Hliadka ho odviedla, slečna podá oznámenie.|d5 c5 m4 v4'],['R','Hliadka rieši, kto mal kúpiť mlieko.|d5 c-3 m-6']],
 nic:['Nezasahuj, sleduj to',['R','Už sa držia za ruky.|v0'],['r','Vystúpila s plačom. Hanbím sa.|c-7 v-6 x6|viral:.7:4-12;novinar:.4:8-18']]}},
dlznik:{vh:1.3,s:[['Exekútor stojí na konečnej a chce hovoriť so mnou počas služby.',.7],['Na konečnej na mňa čaká syn s obedom, zdržím sa minútu.',.02]],o:{
 cas:['Vezmi si päť minút',['r','Vybavené, ďakujem za diskrétnosť.|d5 v7'],['R','Guláš! Pozdravuje vás aj syn.|d2 v5']],
 vyh:['Pošlem ho preč, máš službu',['r','Odišiel. Zajtra príde znova, no dnes je pokoj.|v5'],['R','Vyhnali ste mi syna s gulášom?|v-9|ucho:.8:5-15']],
 nie:['To si vybav po zmene',['R','Obed teda vychladne.|v-4'],['r','Idem jazdiť a myslím len na to.|v-6|unava:.3:4-12']]}},
klince:{vh:2,da:cesta,s:[['Na ceste sú rozsypané klince, práve som cez ne prešiel.',.9],['Na ceste sú drobné kamienky, práve som cez ne prešiel.',.05]],o:{
 kon:['Zastav a pozri kolesá',['r','Dva klince v jednej pneumatike. Mením vozidlo.|d2 S t5 v4|medzera:.6:7-15'],['R','Kolesá sú v poriadku, boli to len kamienky.|d2 c-1']],
 upoz:['Upozorním ostatných, jazdi pomaly',['r','Kolegovia to obišli, ďakujú.|O v4 t2|porucha:.35:5-14'],['R','Kamienky už niekto zametá.|v1']],
 ano:['Jazdi ďalej',['R','Nič sa nedeje, idem.|v0'],['r','Volant ťahá doprava.|v-4 t-5|porucha:.85:2-8;pokuta:.3:10-20']]}},
unaveny:{vh:2.2,da:(s,v)=>s.now-s.t0>5400,s:[['Zívam pri každej zastávke, noc bola krátka.',.7],['Práve mi na sekundu padli viečka.',.98],['Som trochu ospalý, ale káva už pôsobí.',.2]],o:{
 pauza:['Na konečnej desať minút pauza',['r','Desať minút so zavretými očami a som iný človek.|d4 v6'],['R','Prechádzka stačila.|d2 v3']],
 okno:['Otvor si okno a jazdi ďalej',['R','Čerstvý vzduch pomohol.|v2'],['r','Ani studený vzduch nepomáha.|v-2|unava:.4:3-9;u.zrazka:.2:4-12']],
 vym:['Na konečnej ťa vystriedame',['r','Ďakujem, bolo to na hrane.|Y v6 t1'],['R','Už som bdelý, ale vďaka.|Y v1']]}},
parta:{vh:1.6,da:(s,v)=>s.o.typ==='noc'||s.now>64800,s:[['Chce nastúpiť partia z baru, jeden drží dopravnú značku.',.6],['Chce nastúpiť partia z baru s fľašami v rukách. Sú pokojní.',.15]],o:{
 vez:['Vezmi ich, hlavne nech sú vnútri',['R','Spievajú si a nikomu neprekážajú.|c1 v2'],['r','Značka „Stoj“ práve rozbila okno.|t-5 c-3|u.okno:.4:1-6']],
 znac:['Vezmi ich, ale veci nechajú vonku',['r','Značka ostala na zastávke, partia sedí.|c2 v2 m2'],['R','Fľaše nechali na zastávke, je pokoj.|c1 v1']],
 nie:['Neber ich',['r','Zostali vonku a vozidlo si vydýchlo.|v2 c-1'],['R','Boli pokojní a teraz idú pešo cez most.|c-5|viral:.3:5-14']]}},
sused:{vh:1.4,da:(s,v)=>v.si>0,s:[['Obyvateľ hádže z balkóna vajíčka po vozidlách.',.7],['Obyvateľka sa z okna sťažuje, že vozidlá na konečnej hlučia. Je pokojná.',.02]],o:{
 pol:['Ohlásim to polícii',['r','Vajíčka došli, dorazila polícia.|m2 v2 c1'],['R','Hliadka prišla k pani, ktorá sa len slušne ozvala.|m-6 c-3']],
 mav:['Nevšímaj si to a jazdi',['R','Zavrela okno a je pokoj.|c-1'],['r','Trafil mi čelné sklo.|v-4 t-2']],
 obyv:['Dispečing sa ozve a dohodne to',['r','Hluk ho budí o piatej. Pomôže mazanie koľají.|c3 m2 v2|ucho:.3:8-18'],['R','Pani ďakuje, že ju niekto vypočul.|c2']]}},
tma:{vh:2,da:s=>s.o.typ==='noc'||s.now>61200,s:[['Vo vnútri zhasli všetky svetlá, ľudia si svietia mobilmi.',.7],['Jedna žiarovka vo vozidle bliká.',.05],['Zhasli mi predné svetlá, vidím len na pár metrov.',.98]],o:{
 kon:['Dojazdi opatrne na konečnú',['R','Dôjdem v pohode.|v1'],['r','Idem krokom a trúbim.|O v-4 c-2|u.nehoda:.4:2-8']],
 tech:['Technik to opraví na konečnej',['r','Spálená poistka, už je svetlo.|T t5 v3'],['R','Technik poklepal na žiarovku a hotovo.|T t1']],
 stop:['Hneď zastav a vysaď ľudí',['r','Správne, po tme by to dobre neskončilo.|S v5 t3 m1|medzera:.7:8-16'],['R','Kvôli jednej žiarovke stojíme v tme vonku.|S c-5|medzera:.7:8-16']]}},
lyziar:{vh:3,da:s=>s.pocasie==='sneh',s:[['Zastávka je zapadaná a ľudia stoja v ceste.',.8],['Na zastávke je kopa snehu presne tam, kde majú byť dvere.',.2]],o:{
 dis:['Dispečer príde s lopatou',['r','Odhrabané, ľudia stoja v bezpečí.|T c4 v3 m1'],['R','Odhrabané za minútu.|T c2']],
 pred:['Zastav kúsok ďalej',['R','Stačilo popojsť, všetci nastúpili.|c2'],['r','Pani sa šmykla pri prechádzaní.|c-4|u.zdravie:.35:1-4;pokuta:.25:15-30']],
 vyn:['Zastávku vynechaj',['r','Dobre, ale poviem im to cez okienko.|c-3'],['R','Ľudia na zastávke mávali márne.|c-5']]}},
vypadok:{vh:1.6,s:[['Tablet s poriadkom zhasol, jazdím podľa hodiniek.',.4],['Tablet mi ukazuje poriadok z iného mesta.',.8],['Tablet sa zasekol na pondelkovom poriadku.',.55]],o:{
 dik:['Nadiktujem ti odchody',['r','Mám ich na papieri, vraciame sa do deväťdesiatych rokov.|v4 c1'],['R','Vďaka, no už naskočil.|v2 t1']],
 podl:['Drž sa vozidla pred tebou',['R','Držím sa ho.|c0'],['r','Ani on nevie, či ide načas.|c-4 v-2|u.gps:.3:2-9']],
 tech:['Technik ti donesie náhradný',['r','Nový tablet ide, odchody už sedia.|T v3 t3'],['R','Starý ožil, keď uvidel technika.|T t1']]}},
sprava2:{vh:1.8,da:ludia(4),s:[['Cestujúca mi dala kvety, že ju každý deň počkám. Môžem si ich nechať?',.02],['Cestujúci mi cez okienko strčil obálku a žmurkol. Je v nej päťdesiat eur. Čo s tým?',.85]],o:{
 vrat:['Vráť to a zapíš',['r','Vrátené, pán sa červenal.|v2 m3 c1'],['R','Kvety som teda vrátil. Pozerala smutne.|c-5 v-5']],
 nech:['Nechaj si to, zaslúžiš si to',['R','Kvety sú v kabíne, je tu ako doma.|v6 c2|pochvala:.4:6-16'],['r','Dobre. Dúfam, že sa to nikto nedozvie.|v2|novinar:.5:6-18;staznost:.4:8-20']],
 pyt:['Opýtaj sa, za čo to je',['R','Za to, že sa usmievam.|v4 c2'],['r','Chcel, aby som mu zastavil pred domom. Nezastavím.|v2 c1']]}}
});
Object.assign(G.HOVORY_ORG,{
primator:{kto:'Kancelária primátora',vh:.4,s:[['Primátor ide o hodinu električkou aj s novinármi. Bude to v poriadku?',.7],['Primátor sa dnes odvezie bežným spojom, bez novinárov. Treba niečo pripraviť?',.05]],o:{
 prip:['Pripravíme čisté vozidlo aj posádku',['r','Výborne, primátor si to pochvaľuje.|m8 x-8 e80 c2|pochvala:.5:10-25'],['R','To netrebalo, ale ďakujeme.|m3 e80']],
 bez:['Nech ide ako každý iný',['R','To sa mu bude páčiť.|m2 c1'],['r','Stál dvadsať minút na zastávke. Pred kamerou.|m-9 x18 c-3']],
 odr:['Dnes radšej nie',['r','Rozumieme, poviem mu to diplomaticky.|m-4 x-2'],['R','Odmietli ste aj obyčajnú jazdu?|m-7 v-4']]}},
krajska:{kto:'Dispečing vlakov',vh:.5,s:[['Vlak s tristo ľuďmi skončí na Hlavnej stanici. Vezmete ich?',.7],['Vlak mešká päť minút, prestupuje z neho dvadsať ľudí. Počítate s nimi?',.03]],o:{
 ano:['Pošleme posily a dáme oznam',['r','Vďaka, zachránili ste večer tristo ľuďom.|c5 m5 e120|pochvala:.5:10-25'],['R','Stačil by bežný spoj, ale dobre.|e120']],
 bez:['Prídu našimi bežnými spojmi',['R','Jasné, dnes to stačí.|m1'],['r','Tristo ľudí stojí na dvoch zastávkach.|c-4 m-3|smer:.8:4-12;viral:.4:8-18']],
 nie:['My máme svojich starostí dosť',['R','Dobre, dobre, len sme sa pýtali.|m-4'],['r','Zapíšem si to do zápisu z porady.|m-10 c-3|poslanec:.5:8-20']]}},
nemocnica:{kto:'Vrátnica nemocnice',vh:.6,s:[['Sestričky z rannej meškajú, lebo spoj neprišiel. Čo im máme povedať?',.8],['Pacient po prepustení nevie, ako sa dostane domov. Čo mu máme povedať?',.2]],o:{
 odv:['Pošleme po nich odvoz',['r','Oddelenie môže fungovať. Klobúk dolu.|c6 m4 e60 x-3|pochvala:.5:8-20'],['R','Odvoz pre jedného? Je dojatý.|c3 e60']],
 info:['Povieme presný čas ďalšieho spoja',['R','To mu stačí, ďakuje.|c3'],['r','Dobre, nočné teda zostanú dlhšie.|c-1']],
 nic:['Nič s tým teraz nespravíme',['R','Dobre, zavolám mu taxi.|c-2'],['r','Primárovi sa to nebude páčiť.|c-5 m-5|poslanec:.4:8-20;viral:.4:6-16']]}},
upratovanie:{kto:'Vedúca upratovania',vh:.5,s:[['Chýbajú mi traja ľudia, vozidlá pôjdu von špinavé. Čo s tým?',.7],['Umyli sme všetko okrem dvoch vozidiel, na tie nemám ľudí. Čo s nimi?',.03]],o:{
 brig:['Zaplatíme brigádnikov',['r','Do hodiny sa budú vozidlá lesknúť.|c4 v3 t2 e140'],['R','Kvôli dvom vozidlám? Dobre, budú čisté.|c1 e140']],
 kon:['Umyjú sa aspoň na konečných',['R','Aj to pomôže.|c1 v0'],['r','Vodiči teraz držia metlu. Tešia sa.|v-5 c1']],
 nic:['Dnes to musí počkať',['R','Dobre, umyjeme ich večer.|c0'],['r','Dobre, ale lepkavé tyče si obhajujte vy.|c-4 t-2|staznost:.6:6-18']]}},
skolitel:{kto:'Vedúci školenia',vh:.4,s:[['Mám dvoch nových vodičov po skúškach. Vezmete ich dnes na skúšobné jazdy?',.4],['Dvaja noví vodiči včera poškriabali tri vozidlá. Vezmete ich?',.9]],o:{
 ano:['Áno, ku skúsenému vodičovi',['R','Výborne, večer sú vaši.|L v4 t1|ucen:.6:12-30'],['r','Dobre. Zrkadlá sú v sklade na druhej polici.|L t-4 v-2|pokuta:.4:12-30']],
 trh:['Najprv nech jazdia na cvičisku',['r','Rozumné. O týždeň budú pripravení.|t3 v1'],['R','Čakali len na to, že ich niekto pustí.|v-3']],
 nie:['Teraz sa im nemá kto venovať',['R','Pôjdu teda ku konkurencii.|v-4'],['r','Dobre, naučím ich najprv cúvať.|t1 v-1']]}},
sklad:{kto:'Vedúci skladu',vh:.45,s:[['Došli brzdové platničky, ďalšie prídu o dva dni. Čo s tým?',.8],['Brzdových platničiek máme ešte na týždeň. Ako to spravíme s ďalšími?',.05]],o:{
 kur:['Objednať ich kuriérom',['r','Do dvoch hodín ich máme. Drahé, ale múdre.|t8 e160'],['R','Neponáhľalo sa to, ale dobre.|t2 e160']],
 pozic:['Požičať si ich od iného mesta',['r','Trnava pomohla, máme ich tu.|t5 m2'],['R','Odmietli, vraj ich máme viac než oni.|m-3']],
 cak:['Počkáme do dodávky',['R','Dobre, na týždeň to stačí.|t1'],['r','Dobre, dovtedy šetrite brzdy.|t-7|porucha:.5:8-20;diely:.7:6-18']]}},
influencer:{kto:'Známa blogerka',vh:.4,s:[['Mám dvesto tisíc sledovateľov a stojím na zastávke bez tabule. Mám začať vysielať?',.8],['Točím video „Bratislava bez auta“. Poradíte najkrajšiu linku?',.1]],o:{
 rada:['Porozprávať sa a poradiť',['R','Úžasné, idem linkou, ktorú ste povedali.|c4 x-10|pochvala:.6:6-18'],['r','Dobre, dám vám desať minút.|c1 x-4']],
 pozv:['Pozvať ju na dispečing',['R','Wau, toto bude mať milión pozretí!|c5 v3 x-12'],['r','Prídem. Ale ukážem aj tú prázdnu tabuľu.|c1 x4 v1']],
 nie:['Odkázať ju na zákaznícku linku',['R','Škoda, bolo by to pekné video.|c-2 x3'],['r','Vysielam. Pozdravte divákov.|c-5 x20|viral:.9:2-8;novinar:.5:6-15']]}},
poistovna:{kto:'Poisťovňa',vh:.4,s:[['Po posledných nehodách zvažujeme zvýšenie poistky. Máte plán?',.8],['Tento rok ste mali málo nehôd, zvažujeme nižšiu poistku. Čo nám k tomu poviete?',.05]],o:{
 plan:['Poslať plán školení a kontrol',['r','To vyzerá seriózne, poistka ostáva.|t4 m4 v-1'],['R','To nás presvedčilo, poistka klesne.|r m2']],
 potv:['Poďakovať a súhlasiť',['R','Dobre, rozdiel vám vrátime.|r m2'],['r','Takže so zvýšením súhlasíte. Výborne.|R m-1']],
 had:['Povedať, že za nehody môžu iní',['R','Chceli sme vám zľaviť. Ešte si to rozmyslíme.|m-3'],['r','To hovorí každý. Zvyšujeme.|R m-6 x3']]}},
senior:{kto:'Klub dôchodcov',vh:.6,s:[['Naši členovia sa boja nastupovať, vodiči vraj odchádzajú prirýchlo.',.7],['Vedia vodiči, že starším treba chvíľu, kým si sadnú?',.02]],o:{
 odk:['Odkázať vodičom, nech s rozjazdom počkajú',['r','Už to cítiť, ľudia si stihnú sadnúť.|c5 v-1 m2|pochvala:.4:10-25'],['R','Ďakujeme, to nám stačí.|c3']],
 poz:['Pozvať ich na besedu s vodičmi',['R','Prinesieme aj kávu!|v8 c3 x-3'],['r','Prídeme a povieme im to do očí.|v2 c3 m3']],
 poriad:['Vysvetliť, že poriadok je tesný',['R','Škoda, čakali sme viac ochoty.|c-2'],['r','Nám to nepomôže, keď spadneme.|c-4|staznost:.6:6-18;zranenie:.4:8-22']]}},
hokej:{kto:'Organizátor zápasu',vh:.45,s:[['Zápas sa predĺžil, desaťtisíc ľudí pôjde domov o pol hodiny neskôr.',.7],['Zápas sa skončil načas a ľudia odchádzajú postupne. Treba niečo dohodnúť?',.05]],o:{
 pos:['Podržať posily, kým vyjdú',['r','Fanúšikovia vás oslavujú pokrikom.|c5 v-1 e110 m3'],['R','Posily stoja a nikto nejde.|e110 c-1']],
 roz:['Poprosiť, nech ich vypúšťa po častiach',['R','Už to tak robíme.|m2'],['r','Dobre, najprv sever, potom juh.|c3 m3']],
 nic:['Poradia si aj sami',['R','Áno, poradia.|c0'],['r','Štadión sa vyprázdnil naraz.|c-3 m-3|smer:.85:3-10;u.vytrznost:.3:5-15']]}}
});
})(typeof window!=='undefined'?window:globalThis);
