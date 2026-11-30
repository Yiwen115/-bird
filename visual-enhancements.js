(()=>{
"use strict";
const $=s=>document.querySelector(s);
const prefersReduced=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
document.documentElement.classList.add("visual-ready");

// Pull a real bird photograph for the landing hero from the public iNaturalist taxon API.
async function loadHeroBird(){
 const img=$("#heroBirdPhoto");if(!img)return;
 try{
  const response=await fetch("https://api.inaturalist.org/v1/taxa?taxon_id=3&rank=species&per_page=30&order_by=observations_count&order=desc",{headers:{Accept:"application/json"}});
  if(!response.ok)throw new Error("photo feed unavailable");
  const data=await response.json();
  const taxa=(data.results||[]).filter(x=>x.default_photo?.medium_url||x.default_photo?.square_url);
  if(!taxa.length)throw new Error("no bird photos");
  const chosen=taxa[Math.floor(Math.random()*Math.min(taxa.length,12))];
  const url=chosen.default_photo.medium_url||chosen.default_photo.square_url;
  img.alt=(chosen.preferred_common_name||chosen.name||"Wild bird")+" — iNaturalist";
  img.onload=()=>img.closest(".hero-photo-frame")?.classList.add("photo-loaded");
  img.onerror=()=>img.closest(".hero-photo-frame")?.classList.add("photo-fallback");
  img.src=url;
  const caption=img.closest(".hero-photo-frame")?.querySelector(".hero-photo-caption b");
  if(caption)caption.textContent=(chosen.preferred_common_name||chosen.name||"WILD BIRDS").toUpperCase();
 }catch(_){img.closest(".hero-photo-frame")?.classList.add("photo-fallback")}
}

// Subtle entrance motion; content remains visible if IntersectionObserver is unavailable.
function reveal(){
 const targets=document.querySelectorAll(".stat-card,.home-grid>.panel,.section-heading,.library-intro,.filter-panel,.bird-card,.upload-panel,.result-panel,.record-form,.method-panel,.sound-layout>.panel,.learn-card,.assistant-messages");
 if(!("IntersectionObserver"in window)||prefersReduced){targets.forEach(x=>x.classList.add("in-view"));return}
 const observer=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
   if(entry.isIntersecting){entry.target.classList.add("in-view");observer.unobserve(entry.target)}
  });
 },{threshold:.08,rootMargin:"0px 0px -30px 0px"});
 targets.forEach((el,i)=>{el.classList.add("reveal-item");el.style.setProperty("--reveal-delay",Math.min(i%6,5)*55+"ms");observer.observe(el)});
}
function animateCards(){
 document.querySelectorAll(".bird-card").forEach((el,i)=>{
  el.classList.add("reveal-item","in-view");
  el.style.setProperty("--reveal-delay",Math.min(i%6,5)*45+"ms");
 });
}
function bindMotion(){
 document.addEventListener("click",e=>{
  const button=e.target.closest(".btn,.quick-item,.nav-link,.chip");
  if(!button||prefersReduced)return;
  button.classList.remove("tap-feedback");
  requestAnimationFrame(()=>button.classList.add("tap-feedback"));
  setTimeout(()=>button.classList.remove("tap-feedback"),420);
 });
 const nav=document.querySelectorAll(".nav-link");
 nav.forEach(link=>link.addEventListener("click",()=>{document.querySelector(".sidebar")?.classList.remove("open")}));
}
function init(){
 loadHeroBird();reveal();bindMotion();
 const host=$("#birdResults");
 if(host&&"MutationObserver"in window){
  new MutationObserver(()=>animateCards()).observe(host,{childList:true,subtree:true});
 }
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();