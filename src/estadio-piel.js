import { M } from './mesh.js'
import { len2,mix,pose,TAU } from './math.js'
import { letters } from './lettering.js'

export const sections=96
const inc=TAU/sections
const ivory=0xf5f2e9,wine=0xaa1b2b,red=0xe32432,grey=0xa7aeb1,steel=0x5e686b,dark=0x202530

// Surveyed radial distances around OSM way 27197903, relative to a
// 182 x 248 m oval. The two sides of the actual stadium aren't symmetric.
const measured=[
  10009,10027,10052,10086,10125,10171,10216,10264,10319,10373,10423,10463,10508,10508,10502,10487,
  10446,10370,10240,10134,10061,10002,9965,9956,9973,10014,10079,10166,10274,10420,10567,10714,
  10799,10834,10846,10829,10783,10726,10657,10583,10514,10440,10369,10301,10237,10180,10137,10115,
  10095,10078,10084,10081,10084,10098,10132,10153,10175,10204,10229,10234,10237,10233,10204,10131,
  10063,10024,9995,9967,9951,9959,9972,9986,10004,10018,10025,10052,10079,10132,10200,10264,
  10326,10391,10466,10428,10404,10367,10325,10278,10224,10173,10131,10094,10061,10045,10041,10017
]
export function ellipse(i,k){
  const n=Math.floor(i),j=(n%sections+sections)%sections
  const factor=.0001*mix(measured[j],measured[(j+1)%sections],i-n)
  // k=0 is the inner seating row. Leave room at the outside for the
  // projecting curved metal skin and its diamond panel joints.
  // The pitch-facing edge is straighter than the upper bowl and
  // leaves space for the two stepped banks behind the goals.
  const c=Math.cos(i*inc),s=Math.sin(i*inc)
  const inside=1+(1/Math.pow(s**4+c**4,.25)-1)*Math.pow(Math.max(0,1-k),2)
  return [s*mix(53*inside,91*factor-2.12,k),
    c*mix(79*inside,124*factor-2.12,k)]
}
function tangent(i){
  const a=ellipse(i-.02,1),b=ellipse(i+.02,1)
  return Math.atan2(b[1]-a[1],b[0]-a[0])
}
const rim=(i,y,d)=>{
  const [u,v]=ellipse(i,1),a=tangent(i)
  return [u-d*Math.sin(a),y,v+d*Math.cos(a)]
}
function trim(m,p,q,r,paint=ivory,kind=M.metal){
  m.tube(p,q,r,r,paint,kind,6,false)
}
const numbered=new Map([[64,1],[79,2],[55,3],[88,4],[40,5],[7,6],[31,7],[16,8]])
export function stadiumSkin(m,i,gate,rise){
  const a=rim(i,0,0),b=rim(i+1,0,0)
  const w=len2(a[0]-b[0],a[2]-b[2]),dir=Math.atan2(b[2]-a[2],b[0]-a[0])
  const y=k=>21.6+1.57*Math.sin(k*inc)**2
  const top=(j,h)=>y(j)+h
  const screen=i>=69 && i<75 || i>=45 && i<51
  const panel=(low,d,high,d2,paint,mat=M.metal,uv)=>{
    m.quad(rim(i,low,d),rim(i+1,low,d),rim(i+1,high,d2),rim(i,high,d2),paint,mat,uv)
  }
  if(!gate){
    panel(-3,-2.14,.383,-2.14,grey,M.plaster)
    panel(.38,-2.14,4.177,-2.14,0x344656,M.glass)
    panel(4.17,-2.14,9.21,-2.14,0x2d3942,M.metal)
    for(const h of [.348,3.994,6.151,8.52])panel(h,-2.034,h+.097,-2.034,grey)
    panel(4.54,-1.904,4.81,-1.904,ivory)
  }else{
    const p=(j,k,h)=>{
      const [x,z]=ellipse(j,k)
      return [x,h-(1-k*k)*rise,z]
    }
    const slab=(k,h,k2,h2,c,material)=>m.quad(p(i,k,h),p(i+1,k,h),p(i+1,k2,h2),p(i,k2,h2),c,material)
    slab(.336,5.46,1,4.4,0x767676,M.plaster)
    for(const k of [.43,.635,.86])slab(k,5.09-(k-.336)*1.6,k+.029,5.05-(k-.336)*1.6,0xfff7db,M.lamp)
    panel(4.4,-1.91,9.21,-1.91,0x2d3942,M.metal)
  }
  panel(8.627,-2.151,8.627,-.014,0x606569)
  panel(8.545,-.014,8.81,.059,ivory)
  const gateNo=numbered.get(i)
  m.at(pose((a[0]+b[0])*.5,0,(a[2]+b[2])*.5,dir),()=>{
    const count=Math.ceil(w/.676)
    for(let n=0;n<count;n++){
      const u=(n/count-.5)*w
      const clear=gate || gateNo && Math.abs(u)<2.042
      const base=clear?4.514:-1.5
      m.box(u,(8.718+base)*.5,-.759,.093,8.718-base,.547,n%2?0xc1ccce:0xe1e3df,M.metal)
      if(!clear)m.box(u,.72,-1.958,.06,7.37,.085,steel,M.metal)
    }
    if(!gate && !gateNo){
      m.box(-w*.5,3.188,-1.184,.432,11.132,.579,0xbfb9b1,M.plaster)
      if(i%2===0)m.box(0,4.98,-.21,1.53,.174,.278,ivory,M.lamp)
    }
    if(gateNo){
      m.box(0,2.088,-1.399,4.006,4.499,.232,0x97262d,M.metal)
      for(let j=0;j<19;j++)m.box((j-9)*.206,1.891,-1.175,.055,4.786,.067,grey,M.metal)
      m.box(0,4.09,.155,4.38,.242,2.604,ivory,M.metal)
      m.box(0,5.797,-.025,2.192,3.166,.218,0xeeeeeb,M.plaster)
      letters(m,'PUERTA',[0,6.927,.091],[1,0],1.908,.512,steel)
      letters(m,String(gateNo),[0,5.481,.101],[1,0],1.621,2.563,wine)
      m.box(0,3.943,.651,3.44,.05,.11,ivory,M.lamp)
    }
  })
  // Smooth change of curvature in section, a recessed cut-out for each
  // video screen, then a short light-coloured cap below the roof.
  const profile=[[8.734,-.105],[9.636,.662],[11.301,1.494],[13.446,1.995],
    [15.661,2.179],[17.888,1.963],[19.71,1.453],[20.912,.686],[21.5,.153]]
  const vertex=(j,k)=>{
    const [base,d]=profile[k]
    return rim(j,base+(top(j,0)-21.6)*(base-8.734)/12.766,d)
  }
  if(screen){
    panel(8.734,-.097,9.137,-.098,steel)
    panel(9.136,-.096,9.136,-2.5,dark)
    panel(9.135,-2.54,20.244,-2.54,dark)
    panel(19.421,-2.54,19.422,1.834,0x31343c)
    for(const j of [i,i+1])if(j%24===21 || j%24===3)
      m.quad(rim(j,8.74,-2.55),rim(j,8.74,-.051),rim(j,19.423,1.835),rim(j,19.423,-2.55),0x6a6d74,M.metal)
  }
  for(let k=screen?6:0;k<8;k++){
    const u=i*3,v=k*.75
    m.quad(vertex(i,k),vertex(i+1,k),vertex(i+1,k+1),vertex(i,k+1),
      red,M.diamond,[u,v+.75,u+3,v])
  }
  const cap=(j,k)=>rim(j,top(j,k),-.219)
  if(screen)m.quad(rim(i,19.42,1.819),rim(i+1,19.42,1.819),vertex(i+1,6),vertex(i,6),red,M.metal)
  m.quad(vertex(i,8),vertex(i+1,8),cap(i+1,.304),cap(i,.304),0xc8cbcc,M.metal)
  m.quad(cap(i,.303),cap(i+1,.303),rim(i+1,top(i+1,.297),-1.773),rim(i,top(i,.297),-1.773),grey,M.metal)
  trim(m,vertex(i,0),vertex(i+1,0),.058,0xb9a0a1)
}

function screen(m,w){
  const half=w*.5,h=9.095
  m.box(0,14.213,-1.3,w+.414,h+.318,.77,0x1d2129,M.metal)
  m.quad([-half,9.667,-.896],[half,9.667,-.896],[half,9.667+h,-.896],[-half,9.667+h,-.896],
    0x872334,M.stadiumLED)
  letters(m,'ALMERÍA',[0,15.408,-.828],[1,0],w*.537,5.224,ivory,null,M.backlit)
  letters(m,'UNIÓN DEPORTIVA',[0,11.783,-.847],[1,0],w*.57,1.491,ivory,null,M.backlit)
  for(const s of [-1,1]){
    const x=s*w*.382
    const bar=(a,b)=>trim(m,[x+a[0],14.19+a[1],-.681],[x+b[0],14.19+b[1],-.681],.118,ivory,M.light)
    bar([-2.038,1.025],[2.038,1.025])
    bar([0,1.025],[0,-.833])
    m.ellipsoid(x,14.791,-.674,.397,.443,.089,ivory,M.light,9,6)
    for(const k of [-1,1])bar([0,-.83],[1.621*k,-2.496])
    const bow=a=>[Math.cos(a)*2.035,1.025+Math.sin(a)*1.954]
    for(let k=0;k<18;k++)bar(bow(k*Math.PI/18),bow((k+1)*Math.PI/18))
  }
}

function nameBoard(m,base){
  const w=40.66
  for(let i=0;i<13;i++){
    const u=w*(i/12-.5)
    trim(m,[u,base-1.6,-5.25],[u,base+3.872,-5.25],.058,steel)
    trim(m,[u,base-.456,-9.144],[u,base+3.752,-5.25],.079,grey)
    if(i===12)continue
    for(const h of [.774,3.669])trim(m,[u,base+h,-5.25],[u+w/12,base+h,-5.25],.063,steel)
  }
  // Standing white letters on a thin grey truss, above the red fascia.
  for(const [text,x,y,span,h] of [['UD ALMERÍA',-9.39,2.646,23.614,4.316],['STADIUM',11.352,2.743,16.279,4.023],
    ['ESTADIO DE LOS JUEGOS MEDITERRÁNEOS',11.352,.765,16.14,1.259]]){
    letters(m,text,[x+.101,base+y-.061,-4.915],[1,0],span,h,0x545754)
    letters(m,text,[x,base+y,-4.811],[1,0],span,h,0xf5f2ee,null,M.backlit)
  }
}

export function stadiumAccess(m,j){
  const [u,v]=ellipse(j,1),main=j===48 || j===72
  const side=j%48!==0, w=side?15.684:11.736
  m.at(pose(u,0,v,-j*inc),()=>{
    for(const s of [-1,1]){
      const x=s*(w*.5-.251)
      m.box(x,1.331,-.852,.457,6.163,1.504,grey,M.metal)
      m.box(x,2.211,-.113,.134,4.361,.116,0xe9ebe4,M.lamp)
    }
    m.box(0,4.357,-.347,w+.23,.283,2.649,0xadb5bc,M.metal)
    m.box(0,4.169,.145,w*.81,.067,.406,0xffeee1,M.lamp)
    m.box(0,5.091,-.311,w*.762,1.207,.443,0x233440,M.metal)
    const word=['FONDO SUR','PREFERENCIA','FONDO NORTE','TRIBUNA'][j/24]
    letters(m,word,[0,5.1,-.068],[1,0],w*.7,1.376,ivory,null,M.backlit)
    if(main)screen(m,side?42.94:31.381)
    nameBoard(m,side?23.58:22.076)
  })
}

export function lightTower(m,i){
  const [u,v]=ellipse(i,.831)
  m.at(pose(u,0,v,-i*inc),()=>{
    const pole=(x,y,t,w,dep,v2,shade)=>{
      const dz=v2-t,dy=y[1]-y[0]
      m.at(pose(x,(y[0]+y[1])*.5,(t+v2)*.5,0,Math.atan2(dz,dy)),()=>{
        m.box(0,0,0,w,len2(dz,dy),dep,shade,M.metal)
      })
    }
    for(const s of [-1,1]){
      pole(4.734*s,[19,46.552],5.578,1.488,2.311,-4.251,0xdedfdc)
      pole(4.727*s,[21,46.552],4.15,.087,2.566,-4.243,0xa9aea9)
      trim(m,[s*4.65,23.91,3.83],[s*3.747,36.184,-2.37],.177,ivory)
    }
    m.at(pose(0,38.594,-3.04,0,-.356),()=>{
      m.box(0,0,0,8.589,9.23,.487,dark,M.metal)
      for(let j=0;j<7;j++)for(let k=0;k<6;k++){
        const a=(k-2.5)*1.339,b=(j-3)*1.251
        m.box(a,b,-.32,1.119,1.038,.248,0xfffdef,M.lamp)
      }
      for(let j=0;j<=7;j++)m.box(0,(j-3.5)*1.265,.302,8.716,.072,.46,steel,M.metal)
      m.box(0,-4.56,.723,9.572,.23,1.631,ivory,M.metal)
      for(const s of [-1,1])trim(m,[s*4.123,-4.47,.43],[0,4.5,.43],.118,grey)
    })
  })
}
