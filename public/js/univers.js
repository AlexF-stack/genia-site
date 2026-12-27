// Relie le défilement de la page à la scène 3D.
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches||navigator.connection?.saveData,cv=document.getElementById('cv'),M=document.getElementById('monde');
if(!calme)try{
 const {lancer}=await import('./scene.js');const s=await lancer(cv,{ids:cv.dataset.ids.split(','),nuit:'nuit' in cv.dataset,cote:'cote' in cv.dataset});const NB=cv.dataset.ids.split(',').length;
 const hero=M.querySelector('.hero'),N=[...M.querySelectorAll('.niv')],fin=M.querySelector('.fin'),rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 // garder la position de lecture quand la mise en page 3D s'installe
 const anc=location.hash&&document.querySelector(location.hash);document.documentElement.classList.add('v3');
 const taille=()=>s.taille(innerWidth,cv.clientHeight,Math.min(devicePixelRatio,innerWidth<700?1.6:2));taille();addEventListener('resize',taille);
 if(anc)anc.scrollIntoView();
 const P=[[0,.88],[.75,1],[1.15,1.28],[1.65,1.55],[2.15,1.88]],interp=(x,first)=>{if(x<=0)return first?0:.88;for(let i=1;i<P.length;i++)if(x<=P[i][0]){const a=P[i-1],b=P[i],t=(x-a[0])/(b[0]-a[0]);return (i==1&&first?0:a[1])+(b[1]-(i==1&&first?0:a[1]))*t}return 1.88};
 let u=0,vu=true,raf=0,av=0,nb=0,lent=0;
 const cible=()=>{const v=innerHeight;let U=0,bg=rgb(hero.dataset.bg),n=fin?[...N,fin]:N;n.forEach((e,i)=>{const x=(v-e.getBoundingClientRect().top)/v;if(x<=0)return;U=e===fin?NB+.88+.12*Math.min(1,x/1):i+interp(x,i==0);const t=Math.min(1,Math.max(0,(x-.55)/.35)),c=rgb(e.dataset.bg);bg=bg.map((a,k)=>a+(c[k]-a)*t)});return[U,bg]};
 const boucle=t=>{raf=0;const dt=Math.min(1,av?(t-av)/1000:.016);av=t;
  // téléphone lent : on baisse la définition, puis on revient aux images fixes
  if(++nb>8&&nb<70&&!window.__test){lent+=dt;if(nb==69){const m=lent/61;if(m>.12){vu=false;const y=scrollY/M.offsetHeight;document.documentElement.classList.remove('v3');scrollTo(0,y*M.offsetHeight);return}if(m>.034)s.taille(innerWidth,cv.clientHeight,1)}}
  const[U,bg]=cible();u+=(U-u)*(Math.abs(U-u)>1.2||window.__test?1:1-Math.exp(-dt*8));M.style.background=`rgb(${bg.map(Math.round)})`;s.pose(u,t/1000);if(vu)raf=requestAnimationFrame(boucle)};
 new IntersectionObserver(e=>{vu=e[0].isIntersecting&&document.documentElement.classList.contains('v3');av=0;if(vu&&!raf)raf=requestAnimationFrame(boucle)}).observe(M);
 if(matchMedia('(pointer:fine)').matches)addEventListener('pointermove',e=>s.pointeur(e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1),{passive:true});
 window.__pret=1
}catch(e){document.documentElement.classList.remove('v3');console.warn('3D indisponible',e)}
