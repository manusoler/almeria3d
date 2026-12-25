import { offset, random, seedAt } from './math.js'
import { SURFACE } from './terrain.js'
import { libre } from './levante-arquitectura.js'
import { alcorque, cultivo } from './huertas-cultivos.js'
import { aperos, blancoYNegro, casetas } from './huertas-aperos.js'
import { balsa, balsas } from './huertas-balsas.js'
import { cubrirParrales } from './huertas-parrales.js'
import { cortijoMartos } from './huertas-cortijo.js'
import { bancales, bancalesLocales, frutales, frutalesLocales } from './huertas-parcelas.js'

// Las fincas dejan al menos una senda alrededor de cada tablar. Se
// comprueban también los desniveles y los accesos que no son calles.
function enTierra(city,x,z,arbol=false){
  const suelo=city.land.type(x,z)
  if(suelo!==SURFACE.fields && !(city.survey && (suelo===SURFACE.town || arbol && suelo===SURFACE.park)))return false
  if(city.stepAt(x,z)!=null || city.net.surface(x,z,2.127))return false
  return x<=2080 || x>=5260 || city.land.channel.edge(x,z)>6
}

function colocar(world,[tipo,x,z,w,d,a]){
  const {city}=world,p=(u,v)=>offset([x,z],u,v,a)
  if(!libre(city,x,z,w+2.641,d+2.641,a))return
  const cols=Math.ceil(w/6),filas=Math.ceil(d/6)
  for(let i=0;i<=cols;i++)for(let j=0;j<=filas;j++){
    const q=p(w*(i/cols-.5),d*(j/filas-.5))
    if(!enTierra(city,...q))return
  }
  const tile=world.tile(x,z)
  tile.huertas??=[]
  const parcela={tipo,x,z,w,d,a}
  tile.huertas.push(parcela)
  if(tipo==='acequia' || tipo==='hortalizas' || tipo==='tomate'){
    const u=w/2-1.446,v=d/2-.514
    city.solid(...p(u,v),.316,.722,a,.71)
  }
  return parcela
}

function* naranjos(world,[x,z,w,d,a]){
  const {city}=world
  const r=random(seedAt(x,z)),cols=Math.max(1,Math.floor(w/6.079)),filas=Math.max(1,Math.floor(d/7.314))
  for(let j=0;j<filas;j++){
    const v=((j+.5)/filas-.5)*d
    let anterior
    for(let i=0;i<cols;i++){
      const u=((i+.5)/cols-.5)*w
      const [cx,cz]=offset([x,z],u,v,a)
      const alto=3.882+r()*.839
      if(!enTierra(city,cx,cz,true) || city.net.surface(cx,cz,3.389) ||
        city.buildingAt(cx,cz,2.461) || city.objectAt(cx,cz,3.213)){
        anterior=null
        continue
      }
      const arbol=city.prop('tree',cx,cz,a,.217,alto)
      arbol.copa='naranjo'
      arbol.y=city.land.triangleHeight(cx,cz)-.122
      const tile=world.tile(cx,cz)
      tile.huertas??=[]
      tile.huertas.push({tipo:'naranjo',arbol,anterior})
      anterior=arbol
    }
    if(j%6===5)yield
  }
}

// El registro sólo conserva los límites y los cultivos de cada parcela.
// Los troncos se incorporan a las teselas de siempre, incluida la sombra.
export function* huertas(world){
  const {city}=world
  if(!city.survey && city.map.source!=='local')return
  const lista=city.survey?bancales:bancalesLocales
  for(const [i,datos] of lista.entries()){
    const parcela=colocar(world,datos)
    if(parcela?.tipo==='tomate'){
      if(parcela.z>500)aperos(world,parcela)
      else if(city.survey && parcela.x<2400)blancoYNegro(world,parcela)
    }
    if(i%6===5)yield
  }
  yield
  for(const datos of city.survey?frutales:frutalesLocales)yield* naranjos(world,datos)
  yield
  if(city.survey){
    casetas(city)
    yield* balsas(world)
    yield* cubrirParrales(city)
    yield
  }
  cortijoMartos(world)
  yield
}

export function dibujarHuertas(city,parcelas,lod,m){
  if(!lod)return
  for(const p of parcelas){
    if(p.tipo==='naranjo'){
      if(lod===2)alcorque(m,city,p)
    }else if(p.tipo==='balsa')balsa(m,p,lod===2)
    else cultivo(m,city,p,lod===2)
  }
}
