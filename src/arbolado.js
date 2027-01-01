import { M, UP } from './mesh.js'
import { pick, seedAt, TAU, unit } from './math.js'

// Las alineaciones de una misma calle suelen compartir porte y color.
// La semilla de cada pie varía la horquilla y la orientación de las ramas.
const verdes=[0xe9f3c9,0xdfebbd,0xb7d2ab,0xcbd9bb,0xdeddb5,0xe5edb3]
// Base y punta de cada panícula de jacaranda.
const flores=[[0x7b5ebf,0xa98ee0],[0x7056b2,0x9b80d6],[0x8367c5,0xb39be5],[0x694fa8,0x9278cc]]
const sombreado=[.61,.68,1,.96]
const follaje=[.004,.005,.996,.735]

export function porte({x,z,copa,height}){
  if(copa)return copa
  const row=seedAt(Math.floor(x/55),Math.floor(z/55))>>>0
  if(height<6.45)return row%3?'redonda':'naranjo'
  if(row%9===1)return 'jacaranda'
  if(row%5===1)return 'estrecha'
  return row%4?'redonda':'extendida'
}

// Se reutiliza solo la parte de follaje de la textura para los extremos
// de las ramas. Las dos caras principales se conservan al cambiar de LOD.
function grupo(m,x,y,z,a,w,h,vuelco,c){
  const dx=Math.cos(a),dz=Math.sin(a)
  const u=w*dx,v=w*dz,tx=-dz*vuelco,tz=dx*vuelco
  m.quad([x-u-tx,y,z-v-tz],[x+u-tx,y,z+v-tz],
    [x+u+tx,y+h,z+v+tz],[x-u+tx,y+h,z-v+tz],c,M.tree,follaje,UP,sombreado)
}

// Racimo de jacaranda: dos o tres panículas pequeñas que salen del mismo
// brote en direcciones distintas, con la base más oscura que la punta. Cada una
// comparte sus cuatro vértices entre las tres caras. Las normales siguen
// el contorno, de modo que el racimo se sombrea según su lado de la copa
// y pierde luz al anochecer, en lugar de mirar todo él hacia el cielo.
function racimo(m,x,y,z,u,v,w,giro,tono,n){
  for(let k=0;k<n;k++){
    const a=giro+k*2.27,c=Math.cos(a),s=Math.sin(a)
    const eje=unit([u-v*c*.9,.28+s*.86,v+u*c*.9])
    const lado=unit([eje[2],0,-eje[0]])
    const otro=[eje[1]*lado[2],eje[2]*lado[0]-eje[0]*lado[2],-eje[1]*lado[0]]
    const r0=w*(1-.17*k),l=r0*2.55
    const cx=x-v*c*w*.8,cy=y+s*w*.55,cz=z+u*c*w*.8
    const [base,punta]=flores[(tono+k)%flores.length]
    const i=m.n
    for(let j=0;j<3;j++){
      const t=a+j*TAU/3,p=Math.cos(t),q=Math.sin(t)
      const d=[lado[0]*p+otro[0]*q,lado[1]*p+otro[1]*q,lado[2]*p+otro[2]*q]
      m.vertex([cx+d[0]*r0,cy+d[1]*r0,cz+d[2]*r0],d,base,M.plaster,j/3,1)
    }
    m.vertex([cx+eje[0]*l,cy+eje[1]*l,cz+eje[2]*l],eje,punta,M.plaster,.5,0)
    m.index(i,i+1,i+3);m.index(i+1,i+2,i+3);m.index(i+2,i,i+3)
  }
}

// Copa pequeña de los alcorques de Reyes Católicos. Las ramas se
// abren por encima de la cabeza del peatón, bajo los toldos de verano.
function hibisco(m,h,radio,r,detalle){
  const y=2.227,a=r()*TAU,color=pick(r,[0xbfcf9d,0xc6d3ac,0x9dbb94])
  const ox=.125*Math.cos(a),oz=.125*Math.sin(a)
  const tallo=0x897769
  m.tube([0,-.106,0],[-ox*.357,1.228,oz*.186],.091,.072,tallo,M.bark,7,false,1.8)
  m.tube([-ox*.357,1.209,oz*.186],[ox,y-.084,oz],.076,.054,tallo,M.bark,7,false,1.6)
  for(let i=0;i<3;i++)grupo(m,ox,y,oz,a+i*Math.PI/3,radio,h-y,radio*.141,color)
  if(!detalle)return
  for(let i=0;i<5;i++){
    const ang=a+TAU*(i+r()*.227)/5,c=Math.cos(ang),s=Math.sin(ang)
    const v=y+.158+r()*(h-y)*.224
    const p=(u,d,h)=>[ox+radio*(c*u-s*d),h,oz+radio*(s*u+c*d)]
    const pie=p(-.052,0,y-.244+r()*.19),nudo=p(.295,.041,y-.014)
    m.tube(pie,nudo,.047,.034,tallo,M.bark,5,false)
    for(const signo of [-1,1]){
      const d=signo*.232
      m.tube(nudo,p(.534,d,v+.26),.032,.017,tallo,M.bark,5,false)
      const [x,b,z]=p(.528,d,v-.103)
      grupo(m,x,b,z,ang+Math.PI*.5,radio*.476,(h-b)*(.536+r()*.271),-.074,color)
      if(r()<.427)continue
      const [u,q,w]=p(.842,d*.867,v+.162+r()*.352)
      const tono=pick(r,[0xca3735,0xf4534c,0xec6661])
      for(let j=0;j<5;j++){
        const t=j*TAU/5,k=.051*Math.cos(t),l=.051*Math.sin(t)
        m.tri([u,q,w],[u-c*.058-s*k,q+l,w-s*.058+c*k],
          [u-c*.047+s*l,q+k,w-s*.047-c*l],tono,M.plaster,UP)
      }
      m.tube([u,q,w],[u+c*.048,q+.023,w+s*.048],.012,.013,0xffbb4e,M.plaster,4,false)
    }
  }
}

// Ficus de copa podada. El tronco y la horquilla siguen visibles por
// debajo del follaje denso, también desde el banco que hay a su pie.
function ficus(m,h,r,detail){
  const y=3.352+.155*r(),ancho=h*(.291+.018*r())
  const c=pick(r,[0x347139,0x366331,0x485f31])
  m.tube([0,-.193,0],[.041,y-.173,0],.238,.176,0x92816d,M.bark,detail?9:5,false)
  if(detail)for(const s of [-1,1]){
    m.tube([.039,y-.321,0],[.538*s,y+.296,.17*s],.132,.119,0x92745b,M.bark,6)
    m.tube([0,y-.621,0],[-.215*s,y+.517,.793*s],.158,.097,0x9c8968,M.bark,6)
  }
  const planta=[[-.632,-1],[-.897,-.927],[-1,-.632],[-1,.626],[-.921,.921],[-.623,1],
    [.652,1],[.931,.916],[1,.614],[1,-.681],[.90,-.919],[.651,-1]]
  const perfil=detail?[[y,.756],[y+.38,.969],[h-.562,1],[h-.126,.895],[h,.691]]:[[y,.881],[h,.931]]
  for(let i=0;i<planta.length;i++){
    const p=(j,k)=>[planta[j][0]*ancho*perfil[k][1],perfil[k][0],planta[j][1]*ancho*perfil[k][1]*1.24]
    const j=(i+1)%planta.length,t=perfil.length-1
    for(let k=1;k<=t;k++){
      const a=k===1?.519:.82,b=k===t?1:.82
      m.quad(p(i,k-1),p(j,k-1),p(j,k),p(i,k),c,M.grass,undefined,null,[a,a,b,b])
    }
    m.tri(p(i,t),p(j,t),[0,h+.031,0],c,M.grass,UP)
    m.tri(p(j,0),p(i,0),[0,y+.142,0],0x275121,M.grass,[0,-1,0])
  }
}

// Los ficus del Paseo tienen la copa recortada en la misma dirección.
// Cada uno conserva su inclinación y su horquilla, con raíces visibles
// por encima del enlosado y ramas secundarias bajo la copa.
function tronco(m,r,arranque,ancho,detalle){
  const ang=TAU*r(),c=Math.cos(ang),s=Math.sin(ang)
  const radio=.206+.069*r(),tronco=arranque-1.103-.361*r(),curva=.08+.389*r()
  const corteza=pick(r,[0xb19d83,0x9b8a73,0x998370,0xaa957a])
  const centro=t=>[c*curva*t*t,tronco*t,s*curva*t*t]
  const nudo=centro(1)
  if(detalle)m.loft([[-.21,radio*1.601,radio*1.482,0,0],[.263,radio*1.137,radio*1.176,0,0],
    ...[.287,.662,.921,1.044].map(t=>{
      const [x,y,z]=centro(t),g=radio*(1.106-.268*t)
      return [y,g,g*.945,x,z]
    })],corteza,M.smoothBark,10)
  else m.tube([0,-.214,0],nudo,radio*1.196,radio*.907,corteza,M.smoothBark,5,false)
  const ramas=3+Math.floor(r()*3)
  for(let i=0;i<ramas;i++){
    const t=ang+TAU*(i+r()*.376)/ramas,x=Math.cos(t),z=Math.sin(t),d=ancho*(.395+.191*r())
    const raiz=.292+r()*.148,altura=.692+r()*.69
    const desde=centro(.854+r()*.145)
    const codo=[nudo[0]*.63+x*d*.497,tronco+.362+r()*.394,nudo[2]*.63+z*d*.497]
    const punta=[x*d,arranque+.786,z*d]
    if(!detalle){
      m.tube(desde,punta,radio*.718,.071,corteza,M.smoothBark,4,false)
      continue
    }
    m.tube([x*raiz,-.124,z*raiz],[x*.117,altura,z*.117],.128,.034,corteza,M.smoothBark,5,false)
    m.tube(desde,codo,radio*.692,radio*.511,corteza,M.smoothBark,7,false)
    const r0=radio*.551
    m.ellipsoid(...codo,r0,r0*1.09,r0,corteza,M.smoothBark,6,3)
    m.tube(codo,punta,radio*.543,.059,corteza,M.smoothBark,6,false)
    m.tube(codo,[x*d*1.116-z*.431,arranque+.341,z*d*1.131+x*.431],.082,.031,corteza,M.smoothBark,5,false)
  }
}

// Dos vueltas de luz en la falda de la copa. Cada tramo cae ligeramente
// entre ramas. Las dos caras cruzadas evitan una caja por cada bombilla.
function guirnalda(m,puntos){
  for(let i=0;i<puntos.length;i++){
    const a=puntos[i],b=puntos[(i+1)%puntos.length]
    for(let k=0;k<2;k++){
      const t=k*.5,x=a[0]+(b[0]-a[0])*t,z=a[2]+(b[2]-a[2])*t
      const y=a[1]+(b[1]-a[1])*t-k*.071
      for(const [u,v] of [[.031,.016],[-.016,.031]]){
        m.quad([x-u,y-.032,z-v],[x+u,y-.032,z+v],[x+u,y+.032,z+v],[x-u,y+.032,z-v],
          0xffd791,M.lamp,undefined,UP)
      }
    }
  }
}

function ficusPodado(m,{height:h,garland,anchoCopa},r,detalle){
  const y=(anchoCopa?2.871:3.423)+.338*r(),ancho=anchoCopa||h*(.278+.026*r())
  tronco(m,r,y,ancho,detalle)
  const orientacion=TAU*r(),verde=pick(r,verdes)
  const lados=[],luces=detalle && garland?[[],[]]:null
  // En cada radio la copa se redondea desde su base hasta la coronación.
  // Los paños interiores también muestrean hojas al pasar justo por debajo.
  // El perfil lejano muestrea una de cada dos secciones del cercano.
  // Consumir la misma secuencia para conservar posición, poda y color.
  for(let i=0;i<16;i++){
    const a=orientacion+TAU*i/16,u=Math.cos(a),v=Math.sin(a)
    const radio=ancho*(.896+.107*r())/Math.pow(u**4+v**4,.25)
    const altura=y+(r()-.47)*.31,alto=h-altura
    const espesor=ancho*(.454+.192*r()),k=.521+.158*r()
    if(!detalle && i%2)continue
    const punto=(k,t,l=0)=>[u*radio*k+v*l,altura+t*alto,v*radio*k*1.213-u*l]
    lados.push([punto(.096,.353),punto(.704,.055),punto(.891,.522),punto(.682,.893),punto(.057,1.009)])
    if(luces){
      luces[0].push(punto(.571,-.064))
      luces[1].push(punto(.901,-.073,.164))
    }
    if(!detalle)continue
    // Las puntas cubren los encuentros de las caras y dejan ver el cielo
    // entre las ramas, sin usar la parte del tronco que incluye la textura.
    const hojas=[.008,.679,.992,.018]
    m.quad(punto(.878,-.084,-espesor),punto(.878,-.094,espesor),
      punto(1.039,.827,espesor),punto(1.039,.827,-espesor),verde,M.tree,hojas,UP,sombreado)
    m.quad(punto(k,-.09,-espesor),punto(k,-.05,espesor),
      punto(1.183,.534,espesor),punto(1.183,.536,-espesor),0xacb590,M.tree,hojas,UP,sombreado)
  }
  if(luces)for(const vuelta of luces)guirnalda(m,vuelta)
  const n=lados.length
  for(let i=0;i<n;i++){
    const p=lados[i],q=lados[(i+1)%n]
    for(let k=0;k<4;k++){
      const c=k?0xa9bb87:0x708052
      m.quad(p[k],q[k],q[k+1],p[k+1],c,M.tree,[.164,.188,.839,.559],UP,sombreado)
    }
  }
}

// En los arriates bajos de la Rambla las hojas salen en abanico.
// Cada lámina comparte la base con sus vecinas y termina en una punta.
function palmito(m,h,r,detalle){
  const y=h-1.397,verde=[0x4e692f,0x596f32,0x63793c,0x779142]
  m.post(0,-.144,0,y+.147,.186,0x826348,M.palm,8,.27)
  const n=36,l=detalle?11:6,origen=TAU*r()
  for(let i=0;i<n;i++){
    const r0=.329+.237*r(),alto=.974+r()*.369,color=i<4?0x9a7848:pick(r,verde)
    // De lejos, uno de cada dos abanicos, más una hoja seca en la
    // base y la de mayor inclinación, sin cambiar el giro de las demás.
    if(!detalle && i%2 && i!==3 && i!==n-1)continue
    const ang=origen+i*2.39996,u=Math.cos(ang),v=Math.sin(ang)
    const a=2.372*i/n-1
    const punto=(k,d)=>{
      const t=a-.041*d
      const radio=Math.cos(t)*k
      return [u*radio-v*d,y+k*Math.sin(t),v*radio+u*d]
    }
    const base=punto(r0,0)
    if(detalle)m.tube([0,y-.146,0],base,.04,.021,color,M.plaster,4,false)
    const pie=m.vertex(base,UP,color,M.plaster,0,1)
    for(let j=0;j<l;j++){
      const d=(j+.5)/l-.5,borde=r0+alto*(1-.934*d*d)
      const p=punto(borde-.344,d-.556/l),q=punto(borde-.344,d+.556/l)
      // Solo p cambia de coordenada de textura entre los dos triángulos.
      const lado=m.vertex(p,UP,color,M.plaster,1,1)
      const extremo=m.vertex(q,UP,color,M.plaster,.5,0)
      const inicio=m.vertex(p,UP,color,M.plaster,0,1)
      const punta=m.vertex(punto(borde,d),UP,color,M.plaster,1,1)
      m.index(pie,lado,extremo)
      m.index(inicio,punta,extremo)
    }
  }
}

export function arbol(m,obj,r,detail){
  const tipo=porte(obj),alto=tipo==='estrecha',ancho=tipo==='extendida'||tipo==='jacaranda'
  if(tipo==='palmito')return palmito(m,obj.height,r,detail)
  if(tipo==='ficus')return obj.poda?ficusPodado(m,obj,r,detail):ficus(m,obj.height,r,detail)
  const h=obj.height,radio=obj.anchoCopa??h*((alto?.213:ancho?.47:.383)+.048*r())
  if(tipo==='hibisco')return hibisco(m,h,radio,r,detail)
  const y=tipo==='bola'?h-1.134:Math.min(h*.68,Math.max(2.18,h*(alto?.53:ancho?.385:.307)))
  const a=r()*Math.PI,c=pick(r,verdes)
  const corteza=ancho?0x796652:0x928169
  const fuste=Math.min(.235,h*(ancho?.029:.025))
  const horquilla=Math.max(1.62,y-.24)
  m.tube([0,-.27,0],[0,y+.19,0],fuste,fuste*.68,corteza,M.bark,detail?7:4,false,1.9)
  for(let i=0;i<2;i++)grupo(m,0,y,0,a+i*Math.PI/2,radio,h-y,radio*.061,c)
  if(!detail)return
  for(let i=0;i<4;i++){
    const t=a+TAU*(i+.22*r())/4,u=Math.cos(t),v=Math.sin(t)
    const d=radio*(.45+.16*r()),x=d*u,z=d*v
    const h0=horquilla-.14*r(),h1=y+(h-y)*(.27+.17*r())
    m.tube([0,h0,0],[x,h1,z],fuste*.58,.034,corteza,M.bark,5,false)
    const pie=y+(.02+.14*r())*(h-y)
    grupo(m,x,pie,z,t+Math.PI*.5,radio*.57,(h-y)*(.56+.24*r()),-radio*.13,c)
    if(tipo==='naranjo')for(let j=0;j<3;j++){
      const l=(r()-.5)*d*1.41
      m.ellipsoid(x*1.14-l*v,pie+r()*.72,z*1.14+l*u,.076,.084,.076,0xf5a325,M.plaster,4,2)
    }
    if(tipo==='jacaranda')for(let j=0;j<7;j++){
      const o=(r()-.5)*radio*.92,s=.72+.13*r()
      const p=radio*u*s-v*o,q=radio*v*s+u*o
      const yy=pie+(.23+.35*r())*(h-y)
      racimo(m,p,yy,q,u,v,.085+.05*r(),TAU*r(),Math.floor(r()*flores.length),2+j%2)
    }
  }
}
