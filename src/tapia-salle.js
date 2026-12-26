import { M } from './mesh.js'
import { along, distance, pose } from './math.js'
import { paño, volumen } from './levante-arquitectura.js'
import { letters } from './lettering.js'
import { paving, surface } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const verde=0x5e793f,oscuro=0x294136,hierro=0x2e3332,crema=0xece9d5
const lados=[-1,1]

export function estrellaSalle(m,punto,n){
  const p=j=>{
    const r=j%2?n*.418:n
    return punto(Math.sin(j*Math.PI/5)*r,Math.cos(j*Math.PI/5)*r)
  }
  for(let j=0;j<10;j++)m.tri(punto(0,0),p(j+1),p(j),0xffd340,M.stripe)
}

// Sobre la tapia, la verja se dobla dos veces hacia el interior. Mantener
// la misma separación entre barrotes a los dos lados de cada quiebro.
function reja(m,w,base,alto){
  const u=w/2,n=Math.round(w/.123)/7
  function banda(y,z,v,d){
    const l=[-u,y,z],r=[u,y,z],a=[u,v,d],b=[-u,v,d]
    m.quad(l,r,a,b,hierro,M.rail,[0,0,n,1])
    m.quad(r,l,b,a,hierro,M.rail,[n,0,0,1])
  }
  banda(base,0,alto-.522,0)
  banda(alto-.522,0,alto-.281,-.139)
  banda(alto-.281,-.139,alto,-.139)
  m.box(0,alto-.283,-.139,w,.034,.036,hierro,M.metal)
  for(const y of [base+.101,alto-.81])m.box(0,y,0,w,.055,.067,hierro,M.metal)
}

function porton({at,m,rect},u,v,w){
  at(u,v,0,()=>{
    const hoja=w/2
    m.box(0,1.321,0,w,3.376,.209,hierro,M.metal)
    for(const s of lados){
      m.box(s*w/2,1.48,0,.392,3.852,.457,verde,M.plaster)
      for(const cara of [0,Math.PI])m.at(pose(0,0,0,cara),()=>{
        for(let i=0;i<4;i++)paño(m,s*hoja/2,.488+i*.698,.113,hoja-.201,.632,oscuro,M.metal)
        m.box(s*.157,1.092,.139,.043,.322,.09,0xb7b9ac,M.chrome)
      })
    }
    reja(m,w,2.964,4.031)
    m.box(0,3.012,0,w,.072,.191,hierro,M.metal)
  })
  rect(u,v,w,.31,3.995)
}

function valla({m,h,rect},a,b,n,altura,base){
  const giro=Math.atan2(b[1]-a[1],b[0]-a[0]),w=distance(a,b)/n
  for(let i=0;i<n;i++){
    const p=along(a,b,i/n),q=along(a,b,(i+1)/n),[u,v]=along(p,q,.5)
    const pie=Math.min(h(...p),h(...q))-.483,y=Math.max(h(...p),h(...q))
    m.at(pose(u,0,v,giro),()=>{
      m.box(0,(pie+y+base)/2,0,w+.006,y+base-pie,.342,verde,M.plaster)
      for(const s of i===n-1?lados:[-1]){
        const tope=y+altura-.766
        m.box(s*w/2,(pie+tope)/2,0,.414,tope-pie,.436,verde,M.plaster)
      }
      reja(m,w,y+base,altura+y)
    })
    rect(u,v,w,.39,altura,giro)
  }
}

// La pantalla del chaflán queda por dentro de la alineación del muro.
// La composición sobre deporte escolar es propia del juego.
function pantalla({at,m},a,b){
  const [u,v]=along(a,b,.5),giro=Math.atan2(b[1]-a[1],b[0]-a[0])
  at(u,v,giro,()=>{
    m.box(0,4.38,0,8.35,3.989,.549,0x262b30,M.metal)
    for(const s of lados)m.box(s*2.813,2.974,-.343,.157,7.235,.219,hierro,M.metal)
    paño(m,0,4.378,.304,7.991,3.604,0x215474,M.glass)
    for(let i=0;i<6;i++)paño(m,-3.711+i*.362,4.36,.321,.134,3.553,i%2?crema:0x50becb)
    paño(m,1.177,3.93,.333,4.885,.084,0xffcb43,M.metal)
    letters(m,'LA SALLE',[1.177,4.861,.351],[1,0],4.9,1.162,crema,null,M.backlit)
    letters(m,'DEPORTE ESCOLAR',[1.177,3.454,.351],[1,0],4.91,.515,crema)
    m.box(0,4.496,-.282,6.176,2.72,.079,0x9d9c94,M.metal)
    for(let i=-4;i<=4;i++)m.box(i*.651,4.398,-.349,.058,3.899,.086,hierro,M.metal)
    for(let i=-1;i<=1;i++)m.box(0,4.439+i*1.065,-.404,8.19,.114,.125,hierro,M.metal)
  })
}

export function tapiaSalle(site){
  const a=[45.201,.112],b=[53.033,-7.761]
  // El chaflán queda entre los bordes exteriores de las dos aceras.
  // Continuar las losas por debajo de ellas sin alcanzar la calzada.
  const esquina=[a,b,[54.132,-7.761],[54.132,.112]]
  paving(site,esquina,0xbcc4c4,M.paving,.046,4.647,[],.946)
  surface(site,esquina,.046)
  site.patch(42.245,4.545,.754,8.955,0xc77863,M.tactile,.119,.0745)
  porton(site,24.79,-.245,6.392)
  valla(site,[27.986,.112],a,4,4.237,1.71)
  site.at(30.138,.246,0,()=>{
    const {m}=site
    m.box(0,2.964,0,2.34,1.155,.044,0x263552,M.cloth)
    paño(m,.535,3.064,.026,1.192,.852,0xb85730,M.cloth)
    estrellaSalle(m,(x,y)=>[.535+x,3.062+y,.061],.394)
    letters(m,'LA SALLE',[-.549,3.133,.054],[1,0],.997,.236,crema)
    letters(m,'VIRGEN DEL MAR',[-.548,2.909,.054],[1,0],1.034,.137,crema)
    for(let j=0;j<9;j++)paño(m,(j-4)*.249,2.521,.047,.097,.083,crema)
  })
  valla(site,a,b,3,4.29,1.886)
  valla(site,b,[53.836,-69.059],15,4.438,2.315)
  pantalla(site,a,b)
  vistaBarrio(site.city,'Altamira',{key:'PabellonSalle',description:'La Salle · Esquina de Gregorio Marañón',
    aliases:['Pabellón de La Salle','Pantalla de La Salle'],access:site.p(50.193,1.445),face:site.p(44.19,-3.67),
    pitch:-.175,hour:16.184})
}

// Los tres cuerpos escalonados comparten cubierta tras la reja. Las
// puertas y ventanas altas dan a la pista, por el lado opuesto a la Rambla.
export function pabellonSalle(m,b,city,detalle){
  const alto=b.height
  return volumen(m,b,city,verde,({i,w,wall,base})=>{
    wall()
    m.box(0,alto-.027,0,w+.059,.148,.176,0xc1896a,M.plaster)
    if(i===7){
      paño(m,0,2.294,.016,w,1.721,0x36472a)
      return
    }
    if(i%2===0)return
    if(i===3){
      for(const s of lados){
        m.box(s*.631,base+.934,.048,1.257,2.669,.161,hierro,M.metal)
        paño(m,s*.631,base+1.179,.136,1.112,2.024,oscuro,M.metal)
        if(detalle)m.box(s*.182,base+1.116,.197,.183,.053,.138,crema,M.metal)
      }
      return
    }
    for(const lado of lados){
      const u=(i===1?.71:-.71)+lado*1.059,y=alto-1.189
      paño(m,u,y,.035,1.953,.937,oscuro,M.metal)
      paño(m,u,y,.049,1.778,.798,0xb8b8b2,M.shutter)
      if(detalle)for(let k=-1;k<=1;k++)m.box(u,y+.19*k,.102,1.927,.037,.089,hierro,M.metal)
    }
    const u=i===1?-2.024:2.024
    m.box(u,base+.976,.029,1.035,2.711,.096,oscuro,M.metal)
    paño(m,u,base+1.192,.087,.871,2.045,hierro,M.shutter)
    m.box(u-.309,base+1.164,.137,.179,.048,.083,crema,M.metal)
  },alto,0xbc805e)
}
