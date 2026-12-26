import { balconera, vuelo } from './escaparates-centro.js'
import { alturaZocalo, pisosSobre, sobreZocalo } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { colocar } from './locales-centro.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { vistaBarrio } from './vistas-barrio.js'

const zocalo=0xb39b84,piedra=0xe0c7a6,cal=0xf8e8d1,sombra=0x856f60,metal=0x403f3c,cristal=0x45535d
const acceso=-3.194,alto=22.977,principal=5.181,peldaños=[.673,.514,.354,.195]

function ventana(m,x,y,h,orden,detalle,barrotes=false){
  const w=barrotes?1.292:1.524
  paño(m,x,y,.095,w+.197,h+.191,sombra,M.marble)
  paño(m,x,y,.11,w+.083,h+.111,cal,M.metal)
  paño(m,x,y,.126,w,h,cristal,M.window)
  if(!detalle)return
  m.box(x,y-h/2-.078,.151,w+.316,.13,.177,piedra,M.marble)
  paño(m,x,y,.144,.063,h,cal,M.metal)
  if(barrotes){
    for(let i=-3;i<=3;i++)paño(m,x+i*.181,y,.181,.028,h,metal,M.metal)
    for(const s of [-1,1])paño(m,x,y+h*s*.32,.184,w+.056,.03,metal,M.metal)
  }else{
    paño(m,x,y+h*.223,.143,w,.076,cal,M.metal)
    const cierre=h*[.067,.132,.52,.06,.763,.23,.087,.07,.948,.438,.307][orden%11]
    paño(m,x,y+(h-cierre)*.5,.165,w,cierre,0xe2ddd1,M.shutter,[0,0,w,cierre])
  }
}

function silleria(m,w,low,top,esquinas){
  const alto=Math.min(principal,top)-low
  paño(m,0,low+alto*.5,.019,w,alto,piedra,M.ashlar,[0,0,w/3.337,alto/3.337])
  paño(m,0,(1.328+low)/2,.035,w,1.328-low,zocalo,M.marble,[0,0,w/2.134,1])
  m.box(0,1.332,.042,w,.14,.164,sombra,M.marble)
  if(top<=principal)return
  for(const s of esquinas){
    const ancho=Math.min(3.128,w)
    paño(m,s*(w-ancho)/2,(top+principal)/2,.021,ancho,top-principal,piedra,M.ashlar,
      [0,0,ancho/3.337,(top-principal)/3.337])
  }
  m.box(0,principal-.111,.06,w,.194,.273,piedra,M.marble)
  m.box(0,top-.176,.117,w+.076,.35,.485,piedra,M.marble)
  m.box(0,top-.478,.088,w+.028,.272,.301,cal,M.marble)
}

function banderola(m,x,nombre,color,detalle){
  const w=1.293,h=4.389,y=13.349
  m.box(x,y,.155,w,h,.119,color,M.metal)
  for(const s of [-1,1])m.box(x,y+s*h*.5,.106,w+.138,.069,.271,metal,M.chrome)
  if(!detalle)return
  if(nombre==='ASEMPAL')letters(m,nombre,[x,y,.226],[1,0],w-.069,.327)
  else{
    const paso=h/(nombre.length+.916)
    for(let i=0;i<nombre.length;i++)
      letters(m,nombre[i],[x,y+paso*((nombre.length-1)/2-i),.225],[1,0],w-.093,1.164)
  }
}

function balconada(m,pie,detalle){
  const w=8.615,y=principal,h=3.262
  for(let i=0;i<peldaños.length;i++){
    const a=pie+peldaños[i],d=.689+i*.326
    m.box(0,a-.092,d/2,4.522,.183,d,piedra,M.marble)
    if(detalle)m.box(0,a-.052,d,4.527,.053,.027,sombra,M.marble)
  }
  const bajo=pie+peldaños[0],techo=4.188
  paño(m,0,(bajo+techo)/2,.107,4.555,techo-bajo,metal,M.metal)
  for(const s of [-1,1]){
    m.box(s*2.39,(bajo+techo)/2,.119,.388,techo-bajo,.327,zocalo,M.marble)
    for(let j=0;j<2;j++)paño(m,s*(.528+j*1.037),bajo+1.251,.139,.938,2.411,cristal,M.window)
    paño(m,s*1.053,(techo+bajo+2.505)*.5,.147,1.998,techo-bajo-2.692,cristal,M.window)
    if(detalle){
      m.box(s*.131,bajo+1.12,.173,.041,1.044,.099,cal,M.chrome)
      m.box(s*2.973,bajo+1.666,.134,.616,.936,.147,metal,M.metal)
      letters(m,s<0?'14':'UGT',[s*2.973,bajo+1.676,.222],[1,0],.462,.316,cal)
    }
  }
  m.box(0,4.489,.151,5.194,.563,.388,zocalo,M.marble)
  letters(m,'CASA SINDICAL',[0,4.487,.357],[1,0],4.527,.464,metal)

  // Tres vanos con dos soportes esbeltos y una baranda corrida.
  m.box(0,y-.169,.483,w+.242,.304,1.108,piedra,M.marble)
  m.box(0,y+h,.294,w+.169,.216,.728,piedra,M.marble)
  paño(m,0,y+h*.5,.11,w,h,sombra,M.marble)
  for(let i=-1;i<=1;i++){
    const u=i*w/3
    paño(m,u,y+1.411,.147,2.261,2.697,cristal,M.window)
    if(detalle)for(const d of [-1,0,1])paño(m,u+d*1.107,y+1.411,.166,.077,2.701,cal,M.metal)
  }
  for(const u of [-.5,-1/6,1/6,.5])m.box(w*u,y+h/2,.306,.277,h,.67,piedra,M.marble)
  paño(m,0,y+.548,1.012,w,1.081,metal,M.rail,[0,0,w,1])
  m.box(0,y+1.063,1.015,w+.129,.073,.072,metal,M.metal)
  for(const s of [-1,1]){
    m.box(w*s*.5,y+1.063,.802,.066,.074,.461,metal,M.metal)
    m.box(w*s*.5,y+.519,1.016,.057,1.064,.057,metal,M.metal)
  }
}

function fachada(m,b,city,detalle){
  return volumen(m,b,city,cal,({i,x,z,w,low,yaw,wall})=>{
    wall()
    const principalCalle=i===11,chaflan=i===12
    if(principalCalle || chaflan || i===0 || i===10)
      silleria(m,w,low,alto,chaflan?[0]:[-1,1])
    if(i===1 || w<2.77 || chaflan)return
    const n=principalCalle?15:Math.max(1,Math.round(w/3.071))
    for(let j=0;j<n;j++){
      const u=principalCalle?acceso+(j-6)*(j<6?(w*.5+acceso)/6.5:(w*.5-acceso)/8.5):w*((j+.5)/n-.5)
      const puerta=principalCalle && Math.abs(j-6)<=1
      if(!puerta){
        ventana(m,u,.713,.685,j,detalle,true)
        ventana(m,u,3.257,2.213,j,detalle)
      }
      for(let k=0;k<5;k++)if(!puerta || k)
        ventana(m,u,principal+1.773+k*3.342,1.928,7*j+5*k,detalle)
    }
    if(!principalCalle)return
    const pie=city.land.base(...offset([x,z],acceso,0,yaw))-city.land.base(b.cx,b.cz)
    m.at(pose(acceso,0,0),()=>balconada(m,pie,detalle))
    for(const [u,n,c] of [[-13.526,'CCOO',0xab2228],[-7.622,'UGT',0xbf2025],[1.314,'CGT',0x353435],
      [7.307,'ASEMPAL',0x255276]])banderola(m,u,n,c,detalle)
  })
}

// Al girar por Méndez Núñez, las tres plantas bajas de la Casa Sindical
// comparten parcela con otro inmueble en el plano simplificado.
function ala({m,b,w,y,top,base,cota,detalle}){
  const corte=10.635,d=w-corte
  paño(m,0,(top+y)/2,0,w,top-y,cal,M.plaster,[0,0,w/3,(top-y)/3])
  const nivel=b.nivelSindical
  m.at(pose(-d/2,nivel,0),()=>{
    silleria(m,corte,y-nivel,top-nivel,[1])
    for(let j=-1;j<3;j++){
      const x=(j-.5)*corte/4
      const suelo=cota(x-d/2)-nivel
      if(suelo<.931)ventana(m,x,.822,.606,4,detalle,true)
      ventana(m,x,3.257,2.213,j+1,detalle)
      for(let k=0;k<2;k++)ventana(m,x,principal+1.773+k*3.342,1.928,4+k+j,detalle)
    }
  })
  for(let i=0;i<5;i++){
    const x=corte/2+(i-2)*d/5
    const primera=base+(top-base)/3
    balconera(m,x,cota(x)+.082,1.759,primera-cota(x)-.694,piedra,detalle,false)
    for(let k=0;k<2;k++){
      const h=primera+.153+(top-primera)/2*k
      balconera(m,x,h,1.482,2.316,piedra,detalle,true)
      vuelo(m,x,h,1.876,.427,piedra,detalle)
    }
  }
}

export function casaSindical(city,finca){
  const b=finca(218.61,168.99),alaBaja=finca(201.09,160.24)
  const portal=b?.facades?.get(11)?.[0]
  if(portal?.number!=='14' || b.name!=='Edificio de sindicatos' || contorno(b).length!==13)return
  const p=contorno(b),{x,z,w,yaw}=frente(p,11)
  const punto=(u,v)=>offset([x,z],u,v,yaw)
  const entrada=punto(acceso,0),y=city.land.base(...entrada)
  b.modelo=fachada
  b.levels=6
  b.height=alto
  const centro=w*.5+acceso
  colocar(portal,b,11,centro-2.261,centro+2.261)
  for(let i=0;i<peldaños.length;i++){
    const d=.689+i*.326
    city.addStep(...punto(acceso,d/2),4.522,d,yaw,y+peldaños[i])
  }
  if(alaBaja && contorno(alaBaja).length===8 && alaBaja.levels===3){
    // La esquina de Javier Sanz está dos metros por debajo del centro
    // de la parcela contigua. Continuar la sillería desde su misma cota.
    alaBaja.nivelSindical=city.land.base(b.cx,b.cz)
    const h=alaBaja.nivelSindical+12.409-city.land.base(alaBaja.cx,alaBaja.cz)
    const ajuste=h-alaBaja.height
    alturaZocalo(city,alaBaja,h)
    for(const piso of sobreZocalo(city,alaBaja))piso.height+=ajuste
    alaBaja.frentesCentro=[]
    alaBaja.frentesCentro[7]=ala
  }
  pisosSobre(city,b,[[219.68,165.86],[222.91,166.15],[223.51,159.34],[220.31,159.07]],1,2.719)
  pisosSobre(city,b,[p[2],p[3],[223.32,152.63],[216.15,151.98]],1,2.719)
  vistaBarrio(city,'Centro',{key:'CasaSindical',description:'Casa Sindical · Javier Sanz',
    aliases:['Edificio de Sindicatos','Casa Sindical de Almería','CCOO','UGT','CGT','Asempal'],
    access:punto(13.3,18.3),face:entrada,pitch:-.358,hour:11.437})
}
