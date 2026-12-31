import { forecourtSteps } from './forecourt.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { enUrrutia as p, giroUrrutia } from './paseo-silva.js'
import { mesaCalle } from './terrazas-centro.js'

const metal=0x383731,negro=0x2d2925,crema=0xf5dfbd,piedra=0xc6aa86,ambar=0xffedb5
const oeste=-.653,este=10.746,arriba=66.423,borde=76.357
const puerta=8.418,ancho=2.726,huella=.417,total=5

function linterna(m,x,y){
  m.post(x,y,0,.138,.059,metal,M.metal,6,.199)
  m.post(x,y+.126,0,.425,.165,ambar,M.lamp,6,.229)
  m.post(x,y+.538,0,.082,.281,negro,M.metal,6,.289)
  m.post(x,y+.613,0,.239,.279,metal,M.metal,6,.037)
  m.post(x,y+.851,0,.124,.053,negro,M.metal,6,.013)
  for(const u of [-1,1])for(const v of [-1,1])
    m.tube([x+u*.124,y+.081,v*.106],[x+u*.182,y+.58,v*.143],.018,.018,negro,M.metal,5)
}

function farola({m,city,rect,y},x,z,h){
  m.at(pose(x,h,z),()=>{
    m.post(0,0,0,.159,.248,metal,M.metal,10)
    m.post(0,.146,0,.611,.169,metal,M.metal,9,.126)
    m.post(0,.723,0,2.978,.094,metal,M.metal,9,.059)
    for(const a of [.717,.82,1.016,2.535,3.124,3.411])m.post(0,a,0,.091,.121,negro,M.metal,9)
    linterna(m,0,3.659)
    for(const s of [-1,1]){
      const x=s*.712
      m.tube([0,2.543,0],[x,3.071,0],.042,.042,metal,M.metal,6)
      m.tube([0,3.13,0],[x,3.13,0],.044,.044,metal,M.metal,6)
      linterna(m,x,3.131)
    }
  })
  city.fixture(p(x,z),y+h+3.561,.687)
  rect(x,z,.351,.351,3.59)
}

// Las barandas terminan antes de la entrada de las escaleras. Las
// diagonales comparten el mismo reparto a ambos lados de los montantes.
function baranda({m,rect},x,z,h,w,a=0){
  const n=Math.max(1,Math.round(w/1.351)),d=w/n
  m.at(pose(x,h,z,a),()=>{
    m.box(0,.074,0,w,.147,.225,piedra,M.marble)
    m.box(0,1.082,0,w+.047,.063,.078,negro,M.metal)
    for(let i=0;i<=n;i++){
      const u=d*i-w/2
      m.box(u,.537,0,.053,1.113,.065,metal,M.metal)
      if(i===n)break
      for(const s of [-1,1])m.tube([u,.59+s*.451,0],[u+d,.59-s*.451,0],.033,.033,metal,M.metal,5)
    }
  })
  rect(x,z,w,.16,1.146,a)
}

function rellano(site){
  const {m,city,y,h}=site
  const alto=h(2.694,66.712)+.026
  const tramo=(a,b,c,d,altura,tono)=>{
    const x=(a+b)/2,z=(c+d)/2
    m.box(x,altura-.568,z,b-a,1.132,d-c,0xb19982,M.brick)
    m.floor(x,altura,z,b-a,d-c,tono,M.paving,[0,0,(b-a)/2.936,(d-c)/2.936])
    city.addStep(...p(x,z),b-a,d-c,giroUrrutia,y+altura)
  }
  tramo(oeste,este,arriba,borde,alto,piedra)
  const bajo=h(puerta,borde+total*huella)-.041
  for(let i=0;i<total;i++){
    const z=borde+huella*i
    const nivel=alto+(bajo-alto)*(i+1)/(total+1)
    tramo(puerta-ancho/2,puerta+ancho/2,z,z+huella,nivel,crema)
  }
  const izq=puerta-ancho/2-.046,der=puerta+ancho/2+.046
  baranda(site,(oeste+izq)/2,borde-.092,alto,izq-oeste)
  baranda(site,(este+der)/2,borde-.092,alto,este-der)
  for(const [x,desde] of [[oeste+.071,70.998],[este-.069,68.936]])
    baranda(site,x,(desde+borde)/2,alto,borde-desde,Math.PI*.5)
  farola(site,2.336,75.944,alto)
}

export function* plazaEgea(world){
  let silla
  yield* forecourtSteps(world,[...p(5,77),giroUrrutia],function*(base){
    const {m}=base
    // Compartir con el trazado a pie las coordenadas del cruce. Las
    // alturas siguen siendo relativas al centro de esta malla.
    const sitio={...base,p,h:(x,z)=>base.h(x-5,z-77),
      rect:(x,z,...args)=>base.rect(x-5,z-77,...args),
      prop:(x,z,...args)=>base.prop(x-5,z-77,...args)}
    const colocar=fn=>m.at(pose(-5,0,-77),fn)
    colocar(()=>rellano(sitio))
    yield
    colocar(()=>{
      mesaCalle(sitio,1.363,79.073,0,5,true,0xe5ce9e,.078)
      mesaCalle(sitio,1.363,83.726,0,3,true,0xfff1cf,.081)
    })
    yield
    colocar(()=>{
      const x=4.935,z=81.346,nivel=sitio.h(x,z)+.057
      // Continuar la tarima hasta el lado de acceso de las dos sillas.
      m.box(x-.93,nivel-.106,z,.371,.211,2.214,0xcdab98,M.tile)
      sitio.city.addStep(...p(x-.92,z),.416,2.214,giroUrrutia,base.y+nivel)
      silla=mesaCalle(sitio,x,z,0,2,true,0xfff0d7,.057)
    })
  },19,195)
  return silla
}
