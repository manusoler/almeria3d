import { flag } from './brisa.js'
import { forecourt, forecourtSteps } from './forecourt.js'
import { letters } from './lettering.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { parasol } from './merenderos.js'
import { solado } from './plazas.js'
import { mesa } from './zapillo-paseo.js'

const rojo=0xd32237,granate=0x932039,marfil=0xfff7df,carbon=0x28313a
const acero=0xb9c0c5,ambar=0xf5ab46,pino=0xce9460,negro=0x192129
const puestos=[
  [-19.6,'PIZZA',0x116360],[-12.6,'LA GRADA',granate],[-5.48,'BOCATAS',0x215580],
  [1.78,'ZUMOS',0xeb633b],[9.04,'AL CARBÓN',carbon],[16.29,'HELADOS',0x278c99]
]

function rueda(m,u,s){
  const llanta=(r,v,d,c,mat=M.metal)=>{
    m.tube([u,.318,s*v],[u,.318,s*(v+d)],r,r,c,mat,13)
  }
  llanta(.329,.846,.221,negro,M.rubber)
  llanta(.227,1.038,.052,acero)
  llanta(.14,1.081,.014,carbon)
  llanta(.067,1.092,.036,acero)
  m.box(u,.717,s*.926,.979,.086,.454,acero,M.metal)
}

function encimera(m,k,color){
  m.box(0,1.204,1.086,3.717,.101,.826,pino,M.iroko)
  for(const s of [-1,1]){
    m.tube([s*1.442,.879,1.078],[s*1.442,1.171,1.418],.021,.021,acero,M.metal,6)
    m.box(s*2.013,1.818,1.127,.543,.792,.064,negro,M.metal)
    for(let i=0;i<5;i++){
      m.box(s*2.013,2.104-i*.139,1.161,i?.343:.447,i?.03:.052,.008,i?marfil:ambar,M.plain)
    }
  }
  // Botellas en dos baldas, luz de trabajo y ventanilla abatible.
  m.box(0,2.414,.767,3.206,.059,.127,0xffedb5,M.lamp)
  for(const y of [1.334,1.869]){
    m.box(-.127,y,-.519,3.174,.054,.364,pino,M.iroko)
    for(let j=0;j<10;j++){
      const c=[0xe9a235,0xcd343d,0x699a73,0x5994aa][(k+j)%4],x=(j-4.9)*.291
      m.post(x,y+.027,-.47,.236,.065,c,M.glass,7)
      m.post(x,y+.263,-.47,.072,.062,c,M.glass,7,.035)
      m.post(x,y+.335,-.47,.031,.034,acero,M.metal,7)
    }
  }
  if(k===3){
    for(let i=0;i<2;i++){
      const x=.656+i*.47
      m.box(x,1.304,1.283,.434,.111,.371,pino,M.iroko)
      for(let j=0;j<3;j++)for(let d=0;d<2;d++)
        m.ellipsoid(x+(j-1)*.134,1.388,1.202+d*.142,.074,.072,.076,i?0xf9cd3a:0xf78229,M.plain,6,4)
    }
  }else{
    m.box(.998,1.435,1.242,.963,.349,.378,0x4c6a71,M.window)
    for(const v of [1.275,1.612])m.box(.998,v,1.246,1,.047,.436,acero,M.metal)
  }
  for(const s of [-1,1]){
    m.post(-.844+s*.116,1.256,1.259,.252,.069,marfil,M.plaster,8,.084)
    m.post(-.844+s*.116,1.357,1.259,.057,.079,color,M.plaster,8)
    m.tube([s*1.692,1.634,1.084],[s*1.692,2.433,2.098],.024,.024,acero,M.metal,6)
  }
}

function remolque({at,m,rect,p,h,a,y,city},u,nombre,c,k){
  const v=-4.781
  const [x,z]=p(u+(k%2?.329:-.456),v+.497)
  city.vendors.push({x,y:y+h(u,v)+.472,z,yaw:a+Math.PI,style:1+k,phase:k*1.719,gait:0,speed:0})
  rect(u,v,4.717,2.197,3.148)
  rect(u,v+1.257,3.696,.495,1.252)
  at(u,v,0,()=>{
    m.floor(0,.012,0,5.096,2.565,0x252229,M.shade)
    m.box(0,.452,0,4.53,.174,1.711,carbon,M.metal)
    for(const s of [-1,1]){
      rueda(m,s*.416,1)
      rueda(m,s*.416,-1)
      for(const d of [-1,1])m.post(s*2.04,-.146,d*.812,.696,.042,acero,M.metal,6)
    }
    m.box(0,.847,1.005,4.736,.698,.132,c,M.metal)
    m.box(0,.847,-1.005,4.736,.698,.132,c,M.metal)
    for(const s of [-1,1]){
      m.box(s*2.311,.847,0,.112,.698,2.14,c,M.metal)
      m.box(0,.887,s*1.08,4.662,.074,.029,marfil,M.metal)
      m.box(s*1.932,.602,-1.077,.215,.121,.043,0xbf301f,M.red)
    }
    m.box(0,1.858,-1.013,4.729,1.379,.101,carbon,M.metal)
    m.box(0,2.684,0,4.744,.354,2.157,c,M.metal)
    m.box(0,2.878,0,4.808,.117,2.238,marfil,M.metal)
    for(const s of [-1,1]){
      m.box(s*2.033,1.855,.032,.646,1.348,2.079,c,M.metal)
      m.box(s*2.36,1.64,.073,.042,1.894,1.283,marfil,M.metal)
      m.box(s*2.389,1.878,.075,.031,.839,.937,0x395362,M.window)
      m.box(s*2.399,1.117,.322,.042,.058,.232,carbon,M.metal)
      for(const z of [-1.063,1.063])m.box(s*2.359,1.693,z,.045,2.374,.043,acero,M.metal)
    }
    // El panel de letras queda sobre el toldo, visible desde el sendero.
    m.box(0,3.109,.832,3.919,.78,.208,c,M.metal)
    letters(m,nombre,[0,3.133,.944],[1,0],3.511,.57,marfil,null,M.backlit)
    for(let j=0;j<13;j++){
      const l=-1.935+j*.298,r=l+.299,d=j%2?marfil:c
      const a=[l,2.752,1.057],b=[r,2.752,1.057],canto=[r,2.416,2.273],frente=[l,2.416,2.273]
      m.quad(a,b,canto,frente,d,M.cloth)
      m.quad(frente,canto,b,a,d,M.cloth)
      m.box((l+r)*.5,2.34,2.27,.298,.17,.041,d,M.cloth)
    }
  })
}

function arco({m,prop,at},x){
  const v=.923
  for(const s of [-1,1]){
    const z=v+s*3.048
    prop(x,z,.146,4.713)
    at(x,z,0,()=>{
      m.post(0,-.153,0,4.802,.077,acero,M.metal,9)
      m.post(0,0,0,.412,.341,carbon,M.rubber,9)
      m.box(0,1.697,0,.315,2.724,.316,rojo,M.cloth)
      for(let k=0;k<4;k++)m.box(0,.77+k*.622,0,.329,.197,.329,marfil,M.cloth)
      flag(m,.069,4.565,0,1.093,.622,[rojo,marfil,rojo])
    })
  }
  at(x,v,0,()=>{
    m.box(0,3.52,0,.357,.887,6.451,rojo,M.metal)
    for(const s of [-1,1])letters(m,'FONDO NORTE',[s*.19,3.53,0],[0,-s],5.442,.677,marfil)
  })
}

// Los puestos y los postes se apoyan de uno en uno en la pendiente.
// Se puede atravesar la terraza sin pasar por detrás de las caravanas.
export function* previaEstadio(world){
  const origen=world.city.survey?[2582.5,-131.4,.267]:[2581.8,-129.77,.267]
  let seat
  const site=yield* forecourtSteps(world,origen,function*(site){
    const {m,h,prop}=site
    solado(site,[[-23.751,-6.322],[21.228,-6.322],[24.631,-2.116],[24.631,4.512],
      [-23.751,4.512]],0xddcdb3,M.paving,-.018,3.431)
    for(const [k,puesto] of puestos.entries()){
      remolque(site,...puesto,k)
      if(k%2)yield
    }
    arco(site,22.017)
    for(const [k,u] of [-18.868,-13.126,-7.384,-1.642,4.1,9.842,15.584].entries()){
      const c=k%2?rojo:granate
      const mesaDelante=mesa(site,u,1.147,c,k===4?0:k+1,'zumo')
      if(mesaDelante)seat=mesaDelante
      if(k%2===0){
        const pie=u+1.604
        parasol(m,pie,h(pie,1.147),1.147,2.075,3.636,rojo)
        prop(pie,1.147,.096,3.437)
      }
    }
  },31,244)
  yield
  forecourt(world,origen,site=>{
    for(const [k,[u,,color]] of puestos.entries())site.at(u,-4.781,0,()=>encimera(site.m,k,color))
  },25,83)
  return {p:site.p,seat}
}
