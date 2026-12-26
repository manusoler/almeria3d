import { escaparates } from './escaparates-centro.js'
import { edificio } from './fincas.js'
import { contorno, paño, volumen } from './levante-arquitectura.js'
import { M } from './mesh.js'

const blanco=0xf3ebdf,plomo=0x5c5853,marco=0xc5c1bb,vidrio=0x41494e

// Los bajos ocupan más parcela que las viviendas. La línea de escaparates
// sigue la pendiente y conserva los locales que ya tienen puerta y rótulo.
function bajos(m,b,city,detalle,{i,w,low},techo){
  const p=contorno(b),y=city.land.base(b.cx,b.cz)
  const a=city.land.base(...p[i])-y,c=city.land.base(...p[(i+1)%p.length])-y
  paño(m,0,(low+techo)/2,.016,w,techo-low,plomo,M.marble)
  escaparates(m,w,x=>a+(c-a)*(x/w+.5),techo,b.facades?.get(i),b.seed+i,detalle)
  m.box(0,techo-.118,.362,w+.039,.226,.828,blanco,M.marble)
}

function terraza(m,x,y,w,h,d,k,detalle){
  const cerrada=k%7===2,frente=cerrada?d-.134:.09
  paño(m,x,y+h*.485,frente,w-.18,h*.889,vidrio,M.window)
  m.box(x,y+.371,d,w,.779,.147,blanco,M.plaster)
  if(!detalle)return
  m.box(x,y+.921,d,w,.057,.091,plomo,M.metal)
  const n=Math.max(2,Math.round(w/1.351)),l=w/n
  for(let i=0;i<n;i++){
    const u=x+l*(i-(n-1)*.5)
    if(i){
      paño(m,u-l*.5,y+h/2,frente+.026,.059,h-.36,marco,M.metal)
      m.box(u-l*.5,y+.838,d,.038,.193,.055,plomo,M.metal)
    }
    const cierre=(k*3+Math.floor(i*.5)*7)%11
    if(cierre<4)continue
    const alto=(cierre-3)*(h-1.159)/7
    paño(m,u,y+h-.233-alto*.5,frente+.034,l-.061,alto,
      k%5?0xd1cdc0:0xa7a090,M.shutter,[0,0,l,alto])
  }
}

// Alternancia de paños verticales oscuros y petos blancos en el bloque
// alto que da a las Velas. Los dos frentes se pliegan en la esquina.
function regente(m,b,city,detalle){
  const inicio=3.649,n=b.levels-1,h=(b.height-inicio)/n
  return volumen(m,b,city,plomo,f=>{
    const {w,i}=f
    f.wall()
    bajos(m,b,city,detalle,f,inicio)
    const principal=i>=4 && i<=7
    const d=principal?1.157:.357
    const cantidad=Math.ceil(w/6.399)
    const huecos=i===4 || i===6?[.206,.073,.18,.073,.18,.073,.215]:Array(cantidad).fill(1/cantidad)
    let inicioPaño=-w/2
    for(let k=0;k<huecos.length;k++){
      const z=huecos[k]*w,ancho=z-(principal?1.304:.632)
      const x=inicioPaño+z/2
      for(let j=0;j<n;j++)
        terraza(m,x,inicio+h*j,ancho,h,d,i*29+j*5+k,detalle)
      if(k)m.box(inicioPaño,(b.height+inicio)/2,d*.497,z-ancho+.112,b.height-inicio+.408,d+.322,plomo,M.plaster)
      inicioPaño+=z
    }
    for(let j=0;j<=n;j++)m.box(0,inicio+h*j,d*.46,w,.168,d+.176,0xd4cabb,M.plaster)
    m.box(0,b.height+.156,.124,w,.374,.306,plomo,M.plaster)
  })
}

function aticos(m,b,city,detalle){
  return volumen(m,b,city,plomo,({w,low,wall})=>{
    wall()
    if(w<2.432)return
    paño(m,0,low+1.452,.048,w*.763,1.359,vidrio,M.window)
    if(detalle)m.box(0,low+.608,.146,w,.756,.304,blanco,M.plaster)
    m.box(0,b.height-.083,.073,w,.249,.354,blanco,M.marble)
  })
}

function residencial(m,b,city,detalle){
  const h=(b.height-b.minHeight)/b.levels
  return volumen(m,b,city,0xd4caba,({i,w,low,wall})=>{
    wall()
    if(w<2.18)return
    const exterior=i===3 || i===6 || i===15
    const n=Math.ceil(w/7.314),l=w/n
    for(let j=0;j<b.levels;j++){
      const y=low+h*j
      if(exterior){
        m.box(0,y+.024,.409,w,.211,.94,blanco,M.plaster)
        for(let k=0;k<n;k++)terraza(m,(k-(n-1)/2)*l,y,l-.118,h,.861,i*19+j*3+k,detalle)
      }else if(w>3.402){
        paño(m,0,y+1.749,.04,w*.871,1.414,vidrio,M.window)
        if(detalle)for(let k=1;k<2*n;k++)paño(m,w*.871*(k/(2*n)-.5),y+1.75,.066,.235,1.469,marco)
      }
    }
    m.box(0,b.height-.06,.161,w,.338,.497,blanco,M.marble)
  })
}

export function oliverosRambla(city){
  edificio(city,{nombre:'',real:[170.77,612.8,6],dibuja:regente,plantas:aticos})
  edificio(city,{nombre:'Centro Residencial Oliveros',real:[201.81,530.91,0],plantas:residencial,
    dibuja:(m,b,c,detalle)=>volumen(m,b,c,plomo,f=>{
      f.wall()
      bajos(m,b,c,detalle,f,b.height)
    })})
}
