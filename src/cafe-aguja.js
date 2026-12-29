import { letters } from './lettering.js'
import { mix, mul, pose, smooth, TAU } from './math.js'
import { M, Mesh } from './mesh.js'

const azul=0x143965,bronce=0xb36a2d,oro=0xffce75,marfil=0xfff3d9,negro=0x21191e
const x=1.194,y=1.064,z=-.863,centro=.473
// La escala, la aguja y el punto de corte comparten la misma graduación.
// Los tres tamaños de café se pueden servir sin agotar el reloj.
const fin=3.6,corto=2/fin,largo=2.7/fin
const angulo=f=>mix(2.162,-2.162,f)
const acierto=f=>f>=corto-1e-8 && f<=largo+1e-8
const inicio=()=>({t:0,palanca:0,sirviendo:false,detalle:false})
const resultado=f=>acierto(f)?'Café en su punto':f<corto?'Café corto':'Café largo'

function esfera(m){
  for(const [a,b,r,c,mat] of [[.092,.157,.151,bronce,M.metal],[.145,.169,.145,oro,M.metal],[.163,.172,.133,marfil,M.porcelain]]){
    m.tube([0,centro,a],[0,centro,b],r,r,c,mat,40)
  }
  for(let i=0;i<36;i++){
    const f=i/36,tono=acierto(f+.01)?0x138251:i<20?0xb48353:0xbd3527
    m.at(pose(0,centro,.174,0,0,angulo(f+.5/36)),()=>{
      m.box(0,.112,0,.014,.026,.004,tono)
      if(i%3===0)m.box(0,.086,.001,.005,.017,.005,negro)
    })
  }
  letters(m,'CAFÉ',[0,centro-.054,.177],[1,0],.109,.035,negro)
  const aguja=new Mesh()
  aguja.box(0,.039,0,.009,.149,.007,negro,M.metal)
  aguja.box(0,.097,.004,.008,.037,.006,0xd91e0b)
  aguja.tube([0,0,0],[0,0,.018],.022,.016,bronce,M.metal,16)
  return aguja
}

function cuerpo(m){
  m.box(0,.034,.027,.652,.068,.542,azul,M.porcelain)
  m.box(0,.072,.051,.591,.015,.481,oro,M.metal)
  for(let i=-9;i<=9;i++)m.box(i*.029,.081,.142,.017,.005,.247,negro,M.metal)
  m.box(0,.297,-.111,.579,.522,.274,azul,M.porcelain)
  m.box(0,.461,-.041,.642,.286,.316,azul,M.porcelain)
  for(const h of [.322,.604])m.box(0,h,-.041,.663,.027,.336,bronce,M.metal)
  m.ellipsoid(0,.609,-.046,.317,.103,.155,bronce,M.metal,24,8)
  m.post(0,.701,-.046,.046,.017,oro,M.metal)
  m.ellipsoid(0,.75,-.046,.037,.036,.037,oro,M.metal,10,5)
  for(const s of [-1,1]){
    for(let i=0;i<5;i++)m.box(.233*s,.458+.021*(i-2),.118,.083,.009,.014,oro,M.metal)
    for(const [v,r,c] of [[.119,.028,oro],[.127,.021,negro]])
      m.tube([.235*s,.565,.104],[.235*s,.565,v],r,r,c,M.metal,12)
    m.post(s*.264,.084,.013,.234,.017,oro,M.metal)
  }
  m.tube([0,.297,.006],[0,.297,.142],.05,.05,bronce,M.metal,10)
  m.post(0,.274,.14,.037,.071,negro,M.metal,14)
  m.post(0,.262,.14,.018,.065,oro,M.metal,14)
  m.post(0,.247,.14,.016,.012,bronce,M.metal,12)
  m.tube([.049,.277,.152],[.193,.277,.212],.012,.025,negro,M.metal,10)
  m.tube([-.218,.321,.068],[-.218,.268,.086],.013,.013,bronce,M.chrome,9)
  m.tube([-.218,.268,.086],[-.161,.161,.178],.013,.008,bronce,M.chrome,9)
  // Los aros y el asa quedan en la parte fija del vaso transparente.
  m.post(0,.084,.14,.009,.089,marfil,M.porcelain,24)
  m.post(0,.093,.14,.004,.061,oro,M.metal,24)
  m.post(0,.097,.14,.005,.053,0xacc5cf,M.chrome,20)
  const borde=a=>[.05*Math.cos(a),.184,.14+.05*Math.sin(a)]
  for(let i=0;i<24;i++)m.tube(borde(TAU*i/24),borde(TAU*(i+1)/24),.002,.002,marfil,M.chrome,5,false)
  for(let i=0;i<8;i++){
    const a=TAU*(i-4)/16
    const p=t=>[.047+Math.cos(t)*.036,.143+Math.sin(t)*.028,.14]
    m.tube(p(a),p(a+TAU/16),.006,.006,marfil,M.chrome,6)
  }
  for(const a of [-1.7,-.99,.92,1.51])m.post(.049*Math.sin(a),.101,.14+.049*Math.cos(a),.083,.002,marfil,M.chrome,6)
}

export function cafetera(m,r){
  const base=pose(x,y,z),marco=mul(pose(r.x,r.y,r.z,r.yaw),base)
  let aguja
  m.at(base,()=>{
    cuerpo(m)
    aguja=esfera(m)
  })
  const palanca=new Mesh(),crema=new Mesh(),vaso=new Mesh(),hilo=new Mesh()
  palanca.tube([.011,0,0],[.088,0,0],.018,.018,oro,M.metal,10)
  palanca.tube([.071,0,0],[.071,.223,0],.012,.012,bronce,M.metal,10)
  palanca.ellipsoid(.071,.23,0,.033,.059,.033,negro,M.porcelain,12,6)
  crema.post(0,0,0,.005,.046,0xe0a560,M.plaster,24)
  for(let i=0;i<16;i++){
    const a=TAU*i/16
    crema.post(.036*Math.sin(a),.005,.036*Math.cos(a),.001,i%3?.004:.007,0xffdb9c,M.plaster,8)
  }
  vaso.post(0,0,0,1,.047,0x531d0b,M.porcelain,24)
  hilo.post(0,0,0,1,.004,0x8c3917,M.porcelain,8)
  const altura=f=>.102+f*.074
  const tramo=(a,b)=>{
    const p=pose(0,a,.14)
    p[5]=b-a
    return mul(marco,p)
  }
  r.mobiles=[
    {mesh:aguja,motion:(t,e)=>mul(marco,pose(0,centro,.185,0,0,angulo((e?.t||0)/fin)))},
    {mesh:palanca,motion:(t,e)=>mul(marco,pose(.307,.427,0,0,-1.255*smooth(0,.19,e?.palanca||0)))},
    {mesh:vaso,motion:(t,e)=>e?.t>0 && tramo(.101,altura(e.t/fin))},
    {mesh:crema,motion:(t,e)=>e?.t>0 && mul(marco,pose(0,altura(e.t/fin),.14))},
    {mesh:hilo,motion:(t,e)=>e?.sirviendo && tramo(altura(e.t/fin),.249)}
  ]
}

export const servirCafe={
  start:inicio,
  action(e,u,v){
    if(Math.abs(u-x)>.871 || v>.916)return null
    if(!e.detalle)return 'Servir un café'
    if(!e.sirviendo)return resultado(e.t/fin)+' · Repetir'
    return acierto(e.t/fin)?'¡Ahora! Parar el café':'Parar el café'
  },
  operate(e){
    if(e.sirviendo){
      e.sirviendo=false
      return resultado(e.t/fin)+' · Da un paso atrás para volver al salón'
    }
    Object.assign(e,{t:0,sirviendo:true,detalle:true})
    return 'Para la cafetera cuando la aguja entre en el verde'
  },
  advanceMotion(e,dt){
    e.palanca=Math.max(0,Math.min(.19,e.palanca+(e.sirviendo?dt:-dt)))
    if(!e.sirviendo)return
    e.t+=dt
    if(e.t>=fin-1e-8){
      e.t=fin
      e.sirviendo=false
    }
  },
  detailView(hour,aspect){
    const c=(a,b,d)=>{
      const [u,v]=this.point(x+a,z+d)
      return [u,this.y+y+b,v]
    }
    const distancia=.736/Math.min(1,aspect)
    return {eye:c(.08,.51,distancia),target:c(0,.366,0),hour,inside:true,
      hideActor:true,yaw:this.yaw-.11,fov:1.142}
  }
}
