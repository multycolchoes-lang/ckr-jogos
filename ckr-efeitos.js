// Efeitos visuais e sons do CKR Cidade 3D. Carregar DEPOIS do script do jogo.
(()=>{
const T=THREE;
// ---- ruído procedural e mapas de normais ----
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
function ruido(x,y,p){const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>hash(a%p,b%p),m=(a,b,t)=>a+(b-a)*t;return m(m(h(i,j),h(i+1,j),u),m(h(i,j+1),h(i+1,j+1),u),v)}
const fbm=(u,v)=>ruido(u*8,v*8,8)*.55+ruido(u*32,v*32,32)*.3+ruido(u*64,v*64,64)*.15;
function textura(n,fn,rx,ry){const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),d=g.createImageData(n,n);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){d.data.set([...fn(x/n,y/n),255],(y*n+x)*4)}g.putImageData(d,0,0);
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);return t}
const cinza=(rx,ry)=>textura(128,(u,v)=>{const k=170+110*fbm(u,v);return[k,k,k]},rx,ry);
const normal=(rx,ry,f)=>textura(128,(u,v)=>{const e=1/128,dx=(fbm((u+e)%1,v)-fbm((u+1-e)%1,v))*f,dy=(fbm(u,(v+e)%1)-fbm(u,(v+1-e)%1))*f,l=Math.hypot(dx,dy,1);return[128-127*dx/l,128-127*dy/l,128+127/l]},rx,ry);
const phong=o=>new T.MeshPhongMaterial(o);
gr.material=phong({color:0x3d9a4a,map:cinza(160,160),normalMap:normal(160,160,3),shininess:4});
const agua=normal(2,16,2.5);water.material=phong({color:0x2a79c9,normalMap:agua,shininess:90,specular:0xffffff});
const parede=cinza(3,2),relevo=normal(3,2,2);
scene.children.forEach(o=>{const p=o.geometry&&o.geometry.parameters;if(p&&p.width===220&&p.depth===200)o.material=phong({color:o.material.color,map:parede,normalMap:relevo,shininess:6})});
// ---- ambiente estilo HDRI (reflexos nos veículos) ----
const amb=new T.Scene();amb.background=new T.Color(0x6fa8e0);
[[0xfff2d0,8,300,500,200,180],[0xffb070,2,-500,80,0,300],[0x335533,1,0,-400,0,900]].forEach(([c,i,x,y,z,s])=>{const m=new T.Mesh(new T.PlaneGeometry(s,s),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);amb.add(m)});
const pm_=new T.PMREMGenerator(renderer),env=pm_.fromScene(amb,.02,1,2000).texture;pm_.dispose();
VO.forEach(o=>o.m.traverse(m=>{if(m.isMesh)m.material=new T.MeshStandardMaterial({color:m.material.color,roughness:.3,metalness:.45,envMap:env})}));
// ---- céu com dispersão de luz ----
const ceuU={noite:{value:0},dir:{value:sun.position.clone().normalize()}};
const ceu=new T.Mesh(new T.SphereGeometry(4000,32,16),new T.ShaderMaterial({uniforms:ceuU,side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float noite;uniform vec3 dir;varying vec3 d;void main(){float h=max(d.y,0.),s=max(dot(d,dir),0.);vec3 dia=mix(vec3(.72,.86,1.),vec3(.22,.48,.9),sqrt(h))+vec3(1.,.8,.5)*(pow(s,8.)*.35+pow(s,400.));vec3 tarde=mix(vec3(.55,.25,.25),vec3(.03,.05,.16),sqrt(h));gl_FragColor=vec4(mix(dia,tarde,noite),1.);}'}));
scene.add(ceu);
// ---- oclusão de ambiente (sombras de contato) ----
const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gd=g.createRadialGradient(32,32,6,32,32,32);gd.addColorStop(0,'rgba(0,0,0,.6)');gd.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gd;g.fillRect(0,0,64,64);
const aoMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false});
function ao(w,h,x,y,z,pai){const m=new T.Mesh(new T.PlaneGeometry(w,h),aoMat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.userData.ao=1;pai.add(m);return m}
BL.forEach(b=>{if(b.t!=='p')ao(340,310,b.x+130,2.2,b.y+120,scene)});
VO.forEach(o=>ao(o.k==='car'?60:40,o.k==='car'?36:22,0,.4,0,o.m));NP.forEach(n=>ao(18,18,0,.5,0,n.m));
// ---- sombras projetadas ----
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-260,right:260,top:260,bottom:-260,near:100,far:1400});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.001;scene.add(sun.target);
const sombrear=o=>o.traverse(m=>{if(m.isMesh&&!m.userData.ao&&m!==ceu&&m!==beam){m.castShadow=m!==gr;m.receiveShadow=true}});
sombrear(scene);
const ambiente=scene.children.find(o=>o.isAmbientLight),hemi=new T.HemisphereLight(0xbfdcff,0x40603a,.3);scene.add(hemi);
// ---- postes com luz volumétrica ----
const cones=[],coneMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:'varying float h;varying vec3 n,v;void main(){h=uv.y;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;gl_Position=projectionMatrix*p;}',
  fragmentShader:'varying float h;varying vec3 n,v;void main(){float f=pow(abs(dot(normalize(n),normalize(v))),2.);gl_FragColor=vec4(1.,.82,.5,f*h*.38);}'});
function poste(x,z){cyl(1,55,0x333333,x,27,z,scene);const l=new T.Mesh(new T.SphereGeometry(3,8,6),new T.MeshBasicMaterial({color:0xfff0c0}));l.position.set(x,56,z);scene.add(l);
  const k=new T.Mesh(new T.CylinderGeometry(3,30,55,20,1,true),coneMat);k.position.set(x,28,z);k.visible=false;scene.add(k);cones.push(k)}
ROADX.forEach(x=>[180,570,950,1380].forEach(z=>poste(x+55,z)));
// ---- partículas: poeira no ar e fumaça dos veículos ----
function nuvem(n,cor,tam,op){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));const p=new T.Points(geo,new T.PointsMaterial({color:cor,size:tam,transparent:true,opacity:op,depthWrite:false}));p.frustumCulled=false;scene.add(p);return geo.attributes.position}
const po=nuvem(250,0xfff0c0,.8,.6),fu=nuvem(60,0xbbbbbb,3,.45),ouro=nuvem(80,0xffd23f,3,1),vel=[];
for(let i=0;i<250;i++)po.setXYZ(i,P.x+Math.random()*400-200,Math.random()*80,P.y+Math.random()*400-200);
for(let i=0;i<60;i++)fu.setY(i,-50);for(let i=0;i<80;i++){ouro.setY(i,-50);vel.push([0,0,0])}
// ---- sons ----
let ac,motor,vol,som=true;
function ligar(){if(ac){ac.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();motor=ac.createOscillator();motor.type='sawtooth';vol=ac.createGain();vol.gain.value=0;const f=ac.createBiquadFilter();f.frequency.value=300;motor.connect(f);f.connect(vol);vol.connect(ac.destination);motor.start()}
addEventListener('pointerdown',ligar);addEventListener('keydown',ligar);
function bip(freq,d,v,q=0){if(!ac||!som)return;const o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime+q;o.type='triangle';o.frequency.value=freq;a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a);a.connect(ac.destination);o.start(t);o.stop(t+d)}
// ---- botões ----
let noite=0;
function botao(txt,baixo,acao){const b=document.createElement('button');b.textContent=txt;b.style.cssText='position:absolute;right:10px;bottom:'+baixo+'px;width:44px;height:44px;border-radius:22px;border:0;background:#000b;font-size:20px';b.onclick=()=>acao(b);wrap.appendChild(b)}
botao('🌙',218,b=>{noite=1-noite;b.textContent=noite?'☀️':'🌙';ceuU.noite.value=noite;cones.forEach(k=>k.visible=!!noite);sun.intensity=noite?.18:.7;ambiente.intensity=noite?.3:.55;hemi.intensity=noite?.12:.3;scene.fog.color.set(noite?0x3a2240:0x8ecbff)});
botao('🔊',268,b=>{som=!som;b.textContent=som?'🔊':'🔇'});
ambiente.intensity=.55;
// ---- atualização por quadro ----
let ant=performance.now(),px=P.x,py=P.y,cash=S.cash,passo=0,idx=0,ultimoPm=null;
(function loop(agora){
  const dt=Math.min(.05,(agora-ant)/1000);ant=agora;const andou=Math.hypot(P.x-px,P.y-py);px=P.x;py=P.y;
  if(pm&&pm!==ultimoPm){ultimoPm=pm;sombrear(pm);ao(18,18,0,.5,0,pm)}
  sun.position.set(P.x+300,600,P.y+200);sun.target.position.set(P.x,0,P.y);ceu.position.copy(camera.position);
  agua.offset.y=agora/9000;
  for(let i=0;i<250;i++){let x=po.getX(i),y=po.getY(i)+dt*2,z=po.getZ(i);if(y>80||Math.abs(x-P.x)>200||Math.abs(z-P.y)>200){x=P.x+Math.random()*400-200;z=P.y+Math.random()*400-200;y=Math.random()*40}po.setXYZ(i,x,y,z)}
  if(P.veh&&P.veh!=='bike'&&andou>.3){idx=(idx+1)%60;fu.setXYZ(idx,P.x-Math.cos(P.dir)*22,4,P.y-Math.sin(P.dir)*22)}
  for(let i=0;i<60;i++){const y=fu.getY(i);if(y>-40)fu.setY(i,y>22?-50:y+dt*14)}
  if(S.cash>cash){[880,1175,1568].forEach((f,i)=>bip(f,.2,.12,i*.08));for(let i=0;i<80;i++){vel[i]=[Math.random()*60-30,30+Math.random()*50,Math.random()*60-30];ouro.setXYZ(i,P.x,15,P.y)}}
  else if(S.cash<cash)bip(300,.15,.15);cash=S.cash;
  for(let i=0;i<80;i++){if(ouro.getY(i)<0)continue;const v=vel[i];v[1]-=90*dt;ouro.setXYZ(i,ouro.getX(i)+v[0]*dt,ouro.getY(i)+v[1]*dt,ouro.getZ(i)+v[2]*dt)}
  po.needsUpdate=fu.needsUpdate=ouro.needsUpdate=true;
  if(vol){const v=andou/Math.max(dt,.001);vol.gain.value=som&&(P.veh==='car'||P.veh==='moto')?.04+Math.min(.05,v/5000):0;motor.frequency.value=(P.veh==='moto'?70:45)+v*.3;
    if(!P.veh&&andou>.2){passo+=andou;if(passo>18){passo=0;bip(90,.07,.2)}}else if(P.veh==='horse'&&andou>.3){passo+=andou;if(passo>30){passo=0;bip(140,.05,.25);bip(120,.05,.2,.09)}}}
  requestAnimationFrame(loop);
})(ant);
})();
