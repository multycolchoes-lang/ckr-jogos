/* CKR Jogos — registra o app instalável e mostra o botão "Instalar" */
(()=>{
  if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
  const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  if(standalone)return; // já está instalado
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  let prompt=null;
  const b=document.createElement('button');
  b.type='button';b.textContent='📲 Instalar app';b.hidden=true;
  Object.assign(b.style,{position:'fixed',left:'12px',bottom:'12px',zIndex:9999,padding:'9px 13px',borderRadius:'22px',border:'1px solid #55709a',background:'#1d6b3f',color:'#fff',font:'600 13px Arial',cursor:'pointer',boxShadow:'0 3px 12px #0006'});
  const add=()=>document.body.appendChild(b);
  document.body?add():document.addEventListener('DOMContentLoaded',add);
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;b.hidden=false});
  addEventListener('appinstalled',()=>{b.hidden=true;prompt=null});
  if(ios)b.hidden=false; // iPhone/iPad não têm o prompt automático
  b.onclick=async()=>{
    if(prompt){prompt.prompt();await prompt.userChoice.catch(()=>{});prompt=null;b.hidden=true;return}
    if(ios)alert('Para instalar no iPhone/iPad:\n1) Toque no botão Compartilhar (quadrado com seta)\n2) Escolha "Adicionar à Tela de Início"');
    else alert('Use o menu do navegador (⋮) e escolha "Instalar app" ou "Adicionar à tela inicial".');
  };
})();
