const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
const c=await b.newContext({viewport:{width:412,height:860},hasTouch:true,isMobile:true});const p=await c.newPage();const err=[];p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='error')err.push(m.text())});
const s=await c.newCDPSession(p);await s.send('Performance.enable');await p.goto('file:///home/claude/juego/index.html');await p.waitForSelector('.rueda');
await p.evaluate(()=>{NexusUI.AJ.tutorial=true;NexusUI.AJ.auto=true;NexusUI.AJ.velocidad='rapida'});
const modos=['clasico','ataque','combos','sincaos'];let g=0;
const nueva=()=>p.evaluate(m=>NexusUI.iniciar({modo:m,semilla:0,jugadores:['A','B','C','D'].map(n=>({nombre:n,tipo:'bot',nivel:2}))}),modos[g++%4]);
await nueva();const t0=Date.now();let prox=0,part=0;
while(Date.now()-t0<30*60000){await p.waitForTimeout(5000);
 const st=await p.evaluate(()=>{const G=NexusUI.G;if(!G||!G.J)return 'sin';if(G.J.terminado&&G.J.p.fase==='fin')return 'fin';for(const q of ['[data-a="tomarPremio"]','[data-a="cerrarAnuncio"]']){const x=document.querySelector(q);if(x)x.click()}return G.J.np});
 if(st==='fin'||st==='sin')await nueva();
 if(Date.now()-t0>prox){prox+=180000;await s.send('HeapProfiler.collectGarbage');const m=Object.fromEntries((await s.send('Performance.getMetrics')).metrics.map(x=>[x.name,x.value]));
  console.log(JSON.stringify({min:Math.round((Date.now()-t0)/60000),juegos:g,np:st,heapMB:+(m.JSHeapUsedSize/1048576).toFixed(1),nodos:m.Nodes,oyentes:m.JSEventListeners,errores:err.length,e:err.slice(-3)}));}}
await b.close()})();
