// Propose la page dans la langue du navigateur. Sur l'accueil, elle s'ouvre directement, sauf choix déjà fait.
{const D=document,L=D.documentElement.lang,A={},T={fr:['Cette page existe en français.','Lire en français','Fermer'],en:['This page is available in English.','Read in English','Close'],de:['Diese Seite gibt es auf Deutsch.','Auf Deutsch lesen','Schließen']};
D.querySelectorAll('link[rel=alternate][hreflang]').forEach(l=>{if(T[l.hreflang])A[l.hreflang]=new URL(l.href).pathname});
let c='';try{c=localStorage.getItem('genia-langue')||''}catch{}
const note=x=>{try{localStorage.setItem('genia-langue',x)}catch{}};
D.querySelectorAll('[data-lg]').forEach(a=>a.addEventListener('click',()=>note(a.dataset.lg)));
D.addEventListener('click',e=>D.querySelectorAll('.lgs[open]').forEach(d=>{if(!d.contains(e.target))d.open=false}));D.addEventListener('keydown',e=>{if(e.key=='Escape')D.querySelectorAll('.lgs[open]').forEach(d=>d.open=false)});
const v=(navigator.languages||[navigator.language]).map(x=>(x||'').slice(0,2).toLowerCase()).find(x=>T[x])||'en',
z=(()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch{return ''}})(),
// Beaucoup de téléphones d'Afrique francophone sont réglés en anglais : on propose, on n'impose pas.
FR=/^Africa\/(Porto-Novo|Abidjan|Dakar|Lome|Ouagadougou|Bamako|Niamey|Conakry|Douala|Libreville|Brazzaville|Kinshasa|Lubumbashi|Ndjamena|Bangui|Djibouti|Algiers|Tunis|Casablanca)$|^Europe\/Paris$/.test(z),
robot=/bot|crawl|spider|google|lighthouse|preview|facebookexternal/i.test(navigator.userAgent),q=new URLSearchParams(location.search);
if(!c&&!robot&&v!=L&&A[v]&&!q.has('cle')&&!q.has('id')){const acc=A[L]==A.fr?location.pathname=='/':/^\/(en|de)\/?(index(\.html)?)?$/.test(location.pathname),int=D.referrer&&new URL(D.referrer).host==location.host;
 if(acc&&!int&&!(FR&&v=='en'))location.replace(A[v]+location.search+location.hash);
 else{const b=D.createElement('div'),s=D.createElement('span'),a=D.createElement('a'),x=D.createElement('button');b.className='lgb';b.lang=v;b.setAttribute('role','region');b.setAttribute('aria-label',T[v][0]);s.textContent=T[v][0];a.href=A[v]+location.search;a.textContent=T[v][1];a.onclick=()=>note(v);x.type='button';x.textContent='×';x.setAttribute('aria-label',T[v][2]);x.onclick=()=>{note(L);b.remove()};b.append(s,a,x);D.body.prepend(b);const h=()=>D.documentElement.style.setProperty('--lgb',(b.isConnected?b.offsetHeight:0)+'px');h();addEventListener('resize',h);x.addEventListener('click',h)}}}
