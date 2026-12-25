import { letters } from './lettering.js'
import { distance, pose } from './math.js'
import { M } from './mesh.js'
import { drawFronts } from './tiendas.js'

export const ejeEgo=[415,901.3,.438]
const blanco=0xf5f2eb,rojo=0xab2b32,acero=0x51616a,vidrio=0x30516b

// Las diez pistas ocupan las dos alas de la L. Sólo se ven completas
// desde arriba. Las redes y las líneas se reservan al nivel próximo.
function pista(m,x,z,w,detalle){
  m.at(pose(x,0,z),()=>{
    m.floor(0,.039,0,w,20,0x3569a4,M.plaster)
    if(detalle){
      m.floor(0,.061,0,.053,14,blanco,M.stripe)
      m.box(0,.943,0,w,.063,.078,blanco,M.metal)
      for(let j=1;j<=6;j++){
        const h=j*.136
        m.quad([-w/2,h,0],[w/2,h,0],[w/2,h+.019,0],[-w/2,h+.019,0],acero,M.cloth)
      }
    }
    for(const s of [-1,1]){
      m.box(0,4.01,s*10,w,.104,.094,rojo,M.metal)
      m.box(w*s*.5,3.124,0,.084,.085,20,acero,M.metal)
      if(!detalle)continue
      m.floor(0,.061,s*6.96,w,.052,blanco,M.stripe)
      m.box(0,.368,s*10,w,.732,.095,rojo,M.metal)
      for(let j=-2;j<=2;j++){
        const u=j*w/5
        m.box(u,2,s*10,.073,4,.083,acero,M.metal)
        m.box(s*w/2,j===0?1.56:2,j*5,.085,j===0?3.12:4,.091,rojo,M.metal)
      }
    }
  })
}

function azotea(m,detalle){
  for(const x of [-103.451,-92.263])for(const z of [-38.983,-13.698,8.739])pista(m,x,z,10,detalle)
  for(const [x,w] of [[-83.115,6],[-51.713,6],[-42.676,10],[-31.093,10]])pista(m,x,-39.275,w,detalle)
  // Pista polideportiva y casetón de acceso de la avenida.
  m.box(-67.317,1.987,-40.612,15.123,4.016,13.037,blanco,M.plaster,false)
  m.box(-67.317,4.023,-40.612,15.562,.175,13.512,acero,M.metal)
  m.box(-66.199,.857,7.362,28.516,1.788,46.275,0xe9e4d7,M.plaster,false)
  m.floor(-1.72,.045,-39.222,40,19.94,0x5084a3,M.plaster)
  if(!detalle)return
  for(const s of [-1,1]){
    m.floor(-1.72,.071,-39.222+s*9.367,39.11,.087,blanco,M.stripe)
    m.floor(-1.72+19.5*s,.071,-39.222,.088,18.761,blanco,M.stripe)
    m.box(-1.72+19.5*s,2.079,-39.222,.119,.113,3.21,rojo,M.metal)
    for(const t of [-1,1])m.box(-1.72+19.5*s,1.053,-39.222+1.556*t,.124,2.106,.102,blanco,M.metal)
  }
  m.floor(-1.72,.073,-39.222,.087,18.702,blanco,M.stripe)
  for(let i=0;i<5;i++){
    const z=-17.773+9.663*i
    m.box(-38.067,1.167,z,5.723,2.483,5.475,blanco,M.metal,false)
    m.post(-38.067,2.413,z,.151,1.862,acero,M.metal,10)
  }
}

function nombre(m,x,y){
  letters(m,'EGO',[x,y,.296],[1,0],6.421,2.038,rojo)
  letters(m,'SPORT CENTER',[x,y-.937,.296],[1,0],6.833,.627,acero)
}

function frente(m,b,i,w,top,detalle){
  const y=top-3.612
  // Hormigón blanco con bandas de vidrio de altura y longitud variables.
  m.box(w*.5,top-.037,.055,w,.165,.253,0xdddeda,M.metal,false)
  if(w<6)return
  if(i===8){
    m.box(w*.5,top-1.698,.077,w-.473,2.776,.152,vidrio,M.glass)
    if(detalle){
      for(let j=1;j<24;j++)m.box(w*j/24,top-1.698,.167,.095,2.848,.093,blanco,M.metal)
      m.box(w*.5,6.693,.08,4.27,3.476,.127,acero,M.metal)
      m.box(w*.5,6.693,.156,.118,3.476,.107,blanco,M.metal)
    }
    return
  }
  const n=Math.max(1,Math.floor(w/11.313)),paso=w/n
  for(let j=0;j<n;j++){
    const u=(j+.5)*paso
    const rotulo=(i===12 && j===0)||(i===11 && j===n-1)||(i===9 && j===1)
    if(rotulo)nombre(m,u,top-1.358)
    else for(const s of [-1,1]){
      const yc=top-1.793+s*.565+(j%3-1)*.31
      const h=(i+j)%4===1?.977:.654
      m.box(u,yc,.053,paso-.248,h,.123,vidrio,M.glass)
      if(detalle)for(let k=-2;k<=2;k++)m.box(u+paso*k/5,yc,.129,.072,h,.079,acero,M.metal)
    }
    if(!detalle)continue
    for(const v of [u-paso*.5,u])m.box(v,top-1.763,.017,.021,3.439,.042,0xbbbeb9,M.metal)
    if(b.facades?.has(i) || i===7)continue
    const bajo=i===5 || i===4?2.77:4.71
    m.box(u,(bajo+y)*.5,.073,paso-.381,y-bajo,.187,vidrio,M.glass)
    for(let k=-2;k<=2;k++)m.box(u+paso*k/5,(bajo+y)*.5,.174,.098,y-bajo,.084,acero,M.metal)
  }
  if(detalle){
    for(let j=1;j<=3;j++)m.box(w*.5,top-j*1.173,.022,w,.021,.036,0xc0c0b9,M.metal)
    m.box(w*.5,y,.093,w,.155,.325,blanco,M.metal)
  }
}

// Se reutilizan la huella, la altura y el local comercial de Ángel Jover.
export function centroEgo(m,b,city,detalle){
  const top=city.land.base(b.cx,b.cz)+b.height
  const pts=b.outer
  for(let i=0;i<pts.length;i++){
    const a=pts[i],c=pts[(i+1)%pts.length],w=distance(a,c)
    const ang=Math.atan2(c[1]-a[1],c[0]-a[0])
    m.at(pose(a[0],0,a[1],ang),()=>{
      m.quad([0,1.268,0],[w,1.268,0],[w,top,0],[0,top,0],blanco,M.plaster,[0,0,w/4,2.844])
      frente(m,b,i,w,top,detalle)
    })
    const filas=b.facades?.get(i)
    if(filas)drawFronts(m,filas,city,top,top-3.612,detalle)
  }
  m.polygon(pts,top,0xbab9b6,M.rooftop)
  m.at(pose(ejeEgo[0],top,ejeEgo[1],ejeEgo[2]),()=>azotea(m,detalle))
  return true
}
