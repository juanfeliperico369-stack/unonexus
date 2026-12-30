/* NEXUS CAOS — Los programas de luz (4.0). GLSL ES 3.00, sin librerías. Los usa src/luz.js, que explica el orden de los pases. */
(function (raiz) {
  'use strict';
  const COMUN = `#version 300 es
precision highp float; precision highp int;
uniform sampler2D uRuido;
const float PI=3.14159265;
#ifdef HDR
vec4 guarda(vec3 c){return vec4(c,1.);} vec3 abre(vec4 t){return t.rgb;}
#else
vec4 guarda(vec3 c){c=max(c,0.);return vec4(sqrt(c/(1.+c)),1.);} vec3 abre(vec4 t){vec3 c=t.rgb*t.rgb;return c/max(1.-c,.02);}
#endif
float ruido(vec2 p){return texture(uRuido,p).r;}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*texture(uRuido,p).r;p=p*2.03+.17;a*=.5;}return s;}
float nube3(vec3 p){vec2 q=p.xz+floor(p.y)*vec2(.37,.17);float f=fract(p.y);f=f*f*(3.-2.*f);vec2 t=texture(uRuido,q*.09).rg;return mix(t.x,t.y,f);}
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
float azar(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec2 aPano(vec3 d){return vec2(atan(d.x,d.z)/(2.*PI)+.5,asin(clamp(d.y,-1.,1.))/PI+.5);}
// Brillo especular GGX con Smith y Fresnel de Schlick (el material PBR del juego)
vec3 ggx(vec3 n,vec3 v,vec3 l,float r,vec3 f0){vec3 h=normalize(v+l);float nl=max(dot(n,l),0.),nv=max(dot(n,v),.05),nh=max(dot(n,h),0.),a=r*r,a2=a*a,d=nh*nh*(a2-1.)+1.,k=(r+1.)*(r+1.)/8.;
 return (f0+(1.-f0)*pow(1.-max(dot(v,h),0.),5.))*(a2/(PI*d*d))*nl/((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.);}
// Cáusticas: la red de luz que deja el agua en movimiento
float caustica(vec2 p,float t){p=mod(p,6.2831853)-250.;vec2 i=p;float c=1.;for(int n=0;n<3;n++){float q=t*(1.-3.5/float(n+1));i=p+vec2(cos(q-i.x)+sin(q+i.y),sin(q-i.y)+cos(q+i.x));c+=1./length(vec2(p.x/(sin(i.x+q)/.005),p.y/(cos(i.y+q)/.005)));}c=1.17-pow(c/3.,1.4);return min(pow(abs(c),8.),1.6);}
// Trama de gubia: la sombra no se difumina, se talla en trazos que engordan con la oscuridad
float gubia(vec2 px,float s){float o=ruido(px*.0021)*9.;return smoothstep(1.-s*1.5,1.25-s*1.5,.5+.5*sin((px.y+px.x*.38)*.62+o));}
`;
  const PLENO = `#version 300 es
void main(){gl_Position=vec4(float((gl_VertexID&1)<<2)-1.,float((gl_VertexID&2)<<1)-1.,0.,1.);}`;

  // 1 · Relieve de cada lámina: mapa de normales, altura y rugosidad a partir del dibujo
  const HORNEAR = COMUN + `uniform sampler2D uC,uD;uniform vec2 uTam;uniform float uFuerza;out vec4 o;
float h(vec2 u,float l){vec4 t=textureLod(uD,u,l);return t.r*t.a*1.2+t.a*.35;}
void main(){vec2 uv=gl_FragCoord.xy/uTam,px=1./uTam,g=vec2(0.);
 for(int k=0;k<3;k++){float l=float(k)*1.5+.6;vec2 e=px*exp2(l);g+=vec2(h(uv+vec2(e.x,0.),l)-h(uv-vec2(e.x,0.),l),h(uv+vec2(0.,e.y),l)-h(uv-vec2(0.,e.y),l))*(k==0?.8:k==1?.8:.7);}
 vec2 e=px*1.4;g+=vec2(lum(textureLod(uC,uv+vec2(e.x,0.),.5).rgb)-lum(textureLod(uC,uv-vec2(e.x,0.),.5).rgb),lum(textureLod(uC,uv+vec2(0.,e.y),.5).rgb)-lum(textureLod(uC,uv-vec2(0.,e.y),.5).rgb))*.5;
 vec2 q=uv*uTam/256.;vec2 ve=vec2(q.x*.035+ruido(q*.01)*.02,q.y*.42);g+=vec2(0.,ruido(ve+vec2(0.,.003))-ruido(ve-vec2(0.,.003)))*.2;
 vec3 n=normalize(vec3(-g*uFuerza,1.));vec3 c=texture(uC,uv).rgb;float d=textureLod(uD,uv,0.).r;
 float mn=min(c.r,min(c.g,c.b)),mx=max(c.r,max(c.g,c.b)),azul=smoothstep(.06,.2,min(c.g,c.b)-c.r)*smoothstep(.02,.1,c.b-c.r*1.05);
 float r=mix(.78,.16,azul);r=mix(r,.5,smoothstep(.2,.1,mx));r+=(ruido(vec2(q.x*.02,q.y*.2))-.5)*.1;
 o=vec4(n.xy*.5+.5,d,clamp(r,.05,1.));}`;

  // 2 · Componer: las láminas, de atrás hacia adelante, con su paralaje y su animación
  const V_CAPA = `#version 300 es
uniform vec4 uReg,uVista;uniform vec3 uMx,uMy;out vec2 vUv;
void main(){vec2 u=vec2(float(gl_VertexID&1),float((gl_VertexID&2)>>1));vUv=vec2(u.x,1.-u.y);vec3 p=vec3(uReg.xy+uReg.zw*u,1.);vec2 q=vec2(dot(uMx,p),dot(uMy,p));q=(q-uVista.xy)/uVista.zw;gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0.,1.);}`;
  const COMPONER = COMUN + `uniform sampler2D uC,uR;uniform vec4 uEm[3],uHoja[2];uniform float uAlfa;uniform vec2 uGiro;in vec2 vUv;
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec4 o2;
void main(){vec4 c=texture(uC,vUv);if(c.a<.01)discard;vec4 r=texture(uR,vUv);float e=0.,s=0.,a=c.a*uAlfa;
 for(int k=0;k<3;k++)e+=uEm[k].a*smoothstep(.2,.06,distance(c.rgb,uEm[k].rgb));for(int k=0;k<2;k++)s+=uHoja[k].a*smoothstep(.26,.08,distance(c.rgb,uHoja[k].rgb));
 vec2 n=r.xy*2.-1.;n=vec2(n.x*uGiro.x+n.y*uGiro.y,n.y*uGiro.x-n.x*uGiro.y);
 o0=vec4(c.rgb,a);o1=vec4(n*.5+.5,r.w,a);o2=vec4(r.z,min(e,1.),min(s,1.),a);}`;

  // 3 · Cielo panorámico HDR: dispersión atmosférica, nubes volumétricas, astros y sierras procedurales
  const PANORAMA = COMUN + `uniform vec2 uTam;uniform vec3 uSol,uTinteA,uTinteB;uniform float uDia,uT,uNubes,uPasos;out vec4 o;
vec3 atm(vec3 d,vec3 s){float y=max(d.y,.015),m=1./(y+.15*pow(max(93.885-degrees(acos(y)),.1),-1.253)),c=dot(d,s);vec3 br=vec3(.058,.135,.331)*.55,bm=vec3(.021);
 float hs=max(s.y,-.08),ms=1./(hs+.12);vec3 sol=exp(-(br+bm)*ms*1.15);float r=.0597*(1.+c*c),g=.76,mi=.119*(1.-g*g)/pow(1.+g*g-2.*g*c,1.5);
 return (br*r*3.+bm*mi*2.4)/(br+bm)*(1.-exp(-(br+bm)*m))*sol*11.;}
void main(){vec2 uv=gl_FragCoord.xy/uTam;float a=(uv.x-.5)*2.*PI,e=(uv.y-.5)*PI;vec3 d=vec3(sin(a)*cos(e),sin(e),cos(a)*cos(e));
 vec3 luna=normalize(vec3(-uSol.x,abs(uSol.y)*.8+.25,uSol.z)),luz=uDia>.08?uSol:luna,cl=uDia>.08?mix(vec3(1.9,.8,.35),vec3(1.7,1.55,1.3),smoothstep(0.,.5,uSol.y)):vec3(.24,.3,.46);
 vec3 c=atm(d,uSol)*smoothstep(-.18,.12,uSol.y)+vec3(.014,.022,.055)*(1.+d.y);
 float es=step(.9965,texture(uRuido,uv*vec2(4.,2.)*1.6).b)*(1.-smoothstep(-.1,.15,uSol.y))*smoothstep(0.,.2,d.y);c+=es*1.6;
 float ds=dot(d,luz);c+=cl*(smoothstep(.9994,.9998,ds)*(uDia>.08?38.:9.)+pow(max(ds,0.),220.)*1.6);
 // Nubes: marcha por una losa de aire, con la luz atenuada hacia el astro (Beer)
 if(d.y>.02&&uNubes>.01){float tr=1.;vec3 ac=vec3(0.);float n=uPasos,j=azar(gl_FragCoord.xy);for(float i=0.;i<n;i++){float h=mix(1.2,2.4,(i+j)/n);vec3 p=d*(h/max(d.y,.05));p.x+=uT*.02;vec3 q=vec3(p.x,h*4.,p.z)*1.9;
   float den=nube3(q)*.62+nube3(q*2.7)*.28+nube3(q*6.1)*.1-(1.-uNubes*.62);if(den>0.){den=min(den*5.,1.);float so=nube3(q+luz*.9)*.62+nube3((q+luz*.9)*2.7)*.28-(1.-uNubes*.62);float l=exp(-max(so,0.)*7.);
    vec3 s=cl*l*(.55+pow(max(ds,0.),8.)*1.8)+atm(vec3(0.,1.,0.),uSol)*.35+.01;float al=1.-exp(-den*3.2/n*3.);ac+=tr*al*s;tr*=1.-al;if(tr<.03)break;}}
   float lej=smoothstep(.02,.2,d.y);c=mix(c,c*tr+ac,lej);}
 // Sierras lejanas: tres filos de ruido, cada uno más hundido en la bruma
 vec3 bruma=atm(normalize(vec3(d.x,.03,d.z)),uSol)*smoothstep(-.18,.12,uSol.y)+vec3(.012,.018,.04);
 for(int k=0;k<3;k++){float f=float(k),al=.15-f*.05+(fbm(vec2(uv.x*(2.+f),f*.31))-.5)*(.34-f*.05)+abs(fbm(vec2(uv.x*(6.+f*2.),.7+f))-.45)*.12;float m=smoothstep(.004,-.004,d.y-al);c=mix(c,mix(bruma,(uTinteB*.12+.01)*(cl*.5+.1),.25+f*.25),m);}
 if(d.y<0.)c=mix(c,(uTinteB*.2)*(cl*.4+.1),smoothstep(0.,-.12,d.y));
 o=guarda(c);}`;

  // 4 · Iluminar: aquí se junta todo sobre la lámina
  const ILUMINAR = COMUN + `uniform sampler2D uG0,uG1,uG2,uPanoA,uPanoB,uAntes;uniform vec2 uRes,uAstro,uCam;uniform vec3 uSol,uColSol,uAmb,uPalA,uPalB,uNieblaC,uDestC;uniform vec4 uDest;
uniform float uT,uMezcla,uAgua,uCielo,uNiebla,uRayos,uCaus,uTenue,uHor;uniform int uN;out vec4 o;
vec3 pano(vec3 d,float l){vec2 q=aPano(d);return mix(abre(textureLod(uPanoA,q,l)),abre(textureLod(uPanoB,q,l)),uMezcla);}
void main(){vec2 uv=gl_FragCoord.xy/uRes,as=vec2(uRes.x/uRes.y,1.);vec4 g0=texture(uG0,uv),g1=texture(uG1,uv),g2=texture(uG2,uv);
 vec3 alb=pow(g0.rgb,vec3(2.2));float z=g2.r,ru=g1.z,j=azar(gl_FragCoord.xy+mod(uT*60.,64.)*5.588);vec2 nx=g1.xy*2.-1.;
 float cielo=uCielo*smoothstep(.1,.05,z),tinta=1.-smoothstep(.1,.2,lum(g0.rgb));
 float agua=uAgua>0.?smoothstep(.002,-.01,uv.y-uAgua)*smoothstep(.42,.26,ru)*(1.-cielo):0.;
 if(agua>0.){vec2 q=vec2(uv.x*as.x,uv.y)*vec2(.045,.2)/(.35+1.4*(uAgua-uv.y));float w=uT*.0012;nx+=(vec2(ruido(q+w)-.5,ruido(q*1.7-w+.4)-.5)+vec2(ruido(q*2.9-w*1.7)-.5,ruido(q*3.7+w*2.+.2)-.5)*.5)*agua*.5;}
 vec3 n=normalize(vec3(nx,sqrt(max(.04,1.-dot(nx,nx))))),v=vec3(0.,0.,1.);
 // Oclusión ambiental: cuánto tapan las láminas de adelante
 float ao=0.;for(int k=0;k<3;k++){float l=float(k)*1.4+1.8;ao+=max(0.,textureLod(uG2,uv,l).r-z)*(1.-float(k)*.2);}ao=exp(-ao*2.6);
 // Sombra direccional suave: marcha por el mapa de altura hacia la luz
 vec2 ls=normalize(uSol.xy+vec2(1e-3))/as;float oc=0.;for(int i=0;i<uN;i++){float t=(float(i)+j)/float(uN);float h=textureLod(uG2,uv+ls*t*.11,1.+t*2.).r;oc=max(oc,smoothstep(.015,.11,h-z-t*.1)*(1.-t*.75));}
 float som=1.-oc*.82*(1.-cielo);
 float nl=dot(n,uSol),dif=smoothstep(-.05,1.,nl);dif=mix(dif,floor(dif*4.+.5)/4.,.3);
 // Dispersión subsuperficial: la luz entra por hojas, hielo y nubes y sale teñida
 float gr=1.-textureLod(uG2,uv,4.).a*.35;vec3 sub=alb*uColSol*g2.b*(pow(clamp(dot(-uSol.xy,nx)+.55,0.,1.),2.)*.9+smoothstep(-.7,.6,nl)*.45)*gr;
 vec3 irr=pano(normalize(n+vec3(0.,.35,0.)),5.);vec3 amb=uAmb*(.72+.28*n.y)+irr*.16;
 vec3 c=alb*(amb*ao+uColSol*dif*som)+sub*mix(1.,som,.5);
 // Reflejo del entorno con la rugosidad de cada material y luz de borde (Fresnel)
 vec3 r=reflect(-v,n);float fr=pow(1.-n.z,2.),bri=(1.-ru)*(1.-ru);c+=(ggx(n,v,uSol,max(ru,.12),vec3(.04))*uColSol*som*.9+pano(r,ru*6.)*bri*(.05+fr*.4)*smoothstep(.75,.3,ru)*ao)*(1.-cielo)*(1.-tinta*.6);
 c+=uColSol*fr*smoothstep(0.,.5,dot(nx,uSol.xy))*.3*som*(1.-cielo)*(.35+alb);c=mix(c,alb*(uAmb*ao+uColSol*.3),tinta*.72*(1.-cielo));
 // Luz del golpe: la carta que cae ilumina el lugar
 vec2 dd=(uv-uDest.xy)*as;float di=uDest.z/(1.+dot(dd,dd)*26.);c+=alb*uDestC*di*(.45+.55*clamp(dot(n,normalize(vec3(-dd,.25))),0.,1.));
 if(cielo>0.){vec2 q=(uv-.5)*as;vec3 d=normalize(vec3(q.x*1.15+uCam.x,(uv.y-uHor)*1.25,.8));vec3 p=pano(d,0.);float y=lum(p);vec3 pal=pow(mix(uPalB,uPalA,smoothstep(uHor,1.,uv.y)),vec3(2.2));
  float ye=y/(y*.5+.32);vec3 gra=mix(p*.4,pal*ye*1.45,.78);vec3 pin=alb*(uAmb*.75+uColSol*.42);c=mix(c,mix(pin,gra,.52)*(.75+.5*smoothstep(0.,.25,lum(alb)))+pin*g2.g,cielo);}
 c+=pow(alb,vec3(1.3))*g2.g*(2.1+.7*sin(uT*7.+uv.x*9.)*ruido(vec2(uT*.13,.2)));
 if(agua>0.){float ds=uAgua-uv.y;vec2 m=vec2(uv.x+nx.x*(.012+ds*.09),2.*uAgua-uv.y+nx.y*(.01+ds*.12));vec3 re=vec3(0.);for(int k=-1;k<=1;k++)re+=abre(textureLod(uAntes,clamp(m+vec2(0.,float(k)*.006*(1.+ds*8.)),.002,.998),1.));
  float f=mix(.62,.2,smoothstep(0.,.42,ds));c=mix(c,re/3.,f*agua*(1.-tinta));
  vec2 pc=vec2(uv.x*as.x,uv.y*2.2)*vec2(15.,15.)/(.5+ds*2.);c+=uColSol*alb*caustica(pc,uT*.55)*uCaus*agua*smoothstep(0.,.25,ds)*2.2;
  c+=uColSol*pow(max(0.,1.-abs(uv.x-uAstro.x+nx.x*.5)*5.),3.)*smoothstep(.12,.3,nx.y+.13)*agua*.5;}
 // Sombra tallada con gubia
 float osc=(1.-som*mix(.55,1.,dif))*(1.-cielo)*(1.-tinta);c*=1.-gubia(gl_FragCoord.xy*(860./uRes.y),osc*.62)*.34*osc;
 // Niebla volumétrica por profundidad y altura
 float w=fbm(vec2(uv.x*as.x*.008+uT*.00025,uv.y*.014-uT*.0001))*.8+ruido(vec2(uv.x*.018-uT*.0004,uv.y*.034))*.35;float nb=uNiebla*(1.-exp(-(1.-z)*(1.-z)*2.))*smoothstep(1.,uHor-.35,uv.y)*smoothstep(.2,.8,w)*(1.-cielo*.65);
 vec2 da=(uv-uAstro)*as;float mie=exp(-dot(da,da)*7.);c=mix(c,uNieblaC*(uAmb+uColSol*(.35+mie)),clamp(nb,0.,.85));
 // Luz volumétrica: haces que nacen en el astro y se cortan con lo que tapa el cielo
 if(uRayos>0.){vec2 p=uv,st=(uAstro-uv)/float(uN+2)*.92;p+=st*j;float s=0.,k=1.;for(int i=0;i<uN+2;i++){vec4 q=textureLod(uG2,p,1.5);s+=(smoothstep(.12,.03,q.r)+q.g)*k;k*=.9;p+=st;}
  float hz=.55+.9*ruido(vec2(atan(da.y,da.x)*.05,uT*.004));c+=uColSol*s/float(uN+2)*hz*exp(-dot(da,da)*2.6)*uRayos*(1.-g2.g*.85);}
 c*=uTenue;vec3 an=abre(texture(uAntes,uv));o=guarda(mix(max(c,0.),min(an,8.),.34));}`;

  // 5 · Geometría procedural: mesa, piedras, cristales, engranes, hojas y gotas
  const V_MALLA = `#version 300 es
in vec3 aP,aN;uniform mat3 uGiro3;uniform vec3 uPos,uEsc;uniform vec4 uMarco;uniform vec2 uRes;uniform float uElev,uBorde,uEspejo,uHondo;uniform vec2 uJit;out vec3 vN,vP,vL;out vec2 vPx;
void main(){vL=aP;vec3 p=uGiro3*(aP*uEsc)+uPos,n=normalize(uGiro3*(aN/uEsc));p+=n*uBorde;if(uEspejo>.5){p.y=-p.y;n.y=-n.y;}vP=p;float c=cos(uElev),s=sin(uElev);
 vec3 q=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);vN=vec3(n.x,n.y*c-n.z*s,n.y*s+n.z*c);vPx=uMarco.xy+q.xy*uMarco.z;gl_Position=vec4((vPx+uJit)/uRes*2.-1.,-q.z*.2+uHondo,1.);}`;
  const MALLA = COMUN + `uniform sampler2D uPanoA,uPanoB,uC,uR;uniform vec2 uRes;uniform vec3 uSol,uColSol,uAmb,uColor,uBrasa,uDestC;uniform vec4 uMat,uMarco,uDest,uCaja[4];uniform vec3 uCajaC[4];uniform float uMezcla,uT,uTipo,uTenue,uElev,uAlfa,uEspejo,uCaus;in vec3 vN,vP,vL;in vec2 vPx;out vec4 o;
// uMat: rugosidad, metal, subsuperficie, brasa
vec3 pano(vec3 d,float l){float c=cos(uElev*.6),s=sin(uElev*.6);d=vec3(d.x,d.y*c+d.z*s,d.z*c-d.y*s);vec2 q=aPano(d);return mix(abre(textureLod(uPanoA,q,l)),abre(textureLod(uPanoB,q,l)),uMezcla);}
float caja(vec2 p,vec4 b){vec2 d=abs(p-b.xy)-b.zw;return length(max(d,0.))+min(max(d.x,d.y),0.);}
void main(){if(uTipo>8.5){o=vec4(guarda(vec3(.012,.006,.03)*uTenue).rgb,1.);return;}
 vec3 n=normalize(vN),v=vec3(0.,0.,1.),b=pow(uColor,vec3(2.2)),em=vec3(0.);float r=uMat.x,som=1.,ao=1.,red=0.;vec3 tinte=vec3(0.);
 if(uTipo<.5){vec3 q=vL*.55;float k=ruido(q.xy*.05+q.z*.02)*.5+ruido(q.yz*.09+.3)*.5,w=abs(ruido(q.xz*.03+.6)-.5);b*=.62+.75*k;n=normalize(n+(vec3(ruido(q.yz*.06+.1),ruido(q.xz*.06+.2),ruido(q.xy*.06+.3))-.5)*.4*(1.-uMat.z));r=clamp(r+(k-.5)*.4,.06,1.);em=uBrasa*uMat.w*smoothstep(.05,.0,w)*(2.4+sin(uT*2.+vL.x*4.));ao=.6+.4*smoothstep(-1.,.4,vL.y);}
 if(uTipo>.5&&uTipo<1.5){vec2 u=vL.xz*vec2(.5,-.5)*vec2(1.,1.)+.5;vec4 t=texture(uC,u),m=texture(uR,u);vec3 a=pow(t.rgb,vec3(2.2));float k=ruido(vec2(vL.x*.008,vL.z*.05));b=mix(b,a,t.a)*(.8+.4*k);vec2 g=m.xy*2.-1.;n=normalize(n+vec3(g.x,g.y*.7,-g.y*.4)*.95+(vec3(.5,.5,ruido(vec2(vL.x*.012,vL.z*.11)))-.5)*.34);
  r=clamp(r+(ruido(vec2(vL.x*.01,vL.z*.07))-.5)*.25,.05,1.);em=uBrasa*uMat.w*smoothstep(.3,.1,distance(t.rgb,pow(uBrasa,vec3(.4545))))*(2.2+.8*sin(uT*1.7+vL.x*5.));
  vec2 p=vPx;float es=uMarco.z;vec2 so=-normalize(uSol.xy+.001)*es*.05/max(uSol.z,.35);
  for(int i=0;i<4;i++)if(uCaja[i].z>0.){float d=caja(p-so,uCaja[i]);som*=mix(.18,1.,smoothstep(-es*.03,es*.11,d));float c=caja(p,uCaja[i]);ao*=mix(.42,1.,smoothstep(0.,es*.09,c));tinte+=pow(uCajaC[i],vec3(2.2))*exp(-max(c,0.)/(es*(.05+r*.16)))*(1.-r*.7);}
  float bo=length(vL.xz);ao*=mix(1.,.72,smoothstep(.7,1.,bo));
  if(uCaus>0.)em+=uColSol*caustica(vL.xz*5.,uT*.5)*uCaus*b*2.6;}
 if(uTipo>1.5&&uTipo<2.5){float ag=atan(vL.z,vL.x)/6.2831853,k=fbm(vec2(ag*.125,vL.y*.05)),g=abs(ruido(vec2(ag*.0625,vL.y*.03+.2))-.5);b*=.5+.8*k;n=normalize(n+vec3(ruido(vL.xy*.07)-.5,ruido(vL.zy*.07+.2)-.5,0.)*.8);ao=mix(1.,.25,smoothstep(0.,-.9,vL.y));em=uBrasa*uMat.w*smoothstep(.06,0.,g)*2.2;}
 float nl=dot(n,uSol),dif=smoothstep(-.02,1.,nl);dif=mix(dif,floor(dif*4.+.5)/4.,.35);vec3 f0=mix(vec3(.045),b,uMat.y),ref=reflect(-v,n);
 vec3 c=b*(1.-uMat.y*.75)*(uAmb*(.6+.4*n.y)*ao+pano(n,5.)*.25*ao+uColSol*dif*som);
 c+=b*uColSol*uMat.z*(pow(clamp(1.-abs(n.z),0.,1.),2.)*.8+smoothstep(-.9,.5,nl)*.4);
 float fr=pow(1.-max(n.z,0.),3.);vec3 F=f0+(max(vec3(1.-r),f0)-f0)*fr;c+=pano(ref,r*6.)*F*ao*(1.+uMat.y*.8)+ggx(n,v,uSol,max(r,.08),f0)*uColSol*som*1.5;
 c+=uColSol*fr*.4*smoothstep(-.2,.6,nl)+tinte*.32*(uAmb+uColSol*.5);
 vec2 dd=(vPx-uDest.xy*uRes)/uMarco.z;c+=b*uDestC*uDest.z/(1.+dot(dd,dd)*3.5);
 float osc=(1.-som*mix(.5,1.,dif));c*=1.-gubia(vPx*(860./uRes.y),osc*.6)*.36*osc;c+=em;if(uEspejo>.5)c*=smoothstep(.75,.0,-vP.y);
 o=vec4(guarda(c*uTenue).rgb,uAlfa);}`;

  // 6 · Partículas con desenfoque de movimiento: cada una se estira lo que recorre mientras el obturador está abierto
  const V_PART = `#version 300 es
uniform sampler2D uRuido;uniform vec2 uRes;uniform vec4 uVel,uTamP;uniform float uT,uGiro,uObt,uCuantas;uniform vec3 uCols[4];out vec2 vQ;out vec4 vC;out float vF;
float h(float n){return fract(sin(n*91.345)*47453.5453);}
void main(){float i=float(gl_InstanceID);vec2 q=vec2(float(gl_VertexID&1),float((gl_VertexID&2)>>1))*2.-1.;float a=h(i+.1),b=h(i+.2),c=h(i+.3),d=h(i+.4),z=.35+d*d*1.5;
 vec2 v=vec2(mix(uVel.x,uVel.y,a),mix(uVel.z,uVel.w,b))*z,p;float s=mix(uTamP.x,uTamP.y,c)*z*uRes.y/860.;
 if(uGiro>.5){float R=fract(c-uT*.012*(1.4-c))*.62+.05,g=a*6.283+uT*(.14/(R+.12));p=vec2(cos(g),sin(g))*R*max(uRes.x,uRes.y)+uRes*vec2(.5,.56);v=vec2(-sin(g),cos(g))*2.4;}
 else{vec2 t=(uRes+80.);p=mod(vec2(a,c+d)*t+v*uT*30.*uRes.y/860.+vec2(sin(uT*.6+i)*14.,cos(uT*.4+i*1.7)*8.)*z,t)-40.;}
 float L=length(v);vec2 e=L>.01?v/L:vec2(1.,0.),n=vec2(-e.y,e.x);float la=uTamP.z*(1.+0.)*z*uRes.y/860.+L*uObt*uRes.y/860.;
 if(uTamP.w>1.5){float g=uT*(1.+a)+i;e=vec2(cos(g),sin(g));n=vec2(-e.y,e.x)*(.35+.65*abs(sin(g*1.3)));la=s*.7;}
 vec2 r=p+e*q.x*(s+la)+n*q.y*s;vQ=q;vF=s/(s+la);float par=uTamP.w>.5&&uTamP.w<1.5?.5+.5*sin(uT*1.4+i*2.):1.;vC=vec4(uCols[int(h(i+.7)*3.99)],par*smoothstep(1.7,1.,z)*step(i,uCuantas));gl_Position=vec4(r/uRes*2.-1.,0.,1.);}`;
  const PART = COMUN + `uniform float uFormaP,uTenue;uniform vec3 uColSol,uAmb;in vec2 vQ;in vec4 vC;in float vF;out vec4 o;
void main(){vec3 c=pow(vC.rgb,vec3(2.2));float a;
 if(uFormaP>1.5){float x=vQ.x,w=(1.-x*x)*(.55+.2*x);a=smoothstep(w+.08,w-.08,abs(vQ.y));float ner=smoothstep(.06,.0,abs(vQ.y))*.5;c=c*(uAmb+uColSol*(.6+.7*smoothstep(1.,-1.,vQ.y)))*(1.-ner);o=vec4(guarda(c*uTenue).rgb*a*vC.a,a*vC.a);return;}
 float x=max(0.,abs(vQ.x)-(1.-vF))/max(vF,.02),d=length(vec2(x,vQ.y));a=exp(-d*d*3.4)*smoothstep(1.,.7,d)*vC.a*mix(1.,.6,1.-vF);
 vec3 l=c*(uFormaP>.5?vec3(2.6):uAmb*1.2+uColSol*1.4);o=vec4(guarda(l*uTenue).rgb*a,uFormaP>.5?a*.25:a*.7);}`;

  // 7 · Estela de la carta en el aire
  const V_ESTELA = `#version 300 es
in vec4 aE;uniform vec2 uRes;out vec2 vQ;void main(){vQ=aE.zw;gl_Position=vec4(aE.xy/uRes*2.-1.,0.,1.);}`;
  const ESTELA = COMUN + `uniform vec3 uColor;in vec2 vQ;out vec4 o;void main(){float a=(1.-vQ.y*vQ.y)*vQ.x*vQ.x*(.55+.6*ruido(vec2(vQ.x*.6,vQ.y*.4)));vec3 c=pow(uColor,vec3(2.2))*1.8;o=vec4(guarda(c).rgb*a*.8,a*.3);}`;

  // 8 · Revelado: resplandor, desenfoque de movimiento, etalonaje, ACES, viñeta y grano
  const REVELAR = COMUN + `uniform sampler2D uL;uniform vec2 uRes,uMov;uniform float uRadial,uT,uBloom,uExpo,uNoche,uSat;uniform vec3 uSombraC,uLuzC;out vec4 o;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 lee(vec2 u){return abre(textureLod(uL,u,0.));}
void main(){vec2 uv=gl_FragCoord.xy/uRes;vec3 c;vec2 m=uMov+(uv-.5)*uRadial;
 if(dot(m,m)>1e-7){c=vec3(0.);float j=azar(gl_FragCoord.xy);for(int i=0;i<8;i++)c+=lee(uv-m*((float(i)+j)/8.-.5));c/=8.;}else c=lee(uv);
 vec3 b=vec3(0.);vec2 px=1./uRes;for(int k=2;k<7;k++){float l=float(k);vec2 e=px*exp2(l)*.6;vec3 s=abre(textureLod(uL,uv+e,l))+abre(textureLod(uL,uv-e,l))+abre(textureLod(uL,uv+vec2(e.x,-e.y),l))+abre(textureLod(uL,uv+vec2(-e.x,e.y),l));b+=max(s*.25-.62,0.)*(k<4?.3:.2);}
 c+=b*uBloom;c*=uExpo;
 // Etalonaje: sombras hacia la tinta, luces hacia la hora del día
 float y=lum(c);c=mix(c,c*uSombraC,smoothstep(.35,0.,y)*.55);c*=mix(vec3(1.),uLuzC,smoothstep(.15,.9,y)*.5);c=mix(vec3(lum(c)),c,uSat);
 float m1=max(c.r,max(c.g,c.b))+1e-4;c=mix(aces(c),c/m1*aces(vec3(m1)),.55);c=pow(clamp(c,0.,1.),vec3(1./2.2));vec2 q=uv-.5;c*=1.-dot(q,q)*.55;c+=(azar(gl_FragCoord.xy+fract(uT)*97.)-.5)*.022;o=vec4(c,1.);}`;
  raiz.LuzGLSL = { PLENO, HORNEAR, V_CAPA, COMPONER, PANORAMA, ILUMINAR, V_MALLA, MALLA, V_PART, PART, V_ESTELA, ESTELA, REVELAR };
})(window);
