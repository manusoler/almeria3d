import { M } from './mesh.js'
import { TAU } from './math.js'
import { letters } from './lettering.js'
import { flag } from './brisa.js'
import { edificio } from './fincas.js'
import { patioNaranjos } from './patio-naranjos.js'
import { cuarterones, paño, volumen } from './levante-arquitectura.js'

const cal=0xfffaeb,piedra=0xe6c6a6,marfil=0xffeed9,dorado=0xd6ac6a
const hierro=0x32373b,madera=0x57321c,ventana=0x29414e,ceniza=0x6d6960
const principal=4.956,atico=9.238,alto=12.988

function fronton(m,x,y,r,detalle){
  const n=detalle?7:3
  for(const s of [-1,1]){
    const p=(j,d,v)=>[x+r*s*(.071+.925*j/n)*d,y+r*(.143+.353*(1-(j/n)**2))*d,v]
    for(let i=0;i<n;i++){
      const a=p(i,1,.313),b=p(i+1,1,.313)
      m.quad(a,b,[b[0],y,.296],[a[0],y,.296],piedra,M.ashlar)
      m.quad(a,b,p(i+1,1.076,.371),p(i,1.076,.371),marfil,M.marble)
      m.quad(p(i,1.076,.371),p(i+1,1.076,.371),p(i+1,1.076,.065),p(i,1.076,.065),cal,M.ashlar)
    }
  }
  m.box(x,y+.045,.217,r*2.176,.137,.362,marfil,M.marble)
  m.box(x,y+.221,.321,.192,.443,.204,marfil,M.ashlar)
  if(detalle){
    m.ellipsoid(x,y+.386,.386,.134,.138,.093,piedra,M.marble,7,4)
    for(const s of [-1,1]){
      const q=t=>[x+s*r*(.421+.223*Math.cos(t*TAU)),y+r*(.231+.093*Math.sin(t*TAU)),.381]
      for(let j=0;j<7;j++)m.tube(q(j/7),q((j+1)/7),.018,.017,marfil,M.marble,4,false)
    }
  }
}

function hueco(m,x,y,w,h,detalle,barrotes=false,estera=0){
  paño(m,x,y+h/2,.083,w+.323,h+.324,marfil,M.ashlar)
  paño(m,x,y+h/2,.107,w,h,ventana,M.window)
  if(!detalle)return
  m.box(x,y+h/2,.135,.066,h,.063,madera,M.iroko)
  for(const s of [-1,1]){
    m.box(x+s*(w+.121)/2,y+h/2,.114,.145,h+.22,.118,marfil,M.ashlar)
    m.box(x,y+(s===1?h+.089:-.096),.156,w+.457,.166,.187,marfil,M.marble)
  }
  if(barrotes){
    for(let i=-5;i<=5;i++)paño(m,x+i*w*.1,y+h/2,.185,.032,h,hierro,M.metal)
    for(let i=0;i<=6;i++)paño(m,x,y+i*h/6,.193,w,.037,hierro,M.metal)
  }else{
    m.box(x,y+h*.581,.137,w,.069,.061,madera,M.iroko)
    if(estera>0){
      m.box(x,y+h-estera/2,.197,w,estera,.073,ceniza,M.cloth)
      m.box(x,y+h-estera,.214,w,.054,.096,0x423e38,M.iroko)
    }
  }
}

function balcon(m,detalle){
  m.box(0,principal-.132,.546,4.427,.316,1.127,marfil,M.marble)
  m.box(0,principal-.352,.389,4.119,.175,.912,piedra,M.ashlar)
  for(const s of [-1,1]){
    m.box(s*2.063,principal+.477,.579,.071,.047,1.036,hierro,M.metal)
    m.box(s*2.063,principal+.911,.579,.071,.055,1.036,hierro,M.metal)
    if(detalle)for(let j=0;j<6;j++)
      m.box(s*2.063,principal+.467,.101+j*.186,.037,.912,.034,hierro,M.metal)
  }
  for(const y of [.109,.467,.939])m.box(0,principal+y,1.058,4.223,.047,.061,hierro,M.metal)
  for(let i=-12;i<=12;i++)m.box(i*.172,principal+.474,1.076,.034,.914,.036,hierro,M.metal)
  if(detalle){
    for(const s of [-1,1])m.ellipsoid(2.066*s,principal+1.013,1.062,.056,.091,.063,dorado,M.metal,6,3)
  }
}

function portada(m,base,detalle){
  cuarterones(m,0,base,.211,2.411,3.456-base,madera,detalle)
  for(const s of [-1,1]){
    const x=s*1.471
    m.box(x,1.933,.232,.463,3.703,.424,piedra,M.ashlar)
    m.box(x,base+.408,.251,.613,1.072,.484,marfil,M.marble)
    for(const y of [.914,3.116,3.328])m.box(x,y,.228,.618,.14,.536,marfil,M.marble)
    if(detalle){
      for(let j=0;j<4;j++)m.box(x,1.156+j*.541,.373,.486,.274,.251,marfil,M.ashlar)
      for(let i=0;i<6;i++){
        const a=i/6*Math.PI/2,b=(i+1)/6*Math.PI/2
        const p=t=>[s*(.925+.387*Math.sin(t)),3.116+.336*Math.cos(t),.372]
        m.quad(p(a),p(b),p(b).map((u,i)=>i===1?3.452:u),p(a).map((u,i)=>i===1?3.452:u),
          i%2?piedra:marfil,M.marble)
      }
    }
  }
  m.box(0,3.606,.196,3.571,.343,.538,piedra,M.marble)
  fronton(m,0,3.736,1.678,detalle)
  hueco(m,0,principal+.037,1.964,2.971,detalle,false,.407)
  fronton(m,0,8.081,1.429,detalle)
  balcon(m,detalle)
  hueco(m,0,9.789,1.578,2.092,detalle)
  m.box(0,9.627,.264,2.074,.159,.344,piedra,M.marble)
  if(detalle){
    const x=-2.643
    m.box(x,2.229,.133,1.452,.847,.138,0x363734,M.metal)
    letters(m,'DEFENSA',[x,2.302,.204],[1,0],1.247,.233,cal)
    m.box(x,2.04,.216,1.189,.048,.042,dorado,M.metal)
    m.box(2.437,2.667,.131,.33,.346,.149,marfil,M.marble)
    letters(m,'2',[2.437,2.668,.208],[1,0],.208,.241,hierro)
  }
  m.post(0,alto-.039,-.488,3.816,.058,hierro,M.metal,7,.034)
  flag(m,0,alto+3.696,-.489,2.128,1.412,[0xae1827,0xf5c244,0xae1827],{stripe:.25})
}

function faja(m,w,y,h,d,col){
  m.box(0,y,.051,w+.106,h,d,col,M.ashlar)
}

function defensa(m,b,city,detalle,frente){
  return volumen(m,b,city,0xf6e2c6,({i,w,base,low,wall})=>{
    const fachada=i===frente,n=fachada?(city.survey?13:3):Math.max(1,Math.floor(w/4.197))
    const paso=w/n
    wall(-w/2,w/2,low,principal)
    wall(-w/2,w/2,principal,alto,0xf4ddc0,M.ashlar)
    faja(m,w,principal-.124,.293,.311,marfil)
    faja(m,w,atico,.283,.199,marfil)
    faja(m,w,alto-.264,.313,.253,piedra)
    faja(m,w,alto-.047,.182,.371,cal)
    faja(m,w,base+.347,.901,.099,piedra)
    if(fachada){
      portada(m,base-.057,detalle)
      for(const s of [-1,1]){
        for(const x of city.survey?[2.053,6.324,w/2-.229]:[2.053,w/2-.229]){
          m.box(x*s,alto/2,.049,.339,alto,.154,marfil,M.ashlar)
          if(detalle)for(const y of [.826,principal-.372,atico+.114,alto-.529])
            m.box(x*s,y,.13,.546,.179,.214,cal,M.marble)
        }
      }
    }
    for(let j=0;j<n;j++){
      const k=j-(n-1)/2,x=paso*k
      if(fachada && !k)continue
      const central=fachada && Math.abs(k)===1,ver=detalle && fachada
      const sombra=j%5===1?1.724:j%7===2?1.351:.379
      hueco(m,x,base+.996,1.348,2.522,ver,true)
      hueco(m,x,principal+(central?.228:.768),1.481,central?2.871:2.331,ver,false,sombra)
      hueco(m,x,atico+.647,1.314,1.876,ver)
      if(!fachada)continue
      fronton(m,x,8.199,1.027,detalle)
      if(central && detalle){
        for(const s of [-1,1])for(const offset of [-.309,.309])
          m.tube([x+offset-.294,principal+.645+s*.217,.338],
            [x+offset+.296,principal+.645-s*.217,.338],.019,.018,hierro,M.metal,5)
        for(const y of [.367,.941])m.box(x,principal+y,.338,1.628,.049,.065,hierro,M.metal)
      }
    }
  },alto,0xd4a37c)
}

export function subdelegacion(world){
  const {city}=world
  const b=edificio(city,{barrio:'Casco histórico',key:'Defensa',nombre:'Subdelegación de Defensa - ISFAS',
    descripcion:'Cuartel de la Misericordia · General Luque',aliases:['Gobierno Militar','Subdelegación de Defensa'],
    dibuja:defensa,alto,hora:15.747,real:[-743.59,159.88,2,[9.217,9.692,-.263,-1.324]],
    local:[-745.08,133.07,0,[-4.62,14.02,-.221]]})
  if(b)patioNaranjos(city,b)
}
