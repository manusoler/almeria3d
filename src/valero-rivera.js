import { rambla } from './ejes-centro.js'
import { distintivo, portalComercial } from './edificios-comerciales-portales.js'
import { entradaModa } from './escaparate-moda.js'
import { escaparates } from './escaparates-centro.js'
import { pisosSobre, replantear, sobreZocalo } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { pisosPaseo } from './galerias-paseo.js'
import { alta, colocar } from './locales-centro.js'
import { M } from './mesh.js'
import { optica } from './opticas-paseo.js'
import { zapateria } from './zapaterias.js'

const gris=0x5b6266,marfil=0xf5ebdf,azul=0x12597b
const puntos=perfil=>perfil.map(([u,v])=>rambla(u,v))
const calle='Calle Valero Rivera'

// Escaparate de la agencia del 49. Los carteles de destino cuelgan
// de parejas de cables y dejan una puerta entre los dos expositores.
function viajes(m,t,w,h,detalle){
  const alto=h-.772,d=(w-1.833)*.5
  paño(m,0,h*.5-.274,.034,w,h+.548,gris,M.metal)
  paño(m,0,alto*.5,.063,w-.147,alto,0x40525e,M.window)
  m.box(0,h-.381,.132,w,.754,.311,azul,M.metal)
  letters(m,'VIAJES ÁGORA',[0,h-.393,.301],[1,0],4.351,.524,marfil,null,M.backlit)
  for(const s of [-1,1]){
    const x=(w-d)*s*.5
    m.box(x,.146,.114,d,.545,.223,marfil,M.marble)
    m.box(s*.833,alto/2,.127,.072,alto,.143,marfil,M.metal)
    if(!detalle)continue
    m.box(s*.124,1.176,.126,.041,.682,.062,marfil,M.chrome)
    for(let i=0;i<3;i++){
      const u=x+(i-1)*.786
      for(const k of [-1,1])paño(m,u+k*.231,(alto+.458)*.5,.087,.013,alto-.458,marfil,M.metal)
      for(let j=0;j<3;j++){
        const a=.819+j*.654,z=.137
        paño(m,u,a,z-.024,.719,.533,marfil)
        paño(m,u,a+.039,z,.653,.363,j===0?0xabdbeb:0x84b1dc)
        m.tri([u-.323,a-.138,z+.01],[u-.129,a+.14,z+.01],[u+.266,a-.138,z+.01],
          [0x1e6a56,0xdfa751,0xa9bbc4][(i+j)%3],M.plaster,[0,0,1])
        paño(m,u,a-.181,z,.578,.033,azul)
      }
    }
  }
  return true
}

function balcones({m,w,y,top,nivel,plantas,b,cota,filas,semilla,detalle}){
  const ochava=w<1.6,n=Math.max(1,Math.round(w/3.824))
  const d=w/n,filasAltas=plantas-(b.minHeight?0:1),alto=(top-nivel-.321)/filasAltas
  paño(m,0,(y+top)/2,0,w,top-y,0xe6d6c6,M.plaster,[0,0,w/3,(top-y)/3])
  if(!b.minHeight){
    if(ochava){
      paño(m,0,(y+nivel)/2,.041,w,nivel-y,0x506273,M.window)
      paño(m,0,nivel-.459,.092,w,.791,azul,M.metal)
    }else escaparates(m,w,cota,nivel,filas,semilla,detalle)
  }
  for(let j=0;j<filasAltas;j++){
    const a=nivel+j*alto
    m.box(0,a-.018,.085,w,.197,.297,marfil,M.marble)
    paño(m,0,a+alto*.294,.021,w,.84,0xbd9e82,M.marble)
    for(let k=0;k<n;k++){
      const x=d*(k+.5-n*.5),h=alto*.579,centro=a+alto*.547
      const ancho=d*(ochava?.978:.783)
      paño(m,x,centro,.049,ancho,h,0x3f5159,M.window)
      m.box(x,centro-h*.5,.081,d,.097,.171,marfil,M.marble)
      if(!detalle || ochava)continue
      for(const s of [-1,0,1])paño(m,x+ancho*.25*s,centro,.072,.062,h,marfil,M.metal)
      const sombra=[0,.734,.913,.353,.148][(k+3*j)%5]*h
      if(sombra)paño(m,x,centro+(h-sombra)*.5,.093,ancho,sombra,0xd7d3c4,M.shutter,[0,0,ancho,sombra])
    }
  }
  m.box(0,top-.136,.156,w,.274,.427,marfil,M.marble)
}

// Al estrechar el carril entran también las parcelas catastrales del
// 5 y del 9. El 7 tiene poco frente y el buscador lo asignaba al 9.
function portales(city,finca){
  const siete=finca(313,86),nueve=finca(321.3,90.8)
  const fila=nueve?.facades?.get(3)
  const portal=fila?.find(t=>t.number==='7'),avalon=fila?.find(t=>t.title==='Avalon')
  const oficina=fila?.find(t=>t.title==='Luis Gázquez')
  if(!siete || !portal || !avalon || !oficina || contorno(nueve).length!==4)return
  siete.facades=new Map([[1,[colocar(portal,siete,1,.372,2.788)]]])
  siete.frentesCentro=[,'galerias']
  nueve.facades.set(3,[colocar(oficina,nueve,3,.051,3.456),colocar(avalon,nueve,3,6.127,13.032)])
  Object.assign(oficina,{title:'ANPE Almería',kind:'office',number:'9',colorRotulo:0x227c4a})
  avalon.number='9'
  alta(city,nueve,3,3.652,5.984,'door','','9',undefined,calle)
  nueve.frentesCentro=[,,,'ladrillo']
  nueve.levels=6
  nueve.height=19.584
  const t=pisosSobre(city,nueve,puntos([[-55.23,133.53],[-41.99,134.22],[-41.57,123.05],[-54.52,122.46]]),1,3.126)
  t.frentesCentro=['galerias']
  pisosSobre(city,t,puntos([[-50.23,132.63],[-46.08,132.84],[-45.83,128.91],[-49.98,128.69]]),1,2.172)
}

export function valeroRivera(city,finca){
  const b=finca(338.74,99.7),v=finca(335.5,80.6)
  const portal=b?.facades?.get(3)?.find(t=>t.number==='11')
  const agencia=b?.facades?.get(4)?.find(t=>t.title==='Ágora')
  if(!portal || !agencia || !v || contorno(v).length!==8 || b.name!=='Edificio Valero Ribera')return
  const p=contorno(v)
  const lindero=puntos([[-41.24,123.19],[-31.22,124.08],[-28.02,124.24]])
  replantear(city,v,[...p.slice(0,3),...lindero,...p.slice(6)])
  for(const t of v.facades?.get(6)||[]){
    if(t.title==='TOTÓ')Object.assign(t,{modelo:zapateria,colorRotulo:0x793f55,number:'44'})
    if(t.title==='Don Croissant')Object.assign(t,{number:'42',colorRotulo:0x854237})
    if(t.title==='Óptica Orberá')Object.assign(t,{modelo:optica,colorRotulo:0x34758a})
  }
  // La manzana del plano llega hasta el asfalto. Devolver los seis
  // metros de acera y seguir el giro de la ochava en cuatro paños.
  const curva=puntos([[-41.98,137.86],[-30.25,138.62],[-29.36,138.52],[-28.64,138.09],
    [-28.39,137.34],[-28.12,135.97]])
  replantear(city,b,[lindero[1],lindero[0],rambla(-41.44,127.08),...curva,lindero[2]])
  b.levels=5
  b.height=16.463
  b.frentesCentro=[]
  for(let i=3;i<=8;i++)b.frentesCentro[i]=balcones
  b.dintelesCentro=Array(9).fill(city.land.base(b.cx,b.cz)+3.79)
  b.facades=new Map([[3,[colocar(portal,b,3,6.501,9.739)]],[8,[colocar(agencia,b,8,.042,7.421)]]])
  Object.assign(agencia,{title:'Viajes Ágora',number:'49',modelo:viajes})
  const q=pisosSobre(city,b,[...curva.slice(1),...puntos([[-28.07,130.21],[-31.27,130.06]]),
    lindero[1],...puntos([[-36.84,123.61],[-36.02,127.43],[-36.34,133.27],
      [-41.74,133.06],[-41.84,135.06],[-32.29,135.44],[-32.44,138.48]])],1,3.114)
  q.frentesCentro=Array(5).fill(balcones)
  q.frentesCentro[q.points.length-1]=balcones
  pisosSobre(city,b,puntos([[-41.74,133.06],[-36.34,133.27],[-36.02,127.43],[-41.44,127.08]]),2,5.67)
  portales(city,finca)
  concordia(city,finca)
}

function concordiaFrente(datos){
  const {m,w,y,nivel,cota,filas,semilla,detalle}=datos
  paño(m,0,(y+nivel)*.5,0,w,nivel-y,0xb19882,M.marble)
  escaparates(m,w,cota,nivel,filas,semilla,detalle)
  pisosPaseo(datos,0xdac0a6,4.478,8)
}

// El soportal de la parada del 47 quedaba a menos de un metro de los
// pilares de la marquesina. La línea de viviendas sigue la de Ágora.
function concordia(city,finca){
  const b=finca(318.7,125.67),c=finca(301.62,152.28),d=finca(308.79,107.08)
  const cajero=c?.facades?.get(2)?.find(t=>t.title==='Caixabank')
  const portal=b?.facades?.get(0)?.find(t=>t.number==='47')
  const local=b?.facades?.get(0)?.find(t=>t.title==='Targobank')
  if(!cajero || !portal || !local || b.name!=='Edificio Concordia' || !c.plinth)return
  const [alto]=sobreZocalo(city,c)
  const p=contorno(b),q=contorno(c)
  if(!alto || p.length!==5 || q.length!==5)return
  const extremo=rambla(-28.41,179.91)
  replantear(city,b,[extremo,rambla(-28.71,146.42),rambla(-41.25,146.05),...p.slice(3)])
  b.levels=7
  b.height=22.58
  b.frentesCentro=[concordiaFrente,'galerias']
  b.dintelesCentro=[city.land.base(...b.points[1])+3.732]
  colocar(portal,b,0,13.412,16.523)
  colocar(local,b,0,24.534,33.417)
  Object.assign(local,{aliases:local.title,title:b.name,kind:'office',number:'47',colorRotulo:0x635c57})
  const ocho=d?.facades?.get(2)?.find(t=>t.number==='8' && t.kind==='door')
  if(ocho){
    d.facades.set(2,d.facades.get(2).filter(t=>t!==ocho))
    b.facades.set(1,[colocar(ocho,b,1,3.862,6.892)])
  }
  const t=pisosSobre(city,b,puntos([[-30.86,179.76],[-30.82,148.97],[-41.41,148.97],[-41.83,178.9]]),1,3.126)
  t.frentesCentro=['galerias','galerias']
  pisosSobre(city,t,puntos([[-32.54,169.2],[-32.54,165.42],[-40.23,165.44],[-40.22,168.67]]),1,2.44)
  replantear(city,c,[...q.slice(0,2),rambla(-34.223,210.724),rambla(-27.26,204.24),extremo])
  colocar(cajero,c,2,.084,frente(c.points,2).w-.088)
  cajero.number='43'
  const avenida='Avenida Federico García Lorca'
  c.frentesCentro=[,,'galerias','galerias']
  alto.frentesCentro=[,,,,'galerias','galerias']
  const caja=alta(city,c,3,1.162,8.213,'bank','Cajamar','45',portalComercial,avenida)
  if(caja)caja.sello=distintivo(caja.title)
  alta(city,c,3,8.415,10.759,'door','','45',undefined,avenida)
  const aranda=d?.facades?.get(2)?.find(t=>t.title==='Manuel Aranda')
  if(aranda && aranda.r-aranda.l>7){
    aranda.modelo=entradaModa
    d.frentesCentro=[,,'ladrillo']
  }
}
