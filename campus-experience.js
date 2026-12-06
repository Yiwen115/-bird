/* BirdScope W12 campus ecology additions */
(() => {
  'use strict';
  const CAMPUS = [
    {name:'蛋捲廣場',lat:25.1763,lng:121.4484,query:'淡江大學 蛋捲廣場 書卷廣場'},
    {name:'宮燈大道',lat:25.1769,lng:121.4474,query:'淡江大學 宮燈大道'},
    {name:'金雞母周邊',lat:25.1780,lng:121.4490,query:'淡江大學 金雞母 淡水'}
  ];
  const $ = s => document.querySelector(s); const all = s => Array.from(document.querySelectorAll(s));
  const escape = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const toast = msg => { const t=$('#toast'); if(t){t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600);} };
  const mapRecords = () => { try{return JSON.parse(localStorage.getItem('birdscope_records_v2')||'[]')}catch(_){return []} };

  // Google Lens is an auxiliary entry: browser security does not transfer a local photo to Lens automatically.
  const lens = $('#googleLensAssist');
  if(lens) lens.addEventListener('click',()=>window.open('https://lens.google.com/upload','_blank','noopener,noreferrer'));

  // Record location dropdown + free-text option.
  const place = $('#recPlace'), other = $('#recPlaceOther');
  if(place && place.tagName==='SELECT'){
    const updateOther=()=>{if(other){other.hidden=place.value!=='其他';other.required=place.value==='其他';if(place.value!=='其他')other.value='';}};
    place.addEventListener('change',updateOther);updateOther();
    $('#recordForm')?.addEventListener('submit',e=>{
      if(place.value==='其他' && other?.value.trim()) place.value=other.value.trim();
    },true);
    $('#recordForm')?.addEventListener('reset',()=>setTimeout(()=>{if(place.options.length)place.value='蛋捲廣場';updateOther();},0));
  }

  // Campus observation layer (pins are approximate until calibrated with field GPS).
  let campusLayer=null;
  const layerBtn=$('#toggleCampusLayer');
  function toggleCampusLayer(){
    const map=window.birdscopeMap;
    if(!map || !window.L){toast('請先開啟生態地圖');return;}
    if(!campusLayer){
      campusLayer=L.layerGroup();
      CAMPUS.forEach((spot,i)=>{
        const count=mapRecords().filter(r=>String(r.place||'').includes(spot.name)).length;
        const marker=L.marker([spot.lat,spot.lng]).bindPopup(
          '<b>'+escape(spot.name)+'</b><br>淡江大學校園觀測點<br>已記錄 '+count+' 筆觀察<br><small>地點標記為示意位置；GPS 紀錄以實際座標為準。</small>'
        );
        marker.addTo(campusLayer);
      });
    }
    if(map.hasLayer(campusLayer)){map.removeLayer(campusLayer);layerBtn?.classList.remove('active');}
    else{campusLayer.addTo(map);map.setView([25.1766,121.4482],16);layerBtn?.classList.add('active');}
  }
  layerBtn?.addEventListener('click',toggleCampusLayer);

  // Homepage bird: photo-based interaction follows the pointer with subtle movement.
  const bird=$("#campusBird");
  if(bird){
    bird.addEventListener('pointermove',e=>{
      const r=bird.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      bird.style.setProperty('--bird-turn',Math.max(-5,Math.min(5,x*10))+'deg');
      bird.style.setProperty('--bird-look-x',Math.max(-8,Math.min(8,x*16))+'px');
      bird.style.setProperty('--bird-look-y',Math.max(-5,Math.min(5,y*10))+'px');
    });
    bird.addEventListener('pointerleave',()=>{bird.style.setProperty('--bird-turn','0deg');bird.style.setProperty('--bird-look-x','0px');bird.style.setProperty('--bird-look-y','0px');});
  }


})();
