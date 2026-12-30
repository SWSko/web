// Spoločné pre televízor aj mobil: farby hráčov, monogramy, kreslenie bludiska.
(()=>{'use strict';
const es=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const FARBY=['#ff7060','#ffcb3d','#53c3ff','#9be36d','#ff93d2','#b9a2ff','#ffa24d','#45e0c8'];
// odtieň pozadia podľa typu kola alebo témy
const ODT={'Rozprávky':320,'Film, hudba a knihy':350,'Šport':240,'Zvieratá':165,'Príroda':145,'Ľudské telo':0,'Slovensko':262,'Svet':235,'Vlajky':275,'História':12,'Veda a vesmír':285,'Jedlo':25,'Hlavolamy':200,odhad:215,zorad:300,bludisko:145,pexeso:335,postreh:5,pocitanie:250,slovo:185,kreslenie:225,lobby:270,koniec:270};
const mono=(h,c='')=>`<span class="mono ${c}" style="background:${FARBY[h.f]}">${es([...h.meno].slice(0,2).join(''))}</span>`;
// bludisko: bunky s bitmi otvorených smerov, 1 hore, 2 vpravo, 4 dole, 8 vľavo
const DX=[0,1,0,-1],DY=[-1,0,1,0];
const steny=(b,n)=>{let d='';for(let i=0;i<n*n;i++){const x=i%n,y=i/n|0;if(!(b[i]&1))d+=`M${x} ${y}h1`;if(!(b[i]&8))d+=`M${x} ${y}v1`;if(x===n-1&&!(b[i]&2))d+=`M${x+1} ${y}v1`;if(y===n-1&&!(b[i]&4))d+=`M${x} ${y+1}h1`}return d};
const bludSvg=(b,n,vnutro='')=>`<svg class="blud" viewBox="-.1 -.1 ${n+.2} ${n+.2}"><rect x="${n-1+.14}" y="${n-1+.14}" width=".72" height=".72" rx=".12" fill="#fff"/><path d="M${n-.72} ${n-.46}l.18 .18 .32 -.36" stroke="#17131f" stroke-width=".1" fill="none"/><path d="${steny(b,n)}" stroke="currentColor" stroke-width=".11" stroke-linecap="round" fill="none"/>${vnutro}</svg>`;
window.SP={es,FARBY,ODT,mono,DX,DY,bludSvg}})();
