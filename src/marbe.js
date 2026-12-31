import { letters } from './lettering.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { alta, fincasCentro } from './locales-centro.js'
import { pose } from './math.js'
import { M } from './mesh.js'

const ladrillo=0xfff0da,piedra=0xe1b68b,crema=0xffefda,hierro=0x5d5650,azul=0x33403e,oro=0xffdb82
const lados=[-1,1]
const calle='Calle Costa de la Luz'

const blanco=0xfffdf3,marino=0x143c83,rojo=0xe8373c,agua=0xa3dacf

function bandera(m,x,y){
  m.at(pose(x,y,.103),()=>{
    paño(m,0,0,0,.273,.151,marino)
    for(const s of lados)m.at(pose(0,0,0,0,0,s*.479),()=>{
      paño(m,0,0,.002,.287,.032,blanco)
      paño(m,0,0,.004,.287,.013,rojo)
    })
    for(const [a,c,z] of [[.055,blanco,.005],[.032,rojo,.007]]){
      paño(m,0,0,z,.276,a,c)
      paño(m,0,0,z,a,.151,c)
    }
  })
}

function londres(m,y){
  // El vinilo deja las siluetas del Támesis en blanco sobre el zócalo.
  const base=y+.264,x=-1.511
  const p=(u,v,w,h,c=blanco)=>paño(m,u,base+v,.083,w,h,c)
  for(const [u,w,h] of [[-1.621,.301,.253],[-1.171,.447,.229],[-.747,.392,.182],[-.436,.285,.256]]){
    p(u,h/2,w,h)
    for(let i=-1;i<=1;i++)paño(m,u+i*w*.265,base+.075,.087,.032,.104,0xd66b55)
  }
  p(-1.003,.279,.137,.557)
  paño(m,-1.003,base+.47,.089,.092,.084,marino)
  m.tri([-1.085,base+.556,.088],[-.921,base+.556,.088],[-1.003,base+.736,.088],marino)
  const punto=k=>[x+.244*Math.cos(k*Math.PI/12),base+.238+.244*Math.sin(k*Math.PI/12),.086]
  for(let i=0;i<13;i++){
    m.tube(punto(i),punto(i+1),.012,.012,blanco,M.plaster,4,false)
    if(i%3===0)m.tube([x,base+.238,.086],punto(i),.006,.006,0xd66b55,M.plaster,4,false)
  }
  m.tri([-.518,base+.239,.086],[-.316,base+.239,.086],[-.409,base+.546,.086],blanco)
  p(-.421,.318,.156,.272)
  paño(m,-1.026,base+.178,.088,1.457,.025,marino)
}

function academia(m,y,detalle){
  const banda=0x312c29
  // Dos escaparates y una hoja estrecha. El 92 va en la fábrica de
  // ladrillo, separado de la placa blanca y azul que hay bajo él.
  paño(m,0,y+1.516,.014,3.825,3.252,0xe69d61,M.brick,[0,0,1.347,1.128])
  paño(m,-.213,y+1.32,.031,3.329,2.749,banda)
  for(const [x,w] of [[-1.058,1.568],[.243,.956],[1.098,.657]]){
    paño(m,x,y+1.34,.044,w,2.6,agua,M.plaster)
    paño(m,x,y+.151,.06,w,.239,rojo)
    paño(m,x,y+2.493,.062,w,.293,0x203d61)
  }
  m.box(-.215,y+2.888,.094,3.351,.439,.138,banda,M.metal)
  letters(m,'ACADEMIA DE INGLÉS',[-.743,y+2.877,.171],[1,0],2.116,.255,0xe6dcc7,null,M.backlit)
  letters(m,'MARBE',[.887,y+2.887,.171],[1,0],1.007,.339,blanco,null,M.backlit)
  letters(m,'HAVE A',[-1.149,y+1.884,.091],[1,0],1.331,.439,marino)
  letters(m,'NICE',[-1.474,y+1.411,.091],[1,0],.705,.427,rojo)
  letters(m,'DAY',[-.761,y+1.411,.091],[1,0],.598,.427,marino)
  paño(m,-.391,y+1.469,.091,.052,.161,marino)
  paño(m,-.391,y+1.321,.091,.057,.055,marino)
  m.box(.842,y+1.217,.107,.027,1.438,.074,banda,M.metal)
  m.box(-.211,y+.025,.076,3.376,.093,.198,crema,M.marble)
  m.box(1.668,y+2.648,.048,.228,.206,.055,banda)
  letters(m,'92',[1.668,y+2.649,.082],[1,0],.202,.185,crema)
  m.box(1.664,y+1.717,.047,.367,.783,.038,blanco)
  paño(m,1.664,y+1.464,.071,.368,.294,marino)
  bandera(m,1.664,y+1.964)
  letters(m,'MARBE',[1.664,y+1.741,.083],[1,0],.32,.132,marino)
  paño(m,.189,y+2.045,.067,.732,.222,rojo)
  m.tri([.555,y+1.934,.067],[.677,y+2.045,.067],[.555,y+2.156,.067],rojo)
  letters(m,'CAMBRIDGE',[.19,y+2.045,.071],[1,0],.704,.161,blanco)
  if(!detalle)return
  londres(m,y)
  for(const s of lados){
    const u=-.225+s*1.562
    m.box(u,y+3.073,.254,.037,.044,.426,hierro,M.metal)
    m.box(u,y+3.016,.456,.194,.113,.139,banda,M.metal)
    m.box(u,y+2.964,.419,.158,.021,.112,blanco,M.lamp)
  }
  letters(m,'UNIVERSITY',[-1.55,y+2.476,.069],[1,0],.517,.097,0x92beda)
  letters(m,'TEENS',[-.903,y+2.476,.069],[1,0],.4,.138,0xa0e0cb)
  letters(m,'KIDS',[-.489,y+2.476,.069],[1,0],.355,.166,oro)
  letters(m,'ENGLISH QUALIFICATIONS',[.254,y+1.866,.07],[1,0],.879,.074,azul)
  letters(m,'LINGUASKILL',[.235,y+1.618,.07],[1,0],.847,.126,azul)
  for(const [i,n] of ['C2','C1','B2','B1','A2','A1'].entries()){
    const x=.017+i%2*.438,v=y+1.258-.379*Math.floor(i/2)
    letters(m,n,[x,v,.077],[1,0],.271,.19,rojo)
    letters(m,['PROFICIENCY','ADVANCED','FIRST','PRELIMINARY','KEY','MOVERS'][i],[x,v-.121,.078],[1,0],.391,.074,marino)
  }
  paño(m,1.161,y+1.737,.084,.307,.287,marino)
  letters(m,'HORARIO',[1.161,y+1.778,.091],[1,0],.261,.059,blanco)
  for(let i=0;i<3;i++)paño(m,1.161,y+1.727-.04*i,.091,.215,.013,blanco)
  m.box(.963,y+1.13,.149,.295,.057,.024,rojo)
  letters(m,'TIRAR',[.977,y+1.13,.171],[1,0],.172,.064,blanco)
}

function portal(m,y,detalle,numero){
  paño(m,0,y+1.38,.026,1.612,2.941,hierro)
  for(const s of lados){
    paño(m,s*.387,y+1.362,.037,.708,2.563,azul,M.glass)
    m.box(s*.784,y+1.416,.09,.091,3.029,.167,crema,M.marble)
    if(detalle){
      for(const h of [.236,1.427,2.404])paño(m,.391*s,y+h,.053,.738,.075,0xbfb8af)
      m.box(.128*s,y+1.171,.108,.042,.289,.091,crema,M.metal)
    }
  }
  m.box(0,y+2.874,.063,1.646,.259,.122,azul,M.metal)
  letters(m,numero,[0,y+2.86,.132],[1,0],.244,.191,crema)
}

function ventana(m,x,y,w,h,grado,detalle){
  paño(m,x,y,.045,w,h,hierro)
  if(detalle)for(const s of lados)paño(m,x+s*w*.236,y,.053,w*.442,h-.112,0x455356,M.glass)
  if(grado>0)paño(m,x,y+h*(1-grado)*.5,.061,w-.036,h*grado,crema,M.metal)
  if(detalle)m.box(x,y-h/2,.067,w+.107,.071,.149,crema,M.marble)
}

function terraza(m,x,y,w,h,detalle,abierta){
  paño(m,x,y+h/2,.038,w,h-.092,0x604439)
  for(const s of lados)m.box(x+s*w/2,y+h/2,.344,.132,h,.711,ladrillo,M.brick)
  m.box(x,y+.397,.661,w+.125,.794,.179,ladrillo,M.brick)
  m.box(x,y+.79,.673,w+.211,.064,.209,piedra,M.marble)
  m.box(x,y,.364,w+.119,.122,.796,ladrillo,M.brick)
  if(!detalle)return
  if(abierta){
    for(const s of lados)ventana(m,x+s*w*.215,y+h*.54,w*.402,h*.67,s<0?.29:.68,true)
    m.box(x,y+1.113,.671,w,.036,.05,crema,M.metal)
    for(const s of [-1,0,1])m.box(x+s*w*.352,y+.955,.67,.039,.334,.04,crema,M.metal)
    m.box(x+w*.182,y+.915,.738,.53,.197,.193,0x914838,M.plaster)
    m.ellipsoid(x+w*.182,y+1.053,.742,.33,.198,.148,0x738346,M.grass,7,4)
  }else{
    for(let i=0;i<4;i++)paño(m,x+w*((i+.5)/4-.5),y+.401+h/2,.624,w/4-.041,h-.929,0x69797b,M.glass)
  }
}

function galeria(m,x,y,w,h,detalle){
  // Los cerramientos del ático son de aluminio claro. La terraza de
  // debajo conserva el canto de ladrillo bajo las hojas correderas.
  const alto=h-.405
  m.box(x,y+.195,.148,w,.391,.321,ladrillo,M.brick)
  paño(m,x,y+.392+alto*.5,.135,w-.031,alto,crema,M.metal)
  const n=detalle?Math.max(1,Math.round(w/.899)):1
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    paño(m,u,y+.331+alto*.5,.148,w/n-.083,alto-.304,0x768988,M.glass)
  }
  if(detalle)m.box(x,y+.921,.157,w,.051,.041,crema,M.metal)
  m.box(x,y+h-.062,.194,w,.136,.468,crema,M.metal)
}

function garaje(m,x,y,detalle){
  paño(m,x,y+1.201,.018,3.546,2.718,0xb47c59,M.metal)
  if(detalle)for(let j=0;j<20;j++)paño(m,x,y+.118+j*.121,.028,3.521,.018,0xa06d50)
}

// La finca se curva con Costa de la Luz. El 92 ocupa el paño que sigue a
// la rejilla, entre los dos portales, sin rectificar la huella de la calle.
function bloque(m,b,city,detalle){
  const curva=b.marbe==='curva',norte=b.marbe==='norte'
  return volumen(m,b,city,ladrillo,({i,w,low,base,wall})=>{
    const fachada=curva?i>=7 && i<=9:norte?i>=4:i>=5
    const h=b.height,ras=base+3.171
    wall(-w/2,w/2,low,h,ladrillo,M.brick)
    if(!fachada)return
    if(curva && i===9)academia(m,base,detalle)
    if(curva && i===7)m.post(-1.171,base-.17,.225,ras-base+.217,.213,crema,M.marble,9)
    if(curva && i===8){
      paño(m,.997,base+2.391,.027,.917,.667,azul)
      if(detalle)for(let k=0;k<6;k++)paño(m,.997,base+2.147+.096*k,.044,.871,.033,0xada598)
    }
    if(norte && i===4)for(const s of lados){
      paño(m,s*.761,base+1.194,.024,1.241,2.627,piedra,M.brick)
      paño(m,s*.761,base+2.507,.035,1.261,.086,0x8c644c)
    }
    if(norte && i===5)garaje(m,-1.69,base,detalle)
    if(norte && i===8)garaje(m,.216,base,detalle)
    // El 94, el 86 y el 76 mantienen las fichas del plano y su eje.
    const puertas=b.facades?.get(i)
    for(const t of puertas||[])if(t.kind==='door'){
      m.at(pose(t.u-w/2,0,0),()=>portal(m,base,detalle,t.number))
    }
    const pasos=curva?4:3,planta=(h-ras)/pasos
    const n=Math.max(1,Math.round(w/3.962)),d=w/n
    for(let k=0;k<n;k++){
      const x=d*(k+.5-n/2)
      const balcon=curva?i===9:norte?i===5&&k===0 || n>=3&&k===1:i===6
      for(let j=0;j<pasos;j++){
        const pie=ras+j*planta
        if(curva && j===pasos-1 && (i!==7 || k>0))galeria(m,x,pie,d,planta,detalle)
        else if(balcon)terraza(m,curva?-.427:x,pie,d*.707,planta,detalle,j%3!==1)
        else if(d>1.47)ventana(m,x,pie+planta*.581,
          Math.min(d*.512,1.201),1.26,[.166,.484,.881,.037][(i+j+k)%4],detalle)
      }
    }
    if(curva && i===9 && detalle){
      m.box(-.111,h*.5+1.554,.073,.052,h-3.117,.089,0x795b46,M.metal)
      m.box(-.111,h-.23,.074,.095,.379,.104,hierro,M.metal)
    }
    m.box(0,h-.05,.057,w,.092,.117,crema,M.marble)
  })
}

export function marbe(city){
  const finca=fincasCentro(city)
  const b=finca(1893.99,-1598.49)
  if(!b || b.type!=='apartments' || b.minHeight || contorno(b).length!==11)return
  const entrada=b.facades?.get(7)?.find(t=>t.number==='94')
  if(!entrada)return
  const ancho=frente(contorno(b),9).w
  const local=alta(city,b,9,.043,ancho-.043,'office','Academia de Inglés Marbe · Villablanca','92',null,calle)
  if(!local)return
  local.aliases='Marbe Villablanca Villa Blanca academia inglés idiomas English Costa de la Luz'
  local.nombres=['Marbe','Academia Marbe','Marbe Villablanca']
  b.marbe='curva'
  b.modelo=bloque
  const norte=finca(1899.76,-1624.005),sur=finca(1888.49,-1586.83)
  for(const [zona,v,n] of [['norte',norte,10],['sur',sur,8]]){
    if(!v || v.type!=='apartments' || contorno(v).length!==n || v.minHeight)continue
    v.marbe=zona
    v.modelo=bloque
  }
  return {local,entrada}
}
