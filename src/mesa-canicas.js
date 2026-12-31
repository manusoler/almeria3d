import { boca, gua, radio, tiroCanicas } from './canicas.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { mul, offset, pose, TAU } from './math.js'
import { M, Mesh, UP } from './mesh.js'

const azul=0x155a74,tinta=0x13364b,coral=0xcf4637,marfil=0xfffae7,mostaza=0xffcf3c
const alto=.742

function aro(m,x,y,z,r,ancho,color,mat=M.plain){
  const p=(a,d)=>[x+Math.sin(a)*d,y,z+Math.cos(a)*d]
  for(let i=0;i<32;i++){
    const a=TAU*i/32,b=TAU*(i+1)/32
    m.quad(p(a,r),p(b,r),p(b,r-ancho),p(a,r-ancho),color,mat,undefined,UP)
  }
}

function cajon({m,rect}){
  for(const s of [-1,1]){
    for(const k of [-1,1])m.box(.641*s,.212,.742*k,.107,.812,.126,azul,M.metal)
    m.box(.789*s,alto-.078,0,.088,.257,2.041,azul,M.metal)
    m.box(0,alto-.078,.983*s,1.493,.257,.099,azul,M.metal)
    m.box(.741*s,alto+.012,0,.021,.065,1.882,marfil)
    m.box(0,alto+.012,.929*s,1.466,.065,.022,marfil)
    for(let i=-4;i<=4;i++)m.box(.791*s,alto+.053,i*.211,.067,.006,.118,i%2?marfil:coral)
  }
  m.box(0,alto-.216,0,1.6,.096,1.998,tinta,M.iroko)
  // Arena con un hueco real. La canica desaparece por debajo del aro.
  const circulo=Array.from({length:32},(_,i)=>[boca*Math.sin(TAU*i/32),gua+boca*Math.cos(TAU*i/32)])
  m.polygon([[-.751,-.943],[.751,-.943],[.751,.943],[-.751,.943]],alto,0xe6bc89,M.sand,.547,[circulo])
  m.post(0,alto-.165,gua,.005,boca,tinta,M.plain,32)
  for(const [i,[x,z]] of circulo.entries()){
    const [u,v]=circulo[(i+1)%circulo.length]
    m.quad([x,alto,z],[u,alto,v],[u,alto-.166,v],[x,alto-.166,z],0x3c302e,M.dirt)
  }
  aro(m,0,alto+.002,gua,boca+.026,.028,coral)
  aro(m,0,alto+.002,gua,boca+.051,.024,marfil)
  aro(m,0,alto+.002,gua,.312,.014,marfil)
  letters(m,'AL GUA',null,null,.76,.147,tinta,(u,v)=>[u,alto+.004,-.796-v])
  letters(m,'CANICAS',[0,alto-.081,1.036],[1,0],.857,.177,marfil)
  rect(0,0,1.649,2.052,.815)
}

function bola(){
  const m=new Mesh()
  m.ellipsoid(0,0,0,radio,radio,radio,azul,M.metal,16,10)
  for(const a of [-.78,.78])m.at(pose(0,0,0,0,0,a),()=>{
    for(let i=0;i<20;i++){
      const p=u=>[Math.sin(u)*radio,0,Math.cos(u)*radio]
      m.tube(p(TAU*i/20),p(TAU*(i+1)/20),.005,.005,a<0?marfil:0x00c5e1,M.plain,5,false)
    }
  })
  m.ellipsoid(-.016,.039,.008,.01,.006,.012,marfil,M.lamp,7,5)
  return m
}

export function mesaCanicas(world,lugar){
  const [x,z,giro]=lugar,{y}=forecourt(world,lugar,cajon,1.7,73)
  world.city.canicas={x,z,giro,y:y+alto}
  const guia=new Mesh(),cursor=new Mesh()
  for(let i=0;i<12;i++){
    const v=-.087-i*.088
    guia.box(0,.007,v,.032,.004,.052,tinta)
    guia.box(0,.01,v,.017,.004,.04,marfil,M.lamp)
  }
  aro(cursor,0,.019,0,.083,.045,tinta)
  aro(cursor,0,.022,0,.074,.027,mostaza,M.lamp)
  world.piezasCanicas=[bola(),guia,cursor].map(m=>world.renderer.upload(m))
  world.city.fixture([x,z],y+3.038,.336)
  return {activityInfo:{group:'games',icon:'valve',title:'Tres canicas al gua',
    venue:world.city.survey?'Profesor Mulián · San Luis':'Plaza de la Libertad · San Luis',
    hint:'Fija la dirección de la línea y lanza cuando el aro llegue al hoyo. Tienes tres tiros.',
    aliases:'canica canicas gua hoyo juego de calle San Luis'}}
}

export function dibujarCanicas(world,list,camera){
  const {x,y,z,giro}=world.city.canicas
  if((x-camera.eye[0])**2+(z-camera.eye[2])**2>18**2)return
  const t=tiroCanicas(camera.canicas,camera.time)
  const [u,v]=offset([x,z],t.x,t.z,giro)
  const posicion=pose(u,y,v,giro+t.giro)
  const [bola,guia,aro]=world.piezasCanicas
  list.push({mesh:bola,model:mul(posicion,pose(0,t.y,0,0,t.vuelta)),cast:true})
  if(t.guia)list.push({mesh:guia,model:posicion})
  if(t.aro)list.push({mesh:aro,model:mul(posicion,pose(0,0,-t.d))})
}
