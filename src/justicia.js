import { M, UP } from './mesh.js'
import { clamp, mix, offset, pose } from './math.js'
import { forecourt, broadleaf } from './forecourt.js'
import { flag } from './brisa.js'
import { SURFACE } from './terrain.js'
import { glazing, nameplate } from './academic.js'
import { letters } from './lettering.js'
import { sheet } from './precinct.js'
import { courtName } from './nueva-plan.js'

const ivory=0xfffaeb,stone=0xe7ded1,stoneLine=0xc6bdb2,aluminium=0xbeb9ac
const ink=0x323535,iron=0x4b4d4d,teal=0x21463f,glass=0x3e596b,green=0x067351
const west=-27.47,inside=-13.82,east=23.91,garden=-5.66
const front=27.12,back=-12.91,north=-28.48,south=30.74

// Coordenadas en la parcela de Ronda. Solo se reduce la planta en el
// plano abreviado. Las puertas, peldaños y pasamanos conservan su altura.
export function* justice(world,plan){
  const {city}=world,[x,z,a,s]=plan.justice
  const p=(u,v)=>offset([x,z],u*s,v*s,a)
  const stair=city.survey?-30.64:-29.77
  const access=city.survey?p(-50.86,23):p(-28.5,55)
  const base=city.land.base(...p(6,37))+.041,rise=city.survey?2.45:.61
  const grade=v=>rise*clamp((30-v)/(30-back),0,1)
  city.land.platform(x,z,27.28*s,31.22*s,a,6.43*s,base,v=>grade(v/s))
  if(city.survey){
    // Conservar las baldosas en las pendientes del podio y en el paso
    // hacia el colegio, donde el terreno generaría roca por el desnivel.
    city.land.paint([p(-48,24),p(-34,-24),p(25,-26),p(41,-24),p(33,26),p(27,39),p(-46,31)],SURFACE.plaza)
    city.land.platform(...p(-35.15,5.1),1.46,19.93,a,4.14,base+rise-.3)
  }
  const build=(fn,range=935)=>forecourt(world,plan.justice,site=>{
    const {m}=site
    const at=(u,v,angle,draw)=>m.at(pose(u*s,0,v*s,angle),draw)
    const solid=(u,v,w,d,h)=>site.rect(u*s,v*s,w*s,d*s,h)
    const soffit=(u,v,w,d,h)=>city.addCeiling(...p(u,v),w*s,d*s,a,base+h)
    const step=(u,v,w,d,h)=>city.addStep(...p(u,v),w*s,d*s,a,base+h)
    m.at(pose(0,base-site.y,0),()=>fn({m,city,s,a,p,at,solid,soffit,step,grade,base,rise,stair}))
  },47*s+14,range)
  build(pavilion)
  yield
  build(offices)
  yield
  build(crossings)
  yield
  build(terrace,436)
  yield
  build(courtyard,317)
  plan.court={p,base,rise,grade,stair,access}
  plan.angles.push(
    {key:'Justicia',description:courtName,access,
      face:city.survey?p(-23.14,9.43):p(-14,19),pitch:city.survey?-.311:-.376},
    {key:'Pasarelas',description:'Patio de los juzgados',access:p(-8.51,13.13),face:p(-9.24,-3.04),pitch:-.234,
      activityInfo:{group:'culture',title:'Pasear bajo las pasarelas de vidrio',venue:courtName,icon:'plaza',
        aliases:'palmeras avenida padre méndez ronda jardín juzgados',
        hint:'Sigue el paseo de las palmeras hasta la plaza. Puedes salir por la escalinata que mira a Padre Méndez.'}})
}

// La fachada oeste se lee en tres tramos de ventanas horizontales. La
// piedra sobresale sobre el zaguán, con un paso cubierto delante del vidrio.
function pavilion({m,s,at,solid,soffit,rise,city,p,base}){
  const width=inside-west,depth=front-back,u=(west+inside)/2,v=(back+front)/2
  const span=s*depth,d=s*width,storey=3.63,top=rise+19.87
  const sill=rise+3.474
  m.box(u*s,(sill+top)/2,v*s,d,top-sill,span,ivory,M.plaster)
  m.box((u+1.67)*s,(sill-.91)/2,v*s,d-3.34*s,sill+.91,span-.118,ink,M.marble)
  solid(u+1.67,v,width-3.34,depth,top)
  for(const [a,b] of [[back,1.67],[22.87,front]]){
    solid(west+1.67,(a+b)/2,3.34,b-a,top)
    m.box((west+1.67)*s,(sill-.763)/2,(a+b)*.5*s,3.34*s,sill+.763,(b-a)*s,stone,M.marble)
  }
  soffit(west+1.67,12.27,3.34,21.2,sill)
  at(west+3.34,12.27,Math.PI/2,()=>{
    const w=21.2*s
    m.at(pose(0,rise,0),()=>glazing(m,w,sill-rise-.12,Math.ceil(w/2)*2,0,iron,0x284142,true))
    m.box(0,sill-.304,.204,w,.497,.544,ink,M.metal)
    nameplate(m,'CIUDAD DE LA JUSTICIA',0,sill-.319,.491,Math.min(w-.3,7.8),.427,ivory)
    for(let i=-1;i<=1;i++){
      m.box(i*w*.341,sill-.025,1.767*s,1.68*s,.064,.158,0xffe6bf,M.lamp)
      city.fixture(p(west+1.573,12.27+i*w*.341/s),base+sill-.09,.41*s)
    }
    for(const t of [-1,1]){
      const x=t*w*.324
      sheet(m,x,rise+.7,.043,w*.208,1.27,teal,M.marble)
      sheet(m,x,rise+.908,.062,w*.118,.888,0xf2eee6)
      for(let j=0;j<5;j++)sheet(m,x,rise+1.09+j*.126,.071,w*.084,.024,ink)
    }
  })
  for(let i=0;i<4;i++){
    const length=i%2?span:d
    const [x,z]=offset([u*s,v*s],0,(i%2?d:span)/2,i*Math.PI/2)
    m.at(pose(x,0,z,i*Math.PI/2),()=>{
      // Juntas finas por hiladas, sin prolongarlas a través del cristal.
      for(let k=0;k<18;k++){
        const h=sill+(top-sill)*k/18
        sheet(m,0,h,.017,length,.024,stoneLine)
        if(k%2===0)for(let j=1;j<length/2.5;j++)
          sheet(m,j*2.5-length/2,h,.017,.017,.85,stoneLine)
      }
      for(let k=0;k<4;k++){
        const y=rise+5.109+storey*k
        if(i===1){
          slit(m,-.401*length,y,length*.197,k===0)
          slit(m,-.043*length,y,length*.186,k===3)
          slit(m,.369*length,y,length*.258,k===2)
          sheet(m,.209*length,y-.892,.037,.056*length,.861,glass,M.window)
          if(k===3)slit(m,.144*length,y,.193*length,true)
        }else if(i===0)slit(m,-.154*length,y,.692*length)
        else if(i===2)slit(m,-.151*length,y,.685*length)
        else glazing(m,length,y+1.242,Math.ceil(length/1.76),y-.686,iron,glass)
      }
      if(i===1){
        letters(m,'J U Z G A D O S',[length*.306,top-1.339,.087],[1,0],length*.332,1.496,0x4f4e4b)
        m.at(pose(-length*.312,0,.043),()=>glazing(m,length*.235,sill-.067,5,rise,iron,0x314d52))
      }else{
        const n=Math.ceil(length/1.82)
        m.at(pose(0,0,.052),()=>glazing(m,length-.078,sill-.063,n,-.192,iron,0x2a4148))
        if(i===0){
          m.box(0,3.027,.272,length*.834,.956,.232,teal,M.metal)
          letters(m,'JUZGADOS',[0,3.053,.405],[1,0],length*.732,.884,ivory)
        }
      }
    })
  }
  m.floor(u*s,top+.018,v*s,d-.196,span-.195,0xb7b6ac,M.metal)
  for(let i=0;i<4;i++){
    const x=(u+2.55)*s,z=(i*6.31-5.73)*s
    m.box(x,top+.486,z,3.516*s,.941,4.847*s,0xb3ada1,M.metal)
    for(let j=-3;j<=3;j++)m.box(x+j*.407*s,top+.982,z,.118*s,.074,4.428*s,iron,M.metal)
  }
  for(const dx of [-1,1])m.post((u+dx*3.4)*s,top,12.7*s,1.99,.048,iron,M.metal,6)
}

function slit(m,x,y,w,closed=false){
  m.box(x,y+.594,.035,w,1.189,.048,closed?0xb4aea0:0x202c34,M.glass)
  for(let i=0;i<6;i++)m.box(x,y+.077+i*.199,.109,w,closed?.171:.062,.144,closed?aluminium:iron,M.metal)
  const n=Math.ceil(w/1.416)
  for(let i=1;i<n;i++)m.box(x+w*(i/n-.5),y+.594,.081,.035,1.189,.057,iron,M.metal)
}

function screen(m,x,y,z,w,h,panes){
  m.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],
    0xaaa79c,M.briseSoleil,[0,0,w,h],[0,0,1])
  for(let i=0;i<=panes;i++)
    m.box(x+w*(i/panes-.5),y+h/2,z-.058,.054,h+.044,.188,aluminium,M.metal)
}

function offices({m,s,at,solid,soffit,grade}){
  const u=(east+garden)*.5,v=(north+south)*.5,w=east-garden,d=south-north
  const sill=5.263,storey=3.639,top=sill+storey*5,crown=top+storey*2
  solid(u,v,w,d,crown)
  m.box(u*s,(sill-.938)/2,v*s,w*s,sill+.938,d*s,stone,M.marble)
  m.box(u*s,(top+sill)/2,v*s,w*s,top-sill,d*s,0xf2eee6,M.plaster)
  m.box(u*s,(crown+top)*.5,north*s/2,w*s,crown-top,-north*s,0xf3efe4,M.plaster)
  function band(span,y,level){
    const panels=Math.ceil(span/2.226),pitch=span/panels
    const base=y+.941
    m.at(pose(0,base,.047),()=>glazing(m,span,1.854,panels,0,iron,glass))
    for(const dy of [0,.906,2.846])sheet(m,0,y+dy,.012,span,.024,0xb2b1ab)
    for(let i=1;i<panels;i+=2){
      const x=-span/2+pitch*i
      sheet(m,x,y,.012,.021,storey,0xb4b3b0)
      if((i+level*5)%17===1){
        // Ventana proyectante con bisagra en el dintel.
        m.at(pose(x+pitch/2,base+1.178,.162,0,.252),()=>{
          m.box(0,-.565,0,pitch-.077,1.112,.044,0x283942,M.glass)
          m.box(0,-1.126,0,pitch,.058,.081,iron,M.metal)
        })
      }
    }
  }
  for(const [x,z,turn,span,floors] of [
    [u,south,0,w,5],[u,north,Math.PI,w,7],[east,north/2,-Math.PI/2,-north,7],
    [east,south/2,-Math.PI/2,south,5],[garden,v,Math.PI/2,d,5]
  ])at(x,z,turn,()=>{
    const width=span*s
    m.at(pose(0,0,.049),()=>glazing(m,width,sill-.148,Math.ceil(width/1.94),-.374,iron,0x304855))
    for(let k=0;k<floors;k++)band(width,sill+k*storey,k)
    screen(m,0,sill+storey*floors,.018,width,1.416,Math.ceil(width/3.64))
    if(turn===0){
      const u=-width*.097
      m.box(u,top*.5,.146,width*.242,top,.144,0x635f59,M.metal)
      screen(m,u,sill,.277,width*.241,top-sill,2)
      for(let j=0;j<4;j++)sheet(m,u,1.216+j*.994,.237,width*.242,.054,0x9d9688)
    }
  })
  // Doble piel del cuerpo alto. La zona de vidrio continúa por debajo
  // de las lamas y se alcanza a ver desde el paso de las palmeras.
  at(garden,north/2,Math.PI/2,()=>{
    const span=-north*s
    m.at(pose(0,0,.058),()=>glazing(m,span,crown,Math.ceil(span/1.877),top,iron,glass))
    screen(m,0,sill-.113,.691,span+.388,crown-sill+1.568,Math.ceil(span/1.427))
    m.box(0,crown+1.411,.32,span+.398,.082,.86,aluminium,M.metal)
    m.box(0,sill-.158,.321,span+.396,.227,.871,aluminium,M.metal)
    soffit(garden-.321/s,north/2,.871/s,-north+.396/s,sill-.2715)
    for(let i=0;i<5;i++){
      const u=(i-2)*span/5,v=north/2+u/s,bottom=grade(v)-.15
      m.post(u,bottom,.607,sill-.232-bottom,.105,iron,M.metal,9)
      solid(garden-.607/s,v,.21/s,.21/s,sill)
    }
  })
  at(u,0,0,()=>{
    for(let k=5;k<7;k++)band(w*s,sill+storey*k,k)
    screen(m,0,crown,0,w*s,1.416,Math.ceil(w*s/3.64))
  })
  for(const [z,y,d] of [[north/2,crown,-north],[south/2,top,south]]){
    m.box(u*s,y+.031,z*s,w*s,.057,d*s,stoneLine,M.metal)
    for(let i=0;i<4;i++){
      const x=(u+(i-1.5)*5.325)*s
      m.box(x,y+.601,z*s,4.36*s,1.155,12.493*s,0xaca99f,M.metal)
      for(let j=-1;j<=1;j++){
        m.post(x,y+1.164,(z+j*3.92)*s,.146,1.431*s,iron,M.metal,12)
        m.post(x,y+1.306,(z+j*3.92)*s,.024,1.21*s,0x121f21,M.metal,12)
      }
    }
  }
}

// Dos pasos elevados unen los pabellones sobre el patio. Solo el
// intradós limita la cámara. No se cierra la planta baja con una caja.
function crossings({m,soffit,s,rise,city,p,base}){
  const x=(garden+inside)*.5,w=garden-inside
  for(const v of [-1.97,21.63]){
    const d=v<0?3.42:4.19,y=rise+3.382
    soffit(x,v,w,d,y)
    m.at(pose(x*s,y,v*s),()=>{
      for(let k=0;k<3;k++){
        const h=3.63*k
        m.box(0,h+.153,0,w*s,.307,d*s+.042,iron,M.metal)
        for(const t of [-1,1])m.at(pose(0,h,t*s*d/2,t<0?Math.PI:0),()=>{
          const span=w*s
          glazing(m,span,3.588,Math.ceil(span/1.71),.365,iron,0x648386)
          m.box(0,.348,.179,span,.623,.181,aluminium,M.metal)
          m.box(0,.649,.19,span,.05,.22,iron,M.metal)
          m.box(0,2.671,.185,span,.042,.154,aluminium,M.metal)
          const n=Math.floor(span/.527)
          for(let j=0;j<n;j++){
            const u=span*((j+.5)/n-.5)
            m.tube([u,.333,.261],[u,.333,.283],.109,.109,iron,M.metal,8)
          }
        })
      }
      m.box(0,11.02,0,w*s,.277,d*s+.284,stoneLine,M.metal)
      for(const t of [-1,1]){
        for(let i=0;i<=6;i++)m.post((i-3)*w*s/6,11.131,t*d*s/2,.936,.029,iron,M.metal,6)
        for(const h of [11.314,11.984])m.box(0,h,t*d*s/2,w*s,.046,.048,iron,M.metal)
        m.box(0,.014,t*.632*s,w*s*.623,.06,.139,0xffe6c2,M.lamp)
      }
      city.fixture(p(x,v+.632),base+y-.057,.69*s)
    })
  }
}

function terrace({city,m,at,solid,step,p,s,rise,base,stair:center}){
  const edge=city.survey?-36.46:-32.13,low=-15.3,high=25.87
  const slab=(l,r,b,t,h=rise)=>{
    m.box((l+r)*s/2,(h-1.846)/2,(b+t)*s/2,(r-l)*s,h+1.846,(t-b)*s,0x897e70,M.marble)
    const w=(r-l)*s,d=(t-b)*s
    m.floor((l+r)*s/2,h+.009,(b+t)*s/2,w,d,0xe7dacc,M.tile,[0,0,w/3.15,d/3.15])
    step((l+r)/2,(b+t)/2,r-l,t-b,h+.009)
  }
  slab(edge,west+3.36,low,high)
  slab(-29.73,garden,-23.85,low)
  slab(west+3.36,garden,low,back)
  // Peldaños de esquina que se pierden en la pendiente al norte.
  if(city.survey){
    slab(-30.15,-29.73,-23.85,low,rise-.159)
    slab(-30.15,-18.96,-24.27,-23.85,rise-.159)
    slab(-30.57,-30.15,-24.27,low,rise-.318)
    slab(-30.57,-24.06,-24.69,-24.27,rise-.318)
  }
  const width=city.survey?5.39:4.34
  // La acera de Ronda y la de Padre Méndez no están a la misma cota.
  // El número de peldaños se adapta a la diferencia entre ambas.
  const length=5.314,bottom=city.land.base(...p(center,high+length))-base-.073
  const n=Math.max(3,Math.ceil((rise-bottom)/.162)),d=length/n
  for(let i=0;i<n;i++){
    const z=high+d*(i+.5),h=mix(rise,bottom,i/n)
    m.box(center*s,(h-.745)/2,z*s,width*s,h+.745,d*s+.012,0xcac7bf,M.marble)
    m.box(center*s,h+.002,(z+d*.5)*s-.036,width*s,.009,.057,0x8e8782,M.metal)
    step(center,z,width,d,h+.009)
  }
  for(const t of [-1,1]){
    const x=center+t*(width/2-.138)
    solid(x,high+length/2,.154,length,1.11)
    const rail=(j,h)=>[x*s,mix(rise,bottom,j)+h,(high+j*length)*s]
    for(const h of [.542,1.029])m.tube(rail(0,h),rail(1,h),.033,.033,iron,M.metal,7)
    for(let i=0;i<5;i++)m.tube(rail(i/4,-.067),rail(i/4,1.032),.039,.039,iron,M.metal,7)
  }
  // Borde del mirador, con el rótulo vertical al pie de las banderas.
  const span=high-low
  m.box(edge*s,rise-.231,(low+high)*s/2,.223,1.541,span*s,0x544e49,M.marble)
  m.box(edge*s,rise+.776,(low+high)*s/2,.067,.507,span*s,0x75908b,M.glass)
  m.box(edge*s,rise+1.036,(low+high)*s/2,.113,.067,span*s,iron,M.metal)
  solid(edge,(low+high)/2,.258/s,span,1.1)
  // El pretil deja abierto el ancho exacto de la escalera. Cierra
  // también los extremos desde los que se podría caer a la acera.
  for(const [l,r,v] of [[edge,center-width/2,high],[center+width/2,west,high],[edge,-29.73,low]]){
    const w=r-l
    if(w<.01)continue
    solid((l+r)/2,v,w,.184/s,1.053)
    m.box((l+r)*s/2,rise+.361,v*s,w*s,.89,.181,0x645f58,M.marble)
    m.box((l+r)*s/2,rise+.891,v*s,w*s,.179,.209,aluminium,M.metal)
  }
  const colors=[[green,ivory,green],[0xbf2237,0xffd05a,0xbf2237],[0x1d4084]]
  for(let i=0;i<3;i++){
    const x=edge+.82,v=17.64+i*2.821,h=city.survey?8.446:5.46
    m.at(pose(x*s,rise,v*s,-1.34),()=>{
      m.post(0,0,0,h,.073,aluminium,M.metal,7)
      m.ellipsoid(0,h,0,.097,.097,.097,ivory,M.metal,7,4)
      flag(m,0,h-.201,0,2.273*s,1.52*s,colors[i],{stripe:i===1?.25:1/3,stars:i===2})
    })
    solid(x,v,.186/s,.186/s,h)
  }
  if(city.survey){
    at(-35.32,25.48,.527,()=>{
      m.box(0,rise+1.905,0,1.24,3.8,.32,iron,M.metal)
      sheet(m,0,rise+.41,.175,1.138,2.69,ivory)
      sheet(m,0,rise+3.1,.175,1.138,.65,green)
      m.at(pose(0,rise+1.776,.194,0,0,Math.PI/2),()=>{
        letters(m,'CIUDAD',[0,.171,0],[1,0],2.362,.538,teal)
        letters(m,'DE LA JUSTICIA',[0,-.243,0],[1,0],2.377,.388,ink)
      })
    })
    solid(-35.32,25.48,1.22,.86,3.862)
    for(let i=0;i<4;i++){
      const z=9.432-i*6.237
      solid(-34.528,z,3.13,5.668,.496)
      m.box(-34.528,rise+.216,z,3.13,.436,5.668,0x766e68,M.marble)
      m.box(-34.528,rise+.441,z,3.22,.117,5.773,stoneLine,M.marble)
      m.box(-34.528,rise+.501,z,2.809,.033,5.37,0x604e36,M.dirt)
      for(const t of [-1,1]){
        broadleafAt(m,-34.357,rise+.515,z+t*1.381,101-i+t,1.088)
        m.ellipsoid(-35.251,rise+.648,z+t*.841,.514,.347,.723,green,M.grass,8,4)
      }
    }
  }
}

function broadleafAt(m,x,y,z,seed,h){
  m.at(pose(x,y,z),()=>broadleaf(m,seed,h,0))
}

function courtyard({m,city,s,a,p,at,grade,base,solid,soffit,rise}){
  const u=(inside+garden)*.5,w=garden-inside
  const start=back,end=32
  const path=(x,v,h)=>[x*s,grade(v)+h,v*s]
  for(let z=start;z<end;z+=1.36){
    const t=Math.min(end,z+1.36)
    const panel=(l,r,h,c)=>m.quad(path(l,t,h),path(r,t,h),path(r,z,h),path(l,z,h),c,M.tile,
      [l*s/3,t*s/3,r*s/3,z*s/3],UP)
    panel(inside,garden,.017,0xeee2cd)
    for(const x of [-10.444,-6.733])panel(x-.08,x+.08,.026,teal)
  }
  const v=(start+end)/2
  city.addStep(...p(u,v),w*s,(end-start)*s,a,base,(_,z)=>grade(v+z/s)+.017)
  for(const z of [-8.647,5.738,13.69,26.876]){
    const x=-12.067,h=grade(z)
    const tree=city.prop('palm',...p(x,z),a,.212,s*6.372+2.037+Math.sin(z)*.665)
    tree.y=base+h+.246
    solid(x,z,2.594,4.633,.388)
    m.box(x*s,h+.091,z*s,2.594*s,.563,4.633*s,teal,M.marble)
    m.box(x*s,h+.353,z*s,2.594*s+.083,.088,4.633*s+.083,stone,M.marble)
    m.box(x*s,h+.403,z*s,2.253*s,.022,4.38*s,0x503825,M.dirt)
    for(const t of [-1,1]){
      broadleafAt(m,x*s,h+.411,(z+t*1.48)*s,30+z*t,.823)
      m.tube([x*s,h+.41,(z+t*1.096)*s],[x*s,h+2.03,z*s],.044,.039,0x735332,M.iroko,5)
    }
  }
  // Marquesina del volumen acristalado frente a la pequeña plaza norte.
  at(garden,-19.35,Math.PI/2,()=>{
    const width=7.65*s
    m.at(pose(0,rise,.18),()=>glazing(m,width,3.073,6,0,aluminium,0x274347,true))
    m.box(0,rise+3.33,1.653*s,width+.692,.196,3.342*s,iron,M.metal)
    for(let i=-1;i<=1;i++)m.box(i*width*.294,rise+3.21,1.74*s,.867,.056,.158,0xffe6bf,M.lamp)
    city.fixture(p(garden-1.74,-19.35),base+rise+3.152,.66*s)
  })
  soffit(garden-1.653,-19.35,3.342,7.65,rise+3.19)
}
