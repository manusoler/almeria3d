import { M, UP } from './mesh.js'
import { clamp, mix, pose, random } from './math.js'
import { walkLevel } from './suelo.js'
import { bars, precinct, sheet } from './precinct.js'
import { padremendez } from './nueva-plan.js'
import { letters } from './lettering.js'
import { masonry } from './architecture.js'
import { prism } from './facade.js'
import { flag } from './brisa.js'
import { rows, spacing } from './rayuela.js'

const brick=0xffeed9,limestone=0xe6d6bf,white=0xfff9e9,shadow=0x453e39
const iron=0x973b33,green=0x007451,glass=0x3e5960,lead=0x646560
const back=-42.8,front=40.48,high=-6.66,low=8.04

// El origen es la cancela del patio. El acceso del número 29 está en el
// eje del aulario. El plano abreviado tiene una crujía más corta al este.
export function padreMendez(world,yard){
  const {city}=world,real=city.survey
  const west=real?-37.6:-36.6,east=real?62.4:41.8,axis=real?31.82:22.3
  const level=city.land.base(...(real?[1020,15]:[1009,16]))+.025
  const rise=clamp(city.land.base(...(real?[1018,-32]:[1010,-43]))-level,0,2.64)
  const grade=v=>rise*clamp((low-v)/(low-high),0,1)
  // El sendero del parque bordea Infantil en diagonal, camino de la
  // esfera. La tapia, el pavimento y el suelo pisable comparten ese corte.
  const corner=-5.6,cut=real?5.27:0
  const north=x=>back+cut*clamp((corner-x)/(corner-west),0,1)
  // El terreno se prolonga bajo la explanada de los juzgados. Si ambas
  // plataformas se retiran hasta sus tapias se abre una zanja entre ellas.
  const edge=real && city.nueva?.justice?west-9:west
  precinct(world,padremendez,[east-edge+2.6,88.4],[-2,-34,61.6,15.77],/padre m.ndez/i,47,site=>{
    // Dejar libre el paso que une el patio con la acera del Conservatorio.
    const {point:p,a}=site,carAccess=real?p(8.2,57.22):[1014.5,42]
    if(real)Object.assign(city.entrances.get(47),{p:p(0,51),access:p(0,51.84),face:p(0,31),
      pitch:-.098,carAccess,roadside:[...p(0,40.5),-.115]})
    const school={...site,west,east,axis,rise,corner,north}
    courtyard(school)
    if(real)accesoPatio(school)
    perimeter(school)
    classrooms(school)
    gym(school)
    infants(school)
    const paint={court:0xc56a5b,border:0xcd7b65,key:0x50866d}
    const pitches=real?[[19.14,15.74],[39.54,18.42]]:[[12.84,14.46],[30.4,15.68]]
    for(const [x,width] of pitches)yard(site,x,-23.95,30.66,width,false,Math.PI/2,47,paint)
    shade(school)
    if(city.nueva){
      const board=rayuela(school)
      city.nueva.rayuela=board
      city.nueva.school={p,a,axis,west,east,front,back,north,grade,y:site.y}
      city.nueva.angles.push(
        {key:'Colegio',description:'CEPR Padre Méndez',access:p(axis-.36,real?51.57:47.36),face:p(axis,33),pitch:real?-.212:-.274},
        {key:'Rayuela',description:'Rayuela del patio',rayuela:board,carAccess,access:board.access,face:board.face,pitch:.269,
          activityInfo:{group:'games',icon:'rayuela',title:'Jugar a la rayuela',venue:'CEPR Padre Méndez · Nueva Andalucía',
            aliases:'piedra patio gimnasio saltos colegio a la pata coja',
            hint:'Lanza la piedra y salta hasta el 10. Evita la casilla ocupada y recoge la piedra al volver.'}},
        {key:'Patio',description:'Pistas de Padre Méndez',carAccess,access:p(real?13.1:7.81,-4.41),face:p(real?26:19,-27),pitch:.05})
    }
  },{survey:[991.75,-13.8,1,.0152],shift:(edge+east)/2,level,grade,margin:6.4})
}

// La acera termina antes de la cancela. Continuar el enlosado hasta el
// bordillo exterior evita un escalón de treinta centímetros sobre la tierra.
function accesoPatio({m,city,point,y,a}){
  const r=2.558,d=3.24,z=front+d
  const altura=u=>walkLevel(city,...point(u,z))-y
  const l=altura(-r),h=altura(r)
  const pie=u=>mix(l,h,(u/r+1)*.5)
  // El suelo pisable empieza en la cota del patio. Los 11 mm de la
  // baldosa central, también dentro del recinto, son solo de dibujo.
  city.addStep(...point(0,front+d/2),r*2,d,a,y,(u,v)=>mix(0,pie(u),.5+v/d))
  const inicio=u=>[u,.011,front],fin=u=>[u,pie(u),z]
  m.quad(fin(-r),fin(r),inicio(r),inicio(-r),0xece1cb,M.tile,[-r/3,0,r/3,d/3],UP)
  for(const u of [-r,r]){
    m.quad(inicio(u),fin(u),[u,-.425,z],[u,-.425,front],0xc79c78,M.plaster)
  }
}

// Las pistas y el pabellón de Infantil comparten la terraza alta. El paseo
// entre edificios enlaza con la entrada sin peldaños ni cambios de colisión.
function courtyard({m,west,east,grade,city,point,y,a,axis,corner,north}){
  const x=(west+east)/2,z=(back+front)/2
  city.addStep(...point(x,z),east-west,front-back,a,y,(u,v)=>z+v>=north(x+u)?grade(z+v):null)
  const strip=(l,r,s,t,h,c,scale=3.6)=>{
    const p=(u,v)=>[u,grade(v)+h,v]
    m.quad(p(l,t),p(r,t),p(r,s),p(l,Math.max(north(l),s)),c,M.tile,[l/scale,s/scale,r/scale,t/scale],UP)
  }
  for(const [s,t] of [[back,high],[high,low],[low,front]]){
    if(s===back)strip(west,corner,s,t,0,0xdecfb8)
    strip(s===back?corner:west,east,s,t,0,0xdecfb8)
    strip(-3,3,s,t,.011,0xece1cb,3)
    for(const u of [-3.1,3.1])strip(u-.095,u+.095,s,t,.019,0xb36950,2)
  }
  strip(axis-3,axis+3,34.95,front,.011,0xece1cb,3)
  strip(-10.74,-3.22,8.36,30.42,.022,0x8eaa9b)
}

// Juego pintado en la explanada del gimnasio, aparte del paso a las pistas.
function rayuela({m,point,step,block,a,y,s,city}){
  const u=-6.93,v=24.98,sky=v-spacing*(rows.length-.5),colors=[0xc75d46,0xd19332,0x29867b,0x416e95]
  const number=(text,x,z,w,h)=>letters(m,text,[x,.043,z],[1,0],w,h,white,(a,b)=>[x+a,.043,z-b])
  for(let i=1;i<rows.length;i++){
    const row=rows[i],z=v-i*spacing
    for(const [j,n] of row.entries()){
      const x=u+(j-(row.length-1)/2)*spacing
      m.floor(x,.029,z,spacing-.012,spacing-.012,white)
      m.floor(x,.035,z,spacing-.094,spacing-.094,colors[(i-1)%4])
      number(String(n),x,z,.57,.54)
    }
  }
  m.floor(u,.032,v-spacing/2,1.81,.062,white)
  number('SALIDA',u,v+.49,1.39,.347)
  for(const [radius,h,c] of [[.941,.029,white],[.887,.034,0x277d87]]){
    const q=i=>[u+radius*Math.cos(i*Math.PI/24),h,sky-radius*Math.sin(i*Math.PI/24)]
    for(let i=0;i<24;i++)m.tri([u,h,sky],q(i),q(i+1),c,M.plain,UP)
  }
  number('CIELO',u,sky-.347,1.17,.352)
  step(u,(v+sky)/2,1.94,v-sky+2,.036)
  const x=-9.62,z=22.9,angle=-.728
  block(x,z,1.71,.211,1.715,angle)
  m.at(pose(x,0,z,angle),()=>{
    for(const t of [-1,1])m.box(.694*t,.826,0,.117,1.67,.124,0x9c6236,M.iroko)
    m.box(0,1.223,0,1.737,.981,.156,0xc1894e,M.iroko)
    sheet(m,0,.793,.087,1.62,.858,0x194c45)
    letters(m,'RAYUELA',[0,1.454,.103],[1,0],1.28,.302,white)
    for(const t of [-1,1]){
      for(const d of t<0?[0]:[-.107,.107]){
        sheet(m,t*.383+d,1.12,.107,.194,.197,white)
        sheet(m,t*.383+d,1.139,.119,.162,.162,colors[t<0?0:3])
      }
      letters(m,t<0?'UN PIE':'DOS PIES',[t*.383,.967,.115],[1,0],.636,.174,white)
    }
  })
  m.box(-11.284,3.98,18.88,.257,.122,2.658,lead,M.metal)
  m.box(-11.272,3.903,18.88,.185,.054,2.47,0xffedce,M.lamp)
  city.fixture(point(-11.21,18.88),y+3.861*s,.884)
  return {access:point(u,v),face:point(u,sky),y:y+.036*s,yaw:a,scale:s}
}

function perimeter(site){
  const {m,block,west,east,axis,grade,corner,north}=site
  // La cimentación continúa por debajo del pavimento. Al cruzar la rampa
  // los paños se acortan y escalonan entre pilastras.
  function wall(x,z,u,v,frontage=false){
    const dx=u-x,dz=v-z,a=Math.atan2(dz,dx),len=Math.hypot(dx,dz)
    const n=Math.ceil(len/(dz && z===high?2.7:frontage?4.7:7.6)),w=len/n
    const base=frontage?.57:1.04,top=frontage?2.07:2.56
    block((x+u)/2,(z+v)/2,len,.27,top,a)
    for(let i=0;i<n;i++){
      const r=(i+.5)/n,t=z+r*dz
      m.at(pose(x+dx*r,grade(t),t,a),()=>{
        const depth=x===east && dz ? 2.36 : 1.34
        masonry(m,0,-depth,0,w+.006,base+depth,.283,brick,M.buffBrick,4.7)
        m.box(0,base,0,w,.09,.336,limestone,M.marble)
        bars(m,w,0,base,top-base,frontage?0x70705f:iron,frontage?.139:.18)
        m.box(-w/2,(top-depth)*.5,0,.243,top+depth,.295,limestone,M.plaster)
        m.box(-w/2,top,0,.308,.085,.362,white,M.marble)
      })
    }
  }
  for(const x of [west,east]){
    wall(x,north(x),x,high)
    wall(x,high,x,low)
    wall(x,low,x,front)
  }
  wall(west,north(west),corner,back)
  wall(corner,back,-2.61,back)
  wall(2.61,back,east,back)
  for(const [l,r] of [[west,-2.61],[2.61,axis-2.42],[axis+2.42,east]])wall(l,front,r,front,true)
  gate(site,axis,2.42,true)
  gate(site,0,2.61,false)
  gate(site,0,2.61,false,true)
}

function gate({m,block,grade,soffit},x,r,main,rear=false){
  const z=rear?back:front,sign=rear?-1:1
  m.at(pose(x,grade(z),z,rear?Math.PI:0),()=>{
    for(const s of [-1,1]){
      const u=s*r
      block(x+u*sign,z,.5,.56,2.47)
      m.box(u,.98,0,.511,2.96,.548,limestone,M.marble)
      m.box(u,2.48,0,.546,.111,.587,white,M.marble)
      if(s>0 && main){
        m.box(u,2.225,.285,.451,.359,.04,0x293d39,M.metal)
        letters(m,'29',[u,2.231,.315],[1,0],.395,.309,white)
      }else{
        m.post(u,2.53,0,.153,.177,shadow,M.metal,10)
        m.ellipsoid(u,2.824,0,.237,.245,.237,0xf6e9c9,M.lamp,10,6)
        for(const y of [2.67,2.97])m.post(u,y,0,.021,.235,lead,M.metal,10)
        for(const d of [-1,1])m.post(u+d*.217,2.678,0,.312,.014,lead,M.metal,4)
      }
      // Las hojas abiertas están plegadas hacia el interior del recinto.
      block(x+(u-s*.22)*sign,z-.99*sign,.122,2.14,2.2)
      m.at(pose(u-s*.22,0,-.99,Math.PI/2),()=>{
        const w=r-.31
        for(let i=0;i<11;i++)m.box((i-5)*w/10,1.139,0,.054,2.128,.104,iron,M.metal)
        for(const y of [.143,1,2.173])m.box(0,y,0,w+.049,.077,.116,iron,M.metal)
      })
    }
    m.box(-r,1.24,.311,.278,.475,.134,iron,M.metal)
    sheet(m,-r,1.178,.384,.208,.228,shadow)
    sheet(m,-r,1.213,.397,.164,.038,white)
    if(!main){
      m.box(0,2.454,0,2*r,.088,.133,iron,M.metal)
      soffit(x,z,2*r,.14,grade(z)+2.41)
      for(const d of [-1,1])m.box(d*1.94,2.674,0,.074,.571,.091,iron,M.metal)
      m.box(0,2.956,0,4.76,.599,.138,green,M.metal)
      letters(m,'CEPR PADRE MÉNDEZ',[0,2.961,.078],[1,0],4.57,.501,white)
      letters(m,rear?'PARQUE DE SAN ISIDRO':'AV. PADRE MÉNDEZ',[0,2.961,-.078],[-1,0],4.57,.501,white)
    }
  })
}

function windows(m,width,floors,count,rng,first=0){
  const gap=(width-.67)/count
  for(let k=first;k<floors;k++){
    const y=1.48+3.46*k
    for(let i=0;i<count;i++){
      const x=gap*(i+.5-.5*count),w=gap-.38
      sheet(m,x,y-.11,.016,w+.11,2.079,shadow)
      sheet(m,x,y,.033,w,1.864,glass,M.window)
      const blind=.084+1.69*rng()**2
      sheet(m,x,y+1.86-blind,.049,w,blind,0xd9d8c6)
      for(let j=.057;j<blind;j+=.121)sheet(m,x,y+1.855-j,.056,w,.013,0xa7a699)
      for(const u of [-.5,0,.5])sheet(m,x+w*u,y-.061,.076,.064,1.98,white)
      sheet(m,x,y+.504,.08,w,.043,white)
      m.box(x,y-.07,.06,w+.242,.114,.34,white,M.marble)
      if(!k)for(let j=0;j<5;j++)sheet(m,x,y+.278+j*.344,.121,w+.06,.027,lead)
    }
    m.box(0,y+1.954,.054,width-.38,.153,.357,white,M.plaster)
  }
}

function classrooms({m,axis,block,step,soffit}){
  const center=22.622,w=axis-6.18,d=12.32,h=11.018,rng=random(293)
  // Los testeros entran y salen alrededor de dos patios de luces. Conserva
  // el hueco a ras de suelo también en la planta usada para colisiones.
  const notch=4.68,bay=3.19
  block(axis,center,(w-notch)*2,d*2,h)
  for(const s of [-1,1])block(axis,center+s*(d+bay)/2,2*w,d-bay,h)
  m.at(pose(axis,0,center),()=>{
    const contour=[[-w,-d],[w,-d],[w,-bay],[w-notch,-bay],[w-notch,bay],[w,bay],
      [w,d],[-w,d],[-w,bay],[notch-w,bay],[notch-w,-bay],[-w,-bay]]
    prism(m,contour,-.34,h,brick,M.buffBrick)
    for(const s of [-1,1]){
      m.at(pose(0,0,s*d,s===1?0:Math.PI),()=>{
        for(const t of [-1,1]){
          m.at(pose(t*(w+4.22)/2,0,0),()=>windows(m,w-4.22,3,Math.round((w-4.22)/3.2),rng))
          m.post(t*(w-.252),.18,.083,h-.26,.095,lead,M.metal,6)
          for(const k of [.43,3.988,7.44,10.856])m.box(t*(w-.252),k,.112,.23,.095,.216,shadow,M.metal)
        }
        windows(m,7.79,3,3,rng,1)
        if(s<0){
          windows(m,7.79,1,3,rng)
          return
        }
        m.box(0,1.967,.054,7.74,3.011,.168,shadow,M.plaster)
        for(let i=-2;i<=2;i++){
          const x=i*1.436
          sheet(m,x,.57,.158,1.38,2.713,glass,M.glass)
          sheet(m,x,.598,.17,1.4,.527,iron)
          sheet(m,x,2.746,.171,1.423,.072,lead)
          m.box(x-.707,1.943,.174,.059,2.772,.066,lead,M.metal)
          if(Math.abs(i)<2)m.box(x+.54,1.638,.241,.043,.508,.077,limestone,M.metal)
        }
        m.box(0,3.58,1.076,8.52,.255,2.468,white,M.plaster)
        m.box(0,3.586,2.303,8.63,.304,.104,iron,M.metal)
        for(const t of [-1,1]){
          m.box(t*3.85,1.732,1.939,.298,3.468,.318,brick,M.buffBrick)
          block(axis+t*3.85,center+d+1.939,.305,.317,3.46)
        }
        soffit(axis,center+d+1.076,8.52,2.468,3.452)
        for(let i=0;i<4;i++){
          const h=.14*(i+1),z=3.273-.387*i,depth=i===3?2.36:.399,v=i===3?1.138:z
          m.box(0,h/2-.038,v,7.31,h+.076,depth,0xf1e8d8,M.marble)
          m.box(0,h,v+depth/2-.072,7.265,.011,.062,lead,M.rubber)
          step(axis,center+d+v,7.31,depth,h+.006)
        }
        // Los pasamanos cierran los laterales del rellano y bajan con los
        // peldaños. La entrada queda libre en todo el ancho de la cancela.
        for(const t of [-1,1]){
          const x=t*3.54
          for(const [z,h] of [[.28,1.56],[1.28,1.56],[2.28,1.56],[3.44,1.14]])
            m.post(x,0,z,h,.038,iron,M.metal,7)
          for(const h of [1.052,1.56]){
            m.tube([x,h,.17],[x,h,2.28],.041,.041,iron,M.metal,7)
            m.tube([x,h,2.28],[x,h-.42,3.44],.041,.041,iron,M.metal,7)
          }
          block(axis+x,center+d+1.81,.1,3.31,1.56)
        }
        m.box(0,3.823,2.341,6.998,.908,.119,green,M.metal)
        sheet(m,.271,3.452,2.406,6.298,.735,white)
        letters(m,'CEPR PADRE MÉNDEZ',[.271,3.823,2.422],[1,0],6.154,.648,green)
        sheet(m,-3.184,3.652,2.407,.428,.109,white)
        m.tri([-3.371,3.803,2.41],[-3.167,4.118,2.41],[-2.975,3.803,2.41],white)
        for(const t of [-1,1]){
          const x=2.86*t
          m.post(x,3.656,1.755,3.734,.039,lead,M.metal,7)
          m.ellipsoid(x,7.399,1.755,.071,.071,.071,limestone,M.metal,6,3)
          flag(m,x,7.253,1.755,1.468,.982,t<0?[iron,0xffcb34,iron]:[green,white,green],{stripe:t<0?.255:1/3})
        }
      })
      m.at(pose(s*w,0,0,-s*Math.PI/2),()=>{
        for(const t of [-1,1])m.at(pose(t*(d+bay)/2,0,0),()=>windows(m,d-bay,3,3,rng))
        m.at(pose(0,0,-notch),()=>{
          windows(m,2*bay,3,2,rng)
          for(const t of [-1,1])m.post(t*2.965,-.24,.177,h+.28,.097,lead,M.metal,6)
        })
      })
    }
    schoolRoof(m,w,d,h,notch,bay)
  })
}

// Dos limatesas en cada esquina, entrantes en los extremos y una fila
// de lucernarios que sigue la cumbrera central.
function schoolRoof(m,w,d,y,cut,gap){
  const tile=0xc58b77,ridge=0xe0ad8e
  const p=w+.53,q=d+.56,b=gap-.43,n=p-cut
  const crest=w-10.53,top=y+2.56
  for(const s of [-1,1]){
    const sign=s
    m.at(pose(0,0,0,s>0?0:Math.PI),()=>{
      m.box(0,y-.14,d,.672+w*2,.288,1.1,white,M.plaster)
      m.box(0,y-.047,q,w*2+1.12,.156,.118,lead,M.metal)
      m.quad([-p,y,q],[p,y,q],[crest,top,0],[-crest,top,0],tile,M.plaster,[0,0,7,3])
      for(let i=-Math.floor(p/.418);i<=Math.floor(p/.418);i++){
        const x=i*.418,t=Math.min(1,(p-Math.abs(x))/(p-crest))
        if(t>.02)m.tube([x,y+.016,q],[x,y+.016+t*(top-y),q*(1-t)],.047,.042,0xd19a81,M.plaster,4,false)
      }
    })
    const meet=[s*crest,top,0],l=[s*n,y+1.19,-b],r=[s*n,y+1.19,b]
    m.tri(l,r,meet,0xb67e69,M.plaster,UP)
    m.quad([s*n,y,-b],[s*n,y,b],r,l,limestone,M.plaster,undefined,[sign,0,0])
    for(const t of [-1,1]){
      const e=[s*p,y,t*q],f=[s*p,y,t*b],g=t<0?l:r
      m.tri(e,meet,g,0xb9826d,M.plaster,UP)
      m.tri(f,e,g,tile,M.plaster,UP)
      m.tri([s*n,y,t*b],f,g,brick,M.plaster,[0,0,-t])
      m.tube(e,meet,.119,.122,ridge,M.plaster,7)
      m.tube(f,g,.107,.079,ridge,M.plaster,7)
      m.box(s*w,y-.14,t*(b+q)/2,1.05,.289,q-b,white,M.plaster)
    }
  }
  m.tube([-crest,top,0],[crest,top,0],.133,.133,ridge,M.plaster,7)
  const count=Math.floor(crest/2.5)
  for(let i=-count;i<=count;i++){
    const x=i*2.44
    m.box(x,top-.084,0,1.088,.622,1.568,limestone,M.plaster)
    m.box(x,top+.248,0,1.16,.093,1.626,lead,M.metal)
    m.box(x,top+.313,0,.986,.111,1.466,i%3?0xb3c3b9:white,M.glass)
  }
}

function gym({m,block,soffit}){
  const u=-20.33,v=18.88,w=17.51,d=25.73
  block(u,v,w,d,7.23)
  m.at(pose(u,0,v),()=>{
    masonry(m,0,-.55,0,w,7.66,d,brick,M.buffBrick,4.7)
    for(const s of [-1,1]){
      m.at(pose(0,0,s*d/2,s>0?0:Math.PI),()=>{
        m.box(0,1.173,.01,w+.04,2.553,.142,0xaf7459,M.plaster)
        for(let i=0;i<4;i++){
          const x=(i-1.5)*3.79
          sheet(m,x,4.15,.06,3.55,1.86,glass,M.window)
          for(let j=0;j<7;j++)sheet(m,x,4.26+j*.268,.094,3.59,.055,white)
        }
      })
      m.at(pose(s*w/2,0,0,-s*Math.PI/2),()=>{
        for(let i=0;i<=6;i++){
          const x=(i-3)*4.126
          m.box(x,3.41,.054,.352,7.343,.384,limestone,M.plaster)
          if(i===6)break
          sheet(m,x+2.063,4.15,.045,3.794,1.87,glass,M.window)
          for(const j of [1,2,3])sheet(m,x+1.031*j,4.15,.07,.086,1.87,white)
        }
        m.box(0,7.29,0,d+.67,.60,.431,white,M.plaster)
        if(s<0)return
        for(const x of [-6.19,6.19]){
          sheet(m,x,.014,.112,3.17,2.88,shadow)
          for(const j of [-1,1]){
            sheet(m,x+j*.754,.014,.134,1.465,2.782,iron)
            sheet(m,x+j*.754,1.57,.156,1.183,.671,glass,M.glass)
            sheet(m,x+j*.754,1.23,.177,1.21,.078,limestone)
          }
          m.box(x,3.196,.721,3.864,.214,1.741,white,M.plaster)
          soffit(u+w/2+.721,v-x,1.741,3.864,3.089)
        }
        sheet(m,0,3.135,.3,5.384,.733,green)
        letters(m,'GIMNASIO',[0,3.5,.315],[1,0],4.94,.584)
      })
    }
    m.box(0,7.09,0,w+.57,.344,d+.76,0xe6e1d6,M.plaster)
    for(const s of [-1,1])m.box(0,7.29,s*d/2,w+.62,.592,.492,white,M.plaster)
    for(let i=-16;i<=16;i++)m.box(i*.493,7.275,0,.063,.078,d-.44,white,M.metal)
  })
}

function infants({m,block,rise,soffit}){
  const u=-20.56,v=-16.92,rng=random(471)
  block(u,v,4.6,19.1,7.43)
  for(const s of [-1,1])block(u+6.01*s,v,8.04,24.86,7.43)
  m.at(pose(u,rise,v),()=>{
    masonry(m,0,-.32,0,4.59,7.49,19.116,brick,M.buffBrick,4.56)
    m.box(0,7.271,0,4.583,.294,19.51,0xc57858,M.plaster)
    for(const s of [-1,1]){
      m.at(pose(6.01*s,0,0),()=>{
        masonry(m,0,-.71,0,8.04,7.93,24.86,brick,M.buffBrick,4.55)
        for(const d of [-1,1])m.at(pose(0,0,d*12.43,d===1?0:Math.PI),()=>windows(m,8.03,2,2,rng))
        m.at(pose(s*4.02,0,0,-s*Math.PI/2),()=>windows(m,24.86,2,7,rng))
        m.box(0,7.143,0,8.584,.253,25.331,white,M.plaster)
        m.box(0,7.344,0,8.506,.184,25.26,0xcc755c,M.plaster)
        for(const d of [-1,1])m.box(4.197*d,7.37,0,.175,.397,25.18,white,M.plaster)
      })
    }
    sheet(m,0,0,9.592,3.79,3.18,glass,M.glass)
    for(let i=0;i<5;i++)sheet(m,(i-2)*.911,0,9.626,.077,3.18,0x356482)
    m.box(0,3.142,11.154,4.256,.239,3.577,white,M.plaster)
    soffit(u,v+11.154,4.256,3.577,rise+3.022)
    sheet(m,0,3.254,12.855,5.872,.897,0x266c89)
    letters(m,'E.I. MAR DE ALBORÁN',[0,3.696,12.873],[1,0],5.63,.526)
  })
}

function shade(site){
  const {m,tree,city,y,grade,point,block,a,axis,east,survey}=site
  function plant(x,z,type,h,angle=0){
    const o=tree(x,z,type,h,angle)
    if(!o)return
    o.y=y+grade(z)
    if(type==='bench')city.solid(o.x,o.z,1.89,.553,o.yaw,.94)
  }
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const x=axis+(6.29+i*(axis-13.52)/2)*s
      plant(x,38.05,'tree',7.54+(i*3%5)*.49)
    }
    plant(s*4.46,34.19,'lamp',6.26)
    for(let i=0;i<4;i++){
      const z=8.91+i*6.67
      plant(4.42*s,z,'bench',1.8,s<0?-Math.PI/2:Math.PI/2)
    }
  }
  for(const x of [-31.75,-24.12,-15.6,-7.42])plant(x,36.98,'tree',8.4)
  for(let i=0;i<7;i++){
    const z=-39.017+i*5.36,h=8.3+Math.sin(7.84*i)*1.47
    plant(survey?7.34:3.37,z,'tree',h)
    plant(east-1.86,z,'tree',h+.936)
    if(i%2===0)plant(survey?5.36:-4.41,z,'bench',1.8,survey?Math.PI/2:-Math.PI/2)
  }
  for(let i=0;i<6;i++)plant(east-2.084,7.54+i*5.531,'tree',8.51-i*.34)
  // Una galería ligera acompaña la rampa detrás del aulario.
  const length=survey?25.161:20.81,x=length/2+7.82,v=4.114,h=grade(v)+3.36
  m.box(x,h,v,length,.246,4.36,white,M.metal)
  city.addCeiling(...point(x,v),length,4.36,a,y+h-.122)
  for(let i=0;i<=6;i++){
    const u=x+(i-3)*(length-.486)/6
    m.box(u,h+.154,v,.113,.088,4.36,limestone,M.metal)
    for(const s of [-1,1]){
      const z=v+s*1.93,base=grade(z)-.093
      block(u,z,.156,.156,h-base)
      m.box(u,(h+base)/2,z,.149,h-base,.149,green,M.metal)
    }
  }
}
