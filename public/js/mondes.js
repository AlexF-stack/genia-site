// Accueil à trois portes, « montez votre application » et liste de matériel. Les demandes partent par WhatsApp, relues par la personne.
{const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calme=matchMedia('(prefers-reduced-motion:reduce)').matches,tx=$('#tx')&&JSON.parse($('#tx').textContent),wa=t=>'https://wa.me/2290159037159?text='+encodeURIComponent(t);
const P=$('.mos');if(P){const L=$$('.mo'),vt='CSSViewTransitionRule'in window;
 L.forEach(a=>a.addEventListener('click',e=>{if(calme||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;L.forEach(x=>x.style.viewTransitionName='');if(vt){a.style.viewTransitionName='monde';return}
  e.preventDefault();if(P.classList.contains('va'))return;a.classList.add('ok');P.classList.add('va');setTimeout(()=>{location.href=a.getAttribute('href')},620)}));
 addEventListener('pageshow',()=>{P.classList.remove('va');L.forEach(a=>{a.classList.remove('ok');a.style.viewTransitionName=''})});
 // un geste suffit pour passer l'ouverture
 const saute=()=>document.documentElement.classList.add('vu');['pointerdown','keydown','wheel','touchstart'].forEach(n=>addEventListener(n,saute,{once:true,passive:true}))}
const T=$$('.pbt [role=tab]');T.forEach((b,i)=>{const va=j=>T.forEach((x,k)=>{x.setAttribute('aria-selected',k==j);x.tabIndex=k==j?0:-1;$('#pp'+k).hidden=k!=j;if(k==j)x.focus()});b.addEventListener('click',()=>va(i));b.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();va((i+d+T.length)%T.length)}})});
const E=$('#env2');
if($('.mdl')){const S=[],cs=$('.cs'),lie=()=>{const m=$('#me').value.trim();E.href=wa([tx.m1+$('#ty').value+'.',m&&tx.m2+m+'.',S.length&&tx.m3+S.map(i=>tx.mod[i].replace(/^./,c=>document.documentElement.lang=='de'||/^(IA|AI)/.test(tx.mod[i])?c:c.toLowerCase())).join(', ')+'.',tx.m4].filter(Boolean).join('\n'))};
 $$('.mdl button').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.i,k=S.indexOf(i);if(k<0){S.push(i);const s=document.createElement('span');s.dataset.i=i;s.textContent=tx.mod[i];cs.append(s)}else{S.splice(k,1);cs.querySelector(`[data-i="${i}"]`).remove()}b.setAttribute('aria-pressed',k<0);$('.ec p').hidden=S.length>0;lie()}));
 $('#ty').addEventListener('change',lie);$('#me').addEventListener('input',lie);lie()}
if($('.art')){const N=tx.art.map(()=>0),R=$$('.art li'),lie=()=>{const f=[];$('#tk').replaceChildren(...N.flatMap((n,i)=>{if(!n)return[];f.push('- '+tx.art[i]+' : '+n);const l=document.createElement('li'),a=document.createElement('span'),b=document.createElement('b');a.textContent=tx.art[i];b.textContent=n;l.append(a,b);return[l]}));
  const au=$('#au').value.trim(),vi=$('#vi').value.trim();$('#tv').hidden=f.length>0;if(f.length||au)$('#er2').textContent='';E.dataset.ok=f.length||au?1:'';
  E.href=wa([tx.m1,...f,au&&tx.m4+au,tx.m2+$('[name=fq]:checked').value.toLowerCase(),vi&&tx.m3+vi].filter(Boolean).join('\n'))};
 R.forEach((l,i)=>l.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{N[i]=Math.min(999,Math.max(0,N[i]+ +b.dataset.d));l.querySelector('output').textContent=N[i];l.classList.toggle('on',N[i]>0);lie()})));
 $$('#au,#vi').forEach(x=>x.addEventListener('input',lie));$$('[name=fq]').forEach(x=>x.addEventListener('change',lie));
 E.addEventListener('click',e=>{if(!E.dataset.ok){e.preventDefault();$('#er2').textContent=tx.rien}});lie()}}

// Réalisations : trier les projets par famille
{const B=[...document.querySelectorAll('.rz-fl button')],C=[...document.querySelectorAll('.rz-pl .pj')],n=document.querySelector('[data-nb]');B.forEach(b=>b.addEventListener('click',()=>{let k=0;C.forEach(c=>{c.hidden=b.dataset.f!='tout'&&c.dataset.f!=b.dataset.f;k+=!c.hidden});B.forEach(x=>x.setAttribute('aria-pressed',x==b));n.textContent=n.dataset.nb.replace('{}',k)}))}
