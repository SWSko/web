// Vozidlový park: typy, počty, čísla a obsaditeľnosť podľa iMHD (12/2026). Poruchovosť je herný odhad.
(function(G){'use strict';
const r=(a,b)=>{const o=[];for(let i=a;i<=b;i++)o.push(i);return o};
// m trakcia, k veľkosť (k kĺbové, s štandard, m malé), kap obsaditeľnosť, od: odhad, por: poruchy na 1000 vozohodín (hra)
G.TYPY=[
{t:'Škoda 29T',m:0,k:'k',kap:241,dl:32,por:5,depo:'Jurajov dvor',c:r(7401,7460)},
{t:'Škoda 30T',m:0,k:'k',kap:242,dl:32,por:5,obo:1,depo:'Krasňany',c:r(7501,7540)},
{t:'Tatra T6A5 (dvojica)',m:0,k:'k',kap:228,odh:1,dl:30,por:11,depo:'Krasňany',c:r(7901,7958),par:1},
{t:'Tatra T3 (dvojica)',m:0,k:'k',kap:220,odh:1,dl:30,por:16,depo:'Jurajov dvor',par:1,c:[7301,7302,7703,7704,7733,7734,...r(7781,7790),7795,7796,7799,7800,...r(7837,7840),7845,7846]},
{t:'Tatra K2',m:0,k:'k',kap:152,dl:21,por:18,depo:'Jurajov dvor',c:[7085,7115,7116,7121,7122,7124,...r(7127,7134)]},
{t:'Škoda 31 Tr SOR',m:1,k:'k',kap:156,dl:18,por:8,depo:'Hroboňova',c:r(6802,6870)},
{t:'Škoda 27 Tr Solaris',m:1,k:'k',kap:115,dl:18,por:5,depo:'Trnávka',c:r(6711,6733)},
{t:'Škoda-Solaris Trollino 24',m:1,k:'k',kap:160,odh:1,dl:24,por:6,depo:'Trnávka',c:r(6901,6916)},
{t:'Škoda 30 Tr SOR',m:1,k:'s',kap:94,dl:12,por:8,depo:'Trnávka',c:r(6002,6035)},
{t:'Škoda 30 TrDG SOR',m:1,k:'s',kap:60,dl:12,por:8,ag:1,depo:'Hroboňova',c:r(6101,6115)},
{t:'SOR TNS 12',m:1,k:'s',kap:68,dl:12,por:5,depo:'Hroboňova',c:r(6121,6131)},
{t:'SOR NS 18',m:2,k:'k',kap:127,dl:18,por:5,depo:'Petržalka',c:[...r(3401,3443),...r(3501,3580)]},
{t:'Otokar Kent C 18,75',m:2,k:'k',kap:130,dl:18,por:7,depo:'Trnávka',c:r(3311,3381)},
{t:'SOR NB 18 City',m:2,k:'k',kap:150,dl:18,por:11,depo:'Jurajov dvor',c:[...r(1860,1868),...r(2213,2251),...r(4241,4249),...r(4251,4254),...r(4256,4274)]},
{t:'Mercedes-Benz CapaCity',m:2,k:'k',kap:177,dl:19,por:14,depo:'Petržalka',c:[4905,4922,4924,...r(4927,4933),...r(4935,4941)]},
{t:'SOR NS 12 Diesel',m:2,k:'s',kap:103,dl:12,por:5,depo:'Petržalka',c:r(2501,2563)},
{t:'Iveco Urbanway 12M',m:2,k:'s',kap:94,dl:12,por:7,depo:'Petržalka',c:[...r(1042,1070),...r(4041,4050)]},
{t:'SOR NB 12 City',m:2,k:'s',kap:90,odh:1,dl:12,por:10,depo:'Jurajov dvor',c:[...r(1021,1030),...r(2031,2048)]},
{t:'SOR NS 12 Electric',m:2,k:'s',kap:105,dl:12,por:6,depo:'Krasňany',c:r(3001,3016)},
{t:'Solaris Urbino 10',m:2,k:'m',kap:80,odh:1,dl:10,por:9,depo:'Jurajov dvor',c:r(2001,2010)},
{t:'Solaris Urbino 8,6',m:2,k:'m',kap:55,odh:1,dl:9,por:9,depo:'Trnávka',c:r(1911,1916)}];
G.park=function(rng){const o=[];for(const T of G.TYPY){const st=T.par?2:1;for(let i=0;i+st<=T.c.length;i+=st)o.push({id:o.length,c:T.par?T.c[i]+'+'+T.c[i+1]:''+T.c[i],T,stav:Math.round(100-Math.pow(rng(),1.6)*55),h:0,por:0,kde:'depo',por_id:null})}return o};
G.DEPA={'Krasňany':'Depo Krasňany','Jurajov dvor':'Depo Jurajov dvor','Hroboňova':'Depo Hroboňova','Petržalka':'Depo Petržalka','Trnávka':'Depo Trnávka'};
})(typeof window!=='undefined'?window:globalThis);
