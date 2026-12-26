// Cuatro casos con supuestos.json, usando el mismo modelo de tools/simular-lanzamiento.js. node sim4.js (desde esta carpeta)
const fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..','..','..','..'),A=require('../supuestos.json');
let cod=fs.readFileSync(path.join(R,'tools','simular-lanzamiento.js'),'utf8').replace(/^#!.*\n/,'');
const ini=cod.indexOf('const ESC = {'),fin=cod.indexOf('const PRECIO');
cod=cod.slice(0,ini)+cod.slice(fin);cod=cod.slice(0,cod.indexOf('const pct = '));
const corrida=new Function('require','process',cod+';return corrida;')(m=>require(m.replace('../src',path.join(R,'src'))),{argv:['','','2000'],env:{}});
const q=(a,p)=>a.slice().sort((x,y)=>x-y)[Math.floor(p*(a.length-1))];
const corre=(e,n=2000)=>Array.from({length:n},()=>corrida(e));
const mezcla=[];
for(const [n,e] of Object.entries(A.casos)){const r=corre(e);const h=A.horas_de_trabajo_24_meses[n];
 const f=k=>[.1,.5,.9].map(p=>Math.round(q(r.map(x=>x[k]),p)));
 console.log(n.padEnd(12),'prob',A.probabilidad[n],'| jugadores',f('jugadores').join('/'),'| ingresos',f('ingresos').join('/'),'| costos',Math.round(r[0].costos),'| neto',f('neto').join('/'),'| USD por hora (mediana)',(q(r.map(x=>x.neto),.5)/((h[0]+h[1])/2)).toFixed(2));
 mezcla.push(...r.slice(0,Math.round(A.probabilidad[n]*2000)));}
console.log('TODOS (ponderado)','neto P10/P50/P90/P99',[.1,.5,.9,.99].map(p=>Math.round(q(mezcla.map(x=>x.neto),p))).join(' / '),'| probabilidad de perder plata',(mezcla.filter(x=>x.neto<0).length/mezcla.length).toFixed(2));
// Qué supuesto mueve más: en «modesto», cada uno en su punta baja y alta, el resto quieto
const base=A.casos.modesto,med=e=>q(corre(e,800).map(x=>x.ingresos),.5);
const malo=A.casos.fracaso,bueno=A.casos.bueno;
const t=['movil','partidas','ecpm','completo','cosm','dona','steam','relleno','viral'].map(k=>[k,Math.round(med({...base,[k]:malo[k]})),Math.round(med({...base,[k]:bueno[k]}))]).sort((a,b)=>(b[2]-b[1])-(a[2]-a[1]));
console.log('Sensibilidad (ingresos medianos, caso modesto):');t.forEach(x=>console.log('  ',x[0].padEnd(9),'de',x[1],'a',x[2]));
