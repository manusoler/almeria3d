import { M } from './mesh.js'
import { pose, TAU, random } from './math.js'
import { arcadeTop, masonry } from './architecture.js'
import { sheet } from './precinct.js'
import { letters } from './lettering.js'
import { places } from './almeria.js'

// Centro Periférico de Especialidades. The hospital and its galleries share
// one grid, with the old octagonal block on the north of the plot.
const stone=0xe6d6bd,ochre=0xc4b39b,cream=0xe2d6c1,trim=0xbaa890
const pale=0xfff9eb,metal=0xa7a6a0,rail=0x37534f,green=0x006948
const glass=0x354854,dark=0x292f33
const half=50.79
const sill=0xdfd5c6

function balcony(m,x,y,z,w,central=false){
  m.box(x,y,z-.764,w,.155,1.692,stone,M.marble)
  m.box(x,y+.105,z+.021,w,.298,.168,pale,M.marble)
  for(const s of [-1,1]){
    m.box(x+s*w*.49,y+.557,z-.731,.073,1.028,1.513,metal,M.metal)
    m.box(x+s*w*.49,y+1.013,z-.731,.097,.076,1.523,pale,M.metal)
  }
  for(const h of [.248,1.018])m.box(x,y+h,z+.028,w,.068,.068,pale,M.metal)
  for(let i=0;i<16;i++){
    const u=x+w*(i/15-.5)
    m.box(u,y+.61,z+.03,.031,.814,.037,i%5?pale:rail,M.metal)
  }
  if(central)m.box(x,y+.589,z+.051,w-.153,.473,.015,0x899eaa,M.window)
}

function blockFront(site,dome,band){
  const {m,block}=site
  // Six occupied levels above the entrance wing. Alternate recessed balconies
  // with banks of three sash windows, with a shallower top storey.
  const level=3.478,roof=27.028
  m.box(0,12.58,-2.324,101.58,28.983,13.592,cream,M.plaster)
  block(0,-2.324,101.58,13.59,roof)
  m.box(0,roof,-2.2,101.95,.292,14.401,stone,M.marble)
  const r=random(1273)
  for(const s of [-1,1]){
    m.box(22.664*s,13.032,5.458,21.61,27.807,2.025,cream,M.plaster)
    m.box(22.664*s,27.043,5.466,21.95,.322,2.215,stone,M.marble)
    block(22.664*s,5.458,21.62,2.025,roof)
    m.box(44.39*s,12.54,.428,12.818,29.037,19.103,cream,M.plaster)
    block(44.39*s,.428,12.816,19.102,roof)
    m.box(44.39*s,27.123,.43,13.03,.256,19.43,stone,M.marble)
    m.box(44.39*s,18.384,10.067,12.745,16.216,.201,stone,M.plaster)
    for(let i=0;i<6;i++){
      const y=5.895+i*level
      for(const u of [16.037,22.633,29.201]){
        // Inset ribbon with three hinged opening lights and rolling shutters.
        const x=s*u
        m.box(x,y+1.504,6.476,3.98,2.094,.151,trim,M.plaster)
        sheet(m,x,y+.63,6.567,3.703,1.773,glass,M.window)
        for(let l=0;l<=3;l++){
          m.box(x+(l-1.5)*1.214,y+1.532,6.614,.082,1.954,.077,pale,M.metal)
          if(l===3)continue
          const v=x+(l-1)*1.214,h=.23+r()**3*1.374
          m.box(v,y+2.434-h*.5,6.612,1.153,h,.039,0xddcfbc,M.plaster)
          m.box(v,y+.989,6.627,1.163,.041,.045,pale,M.metal)
        }
        m.box(x,y+.584,6.663,3.912,.166,.44,sill,M.marble)
        if(r()<.25 && i>0){
          m.box(x-.778,y+.269,6.782,.818,.518,.496,0xe8e5de,M.plaster)
          m.ellipsoid(x-.916,y+.271,7.043,.193,.196,.024,0x878b8b,M.metal,9,3)
        }
      }
      band(m,44.39*s,10.186,2,4.14,y+.617,1.82,sill)
      m.box(44.39*s,y-.11,10.176,12.832,.092,.138,trim,M.plaster)
      for(const u of [8.674,35.86]){
        band(m,u*s,4.508,2,u<20?2.492:1.689,y+.194,2.354,sill)
        balcony(m,u*s,y,u<20?6.062:6.156,u<20?6.275:4.71)
      }
    }
    m.at(pose(s*half,0,0,-s*Math.PI*.5),()=>{
      for(let j=0;j<7;j++){
        const y=2.415+level*j
        band(m,0,.043,5,3.62,y+.553,1.777,stone,true)
        m.box(0,y-.173,.081,19.018,.132,.094,trim,M.plaster)
      }
    })
    m.at(pose(s*37.956,0,0,s*Math.PI*.5),()=>{
      for(let j=0;j<6;j++)band(m,s*7.921,.032,1,1.85,6.815+level*j,1.571,stone)
    })
  }
  m.box(0,14.932,5.719,11.06,29.47,2.441,cream,M.plaster)
  block(0,5.722,11.06,2.441,29.67)
  for(const s of [-1,1])m.box(s*4.452,15.77,7.956,2.171,27.221,2.073,cream,M.plaster)
  for(let i=0;i<7;i++){
    const y=5.886+i*level
    band(m,0,6.971,3,1.938,y+.171,2.479,stone)
    balcony(m,0,y,8.473,6.646,i===6)
  }
  m.box(0,29.557,6.741,11.442,.367,4.857,stone,M.marble)
  m.at(pose(0,0,-9.174,Math.PI),()=>{
    for(let i=0;i<7;i++)for(const d of [-1,1])
      band(m,27.761*d,0,13,3.214,2.91+i*level,1.76,stone,true)
  })
  m.box(0,28.191,-3.872,13.582,3.155,12.836,cream,M.plaster)
  // Low base and raised blue roof are visible above the rear of the wings.
  dome(m,-3.61,26.643,6.404,true)
  for(const x of [-39.158,-32.513,31.07]){
    m.post(x,26.99,-5.804,5.197,.038,rail,M.metal,5)
    for(let j=0;j<6;j++)m.box(x,31.994,-5.59-j*.143,.56,.026,.031,metal,M.metal)
  }
}

function colours(m){
  for(const [k,paint] of [[0,[0xac182d,0xfada3c,0xac182d]],[1,[green,pale,green]],[2,[0x1c3992,0x1c3992,0x1c3992]]]){
    const x=(k-1)*3.383,z=22.237
    m.post(x,7.586,z,4.308,.034,rail,M.metal)
    const p=(u,v)=>[x+1.768*u,11.846-v*1.325-.458*u+.053*Math.sin(u*TAU),z+u*(.29+.283*Math.sin(10*u+v*.54))]
    for(let i=0;i<12;i++)for(let row=0;row<3;row++){
      const a=i/12,b=a+1/12,t=k===0?.25:1/3,u=[0,t,1-t][row],v=[t,1-t,1][row]
      m.quad(p(a,u),p(b,u),p(b,v),p(a,v),paint[row],M.cloth)
    }
  }
}

function stair(site,x,w,main){
  const {m,step}=site
  const n=10,h=.157,k=.308,pad=.861,top=1.576,v=22.874
  m.at(pose(x,0,v),()=>{
    m.box(0,.693,pad*.5,w,1.756,pad+.035,stone,M.ashlar)
    step(x,v+pad*.5,w,pad,top)
    for(let i=0;i<n;i++){
      const t=pad+(i+.5)*k,y=top-(i+1)*h,width=w+(i+1)*.571
      m.box(0,y*.5-.123,t,width,y+.236,k+.009,ochre,M.ashlar)
      m.box(0,y,t,width+.036,.055,k+.029,stone,M.marble)
      step(x,v+t,width,k+.014,y+.026)
    }
    for(const s of [-1,1]){
      const u=s*(w*.5-.226)
      for(const j of [0,1.54,3.02])m.post(u,top-1.554*j/3,pad+j,.969,.039,rail,M.metal)
      for(const b of [.311,.94]){
        m.tube([u,top+b,0],[u,top+b,pad],.041,.041,rail,M.metal,5)
        m.tube([u,top+b,pad],[u,b,pad+3.031],.041,.041,rail,M.metal,5)
      }
    }
    if(main){
      m.post(0,top,.131,.976,.038,metal,M.chrome)
      m.post(0,.077,pad+3.073,.889,.038,metal,M.chrome)
      m.tube([0,top+.976,.131],[0,.961,pad+3.076],.043,.043,metal,M.chrome,8)
    }
  })
}

function entry(site,x,w,main){
  const {m,block}=site,v=22.89
  m.at(pose(x,0,v),()=>{
    masonry(m,0,-.344,-2.249,w,6.98,4.485,stone,M.ashlar,4.11)
    block(x,v-2.249,w,4.477,6.6)
    for(const s of [-1,1]){
      const u=s*(main?3.903:3.22)
      m.box(u,2.844,.052,1.829,3.14,.238,0xcac1b2,M.ashlar)
      m.box(u,2.932,.179,1.333,2.64,.077,glass,M.window)
      m.box(u,2.946,.223,.09,2.706,.076,pale,M.metal)
      m.box(u,4.821,.103,.371,.21,.261,metal,M.metal)
    }
    const r=1.97,h=3.704
    sheet(m,0,1.567,.099,2*r,h-1.565,glass,M.window)
    for(let i=0;i<20;i++){
      const p=(t,radius,z)=>[radius*Math.cos(t*Math.PI/20),h+radius*Math.sin(t*Math.PI/20),z]
      m.tri([0,h,.123],p(i,r,.122),p(i+1,r,.122),glass,M.window)
      m.tube(p(i,r,.183),p(i+1,r,.183),.047,.047,pale,M.metal,6,false)
      if(i%5===0)m.tube([0,h,.174],p(i,r,.161),.033,.033,pale,M.metal,6)
    }
    for(let j=-2;j<=2;j++)m.box(j*.965,2.664,.146,.069,2.18,.076,pale,M.metal)
    for(const y of [2.763,3.393,h])m.box(0,y,.154,3.963,.107,.087,pale,M.metal)
    m.box(0,6.574,0,w+.124,.269,.579,stone,M.ashlar)
    m.box(0,7.188,-1.534,w-.896,1.474,2.397,ochre,M.ashlar)
    for(let i=-4;i<=4;i++){
      const u=i*(w-1.237)/9
      sheet(m,u,6.805,-.281,.69,.817,0x807361,M.plaster)
      arcadeTop(m,u,7.282,-.065,.348,7.921,.221,.042,stone,trim,10)
    }
    m.box(0,7.921,-1.44,w-.639,.129,2.851,stone,M.marble)
  })
  stair(site,x,w*.769,main)
}

function sign(m,x,label,full){
  const w=full?9.65:6.84,h=full?1.378:.962,v=22.01
  m.box(x,5.546,v,w,h,.249,pale,M.metal)
  m.box(x-w*.384,5.546,v+.136,w*.226,h+.012,.071,green,M.metal)
  letters(m,'A',[x-w*.384,5.546,v+.187],[1,0],.886,h*.611,pale)
  letters(m,label,[x+w*.113,full?5.761:5.538,v+.149],[1,0],w*.724,full?.391:.283,0x21322e)
  if(full)letters(m,'BOLA AZUL',[x+w*.113,5.259,v+.149],[1,0],w*.568,.408,0x21322e)
}

function terraces(site,dome){
  const {m,block}=site
  masonry(m,0,-1.16,18.548,101.71,7.147,6.63,stone,M.ashlar,4.624)
  m.box(0,6.049,18.538,101.867,.213,6.884,stone,M.marble)
  block(0,18.548,101.71,6.63,6.09)
  for(const s of [-1,1]){
    m.box(s*44.397,2.26,12.27,12.777,7.258,6.61,stone,M.ashlar)
    block(s*44.397,12.27,12.777,6.61,5.929)
    for(let i=0;i<10;i++){
      const x=(7.931+i*3.272)*s
      m.box(x,3.085,21.882,1.784,2.584,.124,ochre,M.plaster)
      m.box(x,3.01,21.965,1.489,2.276,.116,glass,M.window)
      m.box(x,1.815,22.039,1.876,.173,.329,pale,M.marble)
      m.box(x,.587,21.981,1.604,.848,.104,dark,M.window)
      for(let k=-3;k<=3;k++)sheet(m,x+.21*k,.177,22.041,.032,.842,metal,M.metal)
      m.box(x+1.631*s,3.003,21.971,.184,5.837,.218,trim,M.ashlar)
    }
    entry(site,44.818*s,10.758,false)
  }
  m.box(0,2.532,12.735,14.134,7.149,6.139,stone,M.plaster)
  block(0,12.735,14.134,6.139,6.089)
  entry(site,0,12.272,true)
  sign(m,11.127,'CENTRO DE ESPECIALIDADES',true)
  sign(m,-11.191,'SERVICIO ANDALUZ DE SALUD',false)
  dome(m,17.832,4.309,4.204,false)
  colours(m)
  // Long accessibility ramp beside the main set of steps.
  const y=t=>.029+1.54*t,rx=t=>-22.24+t*17.64
  for(let i=0;i<30;i++){
    const t=i/30,j=(i+1)/30,u=rx(t+.01667),h=y(t+.01667)
    m.quad([rx(t),y(t),24.64],[rx(j),y(j),24.64],[rx(j),y(j),23.17],[rx(t),y(t),23.17],stone,M.marble)
    site.step(u,23.901,.596,1.527,h)
    m.box(u,h*.5-.073,23.907,.598,h+.11,1.473,trim,M.ashlar)
    for(const v of [23.19,24.56]){
      if(i%3===0)m.post(rx(t),y(t),v,.954,.03,rail,M.metal)
      for(const b of [.436,.95])m.tube([rx(t),y(t)+b,v],[rx(j),y(j)+b,v],.035,.035,rail,M.metal,6,false)
    }
  }
}

export function consultas(site,dome,band){
  const {m,block,point,tree,city}=site
  blockFront(site,dome,band)
  terraces(site,dome)
  m.at(pose(0,0,-34.53,TAU/16),()=>{
    for(const [h,b,r] of [[5.363,-1.23,13.312],[13.17,4.132,12.941],[6.425,17.302,6.721]]){
      m.post(0,b,0,h,r,cream,M.plaster,8)
      m.post(0,b+h,0,.27,r+.18,pale,M.marble,8)
      if(r>10)for(let k=0;k<8;k++)m.at(pose(0,0,0,TAU*(k+.5)/8),()=>{
        const z=r*.925
        for(let j=0;j<(b<0?1:3);j++)band(m,0,z,3,2.543,(b<0?.741:b+1.077)+j*3.919,2.013,pale)
      })
    }
  })
  block(0,-34.53,23.72,23.82,23.367)
  m.box(0,10.493,-16.732,5.217,25.834,16.44,cream,M.plaster)
  block(0,-16.73,5.22,16.44,23.411)
  for(const [x,z,w,d,h] of [[0,-55.722,29.51,7.474,7.342],[-22.026,-44.898,13.267,28.686,4.636],[22.026,-44.898,13.267,28.686,4.636]]){
    block(x,z,w,d,h)
    m.box(x,h*.5-.906,z,w,h+1.814,d,stone,M.plaster)
    m.box(x,h,z,w+.336,.215,d+.327,pale,M.marble)
    band(m,x,z+d*.5+.002,Math.floor(w/3.5),3.29,.873,1.751,pale)
  }
  m.floor(0,-.053,24.31,104.537,6.024,0xe1dccb,M.paving,[0,0,55,3])
  for(const s of [-1,1]){
    for(const v of [-40.5,-25,-14])tree(s*42.68,v,'palm',11.92)
    for(const u of [17.12,26.58,35.62,45.68]){
      tree(s*u,32.084,'tree',6.44)
      tree(s*(u-4),32.158,'bench',1.8)
    }
    tree(s*9.88,32.42,'lamp',6.753)
  }
  city.entrances.set(52,{...places[52],p:point(0,17.9),access:point(6.526,55.291),
    face:point(.487,12.351),pitch:-.193,carAccess:point(-8.774,39.057),roadside:[...point(0,18),-.252]})
}
