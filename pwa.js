/* CKR Jogos — registra o service worker. A instalação é feita pelo menu (⋮) do Chrome. */
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
