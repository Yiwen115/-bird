(()=>{"use strict";
const landing=document.getElementById("landingPage"),app=document.getElementById("appShell");
const valid=["home","identify","discover","records","sound","assistant","map","insights","learn"];
function showApp(page){if(!landing||!app)return;landing.classList.add("is-hidden");app.classList.add("app-visible");if(valid.includes(page)&&typeof window.go==="function")window.go(page);else if(valid.includes(page))location.hash=page;}
function showLanding(){if(!landing||!app)return;app.classList.remove("app-visible");landing.classList.remove("is-hidden");}
document.querySelectorAll("[data-enter-app]").forEach(button=>button.addEventListener("click",()=>showApp(button.dataset.enterApp||"home")));
window.addEventListener("hashchange",()=>{const page=location.hash.slice(1);if(valid.includes(page))showApp(page);});
showLanding();

/* Real-photo bird interaction: hover to look, press/drag to handle, upload personal photos locally. */
const stage=document.getElementById("birdPlayground"),upload=document.getElementById("petBirdUpload"),hint=document.getElementById("petBirdHint");
if(stage){
 const STORE="birdscope_pet_birds_v2";let serial=0,drag=null;
 const readPhotos=()=>{try{return JSON.parse(localStorage.getItem(STORE)||"[]")}catch(_){return []}};
 function makeBird(name,photo){
  const el=document.createElement("button");el.type="button";el.className="pet-bird pet-bird-custom has-photo";el.setAttribute("aria-label","撫摸"+name);
  const art=document.createElement("span");art.className="pet-bird-art";
  const img=document.createElement("img");img.src=photo;img.alt=name;img.draggable=false;art.appendChild(img);
  const label=document.createElement("small");label.textContent=name;
  el.append(art,label);el.style.left=(10+Math.random()*72)+"%";el.style.top=(23+Math.random()*49)+"%";el.dataset.id=String(++serial);
  stage.appendChild(el);bindBird(el);return el;
 }
 function reaction(el){
  if(el.classList.contains("is-petting"))return;
  if(typeof navigator!=="undefined"&&navigator.vibrate)navigator.vibrate(18);
  el.classList.add("is-petting");
  const rect=el.getBoundingClientRect(),srect=stage.getBoundingClientRect();
  const mark=document.createElement("span");mark.className="pet-heart";mark.textContent=["✦","♡","✧","♥"][Math.floor(Math.random()*4)];
  mark.style.left=(rect.left-srect.left+rect.width/2)+"px";mark.style.top=(rect.top-srect.top+8)+"px";stage.appendChild(mark);
  if(hint)hint.textContent=["牠轉過頭看你了。","羽毛輕輕蓬起來。","牠好像很享受這次撫摸。","再輕輕摸摸牠吧。"][Math.floor(Math.random()*4)];
  window.setTimeout(()=>{el.classList.remove("is-petting");mark.remove()},850);
 }
 function bindBird(el){
  const art=el.querySelector(".pet-bird-art");
  el.addEventListener("pointerenter",()=>{el.classList.add("is-looking");if(hint)hint.textContent="慢慢移動游標，看看牠的反應";});
  el.addEventListener("pointerleave",()=>{el.classList.remove("is-looking");el.style.setProperty("--look-x","0px");el.style.setProperty("--look-y","0px");});
  el.addEventListener("pointermove",e=>{
   if(drag&&drag.el===el&&drag.id===e.pointerId){
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.abs(dx)+Math.abs(dy)>6)drag.moved=true;
    if(drag.moved){const maxX=stage.clientWidth-el.offsetWidth,maxY=stage.clientHeight-el.offsetHeight;el.style.left=Math.max(0,Math.min(maxX,drag.left+dx))+"px";el.style.top=Math.max(0,Math.min(maxY,drag.top+dy))+"px";el.style.right="auto";}
    return;
   }
   if(!art)return;const r=el.getBoundingClientRect();el.style.setProperty("--look-x",Math.max(-5,Math.min(5,(e.clientX-(r.left+r.width/2))*.045))+"px");el.style.setProperty("--look-y",Math.max(-3,Math.min(3,(e.clientY-(r.top+r.height/2))*.035))+"px");
  });
  el.addEventListener("pointerdown",e=>{if(e.button!==0&&e.pointerType==="mouse")return;e.preventDefault();const r=el.getBoundingClientRect(),s=stage.getBoundingClientRect();drag={el,id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left-s.left,top:r.top-s.top,moved:false};el.setPointerCapture(e.pointerId);el.classList.add("is-held");if(e.pointerType==="touch"&&typeof navigator!=="undefined"&&navigator.vibrate)navigator.vibrate(8);});
  const finish=e=>{if(!drag||drag.el!==el||drag.id!==e.pointerId)return;const moved=drag.moved;drag=null;el.classList.remove("is-held");if(!moved)reaction(el);};
  el.addEventListener("pointerup",finish);el.addEventListener("pointercancel",finish);
  el.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();reaction(el);}});
 }
 stage.querySelectorAll(".pet-bird").forEach(bindBird);
 readPhotos().forEach(p=>{if(p.data)makeBird(p.name||"我的鳥",p.data)});
 if(upload)upload.addEventListener("change",async()=>{
  const files=[...upload.files].filter(f=>f.type.startsWith("image/")).slice(0,8);if(!files.length)return;
  const saved=readPhotos();
  for(const file of files){
   try{
    const data=await new Promise((resolve,reject)=>{const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{const canvas=document.createElement("canvas"),scale=Math.min(1,900/Math.max(img.width,img.height));canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);URL.revokeObjectURL(url);resolve(canvas.toDataURL("image/jpeg",.84));};img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error("image"));};img.src=url;});
    const name=file.name.replace(/\.[^.]+$/,"").slice(0,18)||"我的鳥";saved.push({name,data});makeBird(name,data);
   }catch(_){}
  }
  try{localStorage.setItem(STORE,JSON.stringify(saved.slice(-10)));if(hint)hint.textContent="你的照片已加入，可以摸摸牠或拖曳牠。";}
  catch(_){if(hint)hint.textContent="瀏覽器儲存空間不足，請減少照片數量或選擇較小的照片。";}
  upload.value="";
 });
 const reset=document.getElementById("petBirdReset");
 if(reset)reset.addEventListener("click",()=>{stage.querySelectorAll(".pet-bird").forEach((el,i)=>{el.style.left=(8+(i*19)%78)+"%";el.style.top=(24+(i%3)*20)+"%";el.style.right="auto";});if(hint)hint.textContent="鳥兒們都回到場景裡了。";});
}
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