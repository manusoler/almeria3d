import { ambulance } from './ambulancia.js'
import { M, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { offset, pose } from './math.js'
import { forecourt } from './forecourt.js'
import { framed, frontage, prism } from './facade.js'
import { letters } from './lettering.js'
import { places } from './almeria.js'
import { hospitalBase } from './hospital-plan.js'

const brick=0xc99d55,wheat=0xe0b669,veneer=0xe7d2ab,ivory=0xf5ecd7,wall=0xd4cab8
const cream=0xf1eddf,aluminium=0xc2c5bd,dove=0x9cadb2,slate=0x5b798b
const ink=0x363738,glass=0x4c626f,black=0x232e31,red=0xc2152c,green=0x007249,white=0xf6f6f1
const sides=[[0,1,0],[1,0,-Math.PI*.5],[0,-1,Math.PI],[-1,0,Math.PI*.5]]

function panel(m,w,h,top,paint=veneer){
  const n=Math.ceil(w/1.82),k=Math.ceil((top-h)/1.12)
  m.box(0,(h+top)*.5,.018,w,top-h,.082,paint,M.marble)
  for(let i=1;i<n;i++)
    m.box(w*(i/n-.5),(h+top)*.5,.061,.018,top-h,.012,tint(paint,.747),M.plaster)
  for(let i=1;i<k;i++)
    m.box(0,h+(top-h)*i/k,.062,w,.018,.014,tint(paint,.728),M.plaster)
}
function volume(site,left,right,back,front,top,c,bottom=-12,solid=true,detail=null){
  const {m,rect}=site
  const w=right-left,d=front-back,x=(left+right)*.5,z=(back+front)*.5
  m.box(x,(top+bottom)*.5,z,w,top-bottom,d,c,M.plaster)
  if(solid)rect(x,z,w,d,top+3)
  m.floor(x,top+.018,z,w-.677,d-.677,0x93968d,M.plaster)
  if(detail)for(let i=0;i<4;i++){
    const [u,v,a]=sides[i]
    m.at(pose(x+u*w*.5,0,z+v*d*.5,a),()=>detail(i,u?d:w))
  }
}

function curtain(m,x,y,z,w,h,div=1.45,c=slate,glassWall=false){
  const n=Math.max(1,Math.round(w/div))
  m.box(x,y,z,w,h,.121,c,M.window)
  for(let i=0;i<=n;i++)m.box(x+w*(i/n-.5),y,z+.077,.058,h,.074,aluminium,M.metal)
  const k=glassWall?Math.ceil(h/1.412):1
  for(let i=0;i<=k;i++)m.box(x,y+h*(i/k-.5),z+.069,w,.067,.088,white,M.metal)
}

function ventilation(m,u,v,level,w,d){
  m.box(u,level+.707,v,w,1.411,d,aluminium,M.metal)
  m.box(u,level+1.513,v,w+.06,.215,d+.066,0x7d817f,M.metal)
  for(let i=0;i<11;i++)m.box(u,level+.14+i*.116,v+d*.5,w-.111,.048,.224,0x5e6664,M.metal)
  for(const s of [-1,1])m.post(u+w*.251*s,level+1.57,v,.146,Math.min(w*.206,d*.41),ink,M.metal,11)
}

// The main block is the original ochre four-wing hospital. Leave open sky
// between these wings, including over the north-east entrance.
function general(site){
  const {m,tree}=site
  const wing=(u,v,length,a,floors)=>{
    const {rect}=site
    const base=1.551,top=base+floors*3.761
    const w=17.484
    rect(u,v,w,length,top+3,a)
    m.at(pose(u,0,v,a),()=>{
      m.box(0,(top-8)*.5,0,w,top+8,length,wheat,M.plaster)
      m.floor(0,top+.019,0,w-.717,length-.707,0xb8725c,M.plaster)
      for(const q of [-1,1]){
        m.at(pose(w*.5*q,0,0,-q*Math.PI*.5),()=>{
          const count=Math.floor((length-4.1)/3.161),step=(length-5.22)/count
          m.box(0,top-.24,.089,length,.458,.227,cream,M.plaster)
          for(let j=0;j<floors;j++){
            const h=base+1.916+j*3.761
            m.box(0,h-1.785,.087,length,.288,.188,brick,M.plaster)
            if(!j)m.box(0,h-1.486,.091,length,.24,.218,ivory,M.plaster)
            for(let i=0;i<count;i++){
              const x=step*(i+.5-count*.5)
              const c=(i+j*3)%11===2?0xa38b6b:(i*2+j)%8===1?0x8e9ba1:glass
              framed(m,x,h,.053,2.073,1.563,ivory,c,false)
              m.box(x,h+.819,.146,2.174,.135,.426,ivory,M.plaster)
              if((i*3+j)%7===3)m.box(x,h+.401,.193,1.94,.691,.091,aluminium,M.metal)
            }
          }
        })
      }
      const z=length*.5
      m.box(0,top*.5-2,z+.076,5.064,top+4,.397,ink,M.metal)
      m.box(0,top*.5-2,z+.218,w-.279,top+4,.063,brick,M.plaster)
      for(let j=0;j<floors;j++){
        const h=base+1.916+j*3.761
        m.box(0,h,.284+z,4.876,2.916,.413,black,M.metal)
        m.box(0,h-1.343,z+.67,4.982,.223,1.146,ivory,M.plaster)
        for(let i=0;i<7;i++)m.box(0,h-1.136+i*.142,z+1.211,4.852,.044,.052,aluminium,M.metal)
        for(const s of [-1,1]){
          m.box(2.566*s,h,z+.579,.213,3.789,1.514,wheat,M.plaster)
          framed(m,5.01*s,h,z+.316,1.646,1.476,cream,glass,false)
        }
      }
      for(const s of [-1,1]){
        m.box(s*(w*.5-.753),top*.5-2,z+.497,1.469,top+4,1.122,wheat,M.plaster)
        m.box(s*(w*.5-1.508),top*.5-2,z+.573,.113,top+4,1.174,cream,M.plaster)
      }
      for(const s of [-1,1])ventilation(m,s*4.68,-length*.194,top,3.275,4.435)
    })
  }
  wing(12.775,-42.971,40.174,Math.PI,8)
  wing(12.775,23.427,37.178,0,7)
  wing(45.493,-10.141,40.808,-Math.PI*.5,8)
  wing(-20.668,-10.141,43.718,Math.PI*.5,8)
  volume(site,-3.817,29.497,-26.383,8.154,34.952,wheat,-8,true,(i,w)=>{
    m.box(0,34.85,.158,w+.218,.353,.398,cream,M.plaster)
    for(let k=0;k<8;k++)m.box(0,4.794+k*3.761,.069,w,.197,.173,brick,M.plaster)
    curtain(m,-w*.349,24.32,.08,4.024,18.447,1.087,glass,true)
  })
  for(const x of [3.41,12.775,22.07])ventilation(m,x,-11.33,34.974,6.311,4.636)
  // Older low buildings in the two southern courtyards.
  const base=(l,r,b,f,h,c=brick)=>volume(site,l,r,b,f,h,c,-9,true,(i,w)=>{
    const n=Math.floor(w/4.41)
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      for(let y=.427;y<h-1;y+=3.362)framed(m,x,y,.081,2.012,1.315,cream,glass,false)
    }
    m.box(0,h-.245,.091,w,.444,.211,wall,M.plaster)
  })
  base(-52.02,-4.839,-2.61,35.694,11.413)
  base(-60.686,-50.132,-1.318,28.621,9.099)
  base(-18.352,54.421,7.812,42.167,13.787)
  base(54.378,65.845,-2.283,41.773,10.26)
  base(-10.739,40.527,32.817,48.73,11.709)
  base(-24.47,3.778,-47.404,-18.201,24.488)
  base(-40.487,3.996,-54.537,-18.669,9.554,wall)
  base(-18.215,4.279,-63.031,-44.824,10.41,wall)
  for(let i=0;i<6;i++)tree(72.97,27.522-i*8.478,'palm',8.522+i%3)
}

function oldEntrance(site){
  const {m,p,h,prop,tree}=site
  const boundary=[[22,-18.39],[50.272,-18.39],[50.272,-29.812],[34.755,-45.329],[22,-45.329]]
  prism(m,boundary,-3.284,5.98,veneer)
  site.city.solidShape(boundary.map(q=>p(...q)),8.02)
  const a=boundary[2],b=boundary[3]
  const y=h(43.527,-39.421)
  frontage(m,a,b,w=>{
    panel(m,w,-1.417,4.161)
    curtain(m,0,1.613,.128,w-1.934,3.191,1.337,glass)
    m.box(0,3.837,1.431,w+.323,.409,3.733,ivory,M.plaster)
    letters(m,'TORRECÁRDENAS',[0,4.395,3.329],[1,0],16.138,1.091,white,null,M.backlit)
    for(const s of [-1,1]){
      m.post(.424*w*s,-1.11,2.756,4.941,.222,aluminium,M.metal,10)
      m.box(s*w*.439,4.469,3.018,.861,1.672,.098,green,M.metal)
      m.box(s*w*.439,4.469,3.103,.167,1.458,.095,white,M.plaster)
    }
  },y)
  const face=-Math.PI*.75
  for(const s of [-1,1])prop(...offset([42.5135,-37.5705],s*9.304,2.756,face),.242,4.273)
  site.patch(49.332,-44.389,26.451,21.271,0xd4cbb7,M.tile,-.036,4,face)
  site.soffit(43.524,-38.579,22.017,3.669,y+3.625,face)
  for(const s of [-1,1]){
    for(const n of [6.127,9.155,12.181]){
      const [u,v]=offset([42.51,-37.563],s*10.943,n,face)
      site.at(u,v,0,()=>{
        m.post(0,-.483,0,.98,1.046,wall,M.plaster,12)
        m.ellipsoid(0,.753,0,.967,.626,1.011,0x557940,M.grass,10,5)
      })
      prop(u,v,1.023,1.279)
    }
  }
  for(const [u,v] of [[48,-56],[67,-36],[63,-31],[56,-29],[31,-56],[25,-59]])tree(u,v,'palm',7.349)
  for(const [x,z,u,v] of [[69,27,7,24],[31,-58,10,11]])site.patch(x,z,u,v,0x6c834b,M.grass)
}

// Contemporary cream stone and glazed horizontal bands are also used by
// the outpatient centre. Each window band has a mullion every 1.4 metres.
function modernShell(m,w,from,top,first,levels,spacing,porcelain=false){
  const n=Math.ceil(w/2.5),step=w/n
  const gap=porcelain?.08:.262
  for(let i=0;i<n;++i){
    const u=(i+.5)*step-w*.5
    m.box(u,(top+from)*.5,.018,step-.013,top-from,.092,
      tint(porcelain?0xc0cfd2:veneer,.961+Math.sin(7.31*i)*.032),porcelain?M.metal:M.marble)
  }
  for(let t=from;t<=top;t+=1.161)m.box(0,t,.068,w,.02,.018,porcelain?dove:0xbdae96,M.plaster)
  for(let i=0;i<levels;i++)curtain(m,0,first+i*spacing,.149,w-2*gap,1.352,1.429,porcelain?0x78929e:glass)
  m.box(0,top-.036,.103,w+.021,.124,.198,porcelain?dove:ivory,M.metal)
}

function agency(m,u,h,v,r,c=ink){
  const pt=(x,y)=>[u+x*r,h+y*r,v]
  m.tube(pt(-.445,-.371),pt(-.046,.383),r*.104,r*.104,c,M.metal,6)
  m.tube(pt(-.046,.383),pt(.363,-.357),r*.104,r*.104,c,M.metal,6)
  m.tube(pt(-.074,-.312),pt(.357,-.35),r*.028,r*.029,c,M.metal,6)
  letters(m,'JUNTA DE ANDALUCÍA',pt(0,-.647),[1,0],2.273*r,.237*r,c)
}

function hospitalSign(m,x,h,v,k,light=false){
  const paint=light?white:ink
  agency(m,x-4.726*k,h+.044*k,v,1.37*k,paint)
  for(const [j,label] of ['HOSPITAL UNIVERSITARIO','TORRECÁRDENAS','HOSPITAL MATERNO INFANTIL'].entries()){
    letters(m,label,[x+1.6*k,h+(.663-j*.701)*k,v],[1,0],8.418*k,j===2?.566*k:.733*k,paint,null,light?M.backlit:M.decal)
  }
}

function maternity(site){
  const {m,h,prop,rect,tree}=site
  const level=h(-92,41.877)+.262
  const top=level+27.543,stone=level+15.643,roof=top+.37
  // The covered service lane along Calle Astrofísica passes below the
  // edge of the north block. The ground floor stops short of its centreline.
  volume(site,-112.214,-74.021,-29.404,31.518,stone,veneer)
  volume(site,-130.296,-60.239,-28.252,-6.377,stone,veneer,level+4.527,false,(side,w)=>{
    if(side!==0)modernShell(m,w,level+4.555,stone-.129,level+6.531,3,3.718)
  })
  for(const u of [-128.217,-122.96]){
    for(const v of [-26.793,-7.737]){
      const b=h(u,v)
      m.post(u,b-.749,v,level-b+5.341,.332,aluminium,M.metal,10)
      prop(u,v,.35,level-b+4.533)
    }
  }
  site.soffit(-122.01,-16.848,18.55,24,level+4.527)
  // Facing the lower service road and the pediatric entrance.
  m.at(pose(-112.238,0,-.026,Math.PI*.5),()=>{
    panel(m,57.275,level-6,stone)
    for(let i=0;i<5;i++){
      const z=level-2.484+i*3.667
      curtain(m,3.57,z,.141,47.486,1.429,1.538)
    }
    m.box(-15.021,level-.316,1.117,17.963,.309,3.566,ivory,M.plaster)
    m.box(-15.021,level+.302,2.944,17.723,1.07,.232,cream,M.metal)
    letters(m,'URGENCIAS PEDIATRÍA',[-15.021,level+.29,3.094],[1,0],16.83,1.018,red,null,M.backlit)
  })
  site.soffit(-114.125,-15.047,4.637,19.981,level-.5)
  for(const [l,r,b,f] of [[-130.296,-60.239,-28.252,-6.377],[-112.515,-74.563,2.625,37.489]]){
    volume(site,l,r,b,f,top,0xacc2c5,stone-.176,false,(i,w)=>{
      modernShell(m,w,stone,top,stone+2.308,3,3.618,true)
      m.box(0,stone-.117,.188,w+.059,.457,.287,aluminium,M.metal)
    })
    for(let j=0;j<2;j++){
      ventilation(m,l+(r-l)*(.294+.416*j),(b+f)*.5,top,10.22,7.546)
    }
    for(const s of [-1,1])m.box((l+r)*.5,roof-.245,(b+f)*.5+(f-b-.311)*.5*s,r-l,.43,.377,wall,M.plaster)
  }
  volume(site,-112.405,-74.398,-6.391,2.656,stone+.289,veneer,level-6.548,false,(side,w)=>{
    if(side===1||side===3)curtain(m,0,level+18.231,.124,w-.151,14.517,2.273,slate,true)
  })
  site.soffit(-87.723,34.106,26.649,6.767,level+10.297)
  // Front portal with a recessed two-storey glass curtain and four round
  // piers. The stone skin returns into the recess at both ends.
  volume(site,-112.488,-100.936,29.757,37.486,stone,veneer,-12,true,(i,w)=>{
    if(i===2)return
    panel(m,w,level-3.881,stone)
    if(i!==0)return
    for(const y of [level+6.583,level+10.281])curtain(m,0,y,.184,9.338,1.263,1.378)
    hospitalSign(m,0,level+3.46,.175,.776)
  })
  const front=37.486
  m.box(-87.723,level+12.971,34.106,26.649,5.348,6.767,veneer,M.plaster)
  m.at(pose(-87.718,level,front),()=>{
    panel(m,26.609,10.276,15.626)
    curtain(m,.266,11.419,.149,25.016,1.339,1.516)
    curtain(m,0,4.521,-5.796,26.353,10.995,1.8,glass,true)
    m.box(0,4.622,-4.603,26.57,.571,2.96,aluminium,M.metal)
    for(let i=0;i<4;i++){
      const x=(i-1.5)*6.353
      m.post(x,-3.992,-.849,14.384,.256,aluminium,M.metal,12)
      m.post(x,-1.983,-.849,2.319,.311,0x636661,M.metal,12)
      m.box(x,10.128,-3.562,1.193,.105,.332,white,M.light)
      prop(-87.718+x,front-.849,.281,10.416)
    }
    for(let i=0;i<4;i++)m.box(-2.528+1.629*i,1.552,-5.593,1.539,3.125,.167,black,M.window)
    for(const s of [-1,1])m.box(3.887*s,1.315,-5.482,.059,.92,.07,aluminium,M.metal)
  })
  letters(m,'MATERNO INFANTIL PRINCESA LEONOR',[-92.091,top+1.289,front+.069],[1,0],35.366,2.155,white,null,M.backlit)
  agency(m,-111.096,top+1.376,front+.122,1.883,white)
  for(let i=0;i<14;i++)m.post(-110.169+i*2.634,top-.144,front-.056,1.796,.047,ink,M.metal,5)
  for(let i=0;i<4;i++){
    const u=-108.706+i*9.684
    tree(u,45.162,'palm',10.033+((i*3)%4))
  }
  site.patch(-91.668,47.815,31.187,18.947,0xd4c9b0,M.tile)
  for(let i=0;i<4;i++){
    const u=-83.129+i*1.613
    site.at(u,42.349,0,()=>{
      m.post(0,-.278,0,8.869,.045,aluminium,M.metal,7)
      for(let j=0;j<3;j++)m.box(.533,7.063+.441*j,.018*j,1.118,.452,.036,
        i===0?(j===1?white:green):i===1?(j===1?0xfec836:red):i===2?0x274ba1:0x9b262a,M.cloth)
    })
    prop(u,42.349,.067,8.49)
  }
}

function mainEntrance(site){
  const {m,rect,h,patch,tree}=site
  const mid=-68.779,floor=h(mid,41.892),entrance=42.257
  const thickness=4.972
  patch(mid,49.939,12.075,34.764,0xdacdb9,M.tile)
  volume(site,-64.158,-13.729,49.008,62.437,floor+5.821,veneer,-9,true,(i,w)=>{
    if(i===2)return
    panel(m,w,floor-3.715,floor+5.771)
    if(i===3)curtain(m,0,floor+1.871,.179,w-.446,4.266,2.159,glass,true)
    else curtain(m,0,floor+2.777,.124,w-2.431,1.157,1.819)
  })
  volume(site,-62.821,-13.747,32.952,42.262,floor+10.362,veneer)
  volume(site,-74.61,-61.44,30.483,42.256,floor+10.35,veneer,floor+4.973,false)
  site.soffit(mid,36.443,11.792,11.752,floor+4.61)
  m.at(pose(mid,floor,entrance),()=>{
    m.box(.214,thickness-.067,-5.636,11.806,.167,11.727,cream,M.plaster)
    for(let j=0;j<3;j++)for(const s of [-1,1])m.post(s*2.863,thickness-.297,-1.649-j*3.683,.079,.114,white,M.light,7)
    panel(m,11.632,thickness,10.35)
    hospitalSign(m,.089,6.831,.153,.932,true)
    for(const s of [-1,1]){
      const u=s*5.786
      m.box(u,2.02,-5.885,.79,7.263,11.766,veneer,M.plaster)
      rect(mid+u,36.371,.789,11.767,6.857)
    }
    // Long lettering seen on the walk from the south bus stop.
    m.box(-4.826,.39,10.421,.441,5.303,21.338,ink,M.plaster)
    rect(mid-4.826,entrance+10.421,.461,21.34,4.393)
    letters(m,'HOSPITAL UNIVERSITARIO TORRECÁRDENAS',[-4.558,1.518,10.56],[0,-1],20.506,.976,white,null,M.backlit)
    for(let i=0;i<24;i++)m.box(-4.598,.397,.138+i*.898,.012,5.256,.014,0x555656,M.metal)
  })
  for(let i=0;i<4;i++){
    const u=-31.756-i*7.023
    tree(u,65.409,'palm',7.701+i*.341)
  }
  const position=-67.371
  // Beyond the lintel the gallery opens laterally on to the courtyard.
  volume(site,-73.985,-59.514,21.923,24.023,floor+7.86,wall)
  m.at(pose(position,floor,24.026),()=>{
    curtain(m,0,2.548,.085,12.137,5.192,1.568,glass,true)
    m.box(0,1.485,.331,3.621,3.162,.237,black,M.window)
    m.box(0,1.485,.467,.081,3.162,.076,aluminium,M.metal)
    m.box(0,3.634,.542,6.191,.967,.281,white,M.plaster)
    letters(m,'ENTRADA PRINCIPAL',[0,3.649,.706],[1,0],5.98,.603,ink)
  })
}

function outpatient(site){
  const {m,tree,h}=site
  const base=h(-113,-65.416)+1.32
  const top=base+20.442
  volume(site,-148.151,-73.552,-65,-39.794,top,veneer,-12,true,(i,w)=>{
    if(i===2){
      panel(m,w,base-3.71,top)
      curtain(m,0,base+7.481,.171,w-19.873,11.331,1.894,slate,true)
      m.box(0,base+14.662,.279,w-17.246,3.456,.684,veneer,M.marble)
      letters(m,'BAHÍA DE ALMERÍA',[0,base+14.746,.666],[1,0],34.225,2.677,ink)
      for(const s of [-1,1])m.box(s*(w-19.84)*.5,base+6.301,.478,1.315,14.597,1.639,veneer,M.marble)
    }else modernShell(m,w,base-3.618,top,base+2.432,5,3.692)
  })
  for(const u of [-136,-116,-96])ventilation(m,u,-53.058,top,11.094,7.757)
  volume(site,-112.74,-80.514,-40.87,-27.9,base+10.98,glass,base+6.281,false,(i,w)=>{
    if(i===1||i===3)curtain(m,0,base+8.616,.121,w,3.131,1.54)
  })
  for(let i=0;i<7;i++)if(i<2 || i>4)tree(-133.382+i*8.371,-69.84,'tree',5.724+i%3)
  site.patch(-109.169,-69.644,43.663,7.838,0xcabda7,M.tile)
  site.patch(-27.379,-66.783,38.552,12.156,0x86a269,M.grass)
  site.patch(-50.7,-47.89,18.652,46.283,0x78914c,M.grass)
  for(const u of [-55.236,-44.647]){
    for(let i=0;i<5;i++)tree(u,-67.838+i*8.653,i%3?'tree':'palm',5.24+i%2*1.263)
  }
  for(const u of [-60.276,-31.67,-19.67])tree(u,-69.003,'lamp',6.412)
}

function urgentCare(site){
  const {m,h,prop}=site
  const level=h(18.731,61.28)+.024
  volume(site,-13.434,42.841,47.628,56.477,level+6.159,wheat,-8,true,(i,w)=>{
    if(i===2)return
    for(let j=0;j<w/4.27;j++)framed(m,(j+.5)*4.27-w*.5,level+2.726,.124,2.938,.91,ivory,glass,false)
  })
  volume(site,-14.115,7.068,53.35,62.3,level+6.241,wheat,-8,true,(i,w)=>{
    if(i===2)return
    panel(m,w,level-2.981,level+6.174,0xd6ad64)
    if(i!==0)return
    m.box(-.287,level+3.782,.237,12.53,2.201,.247,white,M.plaster)
    m.box(-5.413,level+3.782,.376,2.229,2.208,.112,green,M.metal)
    agency(m,-5.403,level+3.926,.447,1.204,white)
    letters(m,'URGENCIAS',[1.054,level+4.033,.389],[1,0],9.003,1.236,red)
    letters(m,'HOSPITAL TORRECÁRDENAS',[1.031,level+3.241,.395],[1,0],8.72,.476,ink)
  })
  m.at(pose(18.671,level,56.531),()=>{
    curtain(m,0,2.224,.073,14.522,4.217,1.804,glass)
    for(const s of [-1,1])m.box(s*.897,1.513,.248,1.755,3.041,.146,black,M.window)
    m.box(0,1.139,.353,3.574,.139,.092,red,M.plaster)
    m.box(0,4.451,5.201,19.497,.486,11.172,cream,M.plaster)
    m.box(0,5.257,10.597,15.086,1.582,.331,white,M.plaster)
    letters(m,'URGENCIAS',[0,5.341,10.792],[1,0],14.541,1.528,red,null,M.backlit)
    for(const sign of [-1,1])for(const x of [3.236,8.209]){
      m.box(x*sign,4.117,7.181,.626,.124,2.287,white,M.light)
    }
  })
  site.soffit(18.671,61.732,19.69,11.474,level+3.99)
  for(const u of [10.268,27.088]){
    m.post(u,level-2.612,62.201,6.927,.229,aluminium,M.metal,10)
    prop(u,62.201,.26,4.48)
  }
  site.patch(25.921,60.172,37.471,7.262,0x838581,M.road)
  site.patch(30.57,46.972,29.872,7.79,0xd6cfc3,M.tile)
}

function mobileUnits(site){
  const {p,h,x,z,y,m,world}=site
  const shade=new LandmarkMesh()
  for(const [u,v,a,plate,id] of [[35.483,60.152,Math.PI*.5,'4716 NCZ','E 24'],[-113.952,-18.454,0,'5389 NCS','E 27']]){
    const q=(i,j)=>h(...offset([u,v],i,j,a))
    const b=q(0,0)+(u>0?-.067:-.037)
    const pitch=Math.atan((q(0,-1.92)-q(0,1.92))/3.84)
    const roll=Math.atan((q(.904,0)-q(-.904,0))/1.808)
    m.at(pose(u,b,v,a,pitch,roll),()=>ambulance(m,plate,id))
    const [xx,zz]=p(u,v)
    shade.at(pose(xx,y+b,zz,site.a+a,pitch,roll),()=>{
      shade.floor(0,.044,0,4.049,8.699,0x151619,M.shade)
      shade.floor(0,.057,0,2.824,7.435,0x121314,M.shade)
    })
    site.rect(u,v,2.184,6.235,2.993,a)
  }
  world.attachLandmark(x,z,shade,143,297,0,false,true)
}

function heliport(site){
  const {m,at,prop,tree,city,p}=site
  const u=-96.8,v=96.1
  city.helipad=[...p(u,v),site.a-.351]
  at(u,v,-.351,()=>{
    m.floor(0,-.061,0,28.653,29.44,0x898b85,M.plaster)
    for(const s of [-1,1]){
      m.floor(2.216*s,.044,0,1.822,8.423,white,M.stripe)
      m.floor(12.961*s,.028,0,.24,26.06,cream,M.stripe)
      m.floor(0,.028,12.961*s,26.06,.24,cream,M.stripe)
    }
    m.floor(0,.038,0,5.642,1.81,white,M.stripe)
    const pt=(i,r)=>[r*Math.cos(i*Math.PI/27),.024,r*Math.sin(i*Math.PI/27)]
    for(let i=0;i<54;i++)m.quad(pt(i,10.43),pt(i+1,10.43),pt(i+1,10.84),pt(i,10.84),0xebd272,M.stripe,undefined,[0,1,0])
  })
  for(const s of [-1,1])for(const t of [-1,1]){
    at(u+15.536*s,v+15.677*t,0,()=>{
      m.post(0,-.372,0,.853,.121,cream,M.metal)
      m.post(0,.387,0,.169,.111,green,M.lamp)
    })
    prop(u+15.536*s,v+15.677*t,.15,.566)
  }
  for(let i=0;i<5;i++)tree(-56.716+i*8.029,82.58,'tree',5.691)
}

export function hospitalDistrict(world){
  const {city}=world,angle=hospitalBase[2]
  const p=(u,v)=>[hospitalBase[0]+u*Math.cos(angle)-v*Math.sin(angle),hospitalBase[1]+u*Math.sin(angle)+v*Math.cos(angle)]
  const pad=(u,v,w,d,margin=7.65)=>city.land.platform(...p(u,v),w*.5,d*.5,angle,margin)
  // Small platforms follow the hillside. In particular the service road
  // is a storey below the main entrance between the two hospitals.
  pad(-68.51,36.891,10.874,18.944,10.719)
  pad(-92,38.877,26.927,13.089,9.92)
  pad(-96.8,96.1,37.277,37.27,8.951)
  pad(23.773,60.971,32.019,7.774,6.11)
  forecourt(world,hospitalBase,site=>{
    general(site)
    oldEntrance(site)
    outpatient(site)
    maternity(site)
    mainEntrance(site)
    urgentCare(site)
    heliport(site)
    mobileUnits(site)
    city.entrances.set(24,{...places[24],p:p(-61.53,38.465),access:p(-68.374,65.15),face:p(-68.786,36.667),
      carAccess:p(-68.477,71.656),pitch:-.139})
  },184,1284)
}
