import { M } from './mesh.js'
import { TAU } from './math.js'
import { letters } from './lettering.js'
import { aEscala, edificio } from './fincas.js'
import { contorno, cuarterones, frente, maceta, paño, reja, volumen } from './levante-arquitectura.js'
import { forecourt } from './forecourt.js'
import { paving, surface } from './suelo.js'
import { mata } from './levante-jardin.js'

const enlucido=0xffeed3,marfil=0xfff8e9,sillar=0xefd7bc,almendra=0xd6b896,metal=0x403531
const madera=0x72442c,cristal=0x29414a,travertino=0xe6d4b8,fondoDorado=0xebcb90,trabado=0xecd0b1

// Balconada de cerrajería con montantes dobles y pequeños rombos.
function balcon(m,x,y,w,d,detalle){
  m.box(x,y-.131,d/2,w,.222,d,marfil,M.marble)
  m.box(x,y-.263,d*.427,w-.053,.099,d*.832,sillar,M.plaster)
  for(const s of [-1,1]){
    const u=x+s*(w/2-.078)
    m.box(u,y+.453,d/2,.045,.953,.044,metal,M.metal)
    for(const dy of [.129,.911])m.box(u,y+dy,d/2,.048,.045,d-.051,metal,M.metal)
    if(detalle)m.box(x+s*w*.351,y-.389,d*.29,.194,.36,d*.546,almendra,M.ashlar)
  }
  const n=Math.max(2,Math.round(w/.65)),paso=(w-.137)/n
  for(const alto of [.146,.493,.885])m.box(x,y+alto,d-.052,w-.105,.044,.055,metal,M.metal)
  for(let i=0;i<=n;i++){
    const u=x+(i-n/2)*paso
    m.box(u,y+.451,d-.05,.037,.937,.041,metal,M.metal)
    if(!detalle || i===n)continue
    for(const k of [-1,1]){
      const v=d-.032,b=u+paso*.5
      m.tube([u,y+.499,v],[b,y+.506+k*.314,v],.019,.018,metal,M.metal,4,false)
      m.tube([u+paso,y+.499,v],[b,y+.506+k*.314,v],.019,.018,metal,M.metal,4,false)
    }
    m.ellipsoid(u+paso*.5,y+.506,d,.044,.069,.037,almendra,M.metal,6,3)
  }
}

function penacho(m,x,y){
  for(const k of [-1,1]){
    m.box(x+k*.5,y+.083,.167,1.121,.089,.222,sillar,M.ashlar)
    const p=t=>[x+k*(.167+.504*t),y+.096+.134*Math.sin(Math.PI*t),.243]
    for(let i=0;i<5;i++)m.tube(p(i/5),p((i+1)/5),.041,.039,sillar,M.marble,6)
    m.ellipsoid(x+k*.133,y+.307,.196,.134,.116,.093,sillar,M.marble,6,3)
  }
  m.ellipsoid(x,y+.246,.18,.144,.226,.139,marfil,M.marble,8,4)
  m.post(x,y+.414,.182,.199,.124,sillar,M.marble,7,.011)
}

function hueco(m,x,y,w,h,detalle,puerta=false,abierto=false){
  const j=.136
  m.box(x,y+h/2,.048,w+.243,h+.261,.148,sillar,M.ashlar)
  if(puerta)cuarterones(m,x,y,.148,w,h,madera,detalle)
  else{
    m.box(x,y+h/2,.109,w,h,.091,cristal,M.window)
    m.box(x,y+h/2,.168,.061,h,.063,marfil,M.plaster)
    m.box(x,y+h*.68,.161,w,.061,.055,marfil,M.plaster)
  }
  m.box(x,y+h+.129,.137,w+.469,.111,.227,marfil,M.marble)
  m.box(x,y-.033,.139,w+.328,.133,.244,marfil,M.marble)
  for(const sign of [-1,1]){
    m.box(x+sign*(w+j)*.5,y+h/2,.136,j,h+.03,.149,marfil,M.ashlar)
    if(puerta || !detalle)continue
    const ancho=abierto?w*.248:w*.384,u=x+sign*(w-ancho)*.498
    m.box(u,y+h/2,.196,ancho,h,.082,0xd1d2c0,M.plaster)
    for(let i=0;i<11;i++)m.box(u,y+(i+.72)*h/11.38,.238,ancho-.049,.052,.041,marfil,M.plaster)
  }
}

function cruz(m,b,city,detalle,frente,s){
  const alto=b.height,entablamento=4.429,azotea=8.71
  return volumen(m,b,city,enlucido,({w,i,base,wall})=>{
    wall()
    m.box(0,azotea*s-.069,.085,w+.111,.208,.214,marfil,M.marble)
    m.box(0,entablamento*s-.129,.067,w,.274,.192,sillar,M.ashlar)
    m.box(0,base+.176,.049,w,.476,.16,almendra,M.ashlar)
    if(i===frente){
      aEscala(m,0,0,0,s,()=>{
        const ancho=16.253
        // El ático se eleva sólo en la crujía del parque. El patio y
        // las habitaciones laterales conservan el perfil de dos plantas.
        m.box(0,(azotea+alto/s)*.5,-2.628,ancho-.074,alto/s-azotea,5.263,enlucido,M.plaster)
        m.box(0,alto/s,-2.629,ancho+.169,.199,5.637,marfil,M.marble)
        for(const y of [azotea-.396,alto/s-.267,alto/s-.14])
          m.box(0,y,.144,ancho+.104,.126,.301,sillar,M.ashlar)
        for(const sign of [-1,1]){
          const x=sign*(ancho/2-.316)
          m.box(x,alto/s*.5,.135,.441,alto/s-.374,.286,marfil,M.ashlar)
          for(let j=0;j<8;j++)m.box(x,.512+j*.469,.155,.517,.433,.376,sillar,M.ashlar)
        }
        for(let i=-2;i<=2;i++){
          const x=i*3.018,puerta=i%2===0
          const y=puerta?base/s+.017:1.101
          hueco(m,x,y,i===0?2.104:1.575,3.664-y,detalle,puerta)
          if(!puerta && detalle)reja(m,x,y+1.238,.326,1.583,2.483)
          hueco(m,x,entablamento+.061,1.57,2.911,detalle,false,i===1 || i===-2)
          if(Math.abs(i)<2){
            hueco(m,x,azotea+.367,1.544,2.161,detalle,false,!!i)
            if(detalle)penacho(m,x,azotea+2.688)
          }
        }
        balcon(m,0,entablamento,8.336,.859,detalle)
        for(const sign of [-1,1]){
          balcon(m,sign*6.034,entablamento,2.275,.682,detalle)
          if(detalle)maceta(m,sign*6.296,entablamento-.006,.409,.143,0xdd4e4e)
        }
        m.box(0,3.671,.357,2.438,.409,.16,marfil,M.marble)
        letters(m,'CRUZ ROJA',[0,3.663,.45],[1,0],2.152,.26,0x842f2c)
      })
    }else if(w>7){
      const n=city.survey && w>20?6:Math.max(1,Math.floor(w/(3.607*s)))
      for(let j=0;j<n;j++){
        const x=w*((j+.5)/n-.5)
        aEscala(m,x,0,0,s,()=>{
          hueco(m,0,5.147,1.522,2.389,detalle,false,j%3===0)
          if(detalle && j===1){
            hueco(m,0,1.406,1.377,1.819,false)
            reja(m,0,2.312,.219,1.393,1.833,metal)
          }
        })
      }
    }
  },azotea*s,0xcc9e81)
}

function dintel(m,w,detalle){
  const fondo=0xc5a773,negro=0x272317
  m.box(0,4.319,.144,w,1.287,.278,fondo,M.metal)
  for(const y of [3.691,4.939])m.box(0,y,.284,w,.071,.074,0x8c704a,M.metal)
  letters(m,'PUERTA DE ALMERÍA',[-.463,4.318,.291],[1,0],w-1.621,.921,negro)
  const x=w/2-.653
  paño(m,x,4.311,.296,1.039,1.061,negro)
  if(detalle)for(let i=0;i<14;i++){
    const p=(j,r)=>[x+Math.sin(j*TAU/14)*r,4.349+Math.cos(j*TAU/14)*r,.316]
    m.tube(p(i,.229),p(i+.5,.43),.022,.014,marfil,M.marble,4,false)
    m.tube(p(i+1,.229),p(i+.5,.43),.022,.014,marfil,M.marble,4,false)
    m.tube(p(i,.171),p(i+1,.171),.033,.034,fondo,M.metal,5,false)
  }
}

function centroInterpretacion(m,detalle,base){
  const w=11.097,puerta=3.196,dorado=0x8d7043
  m.box(0,1.541,.036,w,4.363,.143,0xf6e3c9,M.ashlar)
  m.box(puerta,1.811,.171,1.918,3.678,.197,0x251d1a,M.rubber)
  m.box(puerta,3.262,.283,1.844,.763,.083,dorado,M.metal)
  for(const lado of [-1,1]){
    const x=puerta+lado*.481
    m.box(x,1.386,.271,.857,2.809,.044,0x253938,M.glass)
    m.box(puerta+lado*.932,1.594,.275,.093,3.996,.172,dorado,M.metal)
    m.box(x-lado*.361,1.387,.352,.027,.663,.041,0xecc285,M.metal)
  }
  m.box(puerta,base+.043,.317,2.019,.113,.568,travertino,M.marble)
  m.box(1.233,2.954,.143,1.65,.589,.139,marfil,M.marble)
  m.box(.623,2.955,.218,.44,.471,.051,0x38785d,M.plaster)
  letters(m,'ALMERÍA',[1.441,2.948,.218],[1,0],1.017,.18,0x344c46)
  m.box(4.901,1.68,.125,1.111,3.89,.084,0x553826,M.rubber)
  if(detalle){
    for(let i=0;i<7;i++)m.box(4.435+.154*i,1.681,.214,.047,3.845,.086,fondoDorado,M.metal)
    for(let i=0;i<6;i++)m.box(puerta,3.003+i*.111,.342,1.828,.027,.025,0xdabc87,M.metal)
    m.box(4.284,2.184,.344,.285,.258,.047,0xe9ddd2,M.marble)
    letters(m,'62',[4.284,2.178,.371],[1,0],.227,.153,0x36544c)
  }
  dintel(m,w,detalle)
  for(const y of [5.016,5.341,5.744])m.box(0,y,.181,w,.045,.042,dorado,M.metal)
  for(let i=-3;i<=3;i++)m.box(i*1.777,5.351,.177,.042,.802,.042,dorado,M.metal)
}

function puertaAlmeria(m,b,city,detalle,portal,s){
  const {x,z}=frente(contorno(b),portal)
  const cota=city.survey?city.land.base(x,z)-city.land.base(b.cx,b.cz)+.079:0
  const nivel=cota+4.968*s,n=Math.max(1,Math.round((b.height-nivel)/3.027))
  const planta=(b.height-nivel)/n
  return volumen(m,b,city,0xf6edd8,({i,w,base,wall})=>{
    wall()
    if(i===portal)aEscala(m,0,cota,0,s,()=>centroInterpretacion(m,detalle,city.survey?0:base/s))
    else m.box(0,nivel*.416,.033,w,nivel*1.155,.124,sillar,M.ashlar)
    m.box(0,b.height-.083,.025,w,.189,.114,marfil,M.marble)
    if(w<2.391 || city.survey && [12,14,15,16,17].includes(i))return
    const modulos=Math.max(1,Math.floor(w/2.783))
    for(let k=0;k<n;k++){
      const y=nivel+(k+.5)*planta
      m.box(0,y-planta*.471,.049,w,.093,.132,0xe2d5bf,M.plaster)
      for(let j=0;j<modulos;j++){
        const u=(j+.5-modulos*.5)*w/modulos,t=w/modulos*.631
        m.box(u,y,.073,t,planta*.547,.131,cristal,M.window)
        m.box(u,y+.037,.139,.054,planta*.543,.053,marfil,M.metal)
        const persiana=(j+3*k)%4
        if(persiana){
          const alto=planta*(persiana===2?.531:.146)
          m.box(u,y+planta*.268-alto*.5,.171,t+.013,alto,.087,marfil,M.plaster)
        }
        if(i===portal && j===0){
          m.box(u,y-.976,.454,t+.424,.161,1.018,sillar,M.marble)
          m.box(u,y-.236,.923,t+.415,.078,.068,metal,M.metal)
          if(detalle)reja(m,u,y-.578,.914,t+.371,.664,metal)
        }
      }
    }
  })
}

// El relieve de la parcela está por encima de la rasante del Parque.
// La escalera resuelve ese desnivel sin modificar la acera ni el carril.
function accesoEnclave(s){
  const {m,h,city,rect,p,a,y,rng}=s
  const inicio=.819,fin=6.126,u=3.198,w=5.978
  const cota=.079,bajo=h(u,fin)-.055
  const n=Math.max(1,Math.ceil((cota-bajo)/.166)),huella=(fin-inicio)/n
  const suelo=[[-12.741,.08],[-8.756,.08],[-7.816,-1.126],[-5.296,-1.126],
    [5.569,-.03],[6.243,-6.324],[17.263,-6.324],[17.126,7.489],[-12.741,7.439]]
  paving(s,suelo,0xe5d6c3,M.tile,.014,3.664,[],1.046)
  surface(s,suelo,.014)
  for(let i=0;i<=n;i++){
    const d=i?huella:inicio,v=i?inicio+(i-.5)*d:d*.5
    const t=cota+(bajo-cota)*i/n
    m.box(u,t-.746,v,w,1.492,d+.012,i%2?sillar:trabado,M.ashlar)
    m.box(u,t-.019,v+d/2,w+.014,.049,.051,marfil,M.marble)
    city.addStep(...p(u,v),w,d+.014,a,y+t)
  }
  for(const sign of [-1,1]){
    const x=u+sign*(w*.5+.121)
    for(let i=0;i<5;i++){
      const z=inicio+(fin-inicio)*i/4,k=cota+(bajo-cota)*i/4
      m.box(x,k+.379,z,.059,1.211,.062,metal,M.metal)
    }
    m.tube([x,cota+.981,inicio],[x,bajo+.981,fin],.045,.046,metal,M.metal,7)
    rect(x,(fin+inicio)/2,.083,fin-inicio,1.239)
    for(let j=0;j<3;j++){
      const u=x+sign*1.526,z=1.214+1.548*j,t=h(u,z)+.839
      m.box(u,t-.764,z,2.684,1.526,1.486,sillar,M.ashlar)
      m.box(u,t+.036,z,2.386,.084,1.233,0x866343,M.dirt)
      rect(u,z,2.723,1.485,.881)
      for(let k=0;k<4;k++)mata(m,u+.574*(k-1.5),t+.127,z+.167*Math.sin(k),.409+rng()*.184,j%2?0xdf5691:0xffcd48,rng)
    }
  }
}

export function parqueSalmeron(world){
  const {city}=world
  edificio(city,{barrio:'Casco histórico',key:'CruzRoja',nombre:'Sede de la Cruz Roja',
    descripcion:'Cruz Roja · fachada del Parque',dibuja:cruz,ancho:16.253,alto:12.388,hora:15.318,
    real:[-540.69,323.44,0,[-7.093,18.465,-.215]],local:[-532.86,308.57,3,[-4.62,12.3,-.137]]})
  const b=edificio(city,{barrio:'Casco histórico',key:'PuertaAlmeria',nombre:'Enclave Arqueológico Puerta de Almería',
    descripcion:'Puerta de Almería · enclave arqueológico',dibuja:puertaAlmeria,ancho:11.097,hora:15.346,portalPropio:true,
    real:[-523.39,324.77,4,[4.352,20.412,-.232,-.713]],local:[-523.34,313.85,3,[4.76,18.03,-.122,-1.436]]})
  if(city.survey && b){
    const {x,z,yaw}=frente(contorno(b),4)
    forecourt(world,[x,z,yaw],accesoEnclave,23,271)
  }
}
