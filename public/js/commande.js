// Commande : paiement Mobile Money et téléchargement quand le serveur est prêt, sinon message WhatsApp.
{const PR={junior:[2000,'Junior'],college:[3500,'Collège et lycée'],etudiant:[5000,'Étudiants'],pro:[10000,'Pro et entreprises'],agent:[10000,'Crée ton agent IA'],entreprise:[50000,'Atelier Entreprise d’agents'],securite:[50000,'Atelier Sécurité']},$=s=>document.querySelector(s),cs=[...document.querySelectorAll('.cas input')],PX=window.GENIA_PRIX,F=n=>PX.m(n);
const vous=/pro|enfants/.test(document.body.className),V=(a,b)=>vous?a:b,er=$('#er'),env=$('#env');let T=0,L=[],S=null;
const calc=()=>{L=cs.filter(c=>c.checked).map(c=>c.value);T=L.reduce((a,i)=>a+PR[i][0],0);$('#tot').textContent=F(T);$('#det').textContent=L.length?L.map(i=>PR[i][1]).join(', ')+'. '+(PX.d=='xof'?'':'Débité en francs CFA : '+PX.xof(T)+'.'):V('Cochez un ou plusieurs e-books.','Coche un ou plusieurs e-books.');if(L.length)er.textContent='';if(S)env.textContent=T?'Payer '+F(T)+' et télécharger':'Payer et télécharger'};
cs.forEach(c=>c.addEventListener('change',calc));document.addEventListener('devise',calc);calc();
document.querySelectorAll('[data-add]').forEach(a=>a.addEventListener('click',()=>{cs.find(c=>c.value==a.dataset.add).checked=true;calc()}));
const wa=t=>{const a=document.createElement('a');a.href='https://wa.me/2290159037159?text='+encodeURIComponent(t);a.target='_blank';a.rel='noopener';a.click()};
const garde=r=>{try{localStorage.setItem('genia-ref',r)}catch{}};
// Contrôle de la référence, puis liens de téléchargement
const livrer=async(ref,essais)=>{const z=$('#dl');z.hidden=false;z.textContent='Vérification du paiement…';
 for(let i=0;i<essais;i++){let r;try{const x=await fetch('api/livres?ref='+encodeURIComponent(ref));r=await x.json()}catch{r={}}
  if(r.livres){garde(ref);const h=document.createElement('b');h.textContent=V('Vos e-books sont prêts','Tes e-books sont prêts');z.replaceChildren(h,...r.livres.map(l=>{const a=document.createElement('a');a.className='b';a.href='api/livres?ref='+encodeURIComponent(ref)+'&livre='+l;a.textContent='Télécharger '+PR[l][1];return a}));const p=document.createElement('p');p.textContent=V('Gardez cette référence pour les retélécharger : ','Garde cette référence pour les retélécharger : ')+ref;z.append(p);return}
  if(i<essais-1)await new Promise(o=>setTimeout(o,3000))}
 z.textContent=V('Paiement non confirmé pour la référence ','Paiement non confirmé pour la référence ')+ref+'. '+V('Réessayez dans une minute, ou écrivez à Alex sur WhatsApp avec cette référence.','Réessaie dans une minute, ou écris à Alex sur WhatsApp avec cette référence.')};
env.addEventListener('click',()=>{if(!L.length){er.textContent=V('Cochez au moins un e-book.','Coche au moins un e-book.');cs[0].focus();return}
 if(S&&window.openKkiapayWidget)openKkiapayWidget({amount:T,key:S.cle,sandbox:S.test,partnerId:'genia.'+L.join('.'),data:L.join(','),theme:'#f2503b'});
 else wa('Bonjour Alex, je veux acheter : '+L.map(i=>(i=='pro'?'Maîtrisez l’IA au travail':PR[i][0]>=10000?PR[i][1]:'Maîtrise l’IA '+PR[i][1])).join(', ')+'. Total : '+PX.xof(T).replace(/[\u202f\u00a0]/g,' ')+'.')});
$('#rf').addEventListener('submit',e=>{e.preventDefault();const v=$('#ref').value.trim();if(v)livrer(v,1)});
fetch('api/livres').then(r=>r.ok?r.json():{}).then(s=>{if(!s.pret)return;const k=document.createElement('script');k.src='https://cdn.kkiapay.me/k.js';k.onload=()=>{S=s;document.body.classList.add('paye');calc();addSuccessListener(r=>livrer(r.transactionId,6));addFailedListener(()=>{er.textContent=V('Le paiement n’a pas abouti. Vous pouvez réessayer.','Le paiement n’a pas abouti. Tu peux réessayer.')});let m='';try{m=localStorage.getItem('genia-ref')||''}catch{}$('#ref').value=m};document.head.append(k)}).catch(()=>{})}
