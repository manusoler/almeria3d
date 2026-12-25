import { M, tint } from './mesh.js'
import { pose } from './math.js'
import { contorno, volumen } from './levante-arquitectura.js'
import { flatRoof } from './azoteas.js'
import { drawFronts } from './tiendas.js'
import { panel } from './viviendas.js'

const cal=0xfff7df,dintel=0xd4c4a8,pavon=0x304244,zocalo=0x898077
const reflejos=[0x3c5056,0x40525e,0x596a70,0x54676b,0x48515a,0x726963]
const vidrio=k=>reflejos[k%reflejos.length]

// Puertas y cierres de los tramos sin comercio. Los portales de Catastro y
// los escaparates ocupan sus intervalos reales, incluidos los de las esquinas.
function portal(m,x,w,alto,detalle){
  const anchura=Math.min(w-.22,2.127)
  panel(m,x,-.036,.016,w,alto-.026,0xbfb5a4,M.ashlar,[0,0,w/2.6,alto/2.6])
  panel(m,x,.014,.032,anchura,alto-.38,pavon,M.metal)
  if(!detalle)return
  const hoja=(anchura-.24)*.5
  for(const s of [-1,1]){
    const u=x+s*(hoja*.5+.023)
    panel(m,u,.187,.052,hoja-.059,1.936,0x445556,M.window)
    panel(m,u,2.207,.052,hoja-.059,alto-2.675,0x5b6863,M.window)
    panel(m,u,.167,.062,.032,1.999,dintel,M.metal)
    for(const y of [.182,1.837])panel(m,u,y,.064,hoja,.047,dintel,M.metal)
    m.box(x+s*.115,1.084,.109,.037,.522,.072,0xd5b16b,M.metal)
  }
  m.box(x,alto-.314,.13,anchura+.17,.171,.312,dintel,M.marble)
  m.box(x,alto-.217,.129,anchura+.283,.058,.461,cal,M.marble)
  m.box(x,0,.065,anchura+.138,.152,.191,dintel,M.marble)
  if(w>anchura+.58){
    const u=x+(w+anchura)*.25
    panel(m,u,1.241,.077,.213,.412,pavon,M.metal)
    for(let i=0;i<4;i++)panel(m,u,1.293+i*.072,.09,.122,.021,cal,M.metal)
  }
}

function tramo(m,l,r,y,nivel,detalle,puerta){
  const ancho=r-l
  if(ancho<1.6)return
  const alto=nivel-y
  if(alto<2.16)return
  if(!detalle){
    panel(m,(l+r)/2,y-.277,.024,ancho-.319,alto-.104,0x939e9b,M.shutter,[0,0,ancho/3,alto])
    return
  }
  const n=Math.max(1,Math.round(ancho/3.827)),paso=ancho/n
  for(let i=0;i<n;i++){
    const x=l+(i+.5)*paso
    if(puerta && i===Math.floor(n/2) && alto>2.716){
      m.at(pose(0,y,0),()=>portal(m,x,paso,alto,detalle))
      continue
    }
    const w=paso-.438,h=alto-.46
    panel(m,x,y-.219,.014,w,h+.288,0x5e6261,M.metal)
    if(i%2===0 && w>2.8){
      panel(m,x,y-.211,.031,w-.161,1.094,0xd7bda2,M.ashlar,[0,0,w/2.5,.414])
      panel(m,x,y+.884,.036,w-.161,h-.868,0x4f6166,M.window)
      if(detalle){
        panel(m,x,y+.757,.053,w,.113,dintel,M.marble)
        const n=Math.floor(w/.219)
        for(let j=1;j<n;j++)panel(m,x+w*(j/n-.5),y+.86,.052,.03,h-.823,pavon,M.metal)
        for(const v of [.948,h-.101])panel(m,x,y+v,.065,w,.045,pavon,M.metal)
      }
      continue
    }
    panel(m,x,y-.172,.029,w-.153,h+.178,i%3?0xb7b9b2:0x9ca9a6,M.shutter,[0,0,w,h])
    if(detalle){
      panel(m,x,nivel-.394,.03,w,.257,pavon,M.metal)
      for(let j=0;j<3;j++)panel(m,x,nivel-.198-j*.064,.051,w,.029,zocalo,M.metal)
      panel(m,x,y+.062,.047,w,.082,pavon,M.metal)
      panel(m,x,y+.315,.052,.171,.114,pavon,M.metal)
    }
  }
}

export function portales(m,b,i,w,y,nivel,detalle,local,puerta=w>6.427){
  const frentes=b.facades?.get(i)
  if(!frentes && local){
    const a=Math.min(w-.46,Math.max(4.626,Math.min(w*.527,8.74)))
    const x=.5*(a-w)+.184
    m.at(pose(x,y,0),()=>local.modelo(m,local,a,nivel-y-.061,detalle))
    tramo(m,x+a/2,w/2,y,nivel,detalle,true)
    return
  }
  if(!frentes){
    tramo(m,-w/2,w/2,y,nivel,detalle,puerta)
    return
  }
  let l=0
  for(const t of frentes){
    tramo(m,l-w/2,t.l-w/2,y,nivel,detalle,false)
    l=t.r
  }
  tramo(m,l-w/2,w/2,y,nivel,detalle,false)
}

export function vivienda(m,b,city,detalle,piedra,tono,cuerpo){
  const cota=city.land.base(b.cx,b.cz),h=b.height
  const n=Math.max(1,(b.levels||Math.round(h/3.269))-1)
  const nivel=Math.min(3.728,h/(n+1)+.492)
  volumen(m,b,city,piedra,paño=>{
    const {w,low,wall}=paño
    wall(-w/2,w/2,low,nivel)
    cuerpo({...paño,nivel,h,n,paso:(h-nivel)/n,k:Math.abs(b.seed+17*paño.i)})
  })
  for(const rows of b.facades?.values()||[])drawFronts(m,rows,city,cota+h,cota+nivel,detalle)
  flatRoof(m,b,city,[contorno(b),...b.holes||[]],cota+h,tono,cal,false,detalle)
  return true
}

export function hueco(m,x,y,w,h,k,detalle,z=.058){
  panel(m,x,y,z,w,h,vidrio(k),M.window)
  if(!detalle)return
  panel(m,x,y+.016,z+.014,.049,h,cal,M.metal)
  panel(m,x,y-.061,z+.031,w+.113,.076,dintel,M.marble)
  for(const s of [-1,1])panel(m,x+.5*w*s,y,z+.016,.055,h,cal,M.metal)
  const d=[.062,.288,.697,.145,.816,.407,.104,.963][(k>>3)%8]*h
  panel(m,x,y+h-d,z+.026,w,d,k%7?cal:0xd9d3c4,M.shutter,[0,0,w,d])
  panel(m,x,y+h-d-.028,z+.041,w,.04,zocalo,M.metal)
}

// Terrazas con el antepecho achaflanado. La losa y las dos caras laterales
// dan continuidad a la galería vista de perfil desde la acera.
export function terraza(m,x,y,w,h,k,color){
  const vuelo=.977
  panel(m,x,y+.047,.024,w,h-.113,tint(color,.44),M.plaster)
  const r=w*.5,t=Math.min(.459,r*.227),borde=vuelo-.313
  const puntos=[[-r,.016],[-r,borde],[t-r,vuelo],[r-t,vuelo],[r,borde],[r,.016]]
  const cerrada=k%7<2,toldo=k%9===4 || k%9===7
  hueco(m,x,y+.13,w*.638,h*.742,k,true)
  const ancho=2.16
  const medio=w-2*t
  for(let i=0;i<5;i++){
    const [u,v]=puntos[i],[a,b]=puntos[i+1]
    const q=(p,z,dy)=>[x+p,y+dy,z]
    const franja=(dy,alto,c,mat)=>m.quad(q(u,v,dy),q(a,b,dy),q(a,b,dy+alto),q(u,v,dy+alto),c,mat)
    m.tri(q(0,.01,0),q(u,v,0),q(a,b,0),dintel,M.marble)
    m.tri(q(0,.01,-.12),q(a,b,-.12),q(u,v,-.12),0xc9bba8,M.plaster)
    franja(-.12,.213,cal,M.plaster)
    franja(.092,.481,color,M.plaster)
    franja(.573,.132,cal,M.marble)
    if(cerrada)franja(.705,ancho,vidrio(k+1),M.window)
  }
  for(const s of [-1,1])m.box(x+s*(r-t),y+h*.5,vuelo,.096,h,.104,cal,M.metal)
  if(cerrada){
    for(const j of [-1,0,1])panel(m,x+medio*j*.25,y+.705,vuelo+.017,.058,ancho,cal,M.metal)
    panel(m,x,y+.802,vuelo+.022,medio,.083,cal,M.metal)
    panel(m,x,y+h-.213,vuelo+.021,medio,.24,cal,M.metal)
  }else{
    m.box(x,y+.972,vuelo,medio,.054,.056,pavon,M.metal)
    for(const s of [-1,0,1])panel(m,x+s*medio*.351,y+.693,vuelo,.044,.282,pavon,M.metal)
    if(toldo){
      const a=medio/2
      const color=k%2?0x397066:0xc9a76b
      m.quad([x-a,y+h-.848,vuelo+.109],[x+a,y+h-.848,vuelo+.109],
        [x+a,y+h-.06,.106],[x-a,y+h-.06,.106],color,M.cloth)
      panel(m,x,y+h-.995,vuelo+.109,medio,.151,color,M.cloth)
      panel(m,x,y+h-.953,vuelo+.119,medio,.021,cal,M.cloth)
    }
  }
}
