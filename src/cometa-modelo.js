import { aros, manoGuia, posicionAro, punta } from './cometa.js'
import { basis, cross, diff, mul, offset, point, pose, TAU, unit } from './math.js'
import { M, Mesh } from './mesh.js'
import { walkLevel } from './suelo.js'

const rojo=0xec4127,oro=0xffbc22,mar=0x068d9c,tinta=0x123348,blanco=0xfff8d6
const centro=[0,.075,.173],rienda=[0,.045,.498]

function vela(){
  const m=new Mesh()
  const extremos=[[0,1.127,.059],[1.121,.248,-.124],punta,[-1.121,.248,-.124]]
  const desde=(p,t)=>p.map((v,i)=>centro[i]+t*(v-centro[i]))
  const cara=(a,b,c,d,color)=>{
    m.quad(a,b,c,d,color,M.cloth)
    m.quad(d,c,b,a,color,M.cloth)
  }
  for(const [i,a] of extremos.entries()){
    const b=extremos[(i+1)%4]
    const c=[rojo,mar,rojo,mar][i]
    const p=desde(a,.513),q=desde(b,.513)
    m.tri(centro,p,q,c,M.cloth)
    m.tri(q,p,centro,c,M.cloth)
    cara(p,q,desde(b,.622),desde(a,.622),blanco)
    cara(desde(a,.622),desde(b,.622),desde(b,.895),desde(a,.895),i%2?oro:rojo)
    cara(desde(a,.895),desde(b,.895),b,a,tinta)
    m.tube(a,b,.016,.016,tinta,M.iroko,6,false)
    m.tube(centro,a,.014,.013,0xc88440,M.iroko,6)
    if(i!==2)m.tube(a,rienda,.005,.005,blanco,M.cloth,4,false)
  }
  // Sol de dos caras en el cruce de las varillas.
  for(const lado of [-1,1]){
    const p=(u,r)=>[r*Math.cos(u*TAU/24),centro[1]+r*Math.sin(u*TAU/24),centro[2]+(lado>0?.015:-.087)]
    for(let i=0;i<24;i++){
      const a=p(i,.184),b=p(i+1,.184)
      m.tri(p(0,0),a,b,oro,M.plain)
      if(i%2===0)m.tri(a,b,p(i+.5,.314),oro,M.plain)
    }
  }
  return m
}

function carrete(){
  const m=new Mesh()
  m.tube([-.144,0,0],[.143,0,0],.024,.024,0x874b23,M.iroko,8)
  m.tube([-.032,0,0],[.083,0,0],.062,.062,blanco,M.cloth,12)
  for(const x of [-.046,.084])m.tube([x,0,0],[x+.013,0,0],.082,.082,rojo,M.plain,15)
  return m
}

function aro(acierto){
  const m=new Mesh()
  const pt=(i,r,z=0)=>[r*Math.sin(TAU*i/48),r*Math.cos(TAU*i/48),z]
  for(let i=0;i<48;i++){
    if(acierto){
      if(i%3===0)m.tube(pt(i,1.411),pt(i,1.869),.036,.058,i%2?oro:blanco,M.light,5)
    }else{
      const k=i%6
      m.tube(pt(i,1.496),pt(i+1,1.496),.106,.106,k===0?blanco:oro,M.light,7,false)
      for(const r of [1.371,1.619])m.tube(pt(i,r),pt(i+1,r),.027,.027,tinta,M.plain,5,false)
      if(k===0)m.tube(pt(i,1.691),pt(i,1.868),.048,.033,oro,M.light,6)
    }
  }
  return m
}

function linea(){
  const m=new Mesh()
  m.post(0,0,0,1,.012,0x634028,M.iroko,5)
  return m
}

function lazo(c){
  const m=new Mesh()
  m.post(0,0,0,1,.027,blanco,M.cloth,5)
  for(const s of [-1,1]){
    const a=[s*.218,.15,.043],b=[s*.226,.787,-.026],p=[0,.513,0]
    m.tri(p,a,b,c,M.cloth)
    m.tri(b,a,p,c,M.cloth)
    m.tube(a,b,.012,.013,c,M.cloth,5)
  }
  return m
}

export function montarCometa(world,vista,yaw){
  const {city}=world,{access}=vista
  const y=walkLevel(city,...access),x=-2.122,z=-.762
  const sitio=offset(access,x,z,yaw)
  const reposo=[x,walkLevel(city,...sitio)-y+1.285,z]
  const base=pose(access[0],y,access[1],yaw)
  city.cometa={access,yaw,sitio,reposo,base}
  city.prop('wall',...sitio,yaw,.242,1.883)
  const pie=new Mesh()
  pie.post(x,reposo[1]-1.598,z-.229,1.799,.041,0xc18452,M.iroko,7)
  pie.post(x,reposo[1]-.169,z-.229,.163,.071,rojo,M.plain,8)
  world.mallasCometa=[vela(),carrete(),linea(),pie,aro(false),aro(true),lazo(rojo),lazo(mar),lazo(oro)]
    .map(m=>world.renderer.upload(m))
}

// El eje Y de la pieza reutilizable une los dos extremos del tramo.
// Los lazos pueden ondear aunque el extremo superior siga fijo a la vela.
function entre(p,q,alabeo=0,radio=1){
  const d=diff(q,p),v=unit(d),across=[Math.sin(alabeo),0,Math.cos(alabeo)]
  const u=unit(cross(v,Math.abs(v[1])<.01?[0,1,0]:across)).map(x=>x*radio),n=cross(u,v)
  return basis(u,d,n,p)
}

export function pintarCometa(world,list,camara){
  const {base,reposo}=world.city.cometa,s=camara.cometa
  if(!s && Math.hypot(camara.eye[0]-base[12],camara.eye[2]-base[14])>97)return
  const [tela,carrete,hilo,pie,aro,destello,...lazos]=world.mallasCometa
  const poner=(mesh,modelo,cast=true)=>list.push({mesh,model:mul(base,modelo),cast})
  list.push({mesh:pie,model:base,cast:true})
  const vela=s?.vela||pose(...reposo,.32,.24)
  poner(tela,vela)
  if(!s){
    poner(carrete,pose(reposo[0]+.472,reposo[1]-1.139,reposo[2]+.428))
    return
  }
  const pulso=s.edad-s.ultimo
  poner(carrete,pose(...s.puno))
  poner(hilo,entre(s.puno,manoGuia))
  const fin=point(vela,rienda)
  let a=manoGuia
  for(let i=1;i<=5;i++){
    const t=i/5,b=fin.map((v,j)=>manoGuia[j]*(1-t)+v*t)
    b[1]-=.694*t*(1-t)
    poner(hilo,entre(a,b,0,s.camara===1?.108+.355*t:1),false)
    a=b
  }
  for(let i=1;i<s.cola.length;i++){
    poner(lazos[(i-1)%3],entre(s.cola[i-1],s.cola[i],.373*Math.sin(s.edad*3.13-i*.606)))
  }
  if(s.indice<aros.length)poner(aro,posicionAro(s.indice),false)
  if(s.indice && pulso<.546 && !s.calm){
    const modelo=posicionAro(s.indice-1)
    for(let j=0;j<12;j++)modelo[j]*=1+1.217*pulso
    poner(destello,modelo,false)
  }
}
