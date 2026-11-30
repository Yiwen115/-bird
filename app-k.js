(()=>{"use strict";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const rd=k=>{try{const v=JSON.parse(localStorage.getItem(k)||"[]");return Array.isArray(v)?v:[]}catch(_){return[]}};
const app=document.getElementById("appShell");
new MutationObserver(()=>document.body.classList.toggle("app-on",app.classList.contains("app-visible"))).observe(app,{attributes:true,attributeFilter:["class"]});

/* Bird buddy: level + badges from real saved data */
const side=$(".sidebar-bottom");
if(side){
 const card=document.createElement("div");card.className="xp-card";
 card.innerHTML='<div class="xp-top"><b id="xpLevel">Lv.1 新手觀鳥人</b><span id="xpPts">0 XP</span></div><div class="xp-bar"><i id="xpFill" style="width:0"></i></div><small id="xpNext"></small><div class="xp-badges" id="xpBadges"></div>';
 side.insertBefore(card,side.firstChild);
}
const titles=["新手觀鳥人","晨起賞鳥者","羽色偵探","棲地探險家","鳥類達人","傳說觀察家"];
const badgeDefs=[["🥚","第一筆紀錄",s=>s.rec>=1],["📸","辨識過 1 次",s=>s.ids>=1],["🎙️","錄過聲音",s=>s.snd>=1],["🌿","5 種鳥",s=>s.species>=5],["🏆","20 筆紀錄",s=>s.rec>=20]];
let lastBadges=null;
function stats(){
 const recs=rd("birdscope_records_v2");
 return{rec:recs.length,species:new Set(recs.map(r=>r.species||r.name).filter(Boolean)).size,snd:rd("birdscope_sounds_v2").length,ids:+localStorage.getItem("birdscope_id_count")||0};
}
function paintXP(){
 const s=stats(),xp=s.rec*10+s.species*15+s.snd*8+s.ids*5,lvl=Math.min(5,Math.floor(xp/60)),next=(lvl+1)*60;
 const set=(id,t)=>{const e=document.getElementById(id);if(e)e.textContent=t};
 set("xpLevel","Lv."+(lvl+1)+" "+titles[lvl]);set("xpPts",xp+" XP");
 set("xpNext",lvl>=5?"你已經是傳說了！":"再 "+(next-xp)+" XP 升級");
 const f=document.getElementById("xpFill");if(f)f.style.width=Math.min(100,(xp-lvl*60)/60*100)+"%";
 const b=document.getElementById("xpBadges");
 if(b){const on=badgeDefs.map(d=>d[2](s));b.innerHTML=badgeDefs.map((d,i)=>`<span class="${on[i]?"on":""}" title="${d[1]}">${d[0]}</span>`).join("");
  if(lastBadges){on.forEach((v,i)=>{if(v&&!lastBadges[i]){window.toast&&toast("🎉 解鎖徽章：「"+badgeDefs[i][1]+"」");confetti()}})}
  lastBadges=on}
}
addEventListener("storage",paintXP);
setInterval(paintXP,1500);paintXP();

/* confetti */
function confetti(n=70){
 const cols=["#ffe45c","#ff795f","#5368e8","#bdf0dc","#ffd6e0"];
 for(let i=0;i<n;i++){const c=document.createElement("i");c.className="confetti";
  c.style.left=Math.random()*100+"vw";c.style.background=cols[i%5];c.style.borderRadius=i%3?"2px":"50%";
  c.style.setProperty("--dx",(Math.random()*240-120)+"px");c.style.setProperty("--rot",(Math.random()*900-450)+"deg");
  c.style.animationDuration=(1.6+Math.random()*1.6)+"s";c.style.animationDelay=Math.random()*.4+"s";
  document.body.appendChild(c);setTimeout(()=>c.remove(),4000)}
}
window.birdConfetti=confetti;

/* identify page: scan line while analysing, confetti + XP on success, drag highlight */
const res=document.getElementById("identifyResult"),dz=document.getElementById("dropzone");
if(dz){["dragenter","dragover"].forEach(t=>dz.addEventListener(t,()=>dz.classList.add("drag")));["dragleave","drop"].forEach(t=>dz.addEventListener(t,()=>dz.classList.remove("drag")))}
if(res)new MutationObserver(()=>{
 const busy=!!res.querySelector(".analysis-spinner");
 $$(".scan-line",dz||document).forEach(e=>e.remove());
 if(busy&&dz){const l=document.createElement("div");l.className="scan-line";dz.appendChild(l)}
 if(res.querySelector(".identify-lead")&&!res.dataset.counted){
  res.dataset.counted=1;localStorage.setItem("birdscope_id_count",String((+localStorage.getItem("birdscope_id_count")||0)+1));confetti();paintXP();
 }
 if(busy)delete res.dataset.counted;
}).observe(res,{childList:true});
})();
