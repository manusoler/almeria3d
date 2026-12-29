import { castilloMesa, juegoCastillo, mesaGabinete } from './castillo-mesa.js'
import { esperaNeuro, plantaGabinete, sillaGabinete } from './espera-neuro.js'
import { letters } from './lettering.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { districtRooms, registerRoom } from './rooms.js'

const w=3.118,d=4.681,h=3.071
const marfil=0xfffaeb,roble=0xd6ac75,nogal=0x92633c,azul=0x235678,verde=0x568b80
const coral=0xd96658,arena=0xefd291

function divan(m,r){
  const x=2.276,z=-1.978
  r.block(x,z,1.116,2.351,1.038)
  m.at(pose(x,0,z),()=>{
    for(const a of [-1,1])for(const s of [-1,1])
      m.tube([.43*s,0,1.061*a],[.369*s,.265,.995*a],.029,.056,nogal,M.iroko,9)
    m.box(0,.229,0,.922,.127,2.201,0x346358,M.cloth)
    m.box(0,.374,0,.947,.201,2.202,verde,M.cloth)
    for(const s of [-1,1])m.tube([s*.476,.454,-1.08],[s*.476,.454,1.08],.008,.008,0xb9d7c0,M.cloth,6)
    // El respaldo corto se prolonga en un brazo bajo junto a la pared.
    m.at(pose(0,.678,-.913,0,-.372),()=>{
      m.box(0,0,0,.961,.784,.168,0x48796e,M.cloth)
      m.box(0,0,.076,.95,.771,.103,verde,M.cloth)
      m.tube([-.479,.36,.027],[.479,.36,.027],.071,.071,verde,M.cloth,16)
    })
    m.box(.452,.581,-.287,.118,.292,1.379,verde,M.cloth)
    m.tube([.452,.719,-.988],[.452,.719,.41],.059,.059,0x48796e,M.cloth,12)
    m.at(pose(-.035,.681,-.532,.224,-.482,-.073),()=>{
      m.ellipsoid(0,0,0,.348,.227,.139,arena,M.cloth,18,9)
      m.ellipsoid(0,0,.139,.028,.028,.007,coral,M.cloth,9,4)
    })
    m.box(.011,.483,.663,.979,.022,.523,0xebd4b8,M.linen)
    for(const v of [.468,.506,.823,.861])m.box(.011,.497,v,.981,.009,.018,coral,M.cloth)
    m.box(-.468,.361,.663,.022,.28,.523,0xebd4b8,M.linen)
    for(let i=0;i<18;i++)m.post(-.467,.167,.41+i*.03,.062,.005,0xebd4b8,M.cloth,5)
  })
}

function mesa(m,r){
  const [x,y,z]=mesaGabinete
  r.block(x,z,2.032,1.008,y)
  m.box(x,y-.04,z,2.016,.08,.989,roble,M.iroko)
  for(const s of [-1,1]){
    m.box(x+.932*s,.342,z,.086,.684,.893,marfil,M.plaster)
    m.box(x+.932*s,.048,z,.097,.096,.896,nogal,M.iroko)
  }
  m.box(x,.488,z-.345,1.796,.365,.061,roble,M.iroko)
  m.post(x-.855,y,z-.237,.127,.073,azul,M.porcelain,11,.083)
  for(let i=0;i<7;i++){
    const a=2.4*i,u=Math.cos(a),v=Math.sin(a)
    const b=[x-.855+.084*u,y+.189+.062*(i%2),z-.237+.084*v]
    m.tube([x-.855,y+.062,z-.237],b,.01,.01,[verde,arena,coral,roble,marfil][i%5],M.iroko,6)
    m.tube(b,[b[0]+u*.009,b[1]+.021,b[2]+v*.009],.01,.001,nogal,M.iroko,6)
  }
  m.at(pose(x+.846,y,z+.087,-.115),()=>{
    m.box(0,.023,0,.233,.046,.346,coral,M.cloth)
    m.box(0,.048,0,.221,.01,.331,marfil)
    for(let i=0;i<5;i++)m.box(0,.054,.042+i*.019,.144,.002,.003,0x99aabc)
  })
  sillaGabinete(m,r,x,-2.947,0,azul)
  sillaGabinete(m,r,-.514,-1.167,-Math.PI+.182,arena)
  castilloMesa(m,r)
}

function rincon(m,r){
  const colores=[0xc75f4e,azul,marfil,verde,arena,0x73a9c5]
  m.box(-1.512,.493,-4.413,2.437,.963,.463,roble,M.iroko)
  r.block(-1.512,-4.413,2.456,.485,1.026)
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
    const x=-2.297+i*.786,y=.118+.432*j
    m.box(x,y+.167,-4.181,.717,.351,.023,nogal,M.iroko)
    if(i===j){
      m.box(x,y+.133,-4.14,.663,.317,.083,colores[4*i],M.cloth)
      m.box(x,y+.183,-4.094,.126,.041,.018,marfil)
    }else for(let k=0;k<8;k++){
      const u=x-.303+k*.082,alto=.183+.037*((i+j+3*k)%5)
      m.box(u,y+alto/2-.011,-4.146,.079,alto,.062,colores[(5*k+i)%6],M.cloth)
      m.box(u,y+.047,-4.112,.067,.017,.007,marfil)
    }
  }
  plantaGabinete(m,-.649,.98,-4.381,.41)
  for(const x of [-2.349,-1.685,-1.021]){
    m.box(x,1.851,-4.646,.554,.746,.052,roble,M.iroko)
    m.box(x,1.851,-4.616,.508,.695,.011,marfil)
    const k=x< -2?0:x< -1.5?1:2
    for(let j=0;j<4;j++)m.ellipsoid(x,1.887-j*.038,-4.605+j*.007,.208-j*.041,.215-j*.036,.006,
      colores[(k*2+j)%6],M.plaster,18,9)
    m.box(x,1.637,-4.57,.501,.217,.015,marfil)
  }
  // La ventana de la consulta da luz sin mostrar el interior de la finca contigua.
  r.block(1.583,-4.543,2.569,.283,2.74)
  m.at(pose(1.583,1.723,-4.629,0),()=>{
    m.box(0,0,0,2.157,1.811,.069,marfil)
    m.box(0,0,.044,2.032,1.673,.044,0xb9dbe1,M.lamp)
    for(let i=0;i<16;i++)m.box(0,.778-.094*i,.074,2.027,.017,.027,0xe9f3ea)
    m.box(0,0,.091,.07,1.662,.074,marfil)
    m.box(0,-.871,.083,2.188,.073,.267,marfil)
    for(const s of [-1,1])for(let i=0;i<4;i++)
      m.post(s*(.971+.076*i),-1.446,.156,2.45,.063,i%2?0xb5c9ba:0xccd6c6,M.cloth,8)
  })
  plantaGabinete(m,2.532,0,-3.96,1.09)
  r.block(2.532,-3.96,1.044,.934,1.691)
  m.at(pose(3.043,1.919,-1.927,Math.PI/2),()=>{
    m.tube([0,0,0],[0,0,.078],.283,.283,0x4c575c,M.metal,28)
    m.tube([0,0,.078],[0,0,.086],.269,.269,marfil,M.plaster,28)
    for(const [x,y] of [[-.142,.089],[.178,.128]])m.tube([0,0,.089],[x,y,.089],.012,.008,azul,M.metal,6)
    m.box(0,-.662,0,1.944,.038,.291,marfil)
    for(let i=0;i<5;i++)m.box(.513+i*.061,-.546,.033,.059,.197,.162,colores[i],M.cloth)
  })
}

function consulta(m,r,techo,suelo,luz){
  m.floor(0,0,0,w*2,d*2,0xe8dbc6,M.marble)
  techo.box(0,h+.053,0,w*2+.23,.106,d*2+.23,marfil,M.plaster)
  for(const s of [-1,1]){
    techo.box((w+.063)*s,h/2,0,.126,h+.021,2*d,marfil,M.plaster)
    techo.box(0,h/2,(d+.061)*s,2*w+.258,h+.021,.122,marfil,M.plaster)
    m.box((w-.025)*s,.065,0,.05,.13,d*2,0xe7d5be)
    for(const z of [-3.116,-1.218,2.375]){
      techo.post(1.476*s,h-.034,z,.034,.139,0xe1d7bc,M.metal,12)
      techo.post(1.476*s,h-.038,z,.014,.112,0xfffae8,M.lamp,12)
    }
  }
  // Puerta lateral de la sala de espera a la consulta. El paso central
  // queda libre entre la silla de la mesa y el pie del diván.
  for(const [a,b] of [[-w,-2.481],[-.881,w]]){
    const x=(a+b)/2
    m.box(x,h/2,.783,b-a,h,.181,0xe3d8c8,M.plaster)
    r.block(x,.783,b-a,.198)
  }
  m.box(-1.681,2.711,.783,1.601,.726,.181,0xe3d8c8,M.plaster)
  for(const s of [-1,1])m.box(-1.681+s*.788,1.172,.783,.112,2.344,.235,marfil)
  m.box(-1.681,2.342,.783,1.691,.117,.235,marfil)
  m.box(-1.681,2.606,.893,.967,.213,.042,azul)
  letters(m,'GABINETE 5',[-1.681,2.606,.919],[1,0],.78,.116,marfil)
  esperaNeuro(m,r,luz)
  divan(m,r)
  rincon(m,r)
  mesa(m,r)
  for(const q of r.obstacles){
    if(q.h>=2)continue
    luz.at(pose(q.u,.006,q.v,q.angle),()=>luz.shade(0,0,0,3.54*q.w+.18,3.54*q.d+.18,q.h<.91?.427:.764))
  }
}

export function gabinete(city,yaw,acceso){
  const {access,streetWalk,carAccess,continueOnFoot}=acceso
  const origen=offset(access,0,-d-2.38,yaw)
  registerRoom(city,districtRooms.neuro,[...origen,1,yaw],city.land.base(...access)+9.517,{
    name:'Neuroeducamos',title:'Gabinete de Neuroeducamos',label:'Neuroeducamos · 3.ª planta',
    aliases:'Paseo de Almería 27 oficina 5 psicología infantil mesa diván juego madera Alcazaba',w,d,h,
    carAccess,streetWalk,continueOnFoot,doors:[[0,d+2.38,2.411]],exitDistance:0,
    entry:[.007,3.883,-.084,.057],exit:[0,d-.241],exitAt:(x,z)=>Math.abs(x)<.994 && z>d-1.161?0:null,
    exitLabels:['Bajar al Paseo de Almería'],draw:consulta,glazed:true,
    hint:'Tercera planta · Pasa por la puerta de la izquierda y busca los bloques de madera en la mesa.',
    arrivals:{CastilloMesa:[-1.822,-.934,.568,.272]},reach:.473,
    ...juegoCastillo
  })
}
