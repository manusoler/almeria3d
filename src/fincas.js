import { bounds, inside, offset, pose } from './math.js'
import { contorno, frente, parcela } from './levante-arquitectura.js'
import { drawFronts } from './tiendas.js'
import { vistaBarrio } from './vistas-barrio.js'

// Cuando se conserva una finca para no perder sus portales, un cambio
// de fondo puede alcanzar otra celda del índice de edificios.
export function replantear(city,b,points){
  const grid=city.blocks
  const altos=b.plinth?sobreZocalo(city,b):[]
  const box=bounds(points)
  grid.visit(box.x0-4,box.z0-4,box.x1+4,box.z1+4,key=>{
    const fila=grid.cells.get(key)
    if(!fila)grid.cells.set(key,[b])
    else if(!fila.includes(b))fila.push(b)
  })
  Object.assign(b,box,{points,outer:points})
  for(const t of altos)t.datum=[b.cx,b.cz]
}

// La lonja puede sostener más de un bloque, incluidas las viviendas
// del otro lado de la manzana. Todos comparten la misma cota de apoyo.
export function sobreZocalo(city,b){
  const altos=[]
  for(const t of city.blocks.scan(b.x0,b.z0,b.x1,b.z1))
    if(t.datum?.[0]===b.cx && t.datum[1]===b.cz)altos.push(t)
  return altos
}

export function alturaZocalo(city,b,h){
  const altos=sobreZocalo(city,b)
  if(!altos.length || altos.some(t=>t.height<=h))return
  b.height=h
  for(const t of altos)t.minHeight=h
}

// Cuando hay varios retranqueos sucesivos, los centros de las plantas
// pueden quedar a distinta cota. Tras el primer cuerpo, convertir la
// altura de la cubierta a la vertical del nuevo centro de parcela.
export function pisosSobre(city,b,points,levels,alto,type=b.type){
  // Sólo el volumen a pie de calle da cota a los demás. Dos plantas
  // con igual huella comparten centro y no pueden ser dos zócalos.
  if(!b.minHeight)b.plinth=true
  const box=bounds(points)
  let minHeight=b.height,datum=[b.cx,b.cz]
  if(b.minHeight){
    minHeight+=city.land.base(...(b.datum||datum))-city.land.base(box.cx,box.cz)
    datum=undefined
  }
  city.addBuilding({points,type,levels,part:true,minHeight,height:minHeight+alto,datum},box)
  return city.buildings.at(-1)
}

// Los dos planos tienen manzanas distintas. En el plano esquemático se usa
// una parcela cercana sin comercios, pasajes ni otros modelos asignados.
// La acera y los límites físicos siguen siendo los que construyó City.
export function edificio(city,{barrio,key,nombre,descripcion=nombre,aliases,real,local,ancho,alto,dibuja,plantas,hora,
  pasaje=false,portalPropio=false,conLocales=false}){
  const [x,z,i,toma]=city.survey?real:local
  const b=(plantas || pasaje || portalPropio || conLocales) && city.survey?city.blocks.cell(x,z).find(t=>t.name===nombre &&
    Math.hypot(t.cx-x,t.cz-z)<.7 && !t.minHeight && !t.modelled && !t.modelo && (pasaje || !t.passages)):
    parcela(city,x,z,city.survey?nombre:'')
  if(!b)return
  const p=contorno(b)
  if(i>=p.length)return
  const f=frente(p,i),s=ancho?f.w/ancho:1
  if(alto)b.height=alto*s
  if(plantas && city.survey){
    // Los pisos medidos comparten cota de referencia. Para un volumen sin
    // datum, exigir además que arranque en la azotea de la finca homónima.
    for(const t of city.blocks.scan(b.x0,b.z0,b.x1,b.z1)){
      if(!t.minHeight || t.name!==nombre || t.modelo || t.modelled || t.passages)continue
      if(t.datum){
        if(t.datum[0]!==b.cx || t.datum[1]!==b.cz)continue
      }else{
        if(!nombre || Math.abs(t.minHeight-b.height)>.01 || !inside(t.cx,t.cz,b.points))continue
        t.datum=[b.cx,b.cz]
        t.levels??=Math.max(1,Math.round((t.height-t.minHeight)/3.1))
        b.plinth=true
      }
      t.modelo=plantas
    }
  }
  b.modelo=(m,b,city,detail)=>{
    const shown=dibuja(m,b,city,detail,i,s)
    if(shown && b.facades && !portalPropio){
      const base=city.land.base(b.cx,b.cz)
      for(const rows of b.facades.values())drawFronts(m,rows,city,base+b.height,base+Math.min(3.877,b.height),detail)
    }
    return shown
  }
  if(toma){
    const [u,v,pitch,t=0,d=0,carAccess]=toma,centro=[f.x,f.z]
    vistaBarrio(city,barrio,{key,description:descripcion,aliases,access:offset(centro,u,v,f.yaw),
      face:offset(centro,t,d,f.yaw),pitch,carAccess,hour:hora})
  }
  return b
}

// Un detalle diseñado en metros se adapta al ancho de su pared. Al ser
// uniforme la escala, las normales unitarias no necesitan transformación.
export function aEscala(m,x,y,z,s,draw){
  m.at(pose(x,y,z),()=>{
    const first=m.n,[a,b,c]=m.transform.subarray(12)
    draw()
    if(s!==1)m.edit(first,(data,start,end)=>{
      for(let k=start*7;k<end*7;k+=7){
        data[k]=a+(data[k]-a)*s
        data[k+1]=b+(data[k+1]-b)*s
        data[k+2]=c+(data[k+2]-c)*s
      }
    })
  })
}
