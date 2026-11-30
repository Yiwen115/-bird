(()=>{"use strict";
const landing=document.getElementById("landingPage"),app=document.getElementById("appShell");
const valid=["home","identify","discover","records","sound","assistant","map","insights","learn"];
function showApp(page){if(!landing||!app)return;landing.classList.add("is-hidden");app.classList.add("app-visible");if(valid.includes(page)&&typeof window.go==="function")window.go(page);else if(valid.includes(page))location.hash=page;}
function showLanding(){if(!landing||!app)return;app.classList.remove("app-visible");landing.classList.remove("is-hidden");}
document.querySelectorAll("[data-enter-app]").forEach(button=>button.addEventListener("click",()=>showApp(button.dataset.enterApp||"home")));
window.addEventListener("hashchange",()=>{const page=location.hash.slice(1);if(valid.includes(page))showApp(page);});
if(valid.includes(location.hash.slice(1)))showApp(location.hash.slice(1));else showLanding();

/* Scroll-drawn editorial route: the thread follows the reader through the three stops. */
const route=document.getElementById("fieldRoute");
if(route){
 const paths=[...route.querySelectorAll(".route-progress")],stops=[...route.querySelectorAll(".route-stop")];
 const runner=route.querySelector(".route-runner");
 let ticking=false;
 const paintRoute=()=>{
  const rect=route.getBoundingClientRect(),vh=window.innerHeight||innerHeight;
  const progress=Math.max(0,Math.min(1,(vh*.78-rect.top)/(rect.height-vh*.28)));
  paths.forEach(path=>path.style.strokeDashoffset=String(1-progress));
  stops.forEach((stop,i)=>stop.classList.toggle("is-reached",progress>(i+.25)/3));
  if(runner){
   const mobile=window.matchMedia("(max-width:760px)").matches;
   const svg=route.querySelector(mobile?".route-thread-mobile":".route-thread-desktop");
   const path=svg&&svg.querySelector(".route-progress");
   if(path&&path.getTotalLength){
    const length=path.getTotalLength(),at=length*progress,point=path.getPointAtLength(at);
    const before=path.getPointAtLength(Math.max(0,at-2)),after=path.getPointAtLength(Math.min(length,at+2));
    const mapRect=route.querySelector(".route-map").getBoundingClientRect(),svgRect=svg.getBoundingClientRect();
    const vb=svg.viewBox.baseVal,x=svgRect.left-mapRect.left+point.x/vb.width*svgRect.width,y=svgRect.top-mapRect.top+point.y/vb.height*svgRect.height;
    const angle=Math.atan2(after.y-before.y,after.x-before.x)*180/Math.PI;
    runner.style.transform="translate3d("+x+"px,"+y+"px,0) translate(-50%,-50%) rotate("+angle+"deg)";
   }
  }
  ticking=false;
 };
 const onScroll=()=>{if(!ticking){requestAnimationFrame(paintRoute);ticking=true;}};
 window.addEventListener("scroll",onScroll,{passive:true});window.addEventListener("resize",onScroll);paintRoute();

 route.querySelectorAll("[data-route-reveal]").forEach(button=>{
  button.addEventListener("click",()=>{
   const clue=button.parentElement.querySelector(".route-clue");
   if(!clue)return;
   const opening=clue.hidden;
   clue.hidden=!opening;button.classList.toggle("is-open",opening);
   button.querySelector("span").textContent=opening?"−":"＋";
  });
 });

 const missions=[
  "找一隻鳥，觀察牠停留時的姿勢。",
  "留意附近有沒有不同的鳥鳴，試著分辨方向。",
  "觀察鳥的喙形，猜猜牠可能吃什麼。",
  "看看鳥停在哪裡：樹枝、電線、地面，還是水邊？",
  "安靜觀察 30 秒，記下一個剛才沒注意到的動作。",
  "找找看：附近有沒有兩種體型不同的鳥？",
  "觀察尾巴的長短與形狀，替牠留下外型筆記。"
 ];
 const mission=document.getElementById("routeMission"),draw=document.getElementById("drawRouteMission");
 if(mission&&draw)draw.addEventListener("click",()=>{
  let next=Math.floor(Math.random()*missions.length);
  if(missions.length>1&&mission.dataset.index!==undefined)while(String(next)===mission.dataset.index)next=(next+1)%missions.length;
  mission.dataset.index=String(next);
  mission.classList.remove("mission-pop");void mission.offsetWidth;
  mission.textContent=missions[next];mission.classList.add("mission-pop");
 });

 const stamps=[...route.querySelectorAll("[data-route-stamp]")],count=document.getElementById("routeStampCount"),bar=document.getElementById("routeStampProgress");
 const updateStamps=()=>{
  const total=stamps.filter(x=>x.classList.contains("is-collected")).length;
  if(count)count.textContent=total+" / 3 COLLECTED";
  if(bar)bar.style.width=(total/3*100)+"%";
 };
 stamps.forEach(stamp=>stamp.addEventListener("click",()=>{stamp.classList.toggle("is-collected");updateStamps();}));
 updateStamps();
}

})();