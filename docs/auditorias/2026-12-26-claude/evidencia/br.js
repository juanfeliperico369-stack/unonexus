const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
for(const [w,h] of [[360,640],[320,568],[375,667],[412,860]]){const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true});const p=await c.newPage();
await p.addInitScript(()=>localStorage.setItem('nexus.ajustes',JSON.stringify({idioma:'es',tutorial:true})));
await p.goto('file:///home/claude/juego/index.html');await p.waitForTimeout(900);
console.log(w,h,await p.evaluate(()=>{const n=[...document.querySelectorAll('.muelle button')].map(x=>Math.round(x.getBoundingClientRect().bottom));const sm=[...document.querySelectorAll('button')].map(x=>{const r=x.getBoundingClientRect();return r.width&&(r.width<44||r.height<44)?(x.innerText||x.getAttribute('aria-label'))+' '+Math.round(r.width)+'x'+Math.round(r.height):0}).filter(Boolean);return JSON.stringify({alto:innerHeight,nav:n,chicos:sm,fs:Math.min(...[...document.querySelectorAll('#app *')].filter(e=>e.childElementCount===0&&e.textContent.trim()&&e.getBoundingClientRect().width).map(e=>parseFloat(getComputedStyle(e).fontSize)))})}));
await c.close()}
await b.close()})();
