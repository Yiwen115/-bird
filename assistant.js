/* BirdScope AI V3 - persistent, bird-aware chat UI */
(()=>{
 const WORKER='https://bird.yiwen951127.workers.dev';
 const KEY='birdscope_ai_chat_v3',CTX='birdscope_ai_context_v3',NOTE='birdscope_field_notes_v1';
 const $=s=>document.querySelector(s);
 function readStored(key,fallback){try{const value=JSON.parse(localStorage.getItem(key)||'null');return value??fallback}catch(_){return fallback}}
 let messages=readStored(KEY,[]);
 // 損壞或舊版儲存資料不得阻止 AI 助理啟動。
 if(!Array.isArray(messages))messages=[];
 let context=readStored(CTX,null);
 if(!context||typeof context!=='object'||Array.isArray(context))context=null;
 const save=()=>localStorage.setItem(KEY,JSON.stringify(messages.slice(-60)));
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function render(){
  const host=$('#assistantMessages');if(!host)return;
  host.innerHTML=messages.length?'': '<div class="assistant-welcome">想了解哪一種鳥？可以從上方問題開始。</div>';
  messages.forEach(m=>{const el=document.createElement('div');el.className='assistant-message '+(m.role==='user'?'user':'assistant');el.textContent=m.content;host.append(el)});
  host.scrollTop=host.scrollHeight;
  $('#assistantSubject').textContent=context?.species||'尚未指定研究鳥種';
  $('#assistantContext').textContent=context?.detail||'可從照片辨識帶入鳥種，或直接開始提問。';
 }
 function setContext(species,detail){
  context={species:String(species||'待確認鳥種').slice(0,100),detail:String(detail||'').slice(0,5000)};
  localStorage.setItem(CTX,JSON.stringify(context));render();
 }
 window.BirdScopeAssistant={setContext,open:()=>{if(typeof go==='function')go('assistant');render()}};
 $('#assistantUseLast')?.addEventListener('click',()=>{
  const raw=localStorage.getItem('birdscope_last_identification');
  if(!raw){alert('尚無最近的辨識結果，請先到 AI 照片辨識分析照片。');return}
  try{const d=JSON.parse(raw);setContext(d.species,d.detail)}catch(e){alert('無法讀取辨識結果，請重新辨識。')}
 });
 const notes=$('#assistantNotes');
 if(notes){
  notes.value=localStorage.getItem(NOTE)||'';
  notes.addEventListener('input',()=>{
   localStorage.setItem(NOTE,notes.value);
   const status=$('#assistantNotesStatus');if(status)status.textContent='已自動儲存';
  });
 }
 $('#assistantCopyNotes')?.addEventListener('click',async()=>{
  const value=notes?.value||'';
  if(!value.trim()){alert('目前沒有備註可以複製。');return}
  try{await navigator.clipboard.writeText(value);$('#assistantNotesStatus').textContent='已複製備註'}
  catch(_){notes.focus();notes.select();document.execCommand('copy');$('#assistantNotesStatus').textContent='已複製備註'}
 });
 $('#assistantPrompts')?.addEventListener('click',e=>{
  const button=e.target.closest('.assistant-prompt');if(!button)return;
  const input=$('#assistantInput');if(!input)return;
  input.value=button.textContent.trim();input.focus();
 });
 $('#assistantClear')?.addEventListener('click',()=>{
  if(!confirm('確定清除這個瀏覽器中的 AI 對話紀錄？'))return;
  messages=[];save();render();
 });
 $('#assistantForm')?.addEventListener('submit',async e=>{
  e.preventDefault();const input=$('#assistantInput'),question=input.value.trim();if(!question)return;
  messages.push({role:'user',content:question});save();render();input.value='';
  const btn=$('#assistantSend');btn.disabled=true;btn.textContent='AI 思考中…';
  const pending=document.createElement('div');pending.className='assistant-message assistant';pending.textContent='正在整理鳥類資料與回答…';$('#assistantMessages').append(pending);
  try{
   const recent=messages.slice(-12).map(m=>({role:m.role,content:m.content}));
   const r=await fetch(WORKER+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:question,context:context?{...context,notes:notes?.value||''}:{notes:notes?.value||''},history:recent})});
   const d=await r.json();if(!r.ok)throw Error(d.error||'AI 服務暫時無法使用');
   messages.push({role:'assistant',content:d.answer||'目前沒有回答內容。'});save();
  }catch(err){messages.push({role:'assistant',content:'目前無法連線到 AI：'+err.message+'。請稍後再試。'});save()}
  finally{btn.disabled=false;btn.textContent='送出問題　➤';render();input.focus()}
 });
 render();
})();