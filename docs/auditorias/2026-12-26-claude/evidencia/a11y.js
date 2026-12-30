const {chromium}=require('/home/claude/work/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
const p=await b.newPage({viewport:{width:412,height:860},hasTouch:true,reducedMotion:'reduce',locale:'es-CO'});
await p.goto('file:///home/claude/juego/index.html');await p.waitForTimeout(1500);
const audit=async n=>{const r=await p.evaluate(()=>{const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&r.top<innerHeight&&r.bottom>0};
 const bt=[...document.querySelectorAll('button,[role=button],[onclick],input,select')].filter(vis);
 const sin=bt.filter(e=>!(e.getAttribute('aria-label')||e.textContent.trim()||e.title||e.value)).map(e=>e.outerHTML.slice(0,90));
 const lum=c=>{const [r,g,b]=c.map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
 const rgb=s=>{const m=s.match(/[\d.]+/g);return m?m.map(Number):[0,0,0,0]};const bajos=[];
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t;while(t=w.nextNode()){const e=t.parentElement;if(!t.textContent.trim()||!vis(e)||e.closest('svg'))continue;
  let a=e,bg=null,op=1;while(a){const s=getComputedStyle(a);op*=+s.opacity;const c=rgb(s.backgroundColor);if(!bg&&(c.length<4||c[3]>.9))bg=c;a=a.parentElement}
  if(!bg||op<.9)continue;const fg=rgb(getComputedStyle(e).color);const L1=lum(fg.slice(0,3)),L2=lum(bg.slice(0,3)),k=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);const px=parseFloat(getComputedStyle(e).fontSize);
  if(k<(px>=24?3:4.5))bajos.push([t.textContent.trim().slice(0,30),+k.toFixed(2),px])}
 return {botones:bt.length,sinNombre:sin,bajos:bajos.slice(0,10),lang:document.documentElement.lang,live:document.querySelectorAll('[aria-live]').length,cartas:[...document.querySelectorAll('[class*=carta]')].filter(vis).slice(0,4).map(e=>e.tagName+' '+(e.getAttribute('aria-label')||'(sin etiqueta)'))}});console.log(n,JSON.stringify(r))};
await audit('inicio');
await p.getByText('Clásico',{exact:true}).first().click();await p.waitForTimeout(600);await audit('modo');
await p.getByText(/^Jugar$/i).first().click().catch(e=>console.log('no jugar'));await p.waitForTimeout(900);await audit('reglas');
await p.getByText(/^EMPEZAR$/i).first().click().catch(e=>console.log('no empezar'));await p.waitForTimeout(2500);await audit('mesa');
await p.screenshot({path:'/home/claude/work/shots/a11y-mesa.png'});
const cdp=await p.context().newCDPSession(p);await cdp.send('Emulation.setEmulatedVisionDeficiency',{type:'deuteranopia'});await p.screenshot({path:'/home/claude/work/shots/a11y-deut.png'});
await b.close()})();
