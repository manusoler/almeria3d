import { cristalera, cosentino } from './cosentino.js'
import { balconera, vuelo } from './escaparates-centro.js'
import { pisosSobre } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { bounds, distance, offset, pose } from './math.js'
import { M } from './mesh.js'

const piedra=0xefdcc3,cal=0xfff5e1,gris=0x716356,castaño=0x684338
const vidrio=0x415a67,forja=0x333632

function galeria(m,x,y,h,detalle){
  const fondo=.864,ancho=4.541
  m.box(x,y+.045,fondo/2,ancho+.235,.221,fondo+.184,cal,M.marble)
  m.box(x,y+h-.164,fondo/2,ancho+.281,.266,fondo+.224,castaño,M.iroko)
  const cara=(w,n)=>{
    const d=w/n,alto=h-1.228
    m.box(0,y+h/2,-.067,w,h-.186,.151,castaño,M.iroko)
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*d
      paño(m,u,y+.887+alto/2,.017,d-.104,alto,vidrio,M.window)
      if(!detalle)continue
      m.box(u-d/2,y+h/2,.072,.089,h-.111,.186,castaño,M.iroko)
      paño(m,u,y+h-.871,.066,d,.093,castaño,M.iroko)
      paño(m,u,y+.489,.027,d-.249,.428,0x966b4b,M.iroko)
      m.box(u,y+.486,.056,d-.376,.277,.073,castaño,M.iroko)
      for(const s of [-1,1])paño(m,u+s*d*.17,y+h-.614,.077,.038,.516,castaño,M.iroko)
    }
    m.box(0,y+.845,.037,w,.088,.206,castaño,M.iroko)
  }
  m.at(pose(x,0,fondo),()=>cara(ancho,5))
  for(const s of [-1,1]){
    m.at(pose(x+s*ancho/2,0,fondo/2,-s*Math.PI/2),()=>cara(fondo,1))
    m.box(x+s*ancho/2,y+h/2,fondo,.154,h,.171,castaño,M.iroko)
    if(detalle)m.tube([x+s*1.847,y-.644,.031],[x+s*1.847,y-.087,.801],.119,.097,gris,M.metal,7)
  }
}

function casa({m,i,y,w,top,nivel,detalle,cota}){
  const paseo=i===0
  paño(m,0,(y+top)/2,0,w,top-y,piedra,M.marble,[0,0,w/3,(top-y)/3])
  if(!paseo){
    const d=w/6
    for(let k=0;k<6;k++){
      const x=d*(k-2.5),pie=cota(x)
      if(k===5){
        const h=nivel-pie-.364
        paño(m,x,pie+h/2,.043,d-.614,h,0x65594f,M.iroko,[0,0,1.9,1.9])
        if(detalle)for(let j=0;j<14;j++)paño(m,x,pie+(j+.5)*h/14,.067,d-.649,.031,0x332a28)
        continue
      }
      m.at(pose(x,pie,0),()=>cristalera(m,0,d-.586,nivel-pie-.153,detalle,k===1?'cocina':k===4?'puerta':'tablas'))
    }
    letters(m,'COSENTINO',[-w*.25,nivel-.494,.099],[1,0],5.36,.541,0x282825)
  }
  for(const s of [-1,1]){
    const x=s*(w/2-.186)
    m.box(x,(y+top)/2,.043,.359,top-y,.194,cal,M.marble)
    if(detalle)for(let k=0;k<15;k++)m.box(x,top-.777-k*.512,.09,.396,.464,.154,0xe7d1b3,M.marble)
  }
  for(const [h,a,v] of [[nivel-.097,.212,.244],[nivel+.106,.103,.371],[top-.507,.188,.196],
    [top-.312,.217,.254],[top-.097,.201,.427]])m.box(0,h,v/2,w+.091,a,v+.109,cal,M.marble)
  const n=paseo?3:6,d=w/n
  for(let k=0;k<n;k++){
    if(!paseo && (k===2 || k===3))continue
    const x=d*(k+.5-n/2),alto=top-nivel-1.529
    balconera(m,x,nivel+.228,1.756,alto,cal,detalle,true)
    vuelo(m,x,nivel+.208,2.411,.528,cal,detalle)
    if(detalle)for(const s of [-1,1]){
      m.box(x+s*.842,nivel-.132,.288,.128,.462,.421,0xcebb9e,M.marble)
      m.box(x+s*.841,nivel+alto+.361,.26,.154,.392,.161,0xd9c8b1,M.marble)
    }
  }
  if(!paseo)galeria(m,0,nivel+.154,top-nivel-.798,detalle)
  paño(m,0,top+.451,.042,w,.894,forja,M.rail,[0,0,w,1])
  m.box(0,top+.942,.043,w,.063,.078,forja,M.metal)
  const x=paseo?w/2-1.981:-w/2+1.864
  m.box(x,nivel-.632,.228,2.782,.327,.122,0x324d59,M.metal)
  letters(m,paseo?'PASEO DE ALMERÍA':'NAVARRO RODRIGO',[x,nivel-.63,.301],[1,0],2.587,.241,cal)
}

function medianera({m,w,y,top}){
  paño(m,0,(top+y)/2,0,w,top-y,0xe5d6c2,M.plaster)
}

// Los apartamentos están retirados respecto al mirador y a la cornisa
// del edificio original. El patio y los dos casetones se leen desde arriba.
function apartamentos(m,b,city,detalle){
  return volumen(m,b,city,0xf2eee6,({i,w,wall})=>{
    wall()
    if(i!==0 && i!==11 && i!==4)return
    const d=w/(i===4?1:3)
    const h=(b.height-b.minHeight)/b.levels
    for(let j=0;j<b.levels;j++)for(let k=0;k<(i===4?1:3);k++){
      const x=(k+.5)*d-w/2,y=b.minHeight+h*j+.204
      paño(m,x,y+h*.394,.047,d*.717,h*.777,0x45535b,M.window)
      if(detalle)for(const s of [-1,0,1])paño(m,x+d*.34*s,y+h*.396,.076,.064,h*.808,forja)
      paño(m,x,y+.556,.166,d*.775,.941,0x97aaa7,M.glass)
      m.box(x,y+1.009,.168,d*.796,.049,.059,forja,M.metal)
    }
  })
}

export function paseo23(city,finca){
  const norte=finca(66.48,23.8),este=finca(80.49,32.32)
  if(!norte || !este || city.buildingAt(61,38,1.527))return
  const p=contorno(norte),q=contorno(este)
  if(p.length!==11 || q.length!==8 || distance(p[2],q[5])>.1)return
  const points=[p[1],[52.032,45.041],q[6],p[2]]
  city.addBuilding({points,type:'yes',levels:2,height:9.248},bounds(points))
  const b=city.buildings.at(-1),f=frente(points,1)
  b.frentesCentro=[casa,casa,medianera,medianera]
  const sala=alta(city,b,0,.286,11.948,'decor','Cosentino City','23',cosentino,'Paseo de Almería')
  sala.aliases='Cosentino Almería · Navarro Rodrigo'
  const pos=(u,v)=>offset(points[1],u,v,f.yaw)
  const cuerpo=[[3.017,-2.445],[14.799,-2.59],[14.781,-6.175],[19.329,-6.24],
    [19.367,-2.645],[23.365,-2.689],[23.165,-12.375],[19.18,-12.365],
    [19.212,-9.288],[14.851,-9.24],[14.849,-12.273],[2.943,-12.19]]
  const t=pisosSobre(city,b,cuerpo.map(a=>pos(...a)),3,9.538)
  t.modelo=apartamentos
  for(const [x,z,u,v] of [[5.861,-9.588,14.796,-12.197],[19.278,-7.143,23.185,-12.34]]){
    const bloque=pisosSobre(city,t,[pos(x,z),pos(u,z),pos(u,v),pos(x,v)],1,2.616)
    bloque.frentesCentro=['bandas',medianera,medianera,medianera]
  }
  const y=city.land.base(b.cx,b.cz)+3.141
  for(const p of [pos(-.514,-6.25),pos(5.456,.534),pos(15.423,.534)])city.fixture(p,y,.347)
}
