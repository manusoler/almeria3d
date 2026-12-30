import { along, clamp, distance, nearest } from './math.js'
import { streetKey } from './geo.js'
import { inPassage } from './city.js'

export const frontage=(f,u,d=0)=>[f.a[0]+u*f.dx-d*f.dz,f.a[1]+u*f.dz+d*f.dx]

// En estas parcelas el punto de referencia está en una parte trasera
// separada de la calle o en una manzana con varios bloques. Acercarlo
// al frente de acceso, contrastado con las direcciones de Catastro. El
// contorno, el nombre y el número siguen siendo los del plano incluido.
const posiciones=[
  // Centro y casco histórico
  [-36.21,-225.52,'Bordados Almería',-37.47,-221.718],
  [-290.44,339.94,'9',-308.44,337.32],[-523.39,324.77,'62',-520.44,336.89],
  [197.1,-246.66,'11',202.19,-237.53],[340.55,-313.6,'2',345.37,-313.91],
  [281.73,-451.95,'26',275.01,-449.68],[401.65,-594.25,'118',385.4,-614.68],
  [158.61,-711.93,'69',166.18,-715.69],
  // Altamira, Rambla y Oliveros
  [540.41,-2.43,'39',535.75,-5.56],[556.26,-90.48,'20',566.38,-85.58],
  [696.19,-96.71,'4',701.79,-107.94],[727.61,-48.7,'45',722.36,-38.81],
  [672.41,-101.37,'58',665.37,-105.23],[638.56,-115.57,'51',647.87,-110.49],
  [644.11,-138.46,'55',664,-140.12],[557.19,-157.3,'108',548.096,-162.032],
  [555.16,-164.68,'110',550.5,-167.62],
  [553.93,-522.78,'170',543.37,-504.92],[864.24,291.58,'23',862.26,315.56],
  // Ciudad Jardín, Vega de Acá y alrededores
  [988.4,602.06,'Fisio10',986.76,603.85],[1030.12,618.97,'15',1027.66,627.54],
  [999.975,590.365,'22',993.48,590.46],
  [1068.1,599.34,'19',1066.19,612.22],[1087.155,604.31,'21',1090.46,618.57],
  [1117.545,612.51,'37',1119.87,626.03],
  [1148.34,627.37,'Dulce Mar',1148.42,627.59],
  [1257.68,536.49,'7',1250.1,537.44],[1218.09,931.92,'28',1240.87,926.91],
  [2061.45,889.01,'20',2059.99,879.81],[2092.88,885.62,'22',2091.29,875.68],
  [2273.28,979.92,'115',2290,964.58],[1889.72,-417.35,'135',1886.85,-404.89],
  // El 6 de Tejar tiene acceso por Abrucena. Conservar su portal al centrar el carril.
  [1382.945,1489.365,'6',1391.59,1497.06,'Calle Tejar'],
  // Norte y naves industriales
  [1706.95,-1594.23,'54',1698.4,-1596.1],[2248.97,-1389.43,'20',2241.13,-1388.78],
  [2253.37,-1216,'1-4',2244.16,-1202.37],
  [2048.05,34.65,'Distribuciones del mueble Bernabeu',2057.17,26.6],
  [1914.63,-2969.49,'Taller Ruiz Moreno',1908.45,-2940.15]
]
const correcciones=new Map(posiciones.map(row=>[Math.round(row[0]*100),row]))

export function referenciaCalle(item){
  const row=correcciones.get(Math.round(item.x*100))
  if(row && Math.abs(row[1]-item.z)<.01 && row[2]===(item.number||item.title)){
    item.x=row[3]
    item.z=row[4]
    if(row[5])item.street=row[5]
  }
}

// La referencia de una finca puede caer en su patio de luces. Un hueco
// libre delante del muro no garantiza que el peatón pueda salir a la calle.
function vistaCalle(city,f,u,edificio){
  const at=d=>frontage(f,u,d)
  const p=at(1.14)
  if(edificio(...p,.31))return
  const road=city.net.nearest(...at(3.1),{walk:true,radius:66})
  if(!road)return
  const end=[road.x,road.z],n=Math.ceil(distance(p,end)/.832)
  for(let i=1;i<=n;i++)if(edificio(...along(p,end,i/n),.294))return
  return road
}

// Antes de desplazar una entrada, comprobar las salidas laterales. El
// patio de manzana con un pasaje abierto puede conservar su puerta.
const limite=44,lado=limite*2+3,centro=(lado*lado-1)/2
const vecinos=[[-1,0],[1,0],[0,-1],[0,1]]
function abierto(city,p,edificio,busqueda){
  if(edificio(p[0],p[1],.322))return false
  // Sólo se visitan casillas a 44 m o menos y el primer paso que sale
  // del cuadrado. Se reutilizan las dos tablas entre portales.
  const visto=busqueda.visto??=new Uint8Array(lado*lado)
  const cola=busqueda.cola??=new Int8Array(2*lado*lado)
  visto.fill(0)
  visto[centro]=1
  // Los dos primeros valores se quedan en (0,0), origen de cada recorrido.
  let fin=2
  for(let i=0;i<fin;i+=2){
    const x=cola[i],z=cola[i+1]
    if(Math.max(Math.abs(x),Math.abs(z))>limite)return true
    const road=city.net.surface(p[0]+x,p[1]+z,0)
    if(road && !road.e.road.private)return true
    for(const [dx,dz] of vecinos){
      const u=x+dx,v=z+dz,k=centro+u+v*lado
      if(visto[k])continue
      visto[k]=1
      if(edificio(p[0]+u,p[1]+v,.357) ||
         edificio(p[0]+(x+u)*.5,p[1]+(z+v)*.5,.331))continue
      cola[fin++]=u
      cola[fin++]=v
    }
  }
  return false
}

function alternativa(city,edges,f,item,edificio){
  const {points,b}=f,door=item.kind==='door'
  const inicial=[item.x,item.z],nombre=streetKey(item.street)
  const y=city.land.base(b.cx,b.cz)+b.height-(b.rise||0)
  let score=Infinity,best
  for(let i=0;i<points.length;i++){
    const a=points[i],end=points[(i+1)%points.length],length=distance(a,end)
    if(length<(door?1.4:2.368))continue
    const near=nearest(...inicial,a,end)
    if(near.d>=score)continue
    const edge=edges.get(i)||{b,i,points,a,length,dx:(end[0]-a[0])/length,dz:(end[1]-a[1])/length,items:[]}
    const margin=Math.min(door?.85:1.55,length*.5)
    const middle=clamp(near.t*length,margin,length-margin)
    for(let j=0;j<2*length/.82;j++){
      const u=middle+(j%2?-1:1)*Math.ceil(j/2)*.82
      if(u<.61 || u>length-.61 || edge.items.some(t=>t!==item && Math.abs(t.u-u)<1.751))continue
      const p=frontage(edge,u)
      if(b.passages && inPassage(b,...p,-.97) || y-city.land.base(...p)<2.44)continue
      if(edificio(...frontage(edge,u,.424),.139))continue
      const street=vistaCalle(city,edge,u,edificio)
      if(!street)continue
      const misma=nombre && streetKey(street.e.road.name||'')===nombre
      const coste=distance(inicial,p)+street.d*.38+(misma?0:8)
      if(coste<score){score=coste;best={edge,u}}
      if(misma)break
    }
  }
  return best
}

// Repartir los rótulos después de resolver todos los conflictos. Así dos
// portales no ocupan el mismo paño ni se tapa una tienda ya identificada.
export function* orientarPortales(city,groups,edificio=city.buildingAt.bind(city)){
  const busqueda={}
  let n=0
  for(const edges of groups.values()){
    const ajustes=[]
    for(const f of edges.values())for(const item of f.items){
      if(++n%64===0)yield
      if(vistaCalle(city,f,item.u,edificio) || abierto(city,frontage(f,item.u,1.14),edificio,busqueda))continue
      ajustes.push({f,item})
    }
    for(const {f,item} of ajustes){
      const proxima=alternativa(city,edges,f,item,edificio)
      if(!proxima)continue
      const {edge,u}=proxima
      f.items.splice(f.items.indexOf(item),1)
      if(!edges.has(edge.i))edges.set(edge.i,edge)
      item.u=u
      edge.items.push(item)
    }
    if(ajustes.length)yield
  }
}
