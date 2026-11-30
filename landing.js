(()=>{"use strict";
const landing=document.getElementById("landingPage"),app=document.getElementById("appShell");
const valid=["home","identify","discover","records","sound","assistant","map","insights","learn"];
function showApp(page){if(!landing||!app)return;landing.classList.add("is-hidden");app.classList.add("app-visible");if(valid.includes(page)&&typeof window.go==="function")window.go(page);else if(valid.includes(page))location.hash=page;}
function showLanding(){if(!landing||!app)return;app.classList.remove("app-visible");landing.classList.remove("is-hidden");}
document.querySelectorAll("[data-enter-app]").forEach(button=>button.addEventListener("click",()=>showApp(button.dataset.enterApp||"home")));
window.addEventListener("hashchange",()=>{const page=location.hash.slice(1);if(valid.includes(page))showApp(page);});
showLanding();

/* Scroll-drawn editorial route: the thread follows the reader through the three stops. */
const route=document.getElementById("fieldRoute");
if(route){
 const paths=[...route.querySelectorAll(".route-progress")],stops=[...route.querySelectorAll(".route-stop")];
 let ticking=false;
 const paintRoute=()=>{
  const rect=route.getBoundingClientRect(),vh=window.innerHeight||innerHeight;
  const progress=Math.max(0,Math.min(1,(vh*.78-rect.top)/(rect.height-vh*.28)));
  paths.forEach(path=>path.style.strokeDashoffset=String(1-progress));
  stops.forEach((stop,i)=>stop.classList.toggle("is-reached",progress>(i+.25)/3));
  ticking=false;
 };
 const onScroll=()=>{if(!ticking){requestAnimationFrame(paintRoute);ticking=true;}};
 window.addEventListener("scroll",onScroll,{passive:true});window.addEventListener("resize",onScroll);paintRoute();
}

})();