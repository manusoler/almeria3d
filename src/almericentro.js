import { escaparatesAlmericentro } from './almericentro-tiendas.js'
import { casaSevilla } from './casa-sevilla.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { contorno, paño } from './levante-arquitectura.js'
import { distance, offset, pose } from './math.js'
import { M } from './mesh.js'
import { lateralesPaso, tramosCerrados } from './pasajes.js'
import { volumenConPaso } from './porticos.js'
import { paving, ribbon, surface } from './suelo.js'
import { drawFronts } from './tiendas.js'
import { ventana } from './ventanas.js'
import { vistaBarrio } from './vistas-barrio.js'

const crema=0xfff0d7,arena=0xdec7af,aluminio=0xf5ebde,oscuro=0x3f4543
const menta=0x70aa94,vidrio=0x415764,verde=0x21544f
const lados=[-1,1]
const fondos=[[M.showcase,3],[M.workshops,0],[M.showcase,1],[M.services,1],
  [M.showcase,2],[M.grocers,0],[M.workshops,3],[M.showcase,0]]

function fondo(m,u,v,z,w,h,serie){
  const [mat,fila]=fondos[serie%fondos.length],t=fila*.25
  const margen=Math.max(.021,.5-w/14)
  paño(m,u,v,z,w,h,0xe8dfce,mat,[margen,t+.007,1-margen,t+.242])
}

// La cara interior mira al patio. Las bandas de color continúan por
// encima de los tres pasajes. En la calle se alternan los miradores.
function viviendas(m,w,y,top,interior,detalle){
  const n=Math.max(1,Math.round(w/(interior?3.413:4.284))),d=w/n,h=(top-y-.316)/6
  for(let j=0;j<6;j++){
    const pie=y+h*j,tono=interior && j%3===0?menta:crema
    paño(m,0,pie+h/2,.016,w,h,tono)
    if(!interior)m.box(0,pie+.067,.214,w,.267,.592,arena,M.marble)
    else m.box(0,pie+.046,.039,w,.094,.164,aluminio,M.marble)
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*d,serie=3*i+5*j
      const vuelo=!interior && i%4!==1 && d>2.83
      const ancho=vuelo?d-.416:Math.min(d*.59,1.798)
      const alto=h*(vuelo?.641:.493),z=vuelo?.536:.061
      if(vuelo){
        m.box(u,pie+h/2,.233,d-.211,h,.535,crema,M.plaster)
        m.box(u,pie+.295,.516,d-.179,.474,.153,0xdbbc9e,M.ashlar)
      }
      const v=pie+h*.562
      ventana(m,u,v,z,ancho,alto,vuelo?aluminio:oscuro,vidrio,detalle,vuelo?4:2)
      if(!detalle)continue
      const caida=[.17,.43,.075,.94,.06,.24,.63][serie%7]*alto
      paño(m,u,v+(alto-caida)/2,z+.129,ancho-.094,caida,aluminio,M.shutter,[0,0,ancho*.5,caida*.873])
      if(vuelo && serie%5===1){
        const l=u-ancho*.5,r=l+ancho
        m.quad([l,v+.79,z+.202],[l,v+.34,z+.934],[r,v+.34,z+.934],[r,v+.79,z+.202],verde,M.cloth)
        paño(m,u,v+.281,z+.935,ancho,.144,verde,M.cloth)
      }
    }
  }
  m.box(0,top-.182,.129,w+.037,.349,.396,crema,M.marble)
}

// Rótulo de la galería visto desde la acera y nombre de la calle
// de salida visto desde el patio. Las dos jambas se leen del mismo
// recorte que utiliza el edificio para dejar libre la boca del paso.
function boca(m,b,p,i,w,y,nombre,calle,detalle){
  const tramos=tramosCerrados(b,p[i],p[(i+1)%p.length])
  if(tramos.length!==2)return
  const l=tramos[0][1]-w/2,r=tramos[1][0]-w/2,u=(l+r)/2
  for(const s of lados){
    const x=u+s*((r-l)/2+.096)
    m.box(x,y-1.955,.098,.218,4.004,.253,arena,M.marble)
    if(detalle)m.box(x,y-.687,.239,.116,.713,.097,0xffdea6,M.lamp)
  }
  m.box(u,y-.023,.482,r-l+.484,.189,1.114,arena,M.marble)
  m.box(u,y+.129,.972,r-l+.44,.673,.209,verde,M.metal)
  letters(m,calle?'Almericentro':nombre,[u,y+.132,1.094],[1,0],r-l+.122,calle?.538:.427,crema,null,M.backlit)
  if(detalle){
    m.box(u,y-.164,.461,r-l-.241,.051,.157,0xffedc5,M.lamp)
    for(const s of lados)m.box(u,y+.126+.303*s,1.078,r-l+.354,.031,.071,arena,M.metal)
  }
}

// Las mamparas laterales van a ras de las paredes recortadas. El
// hueco de paso mide 4,20 m y se mantiene libre en los tres brazos.
function mamparas(m,b,city,techo){
  lateralesPaso(b,(a,f)=>{
    const w=distance(a,f)
    if(w<2.2)return
    const n=Math.ceil(w/4.235)
    const giro=Math.atan2(f[1]-a[1],f[0]-a[0])
    m.at(pose(a[0],techo,a[1],giro),()=>{
      for(let j=0;j<n;j++){
        const d=w/n,x=(j+.5)*d,h=techo-city.land.base(...offset(a,x,0,giro))
        m.box(x,-h+.178,.044,d-.082,.296,.092,arena,M.marble)
        fondo(m,x,-(h+.275)*.5,.049,d-.158,h-.864,Math.abs(b.seed)+j+(giro>0?4:0))
        for(const u of [x-d/2+.059,x+d/2-.064,x-d*.155])
          m.box(u,-h/2,.081,.068,h,.093,oscuro,M.metal)
        m.box(x,-.532,.083,d,.076,.089,verde,M.metal)
        m.box(x-d*.19,1.173-h,.139,.033,.462,.072,aluminio,M.chrome)
      }
    })
  })
}

function vitrinas(m,l,r,base,y,detalle,serie){
  if(r-l<1.574 || y-base<2.034)return
  const n=Math.ceil((r-l)/4.856),d=(r-l)/n,h=y-base
  for(let j=0;j<n;j++){
    const u=l+(j+.5)*d,v=base+h*.441
    paño(m,u,v,.035,d-.181,h*.792,oscuro,M.metal)
    fondo(m,u,v,.053,d-.296,h*.792-.145,serie+j)
    if(detalle){
      m.box(u,y-.311,.074,d*.628,.058,.103,0xffe6be,M.lamp)
      m.box(u+d*.194,v,.088,.07,h*.778,.102,aluminio,M.metal)
      m.box(u,base+.186,.062,d-.14,.181,.14,arena,M.marble)
    }
  }
}

function bloque(calle,patio,nombre,exterior){
  return (m,b,city,detalle)=>{
    const y=city.land.base(b.cx,b.cz),p=contorno(b),techo=y+b.clearance
    volumenConPaso(m,b,city,detalle,crema,({i,w,low,wall})=>{
      wall()
      if(w>2.897 && (i===patio || exterior.includes(i)))
        viviendas(m,w,low,b.height,i===patio,detalle)
      if(i===calle || i===patio)boca(m,b,p,i,w,low,nombre,i===calle,detalle)
    },({i,l,r,top,w,base})=>{
      if(!exterior.includes(i) && i!==patio)return
      let x=l
      for(const row of b.facades?.get(i)||[]){
        if(row.l-w/2>=r)break
        vitrinas(m,x,row.l-w/2,base,top,detalle,row.id)
        x=Math.max(x,row.r-w/2)
      }
      vitrinas(m,x,r,base,top,detalle,i+Math.abs(b.seed))
    },0xd1a78c)
    if(detalle)mamparas(m,b,city,techo)
    for(const filas of b.facades.values())drawFronts(m,filas,city,y+b.height,techo,detalle)
    return true
  }
}

function lonjas({m,y,w,top,cota,detalle,i}){
  paño(m,0,(y+top)/2,0,w,top-y,crema)
  const n=Math.ceil(w/5.221),d=w/n
  for(let j=0;j<n;j++){
    const u=(j+.5-n/2)*d
    vitrinas(m,u-d/2,u+d/2,cota(u),top,detalle,i+3*j)
  }
  m.box(0,top-.072,.097,w+.047,.178,.276,i%2?crema:menta,M.marble)
}

function corredor(finca){
  const zocalo=finca(179.75,308.23),pisos=finca(179.53,306.41),opuesto=finca(198.2,299.5)
  if(zocalo?.plinth && pisos?.minHeight){
    ;(zocalo.frentesCentro??=[])[2]=lonjas
    zocalo.frentesCentro[3]=lonjas
    escaparatesAlmericentro(zocalo)
    const patio=({m,y,w,top,detalle})=>viviendas(m,w,y,top,true,detalle)
    ;(pisos.frentesCentro??=[])[6]=patio
    pisos.frentesCentro[7]=({m,y,w,top,detalle})=>viviendas(m,w,y,top,false,detalle)
  }
  if(opuesto)for(const i of [7,9])(opuesto.frentesCentro??=[])[i]=lonjas
  const esquina=finca(171.5,308.4)
  if(esquina)escaparatesAlmericentro(esquina)
}

// Coordenadas relativas al cruce de los tres ejes peatonales. La cara
// sur pierde casi dos metros de cota hasta la acera de General Tamayo.
function solado(site){
  const perfil=[[11.55,-29.58],[5.898,-17.554],[-3.211,-22.172],[-2.449,-2.698],
    [-16.135,-2.762],[-16.213,2.184],[-2.256,2.243],[-3.679,36.686],[2.256,36.897],
    [2.713,23.586],[3.612,4.217],[21.281,4.854],[21.049,-1.022],[5.332,-1.978],
    [4.625,-3.115],[10.78,-14.351],[10.108,-15.637],[16.071,-27.796]]
  paving(site,perfil,0xe3ddd1,M.tile,.028,2.427,[],1.193)
  surface(site,perfil,.028)
  for(const s of lados){
    const t=s*1.599
    for(const tramo of [
      [[1.168+t*.903,-2.493+t*.43],[13.235+t*.903,-27.563+t*.43]],
      [[-15.09,-.267+t],[-2.111,-.037+t]],[[t,2.206],[t-.776,36.367]]
    ])ribbon(site,tramo,.136,0x966d5c,M.marble,.054)
  }
  ribbon(site,[[-1.85,0],[0,-1.85],[1.85,0],[0,1.85]],.191,0x966d5c,M.marble,.063,true)
}

export function almericentro(world,finca){
  const {city}=world
  const acceso=(x,z)=>city.blocks.cell(x,z).find(b=>Math.hypot(b.cx-x,b.cz-z)<.15 &&
    !b.modelo && !b.modelled && b.facades && b.passages && b.clearance===3.1)
  const norte=acceso(182.09,260.18),sur=acceso(194.5,317.7),oeste=acceso(176.11,277.27)
  if(!norte || !sur || !oeste)return
  for(const b of [norte,sur,oeste]){
    b.clearance=b===sur?4.142:3.647
    escaparatesAlmericentro(b)
  }
  norte.modelo=bloque(0,3,'Rueda López',[0,1,2])
  sur.modelo=bloque(2,0,'General Tamayo',[2])
  oeste.modelo=bloque(0,2,'Marqués de Comillas',[0])
  corredor(finca)
  forecourt(world,[185.84,287.46,-.137532],solado,39,217)
  const entrada={carAccess:[192.745,253.864]}
  casaSevilla(world,finca,entrada)
  vistaBarrio(city,'Centro',{...entrada,key:'Almericentro',description:'Galería Almericentro',
    aliases:['Almericentro','Galería comercial Almericentro','Pasaje Almericentro'],
    access:[184.523,286.896],face:[193.346,280.112],pitch:-.105,hour:12.76})
}
