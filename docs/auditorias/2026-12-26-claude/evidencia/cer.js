const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
const c=await b.newContext({viewport:{width:412,height:860},hasTouch:true,isMobile:true});const p=await c.newPage();const err=[];p.on('pageerror',e=>err.push(e.message));
await p.addInitScript(()=>{if(!localStorage.getItem('nexus.ajustes'))localStorage.setItem('nexus.ajustes',JSON.stringify({idioma:'es',tutorial:true,sonido:false}))});
await p.goto('file:///home/claude/juego/index.html');await p.waitForTimeout(900);
const est=()=>p.evaluate(()=>({g:!!NexusUI.G,pant:NexusUI.pantalla,fase:NexusUI.G&&NexusUI.G.J&&NexusUI.G.J.p.fase,capa:(document.querySelector('#capa')||{}).innerText?.slice(0,120).replace(/\n/g,' '),guard:!!localStorage.getItem('nexus.partida'),stats:NexusUI.ST,xp:Progreso.P.xp,aviso:(document.querySelector('#aviso')||{}).innerText}));
for(const modo of ['clasico','solitario','sincaos','ataque']){
await p.evaluate(()=>{localStorage.removeItem('nexus.partida')});await p.evaluate(m=>{NexusUI.iniciar({modo:m,semilla:7,jugadores:m==='solitario'?[{nombre:'Tú',tipo:'humano'}]:[{nombre:'Tú',tipo:'humano'},{nombre:'Bot',tipo:'bot',nivel:1}]})},modo);await p.waitForTimeout(3000);
for(let k=0;k<200;k++){const fin=await p.evaluate(()=>{const U=NexusUI,J=U.G.J;if(J.p.fase==='fin')return 1;if(J.p.turno===0){const x=IA.elegir(J);if(!x)return 0;if(x.t==='jugar'){const q=()=>document.querySelector('.mano .c[data-id="'+x.ids[0]+'"]');q()?.click();q()?.click()}else if(x.t==='robar')U.ACC.robar({dataset:{n:x.n}});else U.ACC.pasar()}return 0});if(fin)break;await p.waitForTimeout(400)}
console.log('inval',JSON.stringify(await p.evaluate(()=>Motor.verificar(NexusUI.G.J))));
await p.waitForTimeout(200);console.log(modo,'antes',JSON.stringify(await est()));
await p.reload();await p.waitForTimeout(900);const h=await p.$('[data-a="continuar"]');console.log('hay continuar',!!h);if(h){await h.tap();await p.waitForTimeout(6000);console.log('despues',JSON.stringify(await est()));await p.screenshot({path:`shots/cer-${modo}.png`});}
console.log(err);}
await b.close()})();
