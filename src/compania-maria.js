import { M } from './mesh.js'
import { pose, TAU } from './math.js'
import { arco, cuarterones, paño } from './levante-arquitectura.js'
import { columna, cruz, oculo } from './portadas.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { plant } from './landscape.js'

const caliza=0xede1cf,arenisca=0xc7b49b,rosa=0xd4ad98,sombra=0x5c4337,bronce=0x3c3530
const madera=0x703e25,vidrio=0x393232
const lados=[-1,1]

// Vano de medio punto con jambas, intradós oscuro y un segundo arco
// en relieve. Los mismos perfiles sirven para las galerías del ático.
export function vano(m,x,pie,arranque,z,r,detalle,puerta=false){
  const n=detalle?12:6,h=arranque-pie,c=puerta?madera:vidrio
  if(puerta && r>1.2){
    paño(m,x,pie+h/2,z,2*r,h,madera,M.iroko,[0,0,1.31,1.871])
    m.box(x,pie+h/2,z+.034,.041,h,.029,sombra,M.metal)
    if(detalle)for(const s of lados){
      for(let j=1;j<5;j++)paño(m,x+s*r*.5,pie+j*h*.2,z+.042,r,.021,sombra)
      m.box(x+s*.128,1.276,z+.062,.043,.262,.074,bronce,M.metal)
    }
  }else if(puerta)cuarterones(m,x,pie,z,2*r,h,madera,detalle)
  else paño(m,x,pie+h/2,z,2*r,h,c,M.window)
  const punto=(i,radio,d)=>[x+radio*Math.cos(i*Math.PI/n),arranque+radio*Math.sin(i*Math.PI/n),z+d]
  for(let i=0;i<n;i++){
    m.tri(punto(i,r,.01),punto(i+1,r,.01),[x,arranque,z+.01],c)
    m.quad(punto(i,r,.01),punto(i+1,r,.01),punto(i+1,r,.131),punto(i,r,.131),sombra)
  }
  arco(m,x,arranque,z+.131,r,.16,caliza,n)
  if(detalle)arco(m,x,arranque,z+.171,r+.142,.068,arenisca,n)
  for(const s of lados){
    m.box(x+s*(r+.082),pie+h/2,z+.076,.168,h,.17,caliza,M.marble)
    if(detalle)m.box(x+s*(r+.08),arranque,z+.1,.286,.114,.245,arenisca,M.marble)
  }
  if(puerta)return
  m.box(x,pie,z+.093,2*r+.42,.142,.248,caliza,M.marble)
  if(detalle){
    paño(m,x,pie+.5*h,z+.032,.068,h,bronce)
    for(const f of [.4,.82])paño(m,x,pie+f*h,z+.041,2*r,.058,bronce)
    if(pie>=7 && z<.1){
      const alto=h*(pie>12?.91:.786)
      paño(m,x,pie+alto/2,z+.047,2*r-.046,alto,0x54403b,M.shutter,[0,0,1.426,3.8])
      paño(m,x,pie+alto,z+.059,2*r,.058,bronce)
    }
    if(pie<3)paño(m,x,pie+h/2,z+.095,2*r,h,bronce,M.rail,[0,0,r*2,1])
  }
}

function pareja(m,x,y,r,detalle){
  for(const s of lados)vano(m,x+s*(r+.18),y,y+2.17,.064,r,detalle)
  arco(m,x,y+2.14,.176,r*2+.334,.175,caliza,detalle?18:9)
  oculo(m,x,y+3.06,.104,.276,caliza,arenisca,detalle)
  columna(m,x,y-.06,.154,2.25,.126,caliza,detalle)
}

function hornacina(m,x,detalle){
  const y=8.64
  oculo(m,x,10.769,.24,.576,caliza,0xa89075,detalle,true)
  paño(m,x,9.69,.258,1.15,2.17,0xa89075,M.ashlar)
  arco(m,x,10.76,.286,.774,.071,arenisca,14)
  m.box(x,y,.328,.766,.145,.406,caliza,M.marble)
  // Bulto de piedra y pliegues labrados en las dos hornacinas laterales.
  m.post(x,y+.051,.39,1.64,.321,caliza,M.marble,8,.193)
  m.ellipsoid(x,y+1.853,.405,.18,.264,.17,caliza,M.marble,8,5)
  if(!detalle)return
  for(const s of lados){
    m.tube([x+s*.2,y+1.52,.434],[x+s*.269,y+1.16,.562],.112,.088,caliza,M.marble,6)
    m.tube([x+s*.269,y+1.16,.562],[x+s*.059,y+1.28,.627],.088,.071,caliza,M.marble,6)
    for(const f of [.081,.183])m.tube([x+s*f,y+.1,.614],[x+s*f*.5,y+1.24,.553],.052,.034,arenisca,M.marble,4)
  }
}

function roseta(m,x,y,r){
  oculo(m,x,y,.251,r,arenisca,bronce,false)
  for(let i=0;i<8;i++){
    const a=TAU*i/8
    const p=(d,u)=>[x+Math.sin(u)*r*d,y+Math.cos(u)*r*d,.329]
    m.tri(p(1.19,a-.3927),p(1.19,a+.3927),p(2.07,a),i%2?arenisca:0xb39c82,M.marble,[0,0,1])
  }
}

// Pequeñas vidrieras de color en los paños exteriores y medallón
// sobre fondo de plomo en la lanceta más alta de la iglesia.
function vidriera(m,i){
  const x=i*1.448,pie=8.71,h=(i?12.022:12.58)-pie
  const azul=0x41616b,rojo=0x672c2d,oro=0xba8856
  paño(m,x,pie+h/2,.349,1.082,h,0x443335,M.diamond,[0,0,4,12])
  for(const s of lados){
    paño(m,x+s*.405,pie+h/2,.358,.159,h,0x68434a)
    for(let j=0;j<7;j++){
      const y=pie+h*(j+.5)/7
      paño(m,x+s*.405,y,.366,.132,h/7-.052,j%2?azul:rojo)
      paño(m,x+s*.405,y,.372,.062,.059,oro)
    }
  }
  if(i){
    for(let j=0;j<3;j++){
      const y=pie+(j+.5)*h/3
      paño(m,x,y,.375,.592,h/3-.058,j===1?azul:0x492f2d)
      oculo(m,x,y,.382,.161,bronce,j===1?oro:rojo,false)
    }
  }else{
    oculo(m,x,11.153,.376,.318,oro,rojo,false)
    for(let j=0;j<8;j++){
      const t=TAU*j/8
      paño(m,x+.21*Math.cos(t),11.153+.21*Math.sin(t),.4,.076,.084,oro)
    }
  }
  paño(m,x,pie+h/2,.419,1.083,h,0x272324,M.rail,[0,0,1.15,1])
  for(let j=1;j<12;j++)paño(m,x,pie+j*h/12,.428,1.083,.022,0x272324)
}

function silleria(m,x,w,detalle){
  paño(m,x,8.678,.226,w,17.356,caliza,M.marble,[0,0,w/4.5,3.8])
  paño(m,x,.435,.235,w,1.183,rosa,M.ashlar,[0,0,w/3.7,.3])
  if(!detalle)return
  for(let j=2;j<34;j++){
    const y=j*.513
    paño(m,x,y,.241,w,.017,0xcebba4)
    for(let k=.5+.5*(j%2);k<w/1.125;k++)
      paño(m,x-w/2+k*1.125,y+.255,.241,.015,.496,0xd7c8b3)
  }
}

function bocel(m,x,y,z,r,n){
  for(let i=0;i<n;i++){
    const a=i*Math.PI/n,b=(i+1)*Math.PI/n
    const p=(t,d)=>[x+Math.cos(t)*d,y+Math.sin(t)*d,z]
    m.tri(p(a,r),p(b,r),p((a+b)*.5,r-.203),caliza,M.marble,[0,0,1])
  }
}

function portada(m,detalle){
  m.box(0,8.678,.073,7.63,17.356,.295,caliza,M.marble)
  silleria(m,0,7.63,detalle)
  m.tri([-3.82,17.35,.221],[3.82,17.35,.221],[0,18.6,.221],caliza,M.marble)
  vano(m,0,-.196,4.52,.273,1.266,detalle,true)
  for(const r of [1.507,1.754,1.95])arco(m,0,4.52,.314+.118*r,r,.163,r===1.754?arenisca:caliza,22)
  for(const s of lados){
    const x=s*1.677
    columna(m,x,-.1,.42,4.59,.188,caliza,detalle)
    m.box(s*1.906,2.089,.289,.335,4.734,.391,arenisca,M.ashlar)
    m.box(x,4.477,.376,1.046,.204,.637,caliza,M.marble)
    m.tube([0,18.591,.168],[3.885*s,17.367,.168],.21,.21,caliza,M.marble,6)
    m.tube([0,18.312,.206],[3.839*s,17.087,.206],.071,.071,arenisca,M.marble,5)
    if(detalle){
      const u=s*2.557
      m.box(u,3.763,.475,.087,.102,.592,bronce,M.metal)
      m.post(u,3.55,.769,.476,.126,0xffdb94,M.lamp,6)
      m.post(u,4.026,.769,.199,.219,bronce,M.metal,6,.059)
      m.post(u,3.405,.769,.16,.066,bronce,M.metal,6,.161)
    }
  }
  // Trífora bajo una arquivolta común.
  arco(m,0,12.338,.295,2.41,.335,arenisca,22)
  arco(m,0,12.338,.379,2.51,.241,caliza,22)
  for(const i of [-1,0,1])vano(m,1.448*i,8.71,i===0?12.58:12.022,.291,.557,detalle)
  for(const s of lados)columna(m,s*.724,8.547,.46,3.615,.147,caliza,detalle)
  m.box(0,8.548,.236,4.892,.236,.689,caliza,M.marble)
  if(detalle){
    for(const i of [-1,0,1])vidriera(m,i)
    bocel(m,0,4.52,.573,1.949,19)
    bocel(m,0,12.338,.402,2.51,25)
    for(const s of lados){
      for(let j=0;j<10;j++){
        const x=s*(.216+j*.378),y=18.156-Math.abs(x)*.32
        paño(m,x,y,.297,.237,.358,arenisca)
        m.box(x,y-.033,.287,.127,.409,.149,caliza,M.marble)
      }
    }
  }
  roseta(m,0,16.321,.257)
  cruz(m,0,18.633,.04,1.035,caliza)
}

function cornisa(m,x,w,y,detalle){
  m.box(x,y-.162,.107,w,.257,.36,arenisca,M.marble)
  m.box(x,y+.044,.147,w+.07,.159,.64,caliza,M.marble)
  if(!detalle)return
  const n=Math.round(w/.442)
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    m.box(u,y-.476,.139,.137,.45,.341,caliza,M.marble)
    for(const s of lados)m.tri([u,y-.663,.309],[u+.238*s,y-.263,.309],[u,y-.26,.309],
      caliza,M.marble,[0,0,1])
  }
}

export function compania(m,w,detalle){
  const amplio=w>39,centro=amplio?7.636:3.82
  const ala=w/2-centro
  paño(m,0,.209,.029,w,1.378,rosa,M.ashlar,[0,0,w/3,.461])
  for(const s of lados){
    const eje=s*(centro+ala/2)
    if(amplio){
      const x=s*5.722
      m.box(x,8.571,.051,3.852,17.616,.326,caliza,M.marble)
      silleria(m,x,3.818,detalle)
      oculo(m,x,4.024,.253,.416,arenisca,bronce,detalle)
      hornacina(m,x,detalle)
      roseta(m,x,13.853,.276)
      cornisa(m,x,3.818,17.331,detalle)
      for(const h of [6.012,11.876])m.box(x,h,.151,3.831,.161,.219,arenisca,M.marble)
    }
    const extremo=amplio?ala*.385:ala,arranque=ala-extremo
    const gemela=s*(w/2-extremo*.5)
    if(detalle)for(let i=2;i<30;i++)paño(m,eje,i*.531,.023,ala,.019,0x917563)
    for(const y of [1.46,7.326])pareja(m,gemela,y,amplio?.81:.642,detalle)
    if(amplio)for(const j of [-1,0,1]){
      const x=s*(centro+arranque*(.5+j*.302))
      vano(m,x,j?1.236:-.112,j?4.08:4.304,.073,j?.759:1.074,detalle,!j)
      vano(m,x,7.219,9.674,.071,.816,detalle)
    }
    const paños=amplio?[[centro,arranque,8],[centro+arranque,extremo,5]]:[[centro,extremo,3]]
    for(const [a,d,n] of paños)for(let k=0;k<n;k++){
      const x=s*(a+.347+(d-.694)*(k+.5)/n)
      vano(m,x,12.968,14.611,.047,Math.min(.479,(d-.7)/n*.339),detalle)
      if(detalle){
        const l=(d-.694)/n*.5
        for(const t of lados)m.tube([x,15.247,.157],[x+t*l,15.039,.157],.058,.058,caliza,M.marble,5,false)
      }
    }
    for(const h of [6.01,11.865,15.428]){
      m.box(eje,h,.06,ala,.199,.351,caliza,M.marble)
      if(detalle)m.box(eje,h-.147,.04,ala,.079,.297,arenisca,M.marble)
    }
    cornisa(m,eje,ala,16.232,detalle)
    for(const t of amplio?[w/2-.224,centro+arranque]:[w/2-.187]){
      m.box(s*t,8.078,.071,.377,16.243,.293,caliza,M.marble)
      if(detalle)for(let j=0;j<14;j++)m.box(s*t,.956+j*1.087,.106,.635,.471,.273,caliza,M.marble)
    }
    if(amplio&&detalle){
      const x=s*(centro+arranque/2)
      paño(m,x,5.713,.135,2.423,.347,0x584734,M.metal)
      letters(m,'COMPAÑÍA DE MARÍA',[x,5.71,.161],[1,0],2.326,.286,caliza)
      for(let j=0;j<56;j++)paño(m,eje+ala*((j+.5)/56-.5),5.876,.238,.117,.163,arenisca)
    }
  }
  portada(m,detalle)
}

export function lateralCompania(m,{w,i},h,detalle){
  const y=h-16.23
  for(const a of [6.01,11.865,15.428])m.box(0,y+a,.06,w,.199,.351,caliza,M.marble)
  cornisa(m,0,w,h,detalle && i!==1)
  const n=Math.max(2,Math.round(w/4.83)),d=(w-1.6)/n
  for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*d
    for(const pie of [1.32,7.226])vano(m,x,y+pie,y+pie+2.269,.032,.834,false)
    for(const s of lados)vano(m,x+s*d*.25,y+12.96,y+14.611,.047,.481,false)
  }
}

// Vuelta de la tapia hacia San Leonardo, con paso por el costado de
// la pista. Los tramos se asientan a distintas cotas.
function esquina(city,m,punto,f){
  const u=-f.w/2-27.344,giro=f.yaw+Math.PI/2
  for(const [v,w] of [[-8.08,15.92],[-23.924,15.78],[-36.59,9.663]]){
    const [x,z]=punto(u,v),y=city.land.base(x,z)
    if(city.net.surface(x,z,.37))continue
    m.at(pose(x,y,z,giro),()=>{
      m.box(0,2.246,0,w+.09,6.53,.39,0xc7997e,M.plaster)
      m.box(0,.086,.102,w+.089,2.084,.224,arenisca,M.ashlar)
      m.box(0,5.55,.028,w+.182,.23,.613,caliza,M.marble)
      for(const s of lados)m.box(s*(w/2-.229),2.387,0,.574,6.613,.533,caliza,M.marble)
      for(let j=1.13;j<5.4;j+=.55)paño(m,0,j,.207,w-.943,.021,0x956e56)
      for(const s of lados){
        const x=s*(w/2-.229)
        for(let j=1.42;j<5.546;j+=1.09)m.box(x,j,.163,.775,.49,.262,arenisca,M.marble)
        m.box(x,5.697,0,.717,.247,.698,caliza,M.marble)
      }
      if(v< -10)return
      // La reja de la esquina continúa la de Orberá.
      paño(m,0,6.184,.04,w-.561,1.083,bronce,M.rail,[0,0,w*.739,1])
      for(const y of [5.82,6.49])m.box(0,y,.04,w-.54,.056,.067,bronce,M.metal)
      for(let i=0;i<6;i++)m.box((w-.612)*(i/5-.5),6.217,.04,.055,1.138,.061,bronce,M.metal)
      m.box(6.414,3.126,.209,1.714,.583,.069,caliza,M.marble)
      letters(m,'SAN LEONARDO',[6.414,3.128,.256],[1,0],1.548,.258,bronce)
    })
    city.solid(x,z,w,.39,giro,v< -10?5.67:6.754)
  }
}

// El edificio se retranquea a ambos lados de la iglesia. Las tapias
// continúan su alineación hasta los patios de Orberá.
export function tapiaCompania(world,{punto,f}){
  const {city}=world,m=new LandmarkMesh()
  for(const [s,w] of [[-1,27.7],[1,32.96]]){
    const [x,z]=punto(s*(f.w/2+w/2),-.23)
    const y=city.land.base(x,z)
    const giro=f.yaw
    if(city.net.surface(x,z,.49) || city.buildingAt(x,z,.2))continue
    const a=city.land.base(...punto(s*(f.w/2+w),0))-y
    const h=5.864+Math.max(a,0)
    const low=Math.min(-1,a-.47)
    m.at(pose(x,y,z,giro),()=>{
      m.box(0,(h+low)/2,0,w,h-low,.38,0xae9481,M.plaster)
      m.box(0,h,.024,w,.253,.57,caliza,M.marble)
      m.box(0,(low+1.116)/2,.125,w,1.116-low,.19,arenisca,M.ashlar)
      for(let j=1.116;j<h-.4;j+=.55)paño(m,0,j,.207,w,.021,0x927867)
      const puerta=-s*(w*.5-10.584)
      vano(m,puerta,-.291,3.126,.251,1.274,true,true)
      arco(m,puerta,3.126,.403,1.584,.108,caliza,17)
      paño(m,puerta,1.582,.327,2.485,3.149,0x3f302c,M.rail,[0,0,3.529,1])
      for(const u of lados){
        m.box(puerta+u*1.6,1.536,.206,.238,3.223,.341,caliza,M.marble)
        const l=u*(w/2-.309)
        m.box(l,h/2,0,.571,h+.429,.575,caliza,M.marble)
        for(let j=1.42;j<h;j+=1.09)m.box(l,j,.149,.808,.512,.305,caliza,M.marble)
      }
      if(s>0)return
      // Reja de hierro sobre el muro de la esquina de San Leonardo.
      paño(m,0,h+.635,.046,w-.666,1.092,bronce,M.rail,[0,0,w*.739,1])
      for(const y of [.262,.936])m.box(0,h+y,.046,w-.66,.052,.054,bronce,M.metal)
      for(let j=0;j<10;j++){
        const t=(w-.728)*(j/9-.5)
        m.tube([t,h+.105,-.18],[t,h+.941,.046],.041,.041,bronce,M.metal,5)
      }
    })
    city.solid(x,z,w,.38,giro,s<0?h+1.15:h)
    if(s<0){
      esquina(city,m,punto,f)
      plant(city,...punto(-33.472,-4.331),'tree',10.813,giro)
    }else plant(city,...punto(36.47,-4.165),'palm',13.49,giro)
  }
  world.attachLandmark(f.x,f.z,m,65,388,.16)
}
