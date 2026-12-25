import { area } from './math.js'
import { M } from './mesh.js'
import { SURFACE } from './terrain.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { ventana } from './ventanas.js'

// Sin altura medida, un pequeño cuarto de instalaciones quedaría tan alto
// como los bloques de su calle. Comprobar también las esquinas para no
// incluir casas con una fachada junto al jardín ni las lindes de solares.
export function casetaDeParque(city,b){
  if(b.name || b.minHeight || b.passages || b.holes || b.roof || b.levels!=null ||
    (b.type!=='service' && b.type!=='yes') || city.land.type(b.cx,b.cz)!==SURFACE.park)return
  const superficie=Math.abs(area(b.points))
  if(superficie>106 || superficie<5 || b.points.filter(p=>city.land.type(...p)===SURFACE.park).length<b.points.length*.72)return
  b.height=superficie<32?3.064:3.638
  b.modelo=caseta
}

function caseta(m,b,city,detail){
  if(b.facades)return false
  const p=contorno(b),t=b.height,cuarto=b.type==='service'
  const verde=b.seed%2?0x2d5954:0x41685f,ventanaAlta=0x30444a
  const estuco=b.seed%3?0xf6e6c6:0xdbccba,barro=0xb36a45
  let puerta=0,max=0
  for(let i=0;i<p.length;i++){
    const {w}=frente(p,i)
    if(w>max){puerta=i;max=w}
  }
  return volumen(m,b,city,estuco,({i,w,base,low,wall})=>{
    wall()
    wall(-w/2,w/2,low,base+.457,0x94867a,M.ashlar)
    m.box(0,t-.127,0,w+.235,.255,.305,cuarto?0xb7b8ac:barro,cuarto?M.ashlar:M.tile)
    if(w<1.53)return
    const ancho=Math.min(1.787,w-.442)
    if(puerta===i){
      paño(m,0,base+1.052,.038,ancho,2.284,verde,M.metal)
      if(detail){
        m.box(0,base+1.048,.079,.065,2.284,.066,0x37534f,M.metal)
        m.box(.134,base+1.123,.111,.048,.282,.058,0x9e9c85,M.chrome)
        m.box(0,base+2.344,.147,ancho+.319,.171,.469,0xe1ceae,M.ashlar)
        if(cuarto)for(const s of [-1,1])for(let n=0;n<6;n++)
          paño(m,s*ancho*.25,base+.262+n*.083,.066,ancho*.379,.047,ventanaAlta,M.metal)
      }
    }
    if(w>4.621 || i!==puerta){
      const laterales=w>4.621?[-1,1]:[0]
      for(const s of laterales){
        const x=s*w*.33,y=base+(cuarto?2.151:1.689),ancho=Math.min(1.396,w*.291)
        ventana(m,x,y,.033,ancho,cuarto?.507:1.122,verde,ventanaAlta,detail)
        if(detail && cuarto)for(let k=-1;k<=1;k++)m.box(x,y+k*.118,.07,ancho,.056,.075,verde,M.metal)
      }
    }
  },t,cuarto?0xc1bba8:0xc58763)
}
