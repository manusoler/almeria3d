import { M } from './mesh.js'
import { mix, pose } from './math.js'
import { paño } from './levante-arquitectura.js'

export const arena=0xffdf83,rojo=0xba382c,hierro=0x822e27,cristal=0x324657
const azul=0x346fab,marfil=0xeee9d9,ocre=0xf5c472
const control=38.7,cubierta=42.56

// Los cuatro tubos siguen también la pendiente de la escalera de Capitanía.
export function baranda(m,[x,y,z],[u,h,v]){
  const n=Math.ceil(Math.hypot(u-x,v-z)/1.52)
  for(const t of [.22,.49,.76,1.04]){
    const r=t>1?.052:.036
    m.tube([x,y+t,z],[u,h+t,v],r,r,rojo,M.metal,5,false)
  }
  for(let i=0;i<=n;i++){
    const t=i/n,b=mix(y,h,t)
    m.tube([mix(x,u,t),b-.14,mix(z,v,t)],[mix(x,u,t),b+1.06,mix(z,v,t)],.048,.048,hierro,M.metal,4,false)
  }
}

function balcon(m,l,r,y,z){
  baranda(m,[l,y,z],[r,y,z])
  baranda(m,[l,y,-z],[r,y,-z])
  baranda(m,[r,y,-z],[r,y,z])
}

// La sala vuela hacia el morro (+X). El vidrio se abre hacia fuera en
// tres caras y deja una pasarela más ancha al pie que bajo el alero.
function sala(m){
  for(const [y,l,r,d] of [[control,-3.48,9.12,5.51],[cubierta,-3.76,10.18,5.96]]){
    m.box((l+r)/2,y-.21,0,r-l,.42,d*2,hierro,M.metal)
    m.box((l+r)/2,y-.06,0,r-l+.09,.15,d*2+.09,rojo,M.metal)
  }
  const pie=[[-2.73,3.98],[7.49,3.98],[7.49,-3.98],[-2.73,-3.98]]
  const techo=[[-2.73,4.87],[8.46,4.87],[8.46,-4.87],[-2.73,-4.87]]
  for(let j=0;j<3;j++){
    const p=(ring,t,y)=>[mix(ring[j][0],ring[j+1][0],t),y,mix(ring[j][1],ring[j+1][1],t)]
    const abajo=t=>p(pie,t,control+.52),arriba=t=>p(techo,t,cubierta-.84)
    const n=j===1?7:9
    m.quad(p(pie,0,control),p(pie,1,control),abajo(1),abajo(0),ocre,M.plaster)
    m.quad(arriba(0),arriba(1),p(techo,1,cubierta-.4),p(techo,0,cubierta-.4),rojo,M.metal)
    for(let i=0;i<n;i++){
      const a=i/n,b=(i+1)/n
      m.quad(abajo(a),abajo(b),arriba(b),arriba(a),i%3?0x25394a:0x314757,M.window)
      m.tube(abajo(a),arriba(a),.076,.076,hierro,M.metal,5,false)
    }
    for(const f of [abajo,arriba])m.tube(f(0),f(1),.101,.101,rojo,M.metal,6,false)
  }
  for(const s of [-1,1]){
    for(const x of [-1.77,2.49,7.49])m.box(x,cubierta-.438,5.424*s,.75,.062,.236,0xffebb2,M.lamp)
    for(const x of [-1.77,2.88,6.88])m.box(x,control-.446,4.939*s,.59,.071,.214,0xffebb2,M.lamp)
    m.box(-2.72,control+1.74,3.32*s,.14,3.5,2.93,cristal,M.window)
    const z=2.19*s
    m.tri([0,control-.37,z],[0,control-2.15,z],[8.68,control-.37,z],hierro,M.metal,[0,0,s])
    m.tube([0,control-2.13,z],[8.68,control-.41,z],.121,.121,rojo,M.metal,5,false)
  }
}

function radar(m){
  m.box(1.81,48.91,0,4.02,.29,4.1,hierro,M.metal)
  m.post(2.64,49,0,1.36,.293,rojo,M.metal,8,.179)
  m.at(pose(2.64,50.43,0,.81),()=>m.box(0,0,0,5.78,.169,.476,marfil,M.metal))
  for(let i=0;i<5;i++)m.post(-1.91,51.57+i*2.33,0,2.34,.154,i%2?marfil:rojo,M.metal,6)
  m.post(-1.91,63.17,0,3.79,.084,marfil,M.metal,5,.051)
  m.post(-1.91,66.93,0,.26,.136,0xff4539,M.beacon,6)
  for(const y of [52.73,61.98])m.tube([-2.52,y,0],[-3.37,y,0],.47,.89,marfil,M.metal,10)
}

// Se distingue desde el Cable y los ferris aun sin cargar las barandas.
export function torreSalvamento(m){
  m.box(-8.98,25.39,0,2.44,52.46,7.53,azul,M.metal,false)
  m.box(-5.65,24.14,0,4.31,49.76,4.79,ocre,M.plaster,false)
  m.box(-1.79,25.39,0,3.58,52.46,5.42,arena,M.plaster,false)
  m.box(.034,19.02,0,.11,38.33,3.36,cristal,M.window,false)
  for(const s of [-1,1]){
    m.box(.097,19.02,s*1.67,.139,38.34,.116,rojo,M.metal,false)
    m.box(-7.835,25.51,s*3.61,.192,52.1,.311,0x68a1cf,M.metal,false)
  }
  sala(m)
  radar(m)
}

function emblema(m){
  const oro=0xf3cb76
  m.tube([0,0,0],[0,0,.076],1.054,1.054,0x193458,M.metal,20)
  m.tube([0,.42,.071],[0,.42,.114],.161,.161,oro,M.metal,10)
  const trazo=(x,y,u,v)=>m.tube([x,y,.107],[u,v,.107],.053,.053,oro,M.metal,5,false)
  trazo(0,.35,0,-.55)
  trazo(-.36,.12,.36,.12)
  for(const s of [-1,1]){
    trazo(0,-.55,s*.48,-.4)
    trazo(s*.48,-.4,s*.65,-.13)
  }
}

function antenas(m){
  balcon(m,0,3.77,49.065,2.01)
  m.box(.046,50.166,0,.144,2.231,1.687,hierro,M.metal)
  m.box(.139,50.401,0,.057,1.624,1.454,cristal,M.window)
  m.box(-6.472,49.8,1.323,1.481,1.86,1.122,0x535f6c,M.shutter)
  m.tube([-1.91,61.06,.53],[-1.91,61.06,1.524],.36,.74,marfil,M.metal,10)
  m.post(-1.91,61.81,1.115,1.535,.064,rojo,M.metal,5)
  for(const y of [52.48,57.14,61.8]){
    m.box(-1.91,y,0,2.78,.086,2.79,hierro,M.metal)
    m.post(-.68,y,1.22,2.32,.049,marfil,M.metal,5)
  }
  for(let i=0;i<4;i++)m.at(pose(-1.91,51.62,0,i*Math.PI/2),()=>{
    for(let k=0;k<5;k++){
      const y=k*2.33,c=k%2?marfil:rojo
      m.tube([.63,y,.63],[.63,y+2.33,.63],.071,.071,c,M.metal,5,false)
      m.tube([-.63,y,.63],[.63,y,.63],.048,.048,c,M.metal,4,false)
      for(const s of [-1,1])m.tube([s*.63,y,.63],[-s*.63,y+2.33,.63],.041,.041,c,M.metal,4,false)
    }
    m.tube([.63,11.65,.63],[0,12.69,0],.043,.043,rojo,M.metal,4,false)
  })
}

export function detalleTorre(m){
  for(const s of [-1,1]){
    for(let i=3;i<11;i++){
      const y=i*3.22+1.69
      m.tube([-.96,y,2.707*s],[-.96,y,2.754*s],.292,.292,0x984539,M.metal,12)
      m.tube([-.96,y,2.751*s],[-.96,y,2.769*s],.226,.226,0x2d3037,M.window,12)
    }
    m.at(pose(-1.79,48.31,s*2.708,s<0?Math.PI:0),()=>emblema(m))
    baranda(m,[-7.76,49,2.35*s],[-3.54,49,2.35*s])
  }
  m.at(pose(-10.211,0,0,Math.PI/2),()=>{
    m.at(pose(0,47.51,0),()=>emblema(m))
    for(let i=4;i<=14;i++)if(i!==13)paño(m,2.803,3.22*i-.37,.02,1.06,.54,rojo,M.shutter)
  })
  for(let i=0;i<12;i++){
    const y=i*3.22
    for(let j=0;j<3;j++){
      m.box(.106,y+.29+j*1.07,0,.083,.069,3.37,rojo,M.metal)
      if(i<11 && (i+j)%3===0)m.box(.099,y+1.892,(j-1)*1.09,.025,1.02,1.054,i%4?0x657785:0x984436,M.window)
    }
  }
  for(const z of [-.556,.556])m.box(.134,19.1,z,.078,38.37,.078,rojo,M.metal)
  for(const y of [6.45,9.67]){
    m.box(.58,y-.098,0,1.21,.19,3.638,ocre,M.plaster)
    balcon(m,.081,1.126,y,1.79)
  }
  balcon(m,-3.43,9.08,control,5.46)
  balcon(m,-3.71,10.14,cubierta,5.91)
  for(let i=0;i<9;i++){
    m.box(i+.39,control-.528,0,.106,.23,10.92,hierro,M.metal)
    m.box(i+.99,cubierta-.494,0,.087,.181,11.9,hierro,M.metal)
  }
  for(const s of [-1,1]){
    m.post(9.046,control,s*4.86,1.171,.064,hierro,M.metal,6)
    m.box(8.99,control+1.26,s*4.86,.52,.25,.381,hierro,M.metal)
    m.box(9.27,control+1.26,s*4.86,.052,.203,.32,0xffefcf,M.lamp)
    m.post(-3.29,cubierta,s*4.62,2.74,.041,marfil,M.metal,5)
  }
  antenas(m)
}
