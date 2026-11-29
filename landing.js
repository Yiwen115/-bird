(()=>{"use strict";
const landing=document.getElementById("landingPage"),app=document.getElementById("appShell");
const valid=["home","identify","discover","records","sound","assistant","map","insights","learn"];
function showApp(page){if(!landing||!app)return;landing.classList.add("is-hidden");app.classList.add("app-visible");if(valid.includes(page)&&typeof window.go==="function")window.go(page);else if(valid.includes(page))location.hash=page;}
function showLanding(){if(!landing||!app)return;app.classList.remove("app-visible");landing.classList.remove("is-hidden");}
document.querySelectorAll("[data-enter-app]").forEach(button=>button.addEventListener("click",()=>showApp(button.dataset.enterApp||"home")));
window.addEventListener("hashchange",()=>{const page=location.hash.slice(1);if(valid.includes(page))showApp(page);});
if(valid.includes(location.hash.slice(1)))showApp(location.hash.slice(1));else showLanding();
})();