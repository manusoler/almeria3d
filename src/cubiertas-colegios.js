import { arco, frente, paño } from './levante-arquitectura.js'
import { along, distance, pose, TAU } from './math.js'
import { M, tint } from './mesh.js'
import { tejado } from './portadas.js'

const teja=0xb36a4c,remate=0xd38c68,piedra=0xe6d4bb
const cota=([x,z],h)=>[x,h,z]

// Dos vertientes entre los aleros de la calle y del patio. Las cuatro
// limatesas siguen las esquinas de cada parcela, incluso las oblicuas.
export function faldones(m,borde,interior,h,r,detalle,{corte=0,abierto=false}={}){
  const caballete=borde.map((a,i)=>along(a,interior[i],.5))
  for(let i=abierto?1:0;i<4;i++){
    const j=(i+1)%4
    const a=cota(borde[i],h),c=cota(caballete[i],h+r),e=cota(interior[i],h)
    if(!i && corte){
      for(const s of [-1,1]){
        const partir=perfil=>{
          const [p,q]=perfil
          return along(p,q,(s*corte-p[0])/(q[0]-p[0]))
        }
        const tramo=perfil=>s<0?[perfil[0],partir(perfil)]:[partir(perfil),perfil[1]]
        vertiente(m,tramo(borde),tramo(caballete),tramo(interior),h,r,detalle)
        const p=cota(partir(borde),h),q=cota(partir(caballete),h+r),t=cota(partir(interior),h)
        if(s<0)m.tri(p,t,q,teja,M.plaster)
        else m.tri(p,q,t,teja,M.plaster)
      }
    }else{
      const tramo=perfil=>[perfil[i],perfil[j]]
      vertiente(m,tramo(borde),tramo(caballete),tramo(interior),h,r,detalle)
    }
    if(!abierto || i!==1){
      m.tube(a,c,.086,.086,remate,M.plaster,5,false)
      m.tube(c,e,.086,.086,remate,M.plaster,5,false)
    }
  }
}

function vertiente(m,borde,centro,interior,h,r,detalle){
  const [a,b]=borde.map(p=>cota(p,h))
  const [c,d]=centro.map(p=>cota(p,h+r))
  const [e,f]=interior.map(p=>cota(p,h))
  const w=distance(...borde),l=distance(borde[0],interior[0])*.5
  m.quad(a,b,d,c,teja,M.tile,[0,0,w*.734,l])
  m.quad(c,d,f,e,tint(teja,.946),M.tile,[0,0,w*.689,l])
  m.tube(c,d,.109,.109,remate,M.plaster,6,false)
  if(detalle){
    m.tube(a,b,.092,.092,remate,M.plaster,5,false)
    m.tube(e,f,.081,.081,remate,M.plaster,5,false)
  }
}

export function dosAguas(m,x,frente,fondo,w,h,r,detalle,color=teja,limas=remate){
  const a=[x-w/2,h,frente],b=[x+w/2,h,frente],c=[x,h+r,frente]
  const e=[a[0],h,fondo],f=[b[0],h,fondo],p=[x,h+r,fondo]
  const d=frente-fondo
  m.tri(a,b,c,piedra,M.marble)
  m.tri(f,e,p,piedra,M.marble)
  m.quad(a,c,p,e,color,M.tile,[0,0,w*.416,d*.67])
  m.quad(c,b,f,p,color,M.tile,[0,0,w*.416,d*.67])
  m.tube(c,p,.114,.114,limas,M.plaster,6)
  for(const [u,v] of [[a,e],[b,f]]){
    m.tube(u,v,.085,.085,limas,M.plaster,5,false)
    if(detalle){
      const n=Math.floor(d/.839)
      for(let j=1;j<n;j++){
        const z=frente-d*j/n
        m.tube([u[0],h,z],[x,h+r,z],.043,.037,limas,M.plaster,4,false)
      }
    }
  }
}

const patios=[
  [[-8.016,-9.821],[-15.251,-9.814],[-16.086,-10.663],[-16.025,-23.211],[-15.215,-23.893],[-7.981,-23.862]],
  [[8.146,-9.293],[8.216,-23.991],[16.381,-23.919],[17.504,-22.927],[16.844,-10.171],[16.217,-9.282]]
]

function galeria(m,p,detalle,suelo){
  for(let i=0;i<p.length;i++){
    const {x,z,w,yaw}=frente(p,i)
    m.at(pose(x,0,z,yaw),()=>{
      m.box(0,16.356,.034,w+.122,.31,.334,piedra,M.marble)
      if(w<2.1)return
      const n=Math.round(w/2.673),base=suelo(x,z)
      if(detalle)for(const y of [5.576,11.233])m.box(0,y,.052,w,.161,.247,piedra,M.marble)
      for(let j=0;j<n;j++){
        const u=(j+.5-n*.5)*w/n
        for(const y of [2.713,8.194,13.689]){
          const pie=y<4?base-.247:y-1.024
          paño(m,u,(pie+y+1.018)*.5,.042,1.321,y+1.018-pie,0x443630,M.window)
          if(!detalle)continue
          const q=k=>[u+.67*Math.cos(k*Math.PI/8),y+1.018+.67*Math.sin(k*Math.PI/8),.044]
          for(let k=0;k<8;k++)m.tri([u,y+1.018,.044],q(k),q(k+1),0x413331,M.plaster)
          arco(m,u,y+1.018,.084,.721,.107,piedra,8)
          for(const s of [-1,1])paño(m,u+s*.711,(pie+y+1.018)*.5,.086,.108,y+1.018-pie,piedra)
          if(y>4)m.box(u,pie,.071,1.667,.132,.231,piedra,M.marble)
        }
      }
    })
  }
}

function iglesia(m,detalle,suelo){
  const h=16.247
  faldones(m,[[-26.017,.053],[26.036,.053],[28.238,-41.946],[-25.576,-41.811]],
    [[-18.636,-7.082],[19.934,-6.612],[21.866,-34.947],[-18.757,-34.114]],h,1.259,detalle,{corte:7.655})
  for(const p of patios)galeria(m,p,detalle,suelo)
  // La nave central continúa la pendiente del frontón sobre la puerta.
  m.box(0,16.795,-17.565,7.605,1.161,34.934,0xdac6a7,M.marble)
  dosAguas(m,0,.038,-35.035,7.775,17.356,1.237,detalle)
  for(const s of [-1,1]){
    m.box(s*5.766,16.521,-3.851,3.892,.769,7.594,piedra,M.marble)
    dosAguas(m,s*5.844,-.074,-25.976,4.039,16.913,.789,detalle)
    m.box(s*5.824,16.518,-16.748,3.953,.824,18.442,0xd4bea4,M.marble)
  }
  // Encuentro de las naves bajo la pequeña cubierta de ocho faldones.
  const z=-27.17,tapa=[0,20.657,z]
  m.post(0,16.212,z,2.79,4.273,0xe3c7a6,M.marble,8)
  m.post(0,18.897,z,.202,4.39,piedra,M.marble,8)
  for(let i=0;i<8;i++){
    const p=a=>[4.482*Math.cos(a),19.09,z+4.482*Math.sin(a)]
    const a=p(-TAU*i/8),b=p(-TAU*(i+1)/8)
    m.tri(a,b,tapa,i%2?teja:0xc98665,M.tile)
    m.tube(a,tapa,.079,.071,remate,M.plaster,5,false)
  }
}

export function patiosCompania(sede){
  const {b,punto}=sede
  if(b.points.length!==4 || b.holes || Math.abs(sede.f.w-51.838)>.14)return
  b.holes=patios.map(p=>p.map(([x,z])=>punto(x,z)))
  b.height+=4.476
  sede.cubierta=iglesia
}

// Los dos laterales del patio de La Salle llegan hasta la trasera del
// edificio principal, más alto. No hay un cuarto faldón a través del patio.
export function tejadosSalle(sede,aulas){
  if(Math.abs(sede.f.w-43.19)>.14)return
  sede.b.height+=1.721
  sede.cubierta=(m,detalle)=>{
    m.at(pose(0,12.437,-4.951,Math.PI*.5),()=>tejado(m,0,0,0,10.155,43.602,1.551,detalle,teja))
  }
  if(!aulas || aulas.b.points.length!==10)return
  aulas.b.height+=1.792
  aulas.cubierta=(m,detalle)=>{
    faldones(m,[[-21.658,-9.873],[21.835,-9.873],[22.892,-82.821],[-20.65,-83.432]],
      [[-11.002,-9.873],[11.216,-9.873],[12.021,-72.84],[-10.087,-73.211]],9.137,1.635,detalle,{abierto:true})
  }
}

export function tejadoStella(sede){
  if(Math.abs(sede.f.w-40.082)>.14)return
  sede.b.height+=1.534
  sede.cubierta=(m,detalle)=>{
    m.at(pose(0,10.492,-3.87,Math.PI*.5),()=>tejado(m,0,0,0,8.122,40.119,1.363,detalle,teja))
  }
}

export function tejadoTorre(sede,torre,sur){
  if(!torre || Math.abs(torre.f.w-7.7)>.49)return
  const {f}=torre
  const w=sur?8.413:8.618
  torre.b.height+=1.508
  torre.cubierta=(m,detalle)=>{
    // Los dos frentes se apartan ligeramente de la alineación de las
    // aulas. El eje de las cumbreras, en cambio, es común.
    m.at(pose(0,13.43,0,sede.f.yaw-f.yaw),()=>{
      m.box(0,-.116,-8.326,w,.261,17.598,0xf3e7d8,M.marble)
      tejado(m,0,.026,-8.326,w+.191,17.773,1.31,detalle,teja)
    })
  }
}
