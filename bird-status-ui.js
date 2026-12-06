/* BirdScope bird-status UX refresh — public sightings with clear actions */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const escape = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const host=$('#campusBirdPresence');
  if(!host) return;

  let windowDays=365;
  const zhNames={
    'Pycnonotus sinensis':'白頭翁','Pycnonotus taivanus':'烏頭翁','Hypsipetes leucocephalus':'紅嘴黑鵯',
    'Passer montanus':'麻雀','Zosterops simplex':'綠繡眼','Psilopogon nuchalis':'五色鳥',
    'Urocissa caerulea':'臺灣藍鵲','Gorsachius melanolophus':'黑冠麻鷺','Nycticorax nycticorax':'夜鷺',
    'Egretta garzetta':'小白鷺','Ardea alba':'大白鷺','Bubulcus ibis':'黃頭鷺',
    'Alcedo atthis':'翠鳥','Hirundo rustica':'家燕','Spilopelia chinensis':'珠頸斑鳩',
    'Acridotheres cristatellus':'八哥','Copsychus saularis':'鵲鴝'
  };
  const spots=window.CAMPUS_BIRD_SPOTS || [
    {id:'egg',name:'蛋捲廣場',lat:25.1763,lng:121.4484},
    {id:'lantern',name:'宮燈大道',lat:25.1769,lng:121.4474},
    {id:'golden',name:'金雞母周邊',lat:25.1780,lng:121.4490}
  ];
  const cache={};
  const controls=document.createElement('div');
  controls.className='bird-status-controls';
  controls.innerHTML='<div class="bird-status-period" role="group" aria-label="鳥況日期範圍"><button type="button" data-days="30">近 30 天</button><button type="button" data-days="365" class="active">近 1 年</button></div><p>公開觀察紀錄 · 每個地點查詢附近約 150 公尺</p>';
  host.parentElement.insertBefore(controls,host);

  function nameOf(o){
    const sci=o.taxon?.name||'';
    const common=o.taxon?.preferred_common_name||'';
    return zhNames[sci]||common||sci||'未確認鳥種';
  }
  function render(){
    host.innerHTML=spots.map((spot,i)=>{
      const d=cache[spot.id];
      let body='<div class="bird-status-loading">準備查詢附近紀錄…</div>';
      if(d?.loading)body='<div class="bird-status-loading"><span class="bird-status-spinner"></span>正在查詢公開觀察…</div>';
      else if(d?.error)body='<div class="bird-status-empty"><b>暫時讀不到資料</b><p>可能是資料服務忙碌，請再試一次。</p><button class="bird-status-action" data-campus-bird-query="'+spot.id+'">重新查詢</button></div>';
      else if(d?.loaded){
        const count=Number(d.total||0), species=[...new Set(d.results.map(nameOf))];
        const latest=d.results.find(o=>o.observed_on)?.observed_on||'';
        body='<div class="bird-status-summary"><div><strong>'+count.toLocaleString('zh-TW')+'</strong><span>筆公開紀錄</span></div><div><strong>'+species.length+'</strong><span>種鳥類</span></div></div>'+
          (count?'<p class="bird-status-latest">最近觀察：'+escape(latest||'日期未提供')+'</p>':'<div class="bird-status-empty"><b>這段期間沒有公開紀錄</b><p>不代表現場沒有鳥；可能尚未有人上傳。</p></div>')+
          (d.results.length?'<div class="bird-status-observations">'+d.results.slice(0,3).map(o=>{
            const sci=o.taxon?.name||'',nm=nameOf(o),date=o.observed_on||'日期未提供',user=o.user?.login||'觀察者未提供';
            const photo=o.photos?.[0]?.url?String(o.photos[0].url).replace('square.','small.'):'';
            const link='https://www.inaturalist.org/observations/'+encodeURIComponent(o.id);
            return '<a class="bird-status-observation" href="'+link+'" target="_blank" rel="noopener">'+
              (photo?'<img src="'+escape(photo)+'" loading="lazy" alt="'+escape(nm)+'">':'<span class="bird-status-no-photo">🐦</span>')+
              '<span class="bird-status-observation-copy"><b>'+escape(nm)+'</b><small>'+escape(date)+' · '+escape(user)+'</small><small>'+escape(sci)+'</small></span><span class="bird-status-arrow">↗</span></a>';
          }).join(''):'')+
          '<small class="bird-status-source">來源：iNaturalist · 顯示最新 3 筆</small>';
      }
      return '<article class="panel campus-presence-card bird-status-card" data-spot="'+spot.id+'"><div class="bird-status-card-head"><span class="bird-status-number">0'+(i+1)+'</span><div><h3>'+escape(spot.name)+'</h3><small>附近觀察點</small></div><button type="button" class="bird-status-map" data-go-spot="'+spot.id+'" aria-label="移到'+escape(spot.name)+'">⌖</button></div>'+body+'<div class="bird-status-card-actions"><button type="button" class="bird-status-action" data-campus-bird-query="'+spot.id+'">查這裡的鳥況</button><button type="button" class="bird-status-action secondary" data-go-spot="'+spot.id+'">地圖定位</button></div></article>';
    }).join('');
  }
  async function load(id){
    const targets=id?spots.filter(s=>s.id===id):spots;
    targets.forEach(s=>cache[s.id]={loading:true});render();
    const after=new Date(Date.now()-windowDays*86400000).toISOString().slice(0,10);
    await Promise.all(targets.map(async spot=>{
      try{
        const p=new URLSearchParams({taxon_id:'3',lat:String(spot.lat),lng:String(spot.lng),radius:'0.15',per_page:'30',order:'desc',order_by:'observed_on',observed_on_after:after,locale:'zh-TW'});
        const r=await fetch('https://api.inaturalist.org/v1/observations?'+p.toString(),{headers:{Accept:'application/json'}});
        if(!r.ok)throw Error('request failed');
        const d=await r.json();
        cache[spot.id]={loaded:true,total:Number(d.total_results||0),results:Array.isArray(d.results)?d.results:[]};
      }catch(e){cache[spot.id]={error:true};}
    }));
    render();
  }
  controls.addEventListener('click',e=>{
    const b=e.target.closest('[data-days]');if(!b)return;
    windowDays=Number(b.dataset.days)||365;
    controls.querySelectorAll('[data-days]').forEach(x=>x.classList.toggle('active',x===b));
    load();
  });
  host.addEventListener('click',e=>{
    const b=e.target.closest('[data-go-spot]');
    if(!b)return;
    const s=spots.find(x=>x.id===b.dataset.goSpot);
    const m=window.birdscopeMap;
    if(s&&m)m.setView([s.lat,s.lng],18,{animate:true});
  });
  // Replace the old vague card renderer and query routine, while keeping the existing map controls.
  window.renderCampusBirdCards=render;
  window.loadCampusBirdPresence=load;
  render();
})();
