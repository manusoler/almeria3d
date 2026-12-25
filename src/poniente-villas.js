import { flatRoof } from './azoteas.js'
import { elevationUV } from './balcones.js'
import { M, UP, tint } from './mesh.js'
import { along, area, distance, inside, nearest, pick, pose, random } from './math.js'
import { sheet } from './precinct.js'
import { fachada } from './poniente-fachadas.js'

const white=0xfffcf6,rail=0x465659,clay=0xc77152
const walls=[white,0xfefdfa,0xf7f7f3,0xfffcf9,0xfffdfd,0xf6eade,0xeee4da,0xffecc8]
const colours=[0x3e6674,0x264a67,0x516a60,0x326e81,0x405e8d,0x886141,0x498a80]

function toldo(m,x,y,w,c){
  const n=Math.ceil(w/.19)
  for(let i=0;i<n;i++){
    const u=x+w*(i/n-.5),v=u+w/n,paint=i%2?white:c
    m.quad([u,y-.33,.71],[v,y-.33,.71],[v,y,.071],[u,y,.071],paint,M.cloth)
    m.quad([u,y-.489,.71],[v,y-.489,.71],[v,y-.33,.71],[u,y-.33,.71],paint,M.cloth)
  }
}

function buganvilla(m,x,y,h,c,r){
  const branch=0x655337
  m.tube([x,y,.156],[x+.105,y+h,.237],.053,.028,branch,M.bark,5,false)
  for(let i=0;i<9;i++){
    const t=i/8
    const u=x+.267*(r()-.5)+Math.max(0,t-.65)*4.84
    const v=y+h*Math.min(1,t*1.35)+.328*(r()-.5)
    const w=.254+.226*r()
    m.ellipsoid(u,v,.246,w,w*.89,w*.578,i%2?0x4c743d:0x42633c,M.grass,5,3)
    if(i>1)m.ellipsoid(u+.043,v+.117,.372,w*.72,w*.54,w*.457,c,M.cloth,4,2)
  }
}

function balcon(m,x,y,w,c){
  const d=.844
  m.box(x,y-.054,d/2,w+.166,.158,d,white,M.plaster)
  m.box(x,y+.269,d-.086,w,.57,.17,white,M.plaster)
  m.box(x,y+.848,d-.076,w+.04,.048,.057,rail,M.metal)
  for(const s of [-1,1]){
    const u=x+s*(w/2-.078)
    m.box(u,y+.422,d/2,.154,.845,d,c,M.plaster)
    m.box(u,y+.884,d/2,.209,.09,d+.092,white,M.marble)
  }
  for(let i=-1;i<=1;i++)m.box(x+i*.244*w,y+.668,d-.077,.038,.349,.049,rail,M.metal)
}

function hueco(m,x,y,w,h,door,c){
  sheet(m,x,y-.065,.019,w+.186,h+.166,white,M.plaster)
  sheet(m,x,y,.032,w,h,door?c:0x4c676d,door?M.iroko:M.window)

  const l=x-w*.5-.124,q=x+w*.5+.124
  sheet(m,x,y-.065,.215,w+.247,.091,0xd4cdc1,M.marble)
  m.quad([l,y+.026,.215],[q,y+.026,.215],[q,y+.026,0],[l,y+.026,0],white,M.marble)
  if(door){
    for(let i=0;i<4;i++)sheet(m,x,y+.126+.506*i,.057,w-.269,.416,tint(c,1.3),M.iroko)
    m.box(x+w*.328,y+1.079,.081,.078,.33,.088,0xd1bb93,M.metal)
    return
  }
  sheet(m,x,y,.065,.067,h,white)
  for(const s of [-1,1]){
    const u=x+s*(w/2+.088)
    sheet(m,u,y,.181,.155,h,c,M.shutter)
    const side=u-s*.077
    m.quad([side,y,.018],[side,y,.182],[side,y+h,.182],[side,y+h,.018],tint(c,.87),M.plaster)
  }
}

function portal(m,x,y,w,c){
  sheet(m,x,y-.089,.025,w+.246,2.567,white,M.plaster)
  sheet(m,x,y-.023,.058,w,2.309,c,M.shutter)
  m.box(x,y+2.462,.148,w+.324,.163,.353,white,M.plaster)
  for(let i=1;i<6;i++)sheet(m,x,y+.38*i,.073,w,.021,rail)
  m.box(x,y+1.018,.113,.262,.074,.059,0xbfb8ab,M.metal)
}

// Las puertas se anclan a la cota de su propia acera, incluso cuando otra
// calle bordea la planta alta. Los miradores necesitan al menos una planta
// libre debajo de la losa y no se montan en las medianeras.
function vanos(m,city,{p,w,y,yaw},top,storeys,paint,c,r,paseo){
  if(w<2.136 || city.buildingAt(...p(0,.271)))return
  const h=top-y,n=Math.max(1,Math.floor((w+.573)/3.175)),bay=w/n
  const street=city.net.nearest(...p(0,.28),{drive:true,radius:14})
  const near=street && distance([street.x,street.z],p(0,.81))<street.d
  const warm=Math.cos(yaw)>-.24
  const garage=!paseo && near && w>=3.211 && r()<.313
  const garden=(near || paseo) && w>5.514 && r()<.444
  for(let i=0;i<n;i++){
    const x=(i+.5-n*.5)*bay
    if(n>1 && city.buildingAt(...p(x,.289)))continue
    const floor=u=>city.land.base(...p(u,.091))-y
    const ground=floor(x)-.101,clear=h-ground
    const entry=(paseo?i===Math.floor(n/2):i===0 && near) && clear>2.65 && Math.abs(floor(x-.58)-floor(x+.58))<.452 &&
      Math.abs(ground+y-city.land.triangleHeight(...p(x,.819))+.134)<.326
    const width=Math.min(1.974,bay*.517)
    if(entry){
      if(garage && Math.abs(floor(x-1.09)-floor(x+1.09))<.59)portal(m,x,ground,Math.min(3.21,bay-.56),c)
      else hueco(m,x,ground,1.118,2.228,true,c)
    }
    const count=Math.min(storeys+1,Math.max(1,Math.floor((clear+.555)/3.038)))
    for(let j=0;j<count;j++){
      const base=h-(j+1)*3.041
      if(ground>base+.404 || entry && base<ground+2.263 ||
        Math.max(floor(x-.5*width),floor(x+.5*width))>base+.764)continue
      const high=base>ground+2.606 && !city.buildingAt(...p(x,.99),.132)
      const shade=warm && r()<.417
      const terrace=high && warm && r()<.424 && bay>2.681
      const sill=terrace?base+.051:base+.81
      hueco(m,x,sill,width,base+2.342-sill,false,c)
      if(terrace)balcon(m,x,base,Math.min(bay-.412,width+.692),paint)
      if(shade)toldo(m,x,base+2.57,width+.438,c)
    }
    if(i===n-1 && garden && clear>2.4 && clear<5.7){
      const u=x-bay/2+.23,v=floor(u)-.207
      buganvilla(m,u,v,Math.min(3.032,h-v-.082),pick(r,[0xb32868,0xe64274,0xcf3a84]),r)
    }
  }
}

// El encuentro con el monte cambia de altura en pocos metros. En los
// cortes más profundos dejamos la roca bajo el zócalo de mampostería.
function base(m,city,front,h,paint,storeys){
  const {w,p,y}=front
  const n=Math.ceil(w/2.36)
  const foot=x=>Math.min(city.land.triangleHeight(...p(x,0)),city.land.base(...p(x,0)))-y-.684
  const wall=(l,r,a,b,u,v,c,mat,scale)=>{
    if(u<=a && v<=b)return
    m.quad([l,a,0],[r,b,0],[r,v,0],[l,u,0],c,mat,[l/scale,-u/scale,r/scale,-a/scale],
      [0,0,1],[.81,.81,1,1])
  }
  const level=h-storeys*3.068-.253
  let a=foot(-w/2)
  for(let j=0;j<n;j++){
    const l=w*(j/n-.5),r=l+w/n,b=foot(r)
    const u=Math.max(level-3.417,a),v=Math.max(level-3.417,b)
    wall(l,r,a,b,u,v,0xbb9375,M.cliff,11.31)
    wall(l,r,u,v,Math.max(level,u),Math.max(level,v),0xd6c6b6,M.stone,5.376)
    wall(l,r,Math.max(level,u),Math.max(level,v),h,h,paint,M.plaster,4.745)
    a=b
  }
  if(w>1.3)m.box(0,h-.129,.032,w,.209,.172,white,M.plaster)
}

function tejado(m,ring,y,detail){
  const [a,b,c,d]=ring
  const peak=Math.min(1.59,Math.min(distance(a,b),distance(b,c))*.236)
  const tip=[(a[0]+b[0]+c[0]+d[0])/4,y+peak,(a[1]+b[1]+c[1]+d[1])/4]
  for(let j=0;j<4;j++){
    const p=t=>{
      const [x,z]=along(ring[j],ring[(j+1)%4],t)
      return [x,y,z]
    }
    m.tri(p(0),p(1),tip,clay,M.tile,UP)
    if(detail)m.tube(p(0),tip,.087,.063,0xd9835e,M.plaster,6,false)
  }
}

function pergola(m,b,ring,y){
  const origin=[b.cx,b.cz]
  if(!inside(...origin,ring) || ring.some((a,i)=>nearest(...origin,a,ring[(i+1)%ring.length]).d<2.34))return false
  const wood=0x986548
  m.polygon(ring,y+.01,0xd5a38c,M.rooftop,3.126)
  m.at(pose(b.cx,y,b.cz,Math.atan2(ring[1][1]-ring[0][1],ring[1][0]-ring[0][0])),()=>{
    for(const s of [-1,1]){
      for(const q of [-1,1])m.box(s*1.705,1.164,q*1.137,.129,2.328,.129,wood,M.iroko)
      m.box(0,2.348,1.137*s,3.874,.189,.146,wood,M.iroko)
    }
    for(let i=-7;i<=7;i++)m.box(i*.236,2.487,0,.112,.103,2.891,0xb48261,M.iroko)
  })
  return true
}

// El nivel lejano y los espejos comparten las siluetas y la cota de los
// tejados. Los huecos se resuelven con paños de galerías o de cal.
function lejos(m,b,city,ring,top,paint,storeys){
  const ys=ring.map(q=>city.land.base(...q)-.68)
  const mat=b.seed%3?M.lime:M.veranda,h=top-storeys*3.068-.253
  for(let i=0;i<ring.length;i++){
    const j=(i+1)%ring.length,[x,z]=ring[i],[u,v]=ring[j]
    const a=ys[i],c=ys[j],w=distance(ring[i],ring[j])
    const support=Math.min(a,c)<h-.512
    const l=support?Math.max(a,h):a,r=support?Math.max(c,h):c
    if(support)
      m.quad([x,a,z],[u,c,v],[u,r,v],[x,l,z],0xc09c81,M.rock,[0,0,w/4,(h-Math.min(a,c))/4])
    m.quad([x,l,z],[u,r,v],[u,top,v],[x,top,z],paint,w>2.13?mat:M.plaster,elevationUV(mat,w,storeys,b.seed))
  }
}

function vivienda(m,b,city,detail,storeys){
  const ring=b.outer||(area(b.points)>0?b.points.slice().reverse():b.points)
  const top=city.land.base(b.cx,b.cz)+b.height
  const r=random(b.seed),paint=pick(r,walls),c=pick(r,colours)
  const surface=Math.abs(area(ring))
  const hip=ring.length===4 && surface>29 && r()<.331
  const shade=!hip && surface>64 && r()<.305
  if(!detail){
    lejos(m,b,city,ring,top,paint,storeys)
    if(hip)tejado(m,ring,top,false)
    else m.polygon(ring,top+.035,0xead8c7,M.rooftop)
    return true
  }
  for(let j=0;j<ring.length;j++){
    const front=fachada(city,ring[j],ring[(j+1)%ring.length])
    const {x,y,z,w,yaw}=front
    if(w<.043)continue
    m.at(pose(x,y,z,yaw),()=>{
      base(m,city,front,top-y,paint,storeys)
      // Las parcelas del plano aproximado dan al sendero por su primer lado.
      vanos(m,city,front,top,storeys,paint,c,random(b.seed^j*17),!city.survey && j===0)
    })
  }
  if(hip)tejado(m,ring,top,detail)
  else if(!shade || !pergola(m,b,ring,top))
    flatRoof(m,b,city,[ring],top,pick(r,[0xe9d5bd,0xeca886,0xd6d2c8]),paint,false,detail)
  return true
}

export function* villas(city){
  let count=0
  for(const b of city.blocks.scan(-3394,1058,-2887,1516)){
    if(b.cx< -3394 || b.cx> -2887 || b.cz<1058 || b.cz>1516 ||
      b.modelled || b.modelo || b.monument || b.minHeight || b.plinth || b.holes || b.passages ||
      b.facades?.size || !['house','terrace','yes'].includes(b.type))continue
    const storeys=b.levels||Math.max(1,Math.round(b.height/3.1))
    const center=city.land.base(b.cx,b.cz)
    const ground=Math.max(center,...b.points.map(q=>city.land.base(...q)))
    b.height=Math.max(b.height,ground-center+2.96)
    b.modelo=(m,b,city,detail)=>vivienda(m,b,city,detail,storeys)
    if(++count%24===0)yield
  }
}
