// Una instancia por matriz de pose. Dieciséis matrices de cuatro filas
// dejan margen para la cámara y el reloj en el mínimo de WebGL 2.
export const shadowBatch=16
// Proyección de la roca en el fragmento de escena: vueltas de textura por
// metro, sesgo de la planta con la altura y fracción mínima del grano que
// se admite a lo largo de una cara antes de proyectarla por su eje dominante.
export const roca=Object.freeze({escala:.102,sesgo:Object.freeze([.27,-.82]),minimo:.5})
const glsl=v=>Number.isInteger(v)?v+'.':String(v)
const vertex=shadow=>`#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec4 normalMaterial;
layout(location=2) in vec4 color;
layout(location=3) in vec2 uv;
layout(location=4) in uvec2 cell;
${shadow?'':`// Una matriz por ejemplar al dibujar varias copias de una pieza. Sin
// búfer vale la identidad.
layout(location=5) in mat4 instance;`}
uniform mat4 uMatrix;
${shadow?'uniform mat4 uModels['+shadowBatch+'];':'uniform mat4 uModel;'}
uniform vec4 uOrigin;
uniform vec3 uEye;
uniform vec4 uTime;
out vec3 vPos, vNormal, vColor;
out float vAccent;
out vec2 vUV;
flat out int kind;
void main(){
  ${shadow?'mat4 uModel=uModels[gl_InstanceID];':''}
  // Solo las normales tienen signo. Recuperar el cuarto octeto tal como
  // se escribió, también para los materiales a partir del 128.
  kind=int(normalMaterial.w)&255;
  // Las mallas estáticas guardan la posición en pasos de 1/4096 m desde
  // un origen propio: 22 bits para X y Z y 20 para la altura.
  vec3 local=uOrigin.w>0.?uOrigin.xyz+vec3(float(cell.x&0x3fffffu),
    float(cell.x>>22u|cell.y>>22u<<10u),float(cell.y&0x3fffffu))*.000244140625:position;
  vec4 p=uModel*(${shadow?'':'instance*'}vec4(local,1.));
  vNormal=mat3(uModel)*(${shadow?'':'mat3(instance)*'}(normalMaterial.xyz/127.));
  if(kind==8 || kind==9){
    float amp=kind==8?uv.x:(1.-uv.y);
    p.xz+=vec2(.068,.034)*amp*amp*sin(uTime.x*1.72+p.z*.96+p.x*.39);
  } else if(kind==85) {
    float wave=.5+.5*sin(uTime.x*2.08-uv.x*.46);
    float h=.19+.81*wave*wave;
    p.y-=uv.y*(1.-h);
    p.xz+=vec2(.014,.019)*uv.y*sin(7.*uTime.x+uv.x*.42+uv.y);
  } else if(kind==55) {
    p.y+=.086*sin(p.x*3.+uTime.x*5.+p.z*6.4);
    p.xz+=vec2(.032,.026)*cos(8.*uTime.x+p.y*5.7+p.z*.39);
  } else if(kind==122 || kind==123){
    float s=kind==122?uv.x:uv.y;
    float a=uTime.x*4.32+p.x*.245+p.z*.168+p.y*.43-s*4.67;
    float wave=s*(.112*sin(a)+.028*sin(a*1.7+.3*uTime.x));
    p.xyz+=normalize(vNormal)*wave;
    p.y+=.157*wave;
  }
  vPos=p.xyz;
  vUV=uv;
  vColor=color.rgb;
  vAccent=1.-color.a;
  // Subtract the eye before projecting to avoid depth rounding on distant street signs.
  gl_Position=uMatrix*vec4(p.xyz-uEye,1.);
}`

export const meshVertex=vertex(false)
export const depthVertex=vertex(true)

const fragmentIn = `precision highp float;
precision highp int;
precision highp sampler2DArray;
precision highp sampler2DShadow;
in vec3 vPos, vNormal, vColor;
in float vAccent;
in vec2 vUV;
flat in int kind;
uniform sampler2DArray uTexture;
uniform vec4 uTime;
out vec4 frag;
`

export const depthFragment = `#version 300 es
`+fragmentIn+`
void main(){
  if(kind==8 || kind==9) {
    if(texture(uTexture,vec3(vUV,float(kind-1))).a<.45) discard;
  }
  if(kind==104 && fract(vUV.x*7.)>.18)discard;
  if(kind==95 && fract(vUV.y*5.)<.544)discard;
  if(kind==22 || kind==23 || kind==37 || kind==38 || kind==55 || kind==85 || kind==83 || kind==84) discard;
  frag=vec4(1.);
}`

const skyCommon = `
uniform vec3 uSun, uHaze, uDirect, uAmbient;
uniform sampler2D uSky;
float hash(vec2 p) {
  vec3 p3=fract(vec3(p.xyx)*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
vec3 sky(vec3 d, bool disc) {
  vec2 uv;
  if(disc || uTime.z<1.)uv=vec2(atan(d.z,d.x)*.15915494+.5+uTime.x*.0001,clamp(.992-asin(clamp(d.y,0.,1.))*.73,.006,.994));
  float sun=max(0.,dot(d,uSun));
  vec3 c=vec3(0.);
  if(uTime.z<1.){
    // Nivel 1,8 de la imagen de 2172 px. Con el cielo reducido, el
    // reflejo lee el nivel que tiene ese mismo detalle.
    vec3 cloud=textureLod(uSky,uv,disc?0.:max(0.,log2(float(textureSize(uSky,0).x))-9.285)).rgb;
    float horizon=1.-smoothstep(-.04,.25,d.y);
    vec3 sunset=vec3(.234,.309,.522)+vec3(.554,.228,.106)*horizon+.38*cloud.r;
    c=mix(cloud,sunset,uTime.y*.76);
    c=mix(c,uHaze,horizon*(.64+.31*uTime.y));
  }
  if(uTime.z>0.){
    vec3 night=mix(vec3(.034,.061,.142),vec3(.183,.253,.36),pow(1.-clamp(d.y,0.,1.),4.));
    if(disc && uTime.z>.1){
      vec2 grid=uv*vec2(950.,470.);
      float star=smoothstep(.997,1.,hash(floor(grid)))*(1.-smoothstep(.0,.32,length(fract(grid)-.5)));
      night+=vec3(.95,.91,.72)*star*smoothstep(.08,.35,d.y);
    }
    c=mix(c,night,uTime.z);
  }
  vec3 glow=mix(vec3(1.,.86,.64),vec3(1.,.46,.18),uTime.y);
  c+=mix(glow,vec3(.42,.58,.9),uTime.z)*(.25*pow(sun,6.)+.35*pow(sun,45.)+.56*pow(sun,420.))*(1.-.84*uTime.z);
  if(disc) c+=vec3(1.,.98,.9)*smoothstep(.99989,.999962,sun);
  return c;
}
`

// Small, unshadowed pass shared by the paint reflection map and rear mirror.
export const captureFragment=`#version 300 es
`+fragmentIn+`
uniform vec3 uSun,uAmbient,uDirect,uEye,uHaze;
uniform sampler2D uDecal;
uniform vec4 uTint;
void main(){
  vec3 c=vColor,view=uEye-vPos;
  float light=0.;
  if(kind>=1 && kind<=9) {
    vec4 tex=texture(uTexture,vec3(vUV,float(kind-1)));
    if(tex.a<.42) discard;
    c*=tex.rgb;
    if(kind==8 || kind==9)c*=1.+.62*(1.-tex.a);
  }else if(kind==71)c*=texture(uTexture,vec3(vPos.xz/8.5,0)).rgb;
  else if(kind==126)c*=texture(uTexture,vec3(vUV,1.)).rgb;
  else if(kind>=39 && kind<=42) {
    c*=texture(uTexture,vec3(vUV,float(kind-30))).rgb;
  }else if(kind>=101 && kind<=103)c*=texture(uTexture,vec3(vUV,float(kind-74))).rgb;
  else if(kind>=96 && kind<=99)c*=texture(uTexture,vec3(vUV,kind==99?23.:float(kind-72))).rgb;
  else if(kind>=116 && kind<=119)c*=texture(uTexture,vec3(vUV,33.)).rgb;
  else if(kind==120 || kind==121)c*=texture(uTexture,vec3(vUV,34.)).rgb;
  else if(kind==129)c*=.73;
  else if(kind==130)c*=.862;
  else if(kind==128)c*=texture(uTexture,vec3(vUV,36.)).rgb;
  else if(kind==125 || kind==127){c*=texture(uTexture,vec3(vUV,kind==125?35.:36.)).rgb;light=.38+.61*uTime.z;}
  else if(kind>=111 && kind<=113)c*=texture(uTexture,vec3(vUV,float(kind-81))).rgb;
  else if(kind==104 && fract(vUV.x*7.)>.18)discard;
  else if(kind==44)c*=texture(uTexture,vec3(vUV,13.)).rgb;
  else if(kind>=51 && kind<=54)c*=texture(uTexture,vec3(vUV,float(kind-36))).rgb;
  else if(kind==76)c*=dot(texture(uTexture,vec3(vUV,16.)).rgb,vec3(.61,.71,.13));
  else if(kind==65)c*=texture(uTexture,vec3(vUV,20.)).rgb;
  else if(kind==57)c*=texture(uTexture,vec3(vUV,19.)).rgb;
  else if(kind==23 || kind==83 || kind==84){
    c*=texture(uDecal,vUV).rgb;
    if(kind!=23)light=.25+uTime.z;
  }
  else if(kind==11)c=vec3(.21,.32,.4);
  else if(kind==13 || kind==14 || kind==25 || kind==69)light=.25+uTime.z;
  else if(kind==24)light=.22+uTint.a;
  else if(kind==10)c*=uTint.rgb;
  vec3 n=normalize(vNormal);
  if(dot(n,view)<0.)n=-n;
  c*=sqrt(uAmbient+uDirect*max(0.,dot(n,uSun))+light);
  frag=vec4(mix(c,uHaze,.67*smoothstep(66.,166.,length(view))),1.);
}`

export const sceneFragment = `#version 300 es
` + fragmentIn + skyCommon + `
uniform highp sampler2DShadow uShadow;
uniform sampler2D uDecal;
uniform sampler2D uProbe, uMirror;
uniform sampler2D uDashboard,uOrtho;
uniform int uShowMap;
uniform vec4 uGuide;
uniform float uProbeSize;
uniform vec3 uEye;
uniform mat4 uLight;
uniform vec4 uCar, uTint, uRider;
uniform vec3 uRiderAxis;
uniform int uLampCount, uTrafficCount;
uniform vec4 uLamp[16], uTraffic[5];
uniform float uShadowSize, uFar;
// Cascada lejana de Alto y Ultra: lado del mapa, cero si no la hay, y peso
// de su sombra, que se apaga al anochecer.
uniform highp sampler2DShadow uFarShadow;
uniform mat4 uFarLight;
uniform vec2 uFarMap;
uniform vec4 uEffects;
// Posición de los faros y los pilotos del coche: morro, separación y zaga.
uniform vec3 uLamps;
uniform vec4 uHall,uInterior;
uniform int uRoom;
uniform vec4 uNearTiles;
// Una sola muestra con comparación del mapa lejano, de 39 cm por téxel:
// el punto se separa de la cara entre 30 y 80 cm y la profundidad, entre
// 32 y 80 cm de los 800 m del mapa. Solo se llama con uFarMap.x a partir
// de uno.
float farVisibility(vec3 n,float lambert) {
  vec3 q=(uFarLight*vec4(vPos+n*(.3+.5*(1.-lambert)),1.)).xyz*.5+.5;
  float rim=smoothstep(.43,.49,max(abs(q.x-.5),abs(q.y-.5)));
  if(rim>=1. || q.z<=0. || q.z>=1.) return 1.;
  q.z-=.0004+.0006*(1.-lambert);
  return 1.-uFarMap.y*(1.-rim)*(1.-texture(uFarShadow,q));
}
float sunVisibility(vec3 n,float lambert) {
  if(uShadowSize<1. || lambert<.005) return 1.;
  vec3 p=(uLight*vec4(vPos+n*(.025+.055*(1.-lambert)),1.)).xyz*.5+.5;
  float edge=smoothstep(.395,.49,max(abs(p.x-.5),abs(p.y-.5)));
  if(edge>=1. || p.z<=0. || p.z>=1.){
    if(uFarMap.x<1.) return 1.;
    return farVisibility(n,lambert);
  }
  float offset=.79/uShadowSize;
  float s=0.;
  p.z-=.00018+.00016*(1.-lambert);
  s+=texture(uShadow,p+vec3(-offset,-offset,0.));
  s+=texture(uShadow,p+vec3( offset,-offset,0.));
  s+=texture(uShadow,p+vec3(-offset, offset,0.));
  s+=texture(uShadow,p+vec3( offset, offset,0.));
  // Sin cascada lejana, o dentro de la cercana, la cuenta de siempre.
  if(uFarMap.x<1. || edge<=0.) return mix(s*.25,1.,edge);
  return mix(s*.25,farVisibility(n,lambert),edge);
}
vec3 environment(vec3 d) {
  vec2 delta=vPos.xz-uCar.xy;
  bool probe=uProbeSize>0. && dot(delta,delta)<2.78*2.78;
  vec4 t;
  if(probe){
    vec2 cell,st;
    vec3 a=abs(d);
    if(a.x>=a.y && a.x>=a.z) {
      cell=vec2(d.x>0.?0.:1.,0.);
      st=vec2(d.z*sign(d.x),d.y)/a.x;
    }else if(a.z>=a.y){
      cell=d.z>0.?vec2(2.,0.):vec2(0.,1.);
      st=vec2(-d.x*sign(d.z),d.y)/a.z;
    }else{
      cell=vec2(d.y>0.?1.:2.,1.);
      st=vec2(d.x,d.z*sign(d.y))/a.y;
    }
    vec2 uv=(cell+.5+.5*st*(1.-1./uProbeSize))/vec2(3.,2.);
    t=textureLod(uProbe,uv,0.);
    if(t.a>=1.)return t.rgb;
  }
  if(uRoom==-2){
    // En Fluido el garaje no captura el entorno. Proyectar el aro y las
    // cuatro luminarias del techo de la plataforma, también bajo el suelo.
    float y=vPos.y<0.?-d.y:d.y;
    vec3 studio=mix(vec3(.244,.267,.296),vec3(.092,.119,.157),smoothstep(-.4,.28,y));
    if(y>.08){
      vec2 p=abs(vPos.xz+d.xz*(4.83-abs(vPos.y))/y);
      float ring=1.-smoothstep(.096,.387,abs(length(p)-4.19));
      float strip=min(abs(p.x-2.33),abs(p.x-4.6));
      float bars=(1.-smoothstep(.14,.46,strip))*(1.-smoothstep(3.21,3.8,p.y));
      studio+=vec3(.934,1.,1.07)*max(bars,ring);
    }
    return probe?studio*(1.-t.a)+t.rgb:studio;
  }
  vec3 ground=vec3(.21,.225,.24)*(1.-.7*uTime.z);
  if(!probe && d.y<=-.16)return ground;
  vec3 c=sky(d,false);
  if(probe){
    vec3 base=mix(vec3(.16,.18,.2)*(1.-uTime.z*.7),c,smoothstep(-.21,.02,d.y));
    return base*(1.-t.a)+t.rgb;
  }
  if(d.y>=.4)return c;
  float a=atan(d.x,d.z)*2.8;
  float skyline=.09+.3*noise(vec2(a*2.,.7));
  vec3 walls=textureLod(uTexture,vec3(a,-d.y*2.,3.),2.3).rgb*(.5+.25*noise(vec2(a,1.)));
  c=mix(walls*(1.-.85*uTime.z),c,smoothstep(skyline-.045,skyline+.01,d.y));
  return mix(ground,c,smoothstep(-.16,.04,d.y));
}
vec3 ocean(vec3 viewDir, float dist) {
  vec2 q=vPos.xz;
  float t=uTime.x;
  // El oleaje y el rizo del viento cruzan la costa en direcciones distintas.
  // Filtrar por metros que abarca el píxel, también con zoom y a ras del mar.
  vec2 span=fwidth(q);
  float px=max(span.x,span.y);
  float drift=noise(mat2(.079,-.048,.023,.163)*q+vec2(-.035,.13)*t);
  float swell=(drift-.5)*(1.-smoothstep(2.,11.,px));
  float chop=0.;
  if(px<4.)chop=(noise(mat2(.19,.328,-.112,.417)*q+vec2(.075,.37)*t)-.5)*(1.-smoothstep(.64,4.,px));
  vec2 slope=swell*vec2(.073,.123)+chop*vec2(-.138,.102);
  if(px<.86){
    float ripple=noise(q*vec2(1.1,2.1)+t*vec2(.12,1.3))-.5;
    float a=sin(dot(q,vec2(.57,2.4))+1.8*t+drift*4.);
    float b=sin(dot(q,vec2(1.7,-.31))+t*1.6);
    slope+=(vec2(a*.038,b*.056)+ripple*vec2(.16,.22))*(1.-smoothstep(.12,.86,px));
  }
  vec3 n=normalize(vec3(slope.x,1.,slope.y));
  vec3 r=reflect(-viewDir,n);
  float f=pow(1.-clamp(dot(n,viewDir),0.,1.),3.);
  vec3 c=mix(vec3(.027,.572,.564),vec3(.021,.291,.441),smoothstep(5.,141.,dist));
  c*=1.+.17*swell+.14*chop;
  if(kind==86){
    vec3 deep=mix(vec3(.132,.313,.283),vec3(.205,.373,.311),drift);
    c=mix(deep,environment(r),.174+.629*f);
  }else c=mix(c,sky(r,false),.09+.65*f);
  float light=dot(uSun,r);
  c+=mix(vec3(1.,.9,.7),vec3(1.,.61,.29),uTime.y)*pow(max(light,0.),188.)*1.52;
  if(kind==49){
    float shore=vUV.y;
    float f=noise(q*.63+vec2(t*.3,t*.24));
    float limit=.815+.07*sin(1.48*t+q.x*.087+q.y*.06)+.038*sin(t*2.39+q.x*.13-q.y*.23)+.1*(f-.5);
    if(shore>limit)discard;
    float froth=noise(q*5.+vec2(.5,.91)*t);
    float band=fract(shore*1.69-.19*t+drift*.29);
    float foam=smoothstep(.55,.84,band+f*.23)*(1.-smoothstep(.85,1.,band));
    foam*=smoothstep(.25,.79,froth+.21);
    foam+=smoothstep(limit-.26,limit,shore)*(.35+froth*.56);
    c=mix(c,vec3(.88,.947,.886),min(1.,foam)*smoothstep(0.,.26,shore));
  }
  return c*(1.-.7*uTime.z);
}
vec3 groundTexture(vec2 uv,vec2 cell) {
  vec2 q=abs(fract(uv*.5)*2.-1.);
  return texture(uTexture,vec3(cell*.5+.011+q*.478,14.)).rgb;
}
// Un encendido por hueco, sin partir la ventana en dos por la cota del
// terreno. Al perder el detalle del cristal queda el marco, y al perder
// también el marco se integra la luz media de la fachada lejana.
void windowLight(vec2 grid,float frame,float glass,inout vec3 alb,inout float emissive){
  if(uTime.z<=0.)return;
  vec2 span=fwidth(grid);
  float px=max(span.x,span.y);
  float room=hash(floor(grid)+round(vNormal.xz*31.));
  float lamp=smoothstep(.642,.69,room);
  float pane=mix(glass,.76*frame,smoothstep(.084,.31,px));
  float lit=uTime.z*mix(lamp*pane,.081,smoothstep(.39,1.12,px));
  vec3 tint=mix(vec3(.984,.578,.236),vec3(.739,.716,.577),smoothstep(.76,1.,room));
  alb+=tint*lit;
  emissive=.91*lit;
}

vec3 atmosphere(vec3 color,vec3 V,float dist,float night){
  float sunFacing=pow(max(0.,dot(-V,uSun)),6.);
  vec3 haze=uHaze+vec3(.17,.096,.041)*sunFacing*(1.-night);
  float density=kind==15?.00048:kind==35?.000127:.00034+.00045*uTime.y;
  float fog=1.-exp(-dist*density);
  if(kind==45 || kind==46 || kind==107){
    fog=mix(fog,1.,smoothstep(uFar*.72,uFar,dist));
    // La neblina pierde fuerza con la altura. Sin esto, un cerro próximo
    // queda más blanco que la sierra que tiene detrás.
    if(kind!=45)fog*=1.-.42*smoothstep(12.,90.,vPos.y);
  }else if(kind!=35 && kind!=15)fog=mix(fog,.61,smoothstep(uFar*.86,uFar*1.11,dist)*.21);
  fog*=1.-uTime.w*(1.-smoothstep(.72,.99,fog));
  return mix(color,haze,clamp(fog,0.,1.));
}
void main() {
  vec3 diff=uEye-vPos;
  // Descartar el horizonte que queda bajo las calles antes de leer texturas.
  if(kind==45 || kind==46 || kind==107){
    if(dot(diff.xz,diff.xz)<uNearTiles.z*uNearTiles.z ||
       (uNearTiles.w>0. && distance(vPos.xz,uNearTiles.xy)<uNearTiles.w))discard;
  }
  float dist=length(diff);
  vec3 V=diff/max(dist,.001);
  float night=uTime.z;
  // El mar ya refleja la luz del cielo. Solo el lago usa también la sombra.
  if(kind==15 || kind==49 || kind==86 || (kind==32 && uRoom!=1004)){
    vec3 water=ocean(V,dist);
    if(kind==86){
      vec3 n=normalize(vNormal);
      if(dot(n,V)<0.)n=-n;
      water*=.7+.3*sunVisibility(n,max(0.,dot(n,uSun)));
    }
    frag=vec4(atmosphere(water,V,dist,night),1.);
    return;
  }
  vec3 n=normalize(vNormal);
  if(dot(n,V)<0.) n=-n;
  vec3 alb=vColor;
  float gloss=0.,power=26.,emissive=0.,reflectivity=0.,alpha=1.;
  bool foliage=kind==8 || kind==9;
  if(kind==48){
    if(uShowMap==2){
      vec3 screen=texture(uDashboard,vec2(1.)-vUV).rgb;
      float f=tan(.618),q=(1.-2.*vUV.y)*f,den=sin(.593)-q*cos(.593);
      if(den>.066){
        float depth=uGuide.z*(cos(.593)+q*sin(.593))/den;
        float u=(2.*vUV.x-1.)*f*2.*uGuide.z/den;
        float d=abs(u-.5*uGuide.w*(u*u+depth*(depth+2.*uGuide.y)-uGuide.x*uGuide.x));
        float bar=min(abs(depth-.603),min(abs(depth-1.397),abs(depth-2.744)));
        float rail=abs(d-uGuide.x);
        if(depth>.459 && depth<3.64 && (rail<.031+depth*.014 ||
            (bar<.042+depth*.042 && d<uGuide.x && d>uGuide.x*.49))){
          vec3 tone=depth<.944?vec3(1.,.21,.17):depth<2.031?vec3(1.,.82,.16):vec3(.18,.95,.32);
          screen=mix(screen,tone,.94);
        }
      }
      frag=vec4(screen*1.08+.049,1.);
      return;
    }
    vec3 screen=uShowMap==1?texture(uDashboard,vUV).rgb:vec3(.09,.15,.21);
    frag=vec4(screen*(1.-.18*night)+.026,1.);
    return;
  }
  if(kind==43){
    vec3 rear=texture(uMirror,vec2(1.-vUV.x,vUV.y)).rgb;
    frag=vec4(rear*vec3(.82,.87,.92)+.035,1.);
    return;
  }
  if(kind==22 || kind==37){
    float r=length((vUV-.5)*2.);
    if(r>1.) discard;
    float strength=kind==22?(1.-vAccent)*(.67-.27*night)*pow(1.-r*r,2.):night*(.83*pow(1.-r,6.)+.24*pow(1.-r,1.63));
    frag=vec4(alb,strength);return;
  }
  // Selección de material. Las condiciones solo dependen de «kind» y las
  // de dos materiales no se solapan: solo los umbrales «kind<N» cuentan
  // con las ramas anteriores. Van primero el color liso, las fachadas y la
  // calzada, y el resto se reparte por rangos para no recorrerlos todos.
  if(kind==0){
  } else if(kind<10){
    vec4 tex=texture(uTexture,vec3(vUV,float(kind-1)));
    if(foliage){
      if(tex.a<.42 || dist<1.334)discard;
      // Los mipmaps mezclan el borde de la hoja con el negro del
      // fondo transparente. Recuperar parte del color sin otra lectura.
      tex.rgb*=1.+.62*(1.-tex.a);
      // Cross-fade the crown as the chase camera passes through its edge.
      if(dist<3.51 && smoothstep(1.334,3.51,dist)<hash(floor(gl_FragCoord.xy)))discard;
    }
    alb*=tex.rgb;
    if(kind==1){
      float d=(noise(vPos.xz*.31)-.5)*.084 + (noise(vPos.xz*.065)-.5)*.095;
      alb+=d;
      alb=mix(alb,alb.bgr,.68);
      gloss=.075;power=9.;
    } else if (kind==2) {
      alb*=.94+.08*noise(vPos.xz*.48);
    } else if (kind>=4 && kind<=7) {
      vec2 div=kind==4?vec2(4.,4.):kind==5?vec2(4.,3.):kind==6?vec2(5.,4.):vec2(2.,4.);
      vec2 panel=fract(vUV*div);
      if(kind!=7){
        float windows=smoothstep(.025,.135,panel.x)*(1.-smoothstep(.87,.97,panel.x))*
                      smoothstep(.075,.24,panel.y)*(1.-smoothstep(.73,.98,panel.y));
        float glass=(1.-smoothstep(.21,.57,tex.r))*windows;
        windowLight(vUV*div,windows,glass,alb,emissive);
        reflectivity=.2*glass;
      } else {
        emissive=night*.4*smoothstep(.22,.6,tex.r);
      }
    }
  } else if(kind==71){
    // Along-lane coordinates give the road a softer, polished pair of tyre
    // tracks. Both the grain and the patches continue across tile seams.
    vec2 p=vPos.xz;
    float macro=noise(p*.087);
    float wear=texture(uTexture,vec3(p/23.61,0)).r;
    float lane=abs(fract(vUV.x*2.+.057*(macro-.5))-.5);
    float tread=1.-smoothstep(.043,.142,abs(lane-.236));
    float muck=noise(p*.721)*.52+noise(p*.25)*.41+.12;
    float polish=tread*(.37+.7*muck);
    vec3 surface=texture(uTexture,vec3(p/8.5,0)).rgb;
    alb*=mix(surface,surface.bgr,.68);
    alb+=.052*(muck-.59)+.103*(macro-.49)+.106*(wear-.35);
    alb*=1.-.136*polish+.07*surface.g;
    gloss=.077+.091*polish;power=21.;
    if(dist<54.){
      // Narrow, irregular sealant at the old longitudinal saw cut.
      float cut=abs(fract(vUV.x*2.+.019*noise(p*1.1)+.022*noise(p*3.18)+.493)-.5);
      float repair=(1.-smoothstep(.002,.012,cut))*smoothstep(.45,.59,macro);
      float crack=max(0.,1.-abs(muck-.612)*128.)*smoothstep(.46,.79,noise(p*.522));
      alb*=1.-(.293*repair+.193*crack)*(1.-smoothstep(20.,50.,dist));
    }
  } else if(kind==20 || kind==21 || kind==122 || kind==123){
    if(kind==122 || kind==123){
      vec3 fold=normalize(cross(dFdx(vPos),dFdy(vPos)));
      n=normalize(n+(dot(fold,V)<0.?-fold:fold)*1.6);
    }
    alb*=.88+.29*texture(uTexture,vec3(vUV*2.,0)).r;
    gloss=.018;
  } else if(kind==23 || kind==83 || kind==84){
    vec4 tex=texture(uDecal,vUV);
    if(tex.a<.33) discard;
    alb*=tex.rgb;
    if(kind==83){
      vec2 uv=vUV*vec2(315.,241.);
      float clarity=1.-smoothstep(.15,.43,max(fwidth(uv.x),fwidth(uv.y)));
      float dotLamp=1.-smoothstep(.3,.52,length(fract(uv)-.5));
      alb*=mix(1.,.51+.66*dotLamp,clarity);
      emissive=1.05+night*.61;
    }else if(kind==84){
      emissive=.42+night*1.1;
      alb+=max(max(alb.r,alb.b),alb.g)*vec3(.076,.124,.14)*night;
    }else emissive=.11;
  } else if(kind<51){
    if(kind==10 || kind==36){
      if(kind==10) alb*=uTint.rgb;
      gloss=1.5;power=140.; reflectivity=.337;
    } else if(kind==11){
      gloss=1.3;power=200.;reflectivity=.64;
    } else if(kind==12 || kind==27){
      gloss=kind==12?1.5:.34;power=92.;reflectivity=kind==12?.71:.13;
    } else if(kind==44){
      alb*=texture(uTexture,vec3(vUV,13.)).rgb;
      emissive=.15*night;
    } else if(kind==45){
      alb*=texture(uTexture,vec3(vUV,3.)).rgb;
      if(night>0.){
        vec2 grid=vUV*4.;
        vec2 pane=1.-smoothstep(vec2(.217,.249),vec2(.365,.387),abs(fract(grid)-.5));
        float frame=pane.x*pane.y;
        windowLight(grid,frame,.76*frame,alb,emissive);
      }
    } else if(kind==46){
      alb*=.84+.37*texture(uTexture,vec3(vPos.xz/81.,0.)).r;
    } else if(kind>=39 && kind<=42){
      vec3 tex=texture(uTexture,vec3(vUV,float(kind-30))).rgb;
      alb*=tex;
      if(kind==40){
        float glass=1.-smoothstep(.2,.52,tex.r);
        reflectivity=.17*glass;
        if(night>0.){
          vec2 grid=vUV*vec2(2.,4.);
          vec2 pane=1.-smoothstep(vec2(.318,.157),vec2(.413,.31),abs(fract(grid)-.5));
          float frame=pane.x*pane.y;
          windowLight(grid,frame,frame*glass,alb,emissive);
        }
      }
      if(kind==42){
        float pane=smoothstep(.03,.24,tex.b-tex.r+.046)*smoothstep(.21,.62,tex.g);
        reflectivity=.139*pane;
        if(uRoom!=8)emissive=.537*pane*night;
      }
    } else if(kind==13 || kind==14 || kind==24 || kind==25 || kind==29 || kind==30 || kind==47){
      emissive=kind==13?1.2:kind==24?.63+uTint.a*.95:kind==25?.18+night*1.32:night*1.7;
      if(kind==25 && uEffects.y<.5 && distance(vPos.xz,uCar.xy)<2.78){
        emissive=.04;alb*=.51;reflectivity=.25;
      }
      if (kind==29 || kind==30 || kind==47) {
        float t=mod(uTime.x+vUV.x,16.);
        int signal=t<8. || t>=15.6?29:t<14.?30:47;
        emissive=kind==signal?1.38:.01;
        alb*=emissive>.5?1.:.26;
      }
    } else if(kind==16 || kind==17 || kind==18 || kind==34 || kind==35 || kind==50){
      vec2 coord=kind==35?vUV:vPos.xz;
      // Los laterales de los setos recortados proyectan en vertical.
      if(kind==16 && abs(n.y)<.39)coord=abs(n.x)>abs(n.z)?vPos.zy:vPos.xy;
      vec2 lean=vPos.xz+vPos.y*vec2(${glsl(roca.sesgo[0])},${glsl(roca.sesgo[1])});
      // La planta barre la roca en vetas en las caras empinadas, y el
      // sesgo con la altura también en las que contienen su dirección
      // nula. Esas caras proyectan por el eje dominante de la normal,
      // con el mismo grano. El resto conserva su dibujo.
      if(kind==18 && (abs(n.y)<${glsl(roca.minimo)} || abs(dot(n,vec3(${glsl(-roca.sesgo[0])},1.,${glsl(-roca.sesgo[1])})))<${glsl(roca.minimo*Math.hypot(1,...roca.sesgo))})){
        vec3 eje=abs(n);
        coord=eje.y>=max(eje.x,eje.z)?vPos.xz:eje.x>eje.z?vPos.zy:vPos.xy;
        lean=coord;
      }
      float macro=noise(coord*.043);
      if(kind==18 || kind==35) {
        float pattern=texture(uTexture,vec3(coord*.085,0)).r;
        vec2 uv=kind==35?vUV*.31:lean*${glsl(roca.escala)};
        vec3 rock=groundTexture(uv,vec2(1.,0.));
        vec3 detail=groundTexture(uv*2.7+vec2(.15,.83),vec2(1.,0.));
        alb=alb*mix(rock,detail,.37)*(.93+pattern*.32+macro*.37);
      }else if(kind==16){
        vec3 grass=groundTexture(coord*.24,vec2(0.,1.));
        alb=mix(alb,grass*vec3(.75,1.03,.86)*mix(vec3(1.),vec3(1.23,.86,.81),step(.655,alb.r)),.85)*(.82+.41*macro);
      }else if(kind==34){
        // El tono del terreno distingue la capa de zahorra del camino,
        // las rodadas y la grava del lecho aun con la misma textura local.
        vec3 grava=groundTexture(coord*.19,vec2(1.,1.));
        alb=grava*mix(vec3(1.),alb*vec3(1.29,1.43,1.63),.75)*(.84+.23*macro);
      }else{
        vec3 sand=groundTexture(coord*.25,vec2(0.));
        alb=mix(vec3(.84,.72,.54),sand,.61)*(.913+.12*macro+.092*noise(coord*.43));
        if(kind==50){
          float dry=smoothstep(.15,.92,vUV.y+.26*(noise(coord*.46)-.5));
          alb*=.69+.31*dry;
          gloss=.47-.46*dry;power=96.;reflectivity=.18*(1.-dry);
        }
      }
      if(kind==16) alb*=vec3(.84+.19*macro,1.,1.);
    } else if(kind==19){
      alb*=.67+texture(uTexture,vec3(vPos.xz*.22,0)).r*.9;
      emissive=.035;
    } else if(kind==26){
      vec2 xy=vUV*vec2(11.,45.);
      float ridge=fract(xy.y+.31*sin(xy.x*6.28));
      alb*=.58+.42*ridge+.3*noise(xy);
    } else if(kind==28 || kind==31){
      alb*=.90+.23*texture(uTexture,vec3(vUV*2.,0)).r;
      gloss=.06;
    } else if(kind==33){
      reflectivity=.45; gloss=.9;power=90.;
    } else if(kind==38){
      emissive=1.2;
    }
  } else if(kind<86){
    if(kind==55 || kind==85){
      if(kind==85)alb=mix(alb,.65+.35*cos(vec3(.4,2.7,4.1)+vUV.x*.148+uTime.x*.787),night);
      float bubbles=noise(vPos.xz*26.+vec2(3.2,1.3)*(vPos.y*25.-uTime.x*24.));
      alb=mix(alb,vec3(1.),.43*bubbles);
      reflectivity=.28;gloss=1.1;power=21.;
      emissive=.14+bubbles*.32+night*.61;
    } else if(kind==58 || kind==75 || kind==78){
      vec3 grass=groundTexture(vPos.xz*.19,vec2(0.,1.));
      alb*=vec3(.69)+grass.g*.84+.08*noise(vPos.xz*.9);
      vec2 p=abs(vUV);
      vec2 edge=kind==78?vec2(29.,49.5):kind==75?vec2(31.5,50.):vec2(34.,52.5);
      vec2 box=p-edge;
      float d=abs(max(box.x,box.y));
      d=min(d,max(p.y,box.x));
      d=min(d,abs(length(p)-9.15));
      d=min(d,length(p)-.08);
      vec2 penalty=p-vec2(0.,edge.y-11.);
      d=min(d,length(penalty)-.069);
      d=min(d,max(abs(length(penalty)-9.15),box.y+16.5));
      d=min(d,max(abs(max(p.x-20.16,-16.5-box.y)),box.y));
      d=min(d,max(abs(max(p.x-9.16,-5.5-box.y)),box.y));
      d=min(d,max(abs(length(box)-1.),max(box.x,box.y)));
      float aa=max(.009,.55*fwidth(d));
      float mark=1.-smoothstep(.064-aa,.064+aa,d);
      alb=mix(alb,vec3(.98),mark*min(1.,.51/aa));
    } else if(kind==72){
      // Exterior terrazzo. The large joint between the 40 cm slabs has a
      // different scale from the four non-slip grooves in each slab.
      vec2 q=vUV*8.;
      vec2 delta=fwidth(q);
      vec2 gap=abs(fract(q+.5)-.5);
      vec2 joint=(1.-smoothstep(vec2(.003),vec2(.017)+delta*.49,gap))*
        (1.-smoothstep(vec2(.021),vec2(.37),delta));
      vec2 ring=abs(fract(q*4.+.5)-.5);
      vec2 grip=(1.-smoothstep(vec2(.01),vec2(.034)+delta*1.78,ring))*
        (1.-smoothstep(vec2(.021),vec2(.11),delta));
      float variation=hash(floor(q))-.5;
      float fleck=texture(uTexture,vec3(vPos.xz*.211,0)).g-.33;
      float dirt=noise(vPos.xz*.66)-.5;
      float lines=max(joint.x,joint.y)*.278+max(grip.x,grip.y)*.107;
      alb*=.988+.089*variation+.374*fleck+.108*dirt-lines;
      gloss=.066;power=37.;
    } else if(kind==73){
      vec2 uv=fract(vUV)-.5;
      float height=1.-smoothstep(.231,.303,length(uv));
      alb*=.845+.09*noise(vPos.xz*4.4)+height*(.18+uv.x*.44-uv.y*.43)*(1.-smoothstep(.14,.55,length(fwidth(vUV))));
    } else if(kind==74){
      vec2 p=vUV-.5;
      float radial=length(p);
      if(radial>.499) discard;
      vec2 t=abs(fract(vec2(p.x+p.y,p.x-p.y)*14.)-.5);
      float metal=1.-smoothstep(.04,.137,min(t.x,t.y));
      metal*=1.-smoothstep(.09,.4,length(fwidth(vUV*14.)));
      float ridge=1.-smoothstep(.003,.012,min(abs(radial-.412),abs(radial-.468)));
      alb*=.69+.14*noise(vPos.xz*24.)+.31*metal*(1.-smoothstep(.41,.44,radial))+.47*ridge;
      gloss=.26;power=83.;
    } else if(kind==70){
      // Refraction over the bottom of the pool. UVs are in metres so the
      // dark T at each wall remains centred on its swimming lane.
      float t=uTime.x;
      vec2 p=vUV+vec2(.044*cos(vUV.y*4.5+t*1.63),.055*sin(vUV.x*3.1+t*1.8));
      float crossPool=abs(mod(p.y,2.5)-1.25);
      float line=max((1.-smoothstep(.085,.139,crossPool))*(1.-smoothstep(10.49,10.6,abs(p.x))),
        (1.-smoothstep(.068,.123,abs(abs(p.x)-10.5)))*(1.-smoothstep(.47,.53,crossPool)));
      float waves=noise(p*vec2(4.,2.8)+t*.51)+noise(p*6.61-t*.42);
      alb=mix(vec3(.064,.682,.831),vec3(.039,.282,.47),line);
      alb+=vec3(.17,.13,.057)*waves+vec3(.184)*pow(max(0.,1.-abs(waves-1.11)),11.);
      reflectivity=.294;emissive=.454;gloss=.62;power=93.;
    } else if(kind==69){
      // Strings of bulbs. Fade to their mean luminance below a pixel, so the
      // thousands of points in the fairground do not flicker while driving.
      vec2 grid=fract(vUV)-.5;
      float r=length(grid);
      float footprint=max(fwidth(vUV.x),fwidth(vUV.y));
      float size=clamp(footprint*.43,.021,.249);
      float bulb=1.-smoothstep(.234-size,.234+size,r);
      float halo=1.-smoothstep(.16,.612,r);
      float blend=smoothstep(.22,.86,footprint);
      float lit=mix(.083+bulb*1.393+.586*halo,.78,blend);
      alb=mix(alb*(.832+.16*bulb),mix(alb,vec3(1.,.945,.84),.207*bulb),night);
      emissive=.037+night*lit;
      gloss=.27;power=51.;
    } else if(kind==66 || kind==67){
      alb*=texture(uTexture,vec3(vUV,float(kind-45))).rgb;
      gloss=kind==66?.21:.061;power=58.;
    } else if(kind==68){
      vec2 grid=abs(fract(vUV+.5)-.5);
      vec2 grout=smoothstep(vec2(.0036),max(vec2(.008),fwidth(vUV)*.61),grid);
      float shade=1.-.19*(1.-grout.x*grout.y)*(1.-smoothstep(.028,.12,max(fwidth(vUV.x),fwidth(vUV.y))));
      alb*=shade*(.943+.057*noise(floor(vUV))+.017*noise(vPos.xz*4.29));
      if(uRoom==23 && abs(vPos.y-uInterior.z)<.002){
        alpha=.767+.177*abs(dot(n,V));
      }
      if(uRoom==3){
        float checker=mod(floor(vUV.x)+floor(vUV.y),2.);
        alb*=mix(1.-checker*.227,.893,smoothstep(.094,.51,max(fwidth(vUV.x),fwidth(vUV.y))));
        alb*=.904+.117*texture(uTexture,vec3(vPos.xz*.19,1.)).r;
      }
      gloss=.15;power=51.;
    } else if(kind==65){
      vec3 pane=texture(uTexture,vec3(vUV,20.)).rgb;
      float dark=1.-smoothstep(.34,.69,pane.r);
      float lit=step(.578,fract(sin(dot(floor(vPos/vec3(3.3,3.18,3.3)),vec3(11.13,4.6,3.62)))*35465.46));
      float warmLamp=step(.5,vUV.y)*(1.-step(.5,vUV.x));
      alb*=pane;
      reflectivity=.065+.31*dark;gloss=.18+.39*dark;power=96.;
      float activeLamp=night*max(.52*lit,warmLamp);
      alb*=mix(vec3(1.),vec3(1.34,.974,.657),activeLamp);
      emissive=.037+activeLamp*(.53+.31*dark);
    } else if(kind==80){
      float angle=1.-abs(dot(n,V));
      alpha=.34+.53*angle*angle;
      reflectivity=.77;gloss=1.;power=180.;
    } else if(kind==81 || kind==82){
      float blink=step(fract(uTime.x*1.41),.52)*step(1.5,kind==81?uTint.r:uTint.g);
      emissive=blink*2.23;gloss=.74;power=146.;
      alb*=mix(vec3(.71,.64,.59),vec3(1.,1.43,1.08),blink);
    } else if(kind==79){
      float angle=1.-abs(dot(n,V));
      if(uRoom==1002){
        // En el segundo vaso se refleja la geometría real de las bóvedas.
        vec2 p=vUV*vec2(4.41,12.);
        float ripple=noise(p+uTime.x*.54)+noise(p*1.6-uTime.x*.793);
        float line=pow(max(0.,1.-abs(ripple-1.11)),14.);
        alb=mix(vec3(.023,.132,.136),vec3(.18,.58,.5),line);
        alpha=.48+.126*ripple-.18*angle;
        reflectivity=.11;gloss=.55;power=92.;emissive=.33+.22*line;
      }else{
        alpha=.39+.46*angle*angle;
        reflectivity=.69;gloss=.7;power=113.;
      }
    } else if(kind==57){
      alb*=texture(uTexture,vec3(vUV,19.)).rgb;
      emissive=.14+.72*night;reflectivity=.27-.17*night;gloss=.66;power=87.;
    } else if(kind==56){
      vec2 p=vPos.xz*vec2(1.3,.86);
      vec3 grain=texture(uTexture,vec3(vPos.xz*.19,1.)).rgb;
      float vein=noise(p*.48+vec2(.08,1.4)*noise(p*.21+.133*grain.rr));
      float shade=1.-smoothstep(.0,.034,abs(vein-.525));
      alb*=vec3(.86,.855,.863)+.13*grain+.039*noise(4.4*p)-.117*shade;
      reflectivity=.086;gloss=.23;power=38.;
    } else if(kind==76){
      vec3 surface=texture(uTexture,vec3(vUV,16.)).rgb;
      float joints=smoothstep(.72,.93,surface.g);
      alb=mix(alb,vec3(.92,.89,.83),joints)*dot(surface,vec3(.61,.71,.13));
    } else if(kind>=51 && kind<=54){
      vec3 surface=texture(uTexture,vec3(vUV,float(kind-36))).rgb;
      float grain=noise(vPos.xy*.41+vPos.zy*.21);
      alb*=surface*(.922+.133*grain);
    } else if(kind==60){
      float pulse=mod(uTime.x,12.);
      emissive=(pulse<.3 || (pulse>2. && pulse<2.3))?3.6:.16;
      reflectivity=.32;
    } else if(kind==63){
      vec2 planks=abs(vUV.y)<.71?vUV.yx:vUV.xy;
      if(uRoom!=0)planks=vec2(vUV.x*1.77,vUV.y*1.66);
      float k=planks.x/.179;
      float grain=noise(vec2(planks.x*74.,planks.y*2.7));
      float id=floor(k);
      float shape=.82+.17*noise(vec2(id*21.47,.15))+.17*grain;
      float delta=max(.006,fwidth(k));
      float gap=abs(fract(k+.5)-.5);
      float seam=(1.-smoothstep(.0,.046+delta*.355,gap))*(1.-smoothstep(.068,.84,delta));
      alb*=shape-.31*seam;
      power=48.;gloss=.234;reflectivity=.038;
    } else if(kind==61){
      // Woven plastic over the greenhouses of the Vega. The seams are in
      // metres so that they line up over the two faces of a ridge.
      vec2 grid=abs(fract(vUV*vec2(.5,.31))-.5);
      float dirt=noise(vPos.xz*.19+vPos.y*.31);
      float folds=sin(28.*vUV.x+2.6*noise(vUV*1.27))*.019;
      vec2 w=max(fwidth(vUV),vec2(.0001));
      float seam=(1.-smoothstep(.0,.034+w.x*.18,grid.x))*(1.-smoothstep(.12,1.,w.x));
      seam+=.87*(1.-smoothstep(.0,.021+w.y*.2,grid.y))*(1.-smoothstep(.16,1.2,w.y));
      alb*=.925+dirt*.136+folds-.191*seam;
      gloss=.62;power=62.;reflectivity=.091;
    } else if(kind==62){
      vec2 q=vec2(dot(vPos.xz,vec2(.987,.16)),dot(vPos.xz,vec2(-.16,.987)));
      float value=noise(floor(q/vec2(64.,87.))*3.291);
      float u=q.x*.874;
      float growth=.18+.69*noise(q*.092);
      float row=smoothstep(.03,.31,abs(fract(u)-.5));
      row=mix(row,.57,smoothstep(.08,.54,fwidth(u)));
      vec3 soil=groundTexture(q*.099,vec2(1.,0.))*.926;
      vec3 leaves=groundTexture(q*.32,vec2(0.,1.))*vec3(1.,.839,.55);
      alb=mix(soil,leaves,(.14+.68*row)*smoothstep(.06,.68,value))*(.768+growth*.437);
    } else if(kind==64){
      // Smooth eight-lane markings even at a grazing camera angle.
      float measured=abs(vUV.x);
      float dist=abs(fract(measured+.5)-.5)*1.22;
      float aa=max(.005,.5*fwidth(measured)*1.22);
      float mark=1.-smoothstep(.028-aa,.028+aa,dist);
      alb*=.86+texture(uTexture,vec3(vPos.xz*.281,0)).r*.54;
      alb*=.96+.04*mod(floor(measured),2.);
      alb=mix(alb,vec3(.975),mark*min(1.,.04/aa));
    } else if(kind==59){
      // Seat backs have a narrow gap and a rounded top. Fade the detail at distance.
      vec2 seat=fract(vUV);
      float w=abs(seat.x-.5);
      float fade=1.-smoothstep(.15,.55,length(fwidth(vUV)));
      float join=smoothstep(.43,.5,w+.08*pow(seat.y,4.));
      alb*=mix(.9,1.05-.57*join-.37*seat.y+.21*pow(1.-seat.y,4.),fade);
    } else if(kind==77){
      // Escamas irregulares en coordenadas del mundo. En la horquilla
      // la textura se continúa entre las ramas sin costuras ni anillos.
      vec2 p=vPos.xz*4.68+vPos.y*vec2(.72,-1.03);
      vec2 q=vPos.xy*vec2(6.6,4.7)+vPos.z*vec2(-4.2,2.4);
      float grain=noise(p)-.5, shade=noise(q+1.86*grain)-.5;
      float nearDetail=1.-smoothstep(.41,2.,length(fwidth(q)));
      float fleck=noise(4.4*q+2.2*grain)-.5;
      float patchiness=smoothstep(.062,.21,shade+.38*fleck)-.32;
      alb*=1.+grain*.268+nearDetail*(.145*fleck+.158*patchiness);
      alb+=vec3(.024,.031,.044)*nearDetail*patchiness;
      gloss=.027;
    }
  } else if(kind<100){
    if(kind==92){
      // Each slab has two alternating colours split on its diagonal.
      vec2 q=vUV*8.;
      vec2 delta=fwidth(q),edge=abs(fract(q+.5)-.5);
      float wave=q.x+.54*(1.-abs(2.-mod(q.y,4.)));
      float aa=clamp(fwidth(wave),.006,.49);
      float diagonal=.5+.5*clamp((abs(fract(wave)-.5)-.24)/aa,-1.,1.);
      float red=mix(diagonal,.52,smoothstep(.18,.67,length(delta)));
      vec2 gap=(1.-smoothstep(vec2(.002),vec2(.021)+delta*.56,edge))*
        (1.-smoothstep(vec2(.015),vec2(.19),delta));
      float seam=max(gap.x,gap.y);
      vec3 tiles=mix(vec3(.94,.89,.81),vec3(.764,.477,.396),red);
      float fleck=texture(uTexture,vec3(vPos.xz*.323,0)).g-.33;
      alb*=tiles*(.952+.111*hash(floor(q))+.51*fleck-.27*seam);
      gloss=.068;power=44.;
    } else if(kind>=96 && kind<=99){
      // Change the sight line to the contents behind a shop window as the
      // observer walks past. Keep the displacement inside its atlas slice.
      float face=dot(n,V);
      vec2 inset=vec2(dot(V,vec3(n.z,0.,-n.x)),-V.y);
      vec2 uv=vec2(vUV.x,fract(vUV.y*4.));
      vec2 delta=inset*vec2(.122,.142)/(.94+.26*abs(face));
      uv-=delta*max(vec2(0.),4.*uv*(1.-uv))*(1.-smoothstep(27.,92.,dist));
      uv.y=(floor(vUV.y*4.)+clamp(uv.y,.014,.986))*.25;
      float layer=kind==99?23.:float(kind-72);
      vec3 pane=texture(uTexture,vec3(uv,layer)).rgb;
      float lum=dot(pane,vec3(.27,.58,.15));
      alb*=pane;
      reflectivity=.295+.203*(1.-lum);
      emissive=.344+night*(.262+.578*lum);
      gloss=.298;power=93.;
    } else if(kind==89){
      alb*=texture(uTexture,vec3(vUV,23.)).rgb;
      emissive=.172;gloss=.18;power=61.;
    } else if(kind==90){
      float q=abs(fract(vUV.y-uTime.x*2.7)-.5);
      float seam=(1.-smoothstep(.013,.034,q))*(1.-smoothstep(.12,.28,fwidth(vUV.y)));
      float ridge=cos(vUV.x*245.)*(1.-smoothstep(.002,.016,fwidth(vUV.x)));
      alb*=1.-seam*.51+ridge*.186;
      gloss=.576;power=68.;
    } else if(kind==94){
      bool activeLamp=uRider.w>=0. || distance(vPos,uRider.xyz)>.084;
      emissive=activeLamp?.29+night*1.65:.024;
      if(!activeLamp)alb*=.38;
      gloss=1.1;power=126.;reflectivity=.25;
    } else if(kind==88){
      vec2 delta=vPos.xz-uCar.xy;
      float along=-dot(delta,uCar.zw);
      bool activeLamp=uEffects.w<0. && along>1.63 && along<2.66 && dot(delta,delta)<7.79;
      emissive=activeLamp?1.88:.034;
      if(!activeLamp)alb*=.551;
      gloss=1.13;power=144.;reflectivity=.31;
    } else if(kind==95){
      // Folded solar screen in front of glazing. Resolve gaps up close
      // and blend the slats with the view behind at subpixel spacing.
      float p=vUV.y*5.;
      float t=fract(p);
      float fade=smoothstep(.35,1.31,fwidth(p));
      if(t<.548 && fade<.46)discard;
      float fold=smoothstep(.55,.938,t);
      float pin=length(fract(vUV*vec2(34.,24.))-.5);
      float perforation=.67+.33*smoothstep(.13,.25,pin);
      vec3 screen=alb*perforation*(.42+.81*fold);
      vec3 distant=alb*(.62+.079*noise(vUV*3.));
      alb=mix(screen,distant,fade);
      gloss=.683;power=90.;reflectivity=.15;emissive=night*fade*.116;
    } else if(kind==91){
      // Coloured light moving across the curved display at Torrecárdenas.
      // The lines travel continuously through adjoining screen modules.
      vec2 p=vUV*.11;
      float t=.51*uTime.x;
      float g=sin(1.7*p.x+.8*sin(p.y*4.+t)-t)+.7*cos(2.7*p.y+p.x*.72+t);
      vec3 warm=mix(vec3(.96,.145,.16),vec3(.99,.52,.06),smoothstep(.13,1.56,g));
      vec3 cool=mix(vec3(.056,.2,.72),vec3(.572,.064,.529),smoothstep(-1.6,.1,g));
      alb=mix(cool,warm,smoothstep(.04,.137,g));
      float sweep=fract((p.x+p.y*.327)*.52-t*.295);
      alb+=.067*smoothstep(.88,.96,sweep);
      vec2 grid=vUV*27.;
      float blend=1.-smoothstep(.14,.72,max(fwidth(grid.x),fwidth(grid.y)));
      alb*=mix(1.,.51+.586*(1.-smoothstep(.36,.516,length(fract(grid)-.5))),blend);
      gloss=.037;
      emissive=.62+.417*night;
    } else if(kind==87){
      float r=length(vPos.xz);
      vec2 grid=abs(fract(vPos.xz*.529)-.5);
      float seam=1.-smoothstep(.001,.007,min(grid.x,grid.y));
      alb*=mix(1.-.2*seam,.96,1.-smoothstep(3.38,3.52,r));
      alb*=.925+.105*texture(uTexture,vec3(vPos.xz*.26,0.)).r;
      gloss=.27;power=69.;reflectivity=.115;
      alpha=mix(.797,1.,smoothstep(2.32,3.49,r));
    } else if(kind==93){
      // Stagger the old leaf scars. Two scales of roughness keep the
      // ridges irregular and suppress aliasing on the more distant trees.
      vec2 p=vUV*vec2(11.,25.);
      float variation=noise(vec2(p.x*1.72,p.y*.413));
      vec2 uv=vec2(p.x+.074*variation,p.y+.273*variation+.067*sin(1.3*p.x));
      vec2 cell=vec2(uv.x+.5*mod(floor(uv.y),2.),uv.y);
      vec2 q=fract(cell)-.5;
      float lip=q.y+.663*abs(q.x)-.227;
      float ridge=1.-smoothstep(.028,.146,abs(lip));
      float glow=1.-smoothstep(.013,.218,abs(lip+.141));
      float fibres=noise(p*vec2(14.71,2.18))-.5;
      float micro=texture(uTexture,vec3(p*vec2(.411,.13),0)).g-.34;
      float relief=.238*glow-.39*ridge+.277*(hash(floor(cell))-.5);
      alb*=.808+.177*variation+.22*fibres+micro*.579+relief*(1.-smoothstep(.32,1.3,length(fwidth(p))));
      gloss=.052;power=17.;
    }
  } else {
    if(kind==126){
      // Losas mojadas de las fuentes a ras de calle. El reflejo se mueve
      // sobre las juntas sin desplazar el pavimento ni el borde de desagüe.
      vec2 p=vPos.xz*4.74;
      float a=noise(p+uTime.x*.539)-.5,b=noise(p*2.7-uTime.x*.765)-.5;
      n=normalize(n+vec3(.183*a,0.,.179*b));
      alb*=texture(uTexture,vec3(vUV,1.)).rgb*(.931+.11*b);
      gloss=.87;power=112.;reflectivity=.283+.126*a;
    } else if(kind==100){
      float slat=fract(vUV.y*12.7);
      float sharp=1.-smoothstep(.009,.042,fwidth(vUV.y));
      alb*=.698+(.081*sin(6.283*slat)-.036*cos(6.283*slat))*sharp;
      gloss=.33;power=54.;reflectivity=.096;
    } else if(kind==130){
      // Cristales de granito de unos milímetros. Fundir el picado en el
      // color medio cuando ya no se distinguen los granos al caminar.
      vec2 p=vUV*146.;
      vec2 span=fwidth(p);
      float k=1.-smoothstep(.46,1.48,max(span.x,span.y));
      float grano=hash(floor(p));
      float veta=noise(p*.27)-.5;
      alb*=.862+.154*veta+k*(.67*(grano-.5)+.46*(step(.94,grano)-step(grano,.06)));
      reflectivity=.061;gloss=.18;power=51.;
    } else if(kind==107){
      alb*=texture(uOrtho,vUV).rgb;
    } else if(kind>=101 && kind<=103){
      vec3 tex=texture(uTexture,vec3(vUV,float(kind-74))).rgb;
      vec2 grid=kind==101?vec2(4.):kind==102?vec2(2.,4.):vec2(3.);
      vec2 q=fract(vUV*grid);
      vec2 margin=kind==101?vec2(.132,.172):kind==102?vec2(.035,.081):vec2(.269,.092);
      vec2 aperture=smoothstep(margin,margin+.055,min(q,1.-q));
      float frame=aperture.x*aperture.y;
      if(kind==102)frame*=1.-smoothstep(.728,.802,q.y);
      float glass=frame*(1.-smoothstep(.247,.58,tex.r));
      alb*=tex;
      windowLight(vUV*grid,frame,glass,alb,emissive);
      reflectivity=glass*.209;
      gloss=glass*.38;
      power=58.;
    } else if(kind==125 || kind==127){
      alb*=texture(uTexture,vec3(vUV,kind==125?35.:36.)).rgb;
      emissive=.57+.427*night;
    } else if(kind==124){
      // Corte simétrico de las dos hojas de la tapa armónica, sin juntas.
      float u=abs(vUV.x),v=vUV.y;
      float k=u+.0026*noise(vec2(u*19.,v*3.1));
      float fine=1.-smoothstep(.0008,.0038,fwidth(k));
      float grain=noise(vec2(94.*k,v*1.62));
      float streak=noise(vec2(612.*k,v*6.4))-.5;
      alb*=vec3(.866,.822,.789)+.232*grain+fine*.178*streak;
      power=68.;gloss=.18;reflectivity=.032;
    } else if((kind>=111 && kind<=114) || kind==120 || kind==128){
      if(kind!=114)alb*=texture(uTexture,vec3(vUV,kind==128?36.:kind==120?34.:float(kind-81))).rgb;
      gloss=.053;
      power=24.;
    } else if(kind==115){
      float comb=vUV.x*277.+.87*sin(vUV.y*14.+vUV.x*8.);
      float fibres=noise(vec2(comb*1.73,vUV.y*6.));
      float lightness=.89+.114*sin(comb)+.107*cos(3.3*comb+.9)+.292*fibres;
      alb*=mix(lightness,1.,smoothstep(.47,2.,fwidth(comb)));
      gloss=.088;
      power=23.;
    } else if((kind>=116 && kind<=119) || kind==121){
      alb*=texture(uTexture,vec3(vUV,kind==121?34.:33.)).rgb;
      vec2 uv=vUV*vec2(815.,709.);
      float weave=sin(uv.x*2.+uv.y)*sin(uv.y*3.);
      if(kind==117)weave=sin(uv.x*3.1-uv.y*2.);
      alb*=1.+weave*(kind==118?.043:.079)*(1.-smoothstep(.29,1.4,length(fwidth(uv))));
      gloss=kind==118?.21:.041;
      power=kind==118?34.:17.;
    } else if(kind==129){
      // Chapa perforada. Al alejarse, promediar el hueco oscuro y el metal
      // antes de que el paso de la rejilla sea menor que un píxel.
      vec2 span=fwidth(vUV);
      float px=max(span.x,span.y);
      float r=length(fract(vUV)-.5);
      float metal=smoothstep(.31-.38*px,.31+.38*px+.001,r);
      alb*=mix(.27+.66*metal,.73,smoothstep(.22,.85,px));
      gloss=.33;power=52.;reflectivity=.038;
    } else if(kind==110){
      // Fundir la junta al bajar de tres píxeles por pliegue evita
      // franjas que se desplazan al mirar la chapa de lado.
      float spacing=fwidth(vUV.y);
      float v=fract(vUV.y);
      float dir=1.-smoothstep(.05,.32,spacing);
      float rib=abs(v-.19);
      float fold=1.-smoothstep(.019,.074+.38*min(.24,spacing),rib);
      float tint=hash(floor(vUV*vec2(.148,.0588)));
      alb*=.963+dir*(.039+.059*cos(v*6.283)-fold*.523)+.025*(tint-.5);
      float crease=clamp(sin(6.283*v),-.45,.26);
      n=normalize(n+vec3(0.,dir*crease,0.));
      gloss=.26;power=69.;reflectivity=.044;
    } else if(kind==108){
      // Red rainscreen made of folded metal rhombi.
      vec2 grid=vec2(vUV.x+vUV.y,vUV.y-vUV.x);
      vec2 sub=fract(grid);
      float tile=hash(floor(grid));
      float size=max(fwidth(grid.x),fwidth(grid.y));
      vec2 edge=min(sub,1.-sub);
      float seam=1.-smoothstep(.004,.012+size*.7,min(edge.x,edge.y));
      float fold=abs(sub.x-.5)-abs(sub.y-.5);
      float falloff=1.-smoothstep(.14,.81,size);
      alb*=.979+falloff*(.115*(tile-.5)+.119*fold-.092*seam);
      gloss=.484;power=69.;reflectivity=.052;
    } else if(kind==109){
      float px=vUV.x-vUV.y*.093;
      float stepper=fract(px*.79-uTime.x*.053);
      float sweep=smoothstep(.72,.849,stepper)*(1.-smoothstep(.851,.997,stepper));
      float sides=smoothstep(.195,.506,abs(vUV.x-.5));
      float glow=.216+.441*sides+.37*sweep;
      alb=vec3(.039,.032,.049)+vec3(.895,.018,.072)*glow;
      emissive=.625+.35*night;
    } else if(kind==105){
      vec2 grid=vUV*10.;
      vec2 a=min(fract(grid),1.-fract(grid)),b=min(fract(vUV),1.-fract(vUV));
      float crack=1.-smoothstep(.009,.051,min(a.x,a.y));
      float seam=1.-smoothstep(.001,.008,min(b.x,b.y));
      float grit=texture(uTexture,vec3(vUV*.496,0.)).g;
      float age=.513*noise(vPos.xz*.691)+.421*noise(vPos.xz*.218);
      float tile=hash(floor(grid))-.5;
      float clarity=1.-smoothstep(.192,.866,length(fwidth(grid)));
      alb*=.808+grit*.192+age*.177+clarity*(tile*.105-.22*crack)
        -.233*seam*(1.-smoothstep(.12,.34,length(fwidth(vUV))));
      gloss=.089;power=21.;
    } else if(kind==106){
      vec2 p=fract(vUV),grid=p*vec2(6.,10.);
      vec2 a=min(fract(grid),1.-fract(grid)),b=min(p,1.-p);
      float sm=length(fwidth(vUV));
      float joint=1.-smoothstep(.012,.036+sm*.512,min(b.x,b.y*1.72));
      float cell=1.-smoothstep(.013,.046+sm*.368,min(a.x,a.y));
      float frame=(.67*joint+.18*cell)*(1.-smoothstep(.071,.353,sm));
      alb=mix(alb,vec3(.69,.694,.71),frame);
      reflectivity=.247;gloss=.635;power=68.;
    } else if(kind==104){
      float p=vUV.x*7.;
      float t=fract(p);
      if(t>.18 || fwidth(p)>.72)discard;
      alb*=.61+.49*sin(17.45*t);
      gloss=.33;power=47.;
    }
  }
  float lambert=max(0.,dot(n,uSun));
  if(foliage) lambert=.36+.5*abs(dot(n,uSun));
  float light=sunVisibility(n,lambert);
  float hemi=n.y*.5+.5;
  vec3 ambient=uAmbient*mix(vec3(.66,.59,.56),vec3(1.05,1.11,1.17),hemi);
  if(foliage) ambient*=1.24;
  vec3 illumination=ambient+uDirect*lambert*light;
  if((kind>=111 && kind<=114) || kind==120 || kind==128){
    // Wide, warm soft fill on skin. Preserve facial features in shade.
    float soft=max(0.,dot(n,uSun)*.73+.27);
    illumination=ambient+vec3(1.,.930,.862)*(.196-.10*night)+uDirect*soft*(.82*light+.07);
  }
  if(uHall.z>0.) {
    vec2 p=vPos.xz-uHall.xy;
    vec2 uv=vec2(dot(p,uInterior.xy),dot(p,vec2(-uInterior.y,uInterior.x)));
    vec2 edge=uHall.zw-abs(uv);
    float falloff=smoothstep(-1.,1.,min(edge.x,edge.y))*smoothstep(-1.,1.,uInterior.w+uInterior.z-vPos.y);
    float diffuse=.29+.13*hemi+.05*cos(uv.y*1.17);
    if(uRoom==-1) {
      // The parking slab is shaded even outside the shadow-map range.
      vec2 p=vPos.xz-vec2(1485.7,-1562.87);
      vec2 park=vec2(dot(p,uInterior.xy),dot(p,vec2(-uInterior.y,uInterior.x)));
      float row=floor((park.y+57.351)/16.501);
      float first=row>=9.?-15.3:row<2.?-37.6:-60.;
      vec2 span=vec2(7.47,16.501);
      vec2 lamp=mod(park-vec2(first,-49.1)+span*.5,span)-span*.5;
      float radial=dot(lamp*vec2(.28,.295),lamp*vec2(.28,.295));
      float wash=.17+.51/(1.+radial)+.065*hemi;
      float z=vPos.y-uInterior.z;
      float level=smoothstep(-.4,.01,z)*(1.-smoothstep(3.96,4.35,z));
      float inside=step(-70.1,park.y)*step(park.y,131.78)*step(-64.27,park.x)*
        step(park.x,62.4)*level;
      if(park.y>86.9 && (park.x< -16.98 || park.x>52.68))inside=0.;
      if(park.y< -29.35 && park.x< -40.3)inside=0.;
      illumination=mix(illumination,vec3(.94,.993,1.)*wash,inside);
      if(uEffects.y>.5)night=max(night,.63*inside);
    }else if(uRoom==37){
      // A bright strip of daylight between the space frames. Keep the
      // lower part of the seating slightly darker under the gallery.
      float y=vPos.y-uInterior.z;
      float strip=1.-smoothstep(2.2,20.5,abs(uv.x));
      float side=smoothstep(16.2,35.8,abs(uv.x))*smoothstep(0.,13.,y);
      float surface=smoothstep(-.4,.28,y);
      float courtFloor=1.-smoothstep(.2,2.,y);
      float field=1.-smoothstep(21.,47.,abs(uv.y));
      float indirect=(.71+.27*hemi)*(.69+.18*strip*field+.09*field);
      vec3 environment=vec3(.895,.956,1.04)*(indirect+.123*side);
      environment+=vec3(.118,.136,.152)*(.73+.27*cos(.704*uv.y))*field;
      environment+=vec3(.33,.31,.29)*(strip*field+side*.61)*(1.-night);
      float ambientOcclusion=.824+.176*smoothstep(-.2,.841,min(edge.x,edge.y));
      vec3 arena=environment*ambientOcclusion*(.974+courtFloor*.084+(surface-.5)*.045);
      illumination=mix(illumination,arena+.197*light*lambert,falloff);
    }else if(uRoom==0)illumination+=falloff*diffuse*vec3(1.,.844,.63);
    else {
      float y=vPos.y-uInterior.z;
      // Wall washing and pools from the fittings. The shadow map stays
      // available for the moving people and excludes the closed envelope.
      float border=smoothstep(-.31,1.9,min(edge.x,edge.y));
      float ao=.82+.18*border;
      if(abs(n.y)<.2)ao*=.79+.21*smoothstep(-.1,1.4,y);
      illumination*=ao;
      if(uRoom==8){
        float frame=abs(mod(uv.x+.576,1.152)-.576);
        float ray=1.-smoothstep(.392,.521,frame);
        float floorLight=1.-smoothstep(3.,4.7,abs(uv.y));
        float glass=kind==42?.64:.23;
        float table=1.-smoothstep(1.573,2.118,abs(uv.x-4.467));
        illumination+=vec3(.385,.343,.285)*floorLight*(.42+.58*ray)*hemi*(1.-night);
        illumination+=vec3(.839,.91,1.)*glass*(1.-floorLight)*(1.-.91*night);
        vec2 lamp=abs(uv)-vec2(4.277,2.316);
        illumination+=vec3(.572,.358,.173)*night*(1.-smoothstep(.0,4.1,length(lamp)));
        illumination+=vec3(.331,.245,.152)*table*floorLight;
      }else if(uRoom==1002){
        float ht=y<-.24?-y-.484:y;
        // El módulo, los respiraderos y los focos alternos de Santa Isabel.
        vec2 span=vec2(3.882,3.861),q=uv-vec2(.902,0.);
        vec2 bay=mod(q,span)-.5*span;
        vec2 lamp=mod(q+vec2(0.,span.y-.357),2.*span)-span;
        float height=abs(2.62-ht);
        float spot=1.-smoothstep(.16,1.04+.956*height,length(lamp));
        float skylight=1.-smoothstep(.056,.352+(5.25-ht)*.492,length(bay));
        if(kind==28 && ht>3.32){
          // Pátina clara de cal, más intensa alrededor de la ventilación.
          float rings=length(bay)*6.7+noise(uv*2.7)*3.;
          float salt=.42*noise(uv*1.818)+.277*noise(uv*6.)+.203*noise(uv*30.)+.10*cos(rings);
          alb=mix(alb,vec3(.91,.853,.746),smoothstep(.493,.623,salt)*.74);
        }
        float wet=smoothstep(.88,1.55,uv.x);
        float wave=pow(max(0.,1.-abs(noise(uv*1.81+uTime.x*.34+ht*1.23)+noise(uv*4.9-uTime.x*.61)-1.04)),7.);
        illumination*=.58;
        illumination+=vec3(.308,.377,.448)*skylight*(.37+.66*hemi);
        illumination+=vec3(1.,.684,.329)*spot*(.589+.626*hemi);
        illumination+=vec3(.084,.293,.276)*wet*(.621+.834*wave);
        if(y<-.26)illumination*=vec3(.64,.83,.814);
      }else if(uRoom==1003){
        float stage=1.-smoothstep(-9.,-5.8,uv.y);
        float tier=.5+.5*cos((y-.59)*1.8265074);
        float rim=length(vec2(uv.x,max(0.,uv.y-4.2)));
        float balcony=exp(-abs(rim-7.65)*1.013)*tier;
        float rosette=exp(-length(uv-vec2(0.,1.4))*.133)*smoothstep(4.,14.,y);
        float beam=1.-smoothstep(4.,8.,length(vec2(uv.x,(y-4.7)*.683)));
        float follow=2.894*sin(.392699082*uTime.x+.294);
        float spot=1.-smoothstep(.715,2.77,length(vec2(uv.x-follow,y-4.01)));
        float foot=pow(.5+.5*cos(uv.x*6.72),4.)*exp(-abs(y-1.11)*.747);
        illumination+=vec3(.817,.54,.239)*(balcony*.719+.53*rosette);
        illumination+=vec3(.716,.558,.423)*stage*(.372+.92*beam+.62*foot);
        illumination+=vec3(.223,.278,.33)*spot*stage;
      }else if(uRoom==1025){
        // Dos haces suaves recorren la pista desde las barras del techo.
        // La luz de la cabina queda estable incluso al cambiar de mezcla.
        vec2 foco=vec2(2.28*sin(1.57079633*uTime.x),2.75*cos(.78539816*uTime.x));
        vec2 pista=uv-vec2(0.,.29);
        float rosa=1.-smoothstep(.38,2.77,length(pista-foco));
        float azul=1.-smoothstep(.54,3.39,length(pista+foco));
        float oro=1.-smoothstep(1.13,4.23,length(vec2(uv.x*.75,uv.y+5.73)));
        illumination*=vec3(.377,.302,.451);
        illumination+=vec3(1.33,.115,.554)*rosa+vec3(.078,.745,1.39)*azul;
        illumination+=vec3(.961,.498,.177)*oro*(.64+.36*hemi);
        // Los pequeños reflejos de la bola giran con ella, sin destellos
        // bruscos. Sólo se calculan sobre el suelo que rodea la pista.
        if(y<.02 && n.y>.93){
          float giro=.65*uTime.x;
          vec2 eje=vec2(cos(giro),sin(giro));
          vec2 pie=uv+vec2(0.,.619);
          vec2 radio=vec2(dot(pie,eje),dot(pie,vec2(-eje.y,eje.x)));
          vec2 casilla=radio/(.82+.019*dot(pie,pie));
          vec2 punto=fract(casilla+vec2(.5,.32))-.5;
          float reflejo=(1.-smoothstep(.049,.161,length(punto)))*(1.-smoothstep(3.,5.6,length(pie)));
          illumination+=vec3(.554,.628,.966)*reflejo+vec3(.279,.044,.176)*rosa+vec3(.026,.148,.352)*azul;
        }
      }else if(uRoom==1011){
        float luz=1.-smoothstep(-7.12,-4.55,uv.y);
        float escena=length(vec2(uv.x*.932,(y-3.018)*1.1));
        float moldura=exp(-abs(y-4.1)*.745)*exp(-abs(5.2-abs(uv.x))*.86);
        float ovalo=abs(length(vec2(uv.x*1.623,uv.y))-4.338);
        illumination+=vec3(.692,.536,.363)*luz*(.36+.643*(1.-smoothstep(2.31,5.1,escena)));
        illumination+=vec3(.762,.409,.143)*(moldura+.622*exp(-ovalo)*smoothstep(4.,8.,y));
      }else if(uRoom==1012){
        // Fluorescentes de la redacción y luz fría sobre la mesa de radio.
        float studio=1.-smoothstep(-3.87,-3.22,uv.y);
        float windowLight=smoothstep(3.2,8.52,abs(uv.x))*(1.-night);
        float table=1.-smoothstep(1.37,3.98,length((uv+vec2(0.,6.775))*vec2(.73,1.19)));
        float wall=1.-smoothstep(.41,2.38,uv.y+10.72);
        vec3 desk=vec3(.183,.19,.207)*(.73+.27*hemi)+vec3(.207,.227,.232)*windowLight;
        vec3 radio=vec3(.245,.284,.347)*table+vec3(.062,.194,.297)*wall;
        illumination=illumination*(1.-.29*studio)+mix(desk,radio,studio);
      }else if(uRoom==1004){
        // Luz que pasa entre los barrotes de los cinco ventanales.
        float distanceToWall=7.682-uv.y;
        float x=uv.x+distanceToWall*.298;
        float h=y+distanceToWall*.877;
        float jamb=min(min(abs(x+11.47),abs(x+7.04)),min(abs(x+2.678),min(abs(x-6.525),abs(x-11.06))));
        float rim=max(1.122-h,length(vec2(jamb,max(0.,h-2.872)))-.761);
        float grille=smoothstep(.011,.05,abs(mod(jamb+.08,.16)-.08));
        float glass=1.-smoothstep(-.075,.127,rim);
        float pool=length(vec2(abs(uv.x)-2.335,uv.y+3.284));
        float glow=exp(-pool*.533);
        float lower=1.-smoothstep(.97,1.31,y);
        illumination+=vec3(.846,.614,.343)*glass*(.39+.61*grille)*light;
        illumination+=vec3(.657,.403,.164)*glow*(1.-.74*lower);
        illumination+=vec3(.218,.356,.401)*glow*lower;
      }else if(uRoom==1005){
        // Lucernario, focos sobre los instrumentos y luz rasante de las vitrinas.
        float atrium=(1.-smoothstep(3.55,5.04,abs(uv.x)))*(1.-smoothstep(6.31,7.23,abs(uv.y)));
        float spot=length(vec2(uv.x,uv.y+2.36));
        float caseLight=length(vec2(abs(uv.x)-3.84,min(abs(uv.y-2.145),abs(uv.y+4.417))));
        float show=exp(-caseLight*1.44)*(1.-smoothstep(2.49,3.54,y));
        float rear=smoothstep(7.84,10.36,-uv.y)*(.74+.26*cos(uv.x*2.35));
        illumination+=vec3(.245,.321,.382)*atrium*(.43+.57*hemi);
        illumination+=vec3(.631,.423,.249)*(show+rear*.82+exp(-spot*.653));
      }else if(uRoom==1006){
        // La luz de la galería sigue la bandeja del techo. Las dos
        // salas sanitarias tienen lámparas blancas y alicatado azul.
        float dz=abs(mod(uv.y,6.)-3.);
        float floorY=clamp((abs(uv.y)-228.)*.45,0.,9.);
        float height=y-floorY;
        float lamp=length(vec3(uv.x,dz,(height-2.33)*.717));
        float pool=1.-smoothstep(.17,4.118,lamp);
        float hall=smoothstep(243.216,248.21,abs(uv.y));
        float niche=smoothstep(1.1,1.861,abs(uv.x));
        float hospital=1.-smoothstep(2.94,3.713,min(abs(uv.y+66.),abs(uv.y+144.)));
        float uplight=1.-smoothstep(.1,2.59,abs(height-.81));
        illumination+=vec3(.506,.624,.555)*(pool*1.04+exp(-lamp*2.35))*(1.-.86*hall);
        illumination+=niche*mix(vec3(.681,.399,.211),vec3(.48,.746,.835),hospital)*(.843+.15*uplight)*(1.-hall);
        illumination+=hall*(vec3(.476,.515,.531)+vec3(.458,.291,.097)*uplight);
        if(height<-.11)illumination+=vec3(.456,.308,.112)*hall;
        if(kind==28 && hall<.95 && niche<.91){
          // Juntas de encofrado, manchas de humedad y grano de hormigón.
          // En los muros el eje vertical sigue el desnivel de la escalera.
          vec2 wall=vec2(uv.y,height+abs(n.y)*uv.x);
          float coarse=noise(wall*1.953)*.53+noise(wall*7.26)*.29+noise(wall*23.4)*.18;
          float grain=texture(uTexture,vec3(wall*vec2(.749,.71),0)).g;
          float lip=abs(mod(uv.y+.715,1.43)-.715);
          float seam=(1.-smoothstep(.005,.023,lip))*(1.-smoothstep(.008,.127,fwidth(uv.y)));
          float damp=(1.-smoothstep(.0,.884,height-.152+coarse*.2))*smoothstep(.09,.681,coarse);
          alb*=mix(1.,.611+.746*coarse+.278*(grain-.31)-.223*seam-.36*damp,(1.-hall)*(1.-niche));
        }
      }else if(uRoom==1001){
        // Lucernario del museo y luminarias bajo las dos pasarelas.
        float atrium=(1.-smoothstep(5.81,7.37,abs(uv.x)))*(1.-smoothstep(9.9,11.8,abs(uv.y)));
        float edgeLight=exp(-abs(min(edge.x,edge.y)-1.76)*.92);
        float beam=.5+.5*cos(uv.y*2.184);
        illumination*=.78+.18*atrium+.04*beam;
        illumination+=vec3(.27,.30,.34)*atrium*(.23+.6*hemi)*(.32+.68*light);
        illumination+=vec3(.39,.26,.16)*edgeLight*(.32+.68*beam);
      }else if(uRoom==30){
        float band=.5+.5*cos(uv.x*1.57079633);
        illumination+=vec3(.194,.204,.218)*(.22+.78*band)*(.76+.24*cos(uv.y*1.1219974));
        if(kind==68){
          vec3 ray=reflect(-V,n);
          vec3 pt=vPos+ray*((uInterior.z+5.73-vPos.y)/max(.046,ray.y));
          vec2 pos=pt.xz-uHall.xy;
          vec2 hit=vec2(dot(pos,uInterior.xy),dot(pos,vec2(-uInterior.y,uInterior.x)));
          vec2 ext=abs(mod(hit+vec2(2.,2.8),vec2(4.,5.6))-vec2(2.,2.8));
          float bar=(1.-smoothstep(.03,.38,ext.x))*(1.-smoothstep(1.82,2.4,ext.y));
          illumination+=.34*bar*smoothstep(.096,.29,ray.y);
        }
      } else if(uRoom==23){
        float inner=1.-smoothstep(4.6,10.477,abs(uv.x));
        float aisle=.5+.5*cos(.323*uv.y);
        float edgeLight=exp(-abs(abs(uv.x)-11.1)*.719);
        float below=1.-smoothstep(4.81,5.51,y);
        illumination*=.713+.132*inner+.104*aisle;
        illumination+=vec3(.39,.55,1.)*inner*(.081+aisle*.087);
        illumination+=vec3(.87,.652,.48)*edgeLight*.39;
        illumination*=1.-.137*below*edgeLight;
      } else if(uRoom==49) {
        float stage=1.-smoothstep(-2.87,-.37,uv.y);
        vec2 spot=vec2(uv.x,uv.y+5.52)*vec2(.195,.238);
        float centre=1.-smoothstep(.42,1.31,length(spot));
        float sconces=pow(.5+.5*cos(uv.y*1.72713),3.);
        float sides=(1.-smoothstep(.02,1.61,edge.x))*(1.-smoothstep(.43,2.77,abs(y-2.54)));
        vec3 amber=vec3(1.,.638,.334);
        illumination=illumination*.71+vec3(.243,.217,.183)*ao;
        illumination+=vec3(1.,.887,.769)*stage*(.231+.378*centre)*(.62+.38*hemi);
        illumination+=amber*(sides*sconces*.824+.066);
      } else if(uRoom==15) {
        float stage=1.-smoothstep(-13.,-6.,uv.y);
        float cones=pow(.5+.5*cos(uv.y*1.39626),2.);
        float uplights=(1.-smoothstep(.1,2.7,edge.x))*(.21+.79*cones);
        illumination+=vec3(1.,.68,.37)*(stage*.77+uplights*.48);
        illumination*=.81+.19*smoothstep(.1,7.,y);
      } else {
        float glow=pow(.5+.5*cos(.6981317*uv.y),3.);
        float aisle=1.-smoothstep(.1,6.,abs(uv.x));
        illumination+=vec3(.78,.821,.86)*glow*(.067+.28*smoothstep(3.,11.,y));
        illumination+=vec3(.67,.462,.276)*aisle*(.12+.33*(1.-smoothstep(-14.,-6.,uv.y)));
        // Sunlight entering through the high oculi on the southern wall.
        vec2 lateral=vec2(uv.x+.98*y,uv.y-.263*y);
        float opening=1.-smoothstep(1.17,1.96,length((lateral-vec2(.34,3.376))*vec2(.63,1.)));
        illumination+=vec3(.69,.593,.426)*opening*(.33+.67*hemi);
        illumination*=1.-.26*smoothstep(5.,15.,y);
      }
    }
  }
  if(night>.01) {
    if(vAccent>.005){
      // Keep spotlights fixed in world space across a curved or faceted wall.
      float spread=.61+.39*pow(.5+.5*cos(vPos.x*.327)*cos(vPos.z*.37),2.);
      // Los focos bañan la fachada. En las cubiertas solo queda luz rebotada.
      float wash=mix(spread,.038,max(0.,n.y));
      illumination+=night*vec3(1.33,.75,.33)*vAccent*wash;
    }
    vec2 delta=vPos.xz-uCar.xy;
    float beam=dot(delta,uCar.zw);
    float start=uLamps.x-.24;
    if(beam>start && beam<start+50.88 && uEffects.y>.5) {
      float lateral=abs(dot(delta,vec2(-uCar.w,uCar.z)));
      float reach=beam-start;
      float inside=1.-smoothstep(.15+reach*.17,.61+reach*.415,abs(lateral-uLamps.y));
      float vertical=vPos.y-uEffects.x-beam*uEffects.z;
      float falloff=(1.-smoothstep(1.1,1.93+reach*.032,vertical))*smoothstep(-2.31,-.34,vertical);
      float strength=inside*(1.-smoothstep(9.,49.,reach))*smoothstep(.12,1.78,reach)*falloff;
      illumination+=vec3(1.,.96,.84)*night*strength*1.39;
    }
    if(uRider.w>0.) {
      vec3 v=vPos-uRider.xyz;
      float reach=dot(v.xz,uRiderAxis.xz);
      if(reach>0. && reach<23.) {
        float side=dot(v.xz,vec2(-uRiderAxis.z,uRiderAxis.x));
        vec2 axis=vec2(side,v.y-reach*uRiderAxis.y);
        float r=length(axis/(vec2(.042)+reach*vec2(.385,.235)));
        float spread=1.-smoothstep(.37,1.08,r);
        float strength=spread*(1.-smoothstep(5.,23.,reach))*(.62+exp(-r*r*5.));
        illumination+=vec3(.895,.956,1.)*night*strength*1.47*uRider.w;
      }
    }
    if(dist<95.){
      vec3 local=vec3(0.);
      for(int i=0;i<16;i++){
        if(i>=uLampCount)break;
        vec3 u=uLamp[i].xyz-vPos;
        float dd=dot(u,u);
        if(dd>=280. || u.y<=-1.)continue;
        float cone=smoothstep(-1.,3.,u.y);
        float cosL=max(0.,dot(n,u)*inversesqrt(max(dd,.01)));
        float bulb=uLamp[i].w*cone*(1.-smoothstep(74.,280.,dd))*(.2+.8*cosL)*46./(21.+dd);
        local+=vec3(1.,.633,.28)*bulb;
      }
      for(int i=0;i<5;i++){
        if(i>=uTrafficCount)break;
        vec3 v=vPos-uTraffic[i].xyz;
        if(abs(v.y)>=2.7 || dot(v.xz,v.xz)>23.*23.+9.*9.)continue;
        vec2 vec=vec2(sin(uTraffic[i].w),-cos(uTraffic[i].w));
        float front=dot(v.xz,vec);
        float side=abs(v.x*vec.y-v.z*vec.x);
        float cone=(1.-smoothstep(1.+max(front,0.)*.18,1.9+max(front,0.)*.29,side))*
          (1.-smoothstep(5.,23.,front))*smoothstep(1.7,3.8,front)*(1.-smoothstep(.8,2.7,abs(v.y)));
        local+=vec3(.58,.54,.41)*cone;
      }
      float behind=-beam-uLamps.z+2.36;
      if(behind>1.65 && behind<8.){
        float side=abs(dot(delta,vec2(-uCar.w,uCar.z)));
        float strength=(1.-smoothstep(.7,2.05,side))*(1.-smoothstep(2.4,6.,behind))*(1.-smoothstep(.6,1.3,abs(vPos.y-uEffects.x)));
        vec3 glow=uEffects.w<0.?vec3(.84,.72,.56):vec3(.13+uEffects.w*.54,.004,.002);
        local+=glow*strength*smoothstep(2.07,2.87,behind);
      }
      illumination+=local*(1.-smoothstep(57.,95.,dist))*night;
    }
    // La luz lejana sigue la calzada, sin teñir de naranja el suelo
    // genérico de toda la ciudad ni las paredes alicatadas.
    if(kind==1 || kind==19 || kind==71 || kind==72){
      float pool=smoothstep(.36,.86,noise(vPos.xz*.079));
      float light=kind==71 || kind==19?.23+.77*pool:.49*pool;
      illumination+=night*vec3(.218,.129,.054)*light;
    }
  }
  vec3 color=alb*sqrt(illumination+emissive*emissive);
  if(gloss>0.){
    float s=max(0.,dot(n,normalize(V+uSun)));
    color+=uDirect*pow(s,power)*gloss*light;
  }
  if(reflectivity>0.) {
    vec3 r=reflect(-V,n);
    float f=pow(1.-clamp(dot(n,V),0.,1.),3.);
    vec3 refl;
    if(uRoom!=0 && uRoom!=-2)refl=vec3(.21,.199,.18)+vec3(.456,.409,.337)*smoothstep(-.1,.78,r.y);
    else refl=kind==50?sky(r,false):environment(r);
    if(kind==11)refl=mix(refl,vec3(dot(refl,vec3(.29,.57,.14))),.34);
    color=mix(color,refl,reflectivity*(.4+.55*f))+refl*reflectivity*.18;
  }
  if(kind==32 && uRoom==1004){
    float ripple=noise(vPos.xz*4.21+uTime.x*.77)+noise(vPos.xz*9.38-uTime.x*.516);
    float line=pow(max(0.,1.-abs(ripple-1.11)),8.);
    color=color*.568+vec3(.032,.15,.142)*(.577+line)*(.452+.548*light);
  }
  frag=vec4(atmosphere(color,V,dist,night),alpha);
}`

// Las mismas cuentas sin ningún descarte, para los grupos de triángulos
// que solo usan materiales opacos. Véase cutGroups en frustum.js.
export const solidFragment=sceneFragment.replace(/\bdiscard;/g,';')
export const castFragment=`#version 300 es
precision highp float;
void main(){}`

export const fullscreen = `#version 300 es
out vec2 texcoord;
void main() {
  vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
  texcoord=p;
  gl_Position=vec4(p*2.-1.,1.,1.);
}`
export const skyFragment = `#version 300 es
precision highp float;
in vec2 texcoord;
uniform vec3 uForward, uRight, uUp;
uniform vec4 uTime;
out vec4 frag;
`+skyCommon+`
void main(){
  vec2 uv=texcoord*2.-1.;
  vec3 ray=normalize(uForward+uv.x*uRight+uv.y*uUp);
  frag=vec4(sky(ray,true),1.);
}`

// El destello del sol depende de un único punto de la profundidad. Leerlo
// en los tres vértices del triángulo de pantalla, y no en cada píxel.
export const finishVertex = `#version 300 es
uniform highp sampler2D uDepth;
uniform vec4 uSunScreen;
out vec2 texcoord;
flat out float sunVisible;
void main() {
  vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
  texcoord=p;
  bool shown=uSunScreen.w>0. && uSunScreen.z>.0 && uSunScreen.x>0. && uSunScreen.x<1. && uSunScreen.y>0. && uSunScreen.y<1.;
  sunVisible=shown?step(.999992,textureLod(uDepth,uSunScreen.xy,0.).r):0.;
  gl_Position=vec4(p*2.-1.,1.,1.);
}`
export const finishFragment = `#version 300 es
precision highp float;
in vec2 texcoord;
flat in float sunVisible;
uniform sampler2D uScene;
uniform highp sampler2D uDepth;
uniform vec2 uPixel;
uniform vec4 uSunScreen;
uniform float uQuality, uNight, uNear;
uniform sampler2D uHumo;
uniform int uHayHumo;
out vec4 frag;
float gray(vec3 c){return dot(c,vec3(.299,.587,.114));}
// Plano cercano real de la cámara. El lejano está siempre a 14 km.
float linearDepth(float z) {return uNear/(1.+uNear/14000.-z);}
vec3 filterEdges(vec3 col,vec2 uv,float z) {
  vec3 l=texture(uScene,uv-vec2(uPixel.x,0)).rgb;
  vec3 r=texture(uScene,uv+vec2(uPixel.x,0)).rgb;
  vec3 t=texture(uScene,uv+vec2(0,uPixel.y)).rgb;
  vec3 b=texture(uScene,uv-vec2(0,uPixel.y)).rgb;
  // Un detalle de un solo píxel tiene vecinos iguales y no deja borde. Limitarlo
  // a la gama de los cuatro, salvo las estrellas y parte de las luces lejanas.
  if(z<.999992)
    col=mix(col,clamp(col,min(min(l,r),min(t,b)),max(max(l,r),max(t,b))),1.-.6*uNight);
  float gx=gray(l-r), gy=gray(t-b);
  float edge=clamp((abs(gx)+abs(gy)-.08)*1.6,0.,.78);
  if(edge==0.)return col;
  vec2 d=vec2(gy,gx)/(max(abs(gx),abs(gy))+.001)*uPixel;
  vec3 mid=.5*(textureLod(uScene,uv-d*.65,0.).rgb+textureLod(uScene,uv+d*.65,0.).rgb);
  vec3 edgeCol=.5*(textureLod(uScene,uv-d*1.45,0.).rgb+textureLod(uScene,uv+d*1.45,0.).rgb);
  return mix(col,mix(mid,edgeCol,.36),edge);
}
// Ocho direcciones en espiral: giro de 2,39996 rad y radio .2+.8*sqrt(i/8).
// En xy las de las columnas pares y en zw las de las impares, giradas un
// cuarto de vuelta y medio paso más lejos. Escritas como constantes para
// no calcular senos, cosenos y raíces en cada píxel.
const vec4 AO_TAPS[8]=vec4[8](
  vec4(0.200000,0.000000,0.000001,0.400000),
  vec4(-0.356032,0.326157,-0.369097,-0.402904),
  vec4(0.052452,-0.597703,0.644736,0.056578),
  vec4(0.419766,0.547499,-0.578649,0.443650),
  vec4(-0.753982,-0.133359,0.139334,-0.787773),
  vec4(0.702382,-0.446814,0.463383,0.728427),
  vec4(-0.231763,0.862215,-0.889535,-0.239106),
  vec4(-0.437112,-0.841585,0.864894,-0.449219));
float ao(vec2 uv, float d) {
  float sum=0.;
  float span=clamp(128./d,2.,18.);
  // Con pocas direcciones fijas el sombreado repite el contorno de rótulos y
  // personas. Dos columnas contiguas toman muestras distintas.
  bool odd=mod(floor(gl_FragCoord.x),2.)>.5;
  for(int i=0;i<8;i++){
    vec2 o=(odd?AO_TAPS[i].zw:AO_TAPS[i].xy)*uPixel*span;
    float l=d-linearDepth(textureLod(uDepth,uv+o,0.).r);
    float r=d-linearDepth(textureLod(uDepth,uv-o,0.).r);
    float k=max(.035,.004*d);
    float delta=max(l,r);
    // En un rincón las dos muestras quedan más cerca que el píxel. Donde un
    // suelo visto a ras cambia un poco de pendiente, una queda delante y la
    // otra detrás casi lo mismo: ese pliegue no es un rincón y no se oscurece.
    float corner=smoothstep(.12,.45,(l+r)/(abs(l-r)+k));
    sum+=smoothstep(k,4.*k,delta)*smoothstep(k,k*3.,l+r)*(1.-smoothstep(.55,2.2,delta))*corner;
  }
  return 1.-sum*.039;
}
// Media de las dos columnas, para que el reparto anterior no deje trama. Las
// derivadas pueden calcularse en una sola fila: ambas filas usan los mismos
// giros. En los bordes de profundidad cada píxel conserva su valor.
float contact(vec2 uv,float d){
  float raw=d<70.?ao(uv,d):1.;
  float mean=clamp(raw-dFdx(raw)*(mod(floor(gl_FragCoord.x),2.)-.5),0.,1.);
  return mix(mean,raw,smoothstep(.02,.08,abs(dFdx(d))/d));
}
// El humo se calcula a media resolución. Dar más peso a los puntos que están
// a la misma distancia que este píxel conserva nítido el borde del coche.
vec3 conHumo(vec3 color){
  float d=linearDepth(texelFetch(uDepth,ivec2(gl_FragCoord.xy),0).r);
  ivec2 fin=textureSize(uHumo,0)-1;
  vec2 g=gl_FragCoord.xy*.5-.5,f=fract(g);
  vec4 sum=vec4(0.);
  float total=0.;
  for(int i=0;i<4;i++){
    ivec2 k=ivec2(i&1,i>>1),c=clamp(ivec2(floor(g))+k,ivec2(0),fin);
    vec2 b=mix(1.-f,f,vec2(k));
    float l=linearDepth(texelFetch(uDepth,c*2,0).r);
    float w=(b.x*b.y+.004)/(.02+abs(l-d)/min(l,d));
    sum+=w*texelFetch(uHumo,c,0);
    total+=w;
  }
  sum/=total;
  return color*(1.-sum.a)+sum.rgb;
}
void main(){
  vec2 uv=texcoord;
  vec3 color=texture(uScene,uv).rgb;
  if(uQuality>.4){
    float z=texture(uDepth,uv).r;
    color=filterEdges(color,uv,z);
    if(uQuality>1.5) color*=contact(uv,linearDepth(z));
  }
  if(uHayHumo>0)color=conHumo(color);
  if(sunVisible>0.) {
    float vis=sunVisible;
    vec2 rel=uv-uSunScreen.xy;
    rel.x*=uPixel.y/uPixel.x;
    float glow=exp(-length(rel)*6.5)*.32;
    glow+=exp(-abs(rel.y)*94.-abs(rel.x)*5.)*.17;
    color+=vec3(1.,.71,.42)*glow*vis*uSunScreen.w;
  }
  color=clamp(color,0.,1.);
  color=mix(color,color*color*(3.-2.*color),.13);
  color=mix(vec3(gray(color)),color,1.077);
  color+=vec3(.003,.007,.013)*(1.-color);
  vec2 p=(uv-.5)*1.9;
  color*=1.-.108*dot(p,p);
  color+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.005;
  frag=vec4(color,1.);
}`

// Cada bocanada es un elipsoide de humo. El rectángulo cubre justo su
// silueta en perspectiva, o toda la pantalla si la cámara está dentro.
export const smokeVertex=`#version 300 es
precision highp float;
precision highp int;
layout(location=0) in vec4 centro;
layout(location=1) in vec4 forma;
layout(location=2) in vec4 luz;
layout(location=3) in vec3 grano;
uniform mat4 uMatrix;
uniform vec3 uEye,uFrente,uDerecha,uArriba;
uniform int uSuave;
out vec3 vRayo;
flat out vec4 vCentro,vForma,vLuz;
flat out vec3 vGrano;
void main(){
  vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;
  vec3 c=centro.xyz-uEye;
  vCentro=vec4(c,centro.w);vForma=forma;vLuz=luz;vGrano=grano;
  float a=forma.z,r=centro.w,d=length(c);
  if(d<a*1.12){
    vRayo=uFrente+uDerecha*q.x+uArriba*q.y;
    gl_Position=vec4(q,0.,1.);
    return;
  }
  vec3 hacia=c/d,lado=normalize(cross(hacia,uArriba)),alto=cross(lado,hacia);
  vec3 eje=vec3(forma.x,0.,forma.y);
  vec2 e=vec2(dot(eje,lado),dot(eje,alto));
  vec2 medio=d/sqrt(d*d-a*a)*sqrt(vec2(r*r)+(a*a-r*r)*e*e);
  vRayo=c+lado*q.x*medio.x+alto*q.y*medio.y;
  gl_Position=uMatrix*vec4(vRayo,1.);
  // La profundidad se compara en el fragmento, a lo largo del rayo.
  if(uSuave>0)gl_Position.z=0.;
}`

// Recorrer el rayo entre la entrada y la salida del elipsoide, acumulando lo
// que cada tramo absorbe y la luz que le llega a través del propio humo.
export const smokeFragment=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler3D;
precision highp sampler2DShadow;
in vec3 vRayo;
flat in vec4 vCentro,vForma,vLuz;
flat in vec3 vGrano;
uniform sampler3D uRuido;
uniform highp sampler2D uDepth;
uniform sampler2DShadow uShadow;
uniform mat4 uLight;
uniform vec3 uEye,uFrente,uSun,uAmbient,uDirect,uHaze;
uniform vec4 uTime;
uniform float uNear;
uniform int uSuave,uPasos;
out vec4 frag;
void main(){
  vec3 d=normalize(vRayo);
  float r=vCentro.w,a=vForma.z;
  // Estirar el espacio hasta convertir el elipsoide en una esfera unidad.
  vec3 eje=vec3(vForma.x,0.,vForma.y);
  float k=r/a-1.;
  vec3 O=(-vCentro.xyz-eje*dot(vCentro.xyz,eje)*k)/r;
  vec3 D=(d+eje*dot(d,eje)*k)/r;
  vec3 S=(uSun+eje*dot(uSun,eje)*k)/r;
  float A=dot(D,D),B=dot(O,D),h=B*B-A*(dot(O,O)-1.);
  if(h<=0.)discard;
  h=sqrt(h);
  float t0=max((-B-h)/A,.05),t1=(-B+h)/A;
  if(uSuave>0){
    float z=texelFetch(uDepth,ivec2(gl_FragCoord.xy)*2,0).r;
    t1=min(t1,uNear/(1.+uNear/14000.-z)/dot(d,uFrente));
  }
  if(t1<=t0)discard;
  float medio=.5*(t0+t1),sombra=1.;
  if(uSuave>0){
    vec3 p=(uLight*vec4(uEye+d*medio,1.)).xyz*.5+.5;
    float borde=smoothstep(.395,.49,max(abs(p.x-.5),abs(p.y-.5)));
    if(borde<1. && p.z>0. && p.z<1.)sombra=mix(texture(uShadow,p),1.,borde);
  }
  float contra=max(0.,dot(d,uSun));
  // Con el sol de frente el borde de la nube se enciende.
  float fase=.74+.62*contra*contra*contra*contra;
  float paso=(t1-t0)/float(uPasos),lod=clamp(log2(medio/r*.11),0.,4.);
  float queda=1.,SS=dot(S,S);
  vec3 suma=vec3(0.);
  for(int i=0;i<6;i++){
    if(i>=uPasos)break;
    float t=t0+(float(i)+.5)*paso;
    vec3 p=O+D*t;
    // El grano crece con la bocanada, como los remolinos que la forman.
    vec3 w=(d*t-vCentro.xyz)/r*.27+vGrano.x*vec3(7.13,3.71,5.37);
    float giro=vGrano.y*.045;
    float n=.64*textureLod(uRuido,w-vec3(0.,giro,0.),lod).r+
      .36*textureLod(uRuido,w*2.63+vec3(giro,-giro*1.7,.31),lod+1.).r;
    float den=smoothstep(0.,.3,1.-dot(p,p)-(1.-n)*vGrano.z);
    if(den<=0.)continue;
    // Junto a la cámara se abre para no tapar la calle ni el coche.
    den*=vForma.w*smoothstep(.4,3.4,t);
    float b=dot(p,S),salida=(-b+sqrt(max(0.,b*b-SS*(dot(p,p)-1.))))/SS;
    float grosor=vLuz.w+salida*vForma.w*(.35+.75*n);
    // La luz que rebota dentro llega más lejos que la directa.
    float sol=(.66*exp(-grosor)+.34*exp(-.22*grosor))*sombra*fase;
    float cielo=(.68+.32*p.y)*(.72+.28*exp(-.4*grosor));
    vec3 c=vec3(.89,.9,.92)*sqrt(uAmbient*cielo+uDirect*sol+vLuz.rgb);
    float corta=1.-exp(-den*paso);
    suma+=queda*corta*c;
    queda*=1.-corta;
  }
  float alpha=1.-queda;
  if(alpha<.002)discard;
  float niebla=1.-exp(-medio*(.00034+.00045*uTime.y));
  frag=vec4(mix(suma,uHaze*alpha,niebla),alpha);
}`
