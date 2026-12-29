// Socle chargé en premier sur chaque page : le panier gardé entre les pages, et le contrôle des nombres saisis.
{const LG=document.documentElement.lang.slice(0,2),PX=['junior','college','etudiant','pro','compta','rh','agent','vente','visuel','entreprise','securite'],J=864e5;let mem=[];
const lire=()=>{let v=mem;try{const o=JSON.parse(localStorage.getItem('genia-panier')||'null');v=o&&Array.isArray(o.k)&&Date.now()-o.t<30*J?o.k:[]}catch{}return PX.filter(k=>v.includes(k))},
mettre=l=>{mem=PX.filter(k=>l.includes(k));try{mem.length?localStorage.setItem('genia-panier',JSON.stringify({k:mem,t:Date.now()})):localStorage.removeItem('genia-panier')}catch{}badge()},
M={fr:['Panier',n=>`Panier, ${n} produit${n>1?'s':''}`],en:['Basket',n=>`Basket, ${n} item${n>1?'s':''}`],de:['Warenkorb',n=>`Warenkorb, ${n} Produkt${n>1?'e':''}`]}[LG],
badge=()=>{const a=document.querySelector('nav a.bq');if(!a||!M)return;a.d??={h:a.getAttribute('href'),l:a.getAttribute('aria-label'),t:a.querySelector('span').textContent};const n=lire().length;let b=a.querySelector('b');
 a.querySelector('span').textContent=n?M[0]:a.d.t;a.setAttribute('aria-label',n?M[1](n):a.d.l);a.setAttribute('href',n?a.d.h.split('#')[0]+'#commande':a.d.h);if(n){if(!b){b=document.createElement('b');b.className='ct';b.setAttribute('aria-hidden','true');a.append(b)}b.textContent=n}else if(b)b.remove()};
window.GENIA_PANIER={lire,mettre,ajoute:k=>mettre([...lire(),k]),ote:l=>mettre(lire().filter(k=>!l.includes(k)))};
addEventListener('storage',e=>{if(e.key=='genia-panier'||!e.key){badge();document.dispatchEvent(new Event('panier'))}});addEventListener('pageshow',e=>{if(e.persisted){badge();document.dispatchEvent(new Event('panier'))}});
document.addEventListener('DOMContentLoaded',badge);
// Lit un champ nombre. Hors limites : message sous le champ, et null au lieu d'un résultat faux.
const N={fr:[(a,b)=>`Entre ${a} et ${b} attendu.`,'Nombre positif attendu.'],en:[(a,b)=>`Enter a number from ${a} to ${b}.`,'Enter a positive number.'],de:[(a,b)=>`Bitte eine Zahl von ${a} bis ${b} eingeben.`,'Bitte eine positive Zahl eingeben.']}[LG];
window.GENIA_NB=i=>{const e=document.getElementById(i),v=e.value.trim()===''?NaN:+e.value,a=+e.min||0,ok=isFinite(v)&&v>=a&&(e.max===''||v<=+e.max);let m=document.getElementById(i+'-er');
 if(!ok&&!m){m=document.createElement('small');m.id=i+'-er';m.className='ern';m.setAttribute('role','alert');e.after(m);e.setAttribute('aria-describedby',m.id)}if(m){const t=ok?'':e.max===''?N[1]:N[0](a,e.max);if(m.textContent!=t)m.textContent=t}
 e.setAttribute('aria-invalid',!ok);return ok?v:null}}
