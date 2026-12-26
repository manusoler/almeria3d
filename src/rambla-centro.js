import { places } from './almeria.js'
import { andenRambla, giroRambla, lateral, losaRambla, rambla, sueloRambla, tramo, tramosRambla } from './ejes-centro.js'
import { forecourt } from './forecourt.js'
import { andenEstacion } from './anden-estacion.js'
import { fuentesRambla } from './fuentes-rambla.js'
import { centenarioSalle } from './centenario-salle.js'
import { quioscosRambla } from './quioscos-rambla.js'
import { balconesRambla } from './balcones-rambla.js'
import { profesorNeyra } from './profesor-neyra.js'
import { samfer } from './samfer.js'
import { escorpio } from './escorpio.js'
import { marmia } from './marmia.js'
import { paresAltamira } from './pares-altamira.js'
import { acerasEstacion } from './aceras-estacion.js'
import { ramblaAlta } from './rambla-alta.js'
import { miradorRambla } from './mirador-rambla.js'
import { saludo } from './saludo.js'
import { plazaVelas } from './plaza-velas.js'
import { oliverosRambla } from './oliveros-rambla.js'
import { plant } from './landscape.js'
import { parcela, paño, volumen } from './levante-arquitectura.js'
import { M, UP } from './mesh.js'
import { along } from './math.js'
import { promenade } from './paseantes.js'
import { paving } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const piedra=0xf5ebdf,granito=0xce9f8c,hierro=0x465059
const acero={family:'acero',paint:hierro}
const alumbrado={family:'rambla',paint:0x787e7d}

function quiosco(m,b,city,detalle){
  return volumen(m,b,city,hierro,({wall,w,base})=>{
    wall()
    // Antigua caseta de prensa. Conservar el vuelo del mostrador y
    // cerrar los dos huecos largos con persianas independientes.
    const n=w>3?2:1,d=(w-.168)/n
    for(let i=0;i<n;i++){
      const x=d*(i+.5-n/2)
      paño(m,x,1.58+base,.047,d-.058,1.637,0xb1b5b1,M.shutter,[0,0,d,1.6])
      if(detalle){
        m.box(x,base+.903,.091,d-.072,.107,.079,0x808689,M.metal)
        m.box(x,base+.982,.125,.253,.063,.092,hierro,M.metal)
        m.box(x,base+.878,.152,.076,.166,.074,0xb79254,M.chrome)
      }
    }
    m.box(0,base+.798,.097,w,.106,.284,0x73787b,M.metal)
    for(const s of [-1,1])m.box(s*(w/2-.046),1.324,.052,.109,2.994,.131,hierro,M.metal)
    m.box(0,2.711,.148,w+.429,.433,.404,0x234e48,M.metal)
    m.box(0,3.012,.184,w+.927,.152,.608,0x53615c,M.metal)
    if(n===2)m.box(0,1.596+base,.086,.057,1.597,.074,hierro,M.metal)
  })
}

// En el plano real ya hay árboles a ambos lados de los quioscos. La
// alineación interior es más alta y deja ver los escaparates por debajo.
function alamedas(city){
  for(const a of city.features.scan(115,-153,535,547)){
    const {x,z,type}=a
    const lado=lateral(x,z)
    if(type==='lamp' && Math.abs(lado)<29.84 &&
      city.net.nearest(x,z,{radius:6.16,filter:e=>e.rambla}))a.finish=alumbrado
    if(type!=='tree' && type!=='palm')continue
    const u=Math.abs(lado),v=tramo(x,z)
    if(lado>26.41 && lado<28.79 && (v> -68 && v< -26.874 || v> -153 && v< -83)){
      a.type='tree'
      a.copa='ficus'
      a.poda=true
      a.alcorque=true
      a.y=city.land.base(x,z)+.091
      a.yaw=giroRambla
      a.height=(v< -83?6.772:5.731)+(a.seed&15)*.058
      a.anchoCopa=v< -83?2.846:2.573
      continue
    }
    // Ficus de la acera de los impares, frente a la fuente y el obelisco.
    if(lado< -22.45 && lado> -25.1 && v> -155 && v<59.76){
      a.type='tree'
      a.copa='ficus'
      a.poda=true
      a.alcorque=true
      a.y=city.land.base(x,z)+.091
      a.yaw=giroRambla
      a.height=(v< -100?7.638:5.145)+(a.seed&15)*.042
      a.anchoCopa=v< -100?2.971:1.689
      continue
    }
    if(!andenRambla(x,z))continue
    const palma=u<5.41 && (v< -104 || v> -57 && v<84)
    a.type=palma?'palm':'tree'
    a.height=(palma?9.782:u<11?7.177:7.824)+(a.seed&15)*.092
    a.yaw=giroRambla
    if(!palma)a.copa=u<11?'redonda':'extendida'
    if(Math.hypot(x-397.97,z-31.97)<5)a.anchoCopa=1.94
  }
  const b=parcela(city,433.57,-32.64,'')
  if(b)b.modelo=quiosco
  quioscosRambla(city)
}

function firme(site,desde,hasta){
  const fondo=(hasta-desde)/2,plaza=desde===-157,inicio=plaza?-fondo+11:-fondo
  // El paso de Paco Aquino desemboca en una explanada de adoquín
  // rojizo. Las franjas blancas giran hacia el lateral de la fuente.
  if(plaza){
    const teja=0xc88478,rosa=0xd7ac9f
    for(const [x,w,c] of [[-9.63,5.26,rosa],[-5.65,2.7,teja],[-1.9,4.8,rosa],[6.38,11.76,teja]])
      site.patch(x,-fondo+5.5,w,11,c,M.tile,losaRambla,2.814)
    for(const x of [-7,-4.3,.5])site.patch(x,-fondo+5.5,.117,11,piedra,M.marble,losaRambla+.016)
    for(let i=0;i<7;i++){
      const z=4.971+i*.877-fondo,x=-3.861
      paving(site,[[x,z],[x+3.954,z-1.08],[x+3.954,z-.612],[x,z+.468]],
        piedra,M.tile,losaRambla+.024,2.814,[],.771)
    }
    site.patch(-5.65,-fondo+4.313,2.538,.796,0xd19380,M.tactile,losaRambla+.024,1.166)
  }
  // Juntas y cenefas longitudinales de la solería, con las mismas
  // muestras en el encuentro de dos colores. El carril bici pasa por arriba.
  const paño=(l,r,c,mat=M.tile)=>paving(site,[[l,inicio],[r,inicio],[r,fondo],[l,fondo]],
    c,mat,losaRambla,3.69,[],1.923)
  paño(-3.113,3.113,piedra)
  for(const s of [-1,1]){
    paño(s*3.113,s*3.283,granito,M.marble)
    paño(s*3.283,s*3.509,0xfff9ea,M.marble)
    paño(s*3.509,s*3.583,0x766c69,M.marble)
    paño(s*3.583,s*12.26,0xe4cdb9)
  }
  for(let v=Math.ceil(desde/7.472)*7.472;v<hasta-.21;v+=7.472){
    if(v<desde+fondo+inicio+.21)continue
    site.patch(0,v-(desde+hasta)/2,7.08,.126,granito,M.marble,losaRambla+.016)
  }
}

// Los alcorques se abren al paseo con una hilera de bordillos enrasados.
// Los descansos en las esquinas conectan el andén con las dos aceras.
function banda(site,u,v,ancho,largo,flores=false){
  const {patch,m,h,rng}=site
  patch(u,v,ancho,largo,0xe7d9c5,M.marble,.036)
  patch(u,v,ancho-.368,largo-.368,0x729149,M.grass,.059,3.33)
  for(const s of [-1,1]){
    const x=u+s*ancho*.5
    for(let i=0,n=Math.ceil(largo/2.39);i<n;i++){
      const a=v+largo*(i/n-.5),b=a+largo/n,y0=h(x,a),y1=h(x,b)
      m.quad([x,y0-.144,a],[x,y1-.144,b],[x,y1+.037,b],[x,y0+.037,a],0xdfceba,M.marble)
    }
  }
  if(!flores)return
  const n=Math.ceil(largo*1.25)
  for(let j=0;j<n;j++){
    const z=v+(largo-.73)*((j+.5)/n-.5)
    const c=j%3?0x598238:0x426732
    const y=h(u,z)+.147,r=.172+rng()*.106
    m.ellipsoid(u,y,z,ancho*.378,r,.618,c,M.grass,6,3)
    for(let k=0;k<8;k++){
      const x=u+ancho*(rng()-.5)*.51,b=z+(rng()-.5)*.748
      const color=k%3?0xf9f3d9:j%2?0xd83642:0xecaf43
      m.tri([x-.12,y+r*.73,b],[x,y+r+.099,b+.107],[x+.106,y+r*.92,b],color,M.plaster,UP)
    }
  }
}

function jardines(site,desde,hasta){
  const mitad=(desde+hasta)/2
  for(const s of [-1,1]){
    const jardin=(a,b,u,w,flor)=>banda(site,s*u,(a+b)*.5-mitad,w,b-a,flor)
    if(desde===-157){
      jardin(-124.3,-104.4,5.092,4.963,true)
      jardin(-103.63,-73.331,6.238,3.159,true)
      for(const v of [-100.12,-91.25,-82.38,-75.83]){
        const x=s*6.176,z=v-mitad
        const base=site.h(x,z)
        site.m.post(x,base+.1,z,.782,.056,0x665137,M.bark,6)
        site.m.ellipsoid(x,base+1.141,z,.718,.644,.698,0x49722e,M.grass,9,5)
      }
    }else if(desde===-64){
      jardin(-57.31,-35.14,8.52,4.444)
      jardin(-29.333,1.79,8.52,4.444)
    }else if(desde===13){
      jardin(27.986,55.55,8.52,4.444)
      jardin(63.67,83.843,8.52,4.444)
    }else if(desde===108){
      jardin(131.36,154.023,4.793,1.443,true)
      jardin(170.317,192.736,4.793,1.443,true)
    }else if(desde>=322){
      const a=desde+(desde===484?1:6.211)
      const b=hasta-(hasta===484?32:hasta===610?17.63:1.034)
      const centro=(a+b)/2
      if(b-a>55){
        jardin(a,centro-2.37,7.463,4.348)
        if(s>0 && desde===322){
          // Paso transversal al quiosco de prensa frente al Stella Maris.
          jardin(centro+2.37,383.145,7.463,4.348)
          jardin(388.912,b,7.463,4.348)
        }else jardin(centro+2.37,b,7.463,4.348)
      }else jardin(a,b,7.463,4.348)
    }
  }
}

function mueble(city,u,v,tipo,altura){
  const p=rambla(u,v)
  if(tipo==='bench' && city.objectAt(...p,1.047))return
  const obj=plant(city,...p,tipo,altura,giroRambla-Math.sign(u)*Math.PI*.5)
  if(!obj)return
  obj.finish=tipo==='lamp'?alumbrado:acero
  obj.y=city.land.base(...p)+losaRambla
  if(tipo==='tree'){
    if(u< -11 && v>249 && v<322){
      obj.copa='palmito'
      obj.height=3.411+(obj.seed&15)*.039
    }else obj.copa=Math.abs(u)>11?'extendida':'redonda'
    obj.yaw=giroRambla
  }
}

function filas(city){
  for(const s of [-1,1]){
    // Bancos y quioscos de La Salle, en los huecos de las alineaciones.
    for(const v of [-50.6,-43.1,-20.8,-13.3,7.1,20.2,40.7,48.1,70.5,78])
      mueble(city,s*(v>0 && v<21?6.534:5.415),v,'bench',.91)
    for(const v of [-143,-127,-111,-94,-77,-57.5,-35.7,-9.6,17.1,33.2,55.6,82])
      mueble(city,s*(v< -64?9.881:5.833),v,'lamp',5.51)
    for(let i=0;i<8;i++){
      const v=135.2+7.47*i
      if(i===3 || i===4)continue
      mueble(city,s*4.793,v,'palm',8.9+(i%3)*.6)
      if(i===0 || i===6)mueble(city,s*4.673,v+3.648,'lamp',5.668)
      mueble(city,s*3.618,v+1.022,'bench',.936)
    }
    for(let i=0;i<36;i++){
      const v=330+7.469*i
      if(v>450 && v<483 || v>563 && v<576 || v>592)continue
      mueble(city,s*6.18,v,i%4===0?'palm':'tree',i%4===0?10.146:8.232+.429*(i%3))
      if(i%2===0)mueble(city,s*4.934,v+3.737,'lamp',5.688)
      if(i%3!==0)mueble(city,s*4.439,v,'bench',.94)
      mueble(city,s*9.217,v+2.456,'tree',7.111+.317*(i%4))
    }
    for(let v=117;v<602;v+=7.469){
      if(Math.abs(v-222)<10 || Math.abs(v-319)<6 || Math.abs(v-465)<5)continue
      const u=s*13.826,p=rambla(u,v)
      if(!city.objectAt(...p,4.138))mueble(city,u,v,'tree',7.833)
    }
  }
}

function paseantes(city){
  for(const [a,b] of [[-55,-1],[27,78],[118,202],[338,445],[491,553]]){
    const [x,z]=rambla(0,(a+b)*.5),d=b-a
    promenade(city,x,(x,z)=>city.land.base(x,z)+losaRambla,z,giroRambla+Math.PI*.5,d,1.326,
      [[.051*d,1,1.18],[.412*d,5,1.07],[.712*d,2,1.23],[1.35*d,3,1.22],[1.39*d,6,1.21],[1.871*d,4,1.29]])
  }
}

// Aquí el andén sigue una poligonal en vez de un eje recto. Terminar
// los parterres unos metros antes del paso de cada calle transversal.
function* ramblaLocal(world){
  const {city}=world
  for(const e of city.net.names.get('Rambla de Almería')?.edges||[]){
    if(!e.anden || e.len<28)continue
    const centro=along(e.a,e.b,.5),d=e.len*.5-10.61
    forecourt(world,[...centro,e.yaw],site=>{
      for(const s of [-1,1]){
        banda(site,s*9.564,0,2.434,d*2,true)
        const n=Math.max(2,Math.round(d/4.61)+1)
        for(let i=0;i<n;i++){
          const v=d*(2*i/(n-1)-1)
          const t=plant(city,...site.p(s*9.564,v),'tree',6.986+(i%3)*.614,e.yaw)
          if(t)t.copa='redonda'
          const p=site.p(s*6.582,v)
          if(i%3===0 || city.objectAt(...p,1.477))continue
          const b=plant(city,...p,'bench',.942,e.yaw-s*Math.PI*.5)
          if(b)b.finish=acero
        }
      }
    },e.len*.5,223)
    yield
  }
}

export function* ramblaCentro(world){
  const {city}=world
  if(!city.survey)return yield* ramblaLocal(world)
  city.net.sueloRambla=sueloRambla
  alamedas(city)
  yield* ramblaAlta(world)
  yield* fuentesRambla(world)
  miradorRambla(world)
  yield
  for(const [desde,hasta] of tramosRambla){
    forecourt(world,[...rambla(0,(desde+hasta)*.5),giroRambla],site=>{
      if(desde===108)andenEstacion(site,desde,hasta)
      else firme(site,desde,hasta)
      jardines(site,desde,hasta)
    },(hasta-desde)*.5+5,323)
    yield
  }
  saludo(world)
  forecourt(world,[397.97,31.97,giroRambla-Math.PI/2],centenarioSalle,4.6,198)
  oliverosRambla(city)
  balconesRambla(city)
  yield
  yield* profesorNeyra(world)
  yield* paresAltamira(city)
  yield* marmia(world)
  yield* escorpio(world)
  yield* samfer(world)
  yield* acerasEstacion(world)
  yield* plazaVelas(world)
  filas(city)
  paseantes(city)
  const carAccess=[356,75]
  city.entrances.set(5,{...places[5],access:rambla(.264,78.15),face:rambla(0,-37),pitch:-.087,carAccess})
  vistaBarrio(city,'Centro',{key:'Obelisco',description:'Obelisco de la Rambla de Belén',
    aliases:['Obelisco II','Federico García Lorca'],access:rambla(-.741,-57.78),face:rambla(.221,-126),
    pitch:-.092,hour:15.262})
  vistaBarrio(city,'Centro',{key:'SantosZarate',description:'Santos Zárate · Fuente del Obelisco',
    aliases:['Poeta Paco Aquino','Farmacia Rambla 91'],access:rambla(9.966,-155.44),face:rambla(-12.15,-138.14),
    pitch:-.237,hour:10.62})
  vistaBarrio(city,'Altamira',{key:'FuenteSalle',description:'La Rambla · Fuente de La Salle',
    access:rambla(-1.325,29.67),face:[418.69,11.16],carAccess,pitch:-.068,hour:12.62})
  vistaBarrio(city,'Altamira',{key:'CentenarioSalle',description:'San Juan Bautista de La Salle · Centenario',
    aliases:['Monumento de La Salle'],access:rambla(-3.129,43.377),face:[397.97,31.97],carAccess,pitch:-.142,hour:10.34})
  vistaBarrio(city,'Oliveros',{key:'FuenteJesutina',description:'La Rambla · Fuente de las Jesuitinas',
    aliases:['Fuente de la Jesutina'],access:rambla(-1.381,481.933),face:[205.55,408.58],pitch:-.048,hour:13.14})
  yield
}
