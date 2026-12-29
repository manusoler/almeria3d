import { M, Mesh, tint } from './mesh.js'
import { TAU, mul, pose } from './math.js'
import { letters } from './lettering.js'
import { fallTime, fruit } from './balanza.js'

const pine=0x164941,cream=0xffeed0,gold=0xffbe5e,bronze=0xa6642f,ink=0x203438
const arm=.456,pivot=.665,drop=.476,rim=.226

function piece(m,kind,detail){
  const c=fruit[kind].color,n=detail?16:7
  if(kind===1){
    m.loft([[0,.018,.018],[.021,.049,.049],[.054,.058,.056],[.084,.049,.047],
      [.117,.031,.03],[.138,.025,.025],[.146,.001,.001]],c,M.plaster,n)
  }else if(kind===2){
    m.loft([[0,.024,.024],[.012,.045,.045],[.054,.062,.062],[.089,.065,.065],
      [.112,.054,.054],[.122,.029,.029],[.111,.001,.001]],c,M.plaster,n)
  }else m.ellipsoid(0,.045,0,.053,.045,.053,c,M.plaster,n,detail?9:4)
  const h=[.09,.146,.114][kind]
  m.tube([0,h-.006,0],[.008,h+.021,0],.004,.003,0x684332,M.iroko,5)
  m.at(pose(-.022,h+.012,.003,0,.51,-.22),()=>{
    m.ellipsoid(0,0,0,.034,.005,.014,0x548831,M.plaster,n,3)
  })
}

function slates(m){
  for(const s of [-1,1]){
    const x=s*.932
    m.box(x,.716,.3,.59,.429,.061,0xba7c41,M.iroko)
    m.box(x,.716,.336,.547,.385,.026,ink,M.plaster)
    for(const i of [-1,1])for(const j of [-1,1])
      m.ellipsoid(x+i*.284,.716+j*.201,.339,.009,.009,.008,gold,M.metal,6,3)
  }
  for(const [i,f] of fruit.entries()){
    const h=.817-i*.101
    letters(m,f.name,[-1.024,h,.355],[1,0],.316,.078,cream)
    letters(m,f.grams+' G',[-.762,h,.355],[1,0],.154,.074,0xffcf70)
  }
  // Rodaja de naranja en la pizarra de la derecha.
  const p=(a,r)=>[.932+Math.cos(a)*r,.767+Math.sin(a)*r,.364]
  m.tube([.932,.767,.35],[.932,.767,.361],.133,.133,cream,M.plaster,32)
  for(let i=0;i<32;i++){
    const a=TAU*i/32,b=TAU*(i+1)/32
    m.tri(p(a,i%4?.118:.11),p(b,i%4===3?.11:.118),p(a,.012),0xff961f,M.plaster)
  }
  for(let i=0;i<8;i++)m.tube(p(i*TAU/8,0),p(i*TAU/8,.124),.009,.003,cream,M.plaster,5)
  for(const s of [-1,1])m.at(pose(.932+s*.188,.774,.36,0,0,s*.715),()=>{
    m.ellipsoid(0,0,0,.063,.033,.014,0x8bc45b,M.plaster)
  })
  letters(m,'ALMERÍA',[.932,.569,.355],[1,0],.467,.101,cream)
}

// El mostrador queda nivelado con el lado de la plaza, aunque la calle
// esté en pendiente. La balanza y la cámara comparten el origen del mármol.
export function fruitStall({m,city,level,point,yaw,base},u,mercado=city.quemadero){
  const y=level(u,1.58)+.858
  const [x,z]=point(u,.728)
  mercado.scale={x,y:base+y,z,yaw,access:point(u,2.38),face:[x,z]}
  city.scales??=[]
  city.scales.push(mercado.scale)
  city.solid(...point(u,.656),4.208,1.222,yaw,1.1)
  m.at(pose(u,y,0),()=>{
    m.box(0,-.719,.63,4.14,1.32,1.15,pine,M.plaster)
    m.box(0,-.054,.668,4.236,.108,1.237,cream,M.marble)
    for(const h of [-.143,-.761])m.box(0,h,1.21,4.154,.039,.037,gold,M.metal)
    for(let i=-3;i<=3;i++){
      m.box(i*.58,-.453,1.212,.517,.514,.033,0x327367,M.iroko)
      m.at(pose(i*.58,-.453,1.239,0,0,Math.PI/4),()=>{
        m.box(0,0,0,.233,.233,.027,cream,M.porcelain)
        m.box(0,0,.017,.155,.155,.012,pine,M.porcelain)
        m.box(0,0,.026,.072,.072,.012,gold,M.porcelain)
      })
    }
    m.box(0,.716,.152,4.09,1.612,.151,0x103631,M.iroko)
    for(let i=-11;i<=11;i++)m.box(i*.176,.697,.217,.165,1.47,.044,tint(pine,1.12+(i%3)*.06),M.iroko)
    for(const h of [.066,1.182,1.456])m.box(0,h,.262,4.122,.078,.073,bronze,M.iroko)
    for(const h of [.127,1.125,1.397])m.box(0,h,.246,4.122,.013,.024,gold,M.metal)
    letters(m,'EL PESO JUSTO',[0,1.307,.312],[1,0],2.96,.184,cream)
    slates(m)
    for(const s of [-1,1]){
      for(let j=0;j<2;j++){
        const a=s*(1.106+j*.634),kind=s===1?2-j:j
        m.box(a,.06,.794,.603,.12,.781,0xbc8452,M.iroko)
        for(let l=0;l<2;l++)m.box(a,.048+l*.074,1.19,.596,.059,.02,0xe89c54,M.iroko)
        for(let k=0;k<4;k++)for(let r=0;r<4;r++)
          m.at(pose(a+(k-1.5)*.136,.119,.783+(r-1.5)*.158,k+r),()=>piece(m,kind,false))
      }
    }
  })
}

function pedestal(m){
  for(const [y,h,r,t,c] of [[0,.047,.171,.156,pine],[.047,.015,.154,.144,gold],[.062,.037,.14,.071,pine],
    [.099,.051,.07,.044,bronze],[.15,.442,.043,.033,gold],[.579,.089,.057,.055,bronze]]){
    m.post(0,y,-.066,h,r,c,M.metal,24,t)
  }
  for(const h of [.138,.173,.532,.579])m.post(0,h,-.066,.018,.056,pine,M.metal,16)
  m.tube([0,pivot,-.091],[0,pivot,.047],.038,.038,gold,M.metal,16)
  for(const [r,d,c] of [[.139,.083,bronze],[.131,.092,gold],[.122,.096,cream]]){
    m.tube([0,.381,.049],[0,.381,d],r,r,c,M.metal,36)
  }
  for(let i=-5;i<=5;i++){
    const a=i*.225,h=i===0?.033:.018
    m.at(pose(0,.381,.1,0,0,a),()=>m.box(0,.109-h/2,0,i===0?.012:.006,h,.006,i===0?pine:ink))
  }
  letters(m,'G',[0,.329,.101],[1,0],.068,.049,ink)
}

function beam(m){
  m.box(0,0,0,2*arm,.026,.038,gold,M.metal)
  m.box(0,.01,.021,2*arm,.005,.007,cream,M.metal)
  for(const s of [-1,1]){
    m.tube([0,.056,0],[s*arm,0,0],.021,.01,gold,M.metal)
    m.ellipsoid(s*arm,0,0,.024,.023,.023,bronze,M.metal)
    m.ellipsoid(s*arm,.001,.021,.012,.012,.007,gold,M.metal)
  }
  m.tube([0,0,.018],[0,0,.068],.047,.047,bronze,M.metal,20)
  m.ellipsoid(0,0,.068,.035,.035,.013,gold,M.metal,16)
}

function pan(m){
  for(let i=0;i<3;i++){
    const a=TAU*(i/3-.25)
    m.tube([rim*Math.cos(a),.058,rim*Math.sin(a)],[0,drop,0],.0037,.005,bronze,M.metal,6)
  }
  m.post(0,-.012,0,.013,.142,bronze,M.metal,28)
  m.loft([[-.011,.141,.141],[.009,.187,.187],[.05,rim,rim]],gold,M.metal,32)
  m.post(0,.047,0,.014,rim+.006,0xffce73,M.metal,32)
  m.post(0,.06,0,.003,rim-.005,0xcb8b40,M.metal,32)
}

function weights(m){
  m.post(0,0,0,.015,.107,ink,M.metal,20)
  m.post(0,.015,0,.112,.099,bronze,M.metal,20,.084)
  for(const h of [.031,.099])m.post(0,h,0,.005,.105-.135*h,gold,M.metal,20)
  m.post(0,.121,0,.019,.089,gold,M.metal,20)
  m.post(0,.14,0,.023,.038,bronze,M.metal,16)
  m.post(0,.163,0,.021,.057,gold,M.metal,16)
}

function models(renderer){
  // Todas las unidades de una variedad se dibujan con una sola malla.
  return [pedestal,beam,pan,weights,m=>{
    m.tube([0,0,0],[0,.095,0],.012,.004,0xbb2521,M.metal,6)
    m.ellipsoid(0,0,0,.021,.021,.012,ink,M.metal)
  },...fruit.map((_,i)=>m=>piece(m,i,true))].map(build=>{
    const mesh=new Mesh()
    build(mesh)
    return renderer.upload(mesh)
  })
}

export function drawScale(world,list,camera,scale=world.city.quemadero.scale){
  const {x,y,z,yaw}=scale
  if(Math.hypot(x-camera.eye[0],z-camera.eye[2])>54)return
  const parts=world.scaleMeshes??=models(world.renderer)
  const root=pose(x,y,z,yaw),s=camera.weighing,a=s?.beam.value||0
  const add=(i,local)=>list.push({mesh:parts[i],model:local?mul(root,local):root,cast:true})
  add(0)
  add(1,pose(0,pivot,0,0,0,a))
  add(4,pose(0,.381,.112,0,0,-a*4.1))
  // Las cadenas cuelgan en vertical de los dos extremos del brazo.
  const dx=arm*Math.cos(a),dy=arm*Math.sin(a)
  const low=pivot-drop
  for(const side of [-1,1])add(2,pose(side*dx,low+side*dy,0))
  if(!s)return
  const weight=pose(-dx,low-dy+.063,0),k=Math.cbrt(s.target/540)
  weight[0]=weight[5]=weight[10]=k
  add(3,weight)
  for(const [i,item] of s.items.entries()){
    const angle=i*TAU/5,r=i?.128:0
    const lift=4.905*(fallTime**2-item.age**2)
    add(5+item.kind,pose(dx+r*Math.cos(angle),low+dy+.063+lift,r*Math.sin(angle),angle))
  }
}
