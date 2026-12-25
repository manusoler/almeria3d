import { M, tint } from './mesh.js'
import { pose, TAU, along, distance } from './math.js'
import { letters } from './lettering.js'
import { edificio } from './fincas.js'
import { volumen, contorno, frente, paño, cuarterones } from './levante-arquitectura.js'
import { cruz, tejado } from './portadas.js'
import { ventana } from './ventanas.js'
import { forecourt } from './forecourt.js'
import { walkway, ribbon } from './suelo.js'

const albero=0xe6c184,teja=0xb3573f,blanco=0xf9eed5,rojo=0x8e4634,azul=0x486570
const vidrio=[0x398aa4,0xba4b2c,0x296573,0xc79946,0x90345b,0x618052,0xe29d3e]

function puertaSanPablo(m,base,w,detalle){
  const u=Math.min(3.681,w*.434)
  cuarterones(m,0,base-.137,.071,u,3.088,0x5c3122,detalle)
  for(const s of [-1,1]){
    m.box(s*(u/2+.24),base+1.481,.089,.415,3.339,.326,blanco,M.ashlar)
    ventana(m,s*w*.363,base+2.298,.062,.64,2.597,rojo,azul,detalle,1,true)
  }
  m.box(0,base+3.156,.289,u+1.867,.272,.939,rojo,M.iroko)
  letters(m,'SAN PABLO',[0,base+3.788,.047],[1,0],u+1.073,.768,0x633825)
}

function abanico(m,b,city,detalle){
  const p=contorno(b),y=city.land.base(b.cx,b.cz),h=b.height
  const borde=[p[0],p[12],p[11],p[10],p[9],p[8]]
  const arranque=[p[1][0],y+h+3.173,p[1][1]]
  const to=([x,z])=>[x,y+h+.021,z]
  for(let i=0;i<borde.length-1;i++){
    const a=to(borde[i]),c=to(borde[i+1])
    const color=tint(teja,i%2?1.06:.926)
    m.tri(a,arranque,c,color,M.plaster)
    m.tube(a,arranque,.162,.232,blanco,M.plaster,7)
    if(detalle){
      const n=Math.floor(distance(borde[i],borde[i+1])/.423)
      for(let j=1;j<n;j++){
        const d=to(along(borde[i],borde[i+1],j/n))
        m.tube(d,arranque,.061,.012,0xd38762,M.plaster,5,false)
      }
    }
  }
  const bajo=to(p[1])
  for(const q of [p[0],p[8]]){
    m.tri(to(q),bajo,arranque,albero,M.plaster)
    m.tube(to(q),arranque,.133,.154,blanco,M.plaster,7)
  }
  m.post(arranque[0],arranque[1]-.471,arranque[2],.573,.667,blanco,M.marble,10)
  cruz(m,arranque[0],arranque[1],arranque[2],2.373)
}

function sanPablo(m,b,city,detalle,puerta){
  const h=b.height
  volumen(m,b,city,albero,({i,w,low,base,wall})=>{
    const bajo=city.survey && i>=1 && i<=6
    const alto=bajo?4.897:h
    wall(-w/2,w/2,low,alto,bajo?0xf0d4a3:blanco)
    paño(m,0,(low+1.065)*.5,.024,w,1.065-low,0xc4a788,M.ashlar)
    m.box(0,alto-.059,.062,w,.324,.334,rojo,M.plaster)
    if(i===puerta){
      puertaSanPablo(m,base,w,detalle)
      if(!city.survey){
        tejado(m,0,h,-7.711,w,15.683,2.728,detalle)
        cruz(m,0,h+2.281,-7.65,2.11)
      }
    }else if(w>3.74){
      const n=Math.max(2,Math.floor(w/2.744))
      for(let j=0;j<n;j++){
        const u=(j+.5-n/2)*w/n
        if(bajo)ventana(m,u,2.381,.031,1.431,1.74,rojo,azul,detalle)
        else{
          paño(m,u,3.264,.082,.791,3.58,rojo,M.brick)
          for(let k=0;k<4;k++)paño(m,u,1.936+.872*k,.104,.656,.741,vidrio[(i+j*3+k)%7],M.glass)
        }
      }
    }
    if(!bajo && w>3)m.box(w*.5-.211,alto*.5,.087,.344,alto,.308,albero,M.ashlar)
    if(city.survey && i===5){
      m.box(0,4.832,-7.884,19.363,.143,15.451,0xbd8167,M.plaster)
      tejado(m,0,4.901,-7.841,19.432,15.589,1.374,detalle)
    }
  },city.survey?4.897:h,0xc99575)
  if(city.survey)abanico(m,b,city,detalle)
  return true
}

function serafin(site){
  const {p,city,m,h,tree}=site
  const eje=[[0,0],[.169,5.761],[2.941,11.741],[6.563,15.66]]
  const lados=walkway(site,eje,4.616,0xecd2ac,M.paving,.032)
  for(let i=0;i<2;i++)ribbon(site,lados.map(row=>row[i]),.172,rojo,M.marble,.054)
  for(const s of [-1,1]){
    const x=s*5.238,z=6.01
    tree(x,z,'palm',8.681)
    // Jardinera baja y separada del paso central.
    const u=s*5.952,v=4.127
    if(!city.site(...p(u,v),2.052,1.521,site.a,0) || city.objectAt(...p(u,v),1.658))continue
    const y=h(u,v)
    m.box(u,y+.041,v,2.031,.528,1.228,albero,M.ashlar)
    m.box(u,y+.312,v,2.11,.1,1.331,blanco,M.marble)
    site.rect(u,v,2.052,1.283,.566)
    for(let i=-2;i<=2;i++){
      const q=u+i*.378
      m.ellipsoid(q,y+.456,v,.427,.284,.421,0x658442,M.grass,7,4)
      m.ellipsoid(q,y+.658,v+.142*i,.202,.149,.209,i%2?0xd33f64:0xffe6d3,M.plain,6,3)
    }
  }
}

function torre(m,x,y,z,r,detalle){
  const n=16,base=y+.213,altura=14.831
  m.post(x,y-.188,z,.517,r*1.043,blanco,M.marble,n)
  for(let i=0;i<n;i++){
    const a=i*TAU/n
    m.at(pose(x,base,z,a),()=>m.at(pose(0,0,r*Math.cos(Math.PI/n)),()=>{
      const w=2*r*Math.sin(Math.PI/n)
      for(let j=0;j<6;j++){
        const v=1.179+2.166*j
        paño(m,0,v,-.172,w,2.139,vidrio[(i*3+j*5)%7],M.glass)
        m.box(0,v+1.076,-.049,w+.017,.159,.248,blanco,M.plaster)
        if(detalle){
          paño(m,0,v+.312,-.137,w,.129,0xeae3d8,M.metal)
          paño(m,w*.096,v,-.151,.053,2.07,0xeae3d8,M.metal)
        }
      }
      m.box(w*.5,altura/2,0,.189,altura,.343,blanco,M.plaster)
      for(const v of [13.461,14.265])m.box(0,v,.067,w,.108,.294,blanco,M.marble)
    }))
  }
  m.post(x,base+12.989,z,.188,r*1.007,blanco,M.plaster,n)
  cruz(m,x,base+13.138,z,3.813,0xddd4bd)
}

function pio(m,b,city,detalle,puerta){
  const h=b.height
  return volumen(m,b,city,blanco,({i,w,low,base,wall})=>{
    wall()
    paño(m,0,low+.676,.012,w,1.352-low*.09,0xbfb59d,M.ashlar)
    m.box(0,h-.108,.057,w,.218,.323,blanco,M.marble)
    if(i===puerta){
      const r=city.survey?2.45:2.021
      torre(m,city.survey?-.277:2.976,h,-5.151,r,detalle)
      cuarterones(m,0,base-.105,.055,4.611,3.706,0x445556,detalle)
      letters(m,'SAN PÍO X',[0,4.116,.061],[1,0],4.874,.572,0x63433a)
      if(detalle)for(let k=-13;k<=13;k++)m.box(k*.18,base+1.856,.207,.04,3.859,.07,0x9ca39e,M.metal)
    }else if(w>2.91){
      const n=Math.floor(w/1.683)
      for(let k=0;k<n;k++){
        const u=(k+.5-n/2)*w/n
        ventana(m,u,2.481,.065,1.144,2.329,0xa58d6f,azul,detalle,1,true)
        if(detalle)for(const d of [-1,1]){
          m.box(u+d*.361,2.481,.176,.176,2.39,.222,blanco,M.plaster)
          m.box(u,2.481+d*.518,.177,1.136,.186,.166,blanco,M.plaster)
        }
      }
    }
  })
}

export function quinientas(world){
  const {city}=world
  const b=edificio(city,{barrio:'Ciudad Jardín',key:'SanPablo',nombre:'Iglesia de San Pablo',
    descripcion:'San Pablo · 500 Viviendas',aliases:['Padre Serafín','Quinientas Viviendas'],
    real:[1349.88,845.81,11,[-7.3,19.14,-.138]],local:[1369.92,849.97,2,[-1.12,18,-.171]],
    alto:6.467,dibuja:sanPablo,hora:10.144})
  if(b && city.survey){
    const f=frente(contorno(b),11)
    forecourt(world,[f.x,f.z,f.yaw],serafin,21,236)
  }
  edificio(city,{barrio:'El Zapillo',key:'PioX',nombre:'',descripcion:'Iglesia de San Pío X',
    aliases:['San Pio 10','Torre de colores'],real:[1361,1431,6,[-4.71,19.14,-.348]],
    local:[1369.18,1463.32,1,[-.78,19.14,-.367]],alto:4.793,dibuja:pio,hora:14.25})
}
