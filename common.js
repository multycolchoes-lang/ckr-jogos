// Configuração reaproveitada do projeto CKR Xadrez enviado.
const CKR_CONFIG = {
  supabaseUrl: "https://dmnsxzmepqdrangkzcdr.supabase.co",
  supabaseKey: "sb_publishable_r-aasUul6eBCbi_kGy70bw_lr0gF3CX"
};
const CKR = (() => {
  const client = window.supabase?.createClient(CKR_CONFIG.supabaseUrl, CKR_CONFIG.supabaseKey, {realtime:{params:{eventsPerSecond:40}}});
  let user = null, profile = null;
  const $ = s => document.querySelector(s);
  const say = (id, text, error=false) => { const el=$(id); if(el){el.textContent=text;el.style.color=error?'#ffaaa3':'#b8f5c5';} };
  async function loadProfile(u, nickInput='') {
    user=u;
    let {data,error}=await client.from('profiles').select('id,nick,elo').eq('id',u.id).maybeSingle();
    if(error) throw error;
    if(!data){
      const nick=(nickInput || u.user_metadata?.nick || u.email.split('@')[0]).trim().slice(0,16);
      const ins=await client.from('profiles').insert({id:u.id,nick}).select('id,nick,elo').single();
      if(ins.error) throw ins.error; data=ins.data;
    }
    profile=data; return data;
  }
  async function initHome(){
    if(!client){say('#authmsg','Não foi possível carregar o Supabase.',true);return;}
    const {data}=await client.auth.getSession();
    if(data.session){try{await loadProfile(data.session.user);showHomeUser()}catch(e){say('#authmsg',e.message,true)}}
    $('#register').onclick=async()=>{
      const nick=$('#nick').value.trim(),email=$('#email').value.trim(),password=$('#password').value;
      if(nick.length<2||!email||password.length<8)return say('#authmsg','Informe apelido, e-mail e senha com pelo menos 8 caracteres.',true);
      say('#authmsg','Criando conta...');
      const r=await client.auth.signUp({email,password,options:{data:{nick},emailRedirectTo:location.origin+location.pathname}});
      if(r.error)return say('#authmsg',r.error.message,true);
      if(r.data.session){try{await loadProfile(r.data.user,nick);showHomeUser()}catch(e){say('#authmsg',e.message,true)}}
      else say('#authmsg','Conta criada. Confirme o e-mail e depois entre.');
    };
    $('#login').onclick=async()=>{
      const r=await client.auth.signInWithPassword({email:$('#email').value.trim(),password:$('#password').value});
      if(r.error)return say('#authmsg',r.error.message,true);
      try{await loadProfile(r.data.user,$('#nick').value);showHomeUser()}catch(e){say('#authmsg',e.message,true)}
    };
    $('#logout').onclick=async()=>{await client.auth.signOut();location.reload()};
  }
  function showHomeUser(){
    $('#authmsg').textContent='Conectado como '+profile.nick+'. Você pode abrir qualquer jogo.';
    $('#register').hidden=true;$('#login').hidden=true;$('#logout').hidden=false;
    $('#status').textContent='● Conectado: '+profile.nick;
  }
  async function requireUser(){
    if(!client)throw new Error('Supabase não carregou. Verifique sua internet.');
    const {data}=await client.auth.getSession();
    if(!data.session)throw new Error('Entre primeiro na página inicial CKR Jogos Online.');
    await loadProfile(data.session.user);
    return {client,user,profile};
  }
  async function createRoom(gameType){
    const {data,error}=await client.from('ckr_game_rooms').insert({game_type:gameType,host_id:user.id,host_nick:profile.nick,status:'waiting',state:{}}).select().single();
    if(error)throw error;return data;
  }
  async function findRoom(gameType){
    const {data,error}=await client.from('ckr_game_rooms').select('*').eq('game_type',gameType).eq('status','waiting').is('guest_id',null).neq('host_id',user.id).order('created_at',{ascending:true}).limit(1);
    if(error)throw error;
    if(!data?.length)return null;
    const r=data[0], joined=await client.from('ckr_game_rooms').update({guest_id:user.id,guest_nick:profile.nick,status:'playing'}).eq('id',r.id).eq('status','waiting').is('guest_id',null).select().maybeSingle();
    if(joined.error)throw joined.error;return joined.data;
  }
  async function joinByCode(code,gameType){
    const {data,error}=await client.from('ckr_game_rooms').select('*').eq('id',code).eq('game_type',gameType).maybeSingle();
    if(error)throw error;if(!data)throw new Error('Sala não encontrada.');
    if(data.host_id===user.id||data.guest_id===user.id)return data;
    if(data.status!=='waiting'||data.guest_id)throw new Error('Esta sala já está ocupada.');
    const j=await client.from('ckr_game_rooms').update({guest_id:user.id,guest_nick:profile.nick,status:'playing'}).eq('id',data.id).eq('status','waiting').is('guest_id',null).select().maybeSingle();
    if(j.error)throw j.error;if(!j.data)throw new Error('Outro jogador entrou primeiro.');return j.data;
  }
  async function saveState(room,state,extra={}){
    const {error}=await client.from('ckr_game_rooms').update({state,...extra,updated_at:new Date().toISOString()}).eq('id',room.id);
    if(error)throw error;
  }
  function channel(room, onState, onMessage, onDb){
    return client.channel('ckr-'+room.id)
      .on('broadcast',{event:'state'},({payload})=>onState?.(payload))
      .on('broadcast',{event:'message'},({payload})=>onMessage?.(payload))
      .on('broadcast',{event:'input'},({payload})=>window.CKR_REMOTE_INPUT?.(payload))
      .on('postgres_changes',{event:'UPDATE',schema:'public',table:'ckr_game_rooms',filter:'id=eq.'+room.id},({new:row})=>onDb?.(row))
      .subscribe();
  }
  async function broadcast(ch,event,payload){await ch.send({type:'broadcast',event,payload});}
  function roomControls({gameType,onRoom,onStatus}){
    const msg=$('#roommsg');
    const sayRoom=t=>{if(msg)msg.textContent=t};
    $('#find').onclick=async()=>{
      try{const {client:c}=await requireUser();let r=await findRoom(gameType);
        if(!r)r=await createRoom(gameType);onRoom(r);sayRoom(r.status==='waiting'?'Sala criada. Envie o código ao amigo.':'Adversário encontrado!');
      }catch(e){sayRoom(e.message)}
    };
    $('#create').onclick=async()=>{
      try{await requireUser();const r=await createRoom(gameType);onRoom(r);sayRoom('Sala criada. Código: '+r.id)}catch(e){sayRoom(e.message)}
    };
    $('#join').onclick=async()=>{
      try{await requireUser();const r=await joinByCode($('#roomcode').value.trim(),gameType);onRoom(r);sayRoom('Você entrou na sala.')}catch(e){sayRoom(e.message)}
    };
  }
  return {client,initHome,requireUser,createRoom,findRoom,joinByCode,saveState,channel,broadcast,roomControls,get user(){return user},get profile(){return profile}};
})();