// Efeitos da Cidade Aberta 3D. Carregar logo DEPOIS do three.min.js e ANTES do código do jogo.
(()=>{
const T=THREE,Original=T.WebGLRenderer;
T.WebGLRenderer=function(op){
  const ren=new Original(op),desenhar=ren.render.bind(ren);let fx=null;
  ren.render=(cena,cam)=>{if(cena.isScene&&cena.fog){fx=fx||montar(ren,cena);fx(cam)}desenhar(cena,cam)};
  return ren;
};
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
function ruido(x,y,p){const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>hash(a%p,b%p),m=(a,b,t)=>a+(b-a)*t;return m(m(h(i,j),h(i+1,j),u),m(h(i,j+1),h(i+1,j+1),u),v)}
const fbm=(u,v)=>ruido(u*8,v*8,8)*.55+ruido(u*32,v*32,32)*.3+ruido(u*64,v*64,64)*.15;
function textura(w,fn,r=1){const c=document.createElement('canvas');c.width=c.height=w;const g=c.getContext('2d'),d=g.createImageData(w,w);
  for(let y=0;y<w;y++)for(let x=0;x<w;x++)d.data.set(fn(x/w,y/w),(y*w+x)*4);g.putImageData(d,0,0);
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(r,r);return t}
const normal=(f,r)=>textura(128,(u,v)=>{const e=1/128,dx=(fbm((u+e)%1,v)-fbm((u+1-e)%1,v))*f,dy=(fbm(u,(v+1-e)%1)-fbm(u,(v+e)%1))*f,l=Math.hypot(dx,dy,1);return[128-127*dx/l,128-127*dy/l,128+127/l,255]},r);

function montar(ren,cena){
  const sol=cena.children.find(o=>o.isDirectionalLight);
  // ambiente estilo HDRI para os reflexos
  const amb=new T.Scene();amb.background=new T.Color(0x78aee0);
  const astro=new T.Mesh(new T.SphereGeometry(8,16,8),new T.MeshBasicMaterial({color:new T.Color(0xfff0d0).multiplyScalar(8)}));astro.position.set(30,50,15);amb.add(astro);
  const ger=new T.PMREMGenerator(ren),env=ger.fromScene(amb,.02).texture;ger.dispose();
  // ruído procedural, mapas de normais e pintura reflexiva nos carros
  const cache=new Map(),pinturas=[],carros=[],predios=[],bulbos=[];
  const troca=(m,fazer)=>{if(!cache.has(m))cache.set(m,fazer());return cache.get(m)};
  const relevo=(m,extra)=>troca(m,()=>new T.MeshPhongMaterial(Object.assign({color:m.color,map:m.map,shininess:6,polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,polygonOffsetUnits:m.polygonOffsetUnits},extra)));
  cena.traverse(o=>{
    if(!o.isMesh)return;const p=o.geometry.parameters||{},m=o.material;
    if(p.width===3200)o.material=relevo(m,{map:textura(128,(u,v)=>{const k=165+120*fbm(u,v);return[k,k,k,255]},260),normalMap:normal(3,260)});
    else if(!Array.isArray(m)&&m.isMeshLambertMaterial&&(m.color.getHex()===0x3a3d42||(m.map&&m.polygonOffset)))o.material=relevo(m,{normalMap:normal(2,4)});
    else if(m.isMeshPhongMaterial&&m.map&&m.transparent){m.normalMap=normal(2.5,30);m.shininess=110;m.needsUpdate=true}
    if(p.width===1.9&&p.height===.62){
      const novo=troca(m,()=>{const s=new T.MeshStandardMaterial({color:m.color,roughness:.28,metalness:.5,envMap:env});pinturas.push(s);return s});
      o.parent.children.forEach(c=>{if(Array.isArray(c.material))c.material=c.material.map(x=>x===m?novo:x)});o.material=novo;carros.push(o.parent);
    }
    if(Array.isArray(m)&&p.height>=12)predios.push(o);
    if(o.isInstancedMesh&&p.radius===.38)bulbos.push(o);
  });
  // oclusão de ambiente junto aos prédios
  const aoTex=textura(64,(u,v)=>{const d=Math.max(Math.abs(u-.5),Math.abs(v-.5))*2;return[0,0,0,Math.max(0,Math.min(1,(1-d)/.35))*140]});
  const aoMat=new T.MeshBasicMaterial({map:aoTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
  predios.forEach(o=>{const p=o.geometry.parameters,a=new T.Mesh(new T.PlaneGeometry(p.width*1.4,p.depth*1.4),aoMat);a.rotation.x=-Math.PI/2;a.position.set(o.position.x,.31,o.position.z);cena.add(a)});
  // sombras do sol
  ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;sol.shadow.mapSize.set(1024,1024);sol.shadow.bias=-.0008;
  Object.assign(sol.shadow.camera,{left:-70,right:70,top:70,bottom:-70,near:50,far:700});sol.shadow.camera.updateProjectionMatrix();sol.castShadow=true;
  cena.traverse(o=>{if(o.isMesh&&!o.material.transparent&&!(o.material.isMeshBasicMaterial)){const g=o.geometry.type;o.receiveShadow=true;o.castShadow=g!=='PlaneGeometry'&&g!=='ConeGeometry'}});
  // céu com dispersão de luz
  const u={dir:{value:new T.Vector3(0,1,0)},hor:{value:new T.Color()},dia:{value:1}};
  const ceu=new T.Mesh(new T.SphereGeometry(100,32,16),new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthWrite:false,depthTest:false,
    vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 dir,hor;uniform float dia;varying vec3 d;void main(){float h=sqrt(max(d.y,0.)),s=max(dot(d,dir),0.);vec3 topo=hor*vec3(.35,.55,.85);vec3 c=mix(hor,topo,h)+vec3(1.,.65,.35)*(pow(s,6.)*.3+pow(s,300.)*.6)*dia;gl_FragColor=vec4(c,1.);}'}));
  ceu.renderOrder=-10;ceu.frustumCulled=false;cena.add(ceu);
  // luz volumétrica nos postes
  const feixeTex=textura(64,(x,y)=>[255,205,130,Math.pow(1-y,2)*255]);
  const feixeMat=new T.MeshBasicMaterial({map:feixeTex,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});
  const feixes=bulbos.map(b=>{const f=new T.InstancedMesh(new T.CylinderGeometry(.35,3.2,6.4,16,1,true).translate(0,-3.2,0),feixeMat,b.count);f.instanceMatrix=b.instanceMatrix;f.frustumCulled=false;cena.add(f);return f});
  // partículas: poeira no ar e fumaça dos carros
  function nuvem(n,cor,tam,op){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3).fill(-50),3));const p=new T.Points(geo,new T.PointsMaterial({color:cor,size:tam,transparent:true,opacity:op,depthWrite:false}));p.frustumCulled=false;cena.add(p);return geo.attributes.position}
  const ar=nuvem(250,0xfff0c0,.08,.6),fum=nuvem(150,0xaaaaaa,.55,.35),ultimo=new Map();
  let ant=performance.now(),idx=0,tempo=0,ligado=true;
  const b=document.createElement('button');b.textContent='✨';b.style.cssText='position:fixed;right:14px;top:62px;margin:0;padding:6px 12px;z-index:40';
  b.onclick=()=>{ligado=!ligado;b.style.opacity=ligado?1:.45;sol.castShadow=ligado;b.blur()};document.body.appendChild(b);
  return cam=>{
    const agora=performance.now(),dt=Math.min(.05,(agora-ant)/1000);ant=agora;tempo+=dt;
    const dia=Math.min(1,sol.intensity/.85),noite=1-dia,c=cam.position;
    ceu.position.copy(c);u.dia.value=dia;u.hor.value.copy(cena.fog.color);u.dir.value.copy(sol.position).sub(sol.target.position).normalize();
    pinturas.forEach(m=>m.envMapIntensity=.15+dia*.85);
    feixeMat.opacity=noite*.22;feixes.forEach(f=>f.visible=ligado&&noite>.05);
    for(let i=0;i<250;i++){let x=ar.getX(i),y=ar.getY(i)+dt*.12,z=ar.getZ(i);if(y<0||y>12||Math.abs(x-c.x)>30||Math.abs(z-c.z)>30){x=c.x+Math.random()*60-30;z=c.z+Math.random()*60-30;y=Math.random()*8}ar.setXYZ(i,x,y,z)}
    for(let i=0;i<150;i++){const y=fum.getY(i);if(y>0)fum.setY(i,y>2?-50:y+dt*1.2)}
    if(tempo>.07){tempo=0;carros.forEach(g=>{const p=g.position,v=ultimo.get(g);ultimo.set(g,[p.x,p.z]);
      if(v&&Math.hypot(p.x-v[0],p.z-v[1])>.25&&Math.hypot(p.x-c.x,p.z-c.z)<60){idx=(idx+1)%150;fum.setXYZ(idx,p.x-Math.sin(g.rotation.y)*2.5,.45,p.z-Math.cos(g.rotation.y)*2.5)}})}
    ar.needsUpdate=fum.needsUpdate=true;
  };
}
})();
