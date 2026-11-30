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


/* BirdScope: site-wide micro easter eggs */
(()=>{"use strict";
 const $=s=>document.querySelector(s);
 const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
 let burstTimer=0,logoHits=0,idleTimer=0,noteTimer;
 const style=document.createElement("style");
 style.textContent=`
 .bs-secret-layer{position:fixed;inset:0;z-index:9998;pointer-events:none;overflow:hidden}
 .bs-feather{position:absolute;top:-12vh;font-size:clamp(18px,2.8vw,32px);opacity:0;filter:drop-shadow(0 3px 5px #24334a30);animation:bsFeatherFall var(--dur,4.8s) cubic-bezier(.2,.65,.3,1) forwards}
 @keyframes bsFeatherFall{0%{transform:translate3d(0,-8vh,0) rotate(-35deg);opacity:0}12%{opacity:.9}85%{opacity:.85}100%{transform:translate3d(var(--drift,40px),112vh,0) rotate(420deg);opacity:0}}
 body.bs-night .kl{background:#172638!important;color:#f3f0df!important}
 body.bs-night .kl-hero{background:linear-gradient(145deg,#172638,#263d55 58%,#35465b)!important;color:#fff}
 body.bs-night .kl-hero .kl-title,body.bs-night .kl-hero .kl-sub,body.bs-night .kl-hint{color:#fff}
 body.bs-night .kl-blob{opacity:.18;filter:blur(10px)}
 body.bs-night .kl-marquee,body.bs-night .kl-world,body.bs-night .kl-footer{background:#101c2b!important}
 body.bs-night .kl-nav nav{background:#ffffff20}
 body.bs-night .kl-nav nav a{color:#fff}
 body.bs-night .kl-nav nav a:hover{background:#ffe45c;color:#172638}
 body.bs-night .app-shell.app-visible{background:#e8edf0}
 body.bs-night .app-shell.app-visible .sidebar{background:#172638;color:#eef3f1}
 body.bs-night .app-shell.app-visible .topbar{background:#e8edf0}
 .bs-secret-note{position:fixed;left:50%;bottom:26px;z-index:10000;transform:translate(-50%,18px);opacity:0;background:#172638;color:#fff;padding:11px 18px;border-radius:99px;font:700 13px/1.4 system-ui,sans-serif;box-shadow:0 10px 35px #14223635;transition:.35s;pointer-events:none;white-space:nowrap}
 .bs-secret-note.show{opacity:1;transform:translate(-50%,0)}
 .bs-idle-feather{position:fixed;right:24px;bottom:24px;z-index:80;width:42px;height:42px;border:1px solid #d7dce3;background:#ffffffdf;backdrop-filter:blur(12px);border-radius:50%;font-size:20px;cursor:pointer;box-shadow:0 5px 18px #15243a18;opacity:0;transform:translateY(10px);transition:.35s}
 .bs-idle-feather.show{opacity:.82;transform:none}
 .bs-idle-feather:hover{transform:rotate(-22deg) scale(1.12)}
 body.bs-field-soft .app-shell.app-visible .content{background:#f4f0e5}
 body.bs-field-soft .app-shell.app-visible .panel{box-shadow:0 8px 28px #82765b16;border-color:#d8d0bd}
 @media(prefers-reduced-motion:reduce){.bs-feather{animation:none!important;display:none}.bs-secret-note{transition:none}}
 `;
 document.head.appendChild(style);
 const layer=document.createElement("div");layer.className="bs-secret-layer";layer.setAttribute("aria-hidden","true");document.body.appendChild(layer);
 const note=document.createElement("div");note.className="bs-secret-note";note.setAttribute("aria-live","polite");document.body.appendChild(note);
 function whisper(message){note.textContent=message;note.classList.add("show");clearTimeout(noteTimer);noteTimer=setTimeout(()=>note.classList.remove("show"),2600)}
 function featherRain(n=22){if(reduce)return;const glyphs=["✦","🪶","✧","·"];for(let i=0;i<n;i++){const f=document.createElement("span");f.className="bs-feather";f.textContent=glyphs[i%glyphs.length];f.style.left=(Math.random()*100)+"vw";f.style.setProperty("--dur",(3.2+Math.random()*3.8)+"s");f.style.setProperty("--drift",((Math.random()-.5)*180)+"px");f.style.animationDelay=(Math.random()*.9)+"s";layer.appendChild(f);setTimeout(()=>f.remove(),8500)}}
 function nightMode(){document.body.classList.toggle("bs-night");const on=document.body.classList.contains("bs-night");whisper(on?"夜間觀察模式，星星出來了。":"天亮了，繼續探索吧。");if(on){featherRain(9);setTimeout(()=>document.body.classList.remove("bs-night"),18000)}}
 // Four quick taps on either brand mark shift the whole site into dusk mode.
 [$(".kl-logo"),$(".brand")].filter(Boolean).forEach(el=>el.addEventListener("click",()=>{logoHits++;clearTimeout(burstTimer);burstTimer=setTimeout(()=>logoHits=0,2200);if(logoHits>=4){logoHits=0;nightMode()}}));
 // Double-click the giant footer word for a page-wide feather breeze.
 const footer=$(".kl-footer-word");if(footer)footer.addEventListener("dblclick",()=>{featherRain(34);whisper("有一陣風，帶來了幾根羽毛。")});
 // Hidden keyboard sequence: type BIRD outside text fields.
 let typed="";addEventListener("keydown",e=>{if(e.target.matches("input,textarea,select,[contenteditable=true]")||e.key.length!==1)return;typed=(typed+e.key.toLowerCase()).slice(-4);if(typed==="bird"){typed="";featherRain(42);whisper("你發現了藏在風裡的羽毛。")}});
 // A feather appears only after a quiet pause; touching it releases a small breeze.
 const idle=document.createElement("button");idle.type="button";idle.className="bs-idle-feather";idle.textContent="🪶";idle.setAttribute("aria-label","一根悄悄出現的羽毛");document.body.appendChild(idle);
 let idleShown=false;
 function resetIdle(){clearTimeout(idleTimer);if(idleShown){idle.classList.remove("show");idleShown=false}idleTimer=setTimeout(()=>{idle.classList.add("show");idleShown=true},42000)}
 idle.addEventListener("click",()=>{idle.classList.remove("show");idleShown=false;featherRain(18);whisper("原來你也注意到它了。");resetIdle()});
 ["pointerdown","keydown","scroll","touchstart"].forEach(ev=>addEventListener(ev,resetIdle,{passive:true}));resetIdle();
 // Three taps on the field-status pill briefly switch the app into a softer field-note palette.
 const status=$(".status-pill");let statusHits=0,statusTimer;
 if(status)status.addEventListener("click",()=>{statusHits++;clearTimeout(statusTimer);statusTimer=setTimeout(()=>statusHits=0,1800);if(statusHits>=3){statusHits=0;document.body.classList.toggle("bs-field-soft");whisper("觀察模式：慢一點，看看周圍。")}});
})();
