// Compte les pages vues et les commandes : des totaux, sans cookie et sans rien sur la personne.
// ?s=tiktok dit d'où vient la visite. ?p=code désigne un partenaire, retenu 30 jours dans le navigateur.
{const q=new URLSearchParams(location.search),lire=(m,k)=>{try{return m.getItem(k)||''}catch{return ''}},mettre=(m,k,v)=>{try{m.setItem(k,v)}catch{}},J=864e5;
let S,L;try{S=sessionStorage;L=localStorage}catch{}
let p=(q.get('p')||'').toLowerCase();if(/^[a-z0-9]{3,20}$/.test(p))mettre(L,'genia-p',p+' '+Date.now());else{const[c,t]=lire(L,'genia-p').split(' ');p=c&&Date.now()-t<30*J?c:''}
const R=[[/tiktok/,'tiktok'],[/facebook|fb\.|messenger/,'facebook'],[/instagram/,'instagram'],[/youtu/,'youtube'],[/linkedin|lnkd/,'linkedin'],[/whatsapp|wa\.me/,'whatsapp'],[/google\./,'google'],[/bing|duckduckgo|yahoo|ecosia|qwant/,'moteur']];
let s=lire(S,'genia-s');const nouveau=!s;if(q.get('s')||!s){let h='';try{const u=new URL(document.referrer);if(u.host!=location.host)h=u.host}catch{}
s=q.get('s')||(q.has('ttclid')?'tiktok':q.has('fbclid')?'facebook':q.has('p')?'partenaire':h?(R.find(r=>r[0].test(h))||[0,'autre'])[1]:'direct');s=s.toLowerCase().slice(0,20);mettre(S,'genia-s',s)}
const t=type=>{try{navigator.sendBeacon('/api/mesure',JSON.stringify({type,s,p,page:location.pathname.slice(1).replace(/\.html$/,'')}))}catch{}};
window.GENIA_M={p,s,t};if(nouveau)t('visite');t('vue');
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;if(/extraits\//.test(a.href))t('extrait');else if(/wa\.me/.test(a.href))t('contact')})}
