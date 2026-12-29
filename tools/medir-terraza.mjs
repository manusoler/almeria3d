// Ejecutar con node tools/medir-terraza.mjs. Aísla la animación de
// cuatro vecinos y la actualización de sus mallas, sin cargar la ciudad.
import { drawNeighbours } from '../src/bancos.js'
import { Grid } from '../src/math.js'
import { cafePair } from '../src/merenderos.js'
import { cafeTable } from '../src/mobiliario.js'
import { People } from '../src/people.js'
import { motorDetalle } from './motor-detalle.mjs'
import { percentile } from './tiempos.js'

// Situar la cámara en la silla central de Santa Clara. La inclinación del
// suelo y el giro del paseo quedan fuera de esta prueba de las dos mesas.
const city={benches:new Grid(42)}
for(const [x,k] of [[-2.576,7],[2.576,4]]){
  cafePair(city,[x,0],0,0,k,2.08+k*.343,true)
  city.benches.insert(city.tables.at(-1),{x0:x,x1:x,z0:0,z1:0})
}
const r=await motorDetalle(477,268,128,[])
const people=new People(r),view={r,people}
const camera={eye:[0,1.3,-cafeTable.chair],inside:true,yaw:0}
people.eye=camera.eye
const actualizar=r.updateVertices
let cambios=0
r.updateVertices=function(gpu,mesh){
  cambios++
  actualizar.call(this,gpu,mesh)
}

const fotogramas=1380
function medir(hora){
  camera.hour=hora
  cambios=0
  let piezas=0,indices=0
  const items=[],inicio=process.threadCpuUsage()
  for(let i=0;i<fotogramas;i++){
    items.length=0
    drawNeighbours(view,items,city,camera,i/30)
    piezas+=items.length
    for(const {mesh} of items)indices+=mesh.count
  }
  const {user,system}=process.threadCpuUsage(inicio)
  return {hora,piezas:piezas/fotogramas,triángulos:indices/(3*fotogramas),
    cambios,us:(user+system)/fotogramas}
}

const filas=[]
for(const [q,ancho,alto] of [[0,477,268],[1,648,364]]){
  r.setQuality(q)
  r.resize(ancho,alto)
  const horas=[8,17],datos=new Map(horas.map(h=>[h,[]]))
  for(const hora of horas)medir(hora)
  // Alternar el orden de las horas. Cada lote cubre casi cuatro sorbos.
  for(let i=0;i<7;i++)for(const hora of i%2?[17,8]:horas)datos.get(hora).push(medir(hora))
  for(const grupo of datos.values()){
    const {hora,piezas,triángulos,cambios}=grupo[0]
    const tiempos=grupo.map(x=>x.us).sort((a,b)=>a-b)
    filas.push({alto,hora,piezas,triángulos,cambios,cpuUs:percentile(tiempos,.5)})
  }
}
console.log('Piezas y triángulos por fotograma. Cambios de malla por lote de',fotogramas,'fotogramas.')
console.log('cpuUs es la mediana de microsegundos por fotograma en el hilo de la prueba, antes de dibujar.')
console.table(filas)
