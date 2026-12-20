import { M, Mesh, UP } from './mesh.js'
import { pose, TAU } from './math.js'
import { letters } from './lettering.js'
import { flag } from './brisa.js'
import { hold } from './descarga.js'

const white=0xf5f2e7,cream=0xe6e4d8,navy=0x143755,glass=0x1d394d,steel=0x969fa1
const red=0xb1382b,gold=0xf9bc46,orange=0xeb601e

// Secciones transversales de la carena, de proa a popa. La manga aumenta
// desde la línea de flotación hacia la cubierta, sobre todo en la amura.
function hull(m,stations,layers,deck){
  const pt=([z,w,rake],[y,scale],s)=>[s*w*scale,y,z+rake*(1-scale)]
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1],b=stations[i]
    for(let j=1;j<layers.length;j++){
      const lo=layers[j-1],hi=layers[j],color=hi[2]
      for(const s of [-1,1]){
        m.quad(pt(a,lo,s),pt(b,lo,s),pt(b,hi,s),pt(a,hi,s),color,M.metal)
      }
      for(const end of [i===1&&a,i===stations.length-1&&b])if(end){
        m.quad(pt(end,lo,-1),pt(end,lo,1),pt(end,hi,1),pt(end,hi,-1),color,M.metal)
      }
    }
    const top=layers.at(-1)
    m.quad(pt(a,top,-1),pt(b,top,-1),pt(b,top,1),pt(a,top,1),deck,M.metal,undefined,UP)
  }
}

function panel(m,x,y,z,w,h,col,mat=M.metal){
  m.quad([x,y-h*.5,z+w*.5],[x,y-h*.5,z-w*.5],[x,y+h*.5,z-w*.5],[x,y+h*.5,z+w*.5],col,mat)
}
function railing(m,x,y,z,length){
  for(const h of [.46,1])panel(m,x,y+h,z,length,.076,white)
  const n=Math.ceil(length/2.5)
  for(let j=0;j<=n;j++)panel(m,x,y+.51,z+(j/n-.5)*length,.083,1.02,cream)
}

function deckhouse(m,y,front,rear,w,detail,level){
  const d=rear-front,z=(rear+front)/2
  m.box(0,y+1.41,z,w*2,2.818,d,white,M.metal,false)
  m.box(0,y+1.55,z,w*2+.083,1.24,d+.091,glass,M.window,false)
  m.box(0,y+2.724,z,w*2+.77,.208,d+.885,cream,M.metal,false)
  if(w>8)for(const s of [-1,1]){
    // Las luces bajo los aleros se ven incluso desde los dos miradores.
    for(let i=0;i<7;i++){
      const a=front+d*(i+.54)/7
      panel(m,s*(w+.241),y+2.54,a,d/9,.266,0xffcf8d,M.lamp)
    }
    m.box(0,y+2.527,z+s*(d/2+.24),w*1.891,.227,.157,0xffd69a,M.lamp,false)
  }
  if(!detail)return
  for(const s of [-1,1]){
    const count=Math.max(1,Math.floor(d/2.37))
    for(let i=0;i<=count;i++){
      const a=front+d*i/count
      panel(m,s*(w+.068),y+1.55,a,i%5===0?.735:.234,1.257,white)
      if((i*3+level*5+s)%11===1){
        panel(m,s*(w+.071),y+1.64,a+1.201,1.783,.127,0xffdb94,M.lamp)
      }
    }
    const n=w>8?4:2,span=Math.min(2.121,(w-.192)/n)
    for(let j=-n;j<=n;j++)m.box(span*j,y+1.548,z+s*(d*.5+.068),w>8?.263:.101,1.257,.082,white,M.metal,false)
    if(level===2)railing(m,s*w,y+2.83,z,d)
  }
}

function bridge(m,detail){
  // Puente de mando con cristales inclinados, alerones y luces de costado.
  m.box(0,23.06,-42.9,22.72,1.22,10.15,white,M.metal,false)
  m.box(0,23.57,-42.9,26.67,.629,10.82,cream,M.metal)
  m.box(0,24.76,-42.411,25.927,1.954,9.73,glass,M.window,false)
  m.quad([-12.94,23.84,-47.34],[12.94,23.84,-47.34],[13.17,25.78,-48.718],[-13.17,25.78,-48.718],glass,M.window)
  m.box(0,25.915,-43.1,27.086,.366,11.632,white,M.metal)
  if(detail)for(let j=-7;j<=7;j++){
    m.tube([j*1.848,23.8,-47.426],[j*1.875,25.8,-48.794],.087,.077,cream,M.metal,4,false)
  }
  for(const s of [-1,1]){
    m.box(s*13.32,24.167,-45.772,.452,.538,.773,s>0?0x36c481:0xe74632,M.lamp)
    if(detail)for(let j=0;j<=4;j++)panel(m,13.002*s,24.808,-47.231+2.371*j,.26,1.916,white)
    m.ellipsoid(s*5.7,27.199,-42,1.351,1.432,1.351,white,M.plaster,detail?14:7,detail?8:4)
    m.tube([s*2.7,22.35,-36.64],[s*.18,34.59,-36.64],.32,.19,white,M.metal,5)
  }
  m.box(0,30.22,-36.64,8.739,.347,.479,white,M.metal)
  m.post(0,26,-36.64,8.8,.438,cream,M.metal,7,.21)
  m.post(0,34.55,-36.64,.286,.528,steel,M.metal,6)
  m.post(0,26.04,-46.61,4.74,.116,white,M.metal,5)
  m.post(0,30.61,-46.61,.327,.16,0xffeda4,M.lamp,6)
}
export function radar(){
  const m=new Mesh()
  m.box(0,.27,0,6.53,.511,.345,white,M.metal)
  m.post(0,0,0,.62,.381,steel,M.metal,8)
  m.box(0,.282,.18,6.08,.226,.03,navy,M.metal)
  return m
}

function funnel(m,livery,detail){
  m.at(pose(0,22.1,18,0,.214),()=>{
    m.box(0,4.85,0,7.218,10.682,12.58,livery,M.metal,false)
    m.box(0,8.111,0,7.242,.837,12.614,white,M.metal,false)
    m.box(0,10.773,0,7.366,2.884,12.79,0x28323d,M.metal,false)
    if(detail)for(const s of [-1,1]){
      for(let j=0;j<5;j++)panel(m,s*3.721,9.646+j*.472,0,10.52,.144,steel)
      for(const z of [-3,2.41])m.post(s*1.812,11.7,z,1.356,1.29,0x22252c,M.metal,9)
      letters(m,'MAR',[s*3.631,4.865,0],[0,-s],10.371,4.72)
    }
  })
}

function lifeboats(m,s,detail){
  for(let j=0;j<6;j++){
    const z=-24.328+10.083*j,x=11.352*s
    if(detail){
      m.ellipsoid(x,15.731,z,1.443,1.387,4.293,orange,M.plaster,10,5)
      m.box(x,16.392,z,2.241,.338,5.723,cream,M.plaster)
      panel(m,x+s*1.356,16.071,z,4.948,.368,glass,M.window)
      for(const d of [-1,1]){
        m.tube([10.3*s,13.84,z+4.08*d],[12.115*s,17.245,z+4.08*d],.163,.118,cream,M.metal,5,false)
        m.tube([12.115*s,17.245,z+4.08*d],[x,16.402,z+2.396*d],.047,.047,steel,M.metal,4,false)
      }
    }else m.box(x,15.745,z,2.597,2.284,8.11,orange,M.metal,false)
  }
}

export function ferry(detail,color){
  const m=new Mesh(2048),livery=color?0xb14434:0x096b83
  const stations=[[-75,.32,75],[-70,3.54,64],[-62,7.813,41],[-53,10.733,23],
    [-42,12,0],[52,12,0],[62,11.837,-7],[69,10.22,-18]]
  hull(m,stations,[[-3,.817],[.809,.89,red],[5.44,.964,navy],[6.633,.966,livery],
    [12.681,.99,white],[13.377,1,livery],[14,1,white]],0xbcb9a9)
  for(let j=0;j<3;j++)deckhouse(m,14+j*2.82,-51.71+2.016*j,48.66-j*4.983,10.113,detail,j)
  bridge(m,detail)
  funnel(m,livery,detail)
  for(const s of [-1,1]){
    lifeboats(m,s,detail)
    panel(m,11.975*s,11.756,4,91,.99,glass,M.window)
    if(!detail)continue
    for(let i=0;i<42;i++){
      const z=49.19-i*2.162
      panel(m,12.01*s,11.757,z,.556,1.064,white)
      if(z>22 || z< -16)m.tube([11.621*s,8.72,z],[11.855*s,8.72,z],.41,.379,glass,M.window,8)
    }
    letters(m,color?'LEVANTE':'BAHÍA DE ALMERÍA',[11.847*s,8.816,1.47],[0,-s],38.19,3.945,navy)
    railing(m,11.914*s,14,5,92)
    for(let i=0;i<4;i++){
      const z=49.437+i*2.797
      m.post(8.76*s,14,z,.737,.689,steel,M.metal,7)
      m.post(8.76*s,14.701,z,.158,.813,cream,M.metal,7)
    }
    // Escobén y ancla en cada amura.
    m.at(pose(s*7.77,9.099,-60.93,-s*.325),()=>{
      const disk=(u,r,c)=>m.tube([0,0,0],[u*s,0,0],r,r,c,M.metal,12)
      disk(.421,1.311,steel)
      disk(.468,1.071,navy)
      m.tube([s*.47,0,0],[s*.65,-1.7,-.85],.232,.189,steel,M.metal,6)
      m.tube([s*.65,-1.349,-2.066],[s*.65,-1.846,.426],.144,.247,steel,M.metal,6)
    })
    for(let i=1;i<=5;i++){
      const z=-42-2*i,x=s*(12-.225*i)
      m.tube([x-s,11.629,z],[x,11.629,z],.361,.361,glass,M.window,8)
    }
    for(let i=0;i<4;i++){
      const a=stations[i],b=stations[i+1]
      for(const h of [.46,1])m.tube([a[1]*s,14+h,a[0]],[b[1]*s,14+h,b[0]],.056,.056,cream,M.metal,4,false)
      m.post(a[1]*s,13.97,a[0],1.061,.078,white,M.metal,4)
    }
  }
  m.post(0,14,-68.154,5.368,.131,white,M.metal,6,.086)
  m.post(0,19.354,-68.154,.328,.172,0xffe6ac,M.lamp,6)
  m.box(0,10,69.033,16.32,6.388,.263,cream,M.metal)
  m.box(0,4.97,69.182,14.43,8.35,.13,navy,M.shutter)
  if(detail){
    letters(m,'ALMERÍA',[0,11.428,69.185],[1,0],15.073,2.437,navy)
    m.post(0,14,66.773,5.754,.092,white,M.metal,6)
    flag(m,0,19.614,66.773,2.719,1.712,[red,gold,red],{stripe:.25})
  }
  return m
}

// La baluma se abre hacia popa y el paño se abomba entre sus tres apoyos.
function sail(m,main,accent,detail){
  const n=detail?6:3,rows=detail?8:4
  const p=(s,v)=>{
    const y=main?18.92:16.87
    const a=main?-.61:-.811-5.254*v
    const z=a+(main?5.527:5.067)*v*s
    const x=(main?.909:-.611)*v*s+.768*v*Math.sin(s*Math.PI)
    return [x,y+(main?2.585-y:1.524-y+.971*s)*v,z]
  }
  for(let i=0;i<rows;i++){
    const t=i/rows,b=(i+1)/rows
    const c=b===.5||main&&b===.625?accent:(i%2===0?0xf9f4e3:0xf2eee3)
    for(let j=0;j<n;j++){
      const l=j/n,r=(j+1)/n
      if(!i)m.tri(p(l,b),p(r,b),p(l,t),c,M.cloth)
      else m.quad(p(l,b),p(r,b),p(r,t),p(l,t),c,M.cloth)
    }
  }
}

export function yacht(detail,sailing,color){
  const m=new Mesh(512),paint=color?0x0b7890:navy,accent=color?0xe45124:0x268eb5
  const shape=[[-6.56,.082,6],[-5.48,.74,4],[-3.13,1.52,1.6],[0,1.824,0],[3.3,1.762,-.14],[5.49,1.397,-1.62]]
  hull(m,shape,[[-.916,.622],[.143,.788,navy],[.816,.951,color?white:paint],[.966,.966,accent],[1.121,1,white]],0xc8ad85)
  m.box(0,1.36,-.227,2.369,.478,4.35,white,M.metal,false)
  m.box(0,1.593,-.222,2.25,.408,3.737,glass,M.window,false)
  m.box(0,1.837,-.217,2.358,.132,3.856,white,M.metal,false)
  const h=sailing?17.22:13.173
  m.post(0,1.83,-.664,h,.089,steel,M.metal,detail?8:4,.054)
  const rig=(a,b,r=.014,c=steel)=>m.tube(a,b,r,r,c,M.metal,4,false)
  rig([0,2.514,-.68],[sailing?.971:0,2.515,5.037],sailing?.078:.153,sailing?white:paint)
  if(sailing){
    sail(m,true,accent,detail)
    sail(m,false,paint,detail)
  }
  if(detail){
    for(const s of [-1,1]){
      const x=1.18*s
      rig([.763*s,1.151,-4.55],[0,12.875,-.664])
      rig([1.66*s,1.161,1.5],[0,h+1.79,-.664])
      rig([0,9.079,-.664],[1.5*s,9.079,-.664],.045)
      m.box(x,1.419,3.679,.424,.651,3.112,white,M.metal)
      m.box(x,1.788,3.679,.427,.141,3.078,paint,M.cloth)
      for(let j=-1;j<=1;j++)panel(m,1.149*s,1.67,-.163+j*.862,.11,.286,white)
      for(let i=1;i<shape.length;i++){
        const [z,w]=shape[i], [b,u]=shape[i-1]
        rig([w*s,1.11,z],[w*s,1.692,z],.024)
        rig([u*s,1.692,b],[w*s,1.692,z])
      }
      m.ellipsoid(.692*s,1.716,-5.431,.093,.138,.127,s<0?red:0x33b67f,M.lamp,5,4)
      if(!sailing)for(let j=0;j<3;j++)
        m.ellipsoid(1.891*s,.841,-1.86+1.796*j,.154,.392,.18,white,M.plaster,5,4)
    }
    rig([0,1.127,-6.42],[0,sailing?16.95:h+1.8,-.664],.021)
    rig([0,1.127,5.38],[0,h+1.8,-.664],.021)
    m.post(0,1.83+h,-.664,.197,.105,0xffe6bc,M.lamp,6)
    flag(m,0,h+1.77,-.664,.804,.503,[red,gold,red],{stripe:.25})
  }
  if(!sailing){
    m.ellipsoid(0,.162,-7.143,.263,.297,.263,orange,M.plaster,6,4)
    rig([0,1.129,-6.516],[0,.285,-7.143],.058)
  }
  return m
}

// Pesquero de bajura. Quedan libres la cubierta de popa entre los dos
// puntales, el pasillo exterior del puente y los rodillos de las redes.
export function trawler(detail,color){
  const m=new Mesh(512)
  const paint=[0x206189,0x297266,0xb34632][color]
  const sides=[[-10.86,.123,7],[-9.12,1.947,3],[-6.12,2.79,1.5],[-3.4,3.126,.5],
    [2.4,3.174,-.2],[7.51,3.041,-.817],[9.85,2.284,-1.478]]
  hull(m,sides,[[-1.42,.73],[.214,.817,red],[1.317,.953,paint],[1.613,.965,white],
    [1.894,1,paint]],0x818b80)
  deckhouse(m,1.893,-5.582,-1.256,2.21,detail,0)
  m.box(0,4.823,-3.44,5.038,.269,5.184,paint,M.metal)
  m.post(0,4.791,-2.253,5.43,.107,white,M.metal,6,.069)
  m.post(0,10.203,-2.253,.269,.126,0xffe6bc,M.lamp,6)
  m.box(0,8.118,-2.254,2.658,.128,.139,paint,M.metal)
  const rope=(a,b,r,c)=>m.tube(a,b,r,r,c,M.metal,5,false)
  for(const s of [-1,1]){
    rope([s*2.35,1.84,5.889],[s*2.519,6.53,7.043],.106,white)
    rope([s*2.29,1.837,8.398],[s*2.524,6.491,7.045],.096,paint)
    m.ellipsoid(.981*s,2.541,4.68,1.061,.805,1.73,0x39594a,M.cloth,9,5)
    if(!detail)continue
    for(let i=1;i<sides.length;i++){
      const [z,w]=sides[i], [b,u]=sides[i-1]
      const h=t=>2.471+Math.max(0,-t-5.22)*.132
      rope([w*s,1.854,z],[w*s,h(z),z],.052,steel)
      rope([u*s,h(b),b],[w*s,h(z),z],.043,white)
    }
    rope([2.189*s,1.9,-1.1],[0,9.713,-2.253],.028,steel)
    rope([2.49*s,6.415,7.053],[0,9.622,-2.253],.032,steel)
    m.box(s*2.379,4.967,-4.531,.32,.231,.366,s<0?red:0x28b679,M.lamp)
    m.post(s*1.21,4.968,-4.775,1.421,.047,cream,M.metal,5)
    m.post(s*1.029,4.961,-2.463,1.35,.221,paint,M.metal,7)
    m.post(s*1.029,6.209,-2.463,.295,.242,0x343b37,M.metal,7)
    for(let i=-1;i<=1;i++){
      m.ellipsoid(s*3.153,1.032,i*2.851,.328,.383,.43,0x242525,M.rubber,8,4)
      rope([s*3.13,1.27,i*2.85],[s*3.008,2.442,i*2.85],.042,cream)
    }
    for(let j=0;j<7;j++){
      const a=j*TAU/7
      m.ellipsoid(s*(.971+.836*Math.cos(a)),3.017,4.7+1.273*Math.sin(a),.171,.178,.177,
        j%2?orange:gold,M.plaster,6,3)
    }
    letters(m,['ALBA','BRISA','AURORA'][color],[3.214*s,1.089,.523],[0,-s],3.748,.688)
  }
  m.box(0,6.55,7.045,5.476,.244,.261,paint,M.metal)
  if(detail){
    for(const z of [.286,1.512,7.316]){
      m.tube([-1.89,2.483,z],[1.89,2.483,z],.41,.41,0x555d50,M.metal,9)
      for(const s of [-1,1]){
        m.box(s*1.69,2.211,z,.19,.749,.432,paint,M.metal)
        m.tube([1.51*s,2.483,z],[1.617*s,2.483,z],.533,.533,gold,M.metal,10)
      }
    }
    m.post(0,1.888,-7.41,.821,.217,steel,M.metal,7)
    flag(m,0,9.874,-2.253,1.23,.721,[red,gold,red],{stripe:.25})
  }
  return m
}

// Granelero a flote. Las brazolas quedan abiertas y cada bodega recibe
// una cuchara. El puente y la chimenea se sitúan a popa de las dos.
export function bulkCarrier(detail){
  const m=new Mesh(),teal=0x155257,paint=0x407d76,rust=0xa44932
  const stations=[[-64,.232,8],[-59,5.849,4],[-49,9.33,1.9],[-37,10.43,0],
    [35,10.43,0],[52,9.66,-3],[59,8.17,-5.7],[63,6.11,-9]]
  hull(m,stations,[[-4.18,.783],[.812,.953,rust],[1.146,.967,white],
    [6.579,.998,teal],[6.951,1,paint]],0x787263)
  for(const s of [-1,1]){
    const z=s*hold
    m.box(0,7.36,z,15.683,.906,30.23,0xba945a,M.plaster,false)
    m.ellipsoid(.19,7.604,z,7.44,1.427,14.864,0xd4ac69,M.plaster,detail?17:9,5)
    for(const d of [-1,1]){
      m.box(d*7.936,8.143,z,.476,2.411,31.29,paint,M.metal)
      m.box(0,8.143,z+d*15.361,16.28,2.415,.466,teal,M.metal)
      m.box(d*7.936,9.337,z,.856,.142,31.43,cream,M.metal)
      if(detail)for(let k=-6;k<=6;k++)
        m.box(d*8.34,8.07,z+2.455*k,.366,2.26,.17,0x29605e,M.metal)
    }
    // Paños de las tapas de escotilla plegados a los extremos.
    for(let i=0;i<3;i++)m.box(0,9.418,z+s*(16.109+i*.567),15.367,4.862,.383,paint,M.metal)
    m.box(0,11.882,z+s*16.72,15.639,.121,1.721,cream,M.metal)
    m.box(0,7.622,z+s*19.435,15.936,1.322,2.477,teal,M.metal)
    if(detail){
      railing(m,s*10.221,6.959,0,72)
      letters(m,'MAREAL',[s*10.449,4.153,0],[0,-s],19.672,2.323,white)
      for(let j=-4;j<=4;j++){
        const z=8.074*j
        panel(m,s*10.451,1.851,z,1.099,.266,cream)
        m.post(s*9.471,6.941,z,.384,.23,navy,M.metal,7)
      }
      for(let i=0;i<6;i++)panel(m,s*10.445,1.141+i*.463,35.776,.639,.109,white)
      m.box(s*6.66,11.242,48.131,2.036,3.717,5.116,orange,M.metal)
      m.post(s*8.294,6.91,-45.543,2.436,.421,cream,M.metal,8)
      m.post(s*8.294,9.31,-45.543,.414,.43,s>0?0x32e992:0xff5541,M.lamp,8)
    }
  }
  m.box(0,7.92,-49.28,14.632,2.078,11.736,teal,M.metal)
  m.post(0,8.81,-53.67,8.491,.208,white,M.metal,8,.112)
  m.box(0,15.88,-53.67,5.361,.171,.218,white,M.metal)
  m.post(0,17.274,-53.67,.37,.163,0xffd999,M.lamp)
  for(let i=0;i<3;i++)deckhouse(m,6.959+i*2.85,42.15,54.44,6.254,detail,i)
  deckhouse(m,15.509,41.663,48.21,9.135,detail,3)
  m.box(0,18.403,44.844,19.715,.21,7.493,white,M.metal)
  m.box(0,17.116,52.377,5.342,5.428,3.963,rust,M.metal)
  m.box(0,20.511,52.377,5.362,1.387,3.978,navy,M.metal)
  m.box(0,18.931,52.377,5.369,.592,3.994,cream,M.metal)
  m.post(0,18.493,44.697,6.379,.242,white,M.metal,8,.111)
  if(detail){
    m.box(0,21.911,44.697,5.641,.113,.318,cream,M.metal)
    for(const s of [-1,1])m.post(s*6.358,18.476,44.723,4.091,.056,white,M.metal)
    m.post(0,6.913,60.444,6.475,.081,white,M.metal)
    flag(m,0,13.314,60.444,2.438,1.497,[red,gold,red],{stripe:.25})
  }
  return m
}

export function wake(){
  const m=new Mesh()
  for(const s of [-1,1])for(let i=0;i<7;i++){
    const point=(j,w)=>[s*(.113+j*1.194+w*Math.sqrt(j+.43)),.028*Math.cos(j),-5.75+j*4.299]
    m.quad(point(i,0),point(i+1,0),point(i+1,.74),point(i,.74),0xcbe4d7,M.surf,[i,0,i+1,.771],UP)
  }
  return m
}

export function waterShadow(ship,fishing=false){
  const m=new Mesh(12),w=ship?24:fishing?4.7:3.58,d=ship?42:fishing?7.46:4.71
  for(const z of [-1,0,1]){
    const r=w*(z===-1?.809:.999)
    m.floor(0,0,z*d*.88,r*2,d*2,0x042532,M.shade)
  }
  return m
}
