import { boulder } from './coast.js'
import { forecourtSteps } from './forecourt.js'
import { distance, mix, offset } from './math.js'
import { M, UP } from './mesh.js'
import { promenade } from './paseantes.js'
import { walkLevel } from './suelo.js'

// El borde interior del andén sigue el carril bici del Camino de Ribera.
// La sección termina en bisel en los dos extremos del tramo modelado.
function eje(city){
  if(!city.survey)return Array.from({length:8},(_,i)=>[5340+20*i,1397-3*i])
  // Las referencias del vuelo también sirven cuando la cartografía no
  // incluye el carril. Ajustar cada vértice al trazado que usa la bici.
  const planta=[[5351.99,1408.67],[5368.73,1396.99],[5379.27,1389.91],[5395.41,1379.36],
    [5413.54,1367.74],[5429.15,1358.63],[5443.98,1350.58],[5460.73,1341.7],
    [5470.96,1336.28],[5478.01,1332.71],[5488.84,1327.23],[5511.1,1316.33]]
  return planta.map(p=>{
    for(const e of city.net.grid.cell(...p))if(e.road.hw==='cycleway'){
      for(const q of [e.a,e.b])if(distance(p,q)<.52)return q
    }
    return p
  })
}

const acera=1.107,borde=5.226,paso=3.222,banco=1.804
function secciones(city){
  const puntos=eje(city)
  const giros=puntos.slice(1).map(([x,z],i)=>Math.atan2(z-puntos[i][1],x-puntos[i][0]))
  return puntos.map((p,i)=>{
    const a=giros[i-1]??giros[i],b=giros[i]??a,c=(a+b)*.5
    // Compensar el giro para que el pretil y las baldosas compartan
    // vértices sin escalones ni ranuras en la parte exterior de la curva.
    const q=v=>offset(p,0,v/Math.cos((b-a)*.5),c)
    const y=walkLevel(city,...q(.45))+.036
    const d=i && i<puntos.length-1?borde:acera+.05
    return {p,q,y,d}
  })
}

function tramo(site,l,r,i){
  const {m,x,y,z,city,rng}=site
  const ancho=distance(l.p,r.p),a=Math.atan2(r.p[1]-l.p[1],r.p[0]-l.p[0])
  const p=(u,v)=>offset(l.p,u,v,a)
  const nivel=u=>mix(l.y,r.y,u/ancho)
  const punta=(seccion,v,h=0)=>{
    const [u,w]=seccion.q(v)
    return [u-x,seccion.y-y+h,w-z]
  }
  const pieza=(v1,h1,v2,h2,color,mat,escala=1,n)=>{
    const d=seccion=>Math.min(seccion.d,v1),e=seccion=>Math.min(seccion.d,v2)
    m.quad(punta(l,d(l),h1),punta(r,d(r),h1),punta(r,e(r),h2),punta(l,e(l),h2),color,mat,
      [0,0,ancho/escala,Math.hypot(v1-v2,h1-h2)/escala],n)
  }
  const extremo=l.d!==r.d
  pieza(borde,0,acera,0,0xe1ceac,M.paving,3.349,UP)
  pieza(borde,-3.63,borde,0,0xbba88f,M.stone,5)
  pieza(acera,0,acera,-.354,0xbfa48b,M.stone,3.5)
  const mitad=ancho/2,media=(acera+borde)/2
  city.addStep(...p(mitad,media),ancho+.417,borde-acera,a,nivel(mitad),(u,v)=>{
    const t=(u+mitad)/ancho
    if(extremo && v+media>mix(l.d,r.d,t))return null
    return (r.y-l.y)*u/ancho
  })
  if(!extremo){
    pieza(acera+.249,.016,acera,.016,0xe9e5d7,M.tile,2,UP)
    pieza(borde,0,borde,.371,0xc0ad95,M.ashlar,2)
    pieza(borde-.294,.371,borde-.294,0,0xcbbcaa,M.ashlar,2)
    pieza(borde,.371,borde-.294,.371,0xffeed9,M.tile,2,UP)
    city.solidShape([l.q(borde),r.q(borde),r.q(borde-.294),l.q(borde-.294)],.371)
    // Escollera de dos tamaños por debajo del murete.
    for(let j=0;j<2;j++)for(let u=.234;u<ancho;u+=1.02+rng()*.715){
      const [px,pz]=p(u,borde+1.129+j*1.436+rng()*.62)
      const suelo=city.land.base(px,pz),h=Math.max(.31,(nivel(u)-suelo)*(.71-j*.31))
      boulder(m,px-x,suelo-y+h*.24,pz-z,.92+rng()*.79,h*(.612+rng()*.423),
        .86+rng()*.633,rng,true,j?0x9e8c7c:0xb19e88)
    }
    if(i===1){
      const pos=p(mitad,banco),seat=city.prop('bench',...pos,a+Math.PI,.468,.965)
      seat.y=nivel(mitad)
      seat.neighbourhood='Universidad'
      seat.finish={family:'forja',paint:0x315e67}
      return seat
    }
    if(i===3 || i===5){
      const [u,v]=p(mitad,paso)
      promenade(city,u,(x,z)=>walkLevel(city,x,z),v,a,ancho-3.25,.601,[[.5,4,1.08],[ancho-1,2,1.18]])
    }
  }
}

export function* riberaUAL(world){
  const {city}=world,perfil=secciones(city)
  let seat
  yield* forecourtSteps(world,[5420,1360,0],function*(site){
    for(let i=1;i<perfil.length;i++){
      const silla=tramo(site,perfil[i-1],perfil[i],i-1)
      if(silla)seat=silla
      if(i%3===0)yield
    }
  },111,523)
  const espera=offset([seat.x,seat.z],0,banco-paso,seat.yaw)
  const puntos=perfil.slice(2,city.survey?-2:-3).reverse().map(t=>t.q(paso))
  return {seat,espera,puntos}
}
