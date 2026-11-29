
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];

const STORE='birdscope_records_v2', SOUNDS='birdscope_sounds_v2', SITE='birdscope_site_v2';
const WORKER='https://birdscope-ai-worker.yiwen951127.workers.dev';

let records=JSON.parse(localStorage.getItem(STORE)||'[]'),
sounds=JSON.parse(localStorage.getItem(SOUNDS)||'[]'),
selectedImage=null,map=null,mapLayer=null,publicLayer=null,
recorder=null,chunks=[],recStart=0,recInterval=null,charts=[];

const save=()=>localStorage.setItem(STORE,JSON.stringify(records));
const saveSounds=()=>localStorage.setItem(SOUNDS,JSON.stringify(sounds));

function toast(msg){
 const t=$('#toast');
 if(!t)return;
 t.textContent=msg;
 t.classList.add('show');
 setTimeout(()=>t.classList.remove('show'),2600);
}

function escapeHTML(s=''){
 return String(s).replace(/[&<>"']/g,c=>({
 '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
 }[c]));
}

function go(page){
 $$('.page').forEach(p=>p.classList.toggle('active',p.id==='page-'+page));
 $$('.nav-link').forEach(a=>a.classList.toggle('active',a.dataset.page===page));
 if($('#crumb'))$('#crumb').textContent=({
 home:'首頁總覽',discover:'全球鳥類圖鑑',identify:'AI 照片辨識',
 map:'全球生態地圖',records:'數位調查紀錄',sound:'鳥鳴聲景',
 learn:'互動教材',insights:'生態數據分析'
 })[page]||'首頁總覽';
 $('.sidebar')?.classList.remove('open');
 if(page==='map')setTimeout(initMap,100);
 if(page==='records')renderRecords();
 if(page==='sound')renderSounds();
 if(page==='insights')renderInsights();
 if(page==='home')renderHome();
 location.hash=page;
}

$$('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
$$('.nav-link').forEach(a=>a.addEventListener('click',e=>{
 e.preventDefault();go(a.dataset.page);
}));
$('#mobileMenu')?.addEventListener('click',()=>$('.sidebar')?.classList.toggle('open'));

window.addEventListener('hashchange',()=>{
 const p=location.hash.slice(1);
 if($('#page-'+p))go(p);
});

if($('#siteSelect')){
 $('#siteSelect').value=localStorage.getItem(SITE)||'全球模式';
 $('#activeSite').textContent=$('#siteSelect').value;
 $('#siteSelect').onchange=()=>{
  const v=$('#siteSelect').value;
  $('#customSiteWrap')?.classList.toggle('hidden',v!=='自訂地點');
  const site=v==='自訂地點'?($('#customSite')?.value||'自訂地點'):v;
  localStorage.setItem(SITE,site);
  $('#activeSite').textContent=site;
 };
}
if($('#customSite')){
 $('#customSite').onchange=()=>{
  localStorage.setItem(SITE,$('#customSite').value);
  $('#activeSite').textContent=$('#customSite').value;
 };
}

function renderHome(){
 const species=new Set(records.map(r=>r.species));
 $('#statRecords').textContent=records.length;
 $('#statSpecies').textContent=species.size;
 $('#statSites').textContent=new Set(records.map(r=>r.place)).size;
 $('#statSounds').textContent=sounds.length;
 const host=$('#recentRecords');
 if(!records.length){
  host.className='recent-list empty-state';
  host.textContent='尚無觀察紀錄。從「數位調查紀錄」開始新增第一筆資料。';
  return;
 }
 host.className='recent-list';
 host.innerHTML=records.slice(-4).reverse().map(r=>`
 <div class="recent-row"><div><b>${escapeHTML(r.species)}</b>
 <small>${escapeHTML(r.place)} · ${escapeHTML(r.date)} · ${escapeHTML(r.method)}</small>
 </div><strong>${r.count} 隻</strong></div>`).join('');
}

function renderRecords(){
 const host=$('#recordsTable');
 if(!records.length){
  host.innerHTML='<div class="empty-state">尚無調查紀錄，請先新增第一筆。</div>';
  return;
 }
 host.innerHTML=`<table class="data-table"><thead><tr>
 <th>鳥種</th><th>日期</th><th>數量</th><th>調查方法</th><th>地點</th><th>操作</th>
 </tr></thead><tbody>${records.slice().reverse().map(r=>`
 <tr><td><b>${escapeHTML(r.species)}</b><br><small>${escapeHTML(r.scientific||'')}</small></td>
 <td>${escapeHTML(r.date)}</td><td>${r.count}</td>
 <td>${escapeHTML(r.method)}</td><td>${escapeHTML(r.place)}</td>
 <td><button class="delete-btn" data-del="${r.id}">刪除</button></td></tr>`).join('')}
 </tbody></table>`;
 $$('[data-del]').forEach(b=>b.onclick=()=>{
  records=records.filter(r=>r.id!==b.dataset.del);
  save();renderRecords();renderHome();toast('已刪除紀錄');
 });
}

if($('#recDate'))$('#recDate').value=new Date().toISOString().slice(0,10);
if($('#recTime'))$('#recTime').value=new Date().toTimeString().slice(0,5);
if($('#recPlace'))$('#recPlace').value=localStorage.getItem(SITE)||'全球模式';

if($('#recordForm'))$('#recordForm').onsubmit=e=>{
 e.preventDefault();
 const r={
  id:crypto.randomUUID(),
  species:$('#recSpecies').value.trim(),
  scientific:$('#recScientific').value.trim(),
  date:$('#recDate').value,time:$('#recTime').value,
  count:Number($('#recCount').value),method:$('#recMethod').value,
  behavior:$('#recBehavior').value,weather:$('#recWeather').value,
  place:$('#recPlace').value.trim(),lat:$('#recLat').value,
  lng:$('#recLng').value,notes:$('#recNotes').value
 };
 records.push(r);save();e.target.reset();
 $('#recDate').value=new Date().toISOString().slice(0,10);
 $('#recPlace').value=localStorage.getItem(SITE)||'全球模式';
 $('#recCount').value=1;
 renderRecords();renderHome();toast('觀察紀錄已儲存於此裝置');
};

if($('#getGPS'))$('#getGPS').onclick=()=>{
 if(!navigator.geolocation)return toast('此瀏覽器不支援 GPS');
 navigator.geolocation.getCurrentPosition(p=>{
  $('#recLat').value=p.coords.latitude.toFixed(6);
  $('#recLng').value=p.coords.longitude.toFixed(6);
  toast('GPS 位置已填入');
 },()=>toast('無法取得 GPS：請確認定位權限'),{
  enableHighAccuracy:true,timeout:12000
 });
};

function csvDownload(rows,name){
 if(!rows.length)return toast('目前沒有可匯出的資料');
 const keys=Object.keys(rows[0]);
 const csv='\ufeff'+[keys.join(','),...rows.map(r=>
  keys.map(k=>'"'+String(r[k]??'').replace(/"/g,'""')+'"').join(',')
 )].join('\n');
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
 a.download=name;a.click();URL.revokeObjectURL(a.href);
}
if($('#exportRecords'))$('#exportRecords').onclick=()=>csvDownload(records,'birdscope-observations.csv');
if($('#exportAll'))$('#exportAll').onclick=()=>csvDownload(records,'birdscope-observations.csv');

function renderInsights(){
 const species={},methods={},places=new Set();
 records.forEach(r=>{
  species[r.species]=(species[r.species]||0)+Number(r.count);
  methods[r.method]=(methods[r.method]||0)+1;
  places.add(r.place);
 });
 $('#insRecords').textContent=records.length;
 $('#insSpecies').textContent=Object.keys(species).length;
 $('#insCount').textContent=Object.values(species).reduce((a,b)=>a+b,0);
 $('#insPlaces').textContent=places.size;
 charts.forEach(c=>c.destroy());charts=[];
 if(!window.Chart)return;
 const opts={responsive:true,plugins:{legend:{labels:{font:{family:'Noto Sans TC',size:10}}}},
 scales:{x:{ticks:{font:{size:9}}},y:{beginAtZero:true,ticks:{precision:0,font:{size:9}}}}};
 charts.push(new Chart($('#speciesChart'),{type:'bar',data:{
  labels:Object.keys(species),datasets:[{label:'觀察個體數',data:Object.values(species),backgroundColor:'#4f9277',borderRadius:5}]
 },options:opts}));
 charts.push(new Chart($('#methodChart'),{type:'doughnut',data:{
  labels:Object.keys(methods),datasets:[{data:Object.values(methods),backgroundColor:['#4f9277','#e49a64','#80a9b7','#a99ac8','#d6bc71']}]
 },options:{responsive:true,plugins:{legend:{position:'bottom',labels:{font:{family:'Noto Sans TC',size:10}}}}}}));
 const habitat={};
 records.forEach(r=>{const k=r.place||'未分類';habitat[k]=(habitat[k]||0)+1});
 charts.push(new Chart($('#habitatChart'),{type:'radar',data:{
  labels:Object.keys(habitat).slice(0,8),
  datasets:[{label:'調查紀錄筆數',data:Object.values(habitat).slice(0,8),backgroundColor:'#4f927733',borderColor:'#4f9277',pointBackgroundColor:'#4f9277'}]
 },options:{responsive:true,scales:{r:{beginAtZero:true,ticks:{precision:0}}}}}));
}

async function searchBirds(q){
 if(!q.trim())return toast('請輸入鳥類名稱');
 $('#birdResults').innerHTML='<div class="empty-card">正在搜尋台灣鳥種資料與全球物種資料……</div>';
 const sections=[];
 try{
  const localRes=await fetch(WORKER+'/api/taiwan/species?q='+encodeURIComponent(q),{headers:{'Accept':'application/json'}});
  const localData=await localRes.json();
  if(localRes.ok&&(localData.results||[]).length){
   const cards=localData.results.slice(0,12).map(b=>`
    <article class="bird-card">
     <div class="bird-placeholder">🇹🇼</div>
     <div class="bird-card-body"><h3>${escapeHTML(b.name)}</h3>
     <em>${escapeHTML(b.scientificName||'學名資料待補')}</em>
     <p>台灣資料 · ${escapeHTML(b.rank||'分類未提供')}${b.family?' · '+escapeHTML(b.family):''}</p>
     <p>${b.endemism?'特有性：'+escapeHTML(b.endemism)+'<br>':''}${b.protectedStatusTW?'保育類：'+escapeHTML(b.protectedStatusTW)+'<br>':''}${b.categoryRedlistTW?'台灣紅皮書：'+escapeHTML(b.categoryRedlistTW):''}</p>
     ${b.sourceUrl?`<a href="${escapeHTML(b.sourceUrl)}" target="_blank" rel="noopener">查看 TBN 物種資料 ↗</a>`:''}
     </div></article>`).join('');
   sections.push(`<div class="section-heading"><h2>🇹🇼 台灣鳥類資料庫</h2><span class="tiny-label">TBN API v2.6 · ${Number(localData.count)||cards.length} 筆符合</span></div><div class="bird-grid">${cards}</div>`);
  }else if(localRes.ok){
   sections.push('<div class="empty-card">TBN 暫無符合的台灣鳥種資料，以下繼續搜尋全球資料。</div>');
  }else{
   sections.push('<div class="empty-card">台灣資料庫暫時無法連線，仍會嘗試全球資料。</div>');
  }
 }catch(e){
  sections.push('<div class="empty-card">台灣資料庫暫時無法連線，仍會嘗試全球資料。</div>');
 }
 try{
  const url='https://api.inaturalist.org/v1/taxa/autocomplete?q='+encodeURIComponent(q)+'&rank=species&per_page=18';
  const res=await fetch(url,{headers:{'Accept':'application/json'}});
  if(!res.ok)throw Error('全球物種資料服務暫時無法連線');
  const data=await res.json();
  const birds=(data.results||[]).filter(x=>x.iconic_taxon_name==='Aves'||x.ancestor_ids?.includes(3));
  if(birds.length){
   const cards=birds.slice(0,12).map(b=>{
    const photo=b.default_photo?.medium_url||b.default_photo?.square_url||'';
    return `<article class="bird-card">${photo?`<img src="${escapeHTML(photo)}" alt="${escapeHTML(b.preferred_common_name||b.name)}" loading="lazy">`:'<div class="bird-placeholder">🐦</div>'}
    <div class="bird-card-body"><h3>${escapeHTML(b.preferred_common_name||b.name)}</h3>
    <em>${escapeHTML(b.name)}</em><p>全球物種 · iNaturalist</p>
    <a href="https://www.inaturalist.org/taxa/${Number(b.id)}" target="_blank" rel="noopener">查看物種與觀察紀錄 ↗</a>
    </div></article>`;
   }).join('');
   sections.push(`<div class="section-heading" style="margin-top:22px"><h2>🌍 全球鳥類資料</h2><span class="tiny-label">iNaturalist</span></div><div class="bird-grid">${cards}</div>`);
  }else if(!sections.some(s=>s.includes('台灣鳥類資料庫')&&s.includes('符合'))){
   sections.push('<div class="empty-card">目前沒有找到符合的鳥類資料。請試試中文名稱或英文學名。</div>');
  }
 }catch(e){
  sections.push(`<div class="empty-card">${escapeHTML(e.message)}</div>`);
 }
 $('#birdResults').innerHTML=sections.join('');
}
if($('#searchBirds'))$('#searchBirds').onclick=()=>searchBirds($('#birdSearch').value);
if($('#birdSearch'))$('#birdSearch').addEventListener('keydown',e=>{
 if(e.key==='Enter')searchBirds($('#birdSearch').value);
});
$$('[data-query]').forEach(b=>b.onclick=()=>{
 $$('.chip[data-query]').forEach(x=>x.classList.remove('active'));
 b.classList.add('active');$('#birdSearch').value=b.dataset.query;searchBirds(b.dataset.query);
});

if($('#chooseImage'))$('#chooseImage').onclick=()=>$('#birdImage').click();
if($('#dropzone')){
 $('#dropzone').onclick=e=>{if(e.target.id!=='chooseImage')$('#birdImage').click()};
 $('#birdImage').onchange=e=>setImage(e.target.files[0]);
}
function setImage(file){
 if(!file)return;
 if(!file.type.startsWith('image/'))return toast('請選擇圖片檔案');
 if(file.size>8*1024*1024)return toast('圖片請小於 8MB');
 selectedImage=file;
 $('#imagePreview').src=URL.createObjectURL(file);
 $('#imagePreview').classList.remove('hidden');
 $('#uploadPrompt').classList.add('hidden');
 $('#runIdentify').disabled=false;
 $('#aiStatus').textContent='照片已載入';
}
if($('#dropzone')){
 $('#dropzone').addEventListener('dragover',e=>{
  e.preventDefault();$('#dropzone').style.borderColor='#398365';
 });
 $('#dropzone').addEventListener('drop',e=>{
  e.preventDefault();setImage(e.dataTransfer.files[0]);
 });
}

function fileToDataURL(f){
 return new Promise((resolve,reject)=>{
  const r=new FileReader();
  r.onload=()=>resolve(r.result);
  r.onerror=reject;
  r.readAsDataURL(f);
 });
}

// AI 鳥類照片辨識：固定使用已部署的 Cloudflare Worker
if($('#runIdentify'))$('#runIdentify').onclick=async()=>{
 if(!selectedImage)return toast('請先選擇鳥類照片');
 const btn=$('#runIdentify');
 btn.disabled=true;btn.textContent='AI 正在分析……';
 $('#aiStatus').textContent='分析中';
 $('#identifyResult').innerHTML='<div class="result-placeholder"><span>🔬</span><b>AI 正在觀察照片</b><p>請稍候，正在分析鳥類外觀與可能特徵。</p></div>';
 try{
  const data=await fileToDataURL(selectedImage);
  const res=await fetch(WORKER+'/api/identify',{
   method:'POST',
   headers:{'Content-Type':'application/json'},
   body:JSON.stringify({image:data,location:$('#identifyLocation').value})
  });
  const json=await res.json();
  if(!res.ok)throw Error(json.error||'AI 辨識失敗');
  const answer=json.answer||json.result||JSON.stringify(json,null,2);
  const speciesGuess=(answer.match(/(?:可能物種|可能是|鳥種|辨識結果)[:：]?([^\\n。；]+)/)||[])[1]?.trim()||'待確認鳥種';
  localStorage.setItem('birdscope_last_identification',JSON.stringify({species:speciesGuess,detail:answer}));
  $('#identifyResult').innerHTML=`<div class="result-text">${escapeHTML(answer)}</div>
  <p class="small muted">模型：${escapeHTML(json.model||'Cloudflare Workers AI')} · AI 結果為候選判讀，請再以可靠資料查證。</p>
  <button class="btn btn-outline" id="saveIdentified" style="margin-top:10px">將辨識結果帶入調查表</button>
  <button class="btn btn-primary" id="discussIdentified" style="margin:10px 0 0 8px">與 AI 深入討論這隻鳥</button>`;
  $('#discussIdentified').onclick=()=>{window.BirdScopeAssistant?.setContext(speciesGuess,answer);window.BirdScopeAssistant?.open()};
  $('#saveIdentified').onclick=()=>{
   const first=answer.split(/[\n。；]/)[0].replace(/^.*?(可能物種|可能是|鳥種|辨識結果)[:：]?/,'').trim().slice(0,50);
   $('#recSpecies').value=first||'待確認鳥種';
   $('#recPlace').value=$('#identifyLocation').value||localStorage.getItem(SITE)||'待補地點';
   go('records');
  };
  $('#aiStatus').textContent='分析完成';
 }catch(e){
  $('#identifyResult').innerHTML=`<div class="result-placeholder"><span>⚠️</span><b>無法完成辨識</b><p>${escapeHTML(e.message)}</p><p>請確認 Worker 已部署且已啟用 Workers AI Binding。</p></div>`;
  $('#aiStatus').textContent='連線失敗';
 }finally{
  btn.disabled=false;btn.textContent='✧ 開始 AI 辨識';
 }
};

function initMap(){
 if(map)return;
 map=L.map('mapCanvas').setView([23.7,121],5);
 L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{
  maxZoom:19,attribution:'&copy; OpenStreetMap contributors'
 }).addTo(map);
 mapLayer=L.layerGroup().addTo(map);
 publicLayer=L.layerGroup();
 renderMapRecords();
 setTimeout(()=>map.invalidateSize(),100);
}

function renderMapRecords(){
 if(!map)return;
 mapLayer.clearLayers();
 let found=0;
 records.filter(r=>r.lat&&r.lng).forEach(r=>{
  const marker=L.marker([Number(r.lat),Number(r.lng)]).bindPopup(
   `<b>${escapeHTML(r.species)}</b><br>${escapeHTML(r.place)}<br>${r.count} 隻 · ${escapeHTML(r.date)}`
  );
  marker.addTo(mapLayer);found++;
 });
 $('#mapNote').textContent=found?
 `已顯示 ${found} 筆含 GPS 的個人觀察紀錄。`:
 '目前沒有含 GPS 的個人紀錄。可先在調查表按「取得 GPS」或手動輸入座標。';
}

if($('#showMyRecords'))$('#showMyRecords').onclick=()=>{
 publicLayer?.remove();renderMapRecords();
 $('#showMyRecords').classList.add('active');
 $('#loadPublicMap').classList.remove('active');
};

if($('#loadPublicMap'))$('#loadPublicMap').onclick=async()=>{
 if(!map)return;
 $('#mapNote').textContent='正在載入地圖中心附近的公開鳥類觀察資料……';
 try{
  const c=map.getCenter();
  const u=`https://api.inaturalist.org/v1/observations?taxon_id=3&lat=${c.lat}&lng=${c.lng}&radius=80&quality_grade=research&per_page=100&order=desc&order_by=observed_on`;
  const d=await(await fetch(u)).json();
  publicLayer.clearLayers();
  (d.results||[]).forEach(o=>{
   if(o.geojson?.coordinates){
    const [lng,lat]=o.geojson.coordinates;
    L.circleMarker([lat,lng],{radius:5,color:'#d27b45',fillOpacity:.7})
    .bindPopup(`<b>${escapeHTML(o.taxon?.preferred_common_name||o.taxon?.name||'鳥類觀察')}</b><br>${escapeHTML(o.place_guess||'地點未提供')}<br>iNaturalist 公開觀察`).addTo(publicLayer);
   }
  });
  publicLayer.addTo(map);
  $('#mapNote').textContent=`已載入 ${d.results?.length||0} 筆地圖中心 80 公里範圍內的公開觀察。資料來源：iNaturalist。`;
  $('#loadPublicMap').classList.add('active');
  $('#showMyRecords').classList.remove('active');
 }catch(e){
  $('#mapNote').textContent='公開資料載入失敗，請稍後重試。';
 }
};

if($('#locateMe'))$('#locateMe').onclick=()=>{
 navigator.geolocation?.getCurrentPosition(p=>{
  map.setView([p.coords.latitude,p.coords.longitude],13);
  L.marker([p.coords.latitude,p.coords.longitude]).addTo(map).bindPopup('目前位置').openPopup();
 },()=>toast('無法取得定位，請確認瀏覽器權限'));
};

function renderSounds(){
 const host=$('#soundList');
 if(!sounds.length){
  host.className='panel sound-list empty-state';host.textContent='尚無錄音檔。';return;
 }
 host.className='panel sound-list';
 host.innerHTML=sounds.map(s=>`
 <div class="sound-item"><div><b>${escapeHTML(s.place)} · ${escapeHTML(s.type)}</b>
 <small>${escapeHTML(s.date)} · ${escapeHTML(s.notes||'無備註')}</small></div>
 <div><a href="${s.url}" download="${escapeHTML(s.filename)}">下載音檔</a>
 <button class="delete-btn" data-sounddel="${s.id}">刪除</button></div></div>`).join('');
 $$('[data-sounddel]').forEach(b=>b.onclick=()=>{
  sounds=sounds.filter(s=>s.id!==b.dataset.sounddel);
  saveSounds();renderSounds();renderHome();toast('已刪除錄音紀錄');
 });
}

if($('#startRecording'))$('#startRecording').onclick=async()=>{
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:true});
  recorder=new MediaRecorder(stream);chunks=[];
  recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  recorder.onstop=()=>{
   const blob=new Blob(chunks,{type:recorder.mimeType||'audio/webm'});
   const url=URL.createObjectURL(blob);
   const filename=`birdscope-sound-${Date.now()}.webm`;
   const item={
    id:crypto.randomUUID(),
    place:$('#soundPlace').value||localStorage.getItem(SITE)||'未填地點',
    type:$('#soundType').value,notes:$('#soundNotes').value,
    date:new Date().toLocaleString(),url,filename
   };
   sounds.unshift(item);saveSounds();renderSounds();renderHome();
   stream.getTracks().forEach(t=>t.stop());
   $('#recordStatus').textContent='錄音已完成，可在下方下載';
  };
  recorder.start();recStart=Date.now();
  $('#recordOrb').classList.add('recording');
  $('#startRecording').disabled=true;
  $('#stopRecording').disabled=false;
  $('#recordStatus').textContent='正在錄音……';
  recInterval=setInterval(()=>{
   const s=Math.floor((Date.now()-recStart)/1000);
   $('#recordTimer').textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
  },500);
 }catch(e){
  toast('無法使用麥克風，請確認網站為 HTTPS 並允許麥克風權限');
 }
};

if($('#stopRecording'))$('#stopRecording').onclick=()=>{
 if(recorder?.state==='recording'){
  recorder.stop();clearInterval(recInterval);
  $('#recordOrb').classList.remove('recording');
  $('#startRecording').disabled=false;
  $('#stopRecording').disabled=true;
 }
};

const questions=[
 {q:'鳥類 Point Count 定點計數，最重要的原則是？',a:['每次都隨意更換地點','固定觀察點並標準化時間與方法','只記錄最漂亮的鳥'],c:1,e:'固定觀察點與標準化調查條件，才能比較不同時間或地點的資料。'},
 {q:'GPS 座標在生態調查中的主要用途是？',a:['增加照片解析度','記錄觀察事件的空間位置','判斷鳥的年齡'],c:1,e:'GPS 可讓物種觀察資料具有空間脈絡，支援地圖與棲地分析。'},
 {q:'AI 照片辨識顯示一種可能鳥種後，應該怎麼做？',a:['直接當作正式調查結果','不需再查證','比對外觀特徵與可靠資料再確認'],c:2,e:'AI 結果是候選判讀，仍需由觀察者查證，避免錯誤資料進入資料庫。'}
];

let qi=0,score=0;
function startQuiz(){qi=0;score=0;renderQuestion()}
function renderQuestion(){
 const box=$('#quizArea');box.classList.remove('hidden');
 if(qi>=questions.length){
  box.innerHTML=`<h3>測驗完成！</h3><p>你的得分：${score} / ${questions.length}</p>
  <p class="muted">完成知識闖關，繼續把學到的內容應用在真實觀察。</p>
  <button class="btn btn-primary" id="retryQuiz">重新測驗</button>`;
  $('#retryQuiz').onclick=startQuiz;return;
 }
 const q=questions[qi];
 box.innerHTML=`<span class="eyebrow dark">QUESTION ${qi+1} / ${questions.length}</span>
 <h3>${q.q}</h3>${q.a.map((a,i)=>`<button class="quiz-option" data-answer="${i}">${String.fromCharCode(65+i)}. ${a}</button>`).join('')}
 <p id="quizFeedback" class="muted small"></p>`;
 $$('[data-answer]').forEach(b=>b.onclick=()=>{
  const ok=Number(b.dataset.answer)===q.c;
  if(ok)score++;
  $('#quizFeedback').textContent=(ok?'答對了！':'再加油。')+q.e;
  $$('[data-answer]').forEach(x=>x.disabled=true);
  const next=document.createElement('button');
  next.className='btn btn-primary';
  next.textContent=qi===questions.length-1?'查看結果':'下一題';
  next.onclick=()=>{qi++;renderQuestion()};
  box.append(next);
 });
}

if($('#startQuiz'))$('#startQuiz').onclick=startQuiz;
if($('#startQuest'))$('#startQuest').onclick=()=>showModal(
 '<h3>生態尋寶任務</h3><p>任務 1：選擇一處安全、不干擾野生動物的觀察點。</p><p>任務 2：安靜觀察 5 分鐘，記錄看見或聽見的鳥類。</p><p>任務 3：完成一筆含時間、地點、數量與行為的調查紀錄。</p><button class="btn btn-primary full" id="questGo">開始填寫紀錄</button>'
);

if($('#makeQR'))$('#makeQR').onclick=()=>{
 const text=$('#qrText').value.trim();
 if(!text)return toast('請先輸入網址或任務文字');
 $('#qrOutput').innerHTML='';
 if(!window.QRCode)return toast('QR Code 套件載入失敗');
 new QRCode($('#qrOutput'),{text,width:150,height:150});
 $('#qrOutput').style.marginTop='12px';
};

function showModal(html){
 $('#modalContent').innerHTML=html;
 $('#modal').classList.remove('hidden');
 const q=$('#questGo');
 if(q)q.onclick=()=>{$('#closeModal').click();go('records')};
}
if($('#closeModal'))$('#closeModal').onclick=()=>$('#modal').classList.add('hidden');
if($('#modal'))$('#modal').onclick=e=>{if(e.target.id==='modal')$('#closeModal').click()};

// AI 生態知識問答：固定使用同一個 Cloudflare Worker
if($('#askAI'))$('#askAI').onclick=async()=>{
 const question=$('#aiQuestion').value.trim();
 if(!question)return toast('請先輸入問題');
 const btn=$('#askAI'),out=$('#aiAnswer');
 btn.disabled=true;btn.textContent='AI 回答中…';
 out.classList.remove('hidden');out.textContent='正在整理生態知識…';
 try{
  const r=await fetch(WORKER+'/api/chat',{
   method:'POST',
   headers:{'Content-Type':'application/json'},
   body:JSON.stringify({message:question})
  });
  const d=await r.json();
  if(!r.ok)throw Error(d.error||'AI 服務錯誤');
  out.textContent=d.answer||'目前沒有回答內容。';
 }catch(e){
  out.textContent='無法取得 AI 回答：'+e.message;
 }finally{
  btn.disabled=false;btn.textContent='詢問 AI';
 }
};

// 鳥鳴錄音即時波形
let audioCtx=null,analyser=null,waveFrame=0;
const originalStartRecording=$('#startRecording')?.onclick;
if($('#startRecording'))$('#startRecording').onclick=async()=>{
 await originalStartRecording();
 if(!recorder||recorder.state!=='recording')return;
 try{
  audioCtx=new(window.AudioContext||window.webkitAudioContext)();
  const streamSource=audioCtx.createMediaStreamSource(recorder.stream);
  analyser=audioCtx.createAnalyser();analyser.fftSize=1024;
  streamSource.connect(analyser);
  const canvas=$('#soundWave'),ctx=canvas.getContext('2d');
  const buf=new Uint8Array(analyser.fftSize);
  const draw=()=>{
   if(!analyser||recorder?.state!=='recording')return;
   analyser.getByteTimeDomainData(buf);
   ctx.clearRect(0,0,canvas.width,canvas.height);
   ctx.beginPath();ctx.strokeStyle='#43866b';ctx.lineWidth=2;
   for(let i=0;i<buf.length;i++){
    const x=i/(buf.length-1)*canvas.width,y=buf[i]/255*canvas.height;
    i?ctx.lineTo(x,y):ctx.moveTo(x,y);
   }
   ctx.stroke();waveFrame=requestAnimationFrame(draw);
  };
  draw();
 }catch(e){console.warn('Waveform preview unavailable',e)}
};

renderHome();
renderSounds();
if(location.hash&&$('#page-'+location.hash.slice(1)))go(location.hash.slice(1));
