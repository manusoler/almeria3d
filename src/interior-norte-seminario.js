import { M } from './mesh.js'
import { pose } from './math.js'
import { forecourt } from './forecourt.js'
import { contorno, frente, libre, parcela, reja, volumen } from './levante-arquitectura.js'
import { cruz, tejado } from './portadas.js'
import { ventana } from './ventanas.js'
import { panel } from './viviendas.js'
import { letters } from './lettering.js'
import { settleGarden } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const revoco=0xe6cfb8,marfil=0xf5ecd9,piedra=0xc9ae92,albero=0xc78766
const forja=0x424743,vidrio=0x39464d,sombra=0x5d4940
const alero=10.286,ancho=51.29,fondo=39

function hueco(m,x,y,h,c,detalle,barrotes=false){
  panel(m,x,y-h*.5-.147,.033,1.926,h+.298,c,M.plaster)
  ventana(m,x,y,.048,1.519,h,0x684d41,vidrio,detalle,2,true)
  if(barrotes && detalle)reja(m,x,y,.226,1.641,h+.091,forja)
  m.box(x,y-h*.5-.08,.074,1.913,.118,.275,albero,M.marble)
}

function fachada(m,w,base,principal,detalle){
  m.box(0,alero-.164,.097,w,.236,.373,piedra,M.marble)
  m.box(0,alero-.031,.139,w,.132,.552,marfil,M.marble)
  m.box(0,6.936,.032,w,.135,.178,piedra,M.marble)
  panel(m,0,base-1.024,.016,w,1.649,piedra,M.ashlar,[0,0,w/4,.47])
  const nivel=Math.min(.99,base)
  const ventanaAlta=(x,j)=>{
    hueco(m,x,nivel+1.942,1.723,marfil,detalle,principal)
    hueco(m,x,5.121,2.411,marfil,detalle)
    hueco(m,x,8.448,1.449,j%2?revoco:0xe2c7af,detalle)
  }
  if(!principal){
    const n=Math.floor(w/4.269)
    for(let i=0;i<n;i++)ventanaAlta(w*((i+.5)/n-.5),i)
    return
  }
  // Dos cuerpos simétricos con cinco ejes de ventanas, balconada corrida
  // y persianas de madera. El pórtico central da a la carretera de Níjar.
  for(const s of [-1,1]){
    const centro=s*15.596
    for(let j=0;j<5;j++)ventanaAlta(centro+(j-2)*3.889,j)
    m.box(centro,3.813,.315,18.447,.127,.796,marfil,M.marble)
    if(detalle){
      reja(m,centro,4.316,.686,18.349,.941,forja)
      for(const x of [centro-9.171,centro+9.171]){
        m.box(x,4.775,.376,.036,.055,.628,forja,M.metal)
      }
      const tubo=centro+1.993*s
      m.post(tubo,nivel-.513,.217,alero-nivel+.227,.059,forja,M.metal,6)
      m.box(s*6.574,8.514,.143,.841,1.068,.217,marfil,M.marble)
      cruz(m,s*6.574,8.188,.264,.631,albero)
    }else m.box(centro,4.771,.696,18.369,.068,.039,forja,M.metal)
  }
  panel(m,0,0,.027,10.869,alero-.266,0xc8ae96,M.plaster)
  for(const s of [-1,1]){
    hueco(m,3.472*s,5.213,1.831,marfil,detalle)
    hueco(m,3.472*s,1.897,1.573,piedra,detalle,true)
  }
  hueco(m,0,5.101,2.669,marfil,detalle)
  m.box(0,1.575,.076,3.236,3.199,.178,piedra,M.marble)
  panel(m,0,-.116,.174,2.663,3.033,sombra,M.iroko)
  if(detalle){
    for(const s of [-1,1]){
      panel(m,s*.649,.561,.191,1.139,2.063,vidrio,M.window)
      for(let j=1;j<=4;j++)panel(m,s*.649,.561+j*.428,.224,1.193,.043,sombra,M.iroko)
      m.box(s*.118,1.253,.269,.047,.473,.081,0xc5ac69,M.metal)
    }
  }
  m.box(0,3.59,1.031,10.72,.277,2.467,marfil,M.marble)
  m.box(0,3.328,2.016,10.379,.374,.298,piedra,M.marble)
  if(detalle){
    reja(m,0,4.204,2.156,10.595,.948,forja)
    letters(m,'SEMINARIO DIOCESANO',[0,3.328,2.181],[1,0],6.639,.296,0x594434)
  }
  // La terraza retranqueada queda entre las dos cubiertas de teja.
  panel(m,0,7.764,.067,10.492,2.246,0x80614e)
  for(let i=-1;i<=1;i++)ventana(m,3.37*i,8.702,.089,2.197,1.621,sombra,vidrio,detalle)
  for(let i=0;i<5;i++)m.box((i-2)*2.527,8.86,1.443,.098,2.474,.102,marfil,M.metal)
  for(let i=0;i<=11;i++)m.box((i-5.5)*.923,10.102,.847,.162,.102,1.834,marfil,M.metal)
  m.box(0,10.048,1.467,10.474,.119,.122,marfil,M.metal)
  m.box(0,7.311,.796,10.799,.911,1.584,revoco,M.plaster)
  m.box(0,7.813,.803,10.966,.126,1.642,marfil,M.marble)
  for(const s of [-1,1]){
    tejado(m,s*15.596,alero,-19.576,20.837,40.076,1.592,false,0xc07554)
    if(detalle)for(let j=0;j<64;j++){
      const x=(j-31.5)*.319
      m.tube([s*15.596+x,alero+.026,.448],[s*15.596+x*.736,alero+.452,-2.253],.071,.058,
        j%3===0?0xd89669:0xb56748,M.plaster,5,false)
    }
  }
}

function seminario(m,b,city,detalle){
  const f=frente(contorno(b),3)
  const y=city.land.base(f.x,f.z)-city.land.base(b.cx,b.cz)
  return volumen(m,b,city,revoco,({i,w,base,wall})=>{
    wall()
    if(w>6)m.at(pose(0,y,0),()=>fachada(m,w,base-y,i===3,detalle))
  },alero+y,0xca9d75)
}

function edificioLocal({m,rect,h}){
  rect(0,-fondo/2,ancho,fondo,alero)
  m.box(0,alero/2-1,-fondo/2,ancho,alero+2,fondo,revoco,M.plaster)
  fachada(m,ancho,0,true,true)
  for(const s of [-1,1])m.at(pose(s*ancho/2,0,-fondo/2,-s*Math.PI/2),()=>{
    fachada(m,fondo,h(s*ancho/2,-fondo/2),false,true)
  })
  m.at(pose(0,0,-fondo,Math.PI),()=>fachada(m,ancho,h(0,-fondo),false,true))
}

function portada(site){
  const {m,city,h,p,a,rect,tree,patch}=site
  if(!city.survey)edificioLocal(site)
  for(const u of [-4.855,-1.924,1.924,4.855]){
    const bajo=h(u,1.877)-.164
    m.post(u,bajo,1.877,3.294-bajo,.179,marfil,M.marble,10,.149)
    for(const y of [bajo+.345,3.166])m.box(u,y,1.877,.491,.39,.513,piedra,M.marble)
    rect(u,1.877,.49,.517,3.519)
  }
  patch(0,2.083,10.657,4.176,0xd4c0a3,M.tile)
  const giro=city.survey?.149:0
  const pt=u=>[u,city.survey?5.822+u*.15:9.188]
  for(const s of [-1,1]){
    const n=city.survey&&s<0?3:4
    for(let i=0;i<=n;i++){
      const u=s*(2.492+5.643*i),v=pt(u)[1]
      const y=h(u,v)
      m.box(u,y+1.512,v,.609,3.411,.602,marfil,M.marble)
      for(let j=0;j<7;j++)m.box(u,y+.604+j*.419,v,.679,.092,.68,piedra,M.marble)
      m.box(u,y+3.156,v,.868,.178,.831,marfil,M.marble)
      m.post(u,y+3.211,v,.641,.231,marfil,M.marble,8,.058)
      rect(u,v,.657,.659,3.697)
      if(i===n)continue
      const medio=u+s*2.8215,z=pt(medio)[1],base=h(medio,z)
      m.at(pose(medio,base,z,giro),()=>{
        m.box(0,.153,0,5.326,.845,.395,0xb6a48b,M.ashlar)
        m.box(0,.568,0,5.39,.093,.426,marfil,M.marble)
        reja(m,0,1.553,0,5.24,1.886,forja)
      })
      rect(medio,z,5.339,.413,2.576,giro)
    }
    // Los dos portones quedan recogidos contra las rejas.
    const [u,v]=pt(3.964*s)
    m.at(pose(u,h(u,v),v,giro),()=>{
      reja(m,0,1.458,-.362,2.276,2.803,forja)
      for(const y of [.425,1.821,2.668])m.box(0,y,-.379,2.341,.124,.086,forja,M.metal)
    })
    if(!city.survey || s>0)tree(22.248*s,4.213,'palm',9.637)
  }
}

export function sanIndalecio(world){
  const {city}=world,real=city.survey
  const b=real&&parcela(city,1311.86,-695.85,'Seminario Diocesano San Indalecio')
  if(real && !b)return
  if(!real && !libre(city,1348.25,-735.5,52,40,.013))return
  const {x,z,yaw}=real?frente(contorno(b),3):{x:1348,z:-716,yaw:.013}
  if(real)b.modelo=seminario
  const first=city.streetProps.length
  const {p}=forecourt(world,[x,z,yaw],portada,real?36:55,real?237:484)
  settleGarden(city,first)
  vistaBarrio(city,'San Luis',{key:'SanIndalecio',description:'Seminario Diocesano de San Indalecio',
    access:real?p(17.317,12.163):p(13.312,24.158),face:real?p(-2.611,3.713):p(1.619,.063),pitch:real?-.177:-.117,
    carAccess:real?p(37.72,21.06):p(7.28,48.03),hour:15.812})
}
