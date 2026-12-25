import { M, tint } from './mesh.js'
import { offset, pose, TAU } from './math.js'
import { arco, cuarterones, frente, libre, maceta, parcela, reja, volumen } from './levante-arquitectura.js'
import { arcadeTop } from './architecture.js'
import { forecourt } from './forecourt.js'
import { panel, windowFrame } from './viviendas.js'
import { letters } from './lettering.js'
import { vistaBarrio } from './vistas-barrio.js'
import { settleGarden } from './suelo.js'

const cal=0xffedd4,arena=0xefd1a5,ochavo=0xd4b689,barro=0xaa6645,hierro=0x393e3d

function ojo(m,x,y,z,r,c,h=0){
  const pt=i=>[x+Math.cos(i*Math.PI/12)*r,y+Math.sin(i*Math.PI/12)*r,z]
  for(let i=0;i<12;i++)m.tri([x,y,z],pt(i),pt(i+1),c,M.plaster)
  if(h)panel(m,x,y-h,z,r*2,h,c,M.plaster)
}

function dintel(m,x,y,z,w,c){
  const a=[x-w/2,y,z],b=[x+w/2,y,z],p=[x,y+.225*w,z]
  m.tri(a,b,p,c,M.plaster)
  m.tube(a,p,.118,.111,cal,M.marble,6)
  m.tube(b,p,.118,.111,cal,M.marble,6)
  m.box(x,y,z-.063,w+.291,.156,.419,cal,M.marble)
}

function pilastra(m,x,y,h,v,w=.477){
  m.box(x,y+h/2,v,w,h,.211,cal,M.plaster)
  m.box(x,y+h/2,v+.12,w*.623,h-.226,.068,0xf5dfc2,M.plaster)
  for(const [dy,width] of [[.23,1.292],[h-.267,1.192],[h-.081,1.432]]){
    m.box(x,y+dy,v+.066,w*width,.184,.324,ochavo,M.marble)
    m.box(x,y+dy+.092,v+.062,w*width+.044,.071,.392,cal,M.marble)
  }
}

function ventana(m,x,y,r,h,detail,z=.066,c=cal){
  ojo(m,x,y+h,z,r,0x423e38,h)
  arco(m,x,y+h,z+.074,r,.139,c,detail?14:7)
  for(const s of [-1,1])m.box(x+s*(r+.069),y+h/2,z+.041,.137,h,.168,c,M.plaster)
  m.box(x,y-.058,z+.082,2*r+.422,.108,.188,ochavo,M.marble)
  if(detail){
    panel(m,x,y+.082,z+.017,2*r-.148,h-.116,0x5c6460,M.window)
    panel(m,x,y+.049,z+.038,.061,h+r-.095,0x383c3b,M.metal)
    for(const s of [-1,1])m.tube([x,y+h,z+.059],[x+s*r*.69,y+h+r*.677,z+.059],.022,.022,0x64513d,M.iroko,5)
  }
}

function entrada(m,x,ancho,detail,principal){
  const c=principal?barro:cal
  if(principal){
    for(const s of [-1,1])panel(m,x+2.124*s,-.268,.038,.961,8.793,barro,M.brick,[0,0,.526,3.8])
  }
  cuarterones(m,x,-.216,.061,2*ancho,4.267,0x684733,detail)
  ojo(m,x,4.041,.118,ancho,0x4c3b30)
  arco(m,x,4.035,.166,ancho,.311,c)
  arco(m,x,4.032,.178,ancho+.284,.114,ochavo)
  for(const s of [-1,1])pilastra(m,x+s*(ancho+.356),-.236,4.286,.162,.52)
  dintel(m,x,6.097,.369,5.651,principal?0xe1b783:arena)
  m.box(x,4.052,.137,2*ancho,.141,.233,0x513530,M.iroko)
  if(!detail)return
  for(let i=1;i<=9;i++)m.tube([x,4.08,.132],[x+ancho*Math.cos(i*Math.PI/10),4.061+ancho*Math.sin(i*Math.PI/10),.132],
    .027,.027,0x83624a,M.iroko,5)
  m.ellipsoid(x,6.614,.417,.235,.278,.091,cal,M.marble,10,5)
}

function galeria(m,x,w,detail,n){
  for(const y of [4.381,8.623,12.827])m.box(x,y,.086,w,.18,.246,cal,M.plaster)
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    panel(m,u,.751,.053,1.417,2.978,cal,M.plaster)
    panel(m,u,.841,.069,1.229,2.817,0x353639,M.window)
    panel(m,u,5.011,.036,1.611,2.776,cal,M.plaster)
    panel(m,u,5.094,.069,1.412,2.591,0x55514a,M.shutter,[0,0,1.412,2.591])
    if(detail){
      reja(m,u,2.249,.106,1.237,2.808,hierro)
      m.box(u,7.819,.127,2.11,.138,.336,ochavo,M.marble)
      arco(m,u,7.899,.072,.296,.107,cal,8)
    }
    for(const s of [-1,1])ventana(m,u+s*.603,9.28,.421,1.903,detail)
  }
}

// Portada antigua de Jesús de Perceval. La cornisa une los cuerpos
// laterales con el frontón a través de dos volutas molduradas.
function franciscanos(m,detail){
  galeria(m,-7.943,12.036,detail,4)
  ventana(m,11.386,1.714,.643,3.221,detail)
  ventana(m,11.386,7.615,.67,2.978,detail)
  for(const s of [-1,1])pilastra(m,11.386+s*2.091,-.168,13.053,.052,.283)
  for(const y of [5.909,6.158,11.882])m.box(11.386,y,.117,4.812,.153,.232,cal,M.plaster)
  m.at(pose(3.094,0,.014,0),()=>{
    entrada(m,0,1.536,detail,false)
    for(const s of [-1,1]){
      pilastra(m,s*4.631,-.373,11.774,.094)
      pilastra(m,s*2.82,-.239,12.263,.084,.307)
      ventana(m,s*3.721,1.162,.394,2.689,detail)
      ventana(m,s*3.721,7.046,.478,2.838,detail)
      ventana(m,s*1.936,7.216,.437,3.192,detail)
    }
    ventana(m,0,7.656,.751,2.84,detail)
    arco(m,0,10.493,.253,1.116,.152,cal)
    dintel(m,0,12.776,.208,7.328,arena)
    for(const s of [-1,1]){
      const p=i=>{
        const a=i/25*TAU*1.329,r=.69-.022*i
        return [s*(4.063-r*Math.cos(a)),12.166+r*Math.sin(a),.229]
      }
      m.tube([s*3.16,12.893,.229],p(0),.132,.128,cal,M.marble,7)
      for(let j=0;j<25;j++)m.tube(p(j),p(j+1),.101,.101,cal,M.marble,6,false)
    }
  })
}

function azulejo(m,x){
  m.box(x,2.714,.188,2.628,3.356,.142,0x766342,M.marble)
  panel(m,x,1.122,.286,2.401,3.159,cal,M.marble)
  for(const s of [-1,1]){
    panel(m,x+1.068*s,1.226,.303,.072,2.882,0x25708b)
    m.box(x+1.337*s,2.757,.238,.149,3.391,.304,ochavo,M.marble)
  }
  m.ellipsoid(x,2.936,.313,.793,1.104,.029,0x507894,M.plaster,18,8)
  m.ellipsoid(x,3.471,.353,.296,.303,.029,0xffdb8a,M.plaster,12,6)
  m.tri([x-.496,2.222,.368],[x+.491,2.216,.368],[x,3.523,.368],cal,M.plaster)
  letters(m,'INMACULADA',[x,1.577,.347],[1,0],1.847,.258,0x1d4f75)
  for(const s of [-1,1])m.box(x+s*1.011,4.337,.422,.167,.249,.747,barro,M.iroko)
  for(let j=-9;j<=9;j++)m.tube([x+.166*j,4.428,.898],[x+.166*j,4.731,.064],.091,.091,barro,M.plaster,7)
}

function torre(m,detail){
  const w=4.783,ladrillo=0xf5dfcc
  m.box(0,14.134,0,w,2.935,w,arena,M.plaster)
  for(const [y,h,r,c] of [[13.53,.217,4.978,cal],[14.876,.197,5.084,ochavo],[15.046,.213,5.342,cal],
    [19.489,.174,4.926,ochavo],[19.619,.145,5.098,cal],[19.751,.104,5.239,ochavo]]){
    m.box(0,y,0,r,h,r,c,M.marble)
  }
  m.at(pose(0,0,0,Math.PI/4),()=>m.post(0,19.798,0,1.129,3.531,barro,M.brick,4,.871))
  m.box(0,15.567,0,w,.927,w,ladrillo,M.brick)
  for(let i=0;i<4;i++)m.at(pose(0,0,0,i*Math.PI/2),()=>{
    for(const s of [-1,1]){
      m.box(1.643*s,17.274,2.178,1.458,3.219,.403,ladrillo,M.brick)
      m.box(.987*s,16.912,2.376,.204,2.144,.226,cal,M.marble)
    }
    arcadeTop(m,0,17.763,2.374,.893,19.483,.372,.171,0xcc916f,cal,14)
    panel(m,0,18.922,2.372,w,.497,ladrillo,M.brick)
    if(detail)for(let k=-8;k<=8;k++)m.box(k*.281,19.268,2.424,.117,.154,.191,cal,M.marble)
  })
  for(const s of [-1,1]){
    m.post(s*.39,16.628,s*.94,.584,.473,0x765d39,M.metal,13,.22)
    m.post(s*.39,16.538,s*.94,.14,.587,0x866d43,M.metal,13,.41)
    m.box(s*.39,17.313,s*.94,.792,.295,.32,0x5e3a23,M.iroko)
  }
  m.post(0,20.889,0,.752,.667,arena,M.plaster,8)
  m.post(0,21.633,0,.51,.797,barro,M.plaster,8,.077)
  m.post(0,22.129,0,1.084,.039,hierro,M.metal,6)
  m.box(0,22.867,0,.568,.069,.069,hierro,M.metal)
}

function iglesia(m,b,city,detail){
  volumen(m,b,city,arena,({i,w,wall,low})=>{
    wall()
    panel(m,0,low,.024,w,low<.661?.661-low:.119,ochavo,M.ashlar,[0,0,w/3,.27])
    m.box(0,13.027,.073,w+.124,.241,.296,cal,M.plaster)
    if(i===11)franciscanos(m,detail)
    else if(i===21){
      entrada(m,0,1.845,detail,true)
      azulejo(m,4.336)
      ventana(m,0,7.533,1.313,2.837,detail)
      for(const s of [-1,1]){
        pilastra(m,6.317*s,-.211,13.152,.138,.457)
        ventana(m,4.325*s,8.034,.686,2.071,detail)
      }
    }else if(w>6)galeria(m,0,w,detail,Math.round(w/3.652))
    else if(w>3)ventana(m,0,7.74,.619,2.816,detail)
  },13.112,0xad7559)
  const {x,z,yaw}=frente(b.points,11),[u,v]=offset([x,z],11.425,-2.445,yaw)
  const y=city.land.base(b.cx,b.cz)
  m.at(pose(u,y,v,yaw),()=>torre(m,detail))
  return true
}

function colegio(world){
  const pt=[43.3,-546.41,-1.69]
  if(!libre(world.city,pt[0],pt[1],11.93,7.55,pt[2]))return
  forecourt(world,pt,({m,volume})=>{
    volume([[-5.916,3.743],[5.916,3.743],[5.916,-3.743],[-5.916,-3.743]],-.6,9.484,arena,M.plaster,0xc09778)
    for(const s of [-1,1])m.at(pose(0,0,3.742*s,s>0?0:Math.PI),()=>{
      for(let i=-2;i<=2;i++){
        const x=i*2.301
        for(const y of [.976,4.122,7.151]){
          if(!i && y<1)cuarterones(m,0,-.183,.029,1.649,2.891,0x376152,true)
          else windowFrame(m,x,y,.048,1.539,1.608,i+8,true,cal)
        }
      }
      m.box(0,3.295,.128,11.946,.68,.231,0x316257,M.plaster)
      letters(m,'COLEGIO SAN FRANCISCO',[0,3.312,.254],[1,0],9.112,.549)
      m.box(0,9.44,.028,12.02,.24,.397,cal,M.marble)
    })
  },16,267)
}

export function sanAgustin(world){
  const {city}=world,b=parcela(city,31.71,-527.86,'Parroquia San Agustín')
  if(!b || b.points.length!==24)return
  b.modelo=iglesia
  b.height=23.213
  colegio(world)
  const first=city.streetProps.length
  forecourt(world,[58.97,-572.2,-.146],({m,at,tree,patch,prop})=>{
    patch(0,.938,4.816,4.799,0xead8ae,M.paving)
    tree(0,0,'bench',.86,Math.PI)
    for(const s of [-1,1]){
      at(1.575*s,0,0,()=>maceta(m,0,-.12,0,.38,0xc33762))
      prop(1.575*s,0,.354,.789)
    }
  },7,168)
  settleGarden(city,first)
  vistaBarrio(city,'Plaza de Toros',{key:'Franciscanos',description:'San Agustín · Jesús de Perceval',
    access:[7.883,-503.841],face:[15.027,-524.173],pitch:-.432,hour:16.173})
}
