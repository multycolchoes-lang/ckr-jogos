// Usa o Supabase e o login definidos no common.js (carregar antes deste arquivo)
const $=id=>document.getElementById(id);
let nick=(()=>{let n;try{n=localStorage.ckrNick}catch(e){}if(!n){n='Jogador'+Math.floor(Math.random()*900+100);try{localStorage.ckrNick=n}catch(e){}}return n})();
let ac;addEventListener('pointerdown',()=>{ac=ac||new AudioContext();ac.resume()});
function bip(f,d=.08,q=0,v=.15){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+q;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d)}
const fanfarra=()=>[523,659,784,1047].forEach((f,i)=>bip(f,.25,i*.12));
// sala online: msg(dados) recebe; gente(lista) ordenada por chegada
function entrar(nome,msg,gente){
 if(!CKR.client)return null;
 const eu=Math.random().toString(36).slice(2),t=Date.now();
 const ch=CKR.client.channel(nome,{config:{presence:{key:eu}}});
 ch.on('presence',{event:'sync'},()=>gente(Object.entries(ch.presenceState()).map(([id,v])=>({id,...v[0]})).sort((a,b)=>a.t-b.t)))
  .on('broadcast',{event:'m'},p=>msg(p.payload))
  .subscribe(async s=>{if(s!=='SUBSCRIBED')return;try{nick=(await CKR.requireUser()).profile.nick}catch(e){}ch.track({t,nick})});
 return{eu,enviar:d=>ch.send({type:'broadcast',event:'m',payload:d})};
}
