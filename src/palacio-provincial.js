import { flag } from './brisa.js'
import { letters } from './lettering.js'
import { paño, volumen } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { pose } from './math.js'
import { forjaLirola, miradorLirola } from './miradores-diputacion.js'
import { cancela, palmeta, portadaTallada, rejaBaja } from './portada-diputacion.js'
import { drawFronts } from './tiendas.js'

const crema=0xf1dbb8,arena=0xceb087,ocre=0xb99c75,blanco=0xf6f3e7,hierro=0x302a25
const piedra=0xdec7a1,cobre=0x84633f,sombra=0x6a523b,vidrio=0x647078
const lados=[-1,1]
export const alturaPalacio=12.147

// El zócalo recoge el desnivel de las tres calles. La imposta y las
// cornisas de los dos pisos, en cambio, dan la vuelta al palacio a nivel.
function sillares(m,l,r,bajo,detalle){
  const u=(l+r)/2,w=r-l
  if(!detalle){
    paño(m,u,(bajo+5.661)/2,0,w,5.661-bajo,piedra,M.marble)
    paño(m,u,1.432,.027,w,.113,crema,M.marble)
    return
  }
  m.box(u,(bajo+1.462)/2,.043,w,1.462-bajo,.196,arena,M.marble)
  m.box(u,1.439,.075,w,.166,.271,crema,M.marble)
  m.box(u,1.185,.071,w,.073,.197,piedra,M.marble)
  paño(m,u,.364,.152,w,.026,ocre)
  paño(m,u,3.511,0,w,4.328,ocre)
  for(let i=0;i<8;i++){
    const y=1.526+.509*i
    m.box(u,y+.244,.029,w,.481,.105,piedra,M.marble)
  }
}

function cornisa(m,w,detalle){
  paño(m,0,8.314,0,w,5.363,0xe1bdb5,M.brick,[0,0,w/2.42,5.363/2.42])
  if(!detalle){
    m.box(0,5.607,.119,w+.078,.394,.508,crema,M.marble)
    paño(m,0,11.287,0,w,1.72,piedra,M.marble)
    m.box(0,11.135,.24,w+.172,.378,.736,crema,M.marble)
    return
  }
  for(const [h,a,d,c] of [[5.389,.074,.223,arena],[5.568,.29,.357,crema],[5.766,.132,.52,piedra],
    [10.428,.106,.167,piedra],[10.649,.37,.31,crema],[10.913,.149,.48,arena],
    [11.052,.101,.744,crema],[11.216,.267,.538,piedra],[11.439,.119,.734,crema]])
    m.box(0,h,d*.377,w+d*.26,a,d,c,M.marble)
  const n=Math.max(2,Math.round(w/3.876))
  paño(m,0,11.754,0,w,.735,arena,M.marble)
  m.box(0,12.068,.011,w+.045,.157,.313,crema,M.marble)
  const k=Math.round(w/.418)
  for(let i=0;i<k;i++)m.box(((i+.5)/k-.5)*w,10.825,.348,.156,.321,.482,piedra,M.marble)
  for(let i=0;i<n;i++){
    const u=((i+.5)/n-.5)*w,d=w/n
    paño(m,u,11.773,.019,d-.215,.463,0x92745c)
    paño(m,u,11.789,.049,d-.205,.48,crema,M.balustrade,[0,0,d*.657,1])
    m.box(u-d/2,11.822,.042,.192,.664,.252,crema,M.marble)
  }
}

function ventanal(m,h,y,detalle,bajo){
  const ancho=bajo?1.416:1.519
  paño(m,0,y,.094,ancho+.196,h+.156,sombra)
  paño(m,0,y,.115,ancho,h,vidrio,M.window)
  for(const s of lados){
    m.box(s*(ancho*.5+.116),y,.115,.209,h+.186,.293,arena,M.marble)
    paño(m,s*(ancho*.5+.048),y,.274,.066,h+.125,crema)
    if(detalle)m.box(s*(ancho*.5+.115),y+h/2-.078,.168,.267,.194,.314,crema,M.marble)
  }
  paño(m,0,y,.151,.078,h,blanco)
  if(detalle){
    for(const s of lados)paño(m,s*(ancho/2-.038),y,.155,.076,h,blanco)
    for(let i=1;i<5;i++)paño(m,0,y+h*(i/5-.5),.159,ancho,.036,blanco)
  }
  if(bajo){
    paño(m,0,y,.303,ancho,h,hierro,M.rail,[0,0,ancho*.889,1])
    for(const d of [-.862,.48,1.267])paño(m,0,y+d,.316,ancho+.038,.044,hierro,M.metal)
    rejaBaja(m,ancho)
    for(const s of lados)palmeta(m,s*(ancho*.5+.116),1.534,.293)
  }
}

// Frontones con mascarones sobre las balconeras del piso noble.
function remate(m,detalle){
  m.box(0,9.628,.136,2.104,.219,.365,crema,M.marble)
  m.tri([-1.06,9.718,.237],[1.06,9.718,.237],[0,10.047,.237],arena,M.marble)
  for(const s of lados){
    m.at(pose(s*.53,9.881,.209,0,0,-s*.309),()=>m.box(0,0,0,1.126,.091,.133,crema,M.marble))
  }
  if(!detalle)return
  m.ellipsoid(0,9.939,.221,.245,.31,.169,crema,M.marble,8,4)
  m.ellipsoid(0,9.91,.307,.183,.223,.118,ocre,M.marble,8,4)
  m.ellipsoid(0,9.893,.371,.12,.17,.107,crema,M.marble,7,5)
  m.ellipsoid(0,9.887,.46,.039,.061,.039,arena,M.marble,5,3)
}

function vano(m,{principal,distancia,centro,arco,detalle,sotano}){
  if(!detalle){
    for(const y of centro?[7.681]:[2.941,7.681]){
      const h=y<5?2.708:3.535
      paño(m,0,y+.105,.038,2.073,h+.397,crema,M.marble)
      paño(m,0,y,.068,1.576,h,y<5?0x474440:vidrio,M.window)
    }
    if(principal){
      const w=distancia<2?3.762:2.358,z=centro?1.092:.744
      m.box(0,5.756,z/2,w,.194,z,crema,M.marble)
      forjaLirola(m,0,6.311,z,w,.918,false)
    }
    return
  }
  if(!centro){
    ventanal(m,2.721,2.941,detalle,true)
    if(!arco){
      m.box(0,4.517,.123,2.153,.214,.359,arena,M.marble)
      m.box(0,4.651,.131,2.318,.084,.524,crema,M.marble)
      if(detalle)for(let k=-2;k<=2;k++)
        m.ellipsoid(k*.173,4.721,.133,.107,.166-.036*Math.abs(k),.096,piedra,M.marble,6,3)
    }
    if(!arco && sotano){
      paño(m,0,.546,.156,1.158,.504,hierro)
      for(let j=0;j<9;j++){
        const a=j*Math.PI/9,b=a+Math.PI/9
        m.tri([.579*Math.cos(a),.795+.171*Math.sin(a),.161],
          [.579*Math.cos(b),.795+.171*Math.sin(b),.161],[0,.79,.162],hierro)
      }
      if(detalle)paño(m,0,.568,.181,1.116,.493,0x827568,M.rail,[0,0,1.14,1])
    }
  }
  ventanal(m,3.535,7.681,detalle,false)
  remate(m,detalle)
  if(principal){
    const ancho=centro?3.977:distancia===1?3.824:2.376,d=centro?1.092:.744
    m.box(0,5.744,d/2,ancho,.226,d+.076,crema,M.marble)
    forjaLirola(m,0,6.311,d,ancho,.91,detalle)
    for(const s of lados){
      m.at(pose(s*ancho/2,0,d/2,s*Math.PI/2),()=>forjaLirola(m,0,6.311,0,d,.916,false))
    }
  }else forjaLirola(m,0,6.188,.264,1.526,.589,detalle)
}

function banderas(m){
  for(const [x,colores] of [[-1.621,[0x00824b,blanco,0x00824b]],
    [0,[0xc20c25,0xffcb25,0xc20c25]],[1.621,[0xf1ece7,0x95222d,0xf1ece7]]]){
    m.post(x,5.852,1.115,4.413,.033,cobre,M.metal,7)
    m.ellipsoid(x,10.3,1.115,.067,.067,.067,0xd4a03e,M.metal,7,5)
    m.at(pose(x,10.02,1.14,1.983+x*.269,0,-.485),()=>{
      flag(m,0,0,0,1.131,1.68,colores,{stripe:x<0?1/3:x>0?.416:.25})
    })
  }
}

function farol(m,u){
  m.box(u,7.806,.11,.214,.87,.158,hierro,M.metal)
  m.tube([u,7.681,.098],[u,8.118,.818],.071,.044,hierro,M.metal,6)
  m.tube([u,7.887,.098],[u,8.111,.723],.027,.052,hierro,M.metal,5)
  m.post(u,8.072,.831,.227,.072,hierro,M.metal,6,.193)
  m.post(u,8.268,.831,.597,.165,0xffebc6,M.lamp,6,.235)
  for(const s of lados)m.tube([u+s*.156,8.263,.91],[u+s*.228,8.876,.955],.019,.022,hierro,M.metal,4)
  m.post(u,8.832,.831,.126,.278,hierro,M.metal,6,.203)
  m.post(u,8.946,.831,.174,.198,hierro,M.metal,6,.023)
}

function placa(m,x,texto){
  m.box(x,3.717,.108,.976,.39,.062,crema,M.marble)
  paño(m,x,3.717,.145,.911,.327,0xfffcf4,M.marble)
  letters(m,'CALLE',[x,3.791,.151],[1,0],.428,.127,hierro)
  letters(m,texto,[x,3.66,.151],[1,0],.891,.162,hierro)
}

export const cajaEscalera=4.128,anchoAcceso=2.152,huella=.314,alzada=.146,peldanos=9
export const dintel=4.247

function entrada(m,bajo,detalle){
  paño(m,0,(dintel+5.661)/2,.081,anchoAcceso,5.661-dintel,piedra,M.marble)
  banderas(m)
  if(!detalle){
    paño(m,0,2.081,.029,anchoAcceso,4.375,0x423730)
    return
  }
  for(const s of lados){
    for(const x of [1.223,1.741]){
      m.box(s*x,(4.48+bajo)/2,.161,.205,4.48-bajo,.389,piedra,M.marble)
      m.box(s*x,4.325,.273,.269,.197,.409,crema,M.marble)
      m.box(s*x,5.369,.284,.279,.463,.474,arena,M.marble)
      m.tube([s*x,5.025,.168],[s*x,5.743,.816],.081,.162,crema,M.marble,7)
    }
    m.box(s*1.472,(4.431+bajo)/2,.126,.318,4.431-bajo,.241,crema,M.marble)
    m.box(s*1.482,.582,.126,.853,1.654,.622,piedra,M.marble)
    m.box(s*1.482,1.422,.144,.912,.115,.674,crema,M.marble)
  }
  paño(m,1.461,2.677,.265,.268,.181,0x243b26)
  letters(m,'17',[1.461,2.677,.275],[1,0],.254,.21,crema)
  m.box(0,4.536,.151,4.106,.215,.574,arena,M.marble)
  m.box(0,4.713,.166,4.296,.136,.626,crema,M.marble)
  letters(m,'DIPUTACIÓN PROVINCIAL',[0,5.095,.208],[1,0],2.239,.261,0x55391c)
  portadaTallada(m)
  // El zaguán acaba en la cancela de madera y vidrio, detrás de la escalera.
  const largo=cajaEscalera,medio=anchoAcceso/2
  m.box(0,dintel+.094,-largo/2,anchoAcceso,.188,largo+.137,sombra)
  for(const s of lados){
    m.box(s*(medio+.05),2.073,-largo/2,.107,4.407,largo+.144,ocre,M.marble)
    m.tube([s*.921,1.019,-.034],[s*.921,2.197,-peldanos*huella],.037,.037,cobre,M.metal,7)
  }
  m.box(0,-.058,.113,2.158,.136,.351,crema,M.marble)
  for(let i=1;i<=peldanos;i++){
    const y=i*alzada
    m.box(0,y-.078,-(i-.5)*huella,anchoAcceso,.157,huella,crema,M.marble)
    if(detalle)m.box(0,y-.022,-(i-1)*huella,anchoAcceso,.045,.055,ocre,M.marble)
  }
  const alto=peldanos*alzada
  m.box(0,alto-.102,-(largo+peldanos*huella)/2,anchoAcceso,.204,largo-peldanos*huella,crema,M.marble)
  cancela(m,alto,-largo)
  forjaLirola(m,0,3.978,.043,anchoAcceso,.5,true)
}

// El retranqueo de la última crujía no lleva balcones. Las distancias
// entre huecos fijan también la posición de las luces del alumbrado.
export function distribucionPalacio(i,w,real){
  const principal=i===2,esquina=i===1 || i===3
  const corte=real && (i===0 || i===4)?5.883:0
  const l=-w/2+(i===0?corte:0),r=w/2-(i===4?corte:0),d=r-l
  const n=esquina?1:principal?real?9:7:Math.round(d/4.183)
  const paso=(d-.62)/n,luces=[]
  if(!esquina && i!==5)for(let j=0;j<n-1;j++){
    if(principal?[1,n-3].includes(j):j%3===0)luces.push((j+1-n/2)*paso)
  }
  return {principal,esquina,corte,d,u:(l+r)/2,n,paso,luces}
}

function ala(m,{i,w,low},cota,real,detalle){
  const {principal,esquina,corte,d,u,n,paso,luces}=distribucionPalacio(i,w,real),bajo=low-cota
  if(i===5 || corte){
    const vecino=i===5?w:corte
    const x=i===5?0:i===0?-w/2+corte/2:w/2-corte/2
    paño(m,x,(bajo+alturaPalacio)/2,0,vecino,alturaPalacio-bajo,piedra,M.plaster)
    m.box(x,11.967,.051,vecino,.36,.226,crema,M.marble)
    for(let k=0;k<Math.floor(vecino/3.09);k++){
      const x1=x+vecino*((k+.5)/Math.floor(vecino/3.09)-.5)
      paño(m,x1,8.91,.068,1.488,2.063,sombra)
      paño(m,x1,8.91,.086,1.368,1.956,vidrio,M.window)
    }
    if(i===5)return
  }
  m.at(pose(u,0,0),()=>{
    if(principal){
      sillares(m,-d/2,-anchoAcceso/2,bajo,detalle)
      sillares(m,anchoAcceso/2,d/2,bajo,detalle)
      entrada(m,bajo,detalle)
    }else sillares(m,-d/2,d/2,bajo,detalle)
    cornisa(m,d,detalle)
    for(let j=0;j<n;j++){
      const distancia=Math.abs(j-(n-1)/2),centro=principal && distancia===0
      const x=(j-(n-1)/2)*paso
      m.at(pose(x,0,0),()=>vano(m,{principal,distancia,centro,arco:esquina && i===1,detalle,sotano:i!==0 && bajo<.458}))
    }
    if(detalle && !esquina){
      for(const x of luces)farol(m,x)
      if(principal)placa(m,-d*.5+.62,'NAVARRO RODRIGO')
      if(i===0)placa(m,d*.5-.614,real?'JUAN LEAL':'REYES CATÓLICOS')
      if(i===4 && real)placa(m,-d*.5+.617,'GARCÍA ALIX')
    }
    if(esquina)miradorLirola(m,d,i===1,detalle)
  })
}

export function casaLirola(m,b,city,detalle){
  const {cota,perfil}=b.palacio,y=city.land.base(b.cx,b.cz)
  volumen(m,{...b,outer:perfil},city,piedra,o=>{
    m.at(pose(0,cota,0),()=>ala(m,o,cota,city.survey,detalle))
  },b.height,0xbba38a)
  if(b.facades)for(const rows of b.facades.values())drawFronts(m,rows,city,y+b.height,y+5.623,detalle)
  return true
}
