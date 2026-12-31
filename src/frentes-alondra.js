import { escaparates } from './escaparates-centro.js'
import { cartel, numero, vitrina } from './huecos-tiendas.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, fincasCentro } from './locales-centro.js'
import { bounds } from './math.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xfff9e9,aluminio=0xdddbd7,vidrio=0x465059,acero=0x585457,carbon=0x2d2726
const burdeos=0x9b2625,granate=0x8e3231,rojo=0xc94538,azul=0x265d9b
const arcilla=0xcd8667,ocre=0xc89547,malva=0xe6b3ac,miel=0xecbd82
const teja=0xad6953,crema=0xe8c5a1

function cierre(m,x,y,w,h,detalle){
  paño(m,x,y+h/2,.055,w,h,acero,M.metal)
  paño(m,x,y+h/2,.066,w-.137,h-.087,aluminio,M.metal)
  if(detalle)for(let i=.157;i<h-.063;i+=.138)paño(m,x,y+i,.073,w-.153,.023,0x97918a)
}

function satelco(m,t,w,h,detalle){
  const a=h-.741
  paño(m,0,h*.5-.224,.019,w,h+.458,granate,M.ashlar,[0,0,w/3.061,h/3.061])
  cierre(m,-w*.186,0,w*.472,a,detalle)
  ventana(m,w*.284,a*.582,.044,w*.224,a*.755,cal,vidrio,detalle,2,true)
  cartel(m,'SATELCO',0,h-.388,.217,w,.673,burdeos)
  if(detalle)numero(m,w*.055,2.117,'12')
  return true
}

function cafeteria(m,t,w,h,detalle){
  const a=h-.752
  paño(m,0,h/2-.186,.024,w,h+.437,azul,M.marble,[0,0,w/2.63,h/2.63])
  paño(m,0,a*.495,.046,w-.724,a,rojo,M.metal)
  for(const s of [-1,1]){
    paño(m,w*.216*s,a*.49,.067,w*.411,a-.071,aluminio,M.metal)
    paño(m,w*.216*s,a*.49,.081,w*.411-.139,a-.217,burdeos,M.metal)
    if(detalle)m.box(s*.114,1.261,.113,.042,.423,.059,cal,M.chrome)
  }
  paño(m,0,a-.191,.099,w-.737,.334,cal)
  letters(m,'CAFETERÍA · BAR',[0,a-.191,.112],[1,0],w-.81,.222,rojo)
  cartel(m,'DE TOÑI',0,h-.363,.177,w,.642,azul,0xff774d)
  if(detalle)paño(m,.652,1.583,.117,.401,.573,cal)
  return true
}

function ortopedia(m,t,w,h,detalle){
  const a=h-.673
  paño(m,0,h/2-.207,.018,w,h+.481,azul,M.metal)
  for(const s of [-1,1]){
    vitrina(m,w*.339*s,.376,w*.279,a-.496,detalle,aluminio,M.services,0,s<0?.248:.714)
    paño(m,w*.182*s,a*.5,.087,.164,a,cal,M.marble)
  }
  vitrina(m,0,0,w*.319,a,detalle,cal,M.services,0,.591,true)
  if(detalle)paño(m,0,a*.5,.175,w*.319,a,acero,M.rail,[0,0,w*.182,1.23])
  cartel(m,'ORTOPEDIA BOLA AZUL',0,h-.333,.179,w,.596,0x203f74)
  if(detalle)for(const s of [-1,1]){
    const x=s*(w/2-.497)
    m.tube([x,h-.333,.181],[x,h-.333,.211],.236,.236,azul,M.lamp,16)
    letters(m,'+',[x,h-.333,.22],[1,0],.384,.386,cal)
  }
  return true
}

// La banda de Satelco dobla la esquina. La calle baja hacia la plaza,
// de modo que cada cierre toma la altura de su propio tramo de acera.
function lateral({m,w,nivel,cota,detalle}){
  const n=4,d=w/n
  for(let i=0;i<n;i++){
    const u=(i+.5)*d-w/2,h=cota(u),alto=nivel-.804-h
    paño(m,u,(h+nivel-.394)/2,.022,d,nivel-h+.394,i>=2?crema:granate,M.ashlar)
    if(!i){
      vitrina(m,u,h+.298,d-.633,alto-.362,detalle,carbon,M.services,3,.657)
      // Muestrario de placas con pulsadores tras el cristal.
      if(detalle)for(const s of [-1,0,1]){
        const x=u+s*.641
        m.box(x,h+1.019,.098,.519,.893,.072,aluminio,M.metal)
        paño(m,x,h+1.269,.144,.423,.271,carbon,M.glass)
        for(let j=0;j<3;j++){
          const y=h+1.029-j*.146
          paño(m,x-.043,y,.144,.284,.089,cal)
          m.box(x+.162,y,.147,.079,.081,.043,acero,M.metal)
        }
      }
    }else if(i===1){
      ventana(m,u,h+1.516,.044,2.074,1.676,acero,vidrio,detalle)
      cartel(m,'PORTEROS',u,h+1.711,.173,2.435,.487,burdeos)
      cartel(m,'AUTOMÁTICOS',u,h+1.231,.173,2.435,.423,burdeos)
    }else cierre(m,u,h,d-.418,alto,detalle)
  }
  cartel(m,'ELECTRÓNICA',-w*.235,nivel-.426,.218,w*.53,.677,burdeos)
}

function casa({m,b,i,w,y,nivel,top,cota,semilla,detalle,filas}){
  const {color,pisos,tipo}=b.alondra
  const torre=tipo==='torre',mostaza=tipo==='mostaza',bar=tipo==='bar' && i===2
  const tienda=tipo==='satelco' && i===1
  const alzado=top-nivel-.26,h=alzado/pisos
  paño(m,0,(y+top)/2,0,w,top-y,color,mostaza?M.plaster:M.brick,[0,0,w/3.417,(top-y)/3.137])
  paño(m,0,(y+nivel)/2,.014,w,nivel-y,torre?0x9c7d68:crema,M.ashlar,[0,0,w/3,1.3])
  if(tienda)lateral({m,w,nivel,cota,detalle})
  else if(tipo==='garage'){
    cierre(m,-w*.266,cota(-w*.266),4.013,nivel-cota(-w*.266)-.241,detalle)
    for(const s of [-1,1]){
      const u=w*(.229+s*.136)
      ventana(m,u,cota(u)+1.601,.032,2.053,1.562,cal,vidrio,detalle)
      if(detalle)paño(m,u,cota(u)+1.603,.192,2.071,1.585,acero,M.rail)
    }
    numero(m,-.63,nivel-.745,'25')
  }else if(tipo==='terraza'){
    cierre(m,w*.252,cota(w*.252),3.124,nivel-cota(w*.252)-.287,detalle)
    paño(m,-w*.177,nivel-1.6,.049,3.911,2.692,vidrio,M.glass)
    paño(m,-w*.177,nivel-1.6,.081,3.933,2.701,cal,M.rail,[0,0,2,1.6])
    cartel(m,'21',-w*.177,nivel-.196,.187,1.566,.346,0xa74470)
    m.box(0,nivel+.322,.329,w-.432,.789,.745,cal,M.plaster)
  }else escaparates(m,w,cota,nivel,filas,semilla,detalle)
  const n=torre?(w>28?10:5):Math.max(1,Math.round(w/(mostaza?2.871:3.353)))
  const d=(w-.386)/n
  const mirador=mostaza || bar || tipo==='rosa'
  const ancho=mostaza?w*.714:w*.583,x=mostaza?0:-w*.128
  if(mirador){
    m.box(x,nivel+alzado*.5,.254,ancho,alzado,.527,mostaza?ocre:0xc2b29f,M.plaster)
    m.box(x,nivel-.038,.288,ancho+.077,.127,.605,aluminio)
  }
  for(let j=0;j<n;j++){
    const u=d*(j+.5-n/2)
    const z=mirador && Math.abs(u-x)<ancho*.5?.54:.029
    const l=torre && j%3===0?d*.796:Math.min(d*.574,1.667)
    if(torre && detalle && j%3===1)m.box(u-d*.5,nivel+alzado*.5,.271,.431,alzado,.56,teja,M.brick)
    for(let k=0;k<pisos;k++){
      const v=nivel+(k+.464)*h
      const persiana=(j+3*k+semilla)%7
      ventana(m,u,v,z,l,Math.min(h*.613,1.479),cal,vidrio,detalle,2)
      if(persiana<4){
        const alto=persiana===0?1.417:.297+persiana*.141
        paño(m,u,v+.737-alto/2,z+.091,l-.074,alto,aluminio,M.metal)
      }
      if(detalle && !torre && !mirador && persiana===5){
        m.box(u,v-1.026,z+.196,.748,.416,.401,aluminio,M.metal)
        paño(m,u,v-1.024,z+.404,.419,.298,acero,M.rail)
      }
    }
  }
  m.box(0,top-.099,.086,w,.196,.236,cal)
}

function finca(b,lados,pisos,height,tipo,color){
  if(!b || b.minHeight || b.plinth || lados.some(i=>!contorno(b)[i]))return
  b.alondra={tipo,pisos,color}
  b.height=height
  b.levels=pisos+1
  for(const i of lados)(b.frentesCentro??=[])[i]=casa
  return b
}

export function* frentesAlondra(city,locales){
  const busca=fincasCentro(city)
  const casa=(x,z,...resto)=>finca(busca(x,z),...resto)
  // El 12 falta en el extracto. Adaptar los dos fondos de la parcela a
  // las medianeras del 14 y del 19, sin ocupar el quiebro de la acera.
  const points=[[1326.856,-954.125],[1317.952,-955.598],[1310.369,-941.852],
    [1321.161,-940.966],[1324.438,-948.594]]
  const box=bounds(points)
  if(city.available(points,box)){
    city.addBuilding({points,height:13.717,type:'apartments'},box)
    const b=finca(city.buildings.at(-1),[0,1],3,13.717,'satelco',arcilla)
    const w=frente(contorno(b),0).w
    locales.satelco=alta(city,b,0,.063,w-.056,'store','Satelco Electrónica','12',satelco,'Calle Alondra')
  }
  casa(1287.8,-958.8,[0,1,2,3],10,34.563,'torre',teja)
  casa(1326.6,-947.2,[0],3,13.43,'rosa',malva)
  casa(1337.9,-946.1,[7],3,13.173,'mostaza',cal)
  yield
  const sur='Calle Profesor Mulián'
  const bar=casa(1309.8,-934.8,[1,2],4,16.134,'bar',teja)
  if(bar){
    locales.toni=alta(city,bar,2,.134,4.729,'cafe','De Toñi','19',cafeteria,sur)
    if(locales.toni)locales.toni.detalleDireccion='Rótulo histórico'
  }
  casa(1319.2,-933.9,[3],1,6.92,'terraza',cal)
  casa(1333.6,-931.8,[0],4,16.017,'garage',teja)
  const orto=casa(1303.3,-901.9,[0,1,2,3],3,13.224,'bola',miel)
  if(orto){
    locales.bola=alta(city,orto,1,.628,12.119,'store','Ortopedia Bola Azul','2',ortopedia,sur)
    if(locales.bola)locales.bola.nombres=['Bola Azul de San Luis',sur+' 2']
  }
  yield
}
