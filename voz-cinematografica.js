/* DESPUÉS DEL TIMBRE — Sala de doblaje v1
   Usa una pista interpretada/licenciada si existe. De no existir: mejor voz española
   del sistema y subtítulos, sin servicio remoto, clonación ni descarga de voces ajenas. */
(function(){
  'use strict';
  const base='locucion/';
  const tracks={
    welcome_audio:'rosa-00-bienvenida.ogg',
    'call-1':'rosa-01-primera-noche.ogg',
    'call-2':'rosa-02-lista.ogg',
    'call-3':'vidal-03-eco.mp3',
    'call-4':'brown-04-orden.mp3',
    'call-5':'nicole-05-llamada.mp3',
    'call-6':'rosa-06-verdad.mp3',
    'call-7':'darwin-07-retorno.mp3',
    'tape':'vidal-m02.mp3',
    'tape-preview':'vidal-m02-fragmento-01.mp3',
    'margin':'anais-darwin-margen.mp3'
  };
  const roles={
    rosa:{rate:.98,pitch:1.02,keywords:['natural','elvira','helena','paulina','conchita','isabel','español']},
    julian:{rate:.92,pitch:.94,keywords:['natural','pablo','jorge','raul','español']},
    vidal:{rate:.94,pitch:.9,keywords:['natural','pablo','diego','jorge']},
    brown:{rate:.88,pitch:.84,keywords:['natural','pablo','jorge','español']},
    nicole:{rate:1.01,pitch:1.03,keywords:['natural','elvira','helena','monica']},
    darwin:{rate:1,pitch:1.1,keywords:['natural','elvira','helena','español']},
    anais:{rate:1.03,pitch:1.08,keywords:['natural','elvira','helena','español']},
    neutral:{rate:.98,pitch:1,keywords:['natural','google','microsoft','español']}
  };
  let token=0,player=null,utterance=null,active=false;
  const availability=new Map();
  /* Publicar un MP3 no lo habilita automáticamente: antes se revisa el consentimiento
     del intérprete, el formato y la licencia para videojuego y publicidad. */
  const approvedRecordings=new Set(['welcome_audio','call-1','call-2','call-3','call-4','call-5','call-6','call-7','tape-preview']);
  function approveLicensedRecording(track){
    if(tracks[track])approvedRecordings.add(track);
  }
  function clean(){
    if(player){try{player.pause();player.currentTime=0;}catch{} player=null;}
    if('speechSynthesis' in window){try{speechSynthesis.cancel();}catch{}}
    utterance=null;active=false;
  }
  function stop(){token++;clean();}
  function speaking(){return active;}
  function candidate(role){
    if(!('speechSynthesis' in window))return null;
    const all=speechSynthesis.getVoices().filter(v=>v.lang&&v.lang.toLowerCase().startsWith('es'));
    if(!all.length)return null;
    const profile=roles[role]||roles.neutral;
    const points=voice=>{
      const name=(voice.name||'').toLowerCase();
      let score=voice.lang.toLowerCase().startsWith('es-es')?5:3;
      if(name.includes('natural')||name.includes('neural'))score+=15;
      if(name.includes('premium')||name.includes('enhanced'))score+=6;
      if(name.includes('google'))score+=3;
      if(profile.keywords.some(v=>name.includes(v)))score+=3;
      return score;
    };
    return all.sort((a,b)=>points(b)-points(a))[0];
  }
  function say(text,role='rosa',session=token){
    if(session!==token || !('SpeechSynthesisUtterance' in window)||!('speechSynthesis' in window))return false;
    const voice=candidate(role);
    // Sin voz española no pronunciamos mal los nombres: la transcripción queda visible.
    if(!voice)return false;
    const profile=roles[role]||roles.neutral;
    const utter=new SpeechSynthesisUtterance(text);
    utter.voice=voice;utter.lang=voice.lang;
    utter.rate=profile.rate;utter.pitch=profile.pitch;utter.volume=.83;
    utterance=utter;active=true;
    utter.onend=()=>{if(session===token){active=false;utterance=null;}};
    utter.onerror=()=>{if(session===token){active=false;utterance=null;}};
    try{speechSynthesis.speak(utter);return true;}catch{active=false;return false;}
  }
  function play(track,text,{role='rosa',legacy=null}={}){
    stop();
    const session=token;
    const file=tracks[track];
    function fallback(){
      if(session!==token)return;
      if(typeof legacy==='function'){const result=legacy();active=Boolean(result);return;}
      say(text,role,session);
    }
    if(!file || !approvedRecordings.has(track) || availability.get(file)===false){fallback();return active;}
    try{
      const audio=new Audio(base+file);
      audio.preload='auto';audio.volume=.84;
      player=audio;active=true;
      audio.addEventListener('canplay',()=>availability.set(file,true),{once:true});
      audio.addEventListener('ended',()=>{if(session===token){active=false;player=null;}},{once:true});
      audio.addEventListener('error',()=>{
        if(session!==token)return;
        availability.set(file,false);player=null;active=false;fallback();
      },{once:true});
      const p=audio.play();
      if(p?.catch)p.catch(()=>{
        if(session!==token)return;
        // Puede ser un bloqueo de reproducción automática: no fingimos que sonó.
        player=null;active=false;fallback();
      });
      return true;
    }catch{fallback();return active;}
  }
  function interfere(milliseconds=950) {
    const current=token;
    if(player) {
      const currentPlayer=player,volume=player.volume;
      currentPlayer.volume=0;
      setTimeout(()=>{
        if(token===current && player===currentPlayer)currentPlayer.volume=volume;
      },milliseconds);
    }
    if(utterance && 'speechSynthesis' in window) {
      try {
        speechSynthesis.pause();
        setTimeout(()=>{
          if(token===current && utterance) speechSynthesis.resume();
        },milliseconds);
      } catch {}
    }
  }
  // Prefiere voces naturales del dispositivo si están instaladas; nunca descarga audio sin permiso.
  if('speechSynthesis' in window)speechSynthesis.addEventListener?.('voiceschanged',()=>candidate('rosa'));
  window.DDTVoiceStudio={play,stop,interfere,isPlaying:speaking,pickVoice:candidate,
    tracks:Object.freeze({...tracks}),approveLicensedRecording,
    hasRecordedAsset:track=>approvedRecordings.has(track) && availability.get(tracks[track])!==false};
})();
