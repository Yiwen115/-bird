
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];

const STORE='birdscope_records_v2', SOUNDS='birdscope_sounds_v2', SITE='birdscope_site_v2';
const WORKER='https://bird.yiwen951127.workers.dev';

function readStoredArray(key){try{const value=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(value)?value:[]}catch(_){return []}}
let records=readStoredArray(STORE),
sounds=readStoredArray(SOUNDS),
selectedImage=null,map=null,mapLayer=null,publicLayer=null,
recorder=null,chunks=[],recStart=0,recInterval=null,charts=[];
// readStoredArray 同時處理 null、非陣列與損壞的 JSON，避免啟動時整個頁面崩潰。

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
 home:'首頁總覽',discover:'全球鳥類圖鑑',identify:'照片辨識',
 assistant:'AI 鳥類研究助理',map:'全球生態地圖',records:'數位調查紀錄',sound:'鳥鳴聲景',
 learn:'互動教材',insights:'生態數據分析'
 })[page]||'首頁總覽';
 $('.sidebar')?.classList.remove('open');
 if(page==='map')setTimeout(initMap,100);
 if(page==='records')renderRecords();
 if(page==='sound')renderSounds();
 if(page==='insights')renderInsights();
 if(page==='home')renderHome();
 if(page==='discover'&&!birdLibraryState.loaded)searchBirds('');
 location.hash=page;
}
window.go=go;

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

function renderHome(){ if(!document.getElementById("statRecords"))return;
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

const birdLibraryState={filter:'all',page:1,globalPage:1,taiwan:[],global:[],loaded:false,query:''};
const birdOrders={
 raptor:['Accipitriformes','Falconiformes'],
 water:['Anseriformes','Charadriiformes','Ciconiiformes','Pelecaniformes','Gruiformes','Podicipediformes','Suliformes','Gaviiformes','Procellariiformes'],
 songbird:['Passeriformes'],owl:['Strigiformes']
};
function birdFilter(list){
 const f=birdLibraryState.filter;
 if(f==='endemic')return list.filter(b=>(b.endemism||'').includes('特有'));
 if(f==='protected')return list.filter(b=>Boolean(b.protectedStatusTW));
 if(birdOrders[f])return list.filter(b=>birdOrders[f].includes(b.order));
 return list;
}
function birdCard(b,source){
 const name=escapeHTML(b.name||b.preferred_common_name||b.scientificName||'未命名鳥種');
 const scientific=escapeHTML(b.scientificName||b.name||'');
 const photo=b.photo||'';
 const image=photo?'<img src="'+escapeHTML(photo)+'" alt="'+name+'" loading="lazy">':'<div class="bird-art bird-art-photo" data-scientific="'+escapeHTML(b.scientificName||'')+'"><span>✧</span><small>正在尋找物種照片</small></div>';
 const credit=source==='iNat'&&b.attribution?'<div class="photo-credit">照片來源：'+escapeHTML(b.attribution)+'</div>':'';
 const tags=[];
 if(b.endemism)tags.push('<span class="bird-tag endemic">'+escapeHTML(b.endemism)+'</span>');
 if(b.protectedStatusTW)tags.push('<span class="bird-tag protected">保育類</span>');
 if(b.family)tags.push('<span class="bird-tag">'+escapeHTML(b.family)+'</span>');
 const meta=source==='TBN'?'台灣物種名錄':'全球鳥類資料';
 const link=b.sourceUrl||('https://www.inaturalist.org/taxa/'+Number(b.id));
 return '<article class="bird-card library-card">'+image+credit+'<div class="bird-card-body"><div class="bird-card-meta"><span>'+meta+'</span><span class="source-dot '+(source==='TBN'?'tbn':'inat')+'">'+source+'</span></div><h3>'+name+'</h3><em>'+scientific+'</em><div class="bird-tags">'+tags.join('')+'</div><p class="bird-card-taxonomy">'+escapeHTML([b.order,b.family].filter(Boolean).join(' · ')||b.rank||'鳥類')+'</p><div class="bird-card-actions"><button class="btn btn-outline bird-detail" data-source="'+source+'" data-bird="'+encodeURIComponent(JSON.stringify(b))+'">物種資訊</button><button class="btn btn-outline bird-card-sound" type="button" data-name="'+name+'" data-scientific="'+scientific+'">▶ 播放叫聲</button><a href="'+escapeHTML(link)+'" target="_blank" rel="noopener">原始資料 ↗</a></div><div class="bird-card-audio" aria-live="polite"></div></div></article>';
}
function renderBirdDetails(b,source){
 const fields=[['學名',b.scientificName||b.name],['分類目',b.order],['科',b.family],['屬',b.genus],['特有性',b.endemism],['原生性',b.nativeness],['台灣保育類',b.protectedStatusTW],['台灣紅皮書',b.categoryRedlistTW],['IUCN 紅皮書',b.categoryIUCN]].filter(x=>x[1]);
 const rows=fields.map(x=>'<div class="detail-row"><span>'+escapeHTML(x[0])+'</span><b>'+escapeHTML(x[1])+'</b></div>').join('');
 const url=b.sourceUrl||('https://www.inaturalist.org/taxa/'+Number(b.id));
 const birdName=b.name||b.preferred_common_name||b.scientificName||'鳥類物種';
 showModal('<div class="bird-detail-modal"><span class="eyebrow dark">BIRDSCOPE SPECIES PROFILE</span><h2>'+escapeHTML(birdName)+'</h2><p class="species-latin">'+escapeHTML(b.scientificName||b.name||'')+'</p><div class="detail-table">'+(rows||'<p>此來源未提供更多分類欄位。</p>')+'</div><p class="muted small">資料來源：'+(source==='TBN'?'TBN 台灣生物多樣性網絡':'iNaturalist')+'。物種鑑定及保育狀態請以原始資料庫最新資訊為準。</p><div class="bird-detail-actions"><a class="btn btn-outline" href="'+escapeHTML(url)+'" target="_blank" rel="noopener">查看原始物種頁面 ↗</a><button class="btn btn-primary" id="askAboutBird">詢問 AI 這種鳥</button></div></div>');
 const ask=$('#askAboutBird');if(ask)ask.onclick=()=>{window.BirdScopeAssistant?.setContext(birdName,'物種資料：'+(b.scientificName||'')+'；分類：'+(b.order||'')+'；科：'+(b.family||''));window.BirdScopeAssistant?.open();$('#closeModal')?.click();};
}
function bindBirdDetailButtons(){
 $('.bird-detail').forEach(btn=>btn.onclick=()=>{try{renderBirdDetails(JSON.parse(decodeURIComponent(btn.dataset.bird)),btn.dataset.source)}catch(e){toast('無法開啟物種資料')}});
}
document.addEventListener('click',async e=>{
 const btn=e.target.closest('.bird-card-sound');if(!btn)return;
 const card=btn.closest('.bird-card'),host=card?.querySelector('.bird-card-audio');if(!host)return;
 if(btn.dataset.loading==='1')return;
 btn.dataset.loading='1';btn.disabled=true;btn.textContent='搜尋中…';
 host.innerHTML='<p class="muted small">正在載入這種鳥的叫聲…</p>';
 try{
  const params=new URLSearchParams({q:btn.dataset.name||'',scientificName:btn.dataset.scientific||''});
  const response=await fetch(WORKER+'/api/bird-calls?'+params.toString(),{headers:{'Accept':'application/json'}});
  const data=await response.json();if(!response.ok)throw new Error(data.error||'鳥鳴暫時無法載入');
  const recordings=data.recordings||[];
  if(!recordings.length){host.innerHTML='<p class="muted small">目前沒有找到這個物種的公開鳥鳴。</p>';return}
  host.innerHTML=recordings.slice(0,2).map(r=>{
   const audio=String(r.audioUrl||'').startsWith('https://')?r.audioUrl:'';
   return '<div class="bird-card-audio-item"><audio controls preload="none" src="'+escapeHTML(audio)+'" style="width:100%"></audio><small>'+escapeHTML([r.type,r.country,r.location,r.recordist].filter(Boolean).join(' · '))+'</small></div>';
  }).join('');
 }catch(error){host.innerHTML='<p class="muted small">'+escapeHTML(error.message)+'</p>'}
 finally{btn.dataset.loading='0';btn.disabled=false;btn.textContent='▶ 播放叫聲'}
});

// TBN 名錄本身沒有照片欄位；以學名向 iNaturalist 查找同一物種的代表照。
// 僅接受學名完全相符的結果，避免把近似種照片錯配到圖鑑卡。
const BIRD_PHOTO_CACHE='birdscope_species_photo_cache_v1';
function readBirdPhotoCache(){try{return JSON.parse(localStorage.getItem(BIRD_PHOTO_CACHE)||'{}')}catch(_){return {}}}
let birdPhotoObserver=null,birdPhotoQueue=[],birdPhotoActive=0;
function hydrateBirdCardPhotos(){
 const nodes=$$('.bird-art-photo[data-scientific]');
 if(!nodes.length)return;
 if(!birdPhotoObserver&&'IntersectionObserver'in window){
  birdPhotoObserver=new IntersectionObserver(entries=>{
   entries.forEach(entry=>{
    if(!entry.isIntersecting)return;
    birdPhotoObserver.unobserve(entry.target);
    birdPhotoQueue.push(entry.target);
   });
   processBirdPhotoQueue();
  },{rootMargin:'260px 0px'});
 }
 nodes.forEach(node=>{
  if(node.dataset.photoObserved||node.dataset.photoLoaded)return;
  node.dataset.photoObserved='true';
  if(birdPhotoObserver)birdPhotoObserver.observe(node);
  else birdPhotoQueue.push(node);
 });
 processBirdPhotoQueue();
}
async function processBirdPhotoQueue(){
 while(birdPhotoActive<4&&birdPhotoQueue.length){
  const node=birdPhotoQueue.shift();
  if(!node?.isConnected)continue;
  birdPhotoActive++;
  loadOneBirdPhoto(node).finally(()=>{birdPhotoActive--;processBirdPhotoQueue()});
 }
}
async function loadOneBirdPhoto(node){
 const scientific=node.dataset.scientific;
 if(!scientific){
  node.dataset.photoLoaded='true';node.classList.add('bird-art-unavailable');
  const label=node.querySelector('small');if(label)label.textContent='尚無學名，暫時無法配對照片';
  return;
 }
 const cache=readBirdPhotoCache();
 let photoInfo=cache[scientific];
 if(photoInfo===undefined){
  try{
   const url='https://api.inaturalist.org/v1/taxa?taxon_id=3&rank=species&per_page=5&q='+encodeURIComponent(scientific);
   const response=await fetch(url,{headers:{'Accept':'application/json'}});
   if(!response.ok)throw new Error('photo lookup failed');
   const data=await response.json();
   const taxon=(data.results||[]).find(item=>String(item.name||'').toLowerCase()===scientific.toLowerCase());
   photoInfo=taxon?.default_photo?{
    url:taxon.default_photo.medium_url||taxon.default_photo.square_url||'',
    attribution:taxon.default_photo.attribution||''
   }:{url:'',attribution:''};
   cache[scientific]=photoInfo;
   try{localStorage.setItem(BIRD_PHOTO_CACHE,JSON.stringify(cache))}catch(_){}
  }catch(_){photoInfo={url:'',attribution:''}}
 }
 if(!node.isConnected)return;
 node.dataset.photoLoaded='true';
 const photoUrl=typeof photoInfo==='string'?photoInfo:(photoInfo?.url||'');
 if(!photoUrl){
  node.classList.add('bird-art-unavailable');
  const small=node.querySelector('small');if(small)small.textContent='目前沒有可用的代表照片';
  return;
 }
 const card=node.closest('.bird-card');
 const img=document.createElement('img');
 img.src=photoUrl;img.alt=card?.querySelector('h3')?.textContent||'鳥類照片';
 img.loading='lazy';img.className='bird-card-photo';img.referrerPolicy='no-referrer';
 img.onerror=()=>{
  const label=node.querySelector('small');if(label)label.textContent='照片載入失敗';
  node.classList.add('bird-art-unavailable');img.replaceWith(node);
 };
 node.replaceWith(img);
 if(card&&!card.querySelector('.photo-credit')){
  const credit=document.createElement('div');credit.className='photo-credit';
  const attribution=typeof photoInfo==='object'?(photoInfo.attribution||''):'';
  credit.textContent=attribution?'照片來源：iNaturalist · '+attribution:'照片來源：iNaturalist（依原始照片授權）';
  img.insertAdjacentElement('afterend',credit);
 }
}
function renderBirdLibrary(){
 const host=$('#birdResults');if(!host)return;
 if(birdLibraryState.query){
  const taiwan=birdFilter(birdLibraryState.taiwan).map(b=>birdCard(b,'TBN')).join('');
  const global=birdLibraryState.global.map(b=>birdCard(b,'iNat')).join('');
  host.innerHTML='<div class="library-section"><div class="library-section-head"><div><span class="eyebrow dark">TAIWAN SPECIES INDEX</span><h2>🇹🇼 台灣鳥類資料</h2></div><span class="tiny-label">'+birdLibraryState.taiwan.length+' 筆結果</span></div><div class="bird-grid">'+(taiwan||'<div class="empty-card">TBN 沒有找到符合的台灣鳥種。</div>')+'</div></div><div class="library-section"><div class="library-section-head"><div><span class="eyebrow dark">GLOBAL SPECIES INDEX</span><h2>全球鳥類資料</h2></div><span class="tiny-label">iNaturalist</span></div><div class="bird-grid">'+(global||'<div class="empty-card">全球資料庫沒有找到符合的鳥種。</div>')+'</div></div>';
  bindBirdDetailButtons();hydrateBirdCardPhotos();return;
 }
 const soundPriority=['白頭翁','麻雀','綠繡眼','夜鷺','小白鷺','大白鷺','珠頸斑鳩','家燕','喜鵲','臺灣藍鵲','台灣藍鵲','紅嘴黑鵯','烏頭翁','五色鳥','翠鳥','黃頭鷺','蒼鷺','黑冠麻鷺','大冠鷲','樹鵲'];
 const soundRank=name=>{const i=soundPriority.indexOf(String(name||''));return i<0?999:i};
 const filtered=birdFilter(birdLibraryState.taiwan).slice().sort((a,b)=>soundRank(a.name)-soundRank(b.name));
 const shown=filtered.slice(0,birdLibraryState.page*24);
 const global=birdLibraryState.filter==='all'?birdLibraryState.global.slice(0,birdLibraryState.globalPage*24):[];
 const count=birdLibraryState.taiwan.length;
 const filterLabel=({all:'全部鳥類',endemic:'台灣特有種',protected:'保育類',raptor:'猛禽',water:'水鳥',songbird:'鳴禽',owl:'夜行性鳥類'})[birdLibraryState.filter];
 host.innerHTML='<div class="library-summary"><div><b>'+filterLabel+'</b><p>台灣鳥類名錄 · TBN API v2.6</p></div><strong>'+filtered.length.toLocaleString('zh-TW')+' <small>種符合</small></strong></div><div class="bird-grid">'+(shown.map(b=>birdCard(b,'TBN')).join('')||'<div class="empty-card">此分類目前沒有符合的台灣鳥種。</div>')+'</div>'+(shown.length<filtered.length?'<div class="library-more"><button class="btn btn-outline" id="moreTaiwanBirds">載入更多台灣鳥種</button></div>':'')+(birdLibraryState.filter==='all'?'<div class="library-section"><div class="library-section-head"><div><span class="eyebrow dark">GLOBAL DISCOVERY</span><h2>全球熱門鳥種</h2><p>依 iNaturalist 物種觀察熱度整理</p></div><span class="tiny-label">iNaturalist</span></div><div class="bird-grid">'+(global.map(b=>birdCard(b,'iNat')).join('')||'<div class="empty-card">全球鳥類資料暫時無法載入。</div>')+'</div>'+(birdLibraryState.global.length>=birdLibraryState.globalPage*24?'<div class="library-more"><button class="btn btn-outline" id="moreGlobalBirds">載入更多全球鳥種</button></div>':'')+'</div>':'');
 const moreTW=$('#moreTaiwanBirds');if(moreTW)moreTW.onclick=()=>{birdLibraryState.page++;renderBirdLibrary()};
 const moreGlobal=$('#moreGlobalBirds');if(moreGlobal)moreGlobal.onclick=async()=>{birdLibraryState.globalPage++;try{await loadGlobalBirds(false);renderBirdLibrary()}catch(e){birdLibraryState.globalPage--;toast(e.message)}};
 bindBirdDetailButtons();hydrateBirdCardPhotos();
}
async function loadTaiwanBirds(){
 const r=await fetch(WORKER+'/api/taiwan/birds',{headers:{'Accept':'application/json'}});
 const d=await r.json();if(!r.ok)throw Error(d.error||'TBN 鳥類清單載入失敗');
 birdLibraryState.taiwan=d.results||[];
}
async function loadGlobalBirds(reset){
 if(reset){birdLibraryState.global=[];birdLibraryState.globalPage=1;}
 const page=birdLibraryState.globalPage;
 const url='https://api.inaturalist.org/v1/taxa?taxon_id=3&rank=species&per_page=24&page='+page+'&order_by=observations_count&order=desc';
 const r=await fetch(url,{headers:{'Accept':'application/json'}});if(!r.ok)throw Error('iNaturalist 全球鳥類資料暫時無法連線');
 const d=await r.json();
 const rows=(d.results||[]).map(x=>({id:x.id,name:x.preferred_common_name||x.name,scientificName:x.name,photo:x.default_photo?.medium_url||x.default_photo?.square_url||'',family:x.ancestors?.slice(-1)?.[0]?.name||'',sourceUrl:'https://www.inaturalist.org/taxa/'+x.id,attribution:x.default_photo?.attribution||''}));
 birdLibraryState.global=reset?rows:birdLibraryState.global.concat(rows);
}
async function searchBirds(q){
 const query=(q||'').trim();birdLibraryState.query=query;birdLibraryState.page=1;
 const host=$('#birdResults');if(!host)return;
 host.innerHTML='<div class="empty-card"><span class="loading-mark" aria-hidden="true"></span><br>正在整理台灣與全球鳥類資料……</div>';
 try{
  if(query){
   const jobs=[fetch(WORKER+'/api/taiwan/species?q='+encodeURIComponent(query)).then(async r=>{const d=await r.json();if(!r.ok)throw Error(d.error||'TBN 查詢失敗');return d;}),fetch('https://api.inaturalist.org/v1/taxa/autocomplete?q='+encodeURIComponent(query)+'&taxon_id=3&rank=species&per_page=24').then(async r=>{if(!r.ok)throw Error('iNaturalist 查詢失敗');return r.json();})];
   const settled=await Promise.allSettled(jobs);
   const td=settled[0].status==='fulfilled'?settled[0].value:null;
   birdLibraryState.taiwan=(td?.results||[]).filter(b=>b.rank==='種');
   const gd=settled[1].status==='fulfilled'?settled[1].value:null;
   birdLibraryState.global=(gd?.results||[]).map(x=>({id:x.id,name:x.preferred_common_name||x.name,scientificName:x.name,photo:x.default_photo?.medium_url||x.default_photo?.square_url||'',attribution:x.default_photo?.attribution||'',sourceUrl:'https://www.inaturalist.org/taxa/'+x.id}));
   if(!td&&!gd)throw Error('台灣與全球鳥類資料庫目前都無法連線');
  }else{
   const outcomes=await Promise.allSettled([loadTaiwanBirds(),loadGlobalBirds(true)]);birdLibraryState.loaded=outcomes.some(x=>x.status==='fulfilled');if(!birdLibraryState.loaded)throw Error('台灣與全球鳥類資料庫目前都無法連線');if(outcomes[0].status==='rejected')birdLibraryState.taiwan=[];if(outcomes[1].status==='rejected')birdLibraryState.global=[];
  }
  renderBirdLibrary();
 }catch(e){host.innerHTML='<div class="empty-card">'+escapeHTML(e.message)+'<br><button class="btn btn-outline" id="retryBirdSearch" style="margin-top:12px">重新載入</button></div>';$('#retryBirdSearch')?.addEventListener('click',()=>searchBirds(query));}
}
if($('#searchBirds'))$('#searchBirds').onclick=()=>searchBirds($('#birdSearch').value);
if($('#birdSearch'))$('#birdSearch').addEventListener('keydown',e=>{if(e.key==='Enter')searchBirds($('#birdSearch').value)});
$$('[data-filter]').forEach(b=>b.onclick=()=>{$$('[data-filter]').forEach(x=>x.classList.remove('active'));b.classList.add('active');birdLibraryState.filter=b.dataset.filter;birdLibraryState.page=1;if(birdLibraryState.loaded&&!birdLibraryState.query)renderBirdLibrary();else searchBirds($('#birdSearch')?.value||'')});

if($('#dropzone')){
 $('#dropzone').onclick=e=>{if(e.target.id==='birdImage')return;$('#birdImage').click()};
 $('#birdImage').onchange=e=>{const file=e.target.files?.[0];if(file)setImage(file);e.target.value='';};
}
function setImage(file){
 if(!file)return;
 if(!file.type.startsWith('image/'))return toast('請選擇圖片檔案');
 if(file.size>8*1024*1024)return toast('圖片請小於 8MB');
 selectedImage=file;
 const preview=$('#imagePreview');
 if(preview.dataset.objectUrl)URL.revokeObjectURL(preview.dataset.objectUrl);
 preview.dataset.objectUrl=URL.createObjectURL(file);
 preview.src=preview.dataset.objectUrl;
 preview.classList.remove('hidden');
 $('#uploadPrompt').classList.add('hidden');
 $('#runIdentify').disabled=false;
 $('#aiStatus').textContent='照片已載入';
 $('#identifyResult').innerHTML='<div class="result-placeholder">照片已載入，按下辨識即可查看結果。</div>';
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

const TW_BIRD_DICT=[["Pycnonotus sinensis", "白頭翁", "Light-vented Bulbul", "鵯科"], ["Pycnonotus taivanus", "烏頭翁", "Styan's Bulbul", "鵯科"], ["Hypsipetes leucocephalus", "紅嘴黑鵯", "Black Bulbul", "鵯科"], ["Passer montanus", "麻雀", "Eurasian Tree Sparrow", "麻雀科"], ["Zosterops simplex", "綠繡眼", "Swinhoe's White-eye", "繡眼科"], ["Zosterops japonicus", "日本綠繡眼", "Japanese White-eye", "繡眼科"], ["Psilopogon nuchalis", "五色鳥", "Taiwan Barbet", "鬚鴷科"], ["Urocissa caerulea", "臺灣藍鵲", "Taiwan Blue Magpie", "鴉科"], ["Pica serica", "喜鵲", "Oriental Magpie", "鴉科"], ["Pica pica", "喜鵲", "Eurasian Magpie", "鴉科"], ["Dendrocitta formosae", "樹鵲", "Gray Treepie", "鴉科"], ["Gorsachius melanolophus", "黑冠麻鷺", "Malayan Night Heron", "鷺科"], ["Nycticorax nycticorax", "夜鷺", "Black-crowned Night Heron", "鷺科"], ["Egretta garzetta", "小白鷺", "Little Egret", "鷺科"], ["Ardea alba", "大白鷺", "Great Egret", "鷺科"], ["Ardea cinerea", "蒼鷺", "Grey Heron", "鷺科"], ["Bubulcus ibis", "黃頭鷺", "Cattle Egret", "鷺科"], ["Alcedo atthis", "翠鳥", "Common Kingfisher", "翠鳥科"], ["Spilornis cheela", "大冠鷲", "Crested Serpent Eagle", "鷹科"], ["Pernis ptilorhynchus", "東方蜂鷹", "Oriental Honey Buzzard", "鷹科"], ["Hirundo rustica", "家燕", "Barn Swallow", "燕科"], ["Streptopelia orientalis", "金背鳩", "Oriental Turtle Dove", "鳩鴿科"], ["Spilopelia chinensis", "珠頸斑鳩", "Spotted Dove", "鳩鴿科"], ["Columba livia", "野鴿", "Rock Dove", "鳩鴿科"], ["Acridotheres cristatellus", "八哥", "Crested Myna", "椋鳥科"], ["Acridotheres javanicus", "白尾八哥", "Javan Myna", "椋鳥科"], ["Gracupica nigricollis", "黑領椋鳥", "Black-collared Starling", "椋鳥科"], ["Pycnonotus jocosus", "紅耳鵯", "Red-whiskered Bulbul", "鵯科"], ["Copsychus saularis", "鵲鴝", "Oriental Magpie-Robin", "鶲科"], ["Phoenicurus auroreus", "北紅尾鴝", "Daurian Redstart", "鶲科"], ["Orthotomus sutorius", "長尾縫葉鶯", "Common Tailorbird", "扇尾鶯科"], ["Cyanopica cyanus", "灰喜鵲", "Azure-winged Magpie", "鴉科"], ["Corvus macrorhynchos", "巨嘴鴉", "Large-billed Crow", "鴉科"], ["Gallinula chloropus", "紅冠水雞", "Common Moorhen", "秧雞科"], ["Amaurornis phoenicurus", "白腹秧雞", "White-breasted Waterhen", "秧雞科"], ["Tachybaptus ruficollis", "小鸊鷉", "Little Grebe", "鸊鷉科"], ["Phalacrocorax carbo", "鸕鶿", "Great Cormorant", "鸕鷀科"], ["Anas platyrhynchos", "綠頭鴨", "Mallard", "鴨科"], ["Halcyon smyrnensis", "白胸翡翠", "White-throated Kingfisher", "翠鳥科"], ["Garrulax canorus", "畫眉", "Hwamei", "噪眉科"], ["Pomatorhinus erythrocnemis", "山紅頭", "Taiwan Scimitar Babbler", "噪眉科"], ["Parus minor", "臺灣青背山雀", "Japanese Tit", "山雀科"], ["Cyanocitta cristata", "藍松鴉", "Blue Jay", "鴉科"], ["Cyanocitta stelleri", "冠藍鴉", "Steller's Jay", "鴉科"], ["Turdus merula", "烏鶇", "Eurasian Blackbird", "鶇科"], ["Erithacus rubecula", "歐亞知更鳥", "European Robin", "鶲科"], ["Cardinalis cardinalis", "北美紅雀", "Northern Cardinal", "美洲雀科"], ["Haliaeetus leucocephalus", "白頭海鵰", "Bald Eagle", "鷹科"], ["Phoenicopterus roseus", "大紅鸛", "Greater Flamingo", "紅鸛科"], ["Pavo cristatus", "藍孔雀", "Indian Peafowl", "雉科"], ["Cygnus olor", "疣鼻天鵝", "Mute Swan", "鴨科"], ["Strix aluco", "灰林鴞", "Tawny Owl", "鴟鴞科"], ["Otus lettia", "領角鴞", "Collared Scops Owl", "鴟鴞科"], ["Aquila chrysaetos", "金鵰", "Golden Eagle", "鷹科"]];
const TW_BY_SCI={},TW_BY_EN={};TW_BIRD_DICT.forEach(([sci,zh,en,fam])=>{const o={zh,en,sci,fam};TW_BY_SCI[sci.toLowerCase()]=o;TW_BY_EN[en.toLowerCase()]=o});
// AI 鳥類照片辨識：固定使用已部署的 Cloudflare Worker
function birdCandidateNames(candidate){
 const raw=String(candidate.chineseName||candidate.chinese||candidate.commonName||candidate.name||candidate.scientificName||'').trim();
 const key=raw.toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ');
 const aliases={
  "steller's jay":{zh:'冠藍鴉',scientific:'Cyanocitta stelleri'},
  "steller’s jay":{zh:'冠藍鴉',scientific:'Cyanocitta stelleri'},
  "magpie":{zh:'鵲類（種類待確認）',scientific:'',scientificLabel:'分類器只回傳 Magpie，尚未細分物種'},
  "magpies":{zh:'鵲類（種類待確認）',scientific:'',scientificLabel:'分類器只回傳 Magpie，尚未細分物種'},
  "taiwan blue magpie":{zh:'臺灣藍鵲',scientific:'Urocissa caerulea'},
  "formosan blue magpie":{zh:'臺灣藍鵲',scientific:'Urocissa caerulea'},
  "formosan magpie":{zh:'臺灣藍鵲',scientific:'Urocissa caerulea'},
  "oriental magpie":{zh:'喜鵲',scientific:'Pica serica'},
  "azure-winged magpie":{zh:'灰喜鵲',scientific:'Cyanopica cyanus'},
  "gray treepie":{zh:'樹鵲',scientific:'Dendrocitta formosae'},
  "blue magpie":{zh:'藍鵲類（種類待確認）',scientific:'',scientificLabel:'此名稱未細分到單一物種'},
  "bluebird":{zh:'藍鳥類（種類待確認）',scientific:'',scientificLabel:'此名稱未細分到單一物種'},
  "blue jay":{zh:'藍松鴉',scientific:'Cyanocitta cristata'},
  "green jay":{zh:'綠松鴉',scientific:'Cyanocorax yncas'},
  "toucan":{zh:'巨嘴鳥類（未細分物種）',scientific:'',scientificLabel:'分類器只辨識到巨嘴鳥類群，尚未細分物種'},
  "parakeet":{zh:'長尾鸚鵡類（未細分物種）',scientific:'',scientificLabel:'分類器只辨識到長尾鸚鵡類群，尚未細分物種'},
  "hornbill":{zh:'犀鳥類（未細分物種）',scientific:'',scientificLabel:'分類器只辨識到犀鳥類群，尚未細分物種'},
  "lesser adjutant":{zh:'小副䴉',scientific:'Leptoptilos javanicus'},
  "maleo":{zh:'馬來冢雉',scientific:'Macrocephalon maleo'}
 };
 const alias=aliases[key]||{};
 const dict=TW_BY_SCI[String(candidate.scientificName||candidate.scientific||'').toLowerCase()]||TW_BY_EN[key]||TW_BY_EN[String(candidate.englishName||'').toLowerCase()]||null;
 if(dict&&!alias.zh){alias.zh=dict.zh;alias.scientific=dict.sci;alias.family=dict.fam;alias.en=dict.en}
 const chinese=(dict&&dict.zh)||(hasChinese(raw)?raw:(candidate.chineseName||candidate.chinese||alias.zh||'中文名待確認'));
 return {
  chinese,
  english:candidate.englishName||(dict&&dict.en)||(hasChinese(raw)?'':(candidate.commonName||candidate.name||'')),
  family:(dict&&dict.fam)||'',
  scientific:candidate.scientificName||candidate.scientific||alias.scientific||'',
  scientificLabel:alias.scientificLabel||''
 };
}
function leadBadges(first,cls,vis){
 const sc=first.score!=null&&first.score!==''?(Number(first.score)<=1?Number(first.score)*100:Number(first.score)):null;
 const same=vis.some(v=>v.scientific&&first.scientific&&v.scientific.toLowerCase()===first.scientific.toLowerCase());
 const level=sc===null?'':sc>=80?'<span class="lead-badge hi">把握度高</span>':sc>=50?'<span class="lead-badge mid">把握度中等</span>':'<span class="lead-badge lo">把握度偏低，建議多拍幾角度</span>';
 return '<div class="lead-badges">'+(sc!==null?'<span class="lead-badge pct">'+sc.toFixed(0)+'%</span>':'')+level+(same?'<span class="lead-badge ok">兩套 AI 看法一致</span>':'')+(first.family?'<span class="lead-badge fam">'+escapeHTML(first.family)+'</span>':'')+'</div>';
}
function hasChinese(value){return /[\u4e00-\u9fff]/.test(String(value||''));}
function readableVisionText(value){
 if(typeof value==='string'){
  const text=value.trim();
  if(!text||text==='{}'||text==='[]'||text==='null')return '';
  return text;
 }
 if(value&&typeof value==='object'){
  for(const key of ['answer','caption','response','output_text','text']){
   if(typeof value[key]==='string'&&value[key].trim())return value[key].trim();
  }
 }
 return '';
}
function isVisionInstructionEcho(value){
 const s=String(value||'').toLowerCase();
 const phrases=['若有鳥','請用繁體中文描述','鳥的數量','相對大小','主要羽色','嘴形','姿勢和背景','若看不清楚','請明確說看不清楚','不要重述問題','只描述你實際看見','describe the number of birds','relative size','main plumage colors','bill shape','pose and background','if it is unclear'];
 return phrases.filter(p=>s.includes(p.toLowerCase())).length>=2;
}
async function ensureTraditionalChineseObservation(value){
 const source=readableVisionText(value);
 if(!source||isVisionInstructionEcho(source))return '';
 const lang=window.BirdScopeI18n?.getLanguage()==='en'?'en':'zh-Hant';
 const cjk=(source.match(/[一-鿿]/g)||[]).length;
 const latin=(source.match(/[A-Za-z]{3,}/g)||[]).length;
 if(lang==='zh-Hant'&&cjk>=8&&cjk>=latin*.45)return source;
 if(lang==='en'&&latin>=8&&latin>=cjk*.45)return source;
 try{
  const instruction=lang==='en'
   ?'Translate and carefully organize the following bird photo observation into natural English. Preserve bird common names in both English and Traditional Chinese when known, scientific names, numbers, and visible details. Do not add facts not present in the source. Output only the English observation.'
   :'請將以下鳥類照片觀察內容忠實整理並翻譯成自然的繁體中文。保留鳥類英文俗名、中文俗名、學名、數字與可觀察到的細節；不要新增原文沒有的資訊，不要加開場白，只輸出繁體中文觀察內容。';
  const response=await fetch(WORKER+'/api/chat',{
   method:'POST',
   headers:{'Content-Type':'application/json'},
   body:JSON.stringify({message:instruction+'\n\n'+source.slice(0,3500)})
  });
  if(!response.ok)return '';
  const data=await response.json();
  const translated=String(data.answer||'').trim();
  if(!translated||isVisionInstructionEcho(translated))return '';
  return lang==='en'?((translated.match(/[A-Za-z]{3,}/g)||[]).length>5?translated:''):(hasChinese(translated)?translated:'');
 }catch(error){
  console.warn('Photo observation language normalization skipped:',error);
  return '';
 }
}
if($('#runIdentify'))$('#runIdentify').onclick=async()=>{
 if(!selectedImage)return toast('請先選擇鳥類照片');
 const btn=$('#runIdentify');
 btn.disabled=true;btn.textContent='正在辨識…';
 $('#aiStatus').textContent='分析中';
 $('#identifyResult').innerHTML='<div class="result-placeholder"><span class="analysis-spinner" aria-hidden="true"></span><b>正在分析照片</b><p>請稍候，正在比對鳥類外觀與可能物種。</p></div>';
 try{
  /* BioCLIP 瀏覽器本地辨識優先，失敗或逾時退回原後端流程 */
  if(window.BirdScopeBioCLIP){
   try{
    const bioResult=await Promise.race([
     window.BirdScopeBioCLIP.identify(selectedImage,(received,total)=>{
      const pct=total?Math.round(received/total*100):0;
      $('#identifyResult').innerHTML='<div class="result-placeholder"><span class="analysis-spinner" aria-hidden="true"></span><b>首次使用需下載辨識模型</b><p>已下載 '+(received/1048576).toFixed(1)+' MB'+(total?' / '+(total/1048576).toFixed(1)+' MB（'+pct+'%）':'')+'，下載後會快取在瀏覽器，之後辨識在本機進行、照片不需上傳。</p></div>';
     },true),
     new Promise((_,reject)=>setTimeout(()=>reject(new Error('BioCLIP timeout')),180000))
    ]);
    const enriched=bioResult.candidates.map(c=>({chinese:c.chinese,scientific:c.scientific,english:'',score:c.score,nearbyCount:c.nearbyCount}));
    const first=enriched[0]||null;
    if(first&&first.score<0.5){$('#identifyResult').innerHTML='<div class="result-placeholder"><b>這張看不出有真實的鳥</b><p>辨識信心太低，可能是非鳥照片或鳥體太模糊，就不硬猜鳥種了。請換一張能清楚看見鳥的照片再試一次。</p></div>';$('#aiStatus').textContent='分析完成';return;}    
    if(first){
     const speciesGuess=first.chinese;
     const detail='BioCLIP 本地辨識候選（台灣鳥種 824 種範圍）：'+enriched.map(c=>c.chinese+' / '+c.scientific+'（信心 '+Math.round(c.score*100)+'%）').join('；')+(bioResult.gpsWeighted?'；已依附近 iNaturalist 觀察紀錄加權':'')+'。辨識結果是查證線索，請對照圖鑑特徵確認。';
     localStorage.setItem('birdscope_last_identification',JSON.stringify({
      species:speciesGuess,scientific:first.scientific||'',detail,location:$('#identifyLocation').value||'',confirmed:false,candidates:enriched,visualCandidates:[]
     }));
     $('#identifyResult').innerHTML=
      '<div class="identify-lead"><span class="identify-lead-label">AI 最可能辨識結果 · BioCLIP 本地辨識</span><h3>'+escapeHTML(first.chinese)+'</h3>'+
      '<p class="identify-lead-scientific">'+escapeHTML(first.scientific)+'</p>'+
      '<p>信心 '+Math.round(first.score*100)+'%'+(bioResult.gpsWeighted?' · 已依附近紀錄加權':'')+'</p></div>'+
      (bioResult.lowConfidence?'<section class="vision-summary"><h4>這張不太確定</h4><p>信心偏低，建議換個角度、拍清楚全身與頭部特徵再試一次，或點圖鑑對照下方候選自己查證。</p></section>':'')+
      (enriched.length>1?'<section class="candidate-panel candidate-panel-clean"><div class="candidate-heading"><b>其他可能物種</b><span>查證線索，不是保證答案</span></div>'+
       enriched.slice(1).map((c,i)=>'<div class="candidate-row"><span class="candidate-rank">'+(i+2)+'</span><div class="candidate-name"><b>'+escapeHTML(c.chinese)+'</b><em>'+escapeHTML(c.scientific)+'</em><small>信心 '+Math.round(c.score*100)+'%'+(c.nearbyCount?' · 附近紀錄 '+c.nearbyCount+' 筆':'')+'</small></div></div>').join('')+'</section>':'')+
      '<div class="identify-actions"><button class="btn btn-outline" id="saveIdentified">帶入觀察紀錄</button><button class="btn btn-outline" id="playIdentifiedCall">搜尋牠的鳥鳴</button><button class="btn btn-primary" id="discussIdentified">詢問 AI 鳥類助理</button></div>';
     $('#playIdentifiedCall').onclick=()=>{go('sound');searchBirdCalls(speciesGuess,first.scientific||'');};
     $('#discussIdentified').onclick=()=>{window.BirdScopeAssistant?.setContext(speciesGuess,detail);window.BirdScopeAssistant?.open();};
     $('#saveIdentified').onclick=()=>{
      $('#recSpecies').value=speciesGuess;
      $('#recScientific').value=first.scientific||'';
      $('#recPlace').value=$('#identifyLocation').value||localStorage.getItem(SITE)||'待補地點';
      $('#recNotes').value='AI 照片辨識結果：'+detail.slice(0,1200);
      go('records');
     };
     $('#aiStatus').textContent='分析完成';
     return;
    }
   }catch(bioError){
    console.warn('BioCLIP local identify failed, falling back to worker:',bioError);
    $('#identifyResult').innerHTML='<div class="result-placeholder"><span class="analysis-spinner" aria-hidden="true"></span><b>正在分析照片</b><p>本地模型暫時無法使用，改用線上辨識服務。</p></div>';
   }
  }
  const data=await fileToDataURL(selectedImage);
  const res=await fetch(WORKER+'/api/identify',{
   method:'POST',
   headers:{'Content-Type':'application/json'},
   body:JSON.stringify({image:data,location:$('#identifyLocation').value||(localStorage.getItem(SITE)==='全球模式'?'台灣（全球＋台灣雙重比對）':(localStorage.getItem(SITE)||'台灣'))})
  });
  const responseText=await res.text();
  let json={};
  try{json=responseText?JSON.parse(responseText):{};}catch(parseError){
   console.error('BirdScope API returned non-JSON:',res.status,responseText.slice(0,500));
   throw Error('辨識服務回應格式異常（HTTP '+res.status+'），請稍後再試。');
  }
  if(!res.ok){
   console.error('BirdScope identify API error:',res.status,json);
   const serverMessage=String(json.error||json.message||'').replace(/^Workers AI 辨識服務發生錯誤：/,'');
   throw Error(serverMessage?
    '辨識服務暫時無法完成：'+serverMessage:
    '辨識服務暫時無法完成（HTTP '+res.status+'），請稍後再試。');
  }
  if(json.ok===false)throw Error(String(json.error||'辨識服務暫時無法完成，請稍後再試。'));
  const answer=await ensureTraditionalChineseObservation(json.answer||json.result||json.vision);
  if(json.isBird===false){
   localStorage.removeItem('birdscope_last_identification');
   $('#identifyResult').innerHTML='<div class="result-placeholder"><b>這張照片看起來不是鳥類</b><p>請換一張能清楚看見鳥的照片，再試一次。</p></div>';
   $('#aiStatus').textContent='請換張照片';
   return;
  }
  const candidates=Array.isArray(json.classifier?.candidates)?json.classifier.candidates.slice(0,5):[];
  const classifierEnriched=candidates.map(c=>({...c,...birdCandidateNames(c)})).filter(c=>c.score===null||c.score===undefined||c.score===''||Number(c.score)>0);
  const visualCandidates=Array.isArray(json.visualCandidates)?json.visualCandidates.slice(0,3):[];
  const visualEnriched=visualCandidates.map(c=>({...c,...birdCandidateNames(c)}));
  const seenNames=new Set();
  const enriched=[...visualEnriched,...classifierEnriched].filter(c=>{
   const name=String(c.chinese||'').trim();
   if(!name||name==='中文名待確認'||!hasChinese(name))return false;
   const key=(c.scientific||name).toLowerCase();
   if(seenNames.has(key))return false;
   seenNames.add(key);return true;
  }).slice(0,5);
  const first=enriched[0]||null;
  const speciesGuess=first?.chinese||'待確認鳥種';
  const detail=[
   answer||'本次沒有取得可用的照片觀察描述。',
   enriched.length?'分類器候選：'+enriched.map(c=>[c.chinese,c.english,c.scientific].filter(Boolean).join(' / ')).join('；'):'分類器目前沒有可用候選。',
   visualEnriched.length?'另一視覺模型候選：'+visualEnriched.map(c=>[c.chinese,c.english,c.scientific].filter(Boolean).join(' / ')).join('；'):''
  ].filter(Boolean).join('\n');
  localStorage.setItem('birdscope_last_identification',JSON.stringify({
   species:speciesGuess,scientific:first?.scientific||'',detail,location:$('#identifyLocation').value||'',confirmed:false,candidates:enriched,visualCandidates:visualEnriched
  }));
  const candidateHtml=enriched.length>1?
   '<section class="candidate-panel candidate-panel-clean"><div class="candidate-heading"><b>其他可能物種</b></div>'+
   enriched.slice(1).map((c,i)=>
    '<div class="candidate-row"><span class="candidate-rank">'+(i+2)+'</span><div class="candidate-name"><b>'+escapeHTML(c.chinese)+'</b>'+
    (c.english?'<small>'+escapeHTML(c.english)+'</small>':'')+
    (c.scientific?'<em>'+escapeHTML(c.scientific)+'</em>':'')+
    '</div></div>'
   ).join('')+
   '</section>':'';

  const visualHtml=visualEnriched.length?
   '<section class="candidate-panel visual-candidate-panel"><div class="candidate-heading"><b>另一個 AI 的獨立候選</b><span>Qwen 視覺模型 · 不與分類器分數混算</span></div>'+
   visualEnriched.map((c,i)=>'<div class="candidate-row visual-candidate-row"><span class="candidate-rank">✧</span><div class="candidate-name"><b>'+escapeHTML(c.chinese)+'</b>'+
    (c.english?'<small>'+escapeHTML(c.english)+'</small>':'')+
    (c.scientific?'<em>'+escapeHTML(c.scientific)+'</em>':'')+
    '<small class="visual-taxonomy-status">'+(c.taxonomyVerified?'已對照物種資料庫':(c.taxonomySource||'學名尚待資料庫核對'))+'</small>'+
    '</div><button type="button" class="candidate-select visual-select" data-visual-candidate="'+i+'">選作觀察候選</button></div>').join('')+
   '<p class="candidate-note">這組結果由另一個視覺模型獨立產生；若與上方分類器不同，代表模型意見不一致，不會自動合併成確定答案。</p></section>':'';
  const regionalSuggestions=Array.isArray(json.speciesSuggestions)?json.speciesSuggestions:[];
  const regionalHtml=regionalSuggestions.length?
   '<section class="candidate-panel regional-species-panel"><div class="candidate-heading"><b>台灣地區物種參考</b><span>資料庫參考</span></div>'+
   regionalSuggestions.map((s,i)=>'<div class="regional-species-row"><div><b>'+escapeHTML(s.name)+'</b><small>'+escapeHTML(s.englishName||'')+'</small><small class="candidate-latin">'+escapeHTML(s.scientificName||'')+'</small><p>'+escapeHTML(s.note||'')+'</p><a href="'+escapeHTML(s.sourceUrl||'#')+'" target="_blank" rel="noopener">查閱物種資料 ↗</a></div><button type="button" class="candidate-select regional-select" data-regional-candidate="'+i+'">選作觀察候選</button></div>').join('')+
   '</section>':'';
  const visionHtml=answer?
   '<section class="vision-summary"><h4>照片觀察</h4><p>'+escapeHTML(answer).replace(/\n/g,'<br>')+'</p></section>':'';
  $('#identifyResult').innerHTML=
   (first?'<div class="identify-lead"><span class="identify-lead-label">AI 最可能辨識結果</span><h3>'+escapeHTML(first.chinese)+'</h3>'+
    (first.english?'<p class="identify-lead-english">'+escapeHTML(first.english)+'</p>':'')+
    (first.scientific?'<p class="identify-lead-scientific">'+escapeHTML(first.scientific)+'</p>':'')+'</div>':'')+
   candidateHtml+visionHtml+
   '<div class="identify-actions"><button class="btn btn-outline" id="saveIdentified">帶入觀察紀錄</button><button class="btn btn-outline" id="playIdentifiedCall">搜尋牠的鳥鳴</button><button class="btn btn-primary" id="discussIdentified">詢問 AI 鳥類助理</button></div>';
  $('#playIdentifiedCall').onclick=()=>{
   const saved=JSON.parse(localStorage.getItem('birdscope_last_identification')||'{}');
   go('sound');
   searchBirdCalls(saved.species||speciesGuess,saved.scientific||first?.scientific||'');
  };
  $('#discussIdentified').onclick=()=>{
   const saved=JSON.parse(localStorage.getItem('birdscope_last_identification')||'{}');
   window.BirdScopeAssistant?.setContext(saved.species||speciesGuess,saved.detail||detail);
   window.BirdScopeAssistant?.open();
  };
  $('#saveIdentified').onclick=()=>{
   const saved=JSON.parse(localStorage.getItem('birdscope_last_identification')||'{}');
   $('#recSpecies').value=saved.species||'待確認鳥種';
   $('#recScientific').value=saved.scientific||'';
   $('#recPlace').value=$('#identifyLocation').value||localStorage.getItem(SITE)||'待補地點';
   $('#recNotes').value='AI 照片辨識結果：'+(saved.detail||'').slice(0,1200);
   go('records');
  };
  $('#aiStatus').textContent='分析完成';
 }catch(e){
  const reason=String(e?.message||'未知錯誤');
  $('#identifyResult').innerHTML='<div class="result-placeholder"><span>⚠️</span><b>這次辨識沒有完成</b><p>'+escapeHTML(reason)+'</p><p class="small muted">如果稍後仍無法辨識，請把這段錯誤訊息傳給我們。</p></div>';
  $('#aiStatus').textContent='請重新嘗試';
  console.error('BirdScope identification failed:',e);
 }finally{
  btn.disabled=false;btn.textContent='✧ 開始辨識';
  // On narrow screens the result panel follows the upload form; bring it into view after completion.
  if(window.matchMedia('(max-width: 980px)').matches){
   setTimeout(()=>{
    const panel=document.querySelector('#page-identify .result-panel');
    if(panel)panel.scrollIntoView({behavior:'smooth',block:'start'});
   },80);
  }
 }
};
function initMap(){
 if(map)return;
 if(typeof L==='undefined'){const c=$('#mapCanvas');if(c)c.innerHTML='<div class="empty-card map-offline"><b>地圖暫時載入不了</b><p>需要網路才能載入地圖圖資，請確認連線後重新整理頁面。</p></div>';return}
 map=window.birdscopeMap=L.map('mapCanvas').setView([23.7,121],5);
 L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{
  maxZoom:19,attribution:'&copy; OpenStreetMap contributors'
 }).addTo(map);
 mapLayer=L.layerGroup().addTo(map);
 publicLayer=L.layerGroup();
 renderMapRecords();
 initCampusBirdSpots();
 // 公開鳥類觀察在開啟地圖時自動載入，不再要求使用者另外找按鈕。
 setTimeout(()=>{$("#loadPublicMap")?.click();map.invalidateSize();},180);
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
  const u=`https://api.inaturalist.org/v1/observations?taxon_id=3&lat=${c.lat}&lng=${c.lng}&radius=2&per_page=100&order=desc&order_by=observed_on`;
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
  $('#mapNote').textContent=`已載入 ${d.results?.length||0} 筆地圖中心 2 公里範圍內的公開觀察。資料來源：iNaturalist。`;
  $('#loadPublicMap').classList.add('active');
  $('#showMyRecords').classList.remove('active');
 }catch(e){
  $('#mapNote').textContent='公開資料載入失敗，請稍後重試。';
 }
};

if($('#locateMe'))$('#locateMe').onclick=()=>{
 if(!map)return toast('地圖尚未載入');
 navigator.geolocation?.getCurrentPosition(p=>{
  map.setView([p.coords.latitude,p.coords.longitude],13);
  L.marker([p.coords.latitude,p.coords.longitude]).addTo(map).bindPopup('目前位置').openPopup();
 },()=>toast('無法取得定位，請確認瀏覽器權限'));
};


const CAMPUS_BIRD_SPOTS=[
 {id:'egg',name:'蛋捲廣場',lat:25.1763,lng:121.4484},
 {id:'lantern',name:'宮燈大道',lat:25.1769,lng:121.4474},
 {id:'golden',name:'金雞母周邊',lat:25.1780,lng:121.4490}
];
let campusBirdLayer=null,campusBirdCache={};
function initCampusBirdSpots(){
 if(!map||!window.L||campusBirdLayer)return;
 campusBirdLayer=L.layerGroup().addTo(map);
 CAMPUS_BIRD_SPOTS.forEach(spot=>{
  L.marker([spot.lat,spot.lng]).addTo(campusBirdLayer)
   .bindTooltip('<b>'+String(CAMPUS_BIRD_SPOTS.indexOf(spot)+1).padStart(2,'0')+' '+escapeHTML(spot.name)+'</b>',{permanent:true,direction:'top',offset:[0,-12],className:'campus-spot-label'})
   .bindPopup('<b>'+escapeHTML(spot.name)+'</b><br>淡江校園觀察點<br><button type="button" data-campus-bird-query="'+spot.id+'">查看這裡的鳥況</button>');
 });
 renderCampusBirdCards();
 loadCampusBirdPresence();
}
function renderCampusBirdCards(){
 const host=$('#campusBirdPresence');if(!host)return;
 host.innerHTML=CAMPUS_BIRD_SPOTS.map(spot=>{
  const data=campusBirdCache[spot.id];
  let content='<p class="muted">尚未查詢</p>';
  if(data?.loading)content='<p class="muted">正在查詢附近公開紀錄…</p>';
  else if(data?.error)content='<p class="muted">暫時無法取得資料</p><button class="text-button" data-campus-bird-query="'+spot.id+'">再試一次</button>';
  else if(data?.loaded){
   content=data.total?
    '<p class="campus-presence-status">近期有公開觀察紀錄</p><div class="muted small">近一年 '+data.total+' 筆觀察 · '+data.species.length+' 種鳥</div><ul>'+data.species.slice(0,5).map(s=>'<li>'+escapeHTML(s)+'</li>').join('')+'</ul><small class="muted">最新紀錄：'+escapeHTML(data.latest||'日期未提供')+'</small>':
    '<p class="muted">近一年查無公開觀察紀錄</p><small class="muted">不代表現場沒有鳥，可能只是尚未有人上傳。</small>';
  }
  return '<article class="panel campus-presence-card"><span class="eyebrow dark">FIELD SPOT</span><h3>'+escapeHTML(spot.name)+'</h3>'+content+'<button class="btn btn-outline" data-campus-bird-query="'+spot.id+'">查看這裡的鳥況</button></article>';
 }).join('');
}
async function loadCampusBirdPresence(id){
 const targets=id?CAMPUS_BIRD_SPOTS.filter(s=>s.id===id):CAMPUS_BIRD_SPOTS;
 targets.forEach(s=>campusBirdCache[s.id]={loading:true});
 renderCampusBirdCards();
 await Promise.all(targets.map(async spot=>{
  try{
   const after=new Date(Date.now()-365*24*60*60*1000).toISOString().slice(0,10);
   const url='https://api.inaturalist.org/v1/observations?taxon_id=3&lat='+spot.lat+'&lng='+spot.lng+'&radius=0.3&quality_grade=research&per_page=100&order=desc&order_by=observed_on&observed_on_after='+after;
   const response=await fetch(url);
   if(!response.ok)throw Error('request failed');
   const data=await response.json(),results=data.results||[];
   const names=[...new Set(results.map(o=>o.taxon?.preferred_common_name||o.taxon?.name).filter(Boolean))];
   campusBirdCache[spot.id]={loaded:true,total:Number(data.total_results||results.length),species:names,latest:results.find(o=>o.observed_on)?.observed_on||''};
  }catch(e){campusBirdCache[spot.id]={error:true};}
 }));
 renderCampusBirdCards();
}
$('#refreshCampusBirds')?.addEventListener('click',()=>loadCampusBirdPresence());
$('#campusBirdPresence')?.addEventListener('click',e=>{
 const card=e.target.closest('.campus-presence-card');if(!card)return;
 const idx=[...$('#campusBirdPresence').children].indexOf(card),spot=CAMPUS_BIRD_SPOTS[idx];
 if(spot&&map){map.setView([spot.lat,spot.lng],17,{animate:true});}
 const b=e.target.closest('[data-campus-bird-query]');if(b)loadCampusBirdPresence(b.dataset.campusBirdQuery);
});
$('#mapCanvas')?.addEventListener('click',e=>{
 const b=e.target.closest('[data-campus-bird-query]');if(b)loadCampusBirdPresence(b.dataset.campusBirdQuery);
});

function renderSounds(){
 const host=$('#soundList');
 if(!sounds.length){
  host.className='panel sound-list empty-state';host.textContent='尚無錄音檔。';return;
 }
 host.className='panel sound-list';
 host.innerHTML=sounds.map(s=>`
 <div class="sound-item"><div><b>${escapeHTML(s.place)} · ${escapeHTML(s.type)}</b>
 <small>${escapeHTML(s.date)} · ${escapeHTML(s.notes||'無備註')}</small>
 ${String(s.url||'').startsWith('blob:')?'<audio controls preload="metadata" src="'+s.url+'"></audio>':'<small>此錄音連結已失效，請重新錄製或先下載備份。</small>'}</div>
 <div><a href="${s.url}" download="${escapeHTML(s.filename)}">下載音檔</a>
 <button class="delete-btn" data-sounddel="${s.id}">刪除</button></div></div>`).join('');
 $$('[data-sounddel]').forEach(b=>b.onclick=()=>{
  sounds=sounds.filter(s=>s.id!==b.dataset.sounddel);
  saveSounds();renderSounds();renderHome();toast('已刪除錄音紀錄');
 });
}

async function searchBirdCalls(query, scientificName=''){
 const input=$('#birdCallQuery'),host=$('#birdCallResults'),btn=$('#birdCallSearch');
 const term=String(query||input?.value||'').trim();
 if(!term)return toast('請輸入鳥名或學名');
 if(input)input.value=term;
 if(host)host.innerHTML='<div class="empty-state">正在搜尋真實鳥鳴……</div>';
 if(btn){btn.disabled=true;btn.textContent='搜尋中…'}
 try{
  const params=new URLSearchParams({q:term});
  if(scientificName)params.set('scientificName',scientificName);
  const response=await fetch(WORKER+'/api/bird-calls?'+params.toString(),{headers:{'Accept':'application/json'}});
  const data=await response.json();
  if(!response.ok)throw Error(data.error||'鳥鳴搜尋失敗');
  if(!Array.isArray(data.recordings)||!data.recordings.length){
   host.innerHTML='<div class="empty-state">目前找不到這個鳥種的錄音。可以改用英文俗名或學名搜尋。</div>';
   return;
  }
  host.innerHTML='<div class="muted small">找到 '+Number(data.total||data.recordings.length)+' 筆錄音，顯示前 '+data.recordings.length+' 筆。</div>'+
   data.recordings.map(r=>{
    const safeAudio=String(r.audioUrl||'').startsWith('https://')?r.audioUrl:'';
    const safePage=String(r.pageUrl||'').startsWith('https://')?r.pageUrl:'https://xeno-canto.org/';
    const details=[r.country,r.location,r.date].filter(Boolean).join(' · ');
    return '<article class="bird-call-item" style="padding:14px 0;border-bottom:1px solid #e5ebe6">'+
     '<div style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start"><div><b>'+escapeHTML(r.englishName||r.scientificName||term)+'</b>'+
     '<div class="muted small">'+escapeHTML(r.scientificName||'')+'</div></div><span class="tiny-label">'+escapeHTML(r.type||'鳥鳴')+'</span></div>'+
     (safeAudio?'<audio controls preload="none" style="width:100%;margin:10px 0" src="'+escapeHTML(safeAudio)+'"></audio>':'')+
     '<div class="muted small">'+escapeHTML(details||'地點未提供')+' · '+escapeHTML(r.length||'時長未提供')+' · 音質 '+escapeHTML(r.quality||'未評級')+'</div>'+
     '<div class="muted small">錄音：'+escapeHTML(r.recordist||'未提供')+' · 授權：'+escapeHTML(r.license||'未提供')+'</div>'+
     '<a href="'+escapeHTML(safePage)+'" target="_blank" rel="noopener">查看 Xeno-canto 原始紀錄 ↗</a></article>';
   }).join('');
 }catch(error){
  host.innerHTML='<div class="empty-state">鳥鳴搜尋暫時無法完成：'+escapeHTML(error.message)+'</div>';
 }finally{
  if(btn){btn.disabled=false;btn.textContent='搜尋鳥鳴'}
 }
}
if($('#birdCallSearch'))$('#birdCallSearch').onclick=()=>searchBirdCalls();
if($('#birdCallQuery'))$('#birdCallQuery').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();searchBirdCalls()}});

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
