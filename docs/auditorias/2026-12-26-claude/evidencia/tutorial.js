const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
const out=[];
await Promise.all([...Array(24).keys()].map(k=>k+1).map(async s=>{const c=await b.newContext({viewport:{width:412,height:860},hasTouch:true,isMobile:true,locale:'es-CO'});const p=await c.newPage();
await p.goto('file:///home/claude/juego/index.html');await p.waitForTimeout(700);
// camino real: tocar Clásico y Jugar, sin tocar nada más
await p.tap('.nucleo');await p.waitForTimeout(500);await p.tap('[data-a="rapida"]');await p.waitForTimeout(25000);
const r=await p.evaluate(()=>{const G=NexusUI.G,J=G.J;return {reglasAbiertas:!!document.querySelector('#capa [data-a="cerrar"]'),turno:J.p.turno,fase:J.p.fase,fin:J.p.fin&&{g:J.p.fin.ganador,tipo:J.p.fin.tipo},misCartas:J.jug[0].mano.length,puntos:J.jug.map(j=>j.puntos),resumen:!!document.querySelector('[data-a="siguiente"]'),np:J.np,enMesa:J.p.mesa.length,ult:G.ultimo&&G.ultimo.t}});
out.push(r);console.log(s,JSON.stringify(r));if(s===1||r.fin)await p.screenshot({path:`shots/tut-${s}.png`});await c.close();}));
await b.close()})();
