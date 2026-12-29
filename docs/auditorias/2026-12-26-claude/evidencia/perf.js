const {chromium}=require('playwright');
const URL='file:///home/claude/juego/index.html';
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
for(const rate of [1,4]){
 const c=await b.newContext({viewport:{width:412,height:860},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await c.newPage();
 const s=await c.newCDPSession(p);await s.send('Emulation.setCPUThrottlingRate',{rate});await s.send('Performance.enable');
 const cargas=[];for(let k=0;k<5;k++){const t=Date.now();await p.goto(URL);await p.waitForSelector('.rueda');cargas.push(Date.now()-t);}
 const M=async()=>Object.fromEntries((await s.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
 const med=async(nombre,seg=20)=>{const a=await M();const f=await p.evaluate(seg=>new Promise(r=>{let n=0,peor=0,u=performance.now(),t0=u;function q(t){n++;peor=Math.max(peor,t-u);u=t;if(t-t0<seg*1000)requestAnimationFrame(q);else r({fps:+(n/((t-t0)/1000)).toFixed(1),peorMs:Math.round(peor)})}requestAnimationFrame(q)}),seg);const z=await M();
  console.log(JSON.stringify({rate,nombre,hiloOcupadoPct:+((z.TaskDuration-a.TaskDuration)/(z.Timestamp-a.Timestamp)*100).toFixed(1),jsPct:+((z.ScriptDuration-a.ScriptDuration)/(z.Timestamp-a.Timestamp)*100).toFixed(1),...f,heapMB:+(z.JSHeapUsedSize/1048576).toFixed(1),nodos:z.Nodes,oyentes:z.JSEventListeners}));};
 console.log(JSON.stringify({rate,cargaMs:cargas}));
 await p.waitForTimeout(2000);await med('inicio quieto');
 await p.evaluate(()=>{NexusUI.AJ.tutorial=true;NexusUI.iniciar({modo:'clasico',semilla:3,jugadores:[{nombre:'Tú',tipo:'humano'},{nombre:'A',tipo:'bot',nivel:3},{nombre:'B',tipo:'bot',nivel:3},{nombre:'C',tipo:'bot',nivel:3}]})});
 await p.waitForTimeout(12000);await med('mesa esperando tu turno');
 await p.evaluate(()=>{NexusUI.AJ.auto=true;NexusUI.iniciar({modo:'ataque',semilla:3,jugadores:['A','B','C','D','E','F'].map(n=>({nombre:n,tipo:'bot',nivel:3}))})});
 await med('6 bots jugando Combos Ataque',30);
 await p.evaluate(()=>{NexusUI.AJ.quieto=true});await p.evaluate(()=>NexusUI.ir('inicio'));await p.waitForTimeout(1500);await med('inicio con «reducir animaciones»',15);
 await p.evaluate(()=>{NexusUI.AJ.quieto=false});await c.close();}
await b.close()})();
