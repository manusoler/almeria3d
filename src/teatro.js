import { chair } from './butacas.js'
import { musicBox, production } from './escenario.js'
import { letters } from './lettering.js'
import { clamp, pose, TAU } from './math.js'
import { M, tint } from './mesh.js'
import { districtRooms, registerRoom } from './rooms.js'
import { panel } from './viviendas.js'

const ivory=0xf5dfb2,plaster=0xe6bb83,walnut=0x5c3326,mahogany=0x803e25
const brass=0xd49d42,gold=0xffd26b,garnet=0x82142b,scarlet=0xb32c32,ebony=0x38212a
const w=12.42,d=18,h=15.52,radius=7.65,bend=4.2,front=-7.64
const well=10.42,run=3.8,n=20,tread=2*run/n,step=.172,rise=n*step
const voidAt=(x,z)=>Math.hypot(x,Math.max(0,z-bend))<radius
const flight=(x,z)=>x>well && Math.abs(z)<run
const height=z=>clamp(Math.floor((run-z)/tread)+1,0,n)*step

// Los tres tramos están uno sobre otro. La altura anterior distingue el
// rellano por el que se ha entrado, tanto al subir como al bajar.
export function theatreHeight(x,z,last=0){
  if(flight(x,z)){
    const y=height(z)
    return y+rise*clamp(Math.round((last-y)/rise),0,2)
  }
  return voidAt(x,z)?0:rise*Math.round(last/rise)
}
function ceiling(x,z,last){
  if(voidAt(x,z))return h
  const y=theatreHeight(x,z,last)
  if(flight(x,z))return y-height(z)>rise*1.5?h:y+rise-.34
  return y>=rise*2.99?h:y+rise-.29
}

function stairs(m,r){
  const x=(well+w)/2,width=w-well
  r.block(well,0,.115,run*2+.06)
  m.box(well,h*.5,0,.112,h,run*2,plaster,M.plaster)
  for(let i=0;i<3;i++){
    const base=rise*i
    for(let k=0;k<n;k++){
      const z=run-(k+.5)*tread,y=height(z)+base
      m.box(x,y-.162,z,width,.324,tread+.002,walnut,M.iroko)
      m.box(x,y-.023,z,width+.005,.046,tread+.041,mahogany,M.iroko)
      m.floor(x,y+.002,z,width*.753,tread+.034,garnet,M.cloth)
      m.box(x,y-.021,z+tread/2+.021,width,.039,.013,brass,M.metal)
    }
    for(const u of [well+.105,w-.104]){
      m.tube([u,base+1.12,run],[u,base+rise+1.12,-run],.049,.049,brass,M.metal,7)
      for(let j=0;j<4;j++){
        const z=run*(.75-j*.5)
        m.box(u,base+height(z)+2.19,z,.107,.262,.111,0xffd07b,M.light)
      }
    }
    m.box(x,base+rise-.372,run,width,.465,.118,mahogany,M.iroko)
    letters(m,'PALCOS '+(i+1),[x,base+rise-.386,run+.063],[1,0],1.586,.298,ivory)
  }
  // Sólo el extremo ciego de cada planta corta el paso.
  for(const [z,y] of [[-run,0],[run,3*rise]]){
    r.storey=y
    r.block(x,z,width,.091,1.08)
    m.box(x,y+.485,z,width,.978,.098,walnut,M.iroko)
    m.box(x,y+1,z,width,.081,.159,brass,M.metal)
  }
  r.storey=null
}

function floorSlabs(m,y,rim){
  for(const s of [-1,1]){
    const rect=(l,t,a,b)=>m.box((l+t)/2*s,y-.136,(a+b)/2,t-l,.272,b-a,mahogany,M.iroko)
    if(s===1){
      rect(radius,well,front,d)
      rect(well,w,front,-run)
      rect(well,w,run,d)
    }else rect(radius,w,front,d)
  }
  for(let i=1;i<rim.length;i++){
    const [xa,za]=rim[i-1],[xb,zb]=rim[i]
    m.quad([xa,y,d],[xb,y,d],[xb,y,zb],[xa,y,za],mahogany,M.iroko)
    m.quad([xa,y-.27,za],[xb,y-.27,zb],[xb,y-.27,d],[xa,y-.27,d],plaster,M.plaster)
  }
}

// La misma poligonal cierra la última fila de palcos, el suelo y los
// antepechos. Los apliques iluminan pares de tramos de la herradura.
function galleries(m,r){
  const rim=Array.from({length:19},(_,i)=>{
    const a=(i/18-.5)*Math.PI
    return [radius*Math.sin(a),bend+radius*Math.cos(a)]
  })
  const side=Array.from({length:8},(_,i)=>front+(bend-front)*i/8)
  const edge=[...side.map(z=>[-radius,z]),...rim,...side.reverse().map(z=>[radius,z])]
  stairs(m,r)
  for(let floor=1;floor<=3;floor++)floorSlabs(m,floor*rise,rim)
  for(let i=1;i<edge.length;i++){
    const [a,b]=edge[i-1],[u,v]=edge[i],length=Math.hypot(u-a,v-b)
    const x=(a+u)/2,z=(b+v)/2,angle=Math.PI+Math.atan2(v-b,u-a)
    // El eje del patio y del palco central queda libre de soportes.
    if(i%2===0 && Math.abs(a)>.5){
      r.block(a,b,.136,.136)
      m.post(a,0,b,h,.081,brass,M.metal,8)
      for(let floor=0;floor<=3;floor++){
        const y=floor*rise
        m.post(a,y,b,1.073,.122,walnut,M.iroko,8)
        m.post(a,y+1.012,b,.15,.152,brass,M.metal,8,.117)
        m.post(a,y+rise-.471,b,.218,.088,brass,M.metal,8,.183)
      }
    }
    for(let floor=1;floor<=3;floor++){
      const y=floor*rise
      r.storey=y
      r.block(x,z,length+.045,.204,1.07,angle)
      m.at(pose(x,y,z,angle),()=>{
        m.box(0,.334,0,length+.067,1.186,.218,garnet,M.cloth)
        for(const [level,height,color] of [[-.328,.175,ivory],[-.186,.128,brass],[.032,.128,plaster],
          [.172,.045,gold],[.756,.044,gold],[.865,.144,brass],[.973,.104,walnut]]){
          m.box(0,level,0,length+.079,height,.319,color,color===brass||color===gold?M.metal:M.plaster)
        }
        m.tube([0,.463,.112],[0,.463,.168],.164,.164,brass,M.metal,8)
        for(const s of [-1,1]){
          m.tri([s*.086,.356,.129],[s*.616,.644,.129],[s*.261,.524,.129],gold,M.metal)
          m.tri([s*.086,.575,.129],[s*.616,.289,.129],[s*.261,.397,.129],brass,M.metal)
        }
        if(i%2===0){
          m.box(0,.461,.226,.103,.071,.224,walnut,M.iroko)
          m.post(0,.403,.318,.24,.062,brass,M.metal,7,.16)
          m.ellipsoid(0,.712,.318,.104,.154,.104,0xffd582,M.light,6,4)
        }
      })
    }
    r.storey=null
  }
}

function stalls(m,r){
  m.floor(0,0,0,2*w,2*d,0x793d2b,M.iroko,[0,0,14,24])
  m.floor(0,.006,5.17,2.117,25.64,garnet,M.cloth)
  for(const s of [-1,1]){
    for(const x of [.894,.976])m.floor(x*s,.008,5.17,.029,25.64,brass,M.metal)
    m.floor(5.921*s,.006,12.41,11.816,1.514,garnet,M.cloth)
  }
  r.storey=0
  for(let row=0;row<14;row++){
    const z=-5.071+row*1.017,count=row>10?20-row:9
    for(const s of [-1,1]){
      const dx=.582
      for(let i=0;i<count;i++){
        const x=(1.424+i*dx)*s
        chair(m,x,0,z-.009*x*x,-x*.021,scarlet)
      }
      r.block((1.424+dx*(count-1)*.5)*s,z-.219,count*dx,.614,1.017,-s*.076)
    }
  }
  r.storey=null
}

function proscenium(m,r){
  m.box(0,.52,(front-d)/2,2*w,1.04,d+front,walnut,M.iroko)
  r.block(0,(front-d)/2,2*w,d+front,1.079)
  for(const y of [.123,.826,.983])m.box(0,y,front+.02,2*w,.083,.162,brass,M.metal)
  for(let i=-6;i<=6;i++){
    m.box(i*.935,.47,front+.011,.76,.448,.048,mahogany,M.iroko)
    m.box(i*.935,1.086,front-.22,.411,.149,.271,ebony,M.metal)
    m.box(i*.935,1.152,front-.244,.26,.067,.135,0xffebad,M.light)
  }
  for(const s of [-1,1]){
    m.box(9.33*s,h/2,-8.617,6.182,h,1.952,plaster,M.plaster)
    r.block(9.89*s,front+.13,3.645,.28,h)
    for(const x of [6.537,7.355]){
      r.block(x*s,front,.74,.74,10.7)
      m.post(x*s,1.18,front,9.705,.306,ivory,M.marble,12,.274)
      for(const y of [1.328,1.543,10.05,10.284,10.511])
        m.post(x*s,y,front,.159,.383,brass,M.metal,12)
      for(let k=0;k<=6;k++){
        const a=k*Math.PI/6
        m.post(x*s+.281*Math.cos(a),1.64,front+.288*Math.sin(a),8.43,.026,gold,M.metal,5)
      }
    }
    for(let i=0;i<4;i++){
      const x=9.89*s,y=i*rise
      panel(m,x,y+.226,front+.014,3.546,2.896,ebony,M.plaster)
      panel(m,x,y+.319,front+.024,3.371,2.71,garnet,M.cloth)
      for(const k of [-1,1])m.post(x+k*1.56,y+.185,front,.119+2.807,.128,ivory,M.marble,8)
      m.box(x,y+.471,front+.067,3.645,.56,.27,brass,M.metal)
      m.box(x,y+2.994,front+.132,3.645,.191,.27,brass,M.metal)
      m.ellipsoid(x,y+1.783,front+.122,.213,.383,.169,0xffc882,M.light,7,5)
    }
  }
  m.box(0,12.935,-8.606,12.538,5.21,1.921,plaster,M.plaster)
  for(const [y,color] of [[10.193,ivory],[10.397,brass],[10.643,ivory],[10.789,gold]])
    m.box(0,y,-7.621,15.46,.209,.494,color,M.plaster)
  for(let i=-3;i<=3;i++){
    const x=i*1.814,L=10
    const p=(u,v)=>[x+1.818*(u-.5),8.987-.556*Math.sin(Math.PI*u)+v,-8.013+.097*Math.cos(TAU*2*u)]
    for(let j=0;j<L;j++){
      const a=j/L,b=(j+1)/L
      m.quad(p(a,0),p(b,0),p(b,2),p(a,2),tint(scarlet,.83+.126*Math.sin(a*TAU)),M.cloth)
      m.tube(p(a,0),p(b,0),.057,.057,gold,M.metal,6,false)
    }
    m.post(x,8.205,-7.901,.278,.046,brass,M.metal,6,.086)
  }
  m.tube([0,11.87,-7.64],[0,11.87,-7.421],1.288,1.241,brass,M.metal,24)
  m.tube([0,11.87,-7.421],[0,11.87,-7.386],1.102,1.102,garnet,M.cloth,24)
  letters(m,'C',[0,11.87,-7.369],[1,0],1.206,1.477,gold)
  for(const s of [-1,1])for(let i=0;i<7;i++){
    const x=(i*.775+1.41)*s
    m.tube([x,11.75-.125*i,-7.62],[x+.481*s,12.751-.242*i,-7.492],.201,.024,brass,M.metal,7)
  }
  production(m,r)
}

function chandelier(m){
  m.post(0,h-.23,1.4,.136,4.58,brass,M.metal,48)
  m.post(0,h-.268,1.4,.056,4.37,0x536378,M.plaster,48)
  m.post(0,h-.376,1.4,.147,1.58,plaster,M.plaster,32)
  m.post(0,11.768,1.4,3.681,.081,brass,M.metal,10)
  m.post(0,11.968,1.4,.67,.67,brass,M.metal,14,.264)
  for(let i=0;i<24;i++)m.at(pose(0,0,1.4,i*TAU/24),()=>{
    m.tri([1.51,h-.289,-.169],[1.51,h-.289,.169],[i%2?3.6:4.29,h-.292,0],ivory,M.plaster)
    for(const [x,y] of [[2.136,12.071],[1.353,11.235]]){
      if(x<2 && i%2)continue
      m.tube([0,13.65,0],[x-.192,y,0],.024,.024,brass,M.metal,5,false)
      m.tube([x-.192,y,0],[x,y+.126,0],.042,.059,brass,M.metal,6)
      m.post(x,y+.132,0,.152,.067,brass,M.metal,7,.13)
      m.ellipsoid(x,y+.381,0,.102,.164,.102,0xffd68e,M.light,6,4)
      m.post(x-.185,y-.316,0,.317,.011,ivory,M.chrome,5,.075)
    }
  })
}

function house(m,r,roof){
  for(const [x,z,width,angle] of [[w,0,2*d,Math.PI/2],[-w,0,2*d,-Math.PI/2],[0,d,2*w,Math.PI]]){
    roof.at(pose(x,0,z,angle),()=>{
      panel(roof,0,0,0,width,h,plaster,M.plaster)
      for(let level=0;level<4;level++){
        const y=level*rise
        roof.box(0,y+.524,.013,width,1.046,.102,mahogany,M.iroko)
        roof.box(0,y+1.081,.04,width,.075,.113,brass,M.metal)
        const n=Math.floor(width/3.471)
        for(let i=0;i<n;i++){
          const u=width*((i+.5)/n-.5)
          panel(roof,u,y+1.218,.023,2.516,1.814,ivory,M.plaster)
          panel(roof,u,y+1.303,.029,2.353,1.589,garnet,M.cloth)
          // La escalera lleva sus propios faroles junto al pasamanos.
          if(x>well && Math.abs(u)<run)continue
          roof.box(u,y+2.012,.107,.21,.31,.169,brass,M.metal)
          roof.ellipsoid(u,y+2.285,.198,.148,.207,.142,0xffd688,M.light,6,4)
        }
      }
    })
  }
  roof.floor(0,h,0,2*w,2*d,ivory,M.plaster)
  roof.at(pose(0,0,d-.156,Math.PI),()=>{
    for(const s of [-1,1]){
      roof.box(s*.799,1.22,0,1.573,2.44,.125,walnut,M.iroko)
      panel(roof,s*.799,.621,.071,1.377,1.691,mahogany,M.iroko)
      roof.post(s*.144,1,.144,.45,.039,brass,M.metal)
    }
    roof.box(0,2.798,.027,3.218,.53,.129,ebony,M.plaster)
    letters(roof,'SALIDA',[0,2.797,.096],[1,0],1.819,.318,ivory)
  })
  r.block(0,d-.17,3.15,.34,2.45)
  chandelier(roof)
  stalls(m,r)
  galleries(m,r)
  proscenium(m,r)
}

function plan(g,last){
  if(last>rise*.5){
    g.fillStyle='#192933'
    g.beginPath()
    g.arc(0,bend,radius,0,Math.PI)
    g.lineTo(-radius,front);g.lineTo(radius,front);g.fill()
  }
  g.fillStyle='#e2b669'
  for(let i=0;i<n;i++)g.fillRect(well,run-i*tread,w-well,.133)
}

export function theatreRoom(city,site,y,entrada){
  registerRoom(city,districtRooms.theatre,site,y,{
    name:'Teatro Cervantes',title:'Patio y palcos',label:'Teatro',w,d,h,stacked:true,
    doors:[entrada,[0,d+1.87,4.44]],entry:[0,6.17,0,-.166],exit:[0,d-.16],
    arrivals:{Palco:[0,12.371,0,.138,rise*2]},
    exitAt:(x,z,y)=>y<.08 && z>15.82 && Math.abs(x)<2.241?0:null,exitLabels:['Salir a Poeta Villaespesa'],
    level:theatreHeight,ceiling,drawPlan:plan,draw:house,score:musicBox
  })
}
