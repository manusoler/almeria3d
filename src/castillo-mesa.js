import { M, Mesh } from './mesh.js'
import { mix, mul, pose, smooth } from './math.js'

// Todas las posiciones están medidas desde el centro del tablero.
export const mesaGabinete=[-1.159,.764,-2.047]
const arco=0xe0894c,piedra=0xecc379,azul=0x2d8195,rojo=0xc74e43
const tiempo=.68
const piezas=[
  ['Portón de entrada',[-.414,.102,-.67],[0,.061,0],.011],
  ['Muralla izquierda',[-.563,-.192,.445],[-.158,.02,.319],.011],
  ['Muralla derecha',[.466,.203,.371],[.158,.02,-.319],.011],
  ['Torre de la Pólvora',[-.243,-.155,.73],[-.287,-.021,0],.011],
  ['Torre de la Noria',[.441,-.144,-.217],[.287,-.021,0],.011],
  ['Torre del Homenaje',[.026,-.278,-.337],[0,-.153,0],.011]
]

function pieza(i){
  const m=new Mesh()
  if(i===0){
    for(const s of [-1,1])m.box(.065*s,.055,0,.048,.11,.09,arco,M.iroko)
    m.box(0,.122,0,.178,.028,.09,arco,M.iroko)
    m.box(0,.14,0,.188,.012,.102,azul,M.iroko)
    for(let k=-2;k<=2;k++)m.box(.037*k,.157,0,.018,.023,.09,arco,M.iroko)
  }else if(i<3){
    m.box(0,.05,0,.159,.1,.041,piedra,M.iroko)
    for(let k=-2;k<=2;k++)m.box(.033*k,.111,0,.014,.025,.041,piedra,M.iroko)
  }else{
    const h=i===5?.266:.194,w=i===5?.169:.122,c=i===5?arco:azul
    m.box(0,h/2,0,w,h,w,piedra,M.iroko)
    for(let j=0;j<4;j++)m.at(pose(0,0,0,j*Math.PI/2),()=>{
      m.box(0,h-.062,w*.5,.014,.052,.003,c)
      for(let k=-1;k<=1;k++)m.box(w*.397*k,h+.024,w*.393,w*.191,.029,w*.191,c,M.iroko)
    })
    m.box(0,h,0,w+.011,.019,w+.011,c,M.iroko)
    if(i===5){
      m.post(0,h,0,.154,.006,0x82572e,M.iroko)
      m.box(.048,h+.119,0,.091,.053,.008,rojo,M.cloth)
      m.box(.044,h+.119,.005,.009,.052,.003,0xfffcde)
      m.box(.048,h+.119,.005,.089,.009,.003,0xfffcde)
    }
  }
  return m
}

export function castilloMesa(m,r){
  const [x,y,z]=mesaGabinete
  const p=mul(pose(r.x,r.y,r.z,r.yaw),pose(x,y,z))
  m.box(x,y+.005,z,1.411,.01,.758,0x79a795,M.cloth)
  for(const [,,[u,v,a]] of piezas)m.at(pose(x+u,y+.011,z+v,a),()=>{
    m.floor(0,0,0,.148,.092,0xbad1ac,M.cloth)
  })
  r.mobiles=piezas.map(([,origen,fin,h],i)=>({
    mesh:pieza(i),
    motion(t,e=inicio()){
      const f=i<e.puestas-1?1:i>=e.puestas?0:smooth(0,tiempo,e.t)
      const [u,v,a]=origen.map((n,j)=>mix(n,fin[j],f))
      return mul(p,pose(u,h+1.153*f*(1-f),v,a))
    }
  }))
}

const inicio=()=>({puestas:0,t:0,detalle:false})
export const juegoCastillo={
  start:inicio,
  action(e,x,z){
    if(Math.abs(x-mesaGabinete[0])>1.085 || z< -1.61 || z>-.621)return
    if(e.puestas && e.t<tiempo)return 'Colocando la pieza…'
    if(e.puestas===piezas.length)return 'Desmontar el castillo'
    return 'Colocar '+(e.puestas+1)+' de '+piezas.length+' · '+piezas[e.puestas][0]
  },
  operate(e){
    if(e.puestas && e.t<tiempo)return
    if(e.puestas===piezas.length){
      Object.assign(e,inicio())
      return 'Las piezas vuelven al tablero'
    }
    const nombre=piezas[e.puestas++][0]
    e.detalle=true
    e.t=0
    return e.puestas===piezas.length?'¡La Alcazaba en miniatura!':nombre
  },
  advanceMotion(e,dt){
    if(e.puestas)e.t=Math.min(tiempo,e.t+dt)
  },
  detailView(hour,aspect){
    const [x,y,z]=mesaGabinete
    const c=(u,h,v)=>{
      const [a,b]=this.point(x+u,z+v)
      return [a,this.y+y+h,b]
    }
    const d=Math.max(1,1.12/aspect)
    return {eye:c(.083*d,.11+.632*d,.999*d),target:c(0,.126,0),hour,inside:true,hideActor:true,
      yaw:this.yaw-.083,fov:1.027}
  }
}
