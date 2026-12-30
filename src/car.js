import { nose, tailgate, endZ, frontTrim, rearTrim, turnSignals } from './coupe-ends.js'
import { handle, lineDoor } from './doors.js'
import { curvedLine, interp, patch, rounded, sample } from './surface.js'
import { bodyFrame,steeringPose,steeringRadius,wheelAngle } from './chassis.js'
import { coupe,halfTrack,personal } from './body-spec.js'
import { drawRoadCar,drawCoach,driverArms } from './vehicle-view.js'
import { passengerCell, cluster, gaugeCharacters } from './cockpit.js'
import { wingMirror, wingTransform, warningIcon } from './mirrors.js'
import { letters } from './lettering.js'
import { clamp, mix, mul, pose, smooth, TAU } from './math.js'
import { M, Mesh, rgb, STRIDE } from './mesh.js'

export const finishes=[
  ['Coral',0xf34623], ['Océano',0x1273ba], ['Marfil',0xf7f4e8], ['Grafito',0x414953],
  ['Miel',0xfba51d], ['Esmeralda',0x087761]
]
const black=0x141820, dark=0x23252b, silver=0xd4d8d8, trim=0x33373f, rubber=0x11151a
const glass=0x1b2633, paint=0xffffff
export const axle=coupe.rear, wheelRadius=coupe.r
export function carTint(color,braking=false) {
  return [...rgb(color).map(x=>x/255),braking?1:0]
}

// An original rear-wheel-drive coupe. Sections are [z, half-width, bonnet height, shoulder height].
const outline=[
  [nose,.917,.695,.709],[-2.223,.932,.716,.721],[-2.065,.949,.753,.763],
  [-1.76,.963,.804,.84],[-1.42,.967,.828,.868],[-1.06,.933,.867,.871],
  [-.54,.916,.876,.879],[.11,.913,.862,.884],[.78,.934,.878,.929],
  [1.32,.99,.946,.994],[1.61,.989,.998,1.005],[1.94,.968,1.017,.979],
  [2.187,.958,.988,.959],[tailgate,.943,.969,.945]
]
const w=z=>interp(outline,z,1)
const hood=z=>interp(outline,z,2)
const shoulder=z=>interp(outline,z,3)
const hoodY=(z,v)=>mix(hood(z),shoulder(z),v*v)+.012*Math.sin(Math.PI*v)**2+.006*(1-v*v)-.005*Math.exp(-((v-.65)**2)*671)
function wrap([x,y,z]){
  const end=z<0?nose:tailgate
  const t=smooth(1.81,Math.abs(end),Math.abs(z))
  return [x,y,z+(endZ(end,x,y)-end)*t]
}
const radioPaso=.421,finPaso=.436,interiorPaso=.438
function arch(z) {
  const dz=Math.abs(Math.abs(z)-axle)
  if(dz>=finPaso)return .181
  if(dz>radioPaso)return mix(.354,.181,(dz-radioPaso)/(finPaso-radioPaso))
  return .354+.425*Math.sqrt(Math.max(0,1-(dz/radioPaso)**2))
}
function anchoCostado(z,t){
  const flare=Math.exp(-((Math.abs(z)-axle)**2)*7)*.035
  const dx=-.009+.014*Math.sin(t*5.2)-.026*t+.024*Math.exp(-((t-.86)**2)*100)+flare*(t-.3)
  const arco=1-smooth(radioPaso,finPaso,Math.abs(Math.abs(z)-axle))
  return w(z)+mix(dx,.005,arco*smooth(.65,1,t))
}
function side(z,t,s){
  return [s*anchoCostado(z,t),mix(shoulder(z)-.034,arch(z),t),z]
}
// El surco de la junta se modela en la propia chapa para que la
// sombra se suavice con el color del coche al alejar la cámara.
const nerviosCapo=[0,.14,.275,.409,.516,.595,.63,.645,.655,.67,.705,.794,.9,1]
const nerviosMaletero=[0,.14,.275,.409,.516,.615,.69,.78,.85,.862,.872,.884,.94,1]
const divisionesHombro=6
const tapa=(z,v,s)=>wrap([s*w(z)*.86*v,hoodY(z,v),z])
function hombro(z,t,s){
  const a=t*Math.PI/2,ancho=.86*w(z)
  return wrap([s*mix(ancho,anchoCostado(z,0),Math.sin(a)),shoulder(z)-.034*(1-Math.cos(a)),z])
}
const {hinge,split:stile,hingeX}=coupe
// Una sola retícula longitudinal por panel. Los extremos del paso
// de rueda necesitan más muestras que la zona plana de la puerta.
function secciones(...cortes){
  const filas=[cortes[0]]
  for(let i=1;i<cortes.length;i++){
    const a=cortes[i-1],b=cortes[i],n=Math.ceil((b-a)*25)
    for(let j=1;j<n;j++)filas.push(mix(a,b,j/n))
    filas.push(b)
  }
  return filas
}
// El borde de la aleta y el interior del paso se apoyan en las mismas
// secciones que el costado. La parte de goma vuelve hacia el chasis.
function pasoRueda(m,filas,zc,s){
  const n=filas.indexOf(zc+radioPaso),pasos=n-filas.indexOf(zc-radioPaso)
  const arco=(u,t)=>{
    const z=filas[n-Math.round(u*pasos)],borde=side(z,1,s)
    if(t===1)return wrap(borde)
    const v=(z-zc)/radioPaso,alto=Math.sqrt(Math.max(0,1-v*v))
    const f=zc+v*.398
    const x=mix(s*(w(f)+.014),borde[0],t)+s*.003*Math.sin(Math.PI*t)
    return wrap([x,mix(.354+.406*alto,borde[1],t),mix(f,z,t)])
  }
  const fondo=(u,t)=>{
    const [x,y,z]=arco(u,0)
    return [mix(x,s*interiorPaso,t),y,z]
  }
  patch(m,arco,pasos,3,paint,M.paint,s<0)
  patch(m,fondo,pasos,1,black,M.rubber,s>0)
  for(const u of [0,1]){
    const v=u?-1:1,base=side(zc+v*finPaso,1,s)
    const abajo=t=>wrap([base[0]+s*(1-t)*.031,base[1],base[2]-v*.021*(1-t)])
    const pie=(h,t)=>{
      const p=arco(u,t),q=abajo(t)
      return [mix(p[0],q[0],h),mix(p[1],q[1],h),mix(p[2],q[2],h)]
    }
    patch(m,pie,1,3,paint,M.paint,s*v>0)
    const [x,y,z]=abajo(0)
    m.quad(fondo(u,0),fondo(u,1),[s*interiorPaso,y,z],[x,y,z],black,M.rubber,undefined,[0,0,-v])
  }
  const x=s*interiorPaso
  m.quad([x,.151,zc-finPaso],[x,.763,zc-finPaso],[x,.763,zc+finPaso],[x,.151,zc+finPaso],rubber,M.rubber,undefined,[s,0,0])
}
function* shell(m,doors) {
  const margen=.011,finCapo=-1.052,inicioMaletero=1.652
  const antes=z=>[z-finPaso,z-radioPaso,z-.414,z-.394]
  const despues=z=>[z+.394,z+.414,z+radioPaso,z+finPaso]
  const frente=secciones(nose,...antes(-axle),-axle,finCapo,...despues(-axle),hinge-margen,hinge)
  const centro=secciones(hinge,hinge+margen,stile-margen,stile)
  const trasera=secciones(stile,stile+margen,...antes(axle),axle,inicioMaletero,...despues(axle),tailgate)
  for(const s of [-1,1]) {
    const door=doors[s]
    for(const [filas,mesh] of [[frente,m],[centro,door],[trasera,m]]){
      const n=filas.length-1,z=u=>filas[Math.round(u*n)]
      if(filas!==centro){
        const frontal=filas===frente,perfil=frontal?nerviosCapo:nerviosMaletero
        const inicio=frontal?0:filas.indexOf(inicioMaletero),fin=frontal?filas.indexOf(finCapo):n
        const pasos=fin-inicio,junta=frontal?7:9
        const columna=t=>Math.round(t*(perfil.length-1))
        const top=(u,t)=>tapa(filas[inicio+Math.round(u*pasos)],perfil[columna(t)],s)
        const sombra=(u,t)=>{
          const j=columna(t)
          return j===junta || j===junta+1 ? 1-.266*smooth(0,frontal?.088:.157,u) : 1
        }
        patch(m,top,pasos,perfil.length-1,paint,M.paint,s<0,sombra)
      }
      const junta=u=>u===0 && filas!==frente || u===1 && filas!==trasera
      const borde=(u,t)=>junta(u)?1-.342*t*t:1
      const tono=(u,t)=>(1-.33*t*t)*borde(u,1)
      patch(mesh,(u,t)=>hombro(z(u),t,s),n,divisionesHombro,paint,M.paint,s<0,borde)
      patch(mesh,(u,t)=>wrap(side(z(u),t,s)),n,12,paint,M.paint,s<0,tono)
    }
    yield
    pasoRueda(m,frente,-axle,s)
    pasoRueda(m,trasera,axle,s)
    rounded(m,s*.907,.181,0,.082,.074,1.96,.038,black,M.metal)
    rounded(m,s*.932,.211,0,.045,.055,1.897,.022,paint,M.paint)
    // Inner panel, belt, chrome pull, hinge and recessed side mirror rotate
    // with the outer panel. The jamb is fixed to the chassis.
    const skin=(z,t)=>side(z,t,s)
    const belt=z=>[s*w(z)*.919,interp(roofline,z,3)-.009,z]
    lineDoor(door,s,hinge,stile,.922,skin,belt,paint,M.paint)
    handle(door,s,skin,.558,paint,M.paint,true)
    m.box(s*.838,.214,-.068,.164,.081,1.676,trim,M.rubber)
    m.box(s*.821,.544,.803,.067,.611,.084,black,M.rubber)
    m.box(s*.821,.547,-.933,.074,.636,.062,black,M.rubber)
    const vent=(u,t,d=.004)=>{
      const z=mix(-.855,-.617,u)
      const p=skin(z,.391+.169*t*(1-u*.77)-u*.046)
      p[0]+=s*d
      return p
    }
    patch(door,vent,14,4,black,M.rubber,s<0)
    for(let i=0;i<2;i++)curvedLine(door,sample(u=>vent(.049+u*.779,.237+i*.421,.009),11),.004,0x69717a,M.metal)
    wingMirror(door,s,false)
    yield
  }
  // Dejar sitio a la rueda delantera al girar a tope. Antes, al mirar
  // desde el lado, los bajos y el salpicadero atravesaban los radios.
  const puente=axle-finPaso,voladizo=2.135-axle-finPaso
  const larguero=2*(interiorPaso-.012)
  m.box(0,.202,0,1.61,.119,puente*2,black,M.rubber)
  for(const zc of [-axle,axle]){
    m.box(0,.202,zc,larguero,.119,finPaso*2,black,M.rubber)
    m.box(0,.202,Math.sign(zc)*(2.135-voladizo/2),1.61,.119,voladizo,black,M.rubber)
  }
  m.box(0,.532,-(1.383+puente)/2,larguero,.579,1.383-puente,trim,M.rubber)
  m.box(0,.532,-(.877+puente)/2,1.675,.579,puente-.877,trim,M.rubber)
  m.box(0,.55,(1.828+puente)/2,larguero,.62,1.828-puente,black,M.cloth)
  m.box(0,.55,(stile+puente)/2,1.695,.62,puente-stile,black,M.cloth)
  m.box(0,.694,-.706,1.672,.267,.639,dark,M.rubber)
  m.box(0,.387,-.041,.198,.275,1.246,trim,M.rubber)
  m.ellipsoid(-.35,.848,-.596,.32,.115,.22,dark,M.rubber,14,7)
  for(const s of [-1,1]){
    m.ellipsoid(s*.385,.355,.239,.251,.1,.334,dark,M.cloth,12,6)
    m.ellipsoid(s*.385,.712,.598,.239,.378,.121,dark,M.cloth,12,6)
    m.ellipsoid(s*.385,1.068,.647,.144,.143,.078,black,M.cloth,10,5)
  }
}

const roofline=[
  [-1.095,.84,.859,.867],[-.862,.802,1.016,.873],[-.38,.713,1.307,.891],
  [-.19,.67,1.377,.893],[.173,.653,1.405,.897],[.596,.658,1.388,.924],
  [.846,.694,1.335,.939],[1.236,.731,1.186,.967],[1.731,.84,.999,.998]
]
function canopyPos(z,s) {
  const half=interp(roofline,z,1)
  const center=interp(roofline,z,2)
  const t=clamp((center-hood(z))/.28,0,1)
  return [s*half,center-(.012+.043*t)*s*s,z]
}
// Las ocho resistencias quedan integradas en el cristal. La franja
// central de cada una toma un tono cobre que se funde con la luneta.
function luneta(m,inicio,fin,transparente){
  const filas=[inicio,.879,.94],resistencias=[]
  for(let i=0;i<8;i++){
    const z=1.006+i*.076
    resistencias.push(filas.length+1)
    filas.push(z-.013,z,z+.013)
  }
  filas.push(1.6,fin)
  const base=m.n,n=filas.length-1,div=16
  patch(m,(u,v)=>canopyPos(filas[Math.round(u*n)],v*2-1),n,div,
    transparente?0x354f60:glass,transparente?M.autoGlass:M.glass)
  const cobre=rgb(transparente?0x995d47:0x5d493f)
  for(const i of resistencias)for(let j=1;j<div;j++)
    m.bytes.set(cobre,(base+i*(div+1)+j)*STRIDE+16)
}
function cabin(m,doors,panes){
  for(const [z0,z1,col,mat] of [
    [-1.095,-1.03,black,M.rubber],[-1.03,-.31,glass,M.glass],[-.31,-.27,black,M.rubber],
    [-.27,.766,paint,M.paint],[.766,.819,black,M.rubber],[.819,1.649,glass,M.glass],[1.649,1.731,black,M.rubber]
  ]){
    const window=mat===M.glass && panes
    if(mat===M.glass && z0>0)luneta(window?panes.body:m,z0,z1,!!window)
    else patch(window?panes.body:m,(u,v)=>canopyPos(mix(z0,z1,u),v*2-1),16,16,
      window?0x354f60:col,window?M.autoGlass:mat)
  }
  for(const s of [-1,1]) {
    for(const [z0,z1,col,mat] of [
      [-1.08,-.847,paint,M.paint],[-.847,.327,glass,M.glass],[.327,.415,black,M.metal],
      [.415,.963,glass,M.glass],[.963,1.735,paint,M.paint]
    ]){
      const swing=z0>=-.847 && z1<=.415
      const pane=mat===M.glass && panes
      patch(pane?(swing?panes[s]:panes.body):swing?doors[s]:m,(u,t)=>{
        const z=mix(z0,z1,u),p=canopyPos(z,s)
        const height=interp(roofline,z,3)
        return [mix(p[0],s*(w(z)*.913+.015*Math.sin(t*Math.PI)),t),mix(p[1],height-.014,t),z]
      },20,7,pane?0x284456:col,pane?M.autoGlass:mat,s<0)
    }
    curvedLine(m,sample(t=>canopyPos(mix(-1.06,1.734,t),s),34),.032,paint,M.paint,9)
    for(const [a,b,mesh] of [[-.982,hinge,m],[hinge,stile,doors[s]],[stile,1.529,m]]){
      curvedLine(mesh,sample(t=>{
        const z=mix(a,b,t)
        return [s*w(z)*.919,interp(roofline,z,3)-.009,z]
      },14),.018,black,M.rubber)
    }
    m.tube(canopyPos(-.847,s),[s*w(-.847)*.91,.854,-.847],.025,.023,trim,M.rubber,7)
    m.tube(canopyPos(.415,s),[s*w(.415)*.913,.891,.415],.027,.036,black,M.rubber,9)
    const edge=t=>{
      let p=canopyPos(mix(.836,1.67,t),s*.957)
      p[1]+=.008
      return p
    }
    curvedLine(m,sample(edge,20),.015,black,M.rubber)
  }
  m.ellipsoid(0,1.412,.61,.039,.056,.104,trim,M.metal,12,6)
  m.box(0,1.302,.827,.392,.023,.052,0xb01112,M.brake)
}

function bumper(m,end){
  // El paragolpes y la chapa comparten los mismos puntos a lo largo
  // de la unión. Dos curvas muestreadas aparte dejaban huecos al girar.
  const perfil=end===nose?nerviosCapo:nerviosMaletero
  const n=perfil.length-1,mitad=n+divisionesHombro
  const borde=sample(u=>{
    const i=Math.round(u*2*mitad)-mitad,j=Math.abs(i),s=i<0?-1:1
    return j<=n?tapa(end,perfil[j],s):hombro(end,(j-n)/divisionesHombro,s)
  },2*mitad)
  const ancho=borde[2*mitad][0]
  patch(m,(u,t)=>{
    const punto=borde[Math.round(u*2*mitad)]
    if(!t)return punto
    const x=punto[0]/ancho*anchoCostado(end,t),y=mix(punto[1],.181,t)
    return [x,y,endZ(end,x,y)]
  },2*mitad,12,paint,M.paint,end>0,(u,t)=>1-.224*t*t)
  if(end===nose)frontTrim(m)
  else rearTrim(m)
}

// La vista de juego separa las puertas de la carrocería. Al preparar
// el modelo por etapas se mantiene el orden de las caras y los cristales.
function* carroceria(m,doors,panes){
  doors??={[-1]:m,1:m}
  yield* shell(m,doors)
  cabin(m,doors,panes)
  yield
  bumper(m,tailgate)
  yield
  bumper(m,nose)
  yield
  detailing(m)
}

// La versión con puertas independientes necesita menos espacio. Las
// reservas son orientativas y crecen si se añade detalle a una pieza.
const chapa=()=>new Mesh(28672,114688)
export function coupeBody(doors,panes=null) {
  const m=doors?chapa():new Mesh(39936,153600)
  for(const _ of carroceria(m,doors,panes)){}
  return m
}

const puntoLlanta=(r,a,x)=>[x,r*Math.sin(a),r*Math.cos(a)]

// La banda de rodadura, sus canales y los dos flancos comparten filas.
// El caucho llega hasta el radio de contacto de la suspensión.
function neumatico(m){
  const radio=wheelRadius,ancho=coupe.tyreWidth/2,sectores=48
  // Mismo ancho de banda y bisel que en kerbSupport.
  const banda=coupe.tyreWidth*coupe.treadRatio
  // Distancia al centro, radio y tono de la goma.
  const mitad=[
    [.021,radio,1],[.028,radio-.002,.47],[.035,radio,1],
    [.075,radio,1],[.082,radio-.002,.47],[.089,radio,1],
    [banda,radio,1],[.121,radio-.007,1.08],[.132,radio-.022,1.09],
    [ancho,radio*(1-coupe.shoulderDrop),1.05],[ancho,.315,1.56],[ancho,.31,1.12],
    [ancho,.279,1.12],[ancho,.273,1.57],[ancho,.267,1],[.132,.249,.79]
  ]
  const perfil=mitad.map(([x,r,c])=>[-x,r,c]).reverse().concat(mitad)
  const n=perfil.length-1,fila=u=>perfil[Math.round(u*n)]
  patch(m,(u,t)=>{
    const [x,r]=fila(u)
    return puntoLlanta(r,t*TAU,x)
  },n,sectores,0x181b20,M.rubber,false,u=>fila(u)[2])
  // Las ranuras transversales siguen la circunferencia de la banda.
  for(let i=0;i<sectores;i++){
    const a=TAU*i/sectores
    for(const s of [-1,1]){
      const p=(x,t)=>puntoLlanta(radio,a+t,x*s)
      m.quad(p(.089,.015),p(.089,.033),p(.035,.098),p(.035,.08),0x0b0e11,M.rubber,
        undefined,[0,Math.sin(a+.055),Math.cos(a+.055)])
    }
  }
}

// En el disco solo se ve la cara exterior de cada perforación.
function taladro(m,[x,y,z]){
  const base=m.n
  for(let i=0;i<6;i++){
    const a=TAU*i/6
    m.vertex([x,y+.006*Math.cos(a),z+.006*Math.sin(a)],[1,0,0],0x353943,M.rubber)
    if(i>1)m.index(base,base+i-1,base+i)
  }
}

export function wheelMesh(){
  const m=new Mesh(3744,13824)
  neumatico(m)
  for(const [x0,r0,x1,r1,col,mat] of [
    [.135,.262,.111,.226,0x242528,M.metal],[.136,.256,.14,.245,0xb7bdc2,M.chrome],
    [.137,.245,.113,.234,dark,M.metal],[.115,.23,-.131,.241,0x1d1f24,M.metal],
    [-.131,.241,-.134,.25,trim,M.metal]
  ])patch(m,(u,t)=>puntoLlanta(mix(r0,r1,t),u*TAU,mix(x0,x1,t)),48,1,col,mat,true)
  // El disco y el buje giran con la llanta. La pinza se queda en la mangueta.
  m.tube([.071,0,0],[.078,0,0],.184,.184,0x85888c,M.metal,40,true)
  m.tube([.078,0,0],[.086,0,0],.097,.089,0x555962,M.metal,24,true)
  m.tube([.083,0,0],[.16,0,0],.064,.051,0x535961,M.chrome,20,true)
  m.tube([.16,0,0],[.166,0,0],.035,.035,0x23252a,M.metal,18,true)
  for(let i=0;i<32;i++)for(const r of [.125,.152])
    taladro(m,puntoLlanta(r,TAU*i/32+r*2.7,.079))
  for(let i=0;i<5;i++){
    const a=TAU*i/5
    m.tube(puntoLlanta(.042,a,.16),puntoLlanta(.042,a,.168),.006,.006,silver,M.chrome,6)
    for(const s of [-1,1]){
      const t=a+s*.223
      const a1=puntoLlanta(.046,a+s*.453,.13),a2=puntoLlanta(.052,a+s*.018,.137)
      const b1=puntoLlanta(.244,t+s*.074,.126),b2=puntoLlanta(.247,t-s*.064,.135)
      const filo=puntoLlanta(.051,a+s*.126,.146),bisel=puntoLlanta(.247,t-s*.034,.145)
      m.quad(a1,filo,bisel,b1,0x86909c,M.metal)
      m.quad(filo,a2,b2,bisel,0xd1dde4,M.chrome)
      m.quad(a1,b1,[.102,b1[1],b1[2]],[.107,a1[1],a1[2]],trim,M.metal)
      m.quad(b2,a2,[.107,a2[1],a2[2]],[.102,b2[1],b2[2]],trim,M.metal)
    }
  }
  // El amanecer del emblema del capó se repite en el centro de la llanta.
  patch(m,(u,v)=>puntoLlanta(.017+.005*v,Math.PI*u,.167),12,1,0xf1ba4a,M.chrome)
  for(const y of [-.005,-.012])
    m.quad([.167,y,-.021],[.167,y+.0035,-.021],[.167,y+.0035,.021],[.167,y,.021],silver,M.chrome)
  return m
}
function interiorMesh(){
  const m=new Mesh(15104,34816)
  passengerCell(m)
  // The driver camera looks past a dashboard and the two A-pillars, with a clear windscreen.
  m.box(0,.747,-.746,1.79,.258,.67,0x242630,M.rubber)
  m.box(0,.888,-.721,1.72,.026,.562,0x34333a,M.rubber)
  m.box(0,.765,-.4,1.74,.026,.039,0xaaaeb0,M.chrome)
  m.box(-.366,.866,-.444,.606,.158,.061,0x11151d)
  m.ellipsoid(-.362,.873,-.557,.331,.117,.202,0x23272e,M.rubber,24,8)
  m.box(-.365,.877,-.391,.523,.147,.025,0x0d0f18)
  for(const x of [-.501,-.229]){
    m.tube([x,.882,-.381],[x,.882,-.366],.069,.069,0x9da1a1,M.chrome,26)
    m.tube([x,.882,-.366],[x,.882,-.361],.064,.064,0x12141e,M.rubber,26)
    for (let i=0;i<16;i++){
      const a=3.91-TAU*i/20
      m.box(x+Math.cos(a)*.053,.882+Math.sin(a)*.053,-.357,.004,.006,.003,i>12?0xfb3d25:0xe9f0e9,M.light)
    }
    for(let i=0;i<8;i++){
      const a=3.91-TAU*i/10
      const val=String(x<-.36?i:i*25)
      letters(m,val,[x+Math.cos(a)*.042,.882+Math.sin(a)*.043,-.354],[1,0],.017,.01,i===7?0xff5944:0xf2f9f9)
    }
    letters(m,x<-.36?'RPM':'KM/H',[x,.858,-.353],[1,0],.034,.009,0xe2d9be)
    m.tube([x,.882,-.36],[x,.882,-.347],.008,.008,0xbab9b8,M.metal,10)
  }
  // Separate surrounds, control knobs and dash vents in the cockpit.
  m.box(-.366,.882,-.372,.102,.107,.026,black,M.rubber)
  m.box(-.366,.882,-.356,.091,.092,.008,0x0b1417,M.glass)
  m.box(-.383,.903,-.35,.001,.025,.001,0x93bacb,M.light)
  for(const s of [-1,1]){
    m.box(-.366+s*.019,.872,-.349,.022,.005,.003,s<0?0xf38131:0x96edc8,M.light)
    m.box(.618*s,.824,-.403,.193,.103,.051,silver,M.chrome)
    m.box(.618*s,.824,-.375,.182,.091,.018,black,M.rubber)
    for(let i=0;i<4;i++)m.box(.618*s,.792+.021*i,-.364,.177,.004,.015,0x454954,M.metal)
    m.box(.618*s,.826,-.356,.018,.072,.013,trim,M.metal)
    for(let i=0;i<3;i++){
      m.box(.413*s,.905,-.742-.047*i,.415,.013,.022,0x141519,M.rubber)
    }
  }
  for(let i=0;i<112;i++)m.box(-.837+.015*i,.895,-.426,.009,.0023,.003,0xe3b990,M.metal)
  m.box(0,.728,-.398,1.58,.007,.012,0xf2b36b,M.light)
  m.box(.099,.754,-.398,.318,.08,.048,black,M.rubber)
  for(const s of [-1,1]){
    const x=.094+.102*s
    m.tube([x,.752,-.37],[x,.752,-.359],.025,.024,silver,M.chrome,18)
    m.tube([x,.752,-.359],[x,.752,-.351],.022,.022,trim,M.rubber,18)
    m.box(x,.769,-.35,.005,.008,.003,0xeff4ee,M.light)
  }
  letters(m,'AUTO   21º',[.099,.752,-.367],[1,0],.126,.028,0xddf4ff)
  m.box(.099,.884,-.422,.303,.167,.046,black)
  m.quad([-.04,.817,-.397],[.238,.817,-.397],[.238,.952,-.397],[-.04,.952,-.397],0xffffff,M.dashboard)
  for(const x of [-.062,.26]){
    m.tube([x,.808,-.421],[x,.808,-.387],.015,.014,0x787777,M.metal,12)
  }
  for(const s of [-1,1]) {
    m.tube([s*.854,.804,-1.03],[s*.653,1.4,-.23],.058,.056,0x282832,M.rubber,8)
    m.tube([s*.653,1.4,-.23],[s*.634,1.412,.78],.065,.071,0x252731,M.cloth,8)
    m.tube([s*.636,1.376,.694],[s*.836,.767,1.22],.11,.146,0x21242a,M.cloth,8)
    m.box(s*.879,.731,.08,.105,.348,1.38,dark)
    m.ellipsoid(s*.385,.713,.615,.235,.382,.143,dark,M.cloth,16,10)
    m.ellipsoid(s*.385,1.078,.636,.166,.155,.091,black,M.cloth,16,10)
    wingMirror(m,s)
  }
  m.box(0,1.49,.18,1.32,.081,1.149,0x252931,M.cloth)
  m.box(0,1.462,-.353,1.46,.079,.157,0x22242d,M.rubber)
  m.tube([.01,1.296,-.465],[.01,1.456,-.392],.014,.016,black,M.rubber,9)
  m.box(.01,1.289,-.462,.264,.063,.051,black)
  m.quad([-.109,1.265,-.431],[.129,1.265,-.431],[.129,1.314,-.431],[-.109,1.314,-.431],
    0x82909a,M.mirror,[.004,.492,.996,.008])
  patch(m,(u,v)=>[u*1.8-.9,hood(mix(-2.245,-.997,v))+.013,-2.245+1.248*v],5,12,paint,M.paint)
  return m
}
function steeringWheel(grip=true) {
  const m=grip?new Mesh(2880,10880):new Mesh(832,3008)
  patch(m,(u,v)=>{
    const a=u*TAU,b=v*TAU, r=steeringRadius+.017*Math.sin(b)
    return [Math.sin(a)*r,Math.cos(a)*r,.017*Math.cos(b)]
  },36,9,dark,M.rubber)
  m.ellipsoid(0,0,0,.074,.071,.032,0x1d2027,M.rubber)
  for(let i=0;i<3;i++) {
    const a=i===2?Math.PI/2:i*Math.PI
    m.tube([0,0,0],[Math.cos(a)*.171,-Math.sin(a)*.171,0],.038,.017,trim,M.metal,7)
  }
  m.box(0,.008,.032,.04,.01,.004,0xbbbdba,M.chrome)
  m.box(0,.026,.031,.011,.019,.005,0xecc966,M.metal)
  for(const s of [-1,1]){
    m.box(s*.103,.001,.025,.048,.034,.014,black,M.metal)
    for(const j of [-1,0,1])m.box(s*(.103+j*.013),.003,.033,.007,.012,.002,s>0?0xb5cbd6:0xf9eccc,M.metal)
    m.box(s*.126,.043,-.043,.022,.091,.012,silver,M.chrome)
  }
  if(!grip)return m
  for(const s of [-1,1]){
    // Knuckles and curled fingers grip the leather rim at ten and two.
    const skin=0xc88963
    m.ellipsoid(.162*s,.073,.017,.041,.046,.026,skin,M.cloth,12,8)
    for(let i=0;i<4;i++){
      const a=.978+i*.111,x=Math.sin(a)*s*.174,y=Math.cos(a)*.174
      const r=.0098-i*.0005
      const root=[x+s*.021,y+.008,.022],middle=[x+s*.023,y+.006,-.009]
      const tip=[x-s*.007,y-.004,-.027]
      m.tube(root,middle,r,r,skin,M.cloth,7)
      m.tube(middle,tip,r,r*.88,skin,M.cloth,7)
      m.ellipsoid(...root,r,r,r,skin,M.cloth,7,5)
      m.ellipsoid(...middle,r,r,r,skin,M.cloth,7,5)
    }
    m.tube([s*.147,.062,.025],[s*.128,.089,.009],.016,.012,skin,M.cloth,9)
    m.ellipsoid(s*.127,.09,.009,.0125,.0134,.013,skin,M.cloth,9,5)
    m.ellipsoid(s*.174,.053,.041,.028,.031,.028,skin,M.cloth,10,7)
    if(s<0){
      m.tube([-.173,.052,.059],[-.178,.045,.079],.032,.034,0x1b2128,M.rubber,14)
      m.ellipsoid(-.175,.07,.079,.023,.013,.022,0x161b23,M.metal,10,7)
    }
  }
  return m
}
export class PlayerCar {
  constructor(r) {
    if(r)for(const _ of this.prepare(r)){}
  }
  *prepare(r) {
    this.renderer=r
    const doors={[-1]:new Mesh(4736,16896),1:new Mesh(4736,16896)}
    const panes={body:new Mesh(1152,6144),[-1]:new Mesh(192,864),1:new Mesh(192,864)}
    const m=chapa()
    yield* carroceria(m,doors,panes)
    yield
    this.body=r.upload(m)
    yield
    this.windows={body:r.upload(panes.body),[-1]:r.upload(panes[-1]),1:r.upload(panes[1])}
    this.indicators=r.upload(turnSignals())
    this.repeaters={[-1]:r.upload(repeater(-1)),1:r.upload(repeater(1))}
    const dash=new Mesh()
    dash.tri([.009,0,0],[-.007,-.009,0],[-.007,.009,0],0x57f998,M.light)
    this.arrows=r.upload(dash)
    this.warning=r.upload(warningIcon())
    yield
    this.characters=gaugeCharacters(r)
    this.caliper=r.upload(fixedBrake())
    this.outline=r.upload(steeringWheel(false))
    this.doors={[-1]:r.upload(doors[-1]),1:r.upload(doors[1])}
    yield
    this.wheel=r.upload(wheelMesh())
    yield
    this.cabin=r.upload(interiorMesh())
    yield
    this.steering=r.upload(steeringWheel())
    const needle=new Mesh(),arm=new Mesh()
    needle.tri([-.009,-.003,0],[-.009,.003,0],[.048,0,0],0xff4526,M.light)
    this.needle=r.upload(needle)
    arm.tube([0,0,0],[0,0,-1],.049,.028,0xc88963,M.cloth,11,false)
    this.arm=r.upload(arm)
    const ao=new Mesh()
    ao.floor(0,.03,0,3.8,7.44,0x09090d,M.shade)
    ao.floor(0,.032,0,2.88,5.86,0x050809,M.shade)
    this.shadow=r.upload(ao)
  }
  draw(items,car,inside=false,hide=false,transfer=null) {
    if(car.bus)return drawCoach(this,items,car,inside,hide)
    const type=personal(car)
    if(type || car.work?.kind==='taxi')return drawRoadCar(this,items,car,inside,hide,transfer,
      type,type?finishes[car.color||0][1]:undefined)
    const first=items.length
    const {x,y,z,yaw,roll=0,pitch=0,spin=0,steer=0}=car
    const base=pose(x,y,z,yaw,pitch,roll)
    const model=bodyFrame(car,base)
    const color=carTint(finishes[car.color||0][1],car.brake)
    items.push({mesh:this.body,model,tint:color,cast:true,hidden:inside||hide})
    const wheel=steeringPose(steer)
    const signals=[car.signal<0||car.hazards?2:1,car.signal>0||car.hazards?2:1,1,1]
    if(!inside && !hide){
      items.push({mesh:this.indicators,model,tint:signals})
      items.push({mesh:this.windows.body,model,blend:true})
      items.push({mesh:this.outline,model:mul(model,wheel)})
    }
    for(const s of [-1,1]){
      const angle=transfer?.side===s?transfer.door:0
      const panel=angle?mul(model,mul(pose(s*hingeX,0,hinge,-s*angle),pose(-s*hingeX,0,-hinge))):model
      items.push({mesh:this.doors[s],model:panel,tint:color,cast:true,hidden:inside||hide})
      if(!inside&&!hide)items.push({mesh:this.repeaters[s],model:panel,tint:signals},{mesh:this.windows[s],model:panel,blend:true})
    }
    items.push({mesh:this.shadow,model:base,blend:true})
    if (inside) {
      if(car.flashing)for(const s of [-1,1])if(car.hazards || car.signal===s){
        const local=pose(-.366+s*.022,.849,-.345,0,0,s===1?0:Math.PI)
        items.push({mesh:this.arrows,model:mul(model,local)})
      }
      items.push({mesh:this.cabin,model,tint:color})
      cluster(items,car,model,this.characters)
      items.push({mesh:this.steering,model:mul(model,wheel)})
      for(const s of [-1,1]){
        if(s<0?car.blindLeft:car.blindRight){
          const lamp=mul(wingTransform(s),pose(s*.065,.023,.004))
          items.push({mesh:this.warning,model:mul(model,lamp)})
        }
        const ratio=s<0?car.rev||0:Math.min(1,Math.abs(car.speed)*.02)
        const needle=pose(-.365+s*.136,.882,-.351,0,0,3.91-ratio*4.71)
        items.push({mesh:this.needle,model:mul(model,needle)})
      }
      driverArms(this,items,model,wheel,-.365,.712,.112)
    }
    for (const s of [-1,1]) for(const end of [-1,1]) {
      const i=(end>0?2:0)+(s>0?1:0),x=s*halfTrack(coupe,end<0)
      const yaw=end<0?wheelAngle(steer,2*axle,x):0
      const dy=car.chassis?.offsets[i]||0
      const hub=mul(base,pose(x,wheelRadius+dy,axle*end,(s<0?Math.PI:0)+yaw))
      const roll=car.wheels?car.wheels[i]/wheelRadius:spin
      const rotation=mul(hub,pose(0,0,0,0,-roll*s))
      items.push({mesh:this.wheel,model:rotation,cast:true,hidden:inside||hide})
      if(!inside&&!hide)items.push({mesh:this.caliper,model:mul(hub,pose(0,0,0,0,-s*end*1.214))})
    }
    for(let i=first;i<items.length;i++)items[i].ownCar=true
  }
}

// Small trim shares the shape functions of the painted shells so seams
// follow the bodywork even on the two curved quarter panels.
function detailing(m){
  for(const s of [-1,1]){
    const blade=t=>{
      const p=canopyPos(-1.002+t*.114,s*(.879-t*.998))
      p[1]+=.011
      return p
    }
    curvedLine(m,sample(blade,17),.009,black,M.rubber)
    curvedLine(m,[[s*.543,.903,-1.052],blade(.248),blade(.553)],.007,trim,M.metal)
    patch(m,(u,v)=>{
      const x=.86*u,z=2.073+.124*v
      return wrap([x*s,hoodY(z,x/(w(z)*.86))+.001+.022*v,z])
    },21,4,paint,M.paint,s>0)
    curvedLine(m,sample(t=>wrap([t*s*.86,hoodY(2.197,t/w(2.197))+.024,2.197]),25),.008,black,M.metal)
  }
  // Passenger-side fuel filler flap and a tiny pull notch.
  const fuel=(t,r=.069)=>{
    const z=1.013+r*Math.cos(t*TAU),y=.783+r*Math.sin(t*TAU)
    const p=side(z,(shoulder(z)-.034-y)/(shoulder(z)-.034-arch(z)),1)
    p[0]+=.003
    return p
  }
  patch(m,(u,v)=>fuel(u,.061+.016*v),32,3,paint,M.paint,false,(u,v)=>v>0 && v<1 ? .633 : 1)
  m.ellipsoid(...fuel(.503),.005,.014,.006,trim,M.metal,9,6)
  // Emblem of the fictional Costa, a sunrise over the Mediterranean.
  const z=-2.182,y=hoodY(z,0)+.004
  m.at(pose(0,y,z,0,-.191),()=>{
    m.ellipsoid(0,0,0,.059,.009,.05,0x24262b,M.metal,18,7)
    curvedLine(m,sample(t=>[.034*Math.cos(t*Math.PI),.011,.03*Math.sin(t*Math.PI)],15),.004,0xf1ba4a,M.chrome)
    for(const z of [-.006,-.017])m.box(0,.01,z,.078,.006,.005,silver,M.chrome)
  })
  letters(m,'2.0 T',null,null,.17,.052,0xe1e5e3,(u,v)=>{
    const x=.626+u,y=.564+v
    return [x,y,endZ(tailgate,x,y)+.006]
  })
  const camera=endZ(tailgate,0,.626)
  m.tube([0,.626,camera],[0,.626,camera+.013],.016,.016,black,M.rubber,12)
  m.tube([0,.626,camera+.013],[0,.626,camera+.015],.011,.011,0x244660,M.glass,12)
}
function repeater(s){
  const m=new Mesh(126)
  m.at(wingTransform(s),()=>curvedLine(m,sample(t=>[s*(t-.5)*.167,.004,-.096+.029*(t*2-1)**2],12),
    .005,0xf79735,s<0?M.blinkerL:M.blinkerR))
  return m
}
function fixedBrake(){
  const m=new Mesh(384)
  m.box(.085,.136,0,.033,.071,.172,0xa5121f,M.metal)
  m.box(.089,.146,0,.034,.042,.131,0xec1714,M.metal)
  m.box(.092,.183,0,.031,.023,.104,0xb51b15,M.metal)
  m.box(.103,.14,0,.008,.013,.081,0xefe8d9,M.chrome)
  for(const s of [-1,1]){
    m.tube([.071,.133,.067*s],[.102,.133,.067*s],.021,.021,0xd72821,M.metal,12)
    m.tube([.102,.133,.067*s],[.106,.133,.067*s],.009,.009,0x515359,M.chrome,8)
  }
  return m
}
