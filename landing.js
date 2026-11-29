(()=>{"use strict";
const landing=document.getElementById("landingPage"),app=document.getElementById("appShell");
const valid=["home","identify","discover","records","sound","assistant","map","insights","learn"];
function showApp(page){if(!landing||!app)return;landing.classList.add("is-hidden");app.classList.add("app-visible");if(valid.includes(page)&&typeof window.go==="function")window.go(page);else if(valid.includes(page))location.hash=page;}
function showLanding(){if(!landing||!app)return;app.classList.remove("app-visible");landing.classList.remove("is-hidden");}
document.querySelectorAll("[data-enter-app]").forEach(button=>button.addEventListener("click",()=>showApp(button.dataset.enterApp||"home")));
window.addEventListener("hashchange",()=>{const page=location.hash.slice(1);if(valid.includes(page))showApp(page);});
/* Always open the welcome experience on a fresh page load. Deep links are reached through in-page actions. */
showLanding();

const questions=[
 {category:"台灣常見鳥類",q:"白頭翁最容易辨認的特徵是哪一個？",a:["頭頂有一撮白色羽毛","全身鮮紅色","嘴巴又長又扁"],correct:0,why:"白頭翁的後枕有明顯白色羽冠，常出現在公園與校園。"},
 {category:"鳥類身體構造",q:"鳥類的羽毛主要有什麼功能？",a:["只用來裝飾","保暖、飛行與防水等","用來咀嚼食物"],correct:1,why:"羽毛能協助保溫、飛行、保護身體，也有展示與溝通功能。"},
 {category:"觀察小技巧",q:"在野外觀察鳥類時，哪一種做法比較適合？",a:["靠近鳥巢拍照","播放鳥叫聲吸引牠","保持距離、降低干擾"],correct:2,why:"保持距離、不追逐、不干擾覓食與育雛，才是友善的觀察方式。"}
];
const root=document.getElementById("birdQuest");
if(root){
 let index=0,score=0,answered=false,started=false;
 const $=id=>document.getElementById(id);
 const render=()=>{
  answered=false;const q=questions[index];
  $("questStep").textContent="FIELD QUIZ　"+String(index+1).padStart(2,"0")+" / 03";
  $("questScore").textContent="得分 "+score;
  $("questProgress").style.width=((index)/questions.length*100)+"%";
  $("questCategory").textContent=q.category;$("questQuestion").textContent=q.q;
  $("questFeedback").textContent="選擇你認為正確的答案。";
  $("questNext").hidden=true;$("questNext").textContent=index===2?"查看結果 →":"下一題 →";
  $("questOptions").innerHTML=q.a.map((a,i)=>'<button type="button" data-answer="'+i+'">'+a+'</button>').join("");
 };
 const finish=()=>{
  $("questStep").textContent="CHALLENGE COMPLETE";$("questProgress").style.width="100%";
  $("questCategory").textContent="你的觀察力";$("questQuestion").textContent="你答對 "+score+" / 3 題！";
  $("questOptions").innerHTML='<div class="quest-result-mark">'+(score===3?"✦":"✧")+'</div>';
  $("questFeedback").textContent=score===3?"太厲害了！你已經有敏銳的觀察力。":"每一次觀察都是學習，帶著好奇心繼續探索吧！";
  $("questNext").hidden=false;$("questNext").textContent="再玩一次 ↻";
 };
 $("questOptions").addEventListener("click",e=>{
  const btn=e.target.closest("[data-answer]");if(!btn||answered)return;
  if(!started){started=true;render();return;}
  answered=true;const q=questions[index],correct=Number(btn.dataset.answer)===q.correct;
  if(correct)score++;
  [...$("questOptions").querySelectorAll("button")].forEach((b,i)=>{
   b.disabled=true;if(i===q.correct)b.classList.add("is-correct");else if(i===Number(btn.dataset.answer))b.classList.add("is-wrong");
  });
  $("questScore").textContent="得分 "+score;
  $("questFeedback").textContent=(correct?"答對了！":"再記住這個線索：")+q.why;
  $("questNext").hidden=false;
 });
 $("questNext").addEventListener("click",()=>{
  if(!started){started=true;render();return;}
  if(index===2&&answered){finish();return;}
  if(index===2&&!answered){index=0;score=0;started=true;render();return;}
  if(answered){index++;render();}
  else {index=0;score=0;started=true;render();}
 });
 $("questStep").textContent="FIELD QUIZ　準備開始";
 $("questCategory").textContent="三題快速挑戰";
 $("questQuestion").textContent="你認得身邊的鳥類嗎？";
 $("questOptions").innerHTML='<button type="button" data-answer="start">開始挑戰 →</button>';
 $("questOptions").addEventListener("click",e=>{if(e.target.dataset.answer==="start"){started=true;index=0;score=0;render();}});
}
})();