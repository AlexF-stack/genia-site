// Boutique : ajouter depuis les rayons, et suivre le total en bas de l'écran
{const cs=[...document.querySelectorAll('.cas input')],bs=[...document.querySelectorAll('[data-pan]')],z=document.getElementById('pnr'),c=document.getElementById('commande');let vu=false;
const maj=()=>{const n=cs.filter(x=>x.checked).length;bs.forEach(b=>{const o=cs.find(x=>x.value==b.dataset.pan).checked;b.textContent=o?'Ajouté':'Ajouter';b.setAttribute('aria-pressed',o)});z.hidden=!n||vu;z.firstElementChild.textContent=n+(n>1?' produits, ':' produit, ')+document.getElementById('tot').textContent};
bs.forEach(b=>b.addEventListener('click',()=>{const x=cs.find(x=>x.value==b.dataset.pan);x.checked=!x.checked;x.dispatchEvent(new Event('change'))}));
cs.forEach(x=>x.addEventListener('change',maj));document.addEventListener('devise',()=>setTimeout(maj));new IntersectionObserver(e=>{vu=e[0].isIntersecting;maj()}).observe(c);maj()}
