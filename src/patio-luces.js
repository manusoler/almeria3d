import { diaAlmeria } from './agenda.js'
import { posicion } from './interior-deporte.js'
import { letters } from './lettering.js'
import { mul, offset, pose, TAU } from './math.js'
import { M, Mesh } from './mesh.js'
import { walkingPath } from './paseos.js'
import { districtRooms, registerRoom } from './rooms.js'

const w=8.6,d=8.8,h=9.2,umbral=.9,galeria=4.7
const marfil=0xefe6d6,piedra=0xd9cdb8,marmol=0xe9e2d6,gris=0x8b8f93,madera=0x5a3b2a,hierro=0x2c2d31
const arena=0xcdb07c,tierra=0x9a7a4f,monte=0x7d6a4c,verde=0x5f7d3f,agua=0x3f86b8,cal=0xf1ebdc,piel=0xe2b48c
// El tablero ocupa unos cien metros cuadrados en el centro del patio.
export const belen={u:0,v:-.9,w:6,d:4.15,alto:.85}

// El Belén Provincial abre del 14 de diciembre al 5 de enero. Cuenta
// la fecha civil de Almería, no el reloj de la partida.
let minuto,abierto
export function temporadaBelen(ahora=Date.now()){
  const t=Math.floor(ahora/60000)
  if(t!==minuto){
    const dia=new Date(diaAlmeria(ahora)*86400000),mes=dia.getUTCMonth(),n=dia.getUTCDate()
    abierto=mes===11 && n>=14 || mes===0 && n<=5
    minuto=t
  }
  return abierto
}

const azar=i=>{const t=Math.sin(i*127.1+311.7)*43758.5453;return t-Math.floor(t)}

function figura(m,x,z,color,s=1,y=belen.alto){
  m.post(x,y,z,.112*s,.036*s,color,M.paint,6,.017*s)
  m.ellipsoid(x,y+.134*s,z,.023*s,.025*s,.023*s,piel,M.paint,6,4)
  return 1
}

function casa(m,x,z,a,f,alto,color,cupula,luz){
  const y=belen.alto
  m.box(x,y+alto/2,z,a,alto,f,color,M.plaster)
  m.box(x,y+alto+.012,z,a+.04,.024,f+.04,0xd8c9ad,M.plaster)
  m.box(x,y+.075,z+f/2+.004,.07,.15,.008,0x4a3423,M.iroko)
  if(cupula)m.ellipsoid(x,y+alto+.02,z,a*.3,a*.26,a*.3,cal,M.plaster,8,4)
  if(luz)m.box(x+a*.24,y+alto*.62,z+f/2+.004,.05,.055,.008,0xffd27a,M.lamp)
}

function palmera(m,x,z,alto){
  const y=belen.alto
  m.post(x,y,z,alto,.018,0x7a5a3a,M.paint,5,.012)
  for(let k=0;k<5;k++){
    const a=TAU*k/5+x
    m.ellipsoid(x+Math.cos(a)*.1,y+alto-.01,z+Math.sin(a)*.1,.11,.018,.035,0x3f7a3a,M.paint,5,3)
  }
}

function olivo(m,x,z){
  const y=belen.alto
  m.post(x,y,z,.13,.022,0x6b5a45,M.paint,5,.014)
  m.ellipsoid(x,y+.19,z,.12,.085,.12,0x8c9a72,M.paint,6,4)
}

function camello(m,x,z,color){
  const y=belen.alto
  for(const [u,v] of [[-.07,-.025],[-.07,.025],[.07,-.025],[.07,.025]])m.post(x+u,y,z+v,.12,.011,0xb8915c,M.paint,4)
  m.ellipsoid(x,y+.16,z,.1,.05,.04,0xc29a62,M.paint,7,4)
  m.ellipsoid(x,y+.215,z,.04,.035,.03,0xc29a62,M.paint,6,4)
  m.tube([x-.1,y+.17,z],[x-.15,y+.27,z],.016,.013,0xc29a62,M.paint,5)
  m.ellipsoid(x-.165,y+.28,z,.03,.018,.016,0xc29a62,M.paint,5,3)
  figura(m,x,z,color,.9,y+.22)
  m.ellipsoid(x,y+.355,z,.03,.014,.03,0xf2c84b,M.paint,6,3)
}

function oveja(m,x,z){
  m.ellipsoid(x,belen.alto+.035,z,.04,.026,.024,0xf2efe6,M.paint,6,4)
  m.ellipsoid(x-.04,belen.alto+.05,z,.014,.013,.012,0x3a352f,M.paint,5,3)
}

// Devuelve el número de figuras humanas del montaje.
function paisaje(m){
  const {w:a,d:b,alto:y}=belen
  let n=0
  m.box(0,y/2,0,a*2,y,b*2,madera,M.iroko)
  m.box(0,y-.04,0,a*2+.08,.05,b*2+.08,0x3f2a1e,M.iroko)
  m.floor(0,y+.002,0,a*2-.06,b*2-.06,arena,M.sand,[0,0,6,4])
  // Montes del fondo y cerro del castillo.
  for(let i=0;i<9;i++){
    const x=-a+.8+i*1.32,alto=.55+azar(i)*.55
    m.ellipsoid(x,y,-b+.75+azar(i+9)*.3,.95+azar(i+3)*.35,alto,.7,i%3?monte:tierra,M.rock,8,4)
  }
  m.ellipsoid(-4.25,y,-2.55,1.25,.5,.95,tierra,M.rock,9,4)
  m.ellipsoid(4.1,y,-2.35,1.45,.42,1.05,0x8f8557,M.rock,9,4)
  for(let i=0;i<7;i++)m.ellipsoid(-5+azar(i+20)*10,y,-1+azar(i+30)*4.4,.5+azar(i+40)*.4,.012,.34,verde,M.grass,7,2)
  // El río baja del monte, pasa bajo el puente y sale por delante.
  const cauce=[[3,-3.1],[2.55,-2.2],[2.2,-1.35],[1.1,-.75],[-.1,-.4],[-.9,.5],[-1.2,1.6],[-1.9,2.7],[-2.3,b-.1]]
  for(let i=1;i<cauce.length;i++){
    const [x,z]=cauce[i-1],[u,v]=cauce[i],l=Math.hypot(u-x,v-z),g=Math.atan2(u-x,v-z)
    m.at(pose((x+u)/2,y+.006,(z+v)/2,-g),()=>m.floor(0,0,0,.34,l+.16,agua,M.water,[0,0,1,l*3]))
  }
  m.box(.5,y+.06,-.58,.5,.03,.46,0xb9a98a,M.stone)
  for(const s of [-1,1])m.box(.5,y+.1,-.58+s*.22,.5,.05,.03,0xa3916f,M.stone)
  // Castillo de Herodes con sus cuatro torres y las banderas.
  const cy=y+.48
  m.box(-4.25,cy+.2,-2.6,1.3,.42,.9,0xcbb892,M.ashlar)
  for(const [u,v] of [[-.65,-.45],[.65,-.45],[-.65,.45],[.65,.45]]){
    m.post(-4.25+u,cy,-2.6+v,.72,.15,0xc2ad84,M.ashlar,8)
    m.post(-4.25+u,cy+.72,-2.6+v,.06,.17,0xb39d74,M.ashlar,8)
    m.post(-4.25+u,cy+.78,-2.6+v,.2,.006,hierro,M.metal,4)
    m.box(-4.25+u+.05,cy+.94,-2.6+v,.1,.06,.004,0xb03030,M.paint)
  }
  m.box(-4.25,cy+.13,-2.145,.24,.28,.01,0x4a3423,M.iroko)
  m.box(-4.25,cy+.55,-2.6,.5,.3,.4,0xc2ad84,M.ashlar)
  for(const u of [-.3,0,.3])n+=figura(m,-4.25+u,-1.95,0x8a2f2f,1,y+.3)
  n+=figura(m,-4.25,-2.6,0x6a2c7a,1.1,cy+.7)
  // Fragua junto al castillo: dos herreros, yunque y brasas.
  m.box(-2.75,y+.13,-2.45,.5,.26,.36,0x8a7a66,M.stone)
  m.box(-2.75,y+.27,-2.45,.58,.03,.44,0x5a4a3a,M.iroko)
  m.box(-2.78,y+.05,-2.16,.12,.1,.08,hierro,M.metal)
  m.box(-2.6,y+.03,-2.2,.12,.05,.1,0xff7a2a,M.lamp)
  n+=figura(m,-2.92,-2.1,0x5b4636)+figura(m,-2.62,-2.02,0x6e3b2a)
  // Pueblo de casas encaladas, con el pozo y el mercado.
  const casas=[[-3.1,-.9,.5,.4,.3],[-2.45,-1.25,.42,.38,.38],[-1.8,-.95,.46,.4,.26],[-3.6,-.2,.44,.42,.34],[-2.85,.05,.5,.38,.28],
    [-1.55,-1.75,.4,.36,.32],[-.75,-1.55,.48,.4,.3],[1.4,-2.35,.44,.4,.3],[3.4,-.95,.46,.4,.3],[4.2,-.55,.42,.38,.36],
    [4.9,-1.25,.5,.42,.28],[-5.1,.5,.44,.4,.3],[-4.5,1.05,.4,.36,.26],[5.1,1.9,.46,.4,.3],[3.6,2.9,.44,.38,.28],[.2,-2.5,.5,.42,.34]]
  for(const [i,[x,z,a2,f,alto]] of casas.entries())casa(m,x,z,a2,f,alto,i%4===1?0xe6d3b0:cal,i%3===0,i%2===0)
  m.post(-2.2,y,-.25,.07,.08,0xb9a98a,M.stone,8)
  for(const [i,[x,z]] of [[-1.55,.1],[-1.1,.45],[-1.75,.75],[-.55,.05]].entries()){
    m.box(x,y+.06,z,.26,.12,.16,0x7a5a3a,M.iroko)
    m.box(x,y+.2,z,.32,.012,.22,[0xb03030,0x2f6aa8,0xd9a32e,0x3f8a4f][i],M.cloth)
    for(const s of [-1,1])m.post(x+s*.14,y+.12,z+.09,.08,.006,0x4a3423,M.paint,4)
    n+=figura(m,x,z-.14,[0x7a4a2f,0x3f5f7a,0x8a6a2f,0x5f3f6a][i])+figura(m,x+.1,z+.22,0x9a4a3a)+figura(m,x-.14,z+.26,0x4a6a4a,.8)
  }
  // Portal con la estrella, la mula y el buey.
  const px=1.55,pz=1.15
  m.ellipsoid(px,y,pz-.42,.62,.5,.34,0x6f5a44,M.rock,8,4)
  for(const s of [-1,1])m.post(px+s*.42,y,pz+.12,.42,.018,0x5a3b2a,M.paint,5)
  m.at(pose(px,y+.44,pz-.08,0,-.22),()=>m.box(0,0,0,1,.025,.62,0x7a5a3a,M.iroko))
  m.box(px,y+.035,pz,.11,.05,.07,0x8a6a3a,M.iroko)
  m.ellipsoid(px,y+.075,pz,.035,.018,.02,0xf4e6d0,M.paint,5,3)
  n+=figura(m,px-.14,pz-.02,0x3f6ab0,1.05)+figura(m,px+.15,pz-.03,0x7a5a3a,1.1)
  m.ellipsoid(px-.3,y+.055,pz-.2,.085,.05,.045,0x8a6a4a,M.paint,6,4)
  m.ellipsoid(px+.32,y+.06,pz-.2,.08,.055,.04,0x8f8a84,M.paint,6,4)
  n+=figura(m,px,pz-.1,0xf6f2e8,.9,y+.47)
  m.ellipsoid(px,y+.98,pz-.1,.045,.045,.02,0xfff1b0,M.lamp,8,4)
  m.box(px+.16,y+1.03,pz-.1,.26,.016,.006,0xffe9a0,M.lamp)
  m.box(px,y+.3,pz-.16,.05,.05,.01,0xffd27a,M.lamp)
  for(const [i,u] of [-.55,.6,.85].entries())n+=figura(m,px+u,pz+.32+i*.08,[0x6a7a3a,0x8a5a3a,0x4a5a7a][i])
  // Los tres Reyes llegan en camello por el camino del este.
  for(const [i,c] of [0xb03030,0x2f7a4a,0x6a2c7a].entries())camello(m,3.55+i*.62,1.35-i*.18,c)
  for(let i=0;i<4;i++)n+=figura(m,3.3+i*.55,1.75-i*.12,[0xd9a32e,0x3f5f7a,0x8a4a2f,0x5f6a3a][i],.95)
  n+=3
  // Anuncio a los pastores en el cerro, con la hoguera y el rebaño.
  for(let i=0;i<14;i++)oveja(m,3.2+azar(i+50)*1.9,-2.9+azar(i+70)*1.2)
  for(const [i,[x,z]] of [[3.5,-1.95],[3.95,-2.05],[4.45,-1.9],[4.8,-2.3],[3.7,-2.6]].entries())
    n+=figura(m,x,z,[0x7a5a3a,0x5f4a3a,0x8a6a4a,0x6a5a3a,0x4a4a3a][i],1,y+.22)
  m.box(4.15,y+.26,-1.8,.07,.03,.07,0xff8a2a,M.lamp)
  n+=figura(m,4.1,-2.5,0xfaf6ea,1,y+1.02)
  m.ellipsoid(4.1,y+1.1,-2.5,.09,.02,.03,0xfaf6ea,M.paint,6,3)
  // Molino de agua. La rueda se dibuja aparte porque gira.
  m.box(2.95,y+.17,-1.55,.46,.34,.4,0xd8c9ad,M.plaster)
  m.box(2.95,y+.36,-1.55,.52,.03,.46,0x9a5a3a,M.iroko)
  n+=figura(m,3.3,-1.2,0xe6dcc6)
  // Olivar con los aceituneros y la lona tendida.
  for(const [i,[x,z]] of [[-5.2,2.2],[-4.6,2.75],[-4,2.25],[-5,3.2],[-4.3,3.45],[-3.55,3],[-5.5,2.75],[-3.2,2.3]].entries()){
    olivo(m,x,z)
    if(i%2===0)n+=figura(m,x+.17,z+.1,[0x7a5a3a,0x5a6a4a,0x8a4a3a,0x4a5a6a][i/2])
  }
  m.floor(-4.45,y+.008,2.75,.5,.36,0xdcd3bc,M.cloth)
  n+=figura(m,-4.2,3.05,0x6a4a3a,.85)
  // Telares con las dos tejedoras.
  for(const [i,x] of [-2.75,-2.25].entries()){
    const z=3.25
    for(const s of [-1,1])m.post(x+s*.1,y,z,.2,.008,0x6b4a2f,M.paint,4)
    m.box(x,y+.2,z,.22,.014,.014,0x6b4a2f,M.iroko)
    m.box(x,y+.11,z,.18,.16,.006,[0xb0452f,0x2f6aa8][i],M.cloth)
    n+=figura(m,x,z+.13,[0x8a3a5a,0x3a6a6a][i])
  }
  for(const [x,z,alto] of [[-.4,1.9,.42],[.55,2.6,.36],[2.5,2.4,.44],[5.2,.4,.4],[-5.4,-.9,.38],[1,-1.55,.34],[4.6,3.2,.4],[-1.1,3.3,.36],
    [2.9,.3,.42],[-3.4,1.5,.38],[.1,.7,.32],[5.5,-2.7,.44]])palmera(m,x,z,alto)
  // Vecinos por los caminos: aguadoras, lavanderas y hortelanos.
  for(let i=0;i<124;i++){
    const x=-5.5+azar(i+100)*11,z=-1.7+azar(i+200)*5.4
    if(Math.hypot(x-px,z-pz)<.75 || Math.abs(x-3.9)<.9 && Math.abs(z-1.3)<.5)continue
    n+=figura(m,x,z,[0x7a5a3a,0x8a3a3a,0x3a5a7a,0x5a6a3a,0x8a6a2f,0x6a3a6a,0xb9a98a][i%7],i%9===0?.75:1)
    if(i%6===0)m.ellipsoid(x+.05,y+.03,z+.04,.022,.03,.022,0xb06a3a,M.paint,5,3)
  }
  for(let i=0;i<22;i++)m.box(-5.6+azar(i+300)*11.2,y+.012,-3.3+azar(i+400)*7,.03,.024,.03,0xffd27a,M.lamp)
  return n
}

function rueda(m){
  for(let k=0;k<8;k++){
    const a=TAU*k/8
    m.tube([0,0,0],[0,Math.sin(a)*.2,Math.cos(a)*.2],.008,.008,0x6b4a2f,M.paint,4)
    m.box(0,Math.sin(a)*.2,Math.cos(a)*.2,.07,.03,.05,0x7a5a3a,M.iroko)
  }
}

function montaje(m,r){
  const {u,v,w:a,d:b,alto}=belen,base=posicion(r,{u,v})
  let figuras=0
  m.at(pose(u,0,v),()=>{figuras=paisaje(m)})
  r.block(u,v,a*2+.9,b*2+.9,1.3)
  // Catenaria alrededor del tablero.
  for(const s of [-1,1]){
    for(let i=0;i<=6;i++){
      const x=u-a-.4+i*(2*a+.8)/6
      m.post(x,0,v+s*(b+.4),.92,.022,0xb8923f,M.chrome,8)
      if(i)m.tube([x,.86,v+s*(b+.4)],[x-(2*a+.8)/6,.86,v+s*(b+.4)],.012,.012,0x8a1f2a,M.cloth,5)
    }
    for(let i=1;i<=3;i++){
      const z=v-b-.4+i*(2*b+.8)/4
      m.post(u+s*(a+.4),0,z,.92,.022,0xb8923f,M.chrome,8)
    }
    m.tube([u+s*(a+.4),.86,v-b-.4],[u+s*(a+.4),.86,v+b+.4],.012,.012,0x8a1f2a,M.cloth,5)
  }
  r.mobiles=[]
  const movil=(dibujar,motion)=>{
    const mesh=new Mesh(256)
    dibujar(mesh)
    r.mobiles.push({mesh,motion})
  }
  movil(rueda,time=>mul(base,pose(3.22,alto+.2,-1.55,0,time*.9)))
  movil(o=>{
    o.box(0,0,.07,.012,.012,.14,0x6b4a2f,M.iroko)
    o.box(0,0,.15,.03,.03,.04,hierro,M.metal)
  },time=>mul(base,pose(-2.86,alto+.12,-2.1,1.2,-.25-.75*Math.abs(Math.sin(time*3.1)))))
  movil(o=>figura(o,0,0,0x7a5a3a,1,0),time=>{
    const t=time*.05%1,x=-1+Math.sin(t*TAU)*.9,z=2.2+Math.cos(t*TAU)*.35
    return mul(base,pose(x,alto,z))
  })
  // Cartel junto a la entrada.
  m.at(pose(-5.6,0,7.3,.5),()=>{
    m.box(0,1.05,0,.9,2.1,.04,0x7a1f2a,M.cloth)
    letters(m,'BELÉN',[0,1.7,.026],[1,0],.7,.2,0xf6e6b8,null,M.decal)
    letters(m,'PROVINCIAL',[0,1.42,.026],[1,0],.74,.13,0xf6e6b8,null,M.decal)
    letters(m,'14 DIC · 5 ENE',[0,.9,.026],[1,0],.66,.09,0xf6e6b8,null,M.decal)
    m.box(0,.02,0,.96,.04,.3,hierro,M.metal)
  })
  r.block(-5.6,7.3,.9,.4,2.1,.5)
  r.person(-2.7,4.1,0,4)
  r.person(2.9,4.1,-.2,8)
  r.person(4.6,-6.3,Math.PI,2)
  r.person(-1.8,-6.3,Math.PI,6)
  r.person(5.4,6.9,-.5,5)
  return figuras+1
}

// Fuera de temporada el patio queda despejado, con cuatro paneles.
function exposicion(m,r){
  for(const [x,z] of [[-3,-2.6],[3,-2.6],[-3,1.2],[3,1.2]]){
    m.box(x,1.05,z,1.5,1.5,.05,0xf6f2ea,M.plaster)
    m.box(x,1.05,z+.03,1.2,.9,.01,0x5f7d8a,M.painting)
    for(const s of [-1,1])m.post(x+s*.7,0,z,1.85,.025,hierro,M.metal,6)
    r.block(x,z,1.6,.3,1.9)
  }
}

function patio(m,r,techo,temporada){
  m.floor(0,0,0,w*2,d*2,marmol,M.marble,[0,0,w*1.2,d*1.2])
  for(let i=-3;i<=3;i++)m.floor(i*2.4,.004,0,.14,d*2,gris,M.marble)
  for(let j=-3;j<=3;j++)m.floor(0,.004,j*2.5,w*2,.14,gris,M.marble)
  for(const s of [-1,1]){
    techo.box(0,h/2,s*(d+.1),2*w,h,.2,marfil,M.plaster)
    m.box(s*(w+.1),h/2,0,.2,h,d*2,marfil,M.plaster)
    m.box(s*(w-.03),.3,0,.06,.6,d*2,piedra,M.marble)
    m.box(0,.3,-d+.03,w*2,.6,.06,piedra,M.marble)
    // Galería alta sobre columnas, con balaustrada de hierro.
    m.box(s*(w-.55),galeria,0,1.1,.22,d*2,marfil,M.plaster)
    m.box(s*(w-1.1),galeria+.62,0,.05,.05,d*2-3,hierro,M.metal)
    for(let k=-3;k<=3;k++){
      const z=k*2.5
      m.post(s*(w-.75),0,z,.18,.2,piedra,M.marble,10)
      m.post(s*(w-.75),.18,z,galeria-.47,.13,marmol,M.marble,12,.11)
      m.box(s*(w-.75),galeria-.2,z,.36,.18,.36,piedra,M.marble)
      m.post(s*(w-.75),galeria+.11,z,h-galeria-.4,.1,marmol,M.marble,10,.09)
      r.block(s*(w-.75),z,.4,.4)
      if(k<3){
        m.box(s*(w-1.1),galeria+.37,z+1.25,.03,.5,2.2,hierro,M.rail)
        m.box(s*(w+.02-.1),2.3,z+1.25,.06,2.7,1.1,0x6a4a33,M.iroko)
        m.box(s*(w+.02-.1),galeria+1.55,z+1.25,.06,2.3,1.1,0x54646f,M.window)
      }
    }
  }
  m.box(0,galeria,-d+.75,w*2-3,.22,1.5,marfil,M.plaster)
  m.box(0,galeria+.37,-d+1.5,w*2-3,.5,.03,hierro,M.rail)
  for(let k=-2;k<=2;k++){
    m.post(k*2.6,.0,-d+1.35,galeria-.11,.13,marmol,M.marble,12,.11)
    r.block(k*2.6,-d+1.35,.4,.4)
  }
  // Montera de vidrio sobre una retícula de hierro.
  techo.box(0,h+.06,0,2*w,.12,2*d,0xcfe3ee,M.lamp)
  for(let i=-3;i<=3;i++)techo.box(i*2.4,h-.03,0,.09,.12,2*d,hierro,M.metal)
  for(let j=-3;j<=3;j++)techo.box(0,h-.03,j*2.5,2*w,.12,.09,hierro,M.metal)
  // Cancela de salida hacia el zaguán de Navarro Rodrigo.
  for(const s of [-1,1]){
    m.box(s*1.25,1.6,d-.06,.3,3.2,.16,piedra,M.marble)
    m.box(s*.56,1.25,d-.04,1.02,2.5,.05,hierro,M.rail)
  }
  m.box(0,3.3,d-.06,2.8,.3,.16,piedra,M.marble)
  letters(m,'SALIDA',[0,2.85,d-.12],[-1,0],1,.19,0x2c2d31,null,M.decal)
  r.block(0,d-.05,2.2,.14,2.5)
  for(const s of [-1,1]){
    m.post(s*3.2,0,d-1,.5,.28,0xb06a3a,M.plaster,10,.34)
    m.ellipsoid(s*3.2,.95,d-1,.45,.5,.45,0x3f7a3a,M.frond,8,5)
    r.block(s*3.2,d-1,.7,.7,1.4)
  }
  return temporada?montaje(m,r):(exposicion(m,r),0)
}

export function patioLuces(city,cancela,yaw,nivel,llegada){
  const origen=offset(cancela,0,-d-umbral,yaw),id=districtRooms.patioLuces
  const {carAccess,continueOnFoot}=llegada
  // El tramo a pie del zaguán termina al pie de la escalera. El del patio sube hasta la cancela.
  let streetWalk
  if(llegada.streetWalk){
    const {points,edges,leg}=walkingPath(llegada.streetWalk.points[0])
    leg('Patio de Luces',...llegada.streetWalk.points.slice(1),cancela)
    streetWalk={points,edges}
  }
  llegada.roomId=id
  registerRoom(city,id,[...origen,1,yaw],nivel,{
    name:'Patio de Luces de la Diputación',title:'Patio de Luces',label:'Patio de Luces · Navarro Rodrigo, 17',w,d,h,
    draw(m,r,techo){r.figuras=patio(m,r,techo,temporadaBelen())},
    aliases:'Centro Diputación Palacio Provincial patio de luces Belén Provincial nacimiento Navidad Navarro Rodrigo',
    carAccess,streetWalk,continueOnFoot,doors:[[0,d+umbral,1.55]],exitDistance:0,exitLabels:['Salir al zaguán'],
    entry:[0,d-1.5,0,.03],exit:[0,d-.25],exitAt:(x,z)=>Math.abs(x)<1.05 && z>d-1.25?0:null,
    temporada:temporadaBelen,
    hint:'Del 14 de diciembre al 5 de enero el Belén Provincial ocupa el centro del patio. Rodéalo por la catenaria.',
    arrivals:{BelenProvincial:[.6,4.7,0,.2],CastilloBelen:[-7.05,-1.2,.88,.2],ReyesBelen:[7.05,.5,-1.6,.24]}
  })
}
