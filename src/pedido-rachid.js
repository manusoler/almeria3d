import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { mix, mul, pose, smooth, TAU } from './math.js'
import { M, Mesh, tint } from './mesh.js'

const papel=0xfffaeb,acero=0xd4d8d9,negro=0x1d1b23,oro=0xffc749
const carnes=['pollo','ternera'],salsas=['yogur','picante']
const carne=[0xc77631,0x85432e],salsa=[0xfffdf3,0xe7331d]
const paso=2.383,entrega=1.332
const avance=e=>smooth(1.281,paso,e.t)
const elevar=e=>smooth(.028,.891,e.recogida||0)
const panEnLaBandeja=pose(0,.122,0,0,-.268)

// Los relieves desiguales del asador hacen visible el giro lento.
// Los dos locales crean sus mallas al entrar y las liberan al salir.
function espetón(i){
  const m=new Mesh()
  m.post(0,-.526,0,1.129,.018,acero,M.metal,8)
  for(let k=0;k<16;k++){
    const a=1.341*k,r=.162+.0048*k+.013*Math.sin(k*2.7)
    const x=.011*Math.cos(a),z=.013*Math.sin(a)
    m.post(x,-.412+k*.051,z,.055,r,tint(carne[i],.86+.25*Math.sin(a)),M.plaster,13,r+.016)
    for(let j=0;j<4;j++){
      const b=j*TAU/4+a
      m.at(pose(x+r*Math.sin(b),-.386+k*.051,z+r*Math.cos(b),-b,0,.26*Math.sin(a+j)),()=>{
        m.box(0,0,0,.083,.051,.041,tint(carne[i],j?.66:1.287))
      })
    }
  }
  return m
}

function bandeja(){
  const m=new Mesh()
  m.box(0,.009,0,.368,.015,.296,negro)
  m.box(0,.018,0,.354,.009,.281,papel)
  for(const s of [-1,1]){
    m.box(s*.182,.017,0,.009,.03,.295,negro)
    m.box(0,.017,s*.146,.37,.03,.009,negro)
    for(let j=-3;j<=3;j++)m.floor(j*.047,.023,s*.116,.026,.008,oro)
  }
  // Un cucurucho pequeño de patatas en la esquina libre del papel.
  m.at(pose(-.128,.029,.039,.159),()=>{
    m.floor(0,-.005,0,.084,.144,0xd8c6a9)
    m.box(0,.002,0,.081,.008,.109,0xc5291b)
    for(let i=0;i<8;i++){
      const x=(i%4-1.5)*.017,z=.026+Math.sin(i*2.35)*.015
      m.at(pose(x,.014+(i>>2)*.015,z,x*4,-.081-i*.015),()=>{
        m.box(0,0,0,.014,.014,.109+.016*Math.cos(i),i%2?0xf9cb65:0xe9a33b)
      })
    }
    for(const s of [-1,1])m.box(.039*s,.021,-.021,.003,.042,.071,0xa5221d)
    m.box(0,.042,-.021,.08,.003,.071,0xca291c)
    m.floor(0,.044,-.016,.056,.012,oro)
  })
  return m
}

// Dürüm abierto hacia el comensal, algo inclinado dentro del papel.
// La base de las verduras se oculta en el pan y asoma por la boca.
function rollo(i){
  const m=new Mesh()
  // Contacto del papel con la bandeja. La huella gira con el kebab.
  for(const s of [1,.82,.59]){
    const p=a=>[s*.078*Math.sin(a),.0246+(1-s)*.002,s*.134*Math.cos(a)-.013]
    for(let j=0;j<14;j++)m.tri(p(0),p((j+1)*TAU/16),p((j+2)*TAU/16),
      s===1?0xe7d8c2:s>.7?0xc1aa8d:0x9d7f63)
  }
  m.at(panEnLaBandeja,()=>relleno(m,i))
  return m
}

function relleno(m,i){
  const pan=0xebb977
  m.tube([0,0,-.142],[0,0,.118],.059,.072,pan,M.plaster,22)
  m.tube([0,0,-.157],[0,0,.007],.064,.075,papel,M.plaster,20)
  for(const z of [-.132,-.023])m.tube([0,0,z],[0,0,z+.019],.076+(z+.023)*.069,.077+(z+.023)*.069,negro,M.plaster,20)
  m.tube([0,0,.009],[0,0,.016],.073,.073,oro,M.plaster,20)
  for(let k=0;k<5;k++)m.tube([-.049,.047,.021+k*.019],[.039,.056,.031+k*.019],.003,.003,0xa05927,M.plaster,6)
  m.tube([0,0,.115],[0,0,.126],.062,.062,carne[i],M.plaster,20)
  for(let k=0;k<18;k++){
    const a=k*2.371,r=.013+.048*Math.sqrt(k/18)
    const c=[0x88af35,carne[i],0xd6432b,carne[i],0xafd03e,0x973b74][k%6]
    m.at(pose(r*Math.cos(a),r*Math.sin(a),.128+.011*Math.cos(2*k),.344*Math.sin(a),0,a),()=>{
      m.ellipsoid(0,0,0,.016,.009,.027,c,M.plaster,7,4)
    })
  }
  m.at(pose(0,.072,-.073,0,-Math.PI/2),()=>{
    paño(m,0,0,.002,.091,.058,negro)
    letters(m,'R',[0,0,.004],[1,0],.039,.061,oro)
  })
}

function aderezo(i){
  const m=new Mesh()
  m.at(panEnLaBandeja,()=>{
    const p=j=>[(j%2?1:-1)*.031,(j-3)*.016,.156]
    for(let k=0;k<6;k++)m.tube(p(k),p(k+1),.006,.006,salsa[i],M.plaster,7)
  })
  return m
}

const lado=x=>x<0?0:1
const inicio=()=>({carne:null,salsa:null,t:0,recogida:null,detalle:false})
const pedido=e=>'Kebab de '+carnes[e.carne]+(e.salsa?' picante':' con yogur')

export const pedidoRachid={
  start:inicio,
  action(e,x,z){
    if(Math.abs(x)>1.519 || z>1.564)return null
    if(e.carne==null)return 'Pedir kebab de '+carnes[lado(x)]
    if(e.salsa==null)return x<0?'Añadir salsa de yogur':'Añadir salsa picante'
    if(e.recogida!=null)return '¡Que aproveche!'
    return e.t<paso?'Ver la preparación':'Recoger el kebab'
  },
  operate(e,sim){
    const i=lado(this.local(sim.walker.x,sim.walker.z)[0])
    if(e.carne==null){
      e.carne=i
      return 'Kebab de '+carnes[i]+' · Yogur a la izquierda o picante a la derecha'
    }
    if(e.salsa==null){
      e.salsa=i
      e.detalle=true
      return pedido(e)
    }
    if(e.recogida==null && e.t>=paso){
      e.recogida=0
      return '¡Que aproveche!'
    }
    return pedido(e)
  },
  advanceMotion(e,dt,sim){
    if(e.salsa==null)return
    if(e.t<paso){
      e.t=Math.min(paso,e.t+dt)
      if(e.t===paso)sim.event('bell',1)
    }else if(e.recogida!=null){
      e.recogida+=dt
      if(e.recogida>=entrega)Object.assign(e,inicio())
    }
  },
  detailView(hour,aspect,e){
    const punto=(x,y,z)=>{
      const [u,v]=this.point(x,z)
      return [u,this.y+y,v]
    }
    // Acompañar el avance para que el aviso de recogida no cubra el pan.
    const avancePlato=avance(e),subida=elevar(e)
    return {eye:punto(.031,1.668+.133*subida,.726+.461*subida),
      target:punto(0,1.233-.078*avancePlato+.131*subida,-.317+.378*avancePlato+.736*subida),
      hour,inside:true,hideActor:true,yaw:this.yaw-.029,fov:Math.min(1.562,.874/Math.min(1,aspect))}
  }
}

// Las dos botellas cuelgan de una guía a la altura de la barra. La
// bandeja pasa bajo la salsa elegida, se centra y sale hacia el cliente.
export function cocinaRachid(m,r){
  const origen=pose(r.x,r.y,r.z,r.yaw)
  const situar=(...a)=>mul(origen,pose(...a))
  r.mobiles=[{mesh:bandeja(),motion:(t,e,f)=>f?.base}]
  m.box(0,1.734,-.698,.714,.043,.044,acero,M.metal)
  for(const i of [0,1]){
    const s=i*2-1,u=s*.211
    m.box(s*.351,1.405,-.698,.035,.689,.048,acero,M.metal)
    m.box(u,1.727,-.554,.027,.039,.334,acero,M.metal)
    m.post(u,1.498,-.399,.213,.057,salsa[i],M.plaster,13)
    m.post(u,1.437,-.399,.062,.015,salsa[i],M.plaster,13,.057)
    m.post(u,1.404,-.399,.038,.014,negro,M.metal,10)
    m.post(u,1.711,-.399,.019,.059,negro,M.metal,13)
    m.post(u,1.549,-.399,.088,.058,negro,M.plaster,13)
    paño(m,u,1.592,-.338,.166,.057,negro)
    letters(m,salsas[i],[u,1.59,-.334],[1,0],.152,.043,papel)
    const hilo=new Mesh()
    hilo.post(0,0,0,.216,.005,salsa[i],M.plaster,6)
    r.mobiles.push(
      {mesh:espetón(i),motion:t=>situar(s*.719,1.511,-r.d+.547,(i?1:-1)*t*.942)},
      {mesh:rollo(i),motion:(t,e,f)=>e?.carne===i && f?.comida},
      {mesh:hilo,motion:(t,e)=>e?.salsa===i && e.t>=.771 && e.t<1.244 && situar(u,1.191,-.399)},
      {mesh:aderezo(i),motion:(t,e,f)=>e?.salsa===i && e.t>=1 && f?.comida}
    )
  }
  r.frame=(t,e)=>{
    if(e?.salsa==null)return
    const listo=avance(e),subida=elevar(e)
    const u=(e.salsa?.211:-.211)*(1-listo)
    const z=mix(-.885,-.533,smooth(0,.689,e.t))+.559*listo+.736*subida
    const base=situar(u,1.077+.186*subida,z)
    return {base,comida:mul(base,pose(.011,0,0,-.702*listo))}
  }
}
