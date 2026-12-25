import { M, UP, tint } from './mesh.js'
import { mix, pose, random, seedAt } from './math.js'

const caña=0xd1ad69,sombra=0x323428,barro=0xaa7147,piedra=0xc3b197

// El caballón de riego acompaña a cada tronco. La goma sólo enlaza
// árboles consecutivos de una misma fila para dejar libres los caminos.
const borde=Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)])
export function alcorque(m,city,{arbol,anterior}){
  const {x,z,y}=arbol
  const punto=(u,v,h,col,ao)=>{
    const alto=city.land.triangleHeight(x+u,z+v)-.135
    return m.vertex([x+u,alto+h,z+v],UP,col,M.dirt,u*.314,v*.314,ao)
  }
  const centro=punto(0,0,.026,0x765034,.67)
  for(const [u,v] of borde){
    punto(u*.976,v*.976,.124,barro,.979)
    punto(u*1.251,v*1.251,.014,0xc49964,.86)
  }
  for(let i=0;i<8;i++){
    const a=centro+1+i*2,b=centro+1+(i+1)%8*2
    m.index(centro,b,a)
    m.index(a,b,b+1)
    m.index(a,b+1,a+1)
  }
  if(!anterior)return
  const dx=anterior.x-x,dz=anterior.z-z,l=Math.hypot(dx,dz)
  const canal=(d,s,t)=>[x+(d*dx-s*dz)/l,t,z+(d*dz+s*dx)/l]
  const base=(u,v)=>city.land.triangleHeight(u,v)-.095
  const fila=[[.167,y+.056],[.975,y+.128],[1.317,base(x+dx*1.317/l,z+dz*1.317/l)],
    [l*.5,base(x+dx*.5,z+dz*.5)],[l-1.317,base(anterior.x-dx*1.317/l,anterior.z-dz*1.317/l)],
    [l-.975,anterior.y+.128],[l-.167,anterior.y+.056]]
  for(let i=1;i<fila.length;i++){
    const [u,h]=fila[i-1],[v,t]=fila[i]
    m.quad(canal(u,.032,h),canal(v,.032,t),canal(v,-.032,t),canal(u,-.032,h),sombra,M.rubber)
  }
}

// Las dos orillas de un surco se apoyan en el mismo terreno triangulado
// que ve la cámara. Interpolar entre apoyos evita consultar el relieve
// para cada una de las hojas y cada nudo de una mata.
function hilera(s,z,ancho,n){
  const {w,h}=s,dx=w/n
  const fila=i=>{
    const x=(i-n*.5)*dx
    return [x,h(x,z-ancho),h(x,z+ancho)]
  }
  const nodos=Array.from({length:n+1},(_,i)=>fila(i))
  const q=(i,v,y=0)=>{
    const [x,a,b]=nodos[i]
    return [x,mix(a,b,.5+v/(2*ancho))+y,z+v]
  }
  const nivel=x=>{
    const t=(x+w*.5)/dx,i=Math.max(0,Math.min(n-1,Math.floor(t)))
    const a=nodos[i],b=nodos[i+1]
    return mix(a[1]+a[2],b[1]+b[2],t-i)*.5
  }
  return {q,nivel}
}

function compuerta(m,x,y,z){
  const guia=0x635c50
  m.box(x,y+.167,z,.045,.346,.477,0x596c6d,M.metal)
  for(const s of [-1,1]){
    m.box(x,y+.293,z+.212*s,.078,.571,.091,guia,M.metal)
    m.box(x,y+.165,z+.331*s,.414,.183,.22,piedra,M.ashlar)
  }
  m.box(x,y+.578,z,.074,.065,.51,guia,M.metal)
  m.post(x,y+.324,z,.416,.026,0x988b73,M.chrome,5)
  m.box(x,y+.733,z,.054,.044,.281,0xad4932,M.metal)
}

function acequia(s){
  const {m,w,d,detalle}=s,z=d/2-.514
  const n=Math.ceil(w/(detalle?2.492:6.617)),{q,nivel}=hilera(s,z,.361,n)
  for(let i=0;i<n;i++){
    const cara=(a,b,c,t,color,mat)=>m.quad(q(i,a,b),q(i+1,a,b),q(i+1,c,t),q(i,c,t),
      color,mat,[0,0,w/n*.54,.47])
    cara(.216,.084,-.216,.084,0x408887,M.lake)
    for(const lado of [-1,1]){
      const v=lado*.36,k=lado*.213
      cara(Math.max(v,k),.153,Math.min(v,k),.153,piedra,M.ashlar)
      if(!detalle)continue
      if(lado>0){
        cara(v,-.125,v,.153,piedra,M.ashlar)
        cara(k,.153,k,.063,piedra,M.ashlar)
      }else{
        cara(v,.153,v,-.125,piedra,M.ashlar)
        cara(k,.063,k,.153,piedra,M.ashlar)
      }
    }
  }
  if(detalle){
    const x=w/2-1.446
    compuerta(m,x,nivel(x),z)
    for(const lado of [-1,1])m.box(lado*w/2,nivel(lado*w/2)+.052,z,.157,.191,.726,piedra,M.ashlar)
  }
}

function hoja(m,x,y,z,radio,alto,angulo,color){
  const u=Math.cos(angulo)*radio,v=Math.sin(angulo)*radio
  const p=[x,y,z],c=[x+u*.591,y+alto,z+v*.591],t=[x+u,y+.681*alto,z+v]
  const i=[x+u*.436-v*.371,y+.626*alto,z+v*.436+u*.371]
  const j=[x+u*.436+v*.371,y+.584*alto,z+v*.436-u*.371]
  const pie=m.vertex(p,UP,color,M.cloth,.5,1,.721)
  const centro=m.vertex(c,UP,color,M.cloth,.5,.5)
  const izq=m.vertex(i,UP,color,M.cloth,0,.5,.912)
  const der=m.vertex(j,UP,color,M.cloth,1,.5,.683)
  const punta=m.vertex(t,UP,color,M.cloth,.5,0,.956)
  m.index(pie,izq,centro)
  m.index(centro,izq,punta)
  m.index(pie,centro,der)
  m.index(centro,punta,der)
}

// Dos anillos decalados y dos polos compartidos. El mismo icosaedro
// sirve para los frutos del racimo y los melones, sin repetir la costura.
const gajos=Array.from({length:10},(_,i)=>[
  .89443*Math.cos(i*Math.PI*.2),i%2?.44721:-.44721,.89443*Math.sin(i*Math.PI*.2)
])
function fruto(m,x,y,z,w,h,d,color){
  const pie=m.vertex([x,y-h,z],[0,-1,0],color,M.plaster)
  const cima=m.vertex([x,y+h,z],UP,color,M.plaster)
  const inicio=m.n
  for(const n of gajos)m.vertex([x+w*n[0],y+h*n[1],z+d*n[2]],n,color,M.plaster)
  for(let j=0;j<10;j+=2){
    const a=inicio+j,b=inicio+(j+2)%10
    m.index(cima,b+1,a+1)
    m.index(a+1,b+1,b)
    m.index(a,a+1,b)
    m.index(pie,a,b)
  }
}

// Las cañas de cada pareja se cruzan en el caballete de la tomatera.
function encañado(s,z,nivel){
  const {m,w}=s,n=Math.max(2,Math.round(w/2.226)),dx=(w-.956)/n
  for(let i=0;i<=n;i++){
    const x=i*dx-(w-.956)*.5,y=nivel(x)
    for(const lado of [-1,1])m.tube([x+(lado*.058),y-.094,z+.376*lado],
      [x+.088,y+1.944,z-.078*lado],.032,.024,caña,M.iroko,4,false)
    if(i<n)m.tube([x,y+1.613,z],[x+dx,nivel(x+dx)+1.613,z],.029,.026,caña,M.iroko,5,false)
  }
}

function tomatera(m,x,y,z,r){
  const verde=tint(0x356827,.821+.42*r())
  const dx=r()*.184-.092
  m.quad([x-.039,y,z],[x+.037,y,z],[x+dx+.02,y+1.452,z],[x+dx-.026,y+1.449,z],verde,M.cloth)
  m.quad([x,y,z-.033],[x,y,z+.035],[x+dx,y+1.452,z+.02],[x+dx,y+1.449,z-.02],verde,M.cloth)
  for(let i=0;i<8;i++){
    hoja(m,x+dx*i/8,y+.122+i*.171,z,.298+r()*.229,.154+.128*r(),2.3999*i,verde)
  }
  for(const lado of [-1,1]){
    const h=y+.362+r()*.812,u=x+dx*.5,v=z+.195*lado
    const pie=x+dx*(h-y)/1.452
    m.quad([pie-.017,h+.136,z],[pie+.02,h+.131,z],[u+.017,h,v],[u-.023,h,v],verde,M.cloth)
    fruto(m,u,h,v,.079,.069,.078,r()<.232?0x97a633:0xdd3f22)
    fruto(m,u-.086,h-.084,v-.021,.067,.071,.065,0xf3652c)
  }
}

function mata(m,x,y,z,r,melon){
  const color=tint(melon?0x527736:0x78a642,.8+r()*.32)
  const giro=r()*3.1416,l=.299+r()*.192
  for(let i=0;i<5;i++){
    const h=.172+r()*.183
    hoja(m,x,y,z,l*(melon?1.32:1),h,giro+i*2.39996,color)
  }
  if(melon && r()<.413){
    const v=z+(r()<.5?1:-1)*.349
    fruto(m,x+.174,y+.087,v,.217,.151,.152,0xb5b563)
  }
}

function caballon(s,z,ancho,tipo){
  const {m,w,r,detalle}=s
  const n=Math.ceil(w/(detalle?2.428:6.073)),{q,nivel}=hilera(s,z,ancho,n)
  const tierra=tint(barro,.811+r()*.247),tomate=tipo==='tomate'
  const vivo=tipo!=='tierra',alto=tomate?1.369:.283
  const perfil=ancho*.447
  for(let i=0;i<n;i++){
    const franja=(a,b,c,d,tono,mat,ao)=>m.quad(q(i,a,b),q(i+1,a,b),q(i+1,c,d),q(i,c,d),
      tono,mat,[0,0,w/n*.46,.38],UP,ao)
    franja(ancho,.018,perfil,.094,tierra,M.dirt,[.661,.661,1,1])
    franja(perfil,.094,-perfil,.094,tierra,M.dirt)
    franja(-perfil,.094,-ancho,.018,tierra,M.dirt,[1,1,.649,.649])
    if(detalle && vivo)franja(-.171,.109,-.217,.109,sombra,M.rubber)
    if(!detalle && vivo){
      const color=tomate?0x45692d:tipo==='melon'?0x62823c:0x729342
      franja(perfil,.112,0,alto,color,M.grass)
      franja(0,alto,-perfil,.112,color,M.grass)
    }
  }
  if(!detalle || !vivo)return
  if(tomate)encañado(s,z,nivel)
  const plantas=Math.max(2,Math.round(w/(tomate?.817:tipo==='melon'?.89:.679)))
  for(let i=0;i<plantas;i++){
    const x=w*((i+.537)/plantas-.5),y=nivel(x)+.072,v=z+(r()-.5)*.12
    if(tomate)tomatera(m,x,y,v,r)
    else mata(m,x,y,v,r,tipo==='melon')
  }
}

export function cultivo(m,city,{x,z,w,d,a,tipo},detalle){
  const c=Math.cos(a),s=Math.sin(a)
  const h=(u,v)=>city.land.triangleHeight(x+c*u-s*v,z+s*u+c*v)-.135
  const sitio={m,h,w,d,r:random(seedAt(x,z)),detalle}
  m.at(pose(x,0,z,a),()=>{
    if(tipo==='acequia')return acequia(sitio)
    const conAgua=tipo==='tomate'||tipo==='hortalizas'
    if(conAgua)acequia(sitio)
    const fondo=d-(conAgua?1.671:0)
    const n=Math.max(1,Math.floor(fondo/(tipo==='tomate'?1.994:1.591))),paso=fondo/n
    for(let i=0;i<n;i++){
      const clase=tipo==='hortalizas' && i%5===3?'melon':tipo
      caballon(sitio,paso*(i+.5)-d/2,paso*.5,clase)
    }
  })
}
