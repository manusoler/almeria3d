// Ejecutar con node tools/medir-carroceria.mjs. La cámara se mueve unos
// centímetros con el coche quieto. No se carga el mapa ni se abre el juego.
import { PlayerCar } from '../src/car.js'
import { motorDetalle } from './motor-detalle.mjs'

const ancho=477,alto=268,pasos=24
const r=await motorDetalle(ancho,alto,64,[])
const total={mallas:0,vertices:0,triangulos:0,bytes:0}
const modelo=new PlayerCar({
  upload(m){
    const pieza=r.upload(m)
    total.mallas++
    total.vertices+=m.n
    total.triangulos+=m.count/3
    total.bytes+=pieza.bytes
    return pieza
  }
})
// La misma malla de rueda sirve para los cuatro apoyos.
console.log('Cupé completo',total)
console.log('Una rueda',{triangulos:modelo.wheel.count/3,bytes:modelo.wheel.bytes})

const coche={x:0,y:0,z:0,yaw:0,color:2,spin:0,steer:0}
const piezas=[]
modelo.draw(piezas,coche)
const camara=(eye,target,fov)=>({eye,target,fov})
const vistas=[
  ['Capó',[171,333,101,175],t=>camara([-1.22+t*.12,2.426,-3.86],[.24,.752,-1.45],.72)],
  ['Puerta',[160,369,155,193],t=>camara([-3.59,1.37,-1.15+t*.16],[0,.834,-.17],.723)],
  ['Maletero',[171,286,151,190],t=>camara([1.19+t*.12,2.1,3.35],[0,.95,1.42],1.03)]
]

function medir([nombre,[x0,x1,y0,y1],vista]){
  const inicio=new Uint8Array(ancho*alto),anterior=new Uint8Array(ancho*alto)
  let cambios=0,neto=0,saltos=0,aislados=0
  for(let i=0;i<pasos;i++){
    r.buf.fill(0xffddd8c9)
    r.drawFrame(piezas,vista(i/pasos),coche,2.4,17)
    const imagen=r.rgba.data
    // Se incluye un píxel de margen para comparar los cuatro vecinos.
    for(let y=y0-1;y<=y1;y++)for(let x=x0-1;x<=x1;x++){
      const p=y*ancho+x,k=p*4,luz=(imagen[k]+2*imagen[k+1]+imagen[k+2])>>2
      if(!i)inicio[p]=luz
      else if(x>=x0 && x<x1 && y>=y0 && y<y1){
        const delta=Math.abs(luz-anterior[p])
        cambios+=delta
        if(delta>45)saltos++
        if(i===pasos-1)neto+=Math.abs(luz-inicio[p])
      }
      anterior[p]=luz
    }
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
      const p=y*ancho+x,umbral=anterior[p]+52
      if(anterior[p-1]>umbral && anterior[p+1]>umbral &&
        anterior[p-ancho]>umbral && anterior[p+ancho]>umbral)aislados++
    }
  }
  // El exceso descuenta el cambio neto entre extremos. Un reflejo o un
  // borde que pasa y vuelve también suma, por lo que conviene ver la toma.
  const media=valor=>+(valor/(pasos-1)).toFixed(2)
  console.log(nombre,{exceso:media(cambios-neto),saltos:media(saltos),aislados:+(aislados/pasos).toFixed(2)})
}
for(const vista of vistas)medir(vista)
