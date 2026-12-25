import { M, tint } from './mesh.js'
import { bounds, offset, pose } from './math.js'
import { guitar, rosette } from './guitarra.js'
import { forecourt } from './forecourt.js'
import { pergola } from './plazas.js'
import { paving, ribbon, surface } from './suelo.js'
import { letters } from './lettering.js'
import { arco, contorno, cuarterones, frente, libre, maceta, paño, parcela, reja, volumen } from './levante-arquitectura.js'
import { buganvilla, naranjo } from './levante-jardin.js'
import { vistaBarrio } from './vistas-barrio.js'

const cal=0xfffaeb,piedra=0xe6cc9a,azul=0x185088,nogal=0x834326,forja=0x243341

function azulejo(m,x,y,w,detail){
  paño(m,x,y+.55,.009,w,1.52,azul,M.porcelain,[0,0,w/1.26,1.2])
  paño(m,x,y+1.35,.014,w,.091,0xf2eee3)
  m.box(x,y+1.444,.024,w,.109,.063,azul,M.marble)
  if(!detail)return
  const n=Math.floor(w/.183)
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    m.quad([u,y+1.29,.018],[u+.074,y+1.35,.018],[u,y+1.41,.018],[u-.074,y+1.35,.018],i%3?azul:0xc07d3c)
    paño(m,u,y+.618,.013,.008,1.342,0x437aa7)
  }
  for(let i=0;i<=7;i++)paño(m,x,y+i*.18,.015,w,.006,0x5386ac)
}

// Las vitrinas y el portal se retranquean en la crujía baja. El cristal se
// sugiere con reflejos laterales dejando a la vista las piezas de madera.
function vitrina(m,x,y,detail,bare){
  const fondo=0x71442d
  m.at(pose(x,y,0),()=>{
    paño(m,0,.789,-.451,1.292,1.623,0x382a26)
    for(const s of [-1,1]){
      m.box(s*.608,.773,-.185,.08,1.6,.588,fondo,M.iroko)
      m.box(s*.695,.779,.075,.121,1.742,.142,piedra,M.ashlar)
      m.box(0,.777+s*.81,.066,1.57,.156,.198,cal,M.marble)
    }
    m.box(0,.136,-.168,1.181,.244,.546,nogal,M.iroko)
    m.box(0,1.492,-.178,1.181,.125,.489,piedra,M.plaster)
    if(!detail){
      paño(m,0,.772,.023,1.191,1.47,0x597782,M.glass)
      return
    }
    m.box(0,1.426,-.23,.979,.021,.111,0xffd697,M.lamp)
    // Tapa en el primer hueco y guitarra acabada en el segundo.
    m.at(pose(0,bare?.564:.326,-.162,bare?-.19:.17,0,bare?-.174:0),()=>{
      guitar(m,{bare,top:bare?0xffdda2:0xffbe5b,strings:false})
    })
    for(const s of [-1,1]){
      m.box(s*.518,.823,.055,.038,1.38,.048,forja,M.metal)
      m.box(s*.477,.813,-.389,.042,1.186,.066,nogal,M.iroko)
      m.box(s*.304,.116,.113,.039,.037,.039,0xdbbc80,M.metal)
    }
    if(bare){
      for(const s of [-1,1]){
        m.at(pose(s*.317,.859,-.204,0,0,-s*.079),()=>{
          m.box(0,0,0,.056,1.048,.052,0xfaac68,M.iroko)
          m.box(0,.398,.018,.116,.124,.044,piedra,M.iroko)
          m.box(0,-.268,.023,.084,.257,.027,nogal,M.iroko)
        })
      }
    }
    m.box(0,.116,.09,.781,.123,.064,0xf4d5a1,M.marble)
    letters(m,bare?'TALLER':'LA GUITARRA',[0,.119,.128],[1,0],.687,.092,0x562716)
  })
}

function portal(m,y,detail){
  cuarterones(m,0,y-.081,-.127,1.626,2.284,nogal,detail)
  m.box(0,y+.031,.043,2.087,.137,.318,piedra,M.marble)
  for(const s of [-1,1]){
    m.box(s*.904,y+1.136,0,.208,2.39,.309,piedra,M.ashlar)
    m.box(s*.904,y+.241,.052,.307,.512,.325,0xd3b082,M.ashlar)
    m.box(s*.904,y+2.332,.073,.321,.175,.307,cal,M.marble)
    m.box(s*.785,y+1.171,-.046,.078,2.412,.197,0x5d321d,M.iroko)
  }
  m.box(0,y+2.251,.012,1.72,.133,.218,0x522d1b,M.iroko)
  paño(m,0,y+2.446,-.067,1.647,.354,0x365471,M.glass)
  if(detail){
    for(let i=-5;i<=5;i++)m.tube([i*.147,y+2.298,.033],[i*.147,y+2.614,.033],.014,.014,forja,M.metal,5,false)
    for(let i=-2;i<=2;i++)arco(m,i*.282,y+2.338,.049,.12,.021,0xd8b37e,8)
    m.box(0,y+2.462,.063,.316,.231,.049,piedra,M.marble)
    letters(m,'58',[0,y+2.463,.094],[1,0],.244,.179,azul)
  }
  m.box(0,y+2.679,.041,2.087,.169,.269,piedra,M.marble)
  m.box(0,y+2.805,.081,2.276,.091,.368,cal,M.marble)
  const gold=0xffca43
  m.box(1.433,y+1.827,.054,.688,.591,.085,0x73432a,M.metal)
  paño(m,1.433,y+1.827,.099,.654,.557,gold)
  letters(m,'CASA MUSEO',[1.433,y+1.966,.106],[1,0],.55,.091,0x392718)
  letters(m,'ANTONIO',[1.433,y+1.813,.106],[1,0],.598,.128,0x392718)
  letters(m,'DE TORRES',[1.433,y+1.694,.106],[1,0],.598,.114,0x392718)
}

function casa(m,b,city,detail){
  return volumen(m,b,city,cal,({w,yaw,base,wall})=>{
    if(city.survey && w>2.93 && Math.sin(yaw)<-.99){
      for(const s of [-1,1]){
        wall(s<0?-w*.5:.64,s<0?-.64:w*.5)
        azulejo(m,s*(w*.25+.32),base,(w-1.28)*.5,detail)
      }
      wall(-.64,.64,undefined,base+.741)
      wall(-.64,.64,base+2.335)
      azulejo(m,0,base-.674,1.281,detail)
      vitrina(m,0,base+.721,detail,false)
      m.box(0,base+2.559,.064,2.966,.318,.133,azul,M.porcelain)
      letters(m,'ANTONIO DE TORRES',[0,base+2.556,.138],[1,0],2.766,.244,cal)
      m.box(0,3.208,.058,w+.065,.162,.232,piedra,M.ashlar)
      if(detail)for(const u of [-1.22,-.759,.803,1.224])maceta(m,u,3.105,-.121,.24)
      return
    }
    if(Math.cos(yaw)>-.99){
      wall()
      return
    }
    const l=w/2,opening=2.693,y=base+.016
    const a=opening-.64,f=opening+.64
    for(const [left,right] of [[-l,-f],[-a,-.813],[.813,a],[f,l]]){
      wall(left,right)
      azulejo(m,(left+right)/2,y,right-left,detail)
    }
    for(const s of [-1,1]){
      const x=opening*s
      wall(x-.64,x+.64,undefined,y+.812)
      wall(x-.64,x+.64,y+2.393)
      azulejo(m,x,y-.567,1.287,detail)
      vitrina(m,x,y+.794,detail,s<0)
      m.box(s*(l-.143),1.481,.05,.223,3.235,.133,piedra,M.ashlar)
      if(l>6){
        const u=(f+l)*.5*s
        m.box(u,1.675,.057,1.49,1.758,.186,piedra,M.marble)
        paño(m,u,1.675,.161,1.268,1.584,0x405e74,M.glass)
        if(detail)reja(m,u,1.675,.199,1.168,1.545,forja)
      }
    }
    wall(-.813,.813,y+2.62)
    portal(m,y,detail)
    m.box(0,3.043,.056,w+.084,.198,.196,piedra,M.marble)
    m.box(0,3.178,.124,w+.115,.097,.424,cal,M.marble)
    m.box(0,3.411,.033,w,.383,.18,0xf9eed4,M.plaster)
    for(const s of [-1,1])m.box(0,3.425+s*.161,.135,w,.047,.045,azul,M.marble)
    letters(m,'CASA TALLER  ·  ANTONIO DE TORRES',[0,3.423,.134],[1,0],6.34,.258,azul)
    for(const s of [-1,1])for(const x of [1.476,l-.19]){
      m.box(s*x,3.815,.013,.264,.478,.264,piedra,M.marble)
      m.box(s*x,4.061,.014,.345,.115,.347,cal,M.marble)
    }
    if(detail){
      reja(m,0,3.81,.003,w-.254,.396,forja)
      for(const x of [-3.61,-2.945,-1.92,1.927,3.508])maceta(m,x,3.546,-.197,.319,x>0?0xd54765:0xc83976)
    }
  })
}

function taller(m,b,city,detail){
  return volumen(m,b,city,cal,({w,yaw,base,wall})=>{
    wall()
    if(w<2.8)return
    if(city.survey && Math.sin(yaw)<-.99){
      azulejo(m,0,base,w,detail)
      m.box(2.814,base+1.972,.057,2.173,2.172,.119,piedra,M.ashlar)
      paño(m,2.814,base+1.972,.132,2.041,2.041,azul,M.porcelain)
      if(detail)m.at(pose(2.814,base+1.972,.149),()=>{
        rosette(m,.643)
        letters(m,'EL TALLER',[0,.144,.024],[1,0],1.103,.224,cal)
        letters(m,'DE TORRES',[0,-.134,.024],[1,0],1.105,.223,cal)
      })
    }
    m.box(0,b.height-.18,.024,w,.181,.115,piedra,M.plaster)
    m.box(0,b.height-.035,.039,w+.072,.093,.239,cal,M.marble)
    if(Math.sin(yaw)>.6)return
    const n=w>7?3:w>4?2:1,front=Math.cos(yaw)<-.99
    for(let i=0;i<n;i++){
      const x=(i-(n-1)*.5)*w/n,y=front?4.231:4.77
      m.box(x,y,.031,1.26,1.81,.133,piedra,M.marble)
      paño(m,x,y,.106,1.079,1.635,0x41586b,M.glass)
      m.box(x,y-.898,.087,1.39,.106,.251,cal,M.marble)
      if(!detail)continue
      m.box(x,y,.123,.069,1.65,.054,nogal,M.iroko)
      m.box(x,y+.197,.123,1.104,.064,.057,nogal,M.iroko)
      for(const s of [-1,1]){
        const u=x+s*(front?.881:.45)
        m.box(u,y,.127,front?.492:.233,1.709,.102,azul,M.iroko)
        if(front)paño(m,u,y,.184,.396,1.53,tint(azul,1.35),M.shutter,[0,0,.41,1.615])
      }
    }
  })
}

// En la parcela lateral libre explicamos el oficio sin cerrar el patio.
// La solera sigue la pendiente y conserva la acera de calle Real.
function bancoDeTrabajo(m){
  for(const s of [-1,1])for(const t of [-1,1])m.box(s*1.082,.348,t*.293,.117,1.031,.137,nogal,M.iroko)
  m.box(0,.325,0,2.201,.082,.611,0x96623e,M.iroko)
  m.box(0,.874,0,2.456,.121,.838,0xc48543,M.iroko)
  for(let i=0;i<5;i++){
    m.box(-.918,.958+i*.042,-.069,.458,.042,.641,i%2?nogal:0xf4be72,M.iroko)
    m.box(.952,.954+i*.032,-.082,.118,.028,.518,piedra,M.iroko)
  }
  m.at(pose(-.149,.995,.243,.16,-Math.PI*.5),()=>guitar(m,{bare:true}))
  m.at(pose(.444,.995,.211,-.113,-Math.PI*.5),()=>guitar(m,{bare:true}))
  m.box(-.516,.817,.477,.514,.194,.115,nogal,M.iroko)
  m.tube([-.531,.817,.382],[-.531,.817,.597],.042,.042,forja,M.metal)
  m.tube([-.578,.696,.593],[-.487,.943,.593],.019,.019,forja,M.metal)
}

function patio(site){
  const {m,h,rng,at,rect}=site
  const outline=[[-9.553,.007],[-9.553,5.698],[-4.367,5.698],[-4.367,9.938],[-.624,9.938],[.584,.007]]
  paving(site,outline,0xefe3c9,M.tile,-.036,2.178)
  surface(site,outline,-.034)
  ribbon(site,[[-9.311,.41],[-9.311,5.482],[-4.124,5.482],[-4.124,9.617],[-.98,9.617]],.207,azul,M.porcelain,.006)
  pergola(site,-6.586,1.856,0,1,4.464,2.681,azul)
  buganvilla(m,-8.818,h(-8.818,3.273)+.456,3.263,-1,rng)
  at(-6.516,1.121,0,()=>bancoDeTrabajo(m))
  rect(-6.516,1.121,2.456,.958,1.076)
  for(const [x,z,r] of [[-8.266,.936,.391],[-4.081,.655,.309],[-.451,.481,.337]]){
    maceta(m,x,h(x,z)-.013,z,r)
    rect(x,z,r*1.671,r*1.711,r*2)
  }
  naranjo(site,-2.467,8.255)
}

export function casaTorres(world){
  const {city}=world
  if(!city.survey){
    // En el plano aproximado cabe la casa en una sola parcela. Dividimos
    // su cubierta, conservando el contorno y la colisión del edificio local.
    const b=parcela(city,5150.82,40.33,'')
    if(!b || b.points.length!==4)return
    const p=contorno(b),{x,z,yaw}=frente(p,3)
    if(Math.cos(yaw)>-.99)return
    const a=offset(p[0],0,-3.18,yaw),q=offset(p[3],0,-3.18,yaw)
    const body=(points,height)=>({points,height,...bounds(points)})
    const terraza=body([p[0],a,q,p[3]],3.1),alto=body([a,p[1],p[2],q],6.2)
    b.height=6.2
    b.modelo=(m,b,city,detail)=>{
      casa(m,terraza,city,detail)
      return taller(m,alto,city,detail)
    }
    city.fixture([x,z-.32],city.land.base(x,z)+2.805,.564)
    vistaBarrio(city,'La Cañada',{key:'CasaTorres',description:'Casa taller de Antonio de Torres',
      access:offset([x,z],-2.69,2.427,yaw),face:[x,z],pitch:-.157,hour:10.72})
    return
  }
  // La extracción separa el primer cuerpo de una planta y la planta
  // superior, que mira sobre la azotea hacia la calle Real de la Cañada.
  const name='Casa de Antonio de Torres'
  const alto=parcela(city,5167.23,18.19,name),bajo=parcela(city,5166.66,10.87,name)
  if(!alto || !bajo)return
  alto.modelo=taller
  bajo.modelo=casa
  const lateral=frente(contorno(alto),3)
  const a=lateral.yaw
  const origen=offset([lateral.x,lateral.z],lateral.w/2,0,a)
  if(Math.sin(a)<-.99 && libre(city,...offset(origen,-4.878,3.051,a),8.961,4.936,a)){
    forecourt(world,[...origen,a],patio,15.4,214)
  }
  city.fixture([5166.61,8.981],city.land.base(5166.61,8.981)+2.805,.564)
  vistaBarrio(city,'La Cañada',{key:'CasaTorres',description:'Casa taller de Antonio de Torres',
    access:[5175.111,14.337],face:[5171.175,15.121],pitch:-.129,carAccess:[5158.02,6.127],hour:10.72})
}
