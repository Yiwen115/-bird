(() => {
'use strict';
// Bird-call API keys stay on the Cloudflare Worker. This file only manages ambient playback.
const state={recordings:[],ambient:false,timer:null,current:null};
const $=s=>document.querySelector(s);
function notice(msg){const t=$('#toast');if(t){t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2800)}}
function play(record){
 const src=record?.audioUrl||record?.file;
 if(!src)return;
 if(state.current){state.current.pause();state.current=null}
 const audio=new Audio(src);audio.volume=.48;state.current=audio;
 audio.play().catch(()=>notice('瀏覽器阻止自動播放，請使用播放按鈕'));
 audio.addEventListener('ended',()=>{if(state.current===audio)state.current=null},{once:true});
}
function toggleAmbient(){
 state.ambient=!state.ambient;
 const b=$('#soundAmbientToggle');
 if(b){b.textContent=state.ambient?'關閉鳥鳴':'開啟鳥鳴';b.setAttribute('aria-pressed',String(state.ambient))}
 clearTimeout(state.timer);
 if(state.ambient){notice(state.recordings.length?'鳥鳴互動已開啟':'先搜尋並載入鳥鳴，才會開始播放');if(state.recordings.length)scheduleAmbient()}
 else if(state.current){state.current.pause();state.current=null}
}
function scheduleAmbient(){
 if(!state.ambient||!state.recordings.length)return;
 state.timer=setTimeout(()=>{
  if(state.ambient&&state.recordings.length)play(state.recordings[Math.floor(Math.random()*state.recordings.length)]);
  scheduleAmbient();
 },90000+Math.random()*90000);
}
$('#soundAmbientToggle')?.addEventListener('click',toggleAmbient);
window.BirdScopeSounds={
 setRecordings(items){state.recordings=Array.isArray(items)?items:[];if(state.ambient&&state.recordings.length)scheduleAmbient()},
 play
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state.current){state.current.pause();state.current=null}});
})();