// El cielo de cada día. Se dibuja con la hora real (posición del sol) y con el ánimo como clima:
// 1 tormenta, 2 nublado, 3 variable, 4 despejado, 5 radiante. 0 es sin definir.
const RAD = Math.PI / 180;

/* ---------- sol y luna ---------- */
// Altura del sol en grados y avance del día (0 amanece, 1 atardece) para una latitud y longitud.
export function sol(d, lat = -34.6, lon = -58.4) {
  const dia = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) / 864e5 - Date.UTC(d.getUTCFullYear(), 0, 0) / 864e5;
  const h = d.getUTCHours() + d.getUTCMinutes() / 60, g = 2 * Math.PI / 365 * (dia - 1 + (h - 12) / 24);
  const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g);
  const tst = h * 60 + eq + 4 * lon, ha = (tst / 4 - 180), H = ((ha + 540) % 360 - 180) * RAD, L = lat * RAD;
  const alt = Math.asin(Math.sin(L) * Math.sin(dec) + Math.cos(L) * Math.cos(dec) * Math.cos(H)) / RAD;
  const c = -Math.tan(L) * Math.tan(dec), H0 = Math.acos(Math.max(-1, Math.min(1, c)));
  return { alt, av: Math.max(-.25, Math.min(1.25, (H + H0) / (2 * H0))), am: H < 0 };
}
export const luna = d => { const p = ((d.getTime() / 864e5 + 2440587.5 - 2451550.1) / 29.530588853) % 1; return p < 0 ? p + 1 : p; };
// Fase para el tema: amanecer, dia, atardecer, noche
export function fase(d = new Date()) { const s = sol(d); return s.alt > 9 ? 'dia' : s.alt < -7 ? 'noche' : s.am ? 'amanecer' : 'atardecer'; }

/* ---------- color ---------- */
const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255);
const lin = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4, gam = c => c <= .0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - .055;
const aLab = c => { const [r, g, b] = c.map(lin), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b); return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; };
const deLab = ([L, a, b]) => { const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(c => Math.max(0, Math.min(1, gam(Math.max(0, c))))); };
const mezcla = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
// altura del sol: cenit, medio, horizonte, resplandor, nube con luz, nube en sombra
const K = am => [
  [-18, '#070c24', '#101a40', '#22305f', '#33427a', '#32406f', '#111936'],
  [-11, '#0b1230', '#1f2452', '#463c70', '#7c5482', '#4a4676', '#171a3a'],
  [-5, '#182456', am ? '#5b5690' : '#604a86', am ? '#dd8f94' : '#e0806f', '#ffb183', am ? '#e3a0a6' : '#e58d7c', '#3a3564'],
  [-.5, '#2a4686', am ? '#9186bd' : '#8d74ae', am ? '#ffbfa6' : '#ffa877', '#ffd8a2', am ? '#ffd0bd' : '#ffc19a', '#6a5b8c'],
  [6, '#3069b0', '#7ba7d6', am ? '#ffe0c2' : '#ffdca4', '#fff0c9', '#fff0dc', '#8f94b4'],
  [16, '#2566bd', '#5da2e2', '#c9e2f3', '#fffbe9', '#ffffff', '#9fb4cf'],
  [40, '#1f5fb9', '#4c97df', '#b9dcf4', '#ffffff', '#ffffff', '#a3b9d4']
].map(k => [k[0], ...k.slice(1).map(c => aLab(hex(c)))]);
const KA = K(true), KP = K(false);
// clima: cuánto se va hacia el gris, cuánto oscurece, cobertura de nubes, brillo del sol, lluvia, bruma
const CLIMA = [
  { gris: 0, osc: 0, nub: .22, sol: .9, lluvia: 0, bruma: 0 }, { gris: .84, osc: .50, nub: .98, sol: 0, lluvia: 1, bruma: .12 }, { gris: .58, osc: .10, nub: .84, sol: .12, lluvia: 0, bruma: .35 },
  { gris: .20, osc: 0, nub: .60, sol: .75, lluvia: 0, bruma: .15 }, { gris: 0, osc: 0, nub: .36, sol: 1, lluvia: 0, bruma: 0 }, { gris: -.16, osc: 0, nub: .14, sol: 1.75, lluvia: 0, bruma: 0 }
];
const GRIS = aLab(hex('#74829a')), HONDO = aLab(hex('#10182c'));
export function colores(alt, am, m) {
  const T = am ? KA : KP, a = Math.max(-18, Math.min(40, alt)); let i = 0; while (i < T.length - 2 && a > T[i + 1][0]) i++;
  const t = (a - T[i][0]) / (T[i + 1][0] - T[i][0]), w = CLIMA[m] || CLIMA[0];
  return [1, 2, 3, 4, 5, 6].map(j => {
    let c = mezcla(T[i][j], T[i + 1][j], t);
    if (w.gris) { const g = [c[0] * .82 + GRIS[0] * .18, GRIS[1], GRIS[2]]; c = mezcla(c, j === 4 ? [c[0] * .8, GRIS[1], GRIS[2]] : g, w.gris); }
    if (w.osc) c = mezcla(c, HONDO, w.osc * (j === 3 ? .5 : j === 5 ? .62 : 1));
    return deLab(c);
  });
}
export const css = c => `rgb(${c.map(x => Math.round(x * 255)).join(',')})`;

/* ---------- shader ---------- */
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;
#if RARO==7
#define NF 1
#else
#define NF 9
#endif
#if RARO==4
#define RL .150
#else
#define RL .058
#endif
uniform vec2 R;uniform float T,seed,nub,luzS,lluvia,bruma,noche,hy,luna,estre,vivo,apa,velo;uniform vec2 S,M;uniform vec3 c0,c1,c2,c3,c4,c5;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;mat2 m=mat2(1.62,1.18,-1.18,1.62);for(int i=0;i<5;i++){s+=a*ns(p);p=m*p+7.3;a*=.5;}return s;}
float fb3(vec2 p){float a=.55,s=0.;mat2 m=mat2(1.62,1.18,-1.18,1.62);for(int i=0;i<3;i++){s+=a*ns(p);p=m*p+7.3;a*=.5;}return s;}
vec3 fondo(float q){vec3 c=mix(c2,c1,smoothstep(0.,.46,q));return mix(c,c0,smoothstep(.28,1.05,q));}
void main(){
  vec2 u=gl_FragCoord.xy/R;float a=R.x/(R.y*(1.-hy));vec2 w=vec2((u.x-.5)*a,0.);
  float agua=step(u.y,hy);float yy=mix(u.y,hy+(hy-u.y)*1.5,agua);
  float on=0.;if(agua>.5){float z=(hy-u.y)/hy;on=(ns(vec2(w.x*7.+T*.10,z*34.+T*.35))-.5)*.05*(.3+z);yy+=on;}
  float q0=(yy-hy)/(1.-hy);float q=clamp(q0,0.,1.);
  vec3 c=fondo(q);
  vec2 s=vec2((S.x-.5)*a,S.y);float d=distance(vec2(w.x+on*2.,q0),s);
  vec3 br0=min(c3*(exp(-d*d*4.2)*.36+exp(-d*7.)*.60)*luzS,vec3(.96));c=1.-(1.-c)*(1.-br0);
  if(noche>.01){
    vec2 g=vec2(w.x,q0)*30.;vec2 id=floor(g),f=fract(g)-.5;float r=h1(id+seed);vec2 o=(vec2(h1(id+1.7+seed),h1(id+9.1+seed))-.5)*.7;
    float st=step(1.-estre,r)*smoothstep(.11,.0,length(f-o))*(.45+.55*h1(id+3.3))*(.75+.25*sin(T*1.3+r*90.));
    vec2 g2=vec2(w.x,q0)*62.+13.;vec2 i2=floor(g2);float r2=h1(i2+seed*1.3);st+=step(1.-estre*.8,r2)*smoothstep(.22,.0,length(fract(g2)-.5))*.35;
    c+=vec3(.92,.94,1.)*st*noche*smoothstep(.02,.35,q)*(1.-agua*.7);
    vec2 m=(vec2(w.x,q0)-vec2((M.x-.5)*a,M.y))/RL;float r3=length(m);
    if(luna>=0.){float k=cos(6.28318*luna),e=sqrt(max(0.,1.-m.y*m.y));float lit=luna<.5?smoothstep(-.12,.12,-m.x-k*e):smoothstep(-.12,.12,m.x-k*e);
      float dis=smoothstep(1.03,.95,r3);
#if RARO==4
      float ma=smoothstep(.36,.62,fb3(m*1.55+7.7));float cr=mix(.70,1.,ma)*(.95+.09*fb3(m*7.));dis=smoothstep(1.012,.985,r3);c+=vec3(1.,.84,.62)*(exp(-max(r3-1.,0.)*2.4)*.30+exp(-r3*.42)*.16)*(1.-agua*.6);c=mix(c,mix(vec3(1.,.80,.55),vec3(1.,.95,.82),smoothstep(-1.,.7,m.y))*cr,dis*(1.-agua));}
#else
      float cr=.90+.16*fb3(m*2.4+seed);c=mix(c,vec3(1.,.965,.88)*cr,dis*lit*noche*.96);c+=vec3(.75,.8,1.)*exp(-r3*.55)*.20*noche*(.35+.65*abs(sin(3.14159*luna)));}
#endif
  }
  vec2 z0=vec2(w.x,q0);float cielo=smoothstep(-.02,.06,q0);vec3 ca=c;
#if RARO==8
  { vec2 g=z0-vec2(.02,.56);g=vec2(g.x*.58+g.y*.81,g.y*.58-g.x*.81);float ba=exp(-g.y*g.y*22.),nu=fbm(g*vec2(2.6,5.)+seed),po=smoothstep(.40,.72,fbm(g*vec2(3.6,9.)+9.+seed));
    c+=mix(vec3(.24,.28,.62),vec3(1.,.74,.78),smoothstep(.34,.78,nu))*ba*(.25+nu*1.05)*(1.-po*.82*exp(-g.y*g.y*70.))*.62*noche*cielo;
    float po2=0.;for(int i=0;i<3;i++){float fi=float(i);vec2 g3=mat2(.80,.60,-.60,.80)*z0*(46.+fi*31.)+fi*5.3;for(int j=0;j<1;j++){vec2 i3=floor(g3),o3=(vec2(h1(i3+1.7+fi),h1(i3+9.1+seed))-.5)*.86;float r8=h1(i3+seed+fi*3.);po2+=step(1.-.10-.42*ba,r8)*smoothstep(.17+.05*fi,.0,length(fract(g3)-.5-o3))*(.22+.78*h1(i3+4.));g3=g3.yx*1.07+3.1;}}
    c+=vec3(.95,.95,1.)*po2*.70*noche*cielo; }
#elif RARO==10
  for(int i=0;i<3;i++){ float fi=float(i),ba=.26+.12*fi+.10*sin(w.x*(2.3+fi)+T*.12+fi*1.9+seed)+.10*(ns(vec2(w.x*4.6+fi*9.,T*.09))-.5),h=q0-ba;
    float co=(.42+.58*ns(vec2(w.x*46.+fi*31.+T*.22,fi)))*(.55+.45*ns(vec2(w.x*7.+fi*13.-T*.1,3.)));float f=smoothstep(-.018,.014,h)*exp(-max(h,0.)*(4.6-fi*.7))*co;
    c+=mix(vec3(.20,1.,.60),vec3(.98,.34,.78),smoothstep(.05,.40,h))*f*(.62-.14*fi)*noche; }
#elif RARO==9
  { vec2 k=z0-vec2(-.10,.60);vec2 di=normalize(vec2(.62,.78));float l=dot(k,di),tr=dot(k,vec2(-di.y,di.x));float cur=tr+l*l*.42;float an=.010+max(l,0.)*.17;
    float po=exp(-cur*cur/(an*an))*exp(-max(l,0.)*2.7)*smoothstep(-.012,.03,l)*(.82+.18*fb3(vec2(l*9.,cur*40.)));float io=exp(-pow(abs(tr)/(.004+max(l,0.)*.022),1.5))*exp(-max(l,0.)*1.7)*smoothstep(-.006,.02,l);
    c+=(vec3(1.,.90,.76)*po*.95+vec3(.45,.66,1.)*io*.75+vec3(1.,.97,.9)*(exp(-length(k)*95.)*1.5+exp(-length(k)*17.)*.34))*noche*cielo; }
#elif RARO==7||RARO==12
  { float tot=0.;for(int i=0;i<NF;i++){ float fi=float(i),fa=h1(vec2(fi,seed)),t=vivo>.5?fract(T*(.10+.05*fa)+fa*3.):(RARO==7?.40:.24+.5*fa);vec2 ini,di;
      if(RARO==7){ini=vec2(-.34*a,.95);di=normalize(vec2(.90,-.44));}else{float an=-.35-2.45*(fi+.5)/9.;di=vec2(cos(an),sin(an));ini=vec2(.08*a,.98)+di*(.10+.22*fa);}
      vec2 pz=z0-(ini+di*t*(RARO==7?1.35:.85));float l=-dot(pz,di),tr=abs(dot(pz,vec2(-di.y,di.x)));float br=smoothstep(0.,.07,t)*smoothstep(.95,.55,t);
      tot+=(step(0.,l)*exp(-l*(RARO==7?4.6:13.-7.*fa))*exp(-pow(tr/(.0042*exp(-l*2.)+.0011),2.))+exp(-length(pz)*120.)*1.2+exp(-length(pz)*26.)*.20)*br*(RARO==7?1.:.55+.45*fa); }
    c+=vec3(.93,.96,1.)*tot*cielo; }
#elif RARO==6
  { float R6=min(.275,a*.39),dh=distance(z0,s),bo=dh-R6;c=1.-(1.-c)*(1.-mix(vec3(1.,.80,.62),vec3(.86,.94,1.),smoothstep(-.012,.02,bo))*(exp(-bo*bo*(bo<0.?9000.:1500.))*.50)*cielo);c*=1.-.055*smoothstep(.0,-.05,bo)*cielo;
    float pa=exp(-pow(length((z0-s-vec2(R6*1.05,0.))*vec2(.8,1.)),1.)*30.)+exp(-length((z0-s+vec2(R6*1.05,0.))*vec2(.8,1.))*30.);c+=vec3(1.,.90,.74)*pa*.55*cielo;c+=vec3(1.)*exp(-abs(q0-s.y)*260.)*exp(-abs(w.x-s.x)*2.6)*.12*cielo; }
#elif RARO==5
  { float an=atan(q0-S.y+.05,w.x-s.x);float ra=ns(vec2(an*8.+seed,T*.05))*.62+ns(vec2(an*21.,T*.07+4.))*.38;c=1.-(1.-c)*(1.-min(c3*smoothstep(.44,.86,ra)*exp(-d*1.35)*.62,vec3(.9))*cielo);
    vec2 lu=z0-vec2(-.17*a,.60);c+=vec3(1.,.98,.92)*(exp(-length(lu)*150.)*1.6+exp(-length(lu)*30.)*.32+(exp(-abs(lu.x)*420.)*exp(-abs(lu.y)*38.)+exp(-abs(lu.y)*420.)*exp(-abs(lu.x)*38.))*.4)*cielo; }
#elif RARO==11
  { vec2 k=z0-vec2(0.,.58);float R1=.092,rr=length(k)/R1,an=atan(k.y,k.x);float ra=.55+.45*ns(vec2(an*3.2+seed,1.))+.35*ns(vec2(an*11.,rr*.6+T*.03));
    float co=exp(-(rr-1.)*1.25)*ra+exp(-(rr-1.)*5.5)*.9;c=1.-(1.-c)*(1.-clamp(vec3(1.,.96,.93)*co*.92,0.,.97)*step(1.,rr)*cielo);c=mix(c,vec3(.012,.016,.04),smoothstep(1.02,.985,rr));
    vec2 an2=k-R1*vec2(.72,.69);c+=vec3(1.,.97,.92)*(exp(-length(an2)*85.)*1.7+exp(-length(an2)*15.)*.36)*cielo; }
#endif
#if RARO!=0
  c=mix(ca,c,apa);
#endif
#if RARO!=11
  float dk=smoothstep(.034,.027,d)*step(.38,luzS)*(1.-noche);c=mix(c,vec3(1.,.985,.93),dk*(1.-agua*.6));
#endif
  // nubes en perspectiva
  float pr=1./(q+.26);vec2 p=vec2(w.x*pr*1.15,pr*1.7)+vec2(seed*3.1,seed*1.7)+vec2(T*.012,T*.004);
  vec2 cur=vec2(fb3(p*.9+3.1),fb3(p*.9+11.7));float n=fbm(p*1.25+cur*.75);
  float th=mix(.80,.20,nub);float cu=smoothstep(th,th+.24,n);
  vec2 L=normalize(vec2(s.x-w.x,(S.y-q0)*.9+.12)+1e-4);float n2=fbm(p*1.25+cur*.75+L*.34);
  float lz=clamp(.52+(n-n2)*2.5,0.,1.);float gr=smoothstep(th+.08,th+.55,n);lz*=1.-gr*.42*nub;
  vec3 cl=mix(c5,c4,lz);vec3 b1=min(c3*exp(-d*2.8)*.42*luzS*lz,vec3(.9));cl=1.-(1.-cl)*(1.-b1);
  float al=cu*mix(.55,.97,smoothstep(.1,.8,nub))*smoothstep(-.02,.12,q);
  // cirros finos
  float ci=smoothstep(.50,.92,fb3(vec2(w.x*2.1+q*1.3+seed,q*9.+seed*2.)+cur))*.26*(1.-nub)*(1.-noche*.6)*smoothstep(.1,.5,q);
  c=mix(c,mix(c4,c2,.25),ci);c=mix(c,cl,al);
  c=mix(c,mix(c2,c4,.35),bruma*smoothstep(.55,0.,q)*.75);
  if(lluvia>.01){float r=ns(vec2((w.x+q0*.13)*104.+seed,q0*2.8-T*6.*vivo));float r2=ns(vec2((w.x+q0*.11)*180.,q0*4.8-T*9.*vivo));float cor=.35+.65*ns(vec2(w.x*2.3+seed,T*.1*vivo));c+=(smoothstep(.70,1.,r)*.075+smoothstep(.74,1.,r2)*.055)*cor*lluvia*vec3(.70,.80,1.)*(1.-agua*.5);c*=mix(1.,.80+.20*smoothstep(1.,.25,q0),lluvia);
    float ry=pow(max(0.,sin(T*.41+seed)*sin(T*.173+seed*2.)),24.)*vivo;c+=vec3(.55,.6,.8)*ry*.5*cu*exp(-abs(w.x-sin(floor(T*.06)+seed)*a*.3)*3.);}
  ca=c;
#if RARO==3
  { vec2 ce=vec2(clamp(-s.x*.4,-.12,.12),-.36);float k=(distance(z0,ce)-.79)/.125,k2=(distance(z0,ce)-1.07)/.12;vec3 h3=clamp(abs(fract((.80-.80*clamp(k,0.,1.))+vec3(0.,.6667,.3333))*6.-3.)-1.,0.,1.),h4=clamp(abs(fract(.80*clamp(k2,0.,1.)+vec3(0.,.6667,.3333))*6.-3.)-1.,0.,1.);
    float ar=smoothstep(-.05,.28,k)*smoothstep(1.06,.80,k),a2=smoothstep(0.,.35,k2)*smoothstep(1.,.65,k2);c*=1.+.10*smoothstep(.1,-.4,k)*cielo;float ap=smoothstep(-.02,.16,q0);c=mix(c,c*.35+mix(h3*vec3(.94,.78,.96),vec3(.80,.86,.95),.20)*.80,ar*.58*ap);c=mix(c,c*.5+h4*.55,a2*.22*ap); }
#elif RARO==1
  { float bx=-.10*a+(fbm(vec2(q0*3.2+seed,1.))-.5)*.50+(fbm(vec2(q0*15.,7.+seed))-.5)*.10,b2=bx+(.62-q0)*.42+(fbm(vec2(q0*13.+3.,2.+seed))-.5)*.10,dl=abs(w.x-bx),d2=abs(w.x-b2);
    float fl=mix(1.,.10+.90*pow(max(0.,sin(T*1.15)*sin(T*.47+1.)),6.)*(.75+.25*sin(T*41.)),vivo),al2=smoothstep(-.01,.01,q0)*smoothstep(.80,.66,q0),a3=smoothstep(.17,.20,q0)*smoothstep(.62,.58,q0);
    c+=vec3(.80,.84,1.)*((exp(-dl*230.)*1.5+exp(-dl*34.)*.34+exp(-dl*6.)*.16)*al2+(exp(-d2*300.)*.9+exp(-d2*50.)*.14)*a3)*fl;c+=vec3(.42,.46,.72)*cu*fl*.26*exp(-abs(w.x-bx)*2.2)*smoothstep(.3,.9,q0); }
#elif RARO==2
  { float av=0.;for(int i=0;i<13;i++){ float fi=float(i),la=mod(fi,2.)*2.-1.,k=ceil(fi/2.),fa=h1(vec2(fi,3.+seed)),ta=.030-.0008*fi;vec2 pb=vec2(.04+.045*T*.12*vivo-floor((.04+.045*T*.12*vivo+.9)/1.8)*1.8-k*.062*(la>0.?1.:.86)+(fa-.5)*.016,.57+la*k*.037+(fa-.5)*.014+.006*sin(T*.7+fi));
      vec2 v=(z0-pb)/ta;float al3=mix(.62,.50+.55*sin(T*5.5+fa*20.),vivo),y=v.y-al3*abs(v.x)*(1.15-.75*abs(v.x))+.10;av=max(av,smoothstep(.17*(1.12-abs(v.x)),.02,abs(y))*step(abs(v.x),1.)); }
    c=mix(c,vec3(.10,.08,.20),av*.92*(1.-agua*.6)); }
#endif
#if RARO!=0
  c=mix(ca,c,apa);
#endif
  if(velo>.005)c=mix(c,mix(c1,c2,.42)*.90,velo*(.72+.28*fb3(vec2(w.x*2.2+T*.03,q0*3.+seed))));
  if(agua>.5){float z=(hy-u.y)/hy;vec3 ag=mix(c*.80,c1*.62,.25+z*.35);float br=smoothstep(.62,.98,ns(vec2(w.x*22.+T*.2,z*mix(52.,96.,step(.5,1./a))-T*.5)));float cam=exp(-abs(w.x-s.x)*(9.-z*5.));ag+=c3*br*cam*.55*luzS;
#if RARO==4
    ag+=vec3(1.,.86,.64)*(br*1.15+.10)*exp(-abs(w.x-(M.x-.5)*a)*(13.-z*7.))*.92;
#else
    ag+=vec3(.8,.85,1.)*br*exp(-abs(w.x-(M.x-.5)*a)*7.)*.16*noche;
#endif
    c=ag;}
  float li=smoothstep(.006,.0,abs(u.y-hy-.002-.004*ns(vec2(w.x*9.+seed,1.))));c=mix(c,c1*.45,li*.34);
  c+=(h1(gl_FragCoord.xy+fract(T)*17.)-.5)*.012;
  gl_FragColor=vec4(c,1.);
}`;

function crearGL(cv) {
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'low-power' }); if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  // Un programa por cada cielo raro: el de todos los días no paga lo que no dibuja
  const P = {}, usar = k => { let x = P[k]; if (!x) { const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `#define RARO ${k}\n` + FS)); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); x = P[k] = { pr, U: {} }; for (const n of ['R', 'T', 'seed', 'nub', 'luzS', 'lluvia', 'bruma', 'noche', 'hy', 'luna', 'estre', 'vivo', 'apa', 'velo', 'S', 'M', 'c0', 'c1', 'c2', 'c3', 'c4', 'c5']) x.U[n] = gl.getUniformLocation(pr, n); } gl.useProgram(x.pr); return x.U; }; usar(0);
  return { gl, usar, cv };
}
const suave = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Estado numérico del cielo: se puede interpolar entre dos estados.
// Ajustes propios de los cielos raros, por número
const PROPIO = { 1: { nub: .82, luz: 0 }, 2: { nub: .30 }, 3: { nub: .46, luz: .3, sx: .5, sy: 1.5 }, 4: { luna: .5, mx: .5, my: .36, nub: .24, noche: 1, estre: .03 }, 5: { sx: .5, sy: .012, nub: .30, luz: 1 }, 6: { sx: .5, sy: .60, nub: .12, luz: .9 }, 7: { luna: -1, nub: .12 }, 8: { luna: -1, nub: .04, estre: .12 }, 9: { luna: -1, nub: .10, noche: .9, estre: .06 }, 10: { luna: -1, nub: .06, estre: .07 }, 11: { luna: -1, nub: .10, luz: 0, noche: .55, estre: .05 }, 12: { luna: -1, nub: .03, estre: .10 } };
export function estado({ fecha = new Date(), animo = 0, semilla = 1, hy = .17, estrellas = .05, raro = 0, velo = 0, texto = 0 }) {
  const s = sol(fecha), C = colores(s.alt, s.am, animo), w = CLIMA[animo] || CLIMA[0], n = suave(-3, -13, s.alt), k = luna(fecha);
  const base = { c: C.flat(), alt: s.alt, nub: w.nub, luz: w.sol * suave(-13, -1, s.alt) * (1 - .42 * suave(3, 13, s.alt)), lluvia: w.lluvia, bruma: w.bruma, noche: n * (animo === 1 ? 0 : animo === 2 ? .15 : animo === 3 ? .6 : 1), hy, sx: .86 - .72 * s.av, sy: s.alt / 65, mx: .70 + .16 * Math.sin(semilla * 2.3), my: .69 + .08 * Math.cos(semilla * 1.7), luna: animo === 1 || animo === 2 ? -1 : k, estre: estrellas * (animo === 5 ? 2.2 : animo === 3 ? .7 : 1), seed: semilla, raro, apa: raro ? 1 : 0, velo };
  // Con texto encima, el sol y la luna van a la derecha y no cruzan la franja donde se lee. 1 encabezado, 2 pantalla completa
  if (texto) { base.sx = texto === 2 ? .87 : .835; base.sy = s.alt / 65 + suave(8.5, 11.5, s.alt) * ((texto === 2 ? .80 : 1.16) + Math.max(0, s.alt - 9) / 160 - s.alt / 65); if (texto === 2) { base.mx = .74 + .1 * Math.sin(semilla * 2.3); base.my = .80; } }
  return raro ? Object.assign(base, PROPIO[raro]) : base;
}
const entre = (a, b, t) => { const o = {}; for (const k in b) o[k] = Array.isArray(b[k]) ? b[k].map((x, i) => a[k][i] + (x - a[k][i]) * t) : k === 'raro' ? b[k] || a[k] : k === 'luna' || k === 'seed' ? b[k] : a[k] + (b[k] - a[k]) * t; return o; };
function dibujar(G, e, T, vivo, corte = 1) {
  const { gl, cv } = G, U = G.usar(e.raro || 0); gl.viewport(0, 0, cv.width, cv.height); if (corte < 1) { const h = Math.ceil(cv.height * corte); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, cv.height - h, cv.width, h); } else gl.disable(gl.SCISSOR_TEST); gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.T, T); gl.uniform1f(U.vivo, vivo);
  for (const [u, k] of [['seed', 'seed'], ['nub', 'nub'], ['luzS', 'luz'], ['lluvia', 'lluvia'], ['bruma', 'bruma'], ['noche', 'noche'], ['hy', 'hy'], ['luna', 'luna'], ['estre', 'estre'], ['apa', 'apa'], ['velo', 'velo']]) gl.uniform1f(U[u], e[k]);
  gl.uniform2f(U.S, e.sx, e.sy); gl.uniform2f(U.M, e.mx, e.my); for (let i = 0; i < 6; i++) gl.uniform3f(U['c' + i], e.c[i * 3], e.c[i * 3 + 1], e.c[i * 3 + 2]);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
export const semilla = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 9973) / 997; };

/* ---------- estampas: un solo lienzo oculto dibuja todas ---------- */
let gris; // lienzo compartido
const taller = () => { if (gris === undefined) { try { gris = crearGL(document.createElement('canvas')); } catch (e) { console.warn(e); gris = null; } } if (gris && gris.gl.isContextLost()) { gris = undefined; return taller(); } return gris; };
export function estampa(cv, op) {
  const g = cv.getContext('2d'), w = cv.width, h = cv.height, e = estado(op), G = taller();
  if (G) { if (G.cv.width !== w || G.cv.height !== h) { G.cv.width = w; G.cv.height = h; } dibujar(G, e, e.seed * 40, 0); g.drawImage(G.cv, 0, 0); return; }
  const C = [0, 1, 2, 3].map(i => css(e.c.slice(i * 3, i * 3 + 3))), l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, C[0]); l.addColorStop(.5, C[1]); l.addColorStop(.83, C[2]); l.addColorStop(.84, C[1]); l.addColorStop(1, C[0]); g.fillStyle = l; g.fillRect(0, 0, w, h);
  const r = g.createRadialGradient(e.sx * w, (1 - e.sy) * h, 0, e.sx * w, (1 - e.sy) * h, h * .7); r.addColorStop(0, C[3]); r.addColorStop(1, 'transparent'); g.globalAlpha = .5 * Math.min(1, e.luz); g.fillStyle = r; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
}

/* ---------- cielo vivo ---------- */
export class Cielo {
  constructor(cv, op) { this.cv = cv; this.op = op; this.de = this.a = estado(op); this.t0 = 0; this.dur = 1; this.T = 20 + Math.random() * 60; this.corte = 1; this.quieto = matchMedia('(prefers-reduced-motion: reduce)').matches; try { this.G = crearGL(cv); } catch (e) { console.warn(e); }
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.G = null; }); cv.addEventListener('webglcontextrestored', () => { try { this.G = crearGL(cv); this.pinta(); } catch { } });
    this.ro = new ResizeObserver(() => this.medir()); this.ro.observe(cv); this.medir(); }
  medir() { const r = this.cv.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2) * .5, w = Math.max(2, Math.round(r.width * k)), h = Math.max(2, Math.round(r.height * k)); if (r.width && (this.cv.width !== w || this.cv.height !== h)) { this.cv.width = w; this.cv.height = h; this.pinta(); } }
  get ahora() { const t = Math.min(1, (performance.now() - this.t0) / this.dur); return t >= 1 ? this.a : entre(this.de, this.a, t * t * (3 - 2 * t)); }
  poner(op, ms = 1200) { this.op = { ...this.op, ...op }; this.de = this.ahora; this.a = estado(this.op); this.t0 = performance.now(); this.dur = this.quieto ? 1 : ms; if (!this.vivo) this.animar(ms); }
  pinta() { if (this.G && !this.G.gl.isContextLost()) dibujar(this.G, this.ahora, this.T, this.quieto ? 0 : 1, this.corte); }
  animar(ms = 0) { // sin ms: sigue hasta parar()
    cancelAnimationFrame(this.raf); this.vivo = !ms; const fin = ms ? performance.now() + ms + 60 : Infinity; if (this.quieto && !ms) { this.vivo = false; return this.pinta(); } let ult = 0;
    const paso = t => { if (t > fin) return this.pinta(); this.raf = requestAnimationFrame(paso); if (t - ult < 33) return; this.T += Math.min(.1, (t - (ult || t)) / 1000); ult = t; this.pinta(); }; this.raf = requestAnimationFrame(paso); }
  parar() { cancelAnimationFrame(this.raf); this.vivo = false; }
  cerrar() { this.parar(); this.ro.disconnect(); this.G?.gl.getExtension('WEBGL_lose_context')?.loseContext(); this.G = null; }
}
