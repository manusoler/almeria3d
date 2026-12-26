import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'

const cal=0xfffaee,moldura=0xe6cfab,arena=0xc3a17c,metal=0xa28561,negro=0x262524
const colores=[0xf1b51f,0x53883e,0x225498,0x9b6242,0xce9534,0x344653]

function maleta(m,x,h,k){
  const y=.264,w=h*.336,c=colores[k%colores.length],asa=k%3===0?.332:.166
  m.loft([[y,w-.041,.051,x,.208],[y+.044,w,.119,x,.208],
    [y+h-.048,w,.119,x,.208],[y+h,w-.041,.059,x,.208]],c,M.leather,10)
  for(const s of [-1,1]){
    const a=x+s*w*.616
    m.tube([a,y-.05,.159],[a,y-.05,.245],.056,.056,negro,M.rubber,6)
    m.box(x+s*.077,y+h+asa/2-.022,.179,.018,asa+.055,.02,0xc0bdb4,M.chrome)
    m.box(x+s*w*.489,y+h/2,.305,.021,h-.144,.02,negro,M.leather)
  }
  m.box(x,y+h+asa,.18,.194,.038,.049,negro,M.rubber)
  paño(m,x,y+h-.156,.331,.074,.032,metal,M.metal)
}

// Los dos escaparates rectos alternan con tres arcos rebajados.
// La clave y las jambas sobresalen de las maletas de exposición.
export function huecoCarlos(m,x,w,h,k,detalle){
  const r=w/2-.098,arco=k%2===0,puerta=k===2,y=h-(arco?.219:0)
  const punto=(a,d,z)=>[x+r*a,y+d+(arco?.184*(1-a*a):0),z]
  const n=arco?(detalle?12:5):1
  for(let i=0;i<n;i++){
    const a=i*2/n-1,b=a+2/n
    m.quad(punto(a,-.008,.357),punto(b,-.008,.357),punto(b,.184,.357),punto(a,.184,.357),moldura,M.marble)
    m.quad(punto(a,0,.066),punto(b,0,.066),punto(b,0,.357),punto(a,0,.357),arena,M.marble)
    if(detalle)m.quad(punto(a,.062,.371),punto(b,.062,.371),punto(b,.09,.371),punto(a,.09,.371),arena)
  }
  for(const s of [-1,1]){
    const u=x+s*(r+.048)
    m.box(u,y*.5+.091,.18,.096,y+.194,.372,moldura,M.marble)
    if(detalle)m.box(u,y*.5+.049,.368,.033,y+.082,.034,arena,M.marble)
  }
  const recorte=k<2?.04:.417
  paño(m,x,h/2,.048,2*r,h,puerta?0x90867a:0xbbbeb9,M.showcase,[recorte,.509,recorte+.536,.744])
  if(!puerta)m.box(x,.058,.176,2*r,.214,.389,moldura,M.marble)
  if(!detalle)return
  paño(m,x,y-.102,.127,1.682*r,.031,cal,M.lamp)
  if(puerta){
    m.box(x,y-.385,.107,2*r,.045,.086,negro,M.metal)
    for(const s of [-1,1]){
      m.box(x+s*r*.631,y*.5-.183,.091,.052,y-.349,.073,cal,M.chrome)
      m.box(x+s*r*.739,1.12,.152,.04,.647,.096,cal,M.chrome)
    }
  }else{
    for(let i=0;i<3;i++)maleta(m,x+(i-1)*r*.603,.511+.129*((i+k)%3),(k<2?0:2)+i%2)
    for(let i=0;i<2;i++){
      const v=1.419+i*.525
      m.box(x,v,.166,1.874*r,.036,.269,negro,M.metal)
      for(let j=0;j<3;j++){
        const u=x+(j-1)*r*.593
        m.box(u,v+.153,.188,.35,.271,.161,colores[(k+3*i+j+1)%6],M.leather)
        for(const s of [-1,1])m.box(u+s*.087,v+.293,.185,.022,.159,.027,negro,M.leather)
        m.box(u,v+.367,.185,.184,.023,.025,negro,M.leather)
      }
    }
  }
}

// Letras sueltas de perfil redondo sobre el revoco, sin caja.
function rotulo(m,y){
  const trazo=(x,v,u,d)=>m.tube([x,y+v,.123],[u,y+d,.123],.022,.022,metal,M.metal,6,false)
  const curva=(x,v,r,a,b,n)=>{
    for(let j=0;j<n;j++){
      const u=a+(b-a)*j/n,t=a+(b-a)*(j+1)/n
      trazo(x+Math.cos(u)*r,v+Math.sin(u)*r,x+Math.cos(t)*r,v+Math.sin(t)*r)
    }
  }
  const pi=Math.PI
  curva(-.855,0,.177,.225*pi,1.775*pi,12)
  curva(-.438,0,.177,0,2*pi,16)
  trazo(-.261,-.174,-.261,.186)
  trazo(-.136,-.174,-.136,.186)
  curva(.021,.017,.155,pi*.422,pi,5)
  trazo(.131,-.174,.131,.362)
  curva(.441,0,.177,0,2*pi,16)
  curva(.839,.089,.089,.143*pi,1.5*pi,8)
  curva(.839,-.089,.089,-.869*pi,.5*pi,8)
}

export function bolsosCarlos(m,t,w,h,detalle){
  const dintel=h-1.228
  paño(m,0,h*.5-.216,.015,w,h+.432,cal)
  const d=[-.5,-.324,-.1,.1,.324,.5]
  for(let k=0;k<5;k++)huecoCarlos(m,(d[k]+d[k+1])*w/2,(d[k+1]-d[k])*w,dintel,k,detalle)
  for(const v of [.33,.765])paño(m,0,h-v,.049,w,.023,arena)
  letters(m,'BOLSOS',[-.237,h-.202,.103],[1,0],.672,.19,metal)
  if(detalle)rotulo(m,h-.576)
  else letters(m,'CARLOS',[0,h-.614,.118],[1,0],2.614,.673,0x715642)
  letters(m,'12',[w*.122,h-.916,.111],[1,0],.236,.193,negro)
  return true
}
