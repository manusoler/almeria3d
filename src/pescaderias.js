import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { clamp, offset, pose } from './math.js'
import { M } from './mesh.js'
import { mostrador } from './pescados-plaza.js'
import { districtRooms, registerRoom } from './rooms.js'

const blanco=0xfafff7,techo=0xdedbd2,azul=0x304c64,acero=0xbcbeba,verde=0x347258
const altura=2.608,pie=3.769,huella=.304,escalones=16,cima=pie+huella*escalones
const lados=[-1,1]
const puestos=[
  [34,'Gamba roja',-5.623,.619,1],[32,'Cabrachos',5.623,.619,1],
  [27,'Doradas',-5.623,-2.523,-1],[26,'Pulpo',5.623,-2.523,-1],
  [15,'Salmonetes',-6.089,-7.786,1],[16,'Sardinas',0,-7.786,1],[17,'Calamares',6.089,-7.786,1]
].map(([n,nombre,x,z,s],i)=>({n,nombre,x,z,s,i}))

function puesto(x,z){
  return puestos.find(p=>Math.abs(p.x-x)<2.78 && (z-p.z)*p.s>.549 && (z-p.z)*p.s<2.113)
}

function nivel(x,z){
  return Math.abs(x)<1.531?altura*clamp((z-pie)/(cima-pie),0,1):0
}

function escalinata(m,r){
  const fondo=(r.d+cima)/2
  m.box(0,altura*.5,fondo,3.027,altura,r.d-cima,acero,M.marble)
  for(let i=0;i<escalones;i++){
    const z=pie+(i+.5)*huella,h=altura*(i+1)/escalones
    m.box(0,h/2,z,3.021,h,huella,0xccc6bc,M.granito,false)
    m.box(0,h-.028,z-huella/2,.017+3,.048,.014,0x625d58,M.metal)
  }
  for(const s of lados){
    const x=1.521*s
    r.block(x,(r.d+pie)/2,.224,r.d-pie,r.h+altura)
    m.box(x,(altura+1.031)/2,fondo,.179,altura+1.031,r.d-cima,blanco,M.plaster)
    m.box(x,altura+1.029,fondo,.211,.039,r.d-cima,acero,M.chrome)
    for(const k of lados){
      const u=x+k*.087
      m.quad([u,0,pie],[u,1.049,pie],[u,altura+1.049,cima],[u,0,cima],blanco,M.plaster)
    }
    m.box(x,.535,pie,.172,1.084,.093,blanco,M.marble)
    m.tube([x,1.053,pie],[x,altura+1.053,cima],.107,.107,acero,M.chrome,6)
    for(const v of [pie+.062,cima-.074])m.post(x-s*.171,nivel(0,v)-.072,v,1.041,.039,acero,M.chrome,6)
    m.tube([x-s*.171,.943,pie],[x-s*.171,altura+.943,cima],.041,.041,acero,M.chrome,7)
  }
  m.at(pose(0,altura,r.d-.094,Math.PI),()=>{
    paño(m,0,1.294,0,2.788,2.671,azul,M.metal)
    for(const s of lados)paño(m,.653*s,1.301,.014,1.211,2.432,0xa9d2d6,M.window)
    paño(m,0,2.811,.046,1.831,.36,verde)
    letters(m,'JUAN LEAL',[0,2.814,.062],[1,0],1.543,.299,blanco)
  })
}

function cubierta(m,r){
  const {w,d,h}=r
  m.box(0,h+.062,(pie-d)/2,2*w,.124,d+pie,techo,M.plaster)
  m.box(0,h+altura+.062,(pie+d)/2,3.29,.124,d-pie,techo,M.plaster)
  m.box(0,h+altura*.5,pie,3.29,altura,.081,techo,M.plaster)
  for(const s of lados){
    m.box((w+.068)*s,h*.5,0,.136,h,2*d,blanco,M.tile)
    m.box((w+1.641)*s*.5,h+.062,(pie+d)/2,w-1.641,.124,d-pie,techo)
    m.box(s*1.643,h+altura*.5,(pie+d)/2,.091,altura,d-pie,blanco)
    m.box(0,(h+altura)*.5,s*(d+.064),w*2+.249,h+altura,.131,blanco,M.plaster)
  }
  for(let i=-6;i<=6;i++){
    const u=i*1.555,fin=Math.abs(u)<1.645?pie:d
    m.box(u,h-.013,(fin-d)*.5,.019,.022,d+fin-.071,acero,M.metal)
  }
  for(let j=-4;j<=4;j++){
    const v=j*2.311
    for(let k=-3;k<=3;k++){
      const x=k*3.109
      if(v>pie && !k)continue
      if(j%2)m.box(x,h-.031,v,.761,.042,.86,0xfffaeb,M.lamp)
      else m.post(x,h-.039,v,.047,.118,blanco,M.lamp,8)
    }
  }
  m.post(0,h+altura-.042,8.252,.049,.186,blanco,M.lamp,9)
  // El mismo cartel orienta al entrar y al volver por las escaleras.
  const z=pie-.097
  for(const s of lados)m.box(.626*s,h-.095,z,.029,.19,.029,acero,M.metal)
  m.box(0,h-.374,z,1.856,.457,.052,verde,M.metal)
  letters(m,'PESCADERÍAS',[0,h-.374,z+.035],[1,0],1.694,.281,blanco)
  letters(m,'SALIDA',[0,h-.374,z-.035],[-1,0],1.217,.312,blanco)
}

function sala(m,r,roof){
  const {w,d,h}=r
  m.floor(0,0,0,2*w,2*d,0xaba7a0,M.granito,[0,0,w*1.191,d*1.191])
  cubierta(roof,r)
  escalinata(m,r)
  for(let i=-3;i<=3;i++)
    for(const z of [-5.496,2.971])m.floor(i*2.993,.008,z,.316,.231,0x43403d,M.cover)
  for(const s of lados){
    const x=s*5.623
    // Los laterales de acero entre los puestos cierran el paso al obrador.
    for(const k of lados){
      m.box(x+k*2.778,.511,-.954,.256,1.042,2.414,acero,M.metal)
      m.box(x+k*2.778,2.941,-.954,.14,.369,3.159,blanco,M.lamp)
    }
    r.block(x,-.954,5.827,2.49,h)
    r.person(x-.672,-.67,Math.PI+.256,s<0?6:1)
    r.person(x+.679,-1.285,-.354,s<0?3:2)
    // Cámaras y puertas de servicio a los lados de la escalera.
    m.at(pose(s*(w-.036),0,0,-s*Math.PI/2),()=>{
      for(let j=0;j<4;j++){
        const u=(j-1.5)*4.828
        paño(m,u,1.536,.036,4.633,3.169,acero,M.metal)
        paño(m,u,1.498,.061,4.452,3.028,0xdedcce,M.shutter)
        for(const k of lados)m.box(u+.155*k,1.375,.119,.039,.693,.073,azul,M.chrome)
      }
    })
    for(let j=0;j<6;j++){
      const x=s*(2.416+j*1.402)
      m.box(x,1.134,d-.428,1.303,2.272,.821,grisFrio,M.metal)
      m.box(x,1.149,d-.856,1.141,2.136,.064,acero,M.chrome)
      r.block(x,d-.439,1.303,.889,2.297)
    }
  }
  for(const p of puestos){
    mostrador(m,r,p)
    if(p.n<20)r.person(p.x-.741,-9.285,Math.PI+.147,p.i)
  }
  r.block(0,-9.606,2*w,2.422,h)
  r.person(-7.661,1.939,-.021,5)
  r.person(7.561,-3.636,Math.PI+.167,3)
  r.person(-1.689,-6.314,.447,2)
}
const grisFrio=0x616969

// Se puede empezar por cualquier puesto. Los otros dos saltos llevan
// al jugador al otro lado de las islas o a la fila del fondo.
const compra={
  start:()=>({hechos:0}),
  action(e,x,z){
    const p=puesto(x,z)
    if(!p)return null
    if(e.hechos===3)return 'Hacer otra compra'
    if(e.siguiente && p!==e.siguiente)return 'Buscar el puesto '+e.siguiente.n
    return 'Pedir '+p.nombre.toLowerCase()
  },
  operate(e,sim){
    const p=puesto(...this.local(sim.walker.x,sim.walker.z))
    if(e.hechos===3){
      e.hechos=0
      e.siguiente=null
    }
    if(e.siguiente && p!==e.siguiente)return 'Busca '+e.siguiente.nombre.toLowerCase()+' en el puesto '+e.siguiente.n
    e.ultimo=p
    e.detalle=1.573
    e.hechos++
    if(e.hechos===3){
      sim.event('bell',1)
      return '¡Compra completa! · Tres puestos de la plaza'
    }
    const siguiente=e.siguiente=puestos[(p.i+(e.hechos===1?3:2))%puestos.length]
    return e.hechos+'/3 · Ahora '+siguiente.nombre.toLowerCase()+' en el puesto '+siguiente.n
  },
  advanceMotion(e,dt,sim){
    if(e.detalle)e.detalle=puesto(...this.local(sim.walker.x,sim.walker.z))===e.ultimo?Math.max(0,e.detalle-dt):0
  },
  detailView(hour,aspect,e){
    const {x,z,s}=e.ultimo
    const punto=(v,h)=>{
      const [u,w]=this.point(x-s*.316,z+s*v)
      return [u,this.y+h,w]
    }
    return {eye:punto(.978,1.859),target:punto(.029,1.146),fov:Math.min(1.47,.986/Math.min(aspect,1)),
      inside:true,hideActor:true,hour,yaw:this.yaw+(s<0?Math.PI:0)}
  }
}

export function pescaderias(city,v,yaw){
  const {access,streetWalk,carAccess,continueOnFoot}=v
  const w=10.513,d=10.665,origen=offset(access,0,-d-2.057,yaw)
  const name='Pescaderías del Mercado Central'
  registerRoom(city,districtRooms.pescaderias,[...origen,1,yaw],city.land.base(...access)-altura,{
    name,title:name,label:name+' · Juan Leal',aliases:'Plaza de abastos pescadería semisótano pescado marisco',
    w,d,h:3.708,carAccess,streetWalk,continueOnFoot,
    doors:[[0,d+2.057,2.412]],exitDistance:0,exit:[0,d-.241],
    level:nivel,ceiling:(x,z)=>Math.abs(x)<1.65 && z>pie?3.708+altura:3.708,
    entry:[0,d-.845,0,.335],exitAt:(x,z)=>Math.abs(x)<1.493 && z>d-1.242?0:null,
    exitLabels:['Salir a Juan Leal'],draw:sala,reach:.5,
    arrivals:{CompraPlaza:[-5.623,2.412,0,.168]},
    hint:'Baja las escaleras. Pide en un puesto y busca los dos siguientes por su número.',...compra
  })
}
