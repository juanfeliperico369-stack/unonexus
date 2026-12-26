// Sensibilidad del complemento: igual que sim4.js, pero con la compra completa en 1–3 % (5–9 % en el excepcional no se usa). node sim5.js
const fs=require('fs'),path=require('path'),M=require('module');
const A=require('../supuestos.json');for(const e of Object.values(A.casos))e.completo=[0.01,0.03];
let c=fs.readFileSync(path.join(__dirname,'sim4.js'),'utf8');c=c.slice(0,c.indexOf('// Qué supuesto mueve'));
new Function('require','__dirname',c)(M.createRequire(__filename),__dirname);
