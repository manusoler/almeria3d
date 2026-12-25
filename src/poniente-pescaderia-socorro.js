import { M } from './mesh.js'
import { offset } from './math.js'
import { edificio } from './fincas.js'
import { volumen } from './levante-arquitectura.js'
import { vistaBarrio } from './vistas-barrio.js'
import { panel } from './viviendas.js'
import { letrero } from './zapillo-barrio-escaparates.js'

const blanco=0xfffdf5,zocalo=0xcec4b8,rojo=0x9d482e,roble=0x753320
const p=(u,v)=>offset([-1005,94],u,v,-.157)

// Las dos hojas se pliegan hacia la calle. La espiga se va cerrando
// en los pisos altos del antiguo colegio, donde incide más el sol.
function espiga(m,x,y,w,h,n){
  const l=x-w*.5,r=x+w*.5
  for(const u of [l,x,r])panel(m,u,y,u===x?.127:.052,.035,h,roble,M.metal)
  for(let i=0;i<n;i++){
    const b=y+.061+i*(h-.29)/(n-1),k=Math.min(.181,w*.217)
    m.quad([l,b,.048],[x,b+k,.128],[x,b+k+.032,.128],[l,b+.032,.048],rojo,M.metal)
    m.quad([x,b+k,.128],[r,b,.048],[r,b+.032,.048],[x,b+k+.032,.128],rojo,M.metal)
  }
}

function hueco(m,x,y,w,h,n,detalle){
  panel(m,x,y,.016,w,h,roble,M.metal)
  panel(m,x,y+.037,.028,w-.081,h-.078,0x446178,M.window)
  if(detalle)espiga(m,x,y,w,h,n)
}

function acceso(m,x,y,w,detalle,real){
  const alto=real?2.425:2.344
  panel(m,x,y-.28,.016,w,alto+.28,0x3e3735,M.metal)
  for(let i=0;i<4;i++){
    const u=x+w*(i-1.5)/4
    panel(m,u,y,.029,w*.25-.043,alto-.046,0x395363,M.glass)
    if(detalle && i>1)espiga(m,u,y,w*.25,alto,14)
  }
  if(!detalle)return
  for(let i=0;i<2;i++)panel(m,x-w*(.29-.08*i),y+.86,.052,.034,.49,0xe4ddca,M.metal)
  m.box(x,y+alto+.042,.048,w+.129,.086,.128,rojo,M.metal)
  const text='CENTRO'
  for(let i=0;i<text.length;i++)letrero(m,text[i],x+w*(i-2.5)*.147,y+alto+.798,.052,.326,.418,roble)
  letrero(m,'LA CHANCA · PESCADERÍA',x,y+alto+.381,.061,w*.977,.315,roble)
  if(real){
    letrero(m,'23',x-w*.5-.323,y+2.107,.046,.362,.377,roble)
    panel(m,x-w*.5-.295,y+1.285,.035,.194,.245,0xe6b436,M.metal)
  }
}

function patio(m,w,base,detalle){
  const n=4
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    panel(m,x,base-.68,.028,1.416,3.376,0x31464b,M.glass)
    for(const s of [-1,1])m.box(x+s*.697,base+.977,.353,.054,3.457,.735,rojo,M.metal)
    m.box(x,base+2.711,.353,1.425,.058,.735,rojo,M.metal)
    for(let k=0;k<2;k++)hueco(m,x,4.646+k*3.153,1.178,1.677,10+k*2,detalle)
  }
}

function colegio(m,b,city,detalle,frente){
  const real=city.survey
  return volumen(m,b,city,blanco,({i,x,z,w,yaw,low,base,wall})=>{
    wall()
    if(w>1.82)panel(m,0,low,.008,w,base+.717-low,zocalo,M.plaster)
    if(w>3.105)m.box(0,b.height-.068,.012,w,.136,.096,0xcac0b1,M.metal)
    if(real && i===10){
      patio(m,w,base,detalle)
      return
    }
    if(i!==frente){
      if(real && (i===0 || i===2 || i===12)){
        for(let j=0;j<3;j++)hueco(m,i===0?w*.293:-w*.285,2.073+j*3.088,.904,1.61,8+j*2,detalle)
      }
      return
    }
    // El portal corresponde al número 23. La calle baja casi un metro
    // hacia el Ancla mientras dinteles y antepechos mantienen la cota.
    const puerta=real?8.451:0
    const y=city.land.base(...offset([x,z],puerta,0,yaw))-city.land.base(b.cx,b.cz)
    acceso(m,puerta,y,real?3.919:3.553,detalle,real)
    if(!real){
      for(const s of [-1,1])for(const x of [3.272,4.99])hueco(m,s*x,1.067,1.134,1.929,9,detalle)
      return
    }
    for(let piso=0;piso<3;piso++){
      const suelo=y+piso*3.082,alto=2.107
      for(let j=0;j<2;j++)for(let k=0;k<5;k++){
        const u=-16.304+j*11.024+k*2.087
        hueco(m,u,suelo+.652,1.347,alto,8+3*piso,detalle)
        if(detalle && piso<2){
          panel(m,u,suelo+2.936,.029,1.325,.656,0xdedbd2,M.plaster)
          panel(m,u,suelo+2.957,.038,1.282,.612,0xf5f2e9,M.exposed)
        }
      }
      if(piso)for(let j=0;j<4;j++)hueco(m,puerta+(j-1.5)*.972,suelo+.657,.969,alto,9+3*piso,detalle)
      for(let j=0;j<4;j++)hueco(m,12.342+j*1.487,suelo+1.031,.917,1.568,7+2*piso,detalle)
    }
    panel(m,11.081,y+.464,.046,.631,b.height-y-.483,roble,M.metal)
    if(detalle)for(let i=0;i<5;i++)panel(m,10.854+i*.115,y+.447,.058,.066,b.height-y-.467,rojo,M.metal)
  },b.height,0xd3c6b5)
}

export function socorro(city){
  const b=edificio(city,{nombre:'',real:[-1004.92,93.835,1],local:[-1004.821,97.489,0],dibuja:colegio})
  if(!b)return
  const real=city.survey
  vistaBarrio(city,'La Chanca',{key:'Socorro',description:'Biblioteca del centro La Chanca · Pescadería',
    access:real?p(12.328,-23.361):p(9.628,-5.488),
    face:real?p(8.138,-11.234):p(5.147,1.793),pitch:real?-.177:-.063,hour:11.314,
    carAccess:real?p(10.773,6.374):p(-8.778,-10.851)})
}
