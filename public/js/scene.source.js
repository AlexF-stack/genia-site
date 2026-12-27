// Scène des cahiers GenIA : quatre livres en vrai relief, caméra pilotée par le défilement.
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
const ss=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
export async function lancer(cv,{film=false,ids:IDS=['junior','college','etudiant','pro'],nuit=false}={}){
  const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:film});
  R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.NoToneMapping;
  const NB=IDS.length,S=new THREE.Scene(),C=new THREE.PerspectiveCamera(30,1,.05,80);
  const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=nuit?.2:.42;
  const K=new THREE.DirectionalLight('#fff1dc',1.75);K.castShadow=true;K.shadow.mapSize.set(2048,2048);Object.assign(K.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:.5,far:16});K.shadow.bias=-.0004;K.shadow.normalBias=.012;K.shadow.radius=5;S.add(K,K.target);if(nuit){K.color.set('#ffe9cf');K.intensity=2.1;const a=new THREE.DirectionalLight('#ff7a2e',3.2);a.position.set(7,1.5,-1.2);const b=new THREE.DirectionalLight('#38b6ff',2.6);b.position.set(-7,2,-1.5);S.add(a,b)}
  const F=new THREE.DirectionalLight('#9fd0ff',.3);F.position.set(6,-1,4);S.add(F);
  const L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);
  const base=cv.dataset.base||'3d/';
  const G=await Promise.all(IDS.map(id=>L.loadAsync(base+id+'.glb')));
  const B=G.map((g,i)=>{const o=new THREE.Group(),m=g.scene;o.add(m);S.add(o);const obj=[],let_=[];
    m.traverse(n=>{if(n.isMesh){n.castShadow=n.receiveShadow=true;if(n.material.map)n.material.map.anisotropy=8}
      if(/^obj_/.test(n.name)&&!/^obj_/.test(n.parent?.name||'')&&n.children.length)obj.push(n);
      if(/^L_/.test(n.name)&&!/^L_/.test(n.parent?.name||''))let_.push(n)});
    for(const n of[...obj,...let_])n.userData.p=n.position.clone(),n.userData.r=n.rotation.clone();
    return{o,obj,let_}});
  let W=0,H=0,port=false;
  function taille(w,h,dpr){W=w;H=h;port=w/h<.85;R.setPixelRatio(dpr);R.setSize(w,h,false);C.aspect=w/h;C.updateProjectionMatrix()}
  // clés : [u, gather, livre, position relative, cible relative, décalage écran]
  const cles=()=>{const k=[],d=port?(film?11.6:14.5):8.6,fx=port?0:.235,fy=port?.19:0,lg=NB>2?(port?(film?20.5:25):11.8):port?(NB==1?(film?12.5:15):(film?20:23)):(NB==1?9.4:12.4),hx=NB>2||port?0:.23,hy=NB>2?(port?-.2:-.17):port?(film?.02:-.2):0,ec=NB>2?0:1;
    k.push([0,1,-1,[0,.1,lg],[0,0,0],[hx,hy],ec]);
    for(let i=0;i<NB;i++){
      k.push([i+1,0,i,port?[-1.5,.1,3.1]:[-1.75,.35,1.55],port?[-.35,.95,0]:[-.35,.98,.05],[0,0]]);
      k.push([i+1.28,0,i,port?[1.2,-.4,4.2]:[1.35,-.35,2.0],[.05,-.6,.15],[0,0]]);
      k.push([i+1.55,0,i,[.15,.1,d],[0,0,0],[fx,fy]]);
      k.push([i+1.88,0,i,[.15,.1,d],[0,0,0],[fx,fy]]);}
    k.push([NB+1,1,-1,[0,.1,lg*(NB>2?1.02:1.12)],[0,0,0],[0,port?.17:NB>2?.15:.1],ec*.6]);return k};
  const place=(i,g,t)=>{ // g=1 : rangés côte à côte, g=0 : écartés
    const m=(NB-1)/2,gr=port&&NB>2,x1=gr?(i%2?1.34:-1.34):(i-m)*2.62,y1=gr?(i<2?1.86:-1.86):0,z1=gr?0:-Math.abs(i-m)*.45;
    return[mix((i-(NB-1)/2)*9,x1,g),mix(0,y1,g),mix(0,z1,g),port?mix(0,i%2?-.12:.12,g):mix(0,NB==1?-.32:((NB-1)/2-i)*.17,g)]};
  const V=()=>new THREE.Vector3();const pa=V(),pb=V(),la=V(),lb=V();let px=0,py=0,sx=0,sy=0;
  function pose(u,t,anim=true){
    const k=cles();let a=k[0],b=k[0];for(let j=0;j<k.length;j++)if(k[j][0]<=u){a=k[j];b=k[Math.min(j+1,k.length-1)]}
    const f=a===b?0:ss((u-a[0])/(b[0]-a[0])),g=mix(a[1],b[1],a[1]===b[1]?0:f);
    sx+=(px-sx)*.07;sy+=(py-sy)*.07;
    const pl=IDS.map((_,i)=>place(i,g,t));
    const suivi=a[2]<0&&b[2]>=0?b[2]:b[2]<0&&a[2]>=0?a[2]:-1; // plongée : la caméra suit le livre, même quand la rangée s'écarte
    const abs=(q,v,rel)=>{let c=[0,0,0];if(q[2]>=0)c=pl[q[2]];else if(suivi>=0){const r=place(suivi,1,t),m=pl[suivi];c=[m[0]-r[0],m[1]-r[1],m[2]-r[2]]}return v.set(c[0]+rel[0],c[1]+rel[1],c[2]+rel[2])};
    abs(a,pa,a[3]);abs(b,pb,b[3]);abs(a,la,a[4]);abs(b,lb,b[4]);pa.lerp(pb,f);la.lerp(lb,f);
    if(a[2]!==b[2]&&a[2]>=0&&b[2]>=0)pa.z+=Math.sin(f*Math.PI)*3.2;
    const dist=pa.distanceTo(la),cal=ss((dist-(port?4.6:3))/4);
    C.position.copy(pa);C.lookAt(la);
    const ox=mix(a[5][0],b[5][0],f),oy=mix(a[5][1],b[5][1],f);C.setViewOffset(W,H,-ox*W,oy*H,W,H);
    const e_=mix(a[6]||0,b[6]||0,f);
    const act=suivi>=0?((a[2]<0?f>.35:f<.65)?suivi:-1):f<.5?a[2]:b[2];
    B.forEach((q,i)=>{const p=pl[i],on=g>.02||Math.abs(p[0]-pa.x)<9;q.o.visible=on;if(!on)return;
      q.o.position.set(p[0],p[1]+(anim?Math.sin(t*.8+i*1.7)*.035*cal:0),p[2]);
      const seul=(1-g)*cal;q.o.rotation.set(sy*.16*cal,p[3]+seul*(-.27+Math.sin(t*.5)*.05)+sx*.26*cal,0);
      const pop=mix(.02,.2,seul)+g*.03+e_*.55;
      q.obj.forEach((n,j)=>{const s=anim?Math.sin(t*1.1+j*1.9+i):0;n.position.copy(n.userData.p);n.position.z+=pop*(1+j*.35)+s*.03;n.position.x*=1+e_*.22;n.position.y+=e_*(.12+s*.09);n.rotation.copy(n.userData.r);n.rotation.y+=s*.07+sx*.2*cal;n.rotation.x+=s*.04});
      q.let_.forEach((n,j)=>{n.position.copy(n.userData.p);n.position.z+=(anim?Math.max(0,Math.sin(t*1.5-j*.42))*(.03+e_*.12):0)+e_*.1})});
    const c=act<0?(suivi>=0?pl[suivi]:[0,0,0]):pl[act],e=act<0?7:2.6;K.target.position.set(c[0],c[1],c[2]);K.position.set(c[0]-3.4,c[1]+4.6,c[2]+5);
    const sc=K.shadow.camera;if(sc.right!==e){sc.left=-e;sc.right=e;sc.top=e;sc.bottom=-e;sc.updateProjectionMatrix()}
    R.render(S,C)}
  return{taille,pose,pointeur:(x,y)=>{px=x;py=y},rendu:R}}
