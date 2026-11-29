(()=>{"use strict";
const landing=document.getElementById("landingPage"),app=document.getElementById("appShell");
const valid=["home","identify","discover","records","sound","assistant","map","insights","learn"];
function showApp(page){if(!landing||!app)return;landing.classList.add("is-hidden");app.classList.add("app-visible");if(valid.includes(page)&&typeof window.go==="function")window.go(page);else if(valid.includes(page))location.hash=page;}
function showLanding(){if(!landing||!app)return;app.classList.remove("app-visible");landing.classList.remove("is-hidden");}
document.querySelectorAll("[data-enter-app]").forEach(button=>button.addEventListener("click",()=>showApp(button.dataset.enterApp||"home")));
window.addEventListener("hashchange",()=>{const page=location.hash.slice(1);if(valid.includes(page))showApp(page);});
/* Every fresh visit starts on the landing page, even when an old app hash remains. */
showLanding();

/* Bird pet playground: preset birds work immediately; personal photos are stored locally. */
const stage=document.getElementById("birdPlayground"),upload=document.getElementById("petBirdUpload"),hint=document.getElementById("petBirdHint");
if(stage){
 const STORE="birdscope_pet_birds_v1";
 const presets=[["🐦","小麻雀"],["🦜","小鸚鵡"],["🕊️","白鴿"],["🐤","小雛鳥"]];
 let serial=0,drag=null;
 const readPhotos=()=>{try{return JSON.parse(localStorage.getItem(STORE)||"[]")}catch(_){return []}};
 function makeBird(emoji,name,photo){
  const el=document.createElement("button");el.type="button";el.className="pet-bird pet-bird-custom";el.setAttribute("aria-label","摸摸"+name);
  const art=document.createElement("span");art.className="pet-bird-art";
  if(photo){const img=document.createElement("img");img.src=photo;img.alt=name;art.appendChild(img);el.classList.add("has-photo");}
  else art.textContent=emoji;
  const label=document.createElement("small");label.textContent=name;
  el.append(art,label);el.style.left=(10+Math.random()*72)+"%";el.style.top=(23+Math.random()*49)+"%";el.dataset.id=String(++serial);
  stage.appendChild(el);bindBird(el);return el;
 }
 function pet(el){
  if(el.classList.contains("is-petting"))return;
  el.classList.add("is-petting");const rect=el.getBoundingClientRect(),srect=stage.getBoundingClientRect();
  const heart=document.createElement("span");heart.className="pet-heart";heart.textContent=["♡","♥","✦","♪","✨"][Math.floor(Math.random()*5)];
  heart.style.left=(rect.left-srect.left+rect.width/2)+"px";heart.style.top=(rect.top-srect.top)+"px";stage.appendChild(heart);
  setTimeout(()=>{el.classList.remove("is-petting");heart.remove()},850);
  if(hint)hint.textContent=["啾啾！牠很喜歡你 ♡","摸摸頭，心情變好了！","拍拍翅膀～","再摸一下嘛！"][Math.floor(Math.random()*4)];
 }
 function bindBird(el){
  el.addEventListener("pointerdown",e=>{if(e.button!==0&&e.pointerType==="mouse")return;e.preventDefault();const r=el.getBoundingClientRect(),s=stage.getBoundingClientRect();drag={el,id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left-s.left,top:r.top-s.top,moved:false};el.setPointerCapture(e.pointerId);el.classList.add("is-held");});
  el.addEventListener("pointermove",e=>{if(!drag||drag.el!==el||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>7)drag.moved=true;if(drag.moved){const maxX=stage.clientWidth-el.offsetWidth,maxY=stage.clientHeight-el.offsetHeight;el.style.left=Math.max(0,Math.min(maxX,drag.left+dx))+"px";el.style.top=Math.max(0,Math.min(maxY,drag.top+dy))+"px";el.style.right="auto";}});
  const finish=e=>{if(!drag||drag.el!==el||drag.id!==e.pointerId)return;const moved=drag.moved;drag=null;el.classList.remove("is-held");if(!moved)pet(el);};
  el.addEventListener("pointerup",finish);el.addEventListener("pointercancel",finish);
  el.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();pet(el);}});
 }
 stage.querySelectorAll(".pet-bird").forEach(bindBird);
 function loadSaved(){readPhotos().forEach(p=>makeBird("🐦",p.name||"我的鳥鳥",p.data));}
 loadSaved();
 if(upload)upload.addEventListener("change",async()=>{
  const files=[...upload.files].filter(f=>f.type.startsWith("image/")).slice(0,8);
  if(!files.length)return;
  const saved=readPhotos();
  for(const file of files){
   try{
    const data=await new Promise((resolve,reject)=>{const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{const canvas=document.createElement("canvas"),scale=Math.min(1,600/Math.max(img.width,img.height));canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);URL.revokeObjectURL(url);resolve(canvas.toDataURL("image/jpeg",.78));};img.onerror=reject;img.src=url;});
    const item={name:file.name.replace(/\.[^.]+$/,"").slice(0,18)||"我的鳥鳥",data};saved.push(item);makeBird("🐦",item.name,data);
   }catch(_){}
  }
  try{localStorage.setItem(STORE,JSON.stringify(saved.slice(-12)));if(hint)hint.textContent="你的鳥鳥來了！摸摸牠吧 ♡";}
  catch(_){if(hint)hint.textContent="照片太多，請減少幾張再加入。";}
  upload.value="";
 });
 const reset=document.getElementById("petBirdReset");
 if(reset)reset.addEventListener("click",()=>{stage.querySelectorAll(".pet-bird").forEach((el,i)=>{el.style.left=(10+(i*19)%76)+"%";el.style.top=(24+(i%3)*19)+"%";el.style.right="auto";});if(hint)hint.textContent="鳥鳥都回到位置了，繼續玩吧 ♡";});
}
})();