import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'

const arcilla=0xcd8b7b,salmon=0xf0af98,arena=0xefe1c7,piedra=0xe6d7c6
const marfil=0xf5ebd6,blanco=0xf3efe4,bronce=0x58473b,barro=0xbc8068,gris=0x625e56

export function compresor(m,x,y){
  m.box(x,y,.228,.787,.543,.368,0xd3cbbd,M.metal)
  m.tube([x-.102,y,.394],[x-.102,y,.425],.216,.216,gris,M.metal,10)
  for(let i=-2;i<=2;i++)paño(m,x-.102,y+i*.068,.432,.361,.017,blanco,M.metal)
  for(const s of [-1,1])m.box(x+s*.281,y-.286,.219,.066,.059,.463,gris,M.metal)
  paño(m,x+.249,y+.139,.426,.146,.039,0x44607c)
}

// Seleccionar entre una y cinco hojas de una galería. Las persianas
// individuales dejan ver el visillo y los reflejos en el hueco vecino.
function hueco(m,x,y,z,w,h,cerco,k,detalle){
  const n=Math.max(1,Math.min(5,Math.round(w/.877)))
  const u=k%2*.5+.011+((k>>4)%(6-n))*.096,v=((k>>1)%4)*.25
  const d=n===5?.96:.92
  paño(m,x,y,z,w,h,cerco,M.metal)
  paño(m,x,y,z+.016,w*d,h-.112,cerco===bronce?0xbaaca0:blanco,M.veranda,[u,v+.021,u+n*.095,v+.189])
  if(!detalle)return
  if(k%11<5 && w<4.2){
    const c=(k%11<3?1:.64)*(h-.093)
    paño(m,x,y+(h-c-.093)/2,z+.029,w*d,c,k%3?marfil:0xd9cbb7,M.shutter,[0,0,w,c])
  }
  for(let j=1;j<n;j++)paño(m,x+w*d*(j/n-.5),y,z+.037,.047,h-.046,cerco,M.metal)
  m.box(x,y-h/2,z+.041,w+.066,.067,.137,cerco,M.marble)
}

// Las bandas de mortero vuelven por las dos esquinas del bloque de 1975.
// Los dos pisos de arriba se recogen por detrás del frente de Artés.
function bandas({m,w,y,top,plantas,detalle,i},fondo=0,desde=0){
  const d=(top-y)/plantas
  paño(m,0,(y+top)/2,0,w,top-y,salmon)
  for(let j=desde;j<plantas;j++){
    const pie=y+j*d,alto=d*.596,c=pie+d*.532
    const z=j===plantas-1?0:fondo
    if(z)m.box(0,pie+d/2,z*.5,w,d,z,salmon)
    paño(m,0,c,z+.021,w,alto,arcilla,M.buffBrick,[0,0,w/3.224,alto/3.224])
    const artes=i===3,n=artes?7:Math.max(1,Math.round(w/3.516))
    const tramos=artes?[.063,.168,.294,.41,.596,.774,.91]:null
    for(let k=0;k<n;k++){
      const u=tramos?tramos[k]:(k+.5)/n,x=(u-.5)*w
      const ancho=artes?[1.502,2.428,2.882,1.486,6.113,1.553,3.319][k]:
        Math.min(w/n-.282,k%5===1 || k%5===2?3.367:k%3?1.693:2.387)
      const l=ancho>2.66?alto-.043:alto*.806
      const semilla=i*131+k*53+j*(k+17)
      hueco(m,x,c,z+.042,ancho,l,blanco,semilla,detalle)
      if(detalle && semilla%13===1 && ancho>1.82)
        m.at(pose(0,0,z),()=>compresor(m,x+ancho*.271,c-l/2-.224))
    }
    if(!detalle)continue
    for(let k=1;k<n;k+=4){
      const x=w*((artes?[.117,.23,.356,.462,.737,.837][k-1]:k/n)-.5)
      m.box(x,pie+d/2,z+.063,.047,d,.093,0xb87e68,M.metal)
    }
  }
  m.box(0,y+.031,fondo*.5,w,.181,fondo+.299,0xe4c3a9,M.marble)
  m.box(0,top-.116,.093,w,.236,.332,marfil,M.marble)
}

function mirador(m,x,pie,ancho,d,vuelo,color,semilla,detalle){
  const y=pie+.543,abierto=semilla%5===2
  m.box(x,pie+.194,vuelo/2,ancho,.653,vuelo+.114,color,M.marble)
  paño(m,x,pie+.242,vuelo+.066,ancho,.387,color,M.buffBrick,[0,0,ancho/3.216,.113])
  if(!abierto){
    const marco=semilla%2?bronce:blanco
    hueco(m,x,y+(d-.662)*.5,vuelo+.023,ancho-.053,d-.662,marco,semilla,detalle)
    for(const s of [-1,1]){
      const u=x+ancho*.5*s,v=(semilla%4)*.25
      m.quad([u,y,.015],[u,y,vuelo],[u,pie+d-.093,vuelo],[u,pie+d-.093,.015],
        marco===bronce?0xbfb8ad:blanco,M.veranda,[.608,v+.017,.798,v+.191],[s,0,0])
      if(detalle)for(const z of [.526*vuelo,vuelo])m.box(u,pie+d*.564,z,.079,d-.523,.084,marco,M.metal)
    }
  }else{
    hueco(m,x,pie+d*.474,.065,ancho-.196,d*.799,bronce,semilla,detalle)
    for(const v of [.647,.823,1.016])paño(m,x,pie+v,vuelo+.056,ancho,.057,gris,M.metal)
    if(detalle)for(const s of [-1,1])m.box(x+s*(ancho/2-.032),pie+.776,vuelo,.053,.493,.061,gris,M.metal)
  }
  m.box(x,pie+d-.071,vuelo/2,ancho,.146,vuelo+.078,color,M.marble)
}

function marfilPicos({m,w,y,top,plantas,detalle,i}){
  const d=(top-y)/plantas
  const ancho=i===28?14.872:w,l=-w/2,c=l+ancho/2
  paño(m,c,(y+top)/2,0,ancho,top-y,arena,M.buffBrick,[0,0,ancho/3.192,(top-y)/3.192])
  for(let j=0;j<plantas;j++){
    const pie=y+j*d,k=i*53+j*13
    if(i===16 || i===1){
      mirador(m,c,pie,w-.153,d,i===16?2.371:1.074,arena,k,detalle)
      continue
    }
    const n=Math.max(1,Math.round(ancho/3.624)),paso=ancho/n
    for(let a=0;a<n;a++){
      const x=l+(a+.5)*paso
      if(((i===28 || i===26) && a===1) || i===22){
        mirador(m,x,pie,paso-.109,d,1.356,arena,k+a,detalle)
        continue
      }
      if(paso<2.123)continue
      const v=pie+d*.526,an=Math.min(2.732,paso*.756)
      hueco(m,x,v,.053,an,d*.488,bronce,k+7*a,detalle)
      if(detalle && (k+7*a)%11===2)compresor(m,x+.417,v-d*.249-.112)
    }
    m.box(c,pie+.063,.042,ancho,.132,.137,arena,M.marble)
  }
  if(i===28){
    m.box(w/2-(w-ancho)/2,(y+top)*.5,.486,w-ancho,top-y,1.097,piedra,M.marble)
    m.at(pose(0,0,1.042),()=>portalDiez(m,l+ancho,w-ancho,y,d,plantas,detalle))
  }
}

// El portal de piedra del 10 corta la serie de ladrillo claro. La primera
// planta es plana y las cinco superiores vuelan entre los dos cuerpos ciegos.
function portalDiez(m,l,w,y,d,n,detalle){
  const x=l+w*.551
  paño(m,l+w/2,y+n*d/2,.017,w,n*d,piedra,M.marble,[0,0,w/3.612,n*d/3.612])
  for(let j=0;j<n;j++){
    const pie=y+j*d,k=j*39+12
    for(const u of [-4.448,3.172,4.876]){
      if(j===n-1 && u>5)continue
      hueco(m,x+u,pie+d*.494,.059,1.123,d*.718,bronce,k+Math.floor(u),detalle)
      paño(m,x+u,pie+.737,.119,1.147,.617,gris,M.rail,[0,0,1.338,.925])
    }
    if(j===0){
      for(const s of [-1,1])hueco(m,x+s*1.424,pie+d*.507,.06,1.328,d*.714,bronce,k,detalle)
      continue
    }
    mirador(m,x,pie,4.534,d,.89,piedra,15*j+1,detalle)
    paño(m,x,pie+.779,1.004,4.554,.627,0x302a27,M.rail,[0,0,5.132,.88])
    m.box(x,pie+1.084,1.009,4.557,.067,.086,bronce,M.metal)
  }
}

function lateralDiez({m,w,y,top,plantas,detalle,i}){
  const d=(top-y)/plantas
  paño(m,0,(y+top)/2,0,w,top-y,piedra,M.marble)
  if(i)return
  for(let j=0;j<plantas;j++){
    const pie=y+j*d
    hueco(m,0,pie+d*.494,.059,1.122,d*.719,bronce,4+j*7,detalle)
    paño(m,0,pie+.737,.119,1.146,.619,gris,M.rail,[0,0,1.338,.925])
  }
}

function stella({m,w,y,top,plantas,detalle}){
  const d=(top-y)/plantas
  paño(m,0,(y+top)*.5,0,w,top-y,barro,M.buffBrick,[0,0,w/3.47,(top-y)/3.47])
  for(let j=0;j<plantas;j++){
    const pie=y+j*d
    if(!j){
      paño(m,0,pie+d/2,.019,w,d,piedra,M.marble)
      for(let k=-2;k<=2;k++){
        hueco(m,k*3.873,pie+1.67,.039,3.19,1.679,blanco,16+k,detalle)
        if(detalle && k)compresor(m,k*3.873-.64,pie+.578)
      }
      continue
    }
    for(const s of [-1,1]){
      const k=11+j*7+s
      hueco(m,s*1.547,pie+d*.536,.052,1.694,d*.524,blanco,k,detalle)
      mirador(m,s*6.445,pie,6.864,d,1.211,barro,k,detalle)
    }
    paño(m,0,pie+.073,.081,w,.095,0x9d6754)
  }
}

export function viviendasPicos(bloque,esquina,doce,torre,seis,chaflan,lateral){
  bloque.frentesCentro=[]
  bloque.frentesCentro[5]=p=>bandas(p,4.026)
  for(const i of [6,7])bloque.frentesCentro[i]=p=>bandas(p,0,8)
  const d=(bloque.height-bloque.minHeight)/bloque.levels
  for(const [b,n] of [[esquina,8],[seis,9]]){
    b.levels=n
    b.height=b.minHeight+n*d
  }
  esquina.frentesCentro=[]
  for(const i of [1,2,3,4])esquina.frentesCentro[i]=p=>bandas(p)
  doce.frentesCentro=[]
  chaflan.frentesCentro=[marfilPicos,marfilPicos]
  lateral.frentesCentro=[lateralDiez,lateralDiez]
  for(let i=13;i<=28;i++)doce.frentesCentro[i]=marfilPicos
  torre.frentesCentro=[]
  torre.frentesCentro[21]=stella
  seis.frentesCentro=[]
  seis.frentesCentro[5]=stella
}
