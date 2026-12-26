import { M } from './mesh.js'
import { along, TAU } from './math.js'
import { letters } from './lettering.js'
import { slide, swings } from './columpios.js'
import { balancin } from './barrios-norte-amatisteros.js'
import { rueda, solado } from './plazas.js'
import { ribbon } from './suelo.js'

const amarillo=0xffc333,turquesa=0x218c88,azul=0x1d698f,rojo=0xdd4031,crema=0xfff2d5
const metal=0x485357,goma=0x343338

// Tren de madera con ruedas radiadas, silbato, vagón de listones
// y dos pasamanos de acceso. El 09 recuerda el código postal del barrio.
function vagon({m,at,rect},x,z,motor){
  at(x,z,0,()=>{
    m.box(0,.419,0,3.187,.216,1.385,rojo,M.iroko)
    m.box(0,.56,0,3.236,.159,1.391,amarillo,M.iroko)
    for(const s of [-1,1]){
      for(const u of [-1.063,.972]){
        const q=(j,r)=>[u+r*Math.cos(j*TAU/8),.356+r*Math.sin(j*TAU/8),s*.844]
        m.tube([u,.356,s*.587],[u,.356,s*.836],.356,.356,goma,M.rubber,14)
        m.tube([u,.356,s*.81],[u,.356,s*.843],.276,.276,rojo,M.metal,14)
        m.tube([u,.356,s*.813],[u,.356,s*.913],.104,.104,amarillo,M.metal,9)
        for(let i=0;i<8;i++)m.tube(q(i,.076),q(i,.266),.026,.018,crema,M.metal,4,false)
      }
      if(!motor){
        for(const u of [-1.44,.376,1.44]){
          m.box(u,.879,s*.63,.083,.966,.121,turquesa,M.iroko)
          m.ellipsoid(u,1.355,s*.63,.092,.092,.092,amarillo,M.plaster,6,4)
        }
        for(let i=0;i<3;i++)m.box(-.515,.753+i*.203,s*.627,1.78,.149,.063,
          i===1?azul:turquesa,M.iroko)
        m.tube([.378,1.267,s*.639],[1.443,1.267,s*.639],.047,.047,rojo,M.metal,7)
      }
    }
    if(!motor){
      m.box(-1.296,.687,0,.331,.121,1.19,crema,M.iroko)
      for(let j=0;j<3;j++)m.box(-1.438,.753+j*.203,0,.073,.149,1.23,turquesa,M.iroko)
      return
    }
    for(const s of [-1,1]){
      for(const u of [-1.459,-.187]){
        m.post(u,.552,s*.58,1.788,.082,amarillo,M.metal,7)
        m.ellipsoid(u,2.382,s*.58,.114,.122,.114,rojo,M.plaster,7,5)
      }
      m.box(-.819,.911,s*.589,1.228,.643,.088,azul,M.iroko)
      m.box(-.819,1.253,s*.589,1.25,.069,.113,rojo,M.metal)
      letters(m,'09',[-.819,.934,s*.647],[s,0],.716,.469,crema)
      m.tube([-.171,1.65,s*.586],[1.432,1.65,s*.586],.041,.041,amarillo,M.metal,8)
      m.tube([1.418,.491,s*.586],[1.418,1.65,s*.586],.046,.046,amarillo,M.metal,8)
    }
    m.box(-.821,2.307,0,1.677,.147,1.62,rojo,M.iroko)
    m.box(-.823,2.379,0,1.85,.098,1.71,amarillo,M.iroko)
    m.tube([-.196,1.022,0],[1.483,1.022,0],.516,.514,turquesa,M.metal,14)
    for(const u of [.057,.951,1.451]){
      m.tube([u,1.022,0],[u+.073,1.022,0],.547,.547,amarillo,M.metal,14,false)
    }
    m.tube([1.467,1.022,0],[1.568,1.022,0],.388,.387,azul,M.metal,14)
    m.tube([1.558,1.122,0],[1.646,1.122,0],.143,.133,crema,M.metal,10)
    m.post(.872,1.392,0,.448,.138,metal,M.metal,8)
    m.post(.872,1.797,0,.211,.148,rojo,M.metal,8,.296)
    m.post(.872,2.008,0,.065,.296,amarillo,M.metal,8)
    m.post(.166,1.45,0,.346,.113,amarillo,M.metal,8)
    m.ellipsoid(.166,1.787,0,.162,.09,.16,amarillo,M.metal,8,4)
  })
  rect(x,z,3.264,1.671,motor?2.492:1.415)
}

export function trepa({m,at,prop,rect},x,z){
  at(x,z,0,()=>{
    m.post(0,-.209,0,4.027,.105,azul,M.metal,9)
    m.ellipsoid(0,3.793,0,.224,.239,.223,amarillo,M.plaster,9,6)
    const vertice=i=>[2.531*Math.cos(i*TAU/6),.112,2.531*Math.sin(i*TAU/6)]
    const punto=(i,k)=>{
      const [x,y,z]=vertice(i),v=k/6
      return [x*(1-v),y+3.478*v-.584*v*(1-v),z*(1-v)]
    }
    for(let i=0;i<6;i++){
      const [u,,v]=vertice(i)
      m.post(u,-.19,v,.464,.151,azul,M.metal,7)
      m.ellipsoid(u,.233,v,.148,.096,.148,amarillo,M.rubber,7,4)
      prop(x+u,z+v,.146,.299)
      for(let j=0;j<6;j++){
        const a=punto(i,j),b=punto(i,j+1),c=punto(i+1,j+1)
        m.tube(a,b,.043,.043,rojo,M.rubber,5,false)
        if(j>=5)continue
        const mid=along([b[0],b[2]],[c[0],c[2]],.5),d=[mid[0],b[1]-.073,mid[1]]
        m.tube(b,d,.028,.028,amarillo,M.rubber,5,false)
        m.tube(d,c,.028,.028,amarillo,M.rubber,5,false)
        m.ellipsoid(...b,.076,.08,.076,azul,M.rubber,6,3)
      }
    }
  })
  rect(x,z,3.665,3.379,3.971)
}

function loseta(site,x,z,w,d,color,nivel=.041){
  const p=rueda(x,z,w,42,d)
  solado(site,p,color,M.rubber,nivel)
  ribbon(site,p,.177,crema,M.rubber,nivel+.013,true)
}

export function trenBernardino(site){
  const {city}=site
  loseta(site,-20.71,-.531,10.031,8.393,0x4b9586,.003)
  loseta(site,-25.393,.717,3.624,4.137,0xe29b45)
  loseta(site,-17.916,.716,3.395,3.634,0xb85f48)
  vagon(site,-20.062,-5.983,true)
  vagon(site,-23.746,-5.983,false)
  slide(site,-25.511,-.457,{turn:-.063,floor:.03})
  const inicio=city.swings?.length||0
  swings(site,-17.916,.716)
  for(const seat of city.swings.slice(inicio))seat.swingPark='Bernardino Delgado'
}

export function redBernardino(site){
  loseta(site,28.614,-.424,8.908,5.348,0x3e8498,.003)
  loseta(site,31.47,-.603,3.813,3.796,0x769541)
  trepa(site,31.47,-.603)
  balancin(site,23.801,-1.571,-.277,amarillo)
  balancin(site,25.418,1.029,.271,rojo)
}
