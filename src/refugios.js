import { M, tint } from './mesh.js'
import { along, distance, heading, offset } from './math.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, parcela, reja, volumen } from './levante-arquitectura.js'
import { ventana } from './ventanas.js'
import { balconForjado } from './casa-puche.js'
import { forecourt } from './forecourt.js'
import { edificio } from './fincas.js'
import { districtRooms, registerRoom } from './rooms.js'
import { galeriaRefugios } from './refugios-galeria.js'

const caliza=0xe6d9bb,corten=0x84472e,antracita=0x383432,acero=0xbeb9a8
const rotulo=0xffefcd,cristal=0x587076,umbral=1.73

function puerta(m,x,y){
  m.box(x,y+1.256,.07,2.29,2.556,.138,antracita,M.metal)
  for(const s of [-1,1]){
    paño(m,x+.553*s,y+1.232,.146,1.057,2.393,0x354849,M.glass)
    const u=x+.133*s
    m.box(u,y+1.104,.218,.035,.681,.04,acero,M.chrome)
    for(const dy of [-.281,.281])m.box(u,y+1.104+dy,.183,.035,.035,.057,acero,M.chrome)
  }
  paño(m,x,y+2.298,.162,1.27,.241,antracita,M.metal)
  letters(m,'ACCESO',[x,y+2.298,.178],[1,0],.931,.192,rotulo)
}

// El acero envejecido envuelve la caja de la escalera. Los paños de
// vidrio y la losa de piedra continúan de una fachada a la siguiente.
function pabellon(m,b,city,detalle,k){
  const h=b.height,techo=h-1.024
  return volumen(m,b,city,antracita,({i,w,low,base,wall})=>{
    const f=(i-k+4)%4,r=w/2,l=-r
    wall(l,r,low,base+.058,0xbda993,M.marble)
    const fin=f===0?.285:f===1?l:f===2?r-.966:r
    if(fin>l)wall(l,fin,base+.058,techo,corten,M.metal)
    if(fin<r)wall(fin,r,base+.058,techo,cristal,M.glass)
    wall(l,r,techo,h,caliza,M.marble)
    m.box(0,techo+.512,.127,w+.273,1.024,.265,caliza,M.marble)
    m.box(0,techo-.034,.154,w+.292,.066,.316,antracita,M.metal)
    if(!detalle)return
    if(fin>l){
      const n=Math.ceil((fin-l)/1.52),paso=(fin-l)/n
      for(let j=0;j<n;j++){
        const x=l+paso*(j+.5)
        paño(m,x,(techo+base)/2+.021,.015,paso-.017,techo-base-.066,
          tint(corten,[.87,1,.938,1.04][j%4]),M.metal)
        for(const lateral of [-1,1])for(const y of [base+.159,techo-.184])
          paño(m,x+lateral*(paso/2-.078),y,.023,.032,.032,0x64392d,M.metal)
        m.box(x,base+.082,.071,.296,.055,.096,0xffdb94,M.lamp)
      }
    }
    const vidrios=Math.ceil((r-fin)/1.77)
    for(let j=0;j<vidrios;j++){
      const n=(r-fin)/vidrios,x=fin+n*(j+.5)
      paño(m,x,(techo+base)/2,.016,n-.034,techo-base-.165,j%3?cristal:0x667f80,M.glass)
      m.box(x-n/2,(techo+base)/2,.032,.041,techo-base,.043,antracita,M.metal)
      m.box(x,techo-.078,.212,.133,.036,.082,0xffeac3,M.lamp)
      if(f===1)for(const y of [1.01,1.24])paño(m,x,base+y,.036,n-.026,.074,0xd3dad4,M.plaster)
    }
    if(f===0){
      const x=(l+fin)*.5
      letters(m,'REFUGIOS',[x,base+.691,.049],[1,0],4.64,.976,rotulo)
      letters(m,'DE LA GUERRA CIVIL',[x,base+.285,.049],[1,0],3.24,.198,rotulo)
      puerta(m,umbral,base)
      paño(m,umbral,base+2.895,.049,1.804,.379,antracita,M.metal)
      letters(m,'ALMERÍA',[umbral,base+2.899,.072],[1,0],1.456,.293,rotulo)
    }else if(f===3){
      letters(m,'REFUGIOS',[0,base+1.446,.038],[1,0],w*.716,1.41,0xcc976a)
      letters(m,'GUILLERMO LANGLE    1937',[0,base+.655,.04],[1,0],w*.53,.27,caliza)
    }
  },h,0xc0b29d)
}

// La manzana del plano local comparte la planta baja con la segunda
// puerta. El hueco y el letrero que lo corona quedan entre dos ventanas.
function fincaTamayo(m,b,city,detalle){
  return volumen(m,b,city,0xf2e5cf,({w,wall,yaw,base})=>{
    wall()
    if(Math.cos(yaw)<.9)return
    for(const h of [3.27,6.712,10.088])m.box(0,h,.11,w,.164,.284,caliza,M.marble)
    if(!detalle)return
    for(const [x,ancho] of [[-3.78,1.52],[2.718,3.54]]){
      ventana(m,x,base+1.625,.063,ancho,1.737,antracita,cristal,true,Math.ceil(ancho/.785))
      reja(m,x,base+1.619,.247,ancho+.118,1.813,antracita)
    }
    for(const y of [3.592,6.875])for(const x of [-3.61,-.891,2.733]){
      ventana(m,x,y+1.139,.053,1.466,2.276,0x854e35,cristal,true,2,true)
      balconForjado(m,x,y,1.841,x===-.891?.616:.287,caliza,true,antracita)
    }
  })
}

// El plano aproximado deja el hueco en los bajos de la manzana. En el
// incluido, la salida ocupa la franja libre entre la casa y el Paseo.
function salidaTamayo(world){
  const real=world.city.survey
  const origen=real?[-6.292,342.22,-.148]:[-3.566,347.641,.026]
  if(!real){
    const b=parcela(world.city,-2.55,343.47,'')
    if(b)b.modelo=fincaTamayo
  }
  const {p,a}=forecourt(world,origen,({m,rect,city,p,y})=>{
    if(real){
      const d=8.755,r=1.36
      rect(0,-d/2,2*r,d,2.973)
      m.box(0,.202,-d/2,2*r,1.116,d,caliza,M.marble)
      const alto=v=>2.848+v*.211
      for(const s of [-1,1]){
        const x=s*r
        for(let i=0;i<7;i++){
          const z=-i*d/7,v=z-d/7
          m.quad([x,.72,z],[x,.72,v],[x,alto(v),v],[x,alto(z),z],i%2?0x607172:cristal,M.glass)
          m.box(x,alto(z)*.5,z,.072,alto(z),.084,antracita,M.metal)
        }
        m.tube([x,alto(0),0],[x,alto(-d),-d],.069,.069,acero,M.metal,6)
      }
      const l=-r-.085,w=r+.085
      m.quad([l,alto(0),0],[w,alto(0),0],[w,alto(-d),-d],[l,alto(-d),-d],0x52636c,M.glass)
      m.box(0,.891,-d,2*r,.526,.079,corten,M.metal)
    }
    m.box(0,1.223,.022,2.738,3.151,.214,corten,M.metal)
    m.box(0,2.777,.171,2.928,.255,.633,caliza,M.marble)
    m.box(0,2.641,.375,2.176,.026,.057,0xffdb9c,M.lamp)
    m.box(0,1.072,.124,1.918,2.493,.071,antracita,M.metal)
    for(const s of [-1,1]){
      paño(m,s*.461,1.137,.163,.896,2.256,cristal,M.glass)
      m.box(s*.114,1.058,.226,.032,.682,.049,acero,M.chrome)
      m.box(s*.461,1.09,.187,.905,.032,.053,acero,M.metal)
    }
    letters(m,'REFUGIOS',[0,2.474,.167],[1,0],2.171,.346,rotulo)
    city.fixture(p(0,.393),y+2.585,.783)
  },11,319)
  return [p(0,1.158),a]
}

export function refugios(world){
  const {city}=world,real=city.survey
  const b=edificio(city,{barrio:'Centro',key:'Refugios',nombre:'Refugios subterráneos de Almería',
    descripcion:'Refugios de la Guerra Civil · Plaza Manuel Pérez García',
    aliases:['Refugios subterráneos de Almería','Guillermo Langle','Refugios antiaéreos'],
    real:[-58.91,-173.21,0,[2.23,11.54,-.076,3.54]],
    local:[-61.33,-170.19,3,[-3.41,2.42,-.084,3.38]],
    alto:4.618,dibuja:pabellon,portalPropio:true,hora:12})
  const vista=city.vistasBarrio?.get('Centro')?.get('Refugios')
  if(!b || !vista)return
  const f=frente(contorno(b),real?0:3),fachada=[f.x,f.z]
  const puerta=offset(fachada,umbral,1.044,f.yaw)
  const [salida,angulo]=salidaTamayo(world)
  const mitad=along(puerta,salida,.5),giro=heading(puerta,salida),d=distance(puerta,salida)/2
  const altura=city.land.base(...puerta)
  city.fixture(offset(fachada,umbral,.51,f.yaw),altura+3.41,1.024)
  city.fixture(offset(fachada,-2.62,.45,f.yaw),altura+.48,.53)
  vista.roomId=districtRooms.refugio
  registerRoom(city,vista.roomId,[...mitad,1,giro],altura-9,{
    ...galeriaRefugios,front:f.yaw-giro,access:vista.access,
    doors:[[0,d,2.4,f.yaw-giro],[0,-d,2.4,angulo-giro,[0,-255,Math.PI,.043,9]]]
  })
}
