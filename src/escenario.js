import { M, Mesh, tint } from './mesh.js'
import { mix, pose, smooth, TAU } from './math.js'
import { panel } from './viviendas.js'

const velvet=0xa11b2c,brass=0xe6b559,red=0xb53423,ivory=0xffe6aa,iron=0x433334
const span=6.286
export const cycle=32

// Compás de seis por ocho. Cada vuelta del decorado dura dieciséis
// compases. El pequeño silencio del final coincide con el telón bajado.
const bars=[
  [50,74,0,77,81,79,77],[46,74,0,72,70,0,74],[48,76,0,79,77,76,72],[45,73,0,69,0,0,72],
  [50,74,0,77,81,0,84],[43,82,81,79,74,0,77],[45,76,0,74,73,0,69],[50,74,0,0,0,69,72],
  [46,77,0,74,70,74,77],[48,79,0,76,72,0,79],[45,81,0,77,76,0,73],[50,74,0,0,0,0,0],
  [38,62],[],[45,69,0,64,69],[45,73,0,76,81,0,79]
]
const note=n=>440*2**((n-69)/12)
export function musicBox(sound,pulse){
  const bar=bars[Math.floor(pulse/6)%bars.length],i=pulse%6
  if(i===0 && bar[0])sound.hit(note(bar[0]),.071,1.32,false,'triangle')
  if(bar[i+1]){
    const f=note(bar[i+1])
    sound.hit(f,.074,.913)
    sound.hit(f*2.013,.026,.26)
    sound.hit(f*3.86,.008,.087)
  }
}

// Todos los elementos del teatrillo comparten una vuelta del mecanismo.
// El telón se recoge en el peine sin separar el dobladillo de la tela.
export function cue(time){
  const t=(time%cycle+cycle)%cycle
  const open=1-smooth(20.8,24.7,t)+smooth(27.5,31.85,t)
  const a=TAU*t/cycle
  return {a,open}
}

function curtain(r,s){
  const m=new Mesh(512),pleats=12,n=pleats*8
  const at=(i,h)=>[s*(i/n*span-.041),h+.037*Math.cos(i*TAU/8),.137*Math.cos(i*TAU/8)]
  for(let i=0;i<n;i++){
    const c=.79+.136*Math.cos((i+.5)*TAU/8)
    for(const [lo,hi,color,mat] of [[.031,.127,brass,M.metal],[.127,.329,velvet,M.cloth],
      [.329,.368,brass,M.metal],[.368,7.99,velvet,M.cloth]]){
      const l=s===1?i:i+1,k=s===1?i+1:i
      m.quad(at(l,lo),at(k,lo),at(k,hi),at(l,hi),tint(color,c),mat,[i*.08,0,(i+1)*.08,(hi-lo)*.62])
    }
  }
  r.mobiles.push({mesh:m,motion(time){
    const {open}=cue(time)
    const w=mix(1,.123,open)
    // La longitud del tejido entre dos crestas se mantiene al aproximarlas.
    const extra=span/(4*pleats)
    const d=Math.sqrt(.137**2+extra**2*(1-w*w))/.137
    const [x,z]=r.point(s*span*(1-w),-9.488)
    const model=pose(x,r.y+1.062,z,r.yaw)
    for(const i of [0,2]){model[i]*=w;model[8+i]*=d}
    return model
  }})
}

function mobile(r,build,motion){
  const mesh=new Mesh(512)
  build(mesh)
  r.mobiles.push({mesh,motion(time){
    const {a}=cue(time)
    const [x,y,z,roll=0]=motion(a)
    const [u,v]=r.point(x,z)
    return pose(u,r.y+y,v,r.yaw,0,roll)
  }})
}

function fishingBoat(m){
  // Casco de madera con cuadernas cada medio metro y dos paños curvos.
  const stations=[[-1.81,.036,.13],[-1.29,.341,0],[-.62,.45,-.055],[.65,.429,-.045],[1.26,.351,.036],[1.74,.146,.231]]
  for(let j=1;j<stations.length;j++)for(const s of [-1,1]){
    const p=(i,t)=>[stations[i][0]*(1-.163*(1-t)),stations[i][2]*t-.669*(1-t),
      s*stations[i][1]*(.154+.846*Math.sqrt(t))]
    for(const [u,v,c] of [[0,.572,0x1e4758],[.572,.822,ivory],[.822,1,red]]){
      m.quad(p(j-1,u),p(j,u),p(j,v),p(j-1,v),c,M.iroko)
    }
    const a=stations[j-1],b=stations[j]
    m.quad([a[0],a[2],0],[b[0],b[2],0],p(j,1),p(j-1,1),0xbc7842,M.iroko)
    m.tube(p(j-1,1),p(j,1),.039,.039,brass,M.metal,6)
  }
  m.box(-.816,.219,0,.853,.501,.724,ivory,M.iroko)
  for(const s of [-1,1])for(let i=0;i<2;i++)m.box(-1.025+i*.41,.291,s*.369,.296,.229,.039,0x2d4556,M.glass)
  m.box(-.816,.485,0,1.017,.087,.818,0x316b7f,M.metal)
  m.post(.159,-.164,0,3.456,.053,iron,M.iroko,7,.032)
  m.tri([.148,3.234,0],[-.601,3.128,0],[.143,2.964,0],red,M.cloth)
  for(const s of [-1,1]){
    const p=(u,v)=>[.159+s*(.078+1.263*u)*(1-v),.167+(s<0?.524:.081)+v*(s<0?2.16:2.516),
      .045+Math.sin(Math.PI*u)*(.235-.19*v)]
    const c=s===1?0xffdd9d:0xf9eee1
    for(let i=0;i<7;i++){
      const l=i/7,b=(i+1)/7
      m.tri(p(l,0),p(b,0),p(l,1),tint(c,.87+.127*Math.sin(i*.65)),M.cloth)
    }
    m.tube(p(0,0),p(1,0),.026,.026,iron,M.iroko,6)
    m.tube([.158,3.11,0],[1.61*s,.148,0],.011,.011,ivory,M.iroko,5)
  }
}

function swell(m,h,c){
  const p=(x,z)=>[x,h+.106*Math.cos(x*3.43)+.163*Math.sin(x*1.73+.54*h),z]
  for(let i=0;i<108;i++){
    const l=i/6-9,b=(i+1)/6-9
    m.quad([l,0,0],[b,0,0],p(b,0),p(l,0),c,M.plaster)
    m.quad(p(l,0),p(b,0),p(b,-.124),p(l,-.124),0xd8f7da,M.plaster)
    m.tube(p(l,.017),p(b,.017),.034,.034,0xe6efce,M.plaster,5,false)
  }
}

function sunrise(m){
  m.tube([0,0,-.17],[0,0,.029],.96,.97,0xffcb50,M.lamp,28)
  for(let i=0;i<18;i++)m.at(pose(0,0,0,0,0,TAU*i/18),()=>{
    m.tri([-.143,1,0],[.143,1,0],[0,i%2?1.283:1.524,.043],0xffcc68,M.metal)
  })
}

function scene(m,r){
  // Decorado de juguete a distintas profundidades, visible también desde
  // los laterales y desde arriba. El barco navega entre dos filas de olas.
  panel(m,0,0,-16.99,2*r.w,r.h,0x347898,M.plaster)
  for(let i=0;i<2;i++){
    const z=-15.715+i*.333
    const peak=x=>[x,4.6-.713*i+.63*Math.sin(1.46*x+2*i)+.511*Math.sin(x*2.7),z]
    for(let j=-14;j<14;j++){
      const x=j*.62
      m.quad([x,0,z],[x+.62,0,z],peak(x+.62),peak(x),i?0x735673:0x958694,M.plaster)
    }
  }
  for(const [x,h,w] of [[-5.06,5.63,1.06],[-3.73,5.076,1.63],[-2.64,4.764,.782],[-1.633,4.26,1.24]]){
    m.box(x,h/2,-14.5,w,h,.455,0xd18c52,M.plaster)
    const n=Math.ceil(w/.28)
    for(let i=0;i<n;i++)m.box(x+((i+.5)/n-.5)*w,h+.083,-14.5,w/(n*1.69),.179,.438,0xe1a565,M.plaster)
    m.box(x,h-.537,-14.263,.132,.318,.04,iron)
  }
  for(let i=0;i<9;i++){
    const x=-5.35+i*.813,h=3.391+.34*Math.cos(i*.46)
    m.box(x,h*.5,-13.913,.799,h,.681,i%3?ivory:0xcc7151,M.plaster)
    for(const s of [-1,1])m.box(x+.19*s,h-.327,-13.556,.16,.28,.045,0x307e99,M.plaster)
  }
  for(let i=0;i<4;i++)m.box(4.169,1.184+.784*i,-14.021,1-.08*i,.806,1-.08*i,i%2?ivory:red,M.plaster)
  m.box(4.169,4.251,-14.021,1.167,.218,1.13,iron,M.metal)
  m.post(4.169,4.372,-14.021,.739,.367,0xffc167,M.lamp,10)
  m.post(4.169,5.111,-14.021,.423,.671,red,M.metal,10,.046)
  mobile(r,sunrise,t=>[1.991+1.05*Math.cos(t),6.241+.84*Math.sin(t),-16.11,t])
  mobile(r,fishingBoat,t=>[2.894*Math.sin(2*t+.294),3.037+.137*Math.sin(9*t),-12.202,.099*Math.sin(6*t)])
  for(const [i,c] of [0x17677c,0x258b98,0x287a98].entries()){
    mobile(r,m=>swell(m,1.741-.21*i,c),t=>[.644*Math.sin(5*t+i*2),1.043+.101*Math.cos(9*t+i),-12.928+i*1.382])
  }
}

export function production(m,r){
  r.mobiles=[]
  for(const s of [-1,1])curtain(r,s)
  scene(m,r)
}
