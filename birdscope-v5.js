(() => {
"use strict";
const WORKER="https://bird.yiwen951127.workers.dev";
const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const orderNames={Accipitriformes:"鷹形目",Anseriformes:"雁形目",Apodiformes:"雨燕目",Caprimulgiformes:"夜鷹目",Charadriiformes:"鴴形目",Ciconiiformes:"鸛形目",Columbiformes:"鴿形目",Coraciiformes:"佛法僧目",Cuculiformes:"杜鵑目",Falconiformes:"隼形目",Galliformes:"雞形目",Gaviiformes:"潛鳥目",Gruiformes:"鶴形目",Passeriformes:"雀形目",Pelecaniformes:"鵜形目",Piciformes:"鴷形目",Podicipediformes:"䴙䴘目",Procellariiformes:"鸌形目",Psittaciformes:"鸚形目",Sphenisciformes:"企鵝目",Strigiformes:"鴞形目",Suliformes:"鰹鳥目"};
const birdGroups={
 raptor:{label:"猛禽",orders:["Accipitriformes","Falconiformes"]},
 water:{label:"水鳥",orders:["Anseriformes","Charadriiformes","Ciconiiformes","Pelecaniformes","Gruiformes","Podicipediformes","Suliformes","Gaviiformes","Procellariiformes"]},
 songbird:{label:"鳴禽",orders:["Passeriformes"]},
 owl:{label:"夜行性鳥類",orders:["Strigiformes","Caprimulgiformes"]}
};
const state={all:[],master:[],global:[],masterGlobal:[],filtered:[],query:"",filter:"all",loaded:false,loading:false,searchSeq:0,page:1};
const orderLabel=o=>orderNames[o]||o||"未分類";
function filteredRows(){
let rows=state.all;
if(state.filter==="endemic")rows=rows.filter(b=>String(b.endemism||"").includes("特有"));
else if(state.filter==="protected")rows=rows.filter(b=>Boolean(b.protectedStatusTW));
else if(birdGroups[state.filter])rows=rows.filter(b=>birdGroups[state.filter].orders.includes(b.order));
else if(state.filter==="other"){const grouped=new Set(Object.values(birdGroups).flatMap(g=>g.orders));rows=rows.filter(b=>!grouped.has(b.order));}
return rows;
}
function renderFilters(){
const host=$("#birdFilters");if(!host)return;
const count=fn=>state.all.filter(fn).length;
const base=[["all","全部鳥類",state.all.length],["raptor","猛禽",count(b=>birdGroups.raptor.orders.includes(b.order))],["water","水鳥",count(b=>birdGroups.water.orders.includes(b.order))],["songbird","鳴禽",count(b=>birdGroups.songbird.orders.includes(b.order))],["owl","夜行性鳥類",count(b=>birdGroups.owl.orders.includes(b.order))],["endemic","台灣特有種",count(b=>String(b.endemism||"").includes("特有"))],["protected","保育類",count(b=>Boolean(b.protectedStatusTW))],["other","其他鳥類",count(b=>!Object.values(birdGroups).some(g=>g.orders.includes(b.order)))]];
host.innerHTML=base.map(x=>'<button type="button" class="chip filter-chip-v5 '+(state.filter===x[0]?"active":"")+'" data-v5-filter="'+esc(x[0])+'"><span>'+esc(x[1])+'</span><small>'+Number(x[2]).toLocaleString("zh-TW")+'</small></button>').join("");
}
function card(b,source,index){
const name=b.name||b.preferred_common_name||b.scientificName||"未命名鳥種";
const scientific=b.scientificName||(source==="iNat"?b.name:"");
const soundButton='<button type="button" class="btn bird-card-sound" data-name="'+esc(name)+'" data-scientific="'+esc(scientific)+'" hidden>▶ 播放叫聲</button>';
const photo=source==="iNat"?(b.photo||""):"";
const image=photo?'<img src="'+esc(photo)+'" alt="'+esc(name)+'" loading="lazy" referrerpolicy="no-referrer">':'<div class="bird-art bird-art-v5 bird-art-photo" data-scientific="'+esc(scientific)+'"><span class="photo-placeholder-mark" aria-hidden="true"></span><small>正在尋找這個物種的照片</small></div>';
const credit=source==="iNat"&&b.attribution?'<small class="photo-credit">照片來源：'+esc(b.attribution)+'</small>':"";
const tags=[b.endemism?'<span class="bird-tag endemic">'+esc(b.endemism)+'</span>':"",b.protectedStatusTW?'<span class="bird-tag protected">保育類</span>':"",b.family?'<span class="bird-tag">'+esc(b.family)+'</span>':""].filter(Boolean).join("");
const taxonomy=[orderLabel(b.order),b.family].filter(Boolean).join(" · ");
const url=b.sourceUrl||("https://www.inaturalist.org/taxa/"+Number(b.id));
return '<article class="bird-card library-card library-card-v5">'+image+credit+'<div class="bird-card-body"><div class="bird-card-meta"><span>'+(source==="TBN"?"TBN 台灣名錄":"iNaturalist 全球資料")+'</span><span class="source-dot '+(source==="TBN"?"tbn":"inat")+'">'+source+'</span></div><h3>'+esc(name)+'</h3><em>'+esc(scientific)+'</em><div class="bird-tags">'+tags+'</div><p class="bird-card-taxonomy">'+esc(taxonomy||"鳥類")+'</p><div class="bird-card-actions">'+soundButton+'<button type="button" class="btn btn-outline bird-detail" data-v5-detail="'+index+'" data-v5-source="'+source+'">查看物種資料</button><a href="'+esc(url)+'" target="_blank" rel="noopener">資料來源 ↗</a></div><div class="bird-card-audio" aria-live="polite"></div></div></article>';
}
function details(b,source){
const fields=[["學名",b.scientificName||b.name],["分類目",orderLabel(b.order)],["科",b.family],["屬",b.genus],["特有性",b.endemism],["原生性",b.nativeness],["保育狀態",b.protectedStatusTW],["台灣紅皮書",b.categoryRedlistTW],["IUCN 紅皮書",b.categoryIUCN]].filter(x=>x[1]);
const rows=fields.map(x=>'<div class="detail-row"><span>'+esc(x[0])+'</span><b>'+esc(x[1])+'</b></div>').join("");
const url=b.sourceUrl||("https://www.inaturalist.org/taxa/"+Number(b.id));
const modal=$("#modal"),content=$("#modalContent");if(!modal||!content)return;
content.innerHTML='<div class="bird-detail-modal"><span class="eyebrow dark">BIRDSCOPE SPECIES PROFILE</span><h2>'+esc(b.name||b.preferred_common_name||"鳥類物種")+'</h2><p class="species-latin">'+esc(b.scientificName||b.name||"")+'</p><div class="detail-table">'+(rows||"<p>此來源未提供更多分類欄位。</p>")+'</div><p class="muted small">資料來源：'+(source==="TBN"?"TBN 台灣生物多樣性網絡":"iNaturalist")+'。請以原始資料庫最新資訊為準。</p><div class="bird-detail-actions"><a class="btn btn-outline" href="'+esc(url)+'" target="_blank" rel="noopener">查看原始資料 ↗</a><button type="button" class="btn btn-primary" id="v5AskBird">詢問 AI 這種鳥</button></div></div>';
modal.classList.remove("hidden");
$("#v5AskBird")?.addEventListener("click",()=>{window.BirdScopeAssistant?.setContext(b.name||b.preferred_common_name||b.scientificName,"物種資料："+(b.scientificName||"")+"；分類目："+(orderLabel(b.order)||"")+"；科："+(b.family||"")+"；特有性："+(b.endemism||"")+"；保育狀態："+(b.protectedStatusTW||""));window.BirdScopeAssistant?.open();modal.classList.add("hidden");});
}
function render(){
const host=$("#birdResults");if(!host)return;
const priority=["白頭翁","麻雀","綠繡眼","夜鷺","小白鷺","大白鷺","珠頸斑鳩","家燕","喜鵲","臺灣藍鵲","台灣藍鵲","紅嘴黑鵯","烏頭翁","五色鳥","翠鳥","黃頭鷺","蒼鷺","黑冠麻鷺","大冠鷲","樹鵲"];
const rank=b=>{const i=priority.indexOf(String(b.name||b.preferred_common_name||""));return i<0?999:i;};
const rows=filteredRows().slice().sort((a,b)=>rank(a)-rank(b));state.filtered=rows;
const title=state.query?"「"+esc(state.query)+"」的搜尋結果":"台灣鳥類名錄";
const visibleRows=rows.slice(0,state.page*30);
const tw=visibleRows.map((b,i)=>card(b,"TBN",i)).join("");
const global=state.filter!=="all"?"":state.global.map((b,i)=>card(b,"iNat",i)).join("");
host.innerHTML='<div class="library-summary library-summary-v5"><div><span class="eyebrow dark">TAIWAN FIRST · LIVE INDEX</span><b>'+title+'</b><p>分類依 TBN 實際回傳的分類目動態建立，不顯示不存在的類別</p></div><strong>'+rows.length.toLocaleString("zh-TW")+' <small>筆符合</small></strong></div><div class="bird-grid library-grid-v5">'+(tw||'<div class="empty-card">目前沒有符合條件的台灣鳥種。請切換分類或清除搜尋。</div>')+'</div>'+
(global?'<section class="library-section library-global-v5"><div class="library-section-head"><div><span class="eyebrow dark">GLOBAL DISCOVERY</span><h2>全球鳥類探索</h2><p>iNaturalist 公開物種與照片資料</p></div><span class="tiny-label">'+state.global.length+' 筆</span></div><div class="bird-grid library-grid-v5">'+global+'</div></section>':"")+
(visibleRows.length<rows.length?'<div class="library-more"><button type="button" class="btn btn-outline" data-load-more-birds>載入更多鳥種　＋</button><span>目前顯示 '+visibleRows.length+' / '+rows.length+' 種</span></div>':'')+
'<p class="source-note">分類以 TBN API v2.6 的實際分類目為準；全球照片及觀察資訊來自 iNaturalist，請保留原始來源與授權資訊。</p>';
window.hydrateBirdCardPhotos?.();
checkVisibleBirdCalls(host);
}
const birdCallAvailability=new Map();
async function checkVisibleBirdCalls(host){
 const buttons=[...host.querySelectorAll(".bird-card-sound")];
 let cursor=0;
 async function worker(){
  while(cursor<buttons.length){
   const btn=buttons[cursor++];
   const key=(btn.dataset.scientific||btn.dataset.name||"").trim();
   if(!key){btn.remove();continue;}
   let available=birdCallAvailability.get(key);
   if(available===undefined){
    try{
     const params=new URLSearchParams({q:btn.dataset.name||"",scientificName:btn.dataset.scientific||""});
     const response=await fetch(WORKER+"/api/bird-calls?"+params.toString(),{headers:{"Accept":"application/json"}});
     if(!response.ok)throw new Error("recording lookup failed");
     const data=await response.json();
     available=Array.isArray(data.recordings)&&data.recordings.some(r=>String(r.audioUrl||"").startsWith("https://"));
     birdCallAvailability.set(key,available);
    }catch(_){available=false;birdCallAvailability.set(key,false);}
   }
   if(available)btn.hidden=false;
   else btn.remove();
  }
 }
 await Promise.all(Array.from({length:Math.min(4,buttons.length)},worker));
}
async function loadGlobal(query){
const url=query?"https://api.inaturalist.org/v1/taxa/autocomplete?q="+encodeURIComponent(query)+"&taxon_id=3&rank=species&per_page=24":"https://api.inaturalist.org/v1/taxa?taxon_id=3&rank=species&per_page=12&page=1&order_by=observations_count&order=desc";
const r=await fetch(url,{headers:{"Accept":"application/json"}});if(!r.ok)throw Error("iNaturalist 全球鳥類資料暫時無法連線");
const d=await r.json();return (d.results||[]).map(x=>({id:x.id,name:x.preferred_common_name||x.name,scientificName:x.name,photo:x.default_photo?.medium_url||x.default_photo?.square_url||"",family:x.ancestors?.slice(-1)?.[0]?.name||"",sourceUrl:"https://www.inaturalist.org/taxa/"+x.id,attribution:x.default_photo?.attribution||""}));
}
async function loadAll(){
if(state.loading||state.loaded)return;state.loading=true;
const host=$("#birdResults");if(host)host.innerHTML='<div class="empty-card"><span class="loading-mark"></span><br>正在載入台灣鳥類資料與分類……</div>';
try{
const r=await fetch(WORKER+"/api/taiwan/birds",{headers:{"Accept":"application/json"}});const d=await r.json();
if(!r.ok||!Array.isArray(d.results))throw Error(d.error||"TBN 鳥類清單載入失敗");
state.master=d.results.filter(b=>b.rank==="種");state.all=state.master.slice();state.loaded=true;try{birdLibraryState.loaded=true;birdLibraryState.taiwan=state.all;}catch(_){}state.global=await loadGlobal().catch(()=>[]);state.masterGlobal=state.global.slice();try{birdLibraryState.global=state.global;}catch(_){}renderFilters();render();
}catch(e){if(host)host.innerHTML='<div class="empty-card">'+esc(e.message)+'<br><button type="button" class="btn btn-outline" id="birdscopeRetry" style="margin-top:12px">重新載入</button></div>';$("#birdscopeRetry")?.addEventListener("click",loadAll);}
finally{state.loading=false;}
}
async function search(query){
const requestId=++state.searchSeq;
state.query=query.trim();state.filter="all";state.page=1;
if(!state.query){state.all=state.master.slice();state.global=state.masterGlobal.slice();renderFilters();render();return;}
const host=$("#birdResults");if(host)host.innerHTML='<div class="empty-card">正在搜尋台灣與全球鳥類……</div>';
const jobs=[];
if(state.query.length>=2)jobs.push(fetch(WORKER+"/api/taiwan/species?q="+encodeURIComponent(state.query)).then(async r=>{const d=await r.json();if(!r.ok)throw Error(d.error||"TBN 搜尋失敗");return d.results||[];}));
else jobs.push(Promise.resolve(state.master.filter(b=>(b.name||"").includes(state.query)||(b.scientificName||"").toLowerCase().includes(state.query.toLowerCase()))));
jobs.push(loadGlobal(state.query));
const settled=await Promise.allSettled(jobs);
if(requestId!==state.searchSeq)return;
state.all=settled[0].status==="fulfilled"?settled[0].value.filter(b=>!b.rank||b.rank==="種"):[];
state.global=settled[1].status==="fulfilled"?settled[1].value:[];try{birdLibraryState.taiwan=state.all;birdLibraryState.global=state.global;birdLibraryState.loaded=true;}catch(_){}
if(settled.every(x=>x.status!=="fulfilled")){if(host)host.innerHTML='<div class="empty-card">目前無法連線到鳥類資料來源，請稍後再試。</div>';return;}
renderFilters();render();
}
function wire(){
const filters=$("#birdFilters");
filters?.addEventListener("click",e=>{const btn=e.target.closest("[data-v5-filter]");if(!btn)return;e.preventDefault();e.stopImmediatePropagation();state.filter=btn.dataset.v5Filter;state.page=1;renderFilters();render();},true);
$("#searchBirds")?.addEventListener("click",e=>{e.preventDefault();e.stopImmediatePropagation();search($("#birdSearch")?.value||"");},true);
$("#birdSearch")?.addEventListener("keydown",e=>{if(e.key!=="Enter")return;e.preventDefault();e.stopImmediatePropagation();search(e.currentTarget.value||"");},true);
$("#birdResults")?.addEventListener("click",e=>{const more=e.target.closest("[data-load-more-birds]");if(more){state.page++;render();return;}const btn=e.target.closest("[data-v5-detail]");if(!btn)return;const i=Number(btn.dataset.v5Detail);const b=btn.dataset.v5Source==="TBN"?state.filtered[i]:state.global[i];if(b)details(b,btn.dataset.v5Source);});
$("#closeModal")?.addEventListener("click",()=>$("#modal")?.classList.add("hidden"));
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>{wire();loadAll();});
else{wire();loadAll();}
})();