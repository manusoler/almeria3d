import { letters } from './lettering.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { alta, fincasCentro } from './locales-centro.js'
import { pose } from './math.js'
import { M } from './mesh.js'

const ladrillo=0xfff0da,piedra=0xe1b68b,crema=0xffefda,hierro=0x5d5650,azul=0x33403e,oro=0xffdb82
const lados=[-1,1]
const calle='Calle Costa de la Luz'

function academia(m,y,detalle){
  const fondo=0x618b83,banda=0x302a25
  paño(m,0,y+1.483,.023,3.718,3.187,banda)
  for(const [x,w] of [[-1.024,1.598],[.199,.746],[1.23,1.174]]){
    paño(m,x,y+1.302,.041,w,2.733,fondo,M.glass)
    paño(m,x,y+1.069,.048,w,2.241,0x709690,M.metal)
    paño(m,x,y+2.434,.057,w,.356,azul)
  }
  m.box(0,y+2.859,.103,3.788,.445,.152,banda,M.metal)
  letters(m,'ACADEMIA DE INGLÉS',[-.687,y+2.854,.186],[1,0],2.132,.283,oro,null,M.backlit)
  letters(m,'MARBE',[1.119,y+2.863,.186],[1,0],1.261,.352,oro,null,M.backlit)
  if(!detalle)return
  for(const s of lados){
    m.box(s*1.798,y+3.307,.188,.041,.045,.428,hierro,M.metal)
    m.box(s*1.798,y+3.267,.351,.185,.092,.183,banda,M.metal)
  }
  m.box(1.639,y+1.143,.116,.036,.398,.051,crema,M.metal)
  m.box(-.011,y+.025,.076,3.711,.094,.185,crema,M.marble)
  letters(m,'NIÑOS Y ADULTOS',[-1.056,y+2.429,.064],[1,0],1.406,.113,oro)
  letters(m,'92',[1.251,y+2.425,.064],[1,0],.193,.152,oro)
  // Los vinilos parten del paño izquierdo y dejan libre la hoja de acceso.
  for(const [j,w] of [.879,1.134,.749].entries()){
    paño(m,-1.724+w/2,y+2.061-j*.128,.067,w,.047,oro)
  }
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
