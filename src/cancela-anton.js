import { letters } from './lettering.js'
import { arco, paño, reja } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { cruz, oculo } from './portadas.js'
import { paving, surface } from './suelo.js'

const blanco=0xfff8ee,piedra=0xc6a17f,negro=0x30292b,gris=0x867367
const radio=1.046,arranque=2.572

function hierro(m){
  // Las dos hojas se abren hacia el interior. El abanico de forja
  // queda fijo bajo la inscripción del arco.
  const punto=(j,r)=>[r*Math.cos(j*Math.PI/18),arranque+r*Math.sin(j*Math.PI/18),.096]
  for(let i=0;i<18;i++){
    m.tube(punto(i,.052),punto(i,radio),.012,.013,negro,M.metal,5)
    for(const r of [.296,.67,.945])m.tube(punto(i,r),punto(i+1,r),.013,.013,negro,M.metal,5)
  }
  m.box(0,arranque,.077,radio*2,.084,.093,negro,M.metal)
  for(const s of [-1,1])m.at(pose(s*(radio-.039),0,-.478,s*Math.PI/2),()=>{
    reja(m,0,1.289,0,radio,2.573,negro)
    for(const h of [.129,.446,2.109,2.459]){
      m.box(0,h,0,radio,.045,.043,negro,M.metal)
      m.box(0,h,-.069,.093,.027,.159,negro,M.metal)
    }
    for(let i=0;i<5;i++){
      const x=(i-2)*.193
      for(const h of [.287,2.286])for(const a of [-.54,.54])
        m.at(pose(x,h,.014,0,0,a),()=>m.box(0,0,0,.017,.333,.027,negro,M.metal))
    }
  })
}

function arcoRotulado(m,ancho){
  const n=28,r=radio
  const p=(j,z)=>[r*Math.cos(j*Math.PI/n),arranque+r*Math.sin(j*Math.PI/n),z]
  for(const s of [-1,1]){
    const x=s*(ancho/2+r)/2
    m.box(x,1.833,0,ancho/2-r,4.963,.297,blanco,M.plaster)
    m.box(s*(r+.138),1.118,.137,.279,2.938,.215,piedra,M.ashlar)
    m.box(s*(r+.184),arranque,.152,.496,.121,.273,piedra,M.ashlar)
    for(let i=0;i<8;i++)m.box(s*(ancho/2-.117),.244+i*.538,.132,i%2?.286:.403,.531,.164,piedra,M.ashlar)
  }
  for(let i=0;i<n;i++){
    for(const z of [-.147,.147]){
      const a=p(i,z),b=p(i+1,z)
      m.quad(a,b,[b[0],4.312,z],[a[0],4.312,z],blanco,M.plaster,[i/18,0,(i+1)/18,.561],[0,0,Math.sign(z)])
    }
    m.quad(p(i,.147),p(i,-.147),p(i+1,-.147),p(i+1,.147),piedra,M.ashlar)
  }
  arco(m,0,arranque,.177,r,.478,piedra,24)
  arco(m,0,arranque,.194,r+.478,.045,gris,24)
  const texto='ERMITA DE SAN ANTÓN'
  for(let i=0;i<texto.length;i++){
    if(texto[i]===' ')continue
    const a=1.295*(1-2*i/(texto.length-1))
    m.at(pose(-1.288*Math.sin(a),arranque+1.288*Math.cos(a),.218,0,0,a),
      ()=>letters(m,texto[i],[0,0,0],[1,0],.176,.283,negro))
  }
  m.box(0,4.298,0,ancho+.109,.157,.469,piedra,M.ashlar)
  m.box(0,4.413,0,ancho+.188,.073,.513,gris,M.marble)
  cruz(m,0,4.443,0,1.173,negro)
  hierro(m)
}

function geranios(m,z){
  m.post(0,0,0,.307,.157,0xbf6044,M.plaster,8,.239)
  m.post(0,.274,0,.078,.256,0xcd7951,M.plaster,8)
  m.ellipsoid(0,.515,0,.312,.362,.322,0x44643a,M.grass,8,5)
  for(let j=0;j<7;j++){
    const a=j*2.39+z
    m.ellipsoid(.262*Math.sin(a),.609+.093*Math.sin(2*a),.273*Math.cos(a),
      .086,.069,.081,j%3?0xd83642:0xf36c67,M.plaster,6,3)
  }
}

function hornacina(m){
  m.box(0,1.425,.061,1.55,1.496,.197,blanco,M.marble)
  oculo(m,0,2.161,.074,.773,piedra,blanco,true,true)
  m.box(0,.737,.193,1.762,.158,.448,blanco,M.marble)
  m.post(0,.854,.253,.927,.262,0x978777,M.marble,8,.147)
  m.ellipsoid(0,1.947,.253,.141,.182,.161,0xb7957b,M.marble)
  for(const s of [-1,1])m.tube([s*.084,1.682,.255],[s*.213,1.424,.362],.113,.086,gris,M.marble,7)
}

export function* cancelaAnton(s,u,v){
  const {m,city,h,rect}=s,real=city.survey
  const ancho=real?4.642:4.811
  const patio=real?[[-3.187,-.019],[3.18,-.019],[2.975,11.419],[-1.402,10.965]]:
    [[-2.421,-.024],[2.421,-.024],[2.421,v+.333],[-2.421,v+.333]]
  const suelo={...s,h:(x,z)=>h(x,z)+.038,on:(x,z,t)=>[x,h(x,z)+.038+t,z]}
  paving(suelo,patio,0xe4cfbe,M.paving,0,3.54,[],.571)
  surface(suelo,patio,0)
  m.at(pose(u,h(u,v),v),()=>arcoRotulado(m,ancho))
  s.soffit(u,v,2*radio,.309,h(u,v)+arranque-.033)
  for(const signo of [-1,1]){
    rect(u+signo*(ancho/2+radio)/2,v,ancho/2-radio,.429,4.398)
    rect(u+signo*radio,v-.478,.128,radio,arranque)
    city.fixture(s.p(1.38*signo,.728),s.y+2.273,.478)
  }
  yield
  const pared=real?2.945:2.401
  const z=real?5.183:2.469
  m.at(pose(pared-.037,h(pared,z),z,Math.PI/2),()=>hornacina(m))
  rect(pared-.217,z,.426,1.773,3.273)
  for(let i=0;i<(real?7:4);i++){
    const x=pared-.367,t=z+(i-(real?3:1.5))*.756
    m.at(pose(x,h(x,t),t),()=>geranios(m,t))
    rect(x,t,.519,.539,.862)
  }
  if(real){
    m.at(pose(-1.943,h(-1.943,3.828),3.828,-Math.PI/2),()=>{
      for(let j=0;j<4;j++)m.box(0,.085*j-.128,.048-.251*j,1.751,.271+.172*j,.304,piedra,M.marble)
      reja(m,0,1.784,-.794,1.758,2.501,negro)
    })
    rect(-2.302,3.828,1.122,1.769,3.216)
    s.at(-1.336,1.519,-.381,()=>{
      m.box(0,.468,0,.616,.858,.074,negro,M.iroko)
      for(let i=0;i<5;i++)paño(m,0,.691-.088*i,.043,i%2?.46:.396,.019,blanco)
      m.box(0,.041,0,.768,.102,.492,gris,M.metal)
    })
    s.prop(-1.336,1.519,.357,.913)
  }
}
