// Commande : paiement Mobile Money et téléchargement quand le serveur est prêt, sinon message WhatsApp.
{const PR={junior:[2000,'Junior'],college:[3500,'Teens'],etudiant:[5000,'Students'],pro:[10000,'Business'],agent:[10000,'Crée ton agent IA'],vente:[7500,'Ne perds plus un client'],entreprise:[50000,'Atelier Entreprise d’agents'],securite:[50000,'Atelier Sécurité']},$=s=>document.querySelector(s),cs=[...document.querySelectorAll('.cas input')],PX=window.GENIA_PRIX,F=n=>PX.m(n);
const vous=/pro|enfants/.test(document.body.className),V=(a,b)=>vous?a:b,er=$('#er'),env=$('#env');let T=0,L=[],S=null;
const calc=()=>{L=cs.filter(c=>c.checked).map(c=>c.value);T=L.reduce((a,i)=>a+PR[i][0],0);$('#tot').textContent=F(T);$('#det').textContent=L.length?L.map(i=>PR[i][1]).join(', ')+'. '+(PX.d=='xof'?'':'Charged in CFA francs: '+PX.xof(T)+'.'):'Tick one or more e-books.';if(L.length)er.textContent='';if(S)env.textContent=T?'Pay '+F(T)+' and download':'Pay and download'};
cs.forEach(c=>c.addEventListener('change',calc));document.addEventListener('devise',calc);calc();
document.querySelectorAll('[data-add]').forEach(a=>a.addEventListener('click',()=>{cs.find(c=>c.value==a.dataset.add).checked=true;calc()}));
const wa=t=>{const a=document.createElement('a');a.href='https://wa.me/2290159037159?text='+encodeURIComponent(t);a.target='_blank';a.rel='noopener';a.click()};
const garde=r=>{try{localStorage.setItem('genia-ref',r)}catch{}};
// Contrôle de la référence, puis liens de téléchargement
const livrer=async(ref,essais)=>{const z=$('#dl');z.hidden=false;z.textContent='Checking the payment…';
 for(let i=0;i<essais;i++){let r;try{const x=await fetch('../api/livres?ref='+encodeURIComponent(ref));r=await x.json()}catch{r={}}
  if(r.livres){garde(ref);const h=document.createElement('b');h.textContent='Your e-books are ready';z.replaceChildren(h,...r.livres.map(l=>{const a=document.createElement('a');a.className='b';a.href='../api/livres?ref='+encodeURIComponent(ref)+'&langue=en&livre='+l;a.textContent='Download '+PR[l][1];return a}));const p=document.createElement('p');p.textContent='Keep this reference to download them again: '+ref;z.append(p);return}
  if(i<essais-1)await new Promise(o=>setTimeout(o,3000))}
 z.textContent='Payment not confirmed for reference '+ref+'. '+'Try again in a minute, or write to Alex on WhatsApp with this reference.'};
const echec=()=>{env.disabled=false;er.textContent='The payment did not go through. You can try again.'};
const payer=async()=>{env.disabled=true;try{const r=await(await fetch('../api/payer',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({livres:L,page:location.pathname.slice(1).replace(/\.html$/,'')})})).json();if(!r.url)throw 0;garde(r.ref);location.href=r.url}catch{echec()}};
addEventListener('pageshow',()=>env.disabled=false);
env.addEventListener('click',()=>{if(!L.length){er.textContent='Tick at least one e-book.';cs[0].focus();return}
 if(S&&S.mode=='fedapay')payer();
 else if(S&&window.openKkiapayWidget)openKkiapayWidget({amount:T,key:S.cle,sandbox:S.test,partnerId:'genia.'+L.join('.'),data:L.join(','),theme:'#f2503b'});
 else wa('Hello Alex, I would like to buy, in English: '+L.map(i=>(i=='pro'?'Master AI at work':'Master AI '+PR[i][1])).join(', ')+'. Total: '+PX.xof(T).replace(/[\u202f\u00a0]/g,' ')+'.')});
$('#rf').addEventListener('submit',e=>{e.preventDefault();const v=$('#ref').value.trim();if(v)livrer(v,1)});
fetch('../api/livres').then(r=>r.ok?r.json():{}).then(s=>{if(!s.pret)return;if(s.mode=='fedapay'){S=s;document.body.classList.add('paye');calc();let m='';try{m=localStorage.getItem('genia-ref')||''}catch{}const q=new URLSearchParams(location.search),i=q.get('id'),c=q.get('cle');if(/^\d+$/.test(i)&&/^[0-9a-f]{24}$/.test(c)){m='f'+i+'-'+c;history.replaceState(null,'',location.pathname+'#commande');document.querySelector('#commande').scrollIntoView();q.get('status')=='approved'?livrer(m,6):echec()}$('#ref').value=m;return}const k=document.createElement('script');k.src='https://cdn.kkiapay.me/k.js';k.onload=()=>{S=s;document.body.classList.add('paye');calc();addSuccessListener(r=>livrer(r.transactionId,6));addFailedListener(()=>{er.textContent='The payment did not go through. You can try again.'});let m='';try{m=localStorage.getItem('genia-ref')||''}catch{}$('#ref').value=m};document.head.append(k)}).catch(()=>{})}
