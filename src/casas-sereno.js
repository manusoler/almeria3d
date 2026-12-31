import { edificio } from './edificio-calle.js'
import { forja, placa, portada, ventana } from './huecos-almedina.js'
import { frente, maceta, paño, reja } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { aplique } from './murec.js'
import { portalesVilches } from './portales-vilches.js'
import { panel } from './viviendas.js'

const cal=0xfff6e5,azul=0x284b84,rosa=0xd77468,coral=0xcf5837
const piedra=0xe1c6a9,hierro=0x313336,madera=0x744c32,rojo=0xb23162

function balaustres(m,w,h,detalle){
  const n=Math.max(2,Math.floor(w/.267)),b=w/n
  m.box(0,h+.658,.024,w,.098,.257,cal,M.plaster)
  for(const s of [-1,1])m.box(s*(w-.226)*.5,h+.339,.006,.226,.734,.286,cal,M.plaster)
  if(!detalle)return paño(m,0,h+.319,.027,w,.641,cal,M.rail,[0,0,w,.74])
  for(let j=1;j<n;j++){
    const x=(j-n/2)*b
    m.post(x,h,.018,.286,.057,cal,M.plaster,5,.078)
    m.post(x,h+.286,.018,.201,.078,cal,M.plaster,5,.033)
    m.post(x,h+.487,.018,.131,.035,cal,M.plaster,5,.068)
  }
}

function buganvilla(m,x,y){
  for(let j=0;j<3;j++){
    const a=x+(j-1)*.321,z=.17+.083*j
    m.tube([x,y+.412,-.259],[a,y+.119,z],.024,.018,madera,M.iroko,4)
    for(let i=0;i<6-j;i++){
      const u=a+Math.sin(j*.72+i*3.874)*.095,v=y+.17-i*.191
      m.ellipsoid(u,v,z,.215,.186,.166,i%2?0x4c6831:0x688639,M.grass,6,4)
      if((j+i)%3!==1)m.ellipsoid(u+.067,v-.088,z+.113,.107,.099,.098,i%2?rojo:0xe54663,M.plain,6,4)
    }
  }
}

function rombos(m,w,cota){
  // Dos hileras de azulejos, recortadas en los extremos del zócalo.
  const n=Math.ceil(w/.628),a=w/n*.5
  for(let i=0;i<n;i++)for(let j=0;j<2;j++){
    const u=(2*i+1-n)*a,y=cota-(j+.5)*.564
    m.quad([u-a,y,.052],[u,y-.277,.052],[u+a,y,.052],[u,y+.277,.052],0xe9e5d5,M.porcelain)
  }
}

function pergola(m,w,h,detalle){
  for(const x of [-1,1]){
    for(const z of [-2.781,-.376])m.post(x*(w/2-.224),h,z,2.371,.055,hierro,M.metal,5)
    m.box(x*(w/2-.224),h+2.35,-1.549,.108,.146,2.834,madera,M.iroko)
  }
  for(const z of [-2.781,-.376])m.box(0,h+2.21,z,w,.144,.123,madera,M.iroko)
  if(detalle)for(let i=0;i<15;i++)m.box(0,h+2.47,-2.889+i*.191,w-.227,.052,.113,0xd4ac76,M.iroko)
  else m.box(0,h+2.4,-1.6,w-.251,.067,2.72,0xbca070,M.plaster)
}

function juntoEncuentro(n,c){
  return ({m,w,nivel,h,detalle,low})=>{
    const esquina=n===12,rombo=n===14,ultima=n===16
    const marco=ultima?azul:cal,suelo=nivel(0),zócalo=suelo+(rombo?1.224:.81)
    const q={curva:esquina,marco,madera:esquina?cal:hierro,detalle}
    const x=n===8?-.644:w/2-.899
    panel(m,0,low,.012,w,zócalo-low,ultima?azul:rombo?0xd39b93:0xdfcec0,
      ultima || rombo?M.plaster:M.ashlar,[0,0,w/2,(zócalo-low)/2])
    if(rombo && detalle)rombos(m,w,zócalo)
    m.box(0,zócalo,.025,w,.054,.096,marco,M.plaster)
    if(n===8 || n===10)q.madera=madera
    portada(m,x,nivel(x),.917,2.323,q,String(n))
    const y=nivel(-x)+.691,blanca=n===10 || esquina
    ventana(m,-x,y,.949,1.581,blanca?{...q,detalle:false}:q,n)
    if(blanca && detalle){
      reja(m,-x,y+.789,.191,1.055,1.638,cal)
      for(const s of [-1,1]){
        m.box(-x,y+.789+s*.469,.19,1.07,.037,.039,cal,M.metal)
        m.box(-x+s*.52,y+.787,.104,.041,1.624,.176,cal,M.metal)
      }
    }
    const remate=h-.13
    m.box(0,remate,.013,w,.166,.228,cal,M.plaster)
    if(esquina && detalle){
      placa(m,0,suelo+2.954,'SERENO')
      for(const s of [-1,1])for(let i=0;i<10;i+=2)
        m.box(s*(w*.5-.087),suelo+.192+i*.346,.04,.219,.324,.117,piedra,M.plaster)
    }
    if(n===12 || n===8)balaustres(m,w,h,detalle)
    else forja(m,0,h+.035,.024,w,.807,detalle)
    if(n===8)return
    if(ultima)pergola(m,w,h,detalle)
    if(rombo || n===10){
      // La planta superior queda detrás de la terraza, separada del
      // portal que da al callejón. El hueco mira al oeste.
      const z=rombo?-1.486:-1.947
      m.box(0,h+1.438,z-2.835,w-.134,2.883,5.67,rombo?coral:c,M.plaster)
      m.box(0,h+2.878,z-2.835,w-.035,.167,5.831,piedra,M.plaster)
      paño(m,-.337,h+1.417,z+.04,1.206,1.66,cal,M.iroko)
      paño(m,-.337,h+1.421,z+.06,1.013,1.451,0x596562,M.window)
      if(detalle)forja(m,-.337,h+.72,z+.143,1.108,.924,false)
    }
    if(!detalle)return
    if(rombo){
      buganvilla(m,-w*.202,h+.673)
      // El follaje queda detrás de la baranda y cuelga hacia la calle.
      for(let j=0;j<3;j++){
        const a=(j-1)*.866,y=h+.983+Math.cos(j*2.445)*.172
        m.post(a,h,-.469,y-h,.024,madera,M.iroko,5)
        m.ellipsoid(a,y,-.469,.492,.462,.377,j===1?0x718341:0x507039,M.grass,7,5)
        m.ellipsoid(a+.083,y+.315,-.534,.286,.311,.374,0x668342,M.grass,6,4)
        m.ellipsoid(a+.241,y-.124,-.141,.089,.129,.143,rojo,M.plain,6,4)
      }
    }
    if(esquina){
      m.box(-.556,h+.707,.116,1.068,.189,.247,0xb85e3e,M.plaster)
      for(let j=0;j<5;j++){
        const u=-.978+.222*j
        m.ellipsoid(u,h+.861-j%2*.179,.224,.15,.167,.136,0x51723b,M.grass,6,4)
        m.ellipsoid(u,h+.797-j%2*.181,.351,.087,.089,.073,j%2?rojo:cal,M.plain,5,4)
      }
    }
    for(const s of [-1,0,1])if(!esquina || s===1)maceta(m,s*w*.264,h+.706,.046,.128+s*.016,s?rojo:cal)
    if(rombo)maceta(m,-w*.412,h+.709,.043,.144,0xdd6841)
  }
}

// Casas de una o dos alturas en la bajada al Reducto. Apoyar la
// puerta en la acera, incluso cuando el terreno sube por detrás.
function baja(n,c,i,plantas,u){
  return ({m,w,nivel,h,detalle,low,i:lado})=>{
    const principal=i===lado
    const liso=[3,5,7,9,38,44,54].includes(n)
    const marco=n===3?0x418572:n===38?0x944938:liso?cal:piedra
    const q={curva:n===40,marco,madera:n===3?0x335844:madera,detalle}
    const y=nivel(0),zócalo=y+.964
    const azulejo=n===2 || n===46 || n===50 || n===52
    panel(m,0,low,.013,w,zócalo-low,n===38?0x92453c:azulejo?0xd4aa93:liso?0xc1ac96:0xb89c86,
      azulejo?M.porcelain:M.ashlar,[0,0,w/2,(zócalo-low)/2])
    if(detalle)m.box(0,zócalo,.031,w,.064,.091,marco,M.plaster)
    const alto=y+3.256,x=principal?u:0
    if(principal){
      portada(m,x,nivel(x),w<3.12?.871:.937,2.369,q,String(n))
      if(w>6)aplique(m,w/2-.733,alto+.053)
    }
    const huecos=principal?(w>4.8?[-w*.314,w*.311]:w<3.16?[]:[-x]):(w>6?[-w*.215,w*.231]:[0])
    for(const a of huecos)if(!principal || Math.abs(a-x)>1.21)ventana(m,a,nivel(a)+.872,.941,1.495,q,n)
    for(let k=1;k<plantas;k++){
      const abajo=alto+(k-1)*3.086
      m.box(0,abajo,.048,w,.112,.166,marco,M.plaster)
      for(const a of w>5.8?[-w*.288,0,w*.288]:[0]){
        const v=n===38 || n===36 || n===9
        ventana(m,a,abajo+(v?.308:.731),1.051,v?2.081:1.689,q,k+n,v)
      }
    }
    m.box(0,h-.107,.042,w+.023,.151,.239,marco,M.plaster)
    if(detalle && n===9 && !principal)placa(m,-w*.313,alto-.504,'ENCUENTRO')
    if(!principal)return
    if(n===44 || n===52 || n===58)balaustres(m,w,h,detalle)
    if(n===46 || n===50 || n===60 || n===5)forja(m,0,h,.031,w,.75,detalle)
    if(n===44 || n===52 || n===54){
      const a=n===44?3.77:2.739
      m.box(0,h+a/2,-6.812,w-.257,a,6.667,c,M.plaster)
      m.box(0,h+a,-6.812,w-.146,.138,6.789,piedra,M.plaster)
      paño(m,.031,h+1.347,-3.464,1.212,1.34,hierro,M.shutter)
    }
    if(!detalle)return
    if(n===2)placa(m,w*.311,alto+.371,'SERENO')
    if(n===44 || n===58)maceta(m,w*.267,h+.709,.043,.137,rojo)
  }
}

export function* casasSereno(city,sitios){
  const calle='Calle Cruces Bajas',cruces=portalesVilches(city,sitios,calle)
  const sereno=portalesVilches(city,sitios,'Calle Sereno')
  function alzado(x,z,n,i,c,plantas=1,u=.769,extra){
    const vecino=n<=16?sereno:cruces,b=vecino.finca(x,z)
    if(!b || !b.outer[i])return
    const lado=frente(b.outer,i)
    const pie=city.land.base(lado.x,lado.z)-city.land.base(b.cx,b.cz)
    const volado=(n===14 || n===10) && plantas===2
    const h=pie+(volado?3.849:3.98+(plantas-1)*3.086)
    const frenteCalle=extra==null?[i]:[i,extra]
    const pintar=n>=8 && n<=16 && !(n%2)?juntoEncuentro(n,c):baja(n,c,i,plantas,u)
    edificio(b,h,c,frenteCalle,pintar)
    if(volado || n===16 || n===44 || n===52 || n===54)b.height+=n===44?3.875:3.027
    b.levels=plantas
    vecino.puerta(n,b,i,u)
  }
  alzado(-691.525,-1.44,36,2,0xe2ac48,2,-.18)
  alzado(-698.38,-3.152,38,2,0xb85237,2,.119)
  alzado(-706.36,-4.492,40,2,0xe3baa2,2,-.536)
  yield
  alzado(-719.83,-6.86,44,0,0xbba18d)
  alzado(-723.345,-5.795,46,0,0xcb9e84)
  alzado(-726.62,-5.065,48,0,0xda9271,2,-.783)
  alzado(-730.055,-4.045,50,0,0xd39872,2)
  alzado(-733.455,-3.04,52,0,0xd69b77)
  alzado(-736.81,-2.02,54,0,0xcc8766)
  yield
  alzado(-743.395,.425,58,0,cal,2)
  alzado(-747.28,1.73,60,0,0xdab891,2,-.717)
  alzado(-757.636,6.785,2,1,0xe4b28e,2,.966,2)
  alzado(-767.427,-3.615,3,0,0xf2eed9,3,0)
  alzado(-768.437,-7.02,5,0,0xd5c4a8,1,0)
  alzado(-767.199,-9.7,7,0,0xe6c995,2,0)
  alzado(-767.512,-13.44,9,2,cal,2,.751,3)
  yield
  alzado(-750.275,-7.965,8,4,0xc18a6e,1,-.644)
  alzado(-753.1,-10.475,10,2,0xe2938b,2,1.16)
  alzado(-752.86,-14.395,12,6,coral,1,.975)
  alzado(-752.365,-17.93,14,6,rosa,2,.8)
  alzado(-752.01,-21.35,16,2,cal,1,1.01)
}
