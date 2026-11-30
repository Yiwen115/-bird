(()=>{"use strict";
const landing=document.getElementById("landingPage"),app=document.getElementById("appShell");
const valid=["identify","discover","records","sound","assistant","map","insights","learn"];
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
function showApp(page){
 if(!valid.includes(page))page="identify";
 landing.classList.add("is-hidden");app.classList.add("app-visible");window.scrollTo(0,0);
 if(typeof window.go==="function")window.go(page);else location.hash=page;
}
function showLanding(){app.classList.remove("app-visible");landing.classList.remove("is-hidden");history.replaceState(null,"",location.pathname);window.scrollTo(0,0);}
$$("[data-enter-app]").forEach(b=>b.addEventListener("click",e=>{e.preventDefault();showApp(b.dataset.enterApp)}));
["backToLanding","brandHome"].forEach(id=>{const el=document.getElementById(id);if(el)el.addEventListener("click",e=>{e.preventDefault();showLanding()})});
window.addEventListener("hashchange",()=>{const p=location.hash.slice(1);if(valid.includes(p))showApp(p)});
const initial=location.hash.slice(1);if(valid.includes(initial))showApp(initial);else showLanding();

/* custom cursor */
const cur=document.getElementById("klCursor");
if(cur&&matchMedia("(hover:hover)").matches){
 let x=0,y=0,tx=0,ty=0;
 addEventListener("mousemove",e=>{tx=e.clientX;ty=e.clientY});
 (function loop(){x+=(tx-x)*.22;y+=(ty-y)*.22;cur.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`;requestAnimationFrame(loop)})();
 landing.addEventListener("mouseover",e=>{const t=e.target.closest("button,a,.kl-drop,.kc");cur.classList.toggle("big",!!t);cur.firstElementChild.textContent=t?(t.closest(".kc")?"翻":t.closest(".kl-drop")?"放":"GO"):"看"});
}
/* hero parallax floaters + bird char flies on click */
const hero=document.getElementById("klHero");
if(hero)hero.addEventListener("mousemove",e=>{
 const r=hero.getBoundingClientRect(),dx=(e.clientX-r.left)/r.width-.5,dy=(e.clientY-r.top)/r.height-.5;
 $$(".kl-float",hero).forEach(f=>{const d=+f.dataset.depth;f.style.translate=`${dx*d*2}px ${dy*d*2}px`});
});
const bird=document.getElementById("klBirdChar");
if(bird)bird.addEventListener("click",()=>{bird.classList.remove("fly");void bird.offsetWidth;bird.classList.add("fly")});

/* scroll reveal */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.15});
$$(".kl-step,.kl-drop,.kl-quiz-box,.kt,.kl-sec-head").forEach((el,i)=>{el.classList.add("kl-reveal");el.style.transitionDelay=(i%3)*90+"ms";io.observe(el)});

/* drop zone: send photo straight into identify page */
const drop=document.getElementById("klDrop"),file=document.getElementById("klFile");
function handoff(f){
 if(!f||!/^image\//.test(f.type))return;
 showApp("identify");
 const input=document.getElementById("birdImage");
 if(input){const dt=new DataTransfer();dt.items.add(f);input.files=dt.files;input.dispatchEvent(new Event("change",{bubbles:true}));input.value=""}
}
if(drop){
 drop.addEventListener("click",()=>file.click());
 drop.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();file.click()}});
 file.addEventListener("change",()=>{handoff(file.files[0]);file.value=""});
 ["dragenter","dragover"].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.classList.add("over")}));
 ["dragleave","drop"].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.classList.remove("over")}));
 drop.addEventListener("drop",e=>handoff(e.dataTransfer.files[0]));
}

/* flip cards */
const birds=[
 ["🐦","白頭翁","Pycnonotus sinensis","#ffe45c","台灣最常見的鳥之一，頭頂有一圈白色羽毛，像戴了白帽子。"],
 ["🦜","五色鳥","Psilopogon nuchalis","#bdf0dc","全身綠色卻有五種顏色，叫聲像敲木魚「咚、咚、咚」。"],
 ["🪶","臺灣藍鵲","Urocissa caerulea","#ffd6e0","台灣特有種，長長的白尾巴是招牌，會成群行動。"],
 ["🦉","黑冠麻鷺","Gorsachius melanolophus","#d9f1ff","常在公園草地慢慢走，遇到人會定格不動假裝是樹枝。"],
 ["🕊️","綠繡眼","Zosterops simplex","#ffd9a8","眼睛周圍有一圈白色，最愛吸花蜜，總是一群擠在一起。"],
 ["🦆","夜鷺","Nycticorax nycticorax","#cfd6ff","白天縮著脖子休息，傍晚才出來覓食，紅色的眼睛很顯眼。"]
];
const cards=document.getElementById("klCards");
if(cards)cards.innerHTML=birds.map(b=>`<div class="kc" role="button" tabindex="0" aria-label="翻開${b[1]}"><span class="kc-in"><span class="kc-f" style="background:${b[3]}"><span class="kc-emoji">${b[0]}</span><span><b>${b[1]}</b><br><small>${b[2]}</small></span></span><span class="kc-b"><h4>${b[1]}</h4><p>${b[4]}</p><i>${b[2]}</i></span></span></div>`).join("");
if(cards){cards.addEventListener("click",e=>{const c=e.target.closest(".kc");if(c)c.classList.toggle("flip")});cards.addEventListener("keydown",e=>{if(e.key!=="Enter"&&e.key!==" ")return;const c=e.target.closest(".kc");if(c){e.preventDefault();c.classList.toggle("flip")}})}

/* hidden easter egg: tap the hero bird five times */
const secretBird=document.getElementById("klBirdChar");
let secretTaps=0,secretReset=null;
function openLoveEgg(){
 if(document.getElementById("loveEgg"))return;
 const modal=document.createElement("div");
 modal.id="loveEgg";modal.className="love-egg";
 modal.innerHTML=`
  <div class="love-egg-backdrop" data-love-close></div>
  <section class="love-egg-card" role="dialog" aria-modal="true" aria-labelledby="loveEggTitle">
   <button class="love-egg-close" type="button" aria-label="Close" data-love-close>×</button>
   <div class="love-egg-sparkle" aria-hidden="true">✦　♡　✦</div>
   <div class="love-egg-bird" aria-hidden="true">🐦</div>
   <p class="love-egg-kicker">A LITTLE SECRET FOR YOU</p>
   <h2 id="loveEggTitle">YiWen 的愛</h2>
   <p class="love-egg-copy">偷偷藏在 BirdScope 裡的一點點心意。<br>收集 5 顆愛心，讓小鳥帶著愛出發吧！</p>
   <div class="love-egg-game" id="loveEggGame">
    <div class="love-egg-progress"><span id="loveEggCount">0</span><span> / 5 hearts</span></div>
    <div class="love-egg-hearts" id="loveEggHearts"></div>
   </div>
   <p class="love-egg-win" id="loveEggWin" hidden>把愛送給每一隻遇見的鳥 ♡</p>
   <button class="love-egg-start" id="loveEggStart" type="button">開始收集愛心</button>
   <p class="love-egg-foot">Made with love · BirdScope</p>
  </section>`;
 document.body.appendChild(modal);
 const close=()=>modal.remove();
 modal.querySelectorAll("[data-love-close]").forEach(b=>b.addEventListener("click",close));
 const esc=e=>{if(e.key==="Escape"){close();removeEventListener("keydown",esc)}};
 addEventListener("keydown",esc);
 const hearts=document.getElementById("loveEggHearts"),count=document.getElementById("loveEggCount");
 const startBtn=document.getElementById("loveEggStart"),win=document.getElementById("loveEggWin");
 let collected=0;
 startBtn.addEventListener("click",()=>{
  collected=0;count.textContent="0";win.hidden=true;hearts.innerHTML="";
  startBtn.hidden=true;
  const positions=[[12,22],[34,8],[58,26],[78,9],[45,55]];
  positions.forEach(([x,y],i)=>{
   const heart=document.createElement("button");heart.type="button";heart.className="love-heart";heart.textContent="♡";
   heart.style.left=x+"%";heart.style.top=y+"%";heart.style.animationDelay=(i*.12)+"s";
   heart.setAttribute("aria-label","Collect a heart");
   heart.addEventListener("click",()=>{
    if(heart.disabled)return;heart.disabled=true;heart.classList.add("collected");heart.textContent="♥";
    collected++;count.textContent=String(collected);
    if(collected===5){win.hidden=false;startBtn.hidden=false;startBtn.textContent="再玩一次";modal.classList.add("love-egg-complete")}
   });
   hearts.appendChild(heart);
  });
 });
}
if(secretBird)secretBird.addEventListener("click",()=>{
 secretTaps++;
 clearTimeout(secretReset);
 secretReset=setTimeout(()=>secretTaps=0,3500);
 if(secretTaps>=5){secretTaps=0;openLoveEgg()}
});
})();
(()=>{const nav=document.querySelector(".kl-nav");if(!nav)return;const f=()=>nav.classList.toggle("scrolled",scrollY>40);addEventListener("scroll",f,{passive:true});f()})();
