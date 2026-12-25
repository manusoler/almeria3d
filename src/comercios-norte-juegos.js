import { M, UP } from './mesh.js'
import { along, distance, offset, smooth, TAU } from './math.js'
import { paño } from './levante-arquitectura.js'
import { solado } from './plazas.js'
import { ribbon } from './suelo.js'
import { swings } from './columpios.js'
import { district } from './almeria.js'

export const marfil=0xfff3d9,tomate=0xd74836,cielo=0x1f87b5,limon=0xf5bd29,hoja=0x79bd36
const acero=0x596568

export function columpios(site,x,z,nombre,carAccess){
  const {city}=site,inicio=city.swings?.length||0
  const barrio=district(...site.p(x,z))
  const anterior=city.swings?.some(o=>!o.swing.basket && district(o.x,o.z)===barrio)
  swings(site,x,z)
  // La entrada Columpio sigue apuntando a su parque original si ya existía.
  if(!anterior){
    city.swings[inicio].swingPark=nombre
    if(carAccess)city.swings[inicio].carAccess=carAccess
  }
}

// Valla ligera en paños cortos. La coronación y los apoyos siguen la
// pendiente y los huecos de los pasos quedan libres de colisión.
export function valla(site,borde,puertas){
  const {m,h,rect}=site
  for(let i=0;i<borde.length;i++){
    const p=borde[i],q=borde[(i+1)%borde.length],d=distance(p,q)
    const giro=Math.atan2(q[1]-p[1],q[0]-p[0]),vano=puertas[i]||0
    for(const [a,b] of vano?[[0,.5-vano/(d*2)],[.5+vano/(d*2),1]]:[[0,1]]){
      const tramos=Math.ceil(d*(b-a)/2.143)
      const pt=(j,y)=>{
        const [u,v]=along(p,q,a+(b-a)*j/tramos)
        return [u,h(u,v)+y,v]
      }
      for(let j=0;j<=tramos;j++){
        const [x,y,z]=pt(j,.012)
        m.post(x,y-.162,z,1.067,.049,acero,M.metal,6)
        m.post(x,y+.88,z,.058,.068,[tomate,cielo,hoja,limon][(j+i)%4],M.rubber,6)
        if(j===tramos)break
        for(const y of [.178,.797])m.tube(pt(j,y),pt(j+1,y),.033,.033,acero,M.metal,5,false)
        const n=Math.ceil((b-a)*d/tramos/.23)
        for(let l=1;l<n;l++){
          const [u,v,w]=pt(j+l/n,.178)
          m.post(u,v,w,.616,.026,[tomate,cielo,hoja,limon][(i+l)%4],M.metal,4)
        }
      }
      const [x,z]=along(p,q,(a+b)/2)
      rect(x,z,d*(b-a),.093,.924,giro)
    }
  }
}

export function tapiz(site,borde,color,discos){
  const {m,on}=site,first=m.n
  solado(site,borde,color,M.turf,.009,2.117)
  for(const [x,z,r,c] of discos){
    const p=a=>on(x+r*Math.cos(a*TAU/24),z+r*Math.sin(a*TAU/24),.029)
    for(let i=0;i<24;i++)m.tri(on(x,z,.029),p(i+1),p(i),c,M.turf,UP)
  }
  // El césped pinta las rayas de un campo de fútbol según sus UV.
  // Se deja todo el tapiz en un punto del campo sin marcas.
  m.edit(first,(data,start,end)=>{
    for(let i=start;i<end;i++){data[i*7+5]=12;data[i*7+6]=20}
  })
  ribbon(site,borde,.149,0x356a3e,M.rubber,.008,true,.031)
}

export function casita({m,at,rect},x,z,giro=0,color=tomate){
  at(x,z,giro,()=>{
    for(const s of [-1,1]){
      for(const t of [-1,1])m.post(s*.812,-.224,t*.672,1.878,.052,acero,M.metal,7)
      m.box(s*.806,.397,0,.063,.982,1.327,hoja,M.plaster)
      m.box(s*.806,.863,0,.166,.081,1.468,limon,M.iroko)
      m.box(s*.806,1.518,0,.083,.194,1.351,hoja,M.plaster)
      m.box(s*.621,.697,.671,.375,1.649,.056,color,M.plaster)
      m.tri([0,2.086,.688],[s*.947,1.573,.688],[0,1.573,.688],color)
      m.quad([s*1.055,1.491,.854],[s*1.055,1.491,-.854],[0,2.119,-.854],[0,2.119,.854],color,M.plaster)
      m.tube([s*1.055,1.491,.863],[0,2.119,.863],.049,.049,marfil,M.metal,6)
    }
    m.box(0,1.52,.671,1.627,.209,.061,color,M.plaster)
    m.box(0,.633,-.664,1.659,1.598,.068,cielo,M.plaster)
    m.box(0,.414,-.375,1.496,.136,.42,limon,M.iroko)
    paño(m,0,1.648,.729,.398,.224,marfil,M.iroko)
  })
  const q=(u,v)=>offset([x,z],u,v,giro)
  rect(...q(0,-.496),1.691,.455,2.011,giro)
  for(const s of [-1,1])rect(...q(s*.744,.198),.198,1.044,1.712,giro)
}

function rampa(site,x,z,y){
  const {m,h,rect}=site,l=3.429,destino=h(x,z+l)+.132
  const q=(s,t,u=0)=>[x+s*.378,y+(destino-y)*smooth(0,.914,t)+u,z+t*l]
  for(let i=0;i<15;i++){
    const a=i/15,b=(i+1)/15
    m.quad(q(-1,a),q(-1,b),q(1,b),q(1,a),0xdde5e7,M.chrome)
    for(const s of [-1,1]){
      m.quad(q(s,a,-.061),q(s,b,-.061),q(s,b,.158),q(s,a,.158),acero,M.metal)
      m.tube(q(s,a,.146),q(s,b,.146),.032,.032,0xc0c9d1,M.chrome,5,false)
    }
  }
  m.box(x,destino-.086,z+l,.813,.174,.11,acero,M.metal)
  rect(x,z+l/2,.83,l,1.332)
}

// Dos torres con pasarela de tablones, red de trepa y tobogán de acero.
// Arriba comparten cota, abajo cada pata y el final de la rampa tocan suelo.
export function torres(site,x,z){
  const {m,h,rect}=site,y=h(x,z)+1.235
  for(const s of [-1,1]){
    const u=x+s*1.695
    for(const d of [-1,1])for(const j of [-1,1]){
      const p=u+d*.648,q=z+.649*j,b=h(p,q)
      m.post(p,b-.168,q,y-b+1.543,.062,acero,M.metal,7)
      m.post(p,y+1.359,q,.078,.073,tomate,M.rubber,7)
    }
    m.box(u,y-.054,z,1.331,.117,1.342,0x836044,M.iroko)
    m.box(u+s*.654,y+.608,z,.066,1.031,1.262,s<0?cielo:hoja,M.plaster)
    m.box(u,y+.632,z-.645,1.234,1.154,.071,limon,M.plaster)
    for(const j of [-1,1])m.box(u+.537*j,y+.627,z+.649,.254,1.236,.079,hoja,M.plaster)
    m.box(u,y+1.178,z+.649,1.273,.163,.079,hoja,M.plaster)
    rect(u,z,1.46,1.467,2.72)
    if(s<0)rampa(site,u,z+.644,y)
    else{
      const color=0x2f4662
      const p=(j,i)=>[u+j*.131,y*(1-i)+i*h(u,z+1.711),z+.662+i*1.049]
      for(let j=-3;j<=3;j++)m.tube(p(j,0),p(j,1),.019,.019,color,M.rubber,5)
      for(let i=0;i<7;i++)m.tube(p(-3,i/7),p(3,i/7),.027,.027,tomate,M.rubber,6)
      rect(u,z+1.176,.881,1.05,1.333)
    }
  }
  for(let j=-5;j<=5;j++)m.box(x+j*.181,y-.048,z,.169,.103,1.261,tejaMadera,M.iroko)
  for(const s of [-1,1]){
    m.box(x,y+.919,z+s*.638,2.141,.088,.083,cielo,M.metal)
    for(let j=-5;j<=5;j++)m.post(x+j*.183,y,z+s*.638,.91,.022,acero,M.metal,5)
  }
  rect(x,z,2.044,1.278,2.16)
}

const tejaMadera=0xaa7149
