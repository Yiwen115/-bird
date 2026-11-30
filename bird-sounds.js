(() => {
'use strict';
const $=s=>document.querySelector(s);
const KEY='birdscope_xenocanto_key_v1';
const state={recordings:[],ambient:false,timer:null,current:null};
const keyInput=$('#xenoApiKey'),queryInput=$('#birdCallQuery'),results=$('#birdCallResults');
const safe=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const storedKey=localStorage.getItem(KEY)||'';
if(keyInput)keyInput.value=storedKey;
function notice(msg){const t=$('#toast');if(t){t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2800)}}
function getKey(){return (keyInput?.value||localStorage.getItem(KEY)||'').trim()}
function play(record){
 if(!record?.file)return;
 const audio=new Audio(record.file);audio.volume=.48;state.current=audio;
 audio.play().catch(()=>notice('瀏覽器阻止播放，請先點擊播放按鈕'));
 audio.addEventListener('ended',()=>{if(state.current===audio)state.current=null},{once:true});
}
function render(items){
 state.recordings=items||[];
 if(!results)return;
 if(!state.recordings.length){results.innerHTML='<div class="empty-state">沒有找到錄音，試試學名或較短的鳥名。</div>';return}
 results.innerHTML=state.recordings.map((r,i)=>{
  const media=String(r.file||'');
  let valid=false;try{const u=new URL(media);valid=u.protocol==='https:'&&(u.hostname==='xeno-canto.org'||u.hostname.endsWith('.xeno-canto.org'))}catch(_){}
  const license=String(r.lic||'授權資訊未提供');
  const url='https://xeno-canto.org/'+encodeURIComponent(r.id);
  return '<article class="bird-call-card"><div><b>'+safe(r.en||r.gen||'鳥鳴錄音')+' '+(r.sp?' · '+safe(r.sp):'')+'</b><small>'+safe(r.loc||'地點未提供')+' · '+safe(r.date||'日期未提供')+' · '+safe(r.length||'')+'</small><div class="bird-call-meta">錄音者：'+safe(r.rec||'未提供')+' · 授權：'+safe(license)+' · 品質：'+safe(r.q||'未標示')+'</div><a href="'+url+'" target="_blank" rel="noopener">查看原始錄音與授權 ↗</a></div>'+(valid?'<audio controls preload="none" src="'+safe(media)+'"></audio>':'<span>音檔連結不可用</span>')+'</article>';
 }).join('');
}
async function search(){
 const key=getKey(),q=(queryInput?.value||'').trim();
 if(!key){notice('請先填入免費 Xeno-canto API Key');keyInput?.focus();return}
 if(!q){notice('先輸入鳥名或學名');queryInput?.focus();return}
 results.innerHTML='<div class="empty-state">正在搜尋鳥鳴錄音……</div>';
 try{
  const clean=q.replace(/["\\\\]/g,'');
  const query=/^[A-Z][a-z-]+\\s+[a-z][a-z-]+$/.test(clean)?'sp:"'+clean+'" q:A':'q:"'+clean+'" q:A';
  const url='https://xeno-canto.org/api/3/recordings?query='+encodeURIComponent(query)+'&key='+encodeURIComponent(key);
  const response=await fetch(url);
  if(!response.ok)throw new Error('API 回應 '+response.status);
  const data=await response.json();
  if(data.error)throw new Error(data.error);
  const items=(data.recordings||[]).filter(x=>x.file).slice(0,8);
  render(items);
  if(state.ambient&&items.length)scheduleAmbient();
  if(!items.length)notice('目前沒有找到符合條件的高品質錄音');
 }catch(e){results.innerHTML='<div class="empty-state">搜尋失敗：'+safe(e.message)+'。請確認 API Key，或稍後再試。</div>'}
}
$('#saveXenoKey')?.addEventListener('click',()=>{
 const value=getKey();
 if(!value){localStorage.removeItem(KEY);notice('已清除 API Key');return}
 localStorage.setItem(KEY,value);notice('API Key 已保存在這台裝置');
});
$('#birdCallSearch')?.addEventListener('click',search);
queryInput?.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();search()}});
$('#openBirdnetDemo')?.addEventListener('click',()=>{
 const file=$('#birdnetAudioFile')?.files?.[0];
 if(!file){notice('請先選擇一段鳥叫錄音');return}
 window.open('https://birdnet.cornell.edu/demo/','_blank','noopener');
 notice('已開啟 BirdNET；請在新頁面選取剛才的音檔進行分析');
});
function toggleAmbient(){
 state.ambient=!state.ambient;
 const b=$('#soundAmbientToggle');
 if(b){b.textContent=state.ambient?'關閉鳥鳴':'開啟鳥鳴';b.setAttribute('aria-pressed',String(state.ambient))}
 clearTimeout(state.timer);
 if(state.ambient){
  notice(state.recordings.length?'鳥鳴互動已開啟':'先搜尋並載入鳥鳴，才會開始播放');
  if(state.recordings.length)scheduleAmbient();
 }else if(state.current){state.current.pause();state.current=null}
}
function scheduleAmbient(){
 if(!state.ambient||!state.recordings.length)return;
 const delay=90000+Math.random()*90000;
 state.timer=setTimeout(()=>{
  if(state.ambient&&state.recordings.length)play(state.recordings[Math.floor(Math.random()*state.recordings.length)]);
  scheduleAmbient();
 },delay);
}
$('#soundAmbientToggle')?.addEventListener('click',toggleAmbient);

function openSpeciesSound(name){
 const value=String(name||'').trim();if(!value)return;
 if(window.go)window.go('sound');
 if(queryInput)queryInput.value=value;
 setTimeout(search,180);
}
function enhanceIdentifySound(){
 const host=$('#identifyResult');if(!host)return;
 const lead=host.querySelector('.identify-lead');
 if(lead&&!lead.querySelector('.bird-call-quick')){
  const name=lead.querySelector('.identify-lead-scientific')?.textContent||lead.querySelector('h3')?.textContent||'';
  if(name){const b=document.createElement('button');b.type='button';b.className='btn btn-outline bird-call-quick';b.textContent='♫ 聽這種鳥的叫聲';b.addEventListener('click',()=>openSpeciesSound(name));lead.appendChild(b)}
 }
 host.querySelectorAll('.candidate-row').forEach(row=>{
  if(row.querySelector('.bird-call-quick'))return;
  const name=row.querySelector('.candidate-name em')?.textContent||row.querySelector('.candidate-name b')?.textContent||'';
  if(!name)return;
  const b=document.createElement('button');b.type='button';b.className='btn btn-outline bird-call-quick';b.textContent='♫ 聽鳥鳴';b.addEventListener('click',()=>openSpeciesSound(name));row.appendChild(b);
 });
}
const identifyHost=$('#identifyResult');
if(identifyHost){new MutationObserver(enhanceIdentifySound).observe(identifyHost,{childList:true,subtree:true});enhanceIdentifySound()}

document.addEventListener('click',e=>{
 const bird=e.target.closest('#klBirdChar');
 if(bird&&state.recordings.length)play(state.recordings[Math.floor(Math.random()*state.recordings.length)]);
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&state.current){state.current.pause();state.current=null}
});
})();
