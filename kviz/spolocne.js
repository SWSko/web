// Spoločné pre televízor aj mobil: farby hráčov, monogramy, nastavenie spojenia.
(()=>{'use strict';
const es=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const FARBY=['#ff7060','#ffcb3d','#53c3ff','#9be36d','#ff93d2','#b9a2ff','#ffa24d','#45e0c8'];
// odtieň pozadia podľa typu kola alebo témy
const ODT={'Disney rozprávky':285,'Pixar rozprávky':240,'Harry Potter':25,'Animáky':140,'Superhrdinovia':15,'Star Wars':265,'Pán prsteňov':155,'Večerníčky':300,'Videohry':310,'Filmy a seriály':350,'Retro':45,'Rozprávky':320,'Film, hudba a knihy':350,'Šport':240,'Zvieratá':165,'Príroda':145,'Ľudské telo':0,'Slovensko':262,'Svet':235,'Vlajky':275,'História':12,'Veda a vesmír':285,'Jedlo':25,'Hlavolamy':200,odhad:215,zorad:300,pexeso:335,postreh:5,pocitanie:250,slovo:185,kreslenie:225,lobby:270,koniec:270};
const mono=(h,c='')=>`<span class="mono ${c}" style="background:${FARBY[h.f]}">${es([...h.meno].slice(0,2).join(''))}</span>`;
// verejné servery, cez ktoré si mobil a notebook zistia svoje adresy; hra samotná cez ne nejde
const ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}],iceCandidatePoolSize:1};
window.SP={es,FARBY,ODT,mono,ICE}})();
