import { balconera, vuelo } from './escaparates-centro.js'
import { oficinasMendez } from './fachadas-mendez.js'
import { linkFootpaths } from './enlaces-pie.js'
import { alturaZocalo, pisosSobre, sobreZocalo } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { colocar } from './locales-centro.js'
import { bounds, nearest, offset, pose } from './math.js'
import { M } from './mesh.js'
import { connectStreet } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'

const zocalo=0xbcaa93,piedra=0xcebba0,cal=0xe0cdb1,sombra=0x816f61,metal=0x27272c,cristal=0x374957
const acceso=-3.194,alto=22.977,principal=5.181,peldaños=[.673,.514,.354,.195]
const paso=3.342,techo=principal+paso*2

function ventana(m,x,y,h,orden,detalle,barrotes=false){
  const w=barrotes?1.289:1.393
  if(!barrotes && y>principal){
    const c=orden%4===0?0xc1aa91:0xc9b49b
    paño(m,x,y,.041,w+.29,paso-.052,c,M.marble,[0,0,.7,1])
  }
  paño(m,x,y,.057,w+.146,h+.117,sombra,M.marble)
  paño(m,x,y,.063,w,h,metal,M.metal)
  paño(m,x,y-.038,.072,w-.128,h-.195,cristal,M.window)
  if(!detalle)return
  m.box(x,y-h/2-.052,.094,w+.236,.118,.185,piedra,M.marble)
  m.box(x,y-h/2+.011,.153,w+.109,.04,.067,metal,M.metal)
  for(const s of [-1,1])m.box(x+s*(w+.068)/2,y,.102,.069,h+.045,.123,piedra,M.marble)
  if(barrotes){
    for(let i=1;i<10;i++)paño(m,x,y-h/2+h*i/10,.111,w,.033,metal,M.metal)
    for(const s of [-1,1])paño(m,x+s*.391,y,.113,.035,h,metal,M.metal)
  }else{
    const cierre=h*[.168,.082,.364,.099,.063,.149,.061,.477,.07,.111,.193][orden%11]
    paño(m,x,y+(h-cierre)*.5,.092,w,cierre,0x353639,M.shutter,[0,0,w,cierre])
    paño(m,x,y-.534,.094,w,.057,metal,M.metal)
  }
}

function silleria(m,w,low,top,esquinas){
  const alto=Math.min(principal,top)-low
  paño(m,0,low+alto*.5,.019,w,alto,zocalo,M.ashlar,[0,0,w/3.337,alto/3.337])
  paño(m,0,(1.328+low)/2,.035,w,1.328-low,piedra,M.marble,[0,0,w/2.134,1])
  m.box(0,1.332,.042,w,.14,.164,zocalo,M.marble)
  if(top<=principal)return
  for(const s of esquinas){
    const ancho=Math.min(3.592,w)
    paño(m,s*(w-ancho)/2,(top+principal)/2,.021,ancho,top-principal,piedra,M.ashlar,
      [0,0,ancho/3.337,(top-principal)/3.337])
  }
  m.box(0,principal-.111,.06,w,.194,.273,piedra,M.marble)
  m.box(0,top-.097,.097,w+.076,.191,.396,sombra,M.marble)
  m.box(0,top-.272,.088,w+.028,.158,.301,piedra,M.marble)
}

function placas(m,u,detalle){
  // Las placas cuelgan entre los huecos del lado de Méndez Núñez.
  const placa=(x,y,w,h,fondo)=>{
    m.box(x,y,.213,w,h,.107,fondo,M.metal)
    if(detalle)for(const s of [-1,1])m.box(x+w*s*.432,y,.131,.066,.135,.172,metal,M.metal)
  }
  const rojo=0xb01e2d,marfil=0xfff0cc
  const x=(u(2)+u(3))/2
  placa(x,principal+paso*4,5.646,1.094,rojo)
  letters(m,'CCOO',[x-.69,principal+paso*4,.276],[1,0],4.029,1.587)
  for(const t of [-1,0,1])paño(m,x+1.958,principal+paso*4+t*.232,.275,1.317,.232,t?0x167450:marfil)
  const b=(u(3)+u(4))/2,y=principal+paso*3
  placa(b,y,5.112,.997,marfil)
  letters(m,'UGT',[b+.48,y,.276],[1,0],3.474,1.556,rojo)
  m.tube([b-1.837,y,.267],[b-1.837,y,.277],.403,.403,rojo,M.metal,16)
  placa(x,principal+paso*2,1.242,1.672,rojo)
  paño(m,x,principal+paso*2-.42,.276,1.242,.83,metal,M.metal)
  letters(m,'CGT',[x,principal+paso*2-.436,.288],[1,0],1.126,.645)
  placa(u(5),principal+paso,3.737,.884,marfil)
  letters(m,'ASEMPAL',[u(5),principal+paso,.276],[1,0],3.569,.87,0x41634c)
}

function portada(m,pie,detalle){
  for(let i=0;i<peldaños.length;i++){
    const a=pie+peldaños[i],d=.689+i*.326
    m.box(0,a-.092,d/2,4.522,.183,d,piedra,M.marble)
    if(detalle)m.box(0,a-.052,d,4.527,.053,.027,sombra,M.marble)
  }
  const bajo=pie+peldaños[0],h=4.063-bajo
  paño(m,0,bajo+h/2,.065,3.825,h+.879,cal,M.ashlar)
  paño(m,0,bajo+h/2,.081,2.573,h,metal,M.metal)
  paño(m,0,bajo+h/2,.093,2.444,h-.117,0x263138,M.window)
  const gris=0x5c5b58
  for(const s of [-1,1]){
    const x=s*1.229
    m.box(x,bajo+h/2,.135,.091,h,.084,gris,M.metal)
    m.box(s*.612,bajo+.459,.146,1.161,.916,.067,gris,M.metal)
    if(!detalle)continue
    for(let i=0;i<6;i++)paño(m,(i*.203+.052)*s,bajo+(h+.244)/2,.155,.037,h-1.566,gris,M.metal)
    m.box(s*.611,bajo+.49,.189,1.024,.774,.071,0x444448,M.metal)
    m.box(s*.127,bajo+1.164,.198,.041,.436,.115,cal,M.chrome)
  }
  m.box(0,3.414,.134,2.449,.086,.093,gris,M.metal)
  if(!detalle)return
  for(let j=-1;j<=1;j++){
    const eje=j*.728
    for(let i=0;i<12;i++){
      const punto=a=>[eje+.212*Math.sin(a),3.734+.212*Math.cos(a),.143]
      m.tube(punto(i*Math.PI/6),punto((i+1)*Math.PI/6),.023,.023,gris,M.metal,5,false)
    }
  }
  m.box(2.093,2.977,.112,.324,.315,.113,metal,M.metal)
  letters(m,'14',[2.093,2.979,.178],[1,0],.286,.257)
  for(const [j,n] of ['UGT','CGT','CCOO'].entries()){
    const y=3.313-.306*j
    m.box(1.583,y,.11,.552,.28,.106,j?cal:0xa73438,M.metal)
    letters(m,n,[1.583,y,.171],[1,0],.489,.206,j?metal:cal)
  }
}

function balconada(m,w,detalle){
  const y=principal,h=techo-y,fondo=.993
  // El balcón es un hueco de dos pisos en el cuerpo central.
  paño(m,0,y+h/2,-fondo,w,h,0xa18b76,M.marble,[0,0,w/3,h/3])
  for(const s of [-1,1]){
    m.box(s*(w+.084)/2,y+h/2,-fondo/2,.086,h,fondo+.063,piedra,M.marble)
    m.box(s*w/6,y+h/2,-.328,.493,h,.699,piedra,M.marble)
  }
  m.box(0,techo+.045,-fondo/2,w,.098,fondo+.075,zocalo,M.marble)
  m.at(pose(0,0,-fondo),()=>{
    for(let j=-1;j<=1;j++)for(let k=0;k<2;k++)
      ventana(m,j*w/3,y+1.694+k*paso,1.773,3+j+4*k,detalle)
  })
  m.box(0,y-.137,-.116,w+.437,.276,1.858,piedra,M.marble)
  m.box(0,y-.306,.174,w+.154,.091,.946,sombra,M.marble)
  paño(m,0,y+.524,.775,w+.299,1.054,metal,M.rail,[0,0,w,1])
  m.box(0,y+1.057,.775,w+.377,.064,.076,metal,M.metal)
  for(const s of [-1,1]){
    const u=s*(w+.31)/2
    m.box(u,y+1.057,.396,.061,.071,.796,metal,M.metal)
    if(detalle)for(let k=0;k<6;k++)m.box(u,y+.529,.775-.133*k,.031,1.066,.031,metal,M.metal)
  }
  if(detalle)for(let i=-3;i<=3;i++)m.box(i*1.471,y+.524,.783,.047,1.05,.044,metal,M.metal)
}

function fachada(m,b,city,detalle,calle=11){
  return volumen(m,b,city,cal,({i,x,z,w,low,yaw,wall})=>{
    if(i===calle){
      const ancho=calle?10.488:7.792,puerta=calle?acceso:acceso*w/44.68
      const l=puerta-ancho/2,r=puerta+ancho/2
      wall(-w/2,l)
      wall(r,w/2)
      wall(l,r,low,principal)
      wall(l,r,techo,alto)
      silleria(m,w,low,alto,[-1,1])
      const pie=city.land.base(...offset([x,z],puerta,0,yaw))-city.land.base(...(b.datum||[b.cx,b.cz]))
      m.at(pose(puerta,0,0),()=>{
        portada(m,pie,detalle)
        balconada(m,ancho,detalle)
      })
      // Cuatro ejes a cada lado de los tres de la balconada.
      const u=j=>puerta+j*(j<0?w/2+puerta:w/2-puerta)/5.63
      for(let j=-5;j<=5;j++){
        const a=u(j)
        if(j){
          if(j===-5){
            paño(m,a,2.351,.061,2.614,3.396,metal,M.metal)
            paño(m,a,1.996,.072,2.294,2.684,0x64645f,M.shutter)
            m.box(a,3.365,.143,2.613,.319,.347,piedra,M.marble)
          }else{
            ventana(m,a,.706,.669,j,detalle,true)
            ventana(m,a,3.057,1.879,j,detalle,true)
          }
        }
        for(let k=0;k<5;k++)if(Math.abs(j)>1 || k>=2)
          ventana(m,a,principal+1.694+k*paso,1.773,7*(j+5)+5*k,detalle)
      }
      placas(m,u,detalle)
      return
    }
    wall()
    const chaflan=i===12
    if(chaflan || i===0 || i===10 || !calle && i===1)silleria(m,w,low,alto,chaflan?[0]:[-1,1])
    if(calle && i===1 || w<2.77 || chaflan)return
    const n=Math.max(1,Math.round(w/3.46))
    for(let j=0;j<n;j++){
      const u=w*((j+.5)/n-.5)
      ventana(m,u,.713,.685,j,detalle,true)
      ventana(m,u,3.057,1.879,j,detalle,true)
      for(let k=0;k<5;k++)ventana(m,u,principal+1.694+k*paso,1.773,7*j+5*k,detalle)
    }
  })
}

// Al girar por Méndez Núñez, las tres plantas bajas de la Casa Sindical
// comparten parcela con otro inmueble en el plano simplificado.
function ala({m,b,w,y,top,base,cota,detalle,filas}){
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
  if(filas?.length){
    m.at(pose(corte/2,0,0),()=>{
      const planta=base+(top-base)/3
      paño(m,0,(y+planta)/2,.012,d,planta-y,piedra,M.ashlar)
      m.box(0,planta-.09,.126,d,.171,.267,metal,M.metal)
      oficinasMendez(m,d,planta,top,detalle)
    })
    return
  }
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
  escaleras(city,punto,acceso,yaw,y)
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
  panoramica(city,punto(13.3,18.3),punto(acceso+5.523,0),-.424)
}

// Méndez Núñez cruza Javier Sanz más al sur en el plano aproximado.
// Los dos bloques del lado de los pares forman aquí una sola fachada.
// La anchura se adapta a la acera sin variar los radios de paso.
export function* sindicalLocal(city,finca){
  const sur=finca(165.44,192.94),norte=finca(169.02,174.57)
  if(!sur || !norte)return
  const p=contorno(sur),q=contorno(norte)
  if(p.length!==4 || q.length!==4)return
  const eje=frente(p,3),punta=offset(p[0],15.153,0,eje.yaw)
  const outer=[p[3],punta,q[1],q[2],p[1],p[2]]
  const {x,z,yaw,w}=frente(outer,0)
  const punto=(u,v)=>offset([x,z],u,v,yaw)
  const puerta=acceso*w/44.68
  const centro=punto(puerta,0),y=city.land.base(...centro)
  // La manzana unida tiene una sola cubierta. Volver a indexarla con
  // la misma huella que sirve para la malla, el mapa y las colisiones.
  const indice=city.buildings.indexOf(norte)
  if(indice<0)return
  city.blocks.remove(sur,sur,4)
  city.blocks.remove(norte,norte,4)
  city.buildings.splice(indice,1)
  Object.assign(sur,bounds(outer),{outer,points:outer,datum:centro,height:alto,
    name:'Edificio de sindicatos',levels:6,modelo:(m,b,city,detalle)=>fachada(m,b,city,detalle,0)})
  city.blocks.insert(sur,sur,4)
  escaleras(city,punto,puerta,yaw,y)
  panoramica(city,punto(11.44,11.803),punto(puerta+2.743,0),-.46)
  const pie=punto(puerta,2.273),calle=punto(puerta,6.988)
  const paso={key:'EscalinataSindical',description:'Escalinata de la Casa Sindical · Javier Sanz 14',
    access:punto(puerta,.499),face:centro,pitch:-.373,hour:11.572,carAccess:calle,continueOnFoot:true,
    aliases:'Puerta de Sindicatos, junto a Méndez Núñez'}
  connectStreet(city,paso,calle,pie)
  if(!paso.streetWalk || !vistaBarrio(city,'Centro',paso))return
  const ie=city.vistasBarrio.get('Oliveros')?.get('CeliaVinas')
  const vista=city.vistasBarrio.get('Centro').get('CasaSindical')
  if(!ie || !vista)return
  const acera=['Calle de Javier Sanz',pie,punto(-16.871,2.273),[173.875,216.16],ie.access]
  // Mantener el cruce entre las dos paradas, incluso si se llega en coche.
  const esquina=[181.47,175.818],pares=punto(puerta+5.73,2.273),impares=[186.276,183.17]
  Object.assign(vista,{carAccess:esquina,continueOnFoot:true})
  connectStreet(city,vista,esquina)
  city.net.assignCrossings([[181.094,182.823]])
  const cruce=[acera[0],pie,pares,impares,vista.access]
  const pasos=[[pares,impares],[pie,calle],[esquina,vista.access]]
  yield* linkFootpaths(city,[],[acera,cruce],[paso.streetWalk,vista.streetWalk],
    (x,z)=>pasos.some(([a,b])=>nearest(x,z,a,b).d<1.24))
}

function escaleras(city,punto,puerta,yaw,y){
  for(let i=0;i<peldaños.length;i++){
    const d=.689+i*.326
    city.addStep(...punto(puerta,d/2),4.522,d,yaw,y+peldaños[i])
  }
}

function panoramica(city,access,face,pitch){
  vistaBarrio(city,'Centro',{key:'CasaSindical',description:'Casa Sindical · Javier Sanz',
    aliases:['Edificio de Sindicatos','Casa Sindical de Almería','Sindicatos del Celia Viñas','CCOO','UGT','CGT','Asempal'],
    access,face,pitch,hour:11.437})
}
