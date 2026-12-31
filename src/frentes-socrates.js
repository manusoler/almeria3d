import { balconera } from './escaparates-centro.js'
import { fachadasEduardo } from './frentes-eduardo.js'
import { balcones, muro, numero, porton } from './huecos-tiendas.js'
import { contorno, frente, maceta, paño } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { farolDePub } from './pubs-eduardo.js'

const crema=0xf5ebd7,rosa=0xeaa18a,sillar=0xd9b991,cal=0xfef5e2
const zinc=0x6a6b63,hierro=0x342f2a,madera=0x684638

function gato(m){
  const pelo=0x403c3d,panza=0xffefcf,rosa=0xffafb0
  const ovalo=(x,y,z,a,b,c,t)=>m.ellipsoid(x,y,z,a,b,c,t,M.plain,8,5)
  ovalo(.033,.098,-.018,.206,.103,.086,pelo)
  ovalo(.166,.089,-.017,.09,.092,.093,pelo)
  ovalo(-.098,.124,.011,.086,.129,.075,panza)
  const cola=[[.17,.119,-.048],[.239,.084,.014],[.27,.048,.095],[.242,-.03,.152],
    [.226,-.151,.17],[.275,-.239,.174],[.357,-.243,.163],[.407,-.189,.137]]
  for(let i=1;i<cola.length;i++)
    m.tube(cola[i-1],cola[i],.023,.022,i<6?pelo:panza,M.plain,6,false)
  m.at(pose(-.143,.223,.029,-.29),()=>{
    ovalo(0,0,0,.081,.078,.073,pelo)
    for(const s of [-1,1]){
      const x=s*.03
      m.tube([s*.047,.033,-.006],[s*.077,.115,.003],.041,.002,pelo,M.plain,5)
      m.tube([s*.048,.045,.02],[s*.071,.099,.011],.022,.002,rosa,M.plain,4)
      ovalo(x,.014,.066,.015,.013,.008,0xb5cd6b)
      ovalo(x,.014,.072,.005,.012,.003,hierro)
      ovalo(s*.014,-.023,.061,.026,.023,.02,panza)
      ovalo(x,-.193,.026,.029,.028,.052,panza)
      for(const h of [-1,1])m.tube([s*.026,-.024,.072],[s*.105,-.027+h*.014,.067],.0024,.0008,panza,M.plain,4,false)
    }
    ovalo(0,-.013,.079,.011,.008,.007,rosa)
  })
}

function bajante({m,nivel,top,w,y,detalle}){
  if(!detalle)return
  const x=w/2-.157
  m.post(x,y,.111,top-y-.283,.061,zinc,M.metal,6)
  for(let h=nivel-.119;h<top;h+=1.243)m.post(x,h,.114,.061,.082,hierro,M.metal,6)
}

function diez(o){
  const {m,w,nivel,detalle,cota}=o
  muro(o,0xf5e6db,crema,0x806954)
  balcones(o,3,1,{ancho:1.324,marco:crema,persiana:cal,salida:.349})
  bajante(o)
  for(const s of [-1,0,1]){
    const x=s*w/3.184,c=cota(x)
    porton(m,x,c+.018,s?1.484:1.643,nivel-c-.642,detalle,s>0?0xac9f8b:madera,s<0)
    if(s===1)paño(m,x,(c+nivel)/2-.289,.201,1.505,nivel-c-.723,0xcac1b2,M.shutter,[0,0,1.12,2.035])
  }
  numero(m,1.108,cota(1.108)+2.21,'10')
  placaCalle(m,2.347,nivel-.519,'SOCRATES')
}

function doce(o){
  const {m,w,nivel,detalle,cota}=o
  muro(o,sillar,crema)
  balcones(o,3,1,{marco:crema,curvo:true,ancho:1.294,salida:.34,tallado:true})
  const d=w/3.177
  for(const s of [-1,0,1]){
    const x=s*d,c=cota(x),base=c+(s===-1?.015:.739)
    porton(m,x,base,1.769,nivel-base-.737,detalle,s===-1?madera:hierro,s!==-1)
    if(!detalle || s===-1)continue
    for(const k of [-1,1]){
      m.box(x+k*1.029,c+(nivel-c)*.47,.077,.169,nivel-c-.413,.201,crema,M.marble)
      m.box(x+k*1.029,nivel-.718,.132,.284,.219,.292,crema,M.marble)
    }
    m.box(x,base-.043,.19,2.036,.136,.531,crema,M.marble)
    if(!s){
      maceta(m,.694,base+.029,.307,.117)
      m.at(pose(-.075,base+.024,.308),()=>gato(m))
    }
  }
  numero(m,-d+1.174,cota(-d)+2.247,'12')
  if(detalle)for(let h=nivel-.563;h>o.y;h-=.488)
    for(const s of [-1,1])paño(m,s*(d/2),h,.018,1.273,.019,0x9b8064)
}

function catorce(o){
  const {m,w,nivel,detalle,cota}=o
  muro(o,rosa,sillar)
  balcones(o,4,1,{ancho:1.197,salida:.392,persiana:crema,marco:sillar,curvo:true})
  bajante(o)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*w/4.197,y=cota(x),d=i===2?.013:.435
    porton(m,x,y+d,1.497,nivel-y-d-.612,detalle,i===2?madera:hierro,i!==2)
  }
  numero(m,.326,cota(.326)+2.226,'14')
  placaCalle(m,-w/2+.752,nivel-.502,'SOCRATES')
}

// La trasera del doce se queda en una planta hasta el lindero. El
// bloque de viviendas empieza más atrás, con la entrada en Conde Ofalia.
function trasera(o){
  const {m,w,i,nivel,cota,detalle}=o
  const n=i===0?5:3
  muro(o,crema,sillar,0xbaa995)
  for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*w/n,y=cota(x)
    if(j===1 || j===4){
      porton(m,x,y,1.7,Math.min(2.488,nivel-y-.413),detalle,madera)
    }else{
      paño(m,x,y+1.921,.041,1.779,1.009,hierro)
      paño(m,x,y+1.921,.067,1.692,.931,zinc,M.shutter,[0,0,1.223,.876])
      if(detalle)paño(m,x,y+1.921,.117,1.718,.949,hierro,M.rail,[0,0,1.544,1.282])
    }
    if(i===1)for(let k=0;k<2;k++)
      balconera(m,x,nivel+.667+3.174*k,1.519,1.762,sillar,detalle,!!((k+j)%2))
  }
  if(i===1)bajante(o)
  else farolDePub(m,{farol:[-.706,o.base+2.612]},detalle)
}

function nueva(o){
  const {m,nivel,cota,detalle}=o
  muro(o,cal,crema,0x706459)
  for(const x of [-1.588,1.588]){
    porton(m,x,cota(x),2.152,nivel-cota(x)-.552,detalle,zinc,true)
    for(let i=0;i<2;i++){
      const pie=nivel+.518+3.112*i
      paño(m,x,pie+1.032,.046,1.397,2.129,hierro)
      paño(m,x,pie+1.032,.084,1.253,1.953,0x415762,M.window)
      paño(m,x,pie+.305,.118,1.331,.591,zinc,M.rail,[0,0,1.028,.544])
    }
  }
}

export function* frentesSocrates(city){
  const f=fachadasEduardo(city)
  f(-24.26,175.795,3,10.558,diez)
  f(-5.25,177.195,1,14.83,trasera)
  f(-23.51,186.745,0,11.345,doce)
  yield
  const b=f(-7.035,194.815,0,18.052,trasera)
  if(b){
    const {x,z,yaw}=frente(contorno(b),0)
    city.fixture(offset([x,z],-.706,.987,yaw),city.land.base(b.cx,b.cz)+2.612,.433)
  }
  f(-24.535,204.82,5,12.175,catorce)
  f(-11.4,205.7,3,7.443,nueva)
}
