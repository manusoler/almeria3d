import { M, tint } from './mesh.js'
import { offset } from './math.js'
import { linen } from './brisa.js'
import { contorno, volumen } from './levante-arquitectura.js'
import { elevationUV } from './balcones.js'
import { panel } from './viviendas.js'

const piel=0xf9cb9f,teja=0xbc5733,hierro=0x323336,cal=0xf3ecd8
const persianas=[0xefe9d4,0xfff8ea,0xacc5be,0x9caab2,0xd4c3a9]
const ropa=[0x265892,0xf7eced,0xecc85b,0x923c57,0x79c6c1,0x423e53,0xffdaa4]

// Las cumbreras giran en los dos torreones curvos de las escaleras.
// Cada faldón termina en la arista de su propia parcela.
function cumbrera(oeste,i){
  if(oeste){
    if(i===0 || i===23)return [6.127,23.744]
    if(i===1 || i===2)return [3.667,23.744]
    if(i<9 || i===22)return [-18.04,23.744]
    if(i<17 || i===21)return [-18.04,-27.317]
    return [i<19?3.546:6.113,-27.317]
  }
  if(i<4)return [18.466,22.608]
  if(i<8)return [18.466,-26.387]
  if(i<10)return [18.466,-22.913]
  if(i<14)return [18.466,-3.368]
  if(i<20)return [18.466,1.235]
  return [18.466,19.614]
}

function tejado(m,b,y,oeste,detalle){
  const pts=contorno(b),p=([x,z],h)=>[x,y+h,z]
  const e=pts.map(q=>p(q,b.alero))
  const r=pts.map((_,i)=>p(offset([-1067,68],...cumbrera(oeste,i),.325),b.height))
  for(let i=0;i<pts.length;i++){
    const j=(i+1)%pts.length
    const a=e[i],c=e[j],u=r[i],v=r[j],w=Math.hypot(c[0]-a[0],c[2]-a[2])
    if(v[0]===u[0] && v[2]===u[2])m.tri(a,c,u,teja,M.brick)
    else m.quad(a,c,v,u,teja,M.tile,[0,0,w/1.717,2.073])
    if(detalle && w>3)m.tube(a,c,.086,.086,0x753f32,M.plaster,5,false)
  }
}

function ventana(m,x,y,w,k,reja){
  panel(m,x,y-.045,.016,w+.092,1.435,0x53463f)
  panel(m,x,y,.029,w,1.35,k%3?0x394550:0x585352,M.window)
  const h=k%8===1?1.363:.113+.189*(k%5)
  panel(m,x,y+1.35-h,.043,w,h,persianas[k%5],M.shutter,[0,0,w,h])
  if(reja){
    panel(m,x,y,.094,w,1.325,hierro,M.rail,[0,0,w,1])
    for(const dy of [.177,1.084])panel(m,x,y+dy,.11,w,.038,hierro)
  }else panel(m,x,y-.082,.068,w+.137,.081,cal,M.marble)
}

function puerta(m,x,y,k){
  const hoja=[0x794b36,0x6a8083,0xeee7d7,0x996c49,0x444c4c][k%5]
  panel(m,x,y-.143,.027,1.047,2.387,0x493a36)
  panel(m,x,y-.051,.041,.938,2.219,hoja,k%2?M.metal:M.iroko)
  panel(m,x,y+1.566,.058,.756,.418,k%2?0x444846:tint(hoja,.815),M.window)
  panel(m,x+.318,y+1.083,.062,.123,.052,0xf2bc64,M.metal)
}

function tendal(m,x,y,k){
  const z=1.327,n=2+k%3
  for(let j=0;j<n;j++){
    const c=ropa[(k+j*3)%ropa.length],h=.393+.114*((k+j)%5)
    const u=x+(j-n*.5)*2.381/n,w=2.23/n
    const t=y+1.013-.042*Math.sin(Math.PI*(j+.5)/n)
    m.quad([u,t,z],[u+w,t,z],[u+w,t-.012,1.118],[u,t-.012,1.118],c,M.cloth)
    linen(m,[u,t,z],[u+w,t,z],h,c)
  }
}

function galeria(m,w,base,alto,n,casas,i,detalle){
  const paso=(alto-base)/n,tramo=(w-.346)/casas
  if(!detalle)panel(m,0,base,.024,w-.227,alto-base,piel,M.veranda,elevationUV(M.veranda,w,n,i))
  for(let piso=0;piso<n;piso++){
    const y=base+piso*paso
    if(piso>0){
      panel(m,0,y-.211,1.244,w,.207,hierro,M.metal)
      panel(m,0,y+.942,1.219,w,.051,hierro,M.metal)
      if(detalle){
        m.box(0,y-.096,.614,w,.191,1.225,0xa9a297,M.exposed)
        panel(m,0,y,1.213,w,.943,hierro,M.rail,[0,0,w,1])
        for(let j=0;j<=casas;j++){
          const x=(j-casas*.5)*tramo
          m.box(x,y-.176,.619,.083,.192,1.243,hierro,M.metal)
          m.box(x,y+paso*.5-.089,1.217,.088,paso,.09,hierro,M.metal)
        }
      }
    }
    if(!detalle)continue
    for(let j=0;j<casas;j++){
      const k=i*91+piso*23+j*7,x=tramo*(j+.5-casas*.5)
      const fuera=piso===0 && (i===2 && !j || i===16 && j===casas-1)
      if(fuera)ventana(m,x,y+.725,.967,k,true)
      else puerta(m,x,y,k)
      for(const s of [-1,1])ventana(m,x+s*tramo*.315,y+.853,.907,k+s,piso===0 || k%4===0)
      if(piso>0 && k%5<2)tendal(m,x,y,k)
    }
  }
}

function calle(m,w,base,top,i,detalle){
  const n=Math.max(2,Math.round((top-base)/3.182)),paso=(top-base)/n
  if(!detalle){
    panel(m,0,base,.015,w-.288,top-base,piel,M.lime,elevationUV(M.lime,w,n,i))
    return
  }
  const vanos=Math.max(1,Math.floor(w/2.472))
  for(let j=0;j<vanos;j++)for(let k=0;k<n;k++){
    const x=w*((j+.5)/vanos-.5)
    ventana(m,x,base+(k+.324)*paso,1.12,137*i+23*j+k,k===0)
  }
}

export function corrala(nivel,oeste){
  return (m,b,city,detalle)=>{
    const y=city.land.base(b.cx,b.cz),top=b.alero??b.height
    volumen(m,b,city,piel,({i,w,base,low,wall})=>{
      wall()
      if(w>3.126){
        panel(m,0,low,.007,w,base+.541-low,0xd29974,M.plaster)
        panel(m,0,top-.153,.038,w,.147,hierro,M.metal)
      }
      if(oeste && [2,8,16].includes(i))galeria(m,w,nivel-y,top,4,i===8?8:3,i,detalle)
      else if(!oeste && (i===9 || i===19))galeria(m,w,base,top,5,5,i,detalle)
      else if(oeste?i===6 || i===12:i===14){
        const n=oeste?4:5
        for(let j=0;j<n;j++)panel(m,0,base+(j+.312)*(top-base)/n,.014,w*.812,1.411,0x624536,M.window)
      }else if(w>4.255)calle(m,w,base,top,i,detalle)
    },top,teja)
    if(b.alero)tejado(m,b,y,oeste,detalle)
    return true
  }
}
