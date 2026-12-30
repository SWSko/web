// Voľby hry: čo sa v zmene deje (udalosti, peniaze, telefonáty, správy, dohry, vodiči a batérie). Rozširuje triedu Sim.
(function(G){'use strict';
const P=G.Sim.prototype,CE=G.CENY,obal=(m,f)=>{const p=P[m];P[m]=function(...a){return f.call(this,p,a)}};
// o.hra: ud, ho, sp, dh, vo = 1/0; pe = 'bez' | 'mak' (prekročenie uberá body) | 'pev' (nedá sa minúť viac). Čo chýba, je zapnuté.
P.maV=function(k){return!this.o.hra||this.o.hra[k]!==0};
P.penV=function(){return this.o.hra&&this.o.hra.pe||'mak'};
P.celaHra=function(){return['ud','ho','sp','dh','vo'].every(k=>this.maV(k))&&this.penV()!=='bez'};
// ---------- peniaze
P.zostatok=function(){return this.penV()==='pev'&&this.roz?Math.max(0,this.roz.lim-this.roz.min):Infinity};
P.drahe=function(c){const z=this.zostatok();return c>z?z>0?'V rozpočte zostáva už len '+Math.floor(z)+' €':'Rozpočet je minutý':''};
// pevný rozpočet sa nikdy neprekročí: pokuta alebo dobiehajúca služba vezme len to, čo ešte zostáva
const strop=s=>{if(s.penV()==='pev'&&s.roz&&s.roz.min>s.roz.lim)s.roz.min=s.roz.lim};
obal('plat',function(p,a){if(this.penV()==='bez')return;const r=p.apply(this,a);strop(this);return r});
obal('pokutaR',function(p,a){return this.penV()==='mak'?p.apply(this,a):0});
obal('volbaOk',function(p,a){return p.apply(this,a)||this.drahe(this.cenaVolby(a[0],a[1]))});
const cena=(m,f)=>obal(m,function(p,a){const c=f(this,a),z=c?this.drahe(c):'';return z||p.apply(this,a)});
cena('posilaK',(s,a)=>(a[3]||2)>1?CE.okruh:CE.smer);
cena('nahrad',(s,a)=>a[1]==='nic'?0:CE.autobus*(a[4]||0));
cena('nahradVoz',()=>CE.nahrada);
cena('vystriedaj',()=>CE.vod);
cena('pristav',()=>CE.prist);
cena('rychla',(s,a)=>{const m=s.rychlaMoz(a[0],a[1]);return typeof m==='string'?0:CE.rychla*m.K.length});
cena('pohotovost',(s,a)=>a[0]?s.cenaMim(a[0])[0]:0);
cena('posilaPred',()=>CE.okruh);
obal('spravaOk',function(p,a){return p.apply(this,a)||(a[2]==='pos'?this.drahe(CE.okruh):a[2]==='odv'?this.drahe(CE.odvoz||60):'')});
// ---------- udalosti, správy, dohry, vodiči a batérie
obal('vytvor',function(p,a){if(this.maV('ud'))return p.apply(this,a)});
obal('pokazene',function(p,a){if(this.maV('ud'))return p.apply(this,a)});
obal('spravyKrok',function(p,a){if(this.maV('sp'))return p.apply(this,a);this.spravy=this.spravy||[]});
obal('sprava',function(p,a){return this.maV('sp')?p.apply(this,a):null});
obal('potom',function(p,a){return this.maV('dh')?p.apply(this,a):false});
obal('neskor',function(p,a){if(this.maV('dh'))return p.apply(this,a)});
obal('prestavka',function(p,a){if(this.maV('vo'))return p.apply(this,a)});
obal('unaveni',function(p,a){return this.maV('vo')?p.apply(this,a):[]});
obal('eleKrok',function(p,a){if(this.maV('vo'))return p.apply(this,a)});
obal('slabeEle',function(p,a){return this.maV('vo')?p.apply(this,a):[]});
// ciele, ktoré sa bez vypnutej časti nedajú hrať, nahradia iné
const TREBA={rychlo:['ud'],vyst:['ud'],poruch:['ud'],sprav:['ho','sp'],telef:['ho'],siete:['dh'],dohry:['dh']};
obal('mestoInit',function(p,a){const nova=!this.roz;p.apply(this,a);if(!nova||!this.o.hra)return;if(!this.maV('ho'))this.bezHovorov=true;if(!this.maV('ud'))this.kal=[];if(!this.maV('dh'))this.nasI().tr2=1e12;
 const ok=k=>(TREBA[k]||[]).every(x=>this.maV(x))&&!(k==='rozp'&&this.penV()!=='mak'),C=this.ciele3.filter(ok),z=Object.keys(G.CIELE).filter(k=>ok(k)&&!C.includes(k)&&G.CIELE[k].da(this));while(C.length<3&&z.length)C.push(z.splice(this.rng()*z.length|0,1)[0]);this.ciele3=C});
obal('prevadzkaKrok',function(p,a){p.apply(this,a);const m=this.penV();if(m==='bez'&&this.roz){this.roz.min=0;this.roz.m={}}if(m!=='pev'||!this.roz)return;strop(this);
 // na dlhšie platené veci už nie je: skončia samy
 if(this.zostatok()<CE.smer)for(const k of this.kal||[])if(k.pos&&k.pos.p==null&&!k.hot){delete k.pos;this.zapis('Na objednanú posilu ('+k.n+') nezostali peniaze.','zle')}
 if(this.zostatok()>0)return;if(this.mim){this.zrusPohot(true);this.zapis('Rozpočet je minutý, pohotovosť sa skončila.','zle')}for(const x of this.linky)if(x.nahr&&!x.kon&&x.nahr.zs)this.zrusNahr(x)
 if(!this.minute){this.minute=this.now;this.zapis('Rozpočet zmeny je minutý. Platené zásahy sú do konca zmeny zamknuté.','zle')}});
})(typeof window!=='undefined'?window:globalThis);
