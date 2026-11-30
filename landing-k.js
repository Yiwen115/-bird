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

/* old popup egg removed; site-wide details are initialized below */
})();
(()=>{const nav=document.querySelector(".kl-nav");if(!nav)return;const f=()=>nav.classList.toggle("scrolled",scrollY>40);addEventListener("scroll",f,{passive:true});f()})();



/* BirdScope: subtle site-wide easter eggs */
(()=>{"use strict";
 const $=s=>document.querySelector(s);
 const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
 let burstTimer=0,logoHits=0,noteTimer=0,idleTimer=0,pileTimer=0;
 const style=document.createElement("style");
 style.textContent=`
 .bs-secret-layer{position:fixed;inset:0;z-index:9998;pointer-events:none;overflow:hidden}
 .bs-feather{position:absolute;top:-12vh;font-size:clamp(18px,2.8vw,32px);opacity:0;filter:drop-shadow(0 3px 5px #24334a30);animation:bsFeatherFall var(--dur,4.8s) cubic-bezier(.2,.65,.3,1) forwards}
 @keyframes bsFeatherFall{0%{transform:translate3d(0,-8vh,0) rotate(-35deg);opacity:0}12%{opacity:.9}85%{opacity:.85}100%{transform:translate3d(var(--drift,40px),112vh,0) rotate(420deg);opacity:0}}
 body.bs-night .kl{background:#172638!important;color:#f5f3e9!important}
 body.bs-night .kl-hero{background:linear-gradient(145deg,#172638,#263d55 58%,#35465b)!important;color:#fff!important}
 body.bs-night .kl-hero *{color:#f5f3e9}
 body.bs-night .kl-hero .kl-bird,body.bs-night .kl-hero .kl-dot{color:#ffe45c!important}
 body.bs-night .kl-blob{opacity:.18;filter:blur(10px)}
 body.bs-night .kl-nav nav{background:#ffffff20}
 body.bs-night .kl-nav nav a{color:#fff}
 body.bs-night .kl-nav nav a:hover{background:#ffe45c;color:#172638}
 body.bs-night .kl-marquee,body.bs-night .kl-world,body.bs-night .kl-footer{background:#101c2b!important;color:#f5f3e9!important}
 body.bs-night .kl-world *,body.bs-night .kl-footer *{color:#f5f3e9}
 body.bs-night .kl-world .kc-b,body.bs-night .kl-world .kc-f{color:#172638!important}
 body.bs-night .kl-world .kc-b *{color:#172638!important}
 body.bs-night .kl-pill,body.bs-night .kl-big{background:#ffe45c!important;color:#172638!important}
 body.bs-night .kl-ghost{border-color:#f5f3e9!important;color:#f5f3e9!important}
 body.bs-night .kl-step,body.bs-night .kl-drop,body.bs-night .kt{background:#263d55!important;color:#fff!important;border-color:#dce5eb!important}
 body.bs-night .kl-step *,body.bs-night .kl-drop *,body.bs-night .kt *{color:#fff!important}
 body.bs-night .app-shell.app-visible{background:#101c2b!important;color:#f3f6f8!important}
 body.bs-night .app-shell.app-visible .main,body.bs-night .app-shell.app-visible .content{background:#101c2b!important;color:#f3f6f8!important}
 body.bs-night .app-shell.app-visible .sidebar{background:#172638!important;color:#f3f6f8!important}
 body.bs-night .app-shell.app-visible .sidebar *,body.bs-night .app-shell.app-visible .topbar *,body.bs-night .app-shell.app-visible .page-title *,body.bs-night .app-shell.app-visible .panel *{color:#eaf0f4}
 body.bs-night .app-shell.app-visible .topbar{background:#1b2c40!important;color:#f3f6f8!important}
 body.bs-night .app-shell.app-visible .panel,body.bs-night .app-shell.app-visible .stat-card,body.bs-night .app-shell.app-visible .learn-card,body.bs-night .app-shell.app-visible .filter-panel,body.bs-night .app-shell.app-visible .library-intro{background:#1b2c40!important;color:#f3f6f8!important;border-color:#40546a!important}
 body.bs-night .app-shell.app-visible input,body.bs-night .app-shell.app-visible textarea,body.bs-night .app-shell.app-visible select{background:#263d55!important;color:#fff!important;border-color:#526a80!important}
 body.bs-night .app-shell.app-visible input::placeholder,body.bs-night .app-shell.app-visible textarea::placeholder{color:#bdcbd6!important}
 body.bs-night .app-shell.app-visible .btn-outline,body.bs-night .app-shell.app-visible .chip{background:#263d55!important;color:#fff!important;border-color:#62798e!important}
 .bs-secret-note{position:fixed;left:50%;bottom:26px;z-index:10000;transform:translate(-50%,18px);opacity:0;background:#172638;color:#fff;padding:11px 18px;border-radius:99px;font:700 13px/1.4 system-ui,sans-serif;box-shadow:0 10px 35px #14223635;transition:.35s;pointer-events:none;white-space:nowrap}
 .bs-secret-note.show{opacity:1;transform:translate(-50%,0)}
 .bs-feather-pile{position:fixed;left:0;right:0;bottom:0;height:0;z-index:9997;pointer-events:none}
 .bs-piled-feather{position:absolute;bottom:calc(var(--row,0)*10px - 8px);left:var(--x,50%);font-size:var(--size,27px);opacity:.94;transform:rotate(var(--rot,0deg));filter:drop-shadow(0 2px 2px #17263820);animation:bsPileLand .65s cubic-bezier(.2,1.5,.5,1) both}
 @keyframes bsPileLand{0%{translate:0 -80px;opacity:0}75%{translate:0 3px}100%{translate:0 0;opacity:.94}}
 .bs-piled-feather{pointer-events:auto;cursor:pointer}
 .bs-piled-feather:hover{z-index:2;scale:1.25}
 @media(prefers-reduced-motion:reduce){.bs-feather{animation:none!important;display:none}.bs-secret-note{transition:none}.bs-piled-feather{animation:none}}
 `;
 document.head.appendChild(style);
 const layer=document.createElement("div");layer.className="bs-secret-layer";layer.setAttribute("aria-hidden","true");document.body.appendChild(layer);
 const pile=document.createElement("div");pile.className="bs-feather-pile";pile.setAttribute("aria-label","羽毛堆");document.body.appendChild(pile);
 const note=document.createElement("div");note.className="bs-secret-note";note.setAttribute("aria-live","polite");document.body.appendChild(note);
 function whisper(message){note.textContent=message;note.classList.add("show");clearTimeout(noteTimer);noteTimer=setTimeout(()=>note.classList.remove("show"),2600)}
 function featherRain(n=22){if(reduce)return;const glyphs=["✦","🪶","✧","·"];for(let i=0;i<n;i++){const f=document.createElement("span");f.className="bs-feather";f.textContent=glyphs[i%glyphs.length];f.style.left=(Math.random()*100)+"vw";f.style.setProperty("--dur",(3.2+Math.random()*3.8)+"s");f.style.setProperty("--drift",((Math.random()-.5)*180)+"px");f.style.animationDelay=(Math.random()*.9)+"s";layer.appendChild(f);setTimeout(()=>f.remove(),8500)}}
 function nightMode(){document.body.classList.toggle("bs-night");const on=document.body.classList.contains("bs-night");whisper(on?"夜間觀察模式，星星出來了。":"天亮了，繼續探索吧。");if(on){featherRain(9);setTimeout(()=>document.body.classList.remove("bs-night"),18000)}}
 // Four quick taps on either brand mark shift the entire site into dusk mode.
 [$(".kl-logo"),$(".brand")].filter(Boolean).forEach(el=>el.addEventListener("click",()=>{logoHits++;clearTimeout(burstTimer);burstTimer=setTimeout(()=>logoHits=0,2200);if(logoHits>=4){logoHits=0;nightMode()}}));
 const footer=$(".kl-footer-word");if(footer)footer.addEventListener("dblclick",()=>{featherRain(34);whisper("有一陣風，帶來了幾根羽毛。")});
 let typed="";addEventListener("keydown",e=>{if(e.target.matches("input,textarea,select,[contenteditable=true]")||e.key.length!==1)return;typed=(typed+e.key.toLowerCase()).slice(-4);if(typed==="bird"){typed="";featherRain(42);whisper("你發現了藏在風裡的羽毛。")}});
 // After a quiet period, feathers keep landing and gradually build a visible pile.
 let pileCount=0;
 function addPileFeathers(){
  if(reduce)return;
  const count=1+(Math.random()>.62?1:0);
  for(let i=0;i<count;i++){
   const f=document.createElement("span");f.className="bs-piled-feather";f.textContent=["🪶","✧","🪶"][Math.floor(Math.random()*3)];
   const row=Math.floor(pileCount/9);f.style.setProperty("--row",String(row));f.style.setProperty("--x",(Math.random()*96+1)+"%");f.style.setProperty("--size",(21+Math.random()*17)+"px");f.style.setProperty("--rot",((Math.random()-.5)*100)+"deg");
   f.title="點一下，讓羽毛飛起來";f.addEventListener("click",()=>{featherRain(28);pile.innerHTML="";pileCount=0;whisper("羽毛又飛回天空了。")});
   pile.appendChild(f);pileCount++;
   if(pileCount>=90){const first=pile.firstElementChild;if(first){first.remove();pileCount--}}
  }
 }
 function beginIdle(){clearTimeout(idleTimer);clearInterval(pileTimer);idleTimer=setTimeout(()=>{addPileFeathers();pileTimer=setInterval(addPileFeathers,2600)},24000)}
 ["pointerdown","keydown","scroll","touchstart"].forEach(ev=>addEventListener(ev,beginIdle,{passive:true}));
 beginIdle();
})();