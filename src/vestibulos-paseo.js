import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { clamp, offset, pose } from './math.js'
import { M, UP } from './mesh.js'
import { cristalera } from './ventanas.js'

const nieve=0xfcfbf4,azul=0x143685,verde=0x049e50,bronce=0x65554a,acero=0xc6c9c4
const inicio=.093,meseta=.864,tabica=.124,paso=.361,corte=-.556
const fondo=meseta+3*paso,techo=3.098
export const huecosPaseo=[[4.568,9.931,1.687],[30.984,34.713,fondo]]

function rampa(z){
  return inicio+3*tabica*clamp((fondo-z)/(fondo-meseta),0,1)
}

// Las alturas están en la referencia de la puerta, al fondo del entrante.
// La meseta permite pasar de los escalones a la rampa en los dos sentidos.
export function vestibulo(city,t){
  const farmacia=t.kind==='pharmacy',d=farmacia?fondo:huecosPaseo[0][2]
  const giro=Math.atan2(t.dz,t.dx),p=offset(t.wall,0,d*.5,giro),base=city.land.base(...t.wall)
  city.addCeiling(...p,t.r-t.l,d,giro,base+techo)
  city.addStep(...p,t.r-t.l,d,giro,base,(x,v)=>{
    const z=v+d*.5
    if(!farmacia)return inicio
    if(x<corte)return rampa(z)
    return inicio+tabica*clamp(Math.ceil((fondo-z)/paso),1,3)
  })
  if(farmacia)city.solid(...offset(t.wall,corte,(meseta+fondo)/2,giro),.043,fondo-meseta,giro,1.311)
  city.fixture(p,base+techo-.115,.175)
}

function cubierta(m,w,d,detalle,color){
  m.box(0,techo+.031,d/2,w,.098,d,color,M.metal)
  if(!detalle)return
  for(let i=1;i<8;i++)m.box(0,techo-.026,d*i/8,w,.018,.012,bronce,M.metal)
  for(const s of [-1,0,1])for(const k of [.31,.739])
    m.box(w*.329*s,techo-.051,d*k,.188,.032,.157,nieve,M.light)
}

export function oficinaPaseo(m,t,w,h,detalle){
  const d=huecosPaseo[0][2]
  cubierta(m,w,d,detalle,acero)
  m.box(0,inicio-.171,d/2,w,.342,d,0x646869,M.marble)
  cristalera(m,0,inicio,w,techo-inicio,0x535f68,0x354657,detalle)
  m.box(0,(h+techo)*.5,d/2,w,h-techo,d+.021,nieve,M.metal)
  m.box(0,techo-.021,d/2,w,.061,d,azul,M.metal)
  for(const s of [-1,1]){
    m.box(s*(w/2-.058),techo*.5,.135,.113,techo,.256,azul,M.metal)
    for(const z of [.224,d-.083])
      m.box(s*(w/2-.076),techo*.5,z,.063,techo,.054,azul,M.light)
  }
  letters(m,'BBVA',[0,techo+(h-techo)*.53,d+.041],[1,0],2.485,1.012,azul,null,M.backlit)
  return true
}

function relieve(m,x,y){
  m.box(x,y,.147,.228,.594,.063,0xa58f78,M.marble)
  m.ellipsoid(x,y+.164,.183,.059,.069,.032,0xd1bb9c,M.plaster,7,4)
  m.tube([x,y-.233,.183],[x,y+.082,.183],.101,.055,0xc0ad96,M.marble,6)
  for(const s of [-1,1])m.tube([x+s*.031,y+.083,.198],[x+s*.085,y-.082,.21],.026,.018,0xc5b29d,M.marble,5)
}

function cruz(m,x,y){
  m.box(x,y-.124,.438,.067,.097,.814,bronce,M.metal)
  for(const [w,h] of [[.285,.861],[.861,.285]]){
    m.box(x,y,1.07,.145,h+.073,w+.073,0x1b382e,M.metal)
    for(const s of [-1,1])m.box(x+s*.081,y,1.07,.021,h,w,0x34e873,M.lamp)
  }
}

function escalera(m,w,detalle){
  const l=.026-w/2,r=-l,c=corte
  m.box(0,rampa(0)/2-.061,meseta/2,r-l,rampa(0)+.122,meseta,nieve,M.marble)
  for(let i=0;i<3;i++){
    const a=meseta+i*paso,y=inicio+(3-i)*tabica
    m.box((r+c)/2,y/2-.061,a+.5*paso,r-c,y+.122,paso,nieve,M.marble)
    if(detalle)m.box((r+c)/2,y+.004,a+.866*paso,r-c-.081,.009,.023,acero,M.metal)
  }
  const p=(u,v)=>[u,rampa(v),v]
  m.quad(p(l,fondo),p(c,fondo),p(c,meseta),p(l,meseta),nieve,M.marble,undefined,UP)
  m.quad([c,-.061,fondo],[c,-.061,meseta],p(c,meseta),p(c,fondo),acero,M.marble)
  if(detalle)for(const z of [meseta,fondo-.046])m.post(c,rampa(z),z,.827,.019,acero,M.chrome,6)
  m.tube([c,rampa(meseta)+.827,meseta],[c,rampa(fondo-.046)+.827,fondo-.046],.024,.024,acero,M.chrome,6)
}

export function plazaGarcia(m,t,w,h,detalle){
  const d=fondo
  cubierta(m,w,d,detalle,0x4c4946)
  escalera(m,w,detalle)
  paño(m,0,1.595,.047,w,3.151,0xedf6ed,M.services,[.146,.004,.826,.246])
  for(const s of [-1,1]){
    const x=(w/2-.16)*s
    m.box(x,1.482,d+.006,.314,3.294,.213,bronce,M.marble)
    m.box(x,2.411,d+.051,.308,1.57,.14,0xd0bb9d,M.marble)
    if(detalle){
      m.box(s*.126,1.366,.197,.035,.614,.084,acero,M.chrome)
      m.box(s*.852,1.729,.082,.046,2.699,.06,bronce,M.metal)
      m.box(s*w*.246,1.281,.091,w*.473,.071,.029,verde,M.metal)
      m.at(pose(0,0,d,0),()=>{
        relieve(m,x,2.067)
        relieve(m,x,2.77)
      })
    }
  }
  m.box(0,(h+techo)*.5,d/2,w,h-techo+.012,d+.046,acero,M.metal)
  paño(m,0,h-.168,d+.034,w-.577,.379,0x545e5d,M.shutter,[0,0,1,.697])
  letters(m,'FARMACIA',[0,techo+.292,d+.067],[1,0],w-.653,.644,verde,null,M.backlit)
  m.at(pose(0,0,d,0),()=>cruz(m,-w/2+.154,h-.084))
  return true
}
