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

  // Move the campus bird interaction onto the homepage so it is easy to discover.
  const birdHead=document.querySelector("#page-campus .campus-experience > .campus-experience-head");
  const birdCard=document.querySelector("#page-campus .campus-experience > .campus-bird-card");
  const birdHost=$("#klBirdPlayHost");
  if(birdHead&&birdCard&&birdHost){
    const playArea=document.createElement("div");playArea.className="landing-bird-experience";
    playArea.append(birdHead,birdCard);birdHost.append(playArea);
  }

  // Four-layer bird interaction: follow pointer and finger, wing motion and natural blink.
  const bird=$("#campusBird");
  if(bird){
    const pupils=bird.querySelectorAll('.bird-pupil');
    bird.addEventListener('pointermove',e=>{
      const r=bird.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      pupils.forEach(p=>p.style.transform='translate('+Math.max(-5,Math.min(5,x*9))+'px,'+Math.max(-4,Math.min(4,y*7))+'px)');
      bird.style.setProperty('--bird-turn',Math.max(-7,Math.min(7,x*14))+'deg');
    });
    bird.addEventListener('pointerleave',()=>{pupils.forEach(p=>p.style.transform='translate(0,0)');bird.style.setProperty('--bird-turn','0deg');});
    const blink=()=>{bird.classList.add('bird-blink');setTimeout(()=>bird.classList.remove('bird-blink'),160);};
    const blinkLoop=()=>setTimeout(()=>{blink();blinkLoop();},2800+Math.random()*3600);
    blinkLoop();
  }

  // Location-based quest writes directly into the existing field journal.
  const quest=$('#startQuest');
  if(quest)quest.onclick=()=>{
    const modal=$('#modal'),content=$('#modalContent');
    content.innerHTML='<div class="campus-quest-modal"><span class="eyebrow dark">CAMPUS FIELD QUEST</span><h3>淡江校園定點觀察</h3><p>選擇一個觀測點，完成打卡並填寫鳥類觀察紀錄。</p><div class="campus-quest-list">'+CAMPUS.map((s,i)=>'<button type="button" class="campus-quest-choice" data-campus="'+escape(s.name)+'"><span>0'+(i+1)+'</span><b>'+escape(s.name)+'</b><i>開始打卡 ↗</i></button>').join('')+'</div><p class="small muted">請在安全位置觀察，不追逐、餵食或干擾野鳥。</p></div>';
    modal.classList.remove('hidden');
    content.querySelectorAll('[data-campus]').forEach(btn=>btn.addEventListener('click',()=>{
      const name=btn.dataset.campus;
      $('#closeModal')?.click();
      document.querySelector('[data-page="records"]')?.click();
      setTimeout(()=>{
        if(place){place.value=name;place.dispatchEvent(new Event('change',{bubbles:true}));}
        if(other)other.value='';
        $('#recNotes').value=(($('#recNotes').value||'').trim()?$('#recNotes').value.trim()+'\n':'')+'W12 校園定點打卡：'+name;
        $('#recPlace')?.focus();
        toast('已選擇 '+name+'，請填寫鳥種與觀察內容後儲存');
      },120);
    }));
  };

})();
