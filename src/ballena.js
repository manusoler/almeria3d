import { M, tint, UP } from './mesh.js'
import { mix, TAU } from './math.js'

const marino=0x143571,azul=0x1460af,hueso=0xffefd2,tubo=0xcad4d7,red=0xd45330

// Las secciones dan el eje, el vientre, el lomo, la semimanga y cuánto
// adelanta el labio superior. La entrada del tobogán corta las lamas.
const cuadernas=[
  [-6.163,1.462,2.553,.873,0],[-5.58,2.199,3.349,1.111,0],
  [-4.848,2.631,3.978,1.34,0],[-3.997,2.774,4.375,1.542,0],
  [-3.046,2.651,4.431,1.728,0],[-2.284,2.377,4.256,1.872,0],
  [-1.529,1.323,3.928,1.924,0],[-.844,.616,3.558,1.946,0],
  [-.186,.238,3.367,1.975,0],[.407,.151,3.432,2.008,0],
  [1.587,.121,3.756,2.067,0],[2.358,.132,4.123,2.063,.052],
  [3.116,.097,4.478,2.018,.281],[3.823,.112,4.702,1.926,.648],
  [4.57,.097,4.784,1.846,1.131],[5.164,.082,4.688,1.71,1.762]
]
const n=36,ultimo=cuadernas.length-1
function punto(i,j){
  const [x,b,h,r,avance]=cuadernas[i],a=j*TAU/n,k=(1-Math.cos(a))*.5
  return [x+avance*(.25+.75*k)*k,mix(b,h,k),r*Math.sin(a)]
}

function cuerpo(m){
  for(let i=0;i<ultimo;i++)for(let j=0;j<n;j++){
    if(i===9 && j>=9 && j<17)continue
    const pintura=tint(j<4 || j>=n-4?0x4b8fa6:j<8 || j>=n-8?0x194783:azul,.903+((i*3+j*5)%9)*.022)
    m.quad(punto(i,j),punto(i+1,j),punto(i+1,j+1),punto(i,j+1),pintura,M.iroko)
    if(j%2===0)m.tube(punto(i,j),punto(i+1,j),.016,.016,marino,M.metal,4,false)
  }
  for(let i=0;i<=ultimo;i+=3)for(let j=0;j<n;j++){
    if(i===9 && j>=9 && j<17)continue
    m.tube(punto(i,j),punto(i,j+1),.029,.029,i===ultimo?marino:0x174d83,M.metal,5,false)
  }
  for(const s of [-1,1]){
    m.ellipsoid(4.543,2.102,s*1.854,.293,.277,.064,hueso,M.plaster,18,8)
    m.ellipsoid(4.616,2.066,s*1.904,.216,.203,.053,0x152637,M.plaster,16,7)
    m.ellipsoid(4.683,2.126,s*1.955,.053,.05,.024,0xfefefa,M.glass,9,5)
    for(let i=0;i<5;i++){
      const j=6+i%3,k=6+i
      const [x,y,z]=punto(k,j)
      m.ellipsoid(x,y,s*z,.064,.043,.059,hueso,M.metal,6,3)
    }
  }
  // Barbas curvadas, con una segunda fila de cuerdas y nudos que se ve
  // a través de la boca. No hay un plano opaco delante de la red.
  m.box(3.21,.178,0,4,.171,2.58,0xb68b60,M.iroko)
  const labio=(i,t)=>{
    const [x,y,z]=punto(ultimo,18+i)
    return [mix(4.86,x,t)+.58*Math.sin(Math.PI*t),mix(.214,y,t),mix(z*.878,z,t)]
  }
  for(let j=-7;j<=7;j+=2){
    for(let k=0;k<8;k++)m.tube(labio(j,k/8),labio(j,(k+1)/8),.079,.077,hueso,M.metal,7,false)
  }
  for(let k=-3;k<=3;k++){
    m.tube([4.507,.245,.44*k],[4.507,3.527,.44*k],.028,.028,red,M.cloth,5,false)
    for(let j=1;j<=6;j++){
      const y=.224+j*.476
      m.ellipsoid(4.507,y,.44*k,.051,.056,.053,0x303934,M.rubber,6,3)
      if(k===0)m.tube([4.507,y,-1.629],[4.507,y,1.629],.027,.027,red,M.cloth,5,false)
    }
  }
}

function cola(m){
  const curva=(i,v,s)=>{
    const t=i/11,ancho=.88+.48*t+.241*Math.sin(t*Math.PI)
    return [-5.927-t*(1.71+v*.723),2.553-2.481*t**1.296-v*.021,s*(t*2.83+ancho*v)]
  }
  for(const s of [-1,1]){
    for(let i=0;i<11;i++)for(let j=-2;j<2;j++){
      const u=j/2,v=u+.5
      const a=curva(i,u,s),b=curva(i,v,s),c=curva(i+1,v,s),d=curva(i+1,u,s)
      m.quad(a,b,c,d,(i+j)%2?0x195897:azul,M.iroko)
      m.tube(a,b,.021,.021,marino,M.metal,5,false)
      if(j===1)m.tube(b,c,.132,.132,marino,M.iroko,7)
      if(j===-2)m.tube(a,d,.099,.098,0x224778,M.iroko,7)
      if(i===10)m.tube(c,d,.071,.071,0x17569f,M.iroko,6)
    }
    for(let i=0;i<4;i++){
      const [x,y,z]=punto(1+i,6)
      m.tube([x,y,s*z],[x,curva(0,0,s)[1],s*.748],.049,.049,0xb17f54,M.iroko,7)
    }
    for(const x of [-5.697,-1.266])m.post(x,-.063,s*.626,2.816,.113,0x8e9599,M.metal,9)
  }
}

function tobogan(m){
  const perfil=[[1.426,1.817],[2.04,1.817],[2.432,1.699],[3.152,1.193],
    [3.914,.698],[4.439,.413],[4.971,.313],[5.773,.279]]
  for(let k=1;k<perfil.length;k++){
    const p=(j,u,v=0)=>[.997+u,perfil[j][1]+v,perfil[j][0]]
    const q=(u,v)=>p(k-1,u,v),r=(u,v)=>p(k,u,v)
    m.quad(q(-.518),r(-.518),r(.518),q(.518),0xecf0ee,M.chrome,undefined,UP)
    for(const s of [-1,1]){
      const x=.518*s
      m.quad(q(x),r(x),r(x,.268),q(x,.268),tubo,M.metal)
      m.tube(q(x,.266),r(x,.266),.047,.047,0xe2e4e6,M.chrome,8)
      const borde=p(k,.948*s,.135),inicio=p(k-1,.948*s,.135)
      m.quad(q(x,.135),r(x,.135),borde,inicio,azul,M.iroko)
      m.quad(inicio,borde,[borde[0],.06,borde[2]],[inicio[0],.06,inicio[2]],k%2?azul:0x225498,M.iroko)
      if(k<perfil.length-1)m.post(borde[0],.037,borde[2],borde[1],.047,marino,M.metal,6)
      else m.post(borde[0],.024,borde[2],.372,.073,marino,M.metal,7)
    }
  }
  // Pasamanos a ambos lados de la salida y presas en la pared trasera.
  for(const s of [-1,1]){
    const x=.994+s*.548
    m.tube([x,1.894,1.986],[x,2.798,1.876],.052,.052,hueso,M.metal,8)
    m.tube([x,2.798,1.876],[x,2.821,1.274],.052,.052,hueso,M.metal,8)
  }
  for(let i=0;i<5;i++)for(const s of [-1,1]){
    const [x,y,z]=punto(10+s,32-i)
    m.ellipsoid(x,y,z,.158,.085,.115,i%2?0xe98529:hueso,M.rubber,9,5)
  }
}

export function ballena(site,x,z){
  const {m,at,rect,soffit,h}=site
  at(x,z,0,()=>{
    cuerpo(m)
    cola(m)
    tobogan(m)
  })
  // El paso bajo el arco tiene su propia cota para la cámara. Los dos
  // extremos y el tobogán son sólidos independientes, con hueco entre sí.
  rect(x+1.794,z,7.236,3.766,3.63)
  rect(x+.994,z+3.717,1.875,4.114,1.843)
  rect(x-5.984,z,1.375,2.158,2.263)
  for(const s of [-1,1])rect(x-6.902,z+s*2.22,1.623,4.14,1.88,s*.485)
  soffit(x-3.54,z,3.762,3.276,h(x,z)+2.35)
}
