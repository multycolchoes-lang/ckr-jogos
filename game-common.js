function setupRoomUI(gameType, options){
  options=options||{};
  const info=document.querySelector('#roommsg');
  const sayRoom=t=>{if(info)info.textContent=t};
  CKR.roomControls({gameType,onRoom:async room=>{
    try{
      const {client,user,profile}=await CKR.requireUser();
      window.CKR_ROOM=room;window.CKR_ME=user;window.CKR_PROFILE=profile;
      window.CKR_CHANNEL=CKR.channel(room,
        p=>{if(p.sender!==user.id)window.CKR_REMOTE_STATE?.(p.state,p)},
        p=>{const log=document.querySelector('#chatlog');if(log){const d=document.createElement('div');d.textContent=p.nick+': '+p.text;log.append(d)}},
        row=>{window.CKR_ROOM=row;window.CKR_ROOM_UPDATED?.(row)}
      );
      if(!room.state?.started && room.host_id===user.id && options.initialState){
        room.state=options.initialState(room);
        await CKR.saveState(room,room.state);
      }
      options.onReady?.(room,user.id===room.host_id);
      if (room.status === 'waiting') {
  sayRoom('Sala criada! Código: ' + room.id + ' — Compartilhe com seu adversário.');
} else {
  sayRoom('Sala conectada. Boa partida!');
}
    }catch(e){sayRoom(e.message)}
  }});
}
function gameSendState(state,extra={}){
  const room=window.CKR_ROOM,ch=window.CKR_CHANNEL,me=window.CKR_ME;
  if(!room||!ch)return;
  room.state=state;
  CKR.saveState(room,state,extra).catch(e=>console.error(e));
  CKR.broadcast(ch,'state',{sender:me.id,state}).catch(e=>console.error(e));
}
function gameChat(){
  const send=async()=>{const input=document.querySelector('#chatinput');const t=input.value.trim();if(!t)return;input.value='';await CKR.broadcast(window.CKR_CHANNEL,'message',{nick:CKR_PROFILE.nick,text:t});const log=document.querySelector('#chatlog');const d=document.createElement('div');d.textContent='Você: '+t;log.append(d)};
  document.querySelector('#chatsend').onclick=send;
  document.querySelector('#chatinput').onkeydown=e=>{if(e.key==='Enter')send()};
}
// Canal adicional para comandos rápidos de controle (ex.: direção no CKR TRON).
function gameSendInput(payload){const ch=window.CKR_CHANNEL;if(ch)CKR.broadcast(ch,'input',payload).catch(e=>console.error(e));}
