/* CKR Cidade 3D — extras: sons, mapa estilo Google Maps e carros esportivos.
   Carregue DEPOIS do script principal:  <script src="ckr-extras.js"></script> */
(()=>{
// ================= ÁUDIO (tudo sintetizado, sem arquivos) =================
const AC=window.AudioContext||window.webkitAudioContext;let A=null,mute=false;
function initA(){if(A||!AC)return;try{const c=new AC();A={c};A.m=c.createGain();A.m.gain.value=.8;A.m.connect(c.destination);
  const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;A.nb=nb;
  const ns=()=>{const s=c.createBufferSource();s.buffer=nb;s.loop=true;s.start();return s};
  A.o1=c.createOscillator();A.o2=c.createOscillator();A.o1.type='sawtooth';A.o2.type='square';
  A.f=c.createBiquadFilter();A.f.type='lowpass';A.eg=c.createGain();A.eg.gain.value=0;A.g2=c.createGain();A.g2.gain.value=.4;
  A.o1.connect(A.f);A.o2.connect(A.g2);A.g2.connect(A.f);A.f.connect(A.eg);A.eg.connect(A.m);A.o1.start();A.o2.start();
  const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1700;bp.Q.value=3;A.sg=c.createGain();A.sg.gain.value=0;ns().connect(bp);bp.connect(A.sg);A.sg.connect(A.m);
  const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=500;A.wg=c.createGain();A.wg.gain.value=0;ns().connect(lp);lp.connect(A.wg);A.wg.connect(A.m);
 }catch(e){A=null}}
['pointerdown','keydown','touchstart'].forEach(ev=>addEventListener(ev,()=>{initA();if(A&&A.c.state!=='running')A.c.resume()},true));
function noise(f,q,dur,vol,type){if(!A)return;const c=A.c,t=c.currentTime,s=c.createBufferSource();s.buffer=A.nb;const b=c.createBiquadFilter();b.type=type||'bandpass';b.frequency.value=f;b.Q.value=q;
  const g=c.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(b);b.connect(g);g.connect(A.m);s.start(t,Math.random(),dur+.05)}
function tone(type,f,f2,dur,vol,fl){if(!A)return;const c=A.c,t=c.currentTime,o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+dur);
  const g=c.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);let n=o;
  if(fl){const b=c.createBiquadFilter();b.type='bandpass';b.frequency.value=fl;b.Q.value=2;o.connect(b);n=b}n.connect(g);g.connect(A.m);o.start(t);o.stop(t+dur+.05)}
const clop=()=>{noise(900,3,.07,.55);tone('sine',140,70,.09,.5)},step=()=>noise(350,1,.05,.18,'lowpass'),tick=()=>noise(4200,6,.02,.08);
const neigh=()=>{tone('sawtooth',500,1000,.25,.35,1100);setTimeout(()=>tone('sawtooth',1000,450,.55,.35,1100),240)};
const hitSound=()=>{tone('sine',120,35,.35,1);noise(300,1,.25,.8,'lowpass');tone('sawtooth',650,420,.45,.22,1400)};
const grunt=p=>tone('sawtooth',200*p,140*p,.25,.5,800);
// ================= FALAS DOS PEDESTRES =================
const MILD=['Ei, olha por onde anda!','Opa! Cuidado aí!','Poxa, esbarrou em mim!','Tá com pressa, é?','Ei! Presta atenção!'];
const STRONG=['Ai! Tá maluco?!','Sai daqui, motorista barbeiro!','Quer me matar?!','Aprende a dirigir!','Ai, minha perna!','Socorro! Ele me atropelou!','Eita! Louco!'];
function say(n,t){toast(n.name+': '+t);if(mute)return;const ss=window.speechSynthesis;
  if(ss&&!ss.speaking){try{const u=new SpeechSynthesisUtterance(t);u.lang='pt-BR';u.pitch=n.pit;u.rate=1.15;ss.speak(u);return}catch(e){}}grunt(n.pit)}
// ================= BOTÕES: som e buzina =================
document.querySelector('.hud').insertAdjacentHTML('beforeend','<span class="pill" id="snd">🔊</span>');
wrap.insertAdjacentHTML('beforeend','<button id="horn" style="position:absolute;left:10px;bottom:20px;width:56px;height:56px;border-radius:28px;border:0;background:#fff;font-size:24px;display:none">📣</button>');
$('#snd').onclick=()=>{mute=!mute;$('#snd').textContent=mute?'🔇':'🔊';if(A)A.m.gain.value=mute?0:.8;if(mute&&window.speechSynthesis)speechSynthesis.cancel()};
function horn(){if(!A||!P.veh)return;const v=P.veh,s=v==='car'?(P.vo.style||'car'):v;
  if(v==='horse')return neigh();
  if(v==='bike'){tone('sine',2400,2300,.45,.3);setTimeout(()=>tone('sine',2400,2300,.45,.3),140);return}
  if(v==='moto')return tone('square',690,680,.3,.14);
  const f=s==='car'?[410,510]:s==='ferrari'?[470,590]:[350,440];tone('square',f[0],f[0]-5,.4,.12);tone('square',f[1],f[1]-5,.4,.12)}
$('#horn').onclick=horn;addEventListener('keydown',e=>{if(e.key.toLowerCase()==='h')horn()});
// ================= CARROS ESPORTIVOS =================
function wheels(g,x,z,r,w){for(const sx of[-x,x])for(const sz of[-z,z]){cyl(r,w,0x111111,sx,r,sz,g,1);cyl(r*.5,w+.4,0xbbbbbb,sx,r,sz,g,1)}}
function ferrari(col){const g=new THREE.Group();g.k='car';
  box(48,5,21,col,0,6,0,g);box(20,3,19,col,13,9,0,g);box(15,6,16,0x1c2733,-5,12.5,0,g);box(10,1.2,14,col,-6,15.6,0,g);box(12,4,20,col,-17,9.5,0,g);
  box(5,1.2,22,0x111111,-24,14,0,g);for(const z of[-6,6])box(1,4,1.5,0x111111,-23,11.5,z,g);
  for(const z of[-10.6,10.6])box(8,2.5,.5,0x111111,-4,7,z,g);box(4,1,21,0x111111,24.5,3.6,0,g);
  for(const z of[-6.5,6.5]){box(1,1.6,5,0xffffe0,24.2,8.5,z,g);box(1,1.4,5,0xff2222,-24.4,9,z,g)}wheels(g,15,10.5,4.8,3);return g}
function lambo(col){const g=new THREE.Group();g.k='car';
  box(48,4.5,22,col,0,5.5,0,g);const w=box(24,2.5,20,col,13,8.5,0,g);w.rotation.z=-.1;box(16,5,16,0x1c2733,-3,12,0,g);box(11,1,13,0x111111,-4,14.8,0,g);box(14,5,22,col,-17,9,0,g);
  for(const z of[-11.1,11.1]){box(6,3,.6,0x111111,-12,10.5,z,g);box(30,1.5,.6,0x111111,0,4.5,z,g)}
  box(4,1,24,0x111111,-24,14.5,0,g);for(const z of[-7,7])box(1,4,1.5,0x111111,-23,12,z,g);box(4,1,22,0x111111,24.5,3.4,0,g);
  for(const z of[-6,6])box(.8,1,8,0xffffff,24.3,8.7,z,g);box(.8,1.3,16,0xff2020,-24.4,10.5,0,g);wheels(g,15,11,4.9,3.4);return g}
const FC=['#d40000','#e63946','#ffd23f'],LC=['#ffd23f','#7ed321','#ff7a1a','#f2f2f2','#7b2fd0'];
for(const o of VO){if(o.k!=='car')continue;if(o===VO[0]||Math.random()<.55){const f=o===VO[0]||Math.random()<.5;o.style=f?'ferrari':'lambo';scene.remove(o.m);o.m=(f?ferrari:lambo)(pick(f?FC:LC));scene.add(o.m)}}
Object.defineProperty(VS,'car',{configurable:true,get(){const s=P.vo&&P.vo.style;return s==='ferrari'?430:s==='lambo'?450:340}});
const _al=actLabel;actLabel=function(a){const s=_al(a);return s&&a&&a.k==='v'&&a.o.style?s.replace('Carro',a.o.style==='ferrari'?'Ferrari':'Lamborghini'):s};
let rev=0;const _e=enterV;enterV=function(o){_e(o);rev=1;if(A&&o.k==='horse')neigh();if(o.style)toast('🏎️ '+(o.style==='ferrari'?'Ferrari':'Lamborghini')+' — pé na tábua!')};
// ================= MAPA ESTILO GOOGLE MAPS =================
const mm=$('#mm');mm.width=mm.height=150;mm.style.cssText+=';width:150px;height:150px;border:3px solid #fff;border-radius:18px;background:#e8eaed;box-shadow:0 2px 8px #0008';
const bc=$('#bc');bc.width=1020;bc.height=480;
const STX=['Av. Central','Rua das Flores','Rua do Sol'],STY=['Rua A','Av. Beira-Rio','Rua B'];
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function halo(c,t,x,y,z,sz,col){c.font='bold '+sz/z+'px Arial';c.textAlign='center';c.lineWidth=4/z;c.strokeStyle='#fff';c.strokeText(t,x,y);c.fillStyle=col||'#5f6368';c.fillText(t,x,y)}
function world(c,z,big){
  c.fillStyle='#e8eaed';c.fillRect(-300,-300,4000,2200);
  for(const ox of[0,1800]){c.fillStyle='#f1f3f4';c.fillRect(ox,0,1600,1600)}
  for(const[w,col]of[[112,'#dadce0'],[100,'#ffffff']]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();
    for(const ox of[0,1800]){for(const rx of[380,760,1140]){c.moveTo(ox+rx,0);c.lineTo(ox+rx,1600)}for(const ry of ROADY){c.moveTo(ox,ry);c.lineTo(ox+1600,ry)}}c.stroke()}
  c.fillStyle='#aadaff';c.fillRect(1600,0,200,1600);c.fillStyle='#dadce0';c.fillRect(1600,694,200,132);c.fillStyle='#fff';c.fillRect(1600,700,200,120);
  for(const b of BL){const own=S.houses[b.id]!==undefined;c.fillStyle=b.t==='p'?'#c8e6c9':b.t==='s'?'#fde7a9':b.t==='k'?'#f9cfcb':own?'#b7e1c1':'#e3e5e8';rr(c,b.x,b.y,260,260,22);c.fill();
    if(b.t==='p'){c.fillStyle='#81c784';for(let i=0;i<7;i++){c.beginPath();c.arc(b.x+40+(i%4)*60,b.y+60+(i>3?100:0)+(i%2)*25,14,0,7);c.fill()}}
    const ico=b.t==='s'?'🛍️':b.t==='k'?'🏥':own?'🏠':b.t==='p'?'🌳':'';if(ico){const fs=Math.max(40,14/z);c.font=fs+'px Arial';c.textAlign='center';c.fillText(ico,b.x+130,b.y+130+fs*.35)}}
  if(big){halo(c,'Riverside',800,36,z,15);halo(c,'Hillside',2600,36,z,15);
    c.save();c.translate(1700,360);c.rotate(-Math.PI/2);halo(c,'Rio',0,0,z,13,'#3b7fc4');c.restore();halo(c,'Ponte',1700,690,z,11,'#3b7fc4');
    for(let ci=0;ci<2;ci++){const ox=ci*1800;
      STX.forEach((n,i)=>{c.save();c.translate(ox+[380,760,1140][i]+5,1520);c.rotate(-Math.PI/2);halo(c,n,0,0,z,10);c.restore()});
      STY.forEach((n,i)=>halo(c,n,ox+200,ROADY[i]+4,z,10))}}
  c.fillStyle='#fbbc04';c.strokeStyle='#fff';c.lineWidth=1.5/z;for(const o of VO){c.beginPath();c.arc(o.x,o.y,(big?3.5:3)/z,0,7);c.fill();c.stroke()}
  const tg=M?(M.stage?M.to:M.from):null;
  if(tg){const tx=tg.door[0],ty=tg.door[1];c.lineCap='round';c.lineJoin='round';c.setLineDash([]);
    for(const[w,col]of[[9,'#fff'],[5,'#4285f4']]){c.strokeStyle=col;c.lineWidth=w/z;c.beginPath();c.moveTo(P.x,P.y);c.lineTo(tx,ty);c.stroke()}
    c.fillStyle=M.stage?'#34a853':'#ea4335';c.strokeStyle='#fff';c.lineWidth=3/z;c.beginPath();c.arc(tx,ty,10/z,0,7);c.fill();c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(tx,ty,3.5/z,0,7);c.fill()}
  if(big){c.fillStyle='#4285f455';c.beginPath();c.arc(P.x,P.y,20/z,0,7);c.fill();c.fillStyle='#4285f4';c.strokeStyle='#fff';c.lineWidth=3/z;c.beginPath();c.arc(P.x,P.y,8/z,0,7);c.fill();c.stroke()}}
drawMap=function(c){const cv=c.canvas,W=cv.width,H=cv.height;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);
  if(cv.id==='mm'){const z=.2,th=-Math.PI/2-yaw,cx=W/2,cy=H*.62;c.save();rr(c,0,0,W,H,16);c.clip();c.translate(cx,cy);c.rotate(th);c.scale(z,z);c.translate(-P.x,-P.y);world(c,z,false);c.restore();
    c.save();c.translate(cx,cy);c.rotate(P.dir+th+Math.PI/2);c.fillStyle='#4285f433';c.beginPath();c.moveTo(0,0);c.lineTo(-22,-44);c.lineTo(22,-44);c.closePath();c.fill();
    c.fillStyle='#4285f4';c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();c.moveTo(0,-11);c.lineTo(8,8);c.lineTo(0,4);c.lineTo(-8,8);c.closePath();c.fill();c.stroke();c.restore()}
  else{const z=Math.min(W/3400,H/1600);c.save();c.scale(z,z);world(c,z,true);c.restore()}};
// ================= LAÇO DE SOM + COLISÃO COM PEDESTRES =================
let lx=P.x,ly=P.y,ld=P.dir,sm=0,lsm=0,dr=0,ph=0,lastV=null,lt=performance.now();
const E={car:[46,1.5,550,.10,5,340],ferrari:[78,2,2200,.13,6,430],lambo:[58,1.5,1400,.14,6,450],moto:[80,2.01,2400,.10,5,270]};
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.1,(now-lt)/1000)||.016;lt=now;if(!ready)return;
  let v=dist(P.x-lx,P.y-ly)/dt;if(v>700)v=sm;lsm=sm;sm+=(v-sm)*Math.min(1,dt*8);
  const dd=((P.dir-ld+9.4248)%6.2832)-3.1416;dr+=(Math.abs(dd)/dt-dr)*Math.min(1,dt*6);lx=P.x;ly=P.y;ld=P.dir;rev=Math.max(0,rev-dt*1.5);
  if(P.vo!==lastV){lastV=P.vo;if(P.vo)rev=1}
  const veh=P.veh;$('#horn').style.display=veh?'block':'none';
  // pedestres reclamam
  for(const n of NP){n.cd=(n.cd||0)-dt;if(!n.pit)n.pit=.8+Math.random()*.9;const d=dist(P.x-n.x,P.y-n.y),R=veh?(veh==='car'?24:15):11;
    if(d<R){const a=Math.atan2(n.y-P.y,n.x-P.x);mv(n,Math.cos(a)*(R-d+2),Math.sin(a)*(R-d+2),8);n.a=a;n.t=1.5;
      if(n.cd<=0&&(sm>20||d<8)){n.cd=veh?3:6;if(veh&&sm>60){hitSound();say(n,pick(STRONG))}else{step();say(n,pick(MILD))}}}}
  if(!A)return;const c=A.c,t=c.currentTime,k=veh==='car'?(P.vo.style||'car'):veh,e=k&&E[k];
  if(e){const[b,r2,lp,vol,gs,mx]=e,span=mx/gs,g=Math.min(gs-1,Math.floor(sm/span)),r=Math.min(1,Math.max(0,(sm-g*span)/span));
    const thr=Math.min(1,dist(J.dx+(keys.d?1:0)-(keys.a?1:0),J.dy+(keys.s?1:0)-(keys.w?1:0)));
    const f=b*(.9+(sm<6?0:r*1.5+g*.06))*(1+rev*.9);
    A.o1.frequency.setTargetAtTime(f,t,.04);A.o2.frequency.setTargetAtTime(f*r2,t,.04);A.f.frequency.setTargetAtTime(lp*(.6+.6*thr),t,.1);A.eg.gain.setTargetAtTime(vol*(.45+.55*thr),t,.08)}
  else A.eg.gain.setTargetAtTime(0,t,.1);
  A.wg.gain.setTargetAtTime(veh?Math.min(.18,sm/2400):0,t,.1);
  const mx=e?e[5]:0,brk=(lsm-sm)/dt>260&&lsm>140,sk=e&&k!=='horse'&&((sm>mx*.5&&dr>2.4)||brk)?1:0;
  A.sg.gain.setTargetAtTime(sk*.22,t,sk?.03:.12);
  const stride=veh==='horse'?30:veh==='bike'?36:veh?0:24;
  if(stride&&sm>12){const np=ph+sm*dt/stride;if(Math.floor(np)!==Math.floor(ph)){if(veh==='horse'){clop();if(sm>120)setTimeout(clop,70)}else if(veh==='bike')tick();else step()}ph=np}}
requestAnimationFrame(loop);
})();
