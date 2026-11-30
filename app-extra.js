(()=>{"use strict";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- 圖鑑：快速搜尋 + 離線備援 ---------- */
const famEmoji={鵯科:"🐦",麻雀科:"🐤",繡眼科:"🕊️",鬚鴷科:"🦜",鴉科:"🪶",鷺科:"🦢",翠鳥科:"🐟",鷹科:"🦅",燕科:"🕊️",鳩鴿科:"🕊️",椋鳥科:"🐦",鶲科:"🐦",扇尾鶯科:"🐤",秧雞科:"🦆",鸊鷉科:"🦆",鸕鷀科:"🦆",鴨科:"🦆",噪眉科:"🐦",山雀科:"🐤",鶇科:"🐦",美洲雀科:"🐦",紅鸛科:"🦩",雉科:"🦚",鴟鴞科:"🦉"};
const tint=["#ffe45c","#bdf0dc","#ffd6e0","#d9f1ff","#ffd9a8","#cfd6ff"];
const search=$("#birdSearch"),btn=$("#searchBirds"),host=$("#birdResults");
if(search&&btn){
 const quick=document.createElement("div");quick.className="quick-search";
 quick.innerHTML='<span>試試看：</span>'+["白頭翁","五色鳥","臺灣藍鵲","夜鷺","翠鳥","貓頭鷹"].map(n=>`<button type="button" class="chip">${n}</button>`).join("");
 $(".library-search").after(quick);
 quick.addEventListener("click",e=>{const c=e.target.closest(".chip");if(!c)return;search.value=c.textContent;btn.click()});
}
function offlineCards(){
 if(!host||typeof TW_BIRD_DICT==="undefined")return;
 const q=(search&&search.value||"").trim().toLowerCase();
 const list=TW_BIRD_DICT.filter(([sci,zh,en,fam])=>!q||[sci,zh,en,fam].some(x=>x.toLowerCase().includes(q)));
 host.dataset.offline="1";
 host.innerHTML='<div class="offline-note">目前連不上線上資料庫，先顯示內建的 '+TW_BIRD_DICT.length+' 種常見鳥類。<button type="button" class="chip" id="retryLib">重新連線</button></div><div class="mini-grid">'+
  (list.length?list.map(([sci,zh,en,fam],i)=>`<article class="mini-bird" style="--t:${tint[i%6]}"><span class="mini-emoji">${famEmoji[fam]||"🐦"}</span><b>${esc(zh)}</b><small>${esc(en)}</small><em>${esc(sci)}</em><i>${esc(fam)}</i></article>`).join(""):'<div class="empty-card">內建清單裡沒有符合的鳥，連上網路後可搜尋完整資料庫。</div>')+"</div>";
 const r=$("#retryLib");if(r)r.onclick=()=>{delete host.dataset.offline;btn.click()};
}
if(host)new MutationObserver(()=>{
 const t=host.textContent||"";
 if(host.querySelector(".empty-card")&&/無法連線|重新載入|失敗|暫時無法/.test(t)&&!host.querySelector(".bird-card")&&!host.querySelector(".mini-grid"))offlineCards();
}).observe(host,{childList:true});

/* ---------- 範例資料 ---------- */
const sample=[
 ["白頭翁","Pycnonotus sinensis",5,"覓食","淡江大學宮燈大道",25.1745,121.4506],
 ["綠繡眼","Zosterops simplex",8,"覓食","淡江大學宮燈大道",25.1741,121.4499],
 ["五色鳥","Psilopogon nuchalis",1,"鳴叫","新北市關渡自然公園",25.1186,121.4637],
 ["夜鷺","Nycticorax nycticorax",3,"停棲","新北市關渡自然公園",25.1192,121.4631],
 ["小白鷺","Egretta garzetta",4,"覓食","台北市大安森林公園",25.0300,121.5358],
 ["麻雀","Passer montanus",12,"覓食","台北市大安森林公園",25.0296,121.5349],
 ["臺灣藍鵲","Urocissa caerulea",2,"飛行","新北市烏來",24.8630,121.5490],
 ["黑冠麻鷺","Gorsachius melanolophus",1,"覓食","淡江大學宮燈大道",25.1749,121.4511]
];
function loadSample(){
 if(typeof records==="undefined")return;
 const today=new Date();
 sample.forEach((s,i)=>{const d=new Date(today.getTime()-i*86400000*2).toISOString().slice(0,10);
  records.push({id:crypto.randomUUID(),species:s[0],scientific:s[1],date:d,time:"07:"+String(10+i*4).padStart(2,"0"),count:s[2],method:i%2?"Point Count 定點計數":"一般觀察",behavior:s[3],weather:"晴",place:s[4],lat:String(s[5]),lng:String(s[6]),notes:"範例資料，可隨時刪除"})});
 save();renderRecords();renderInsights();if(typeof renderMapRecords==="function")renderMapRecords();
 toast("已加入 "+sample.length+" 筆範例紀錄，去地圖和分析頁看看吧");if(window.birdConfetti)birdConfetti(50);refreshCTA();
}
function mkBtn(label,cls){const b=document.createElement("button");b.type="button";b.className=cls;b.textContent=label;return b}
const exp=$("#exportRecords");
if(exp){const b=mkBtn("＋ 載入範例資料","text-button sample-btn");b.onclick=loadSample;exp.before(b)}

function refreshCTA(){
 const page=$("#page-insights");if(!page)return;
 let cta=$("#insCTA");
 const empty=typeof records!=="undefined"&&records.length===0;
 if(empty&&!cta){
  cta=document.createElement("div");cta.id="insCTA";cta.className="panel empty-cta";
  cta.innerHTML='<div class="empty-cta-art">📊</div><div><b>還沒有資料可以分析</b><p>先記錄幾筆觀察，這裡就會長出圖表。想先看看效果？</p><div class="empty-cta-actions"><button type="button" class="btn btn-primary" id="ctaSample">載入範例資料</button><button type="button" class="btn btn-outline" id="ctaGo">去新增紀錄</button></div></div>';
  $(".stats-grid",page).before(cta);
  $("#ctaSample").onclick=loadSample;$("#ctaGo").onclick=()=>go("records");
 }else if(!empty&&cta)cta.remove();
}
const insPage=$("#page-insights");
if(insPage)new MutationObserver(refreshCTA).observe(insPage,{attributes:true,attributeFilter:["class"]});
const rcPage=$("#page-map");
if(rcPage)new MutationObserver(()=>{
 if(!rcPage.classList.contains("active")||$("#mapSampleHint"))return;
 if(typeof records!=="undefined"&&records.some(r=>r.lat&&r.lng))return;
 const n=$("#mapNote");if(!n)return;
 const b=mkBtn("載入範例資料看看","text-button");b.id="mapSampleHint";b.onclick=()=>{loadSample();b.remove()};n.after(b);
}).observe(rcPage,{attributes:true,attributeFilter:["class"]});
refreshCTA();
})();
