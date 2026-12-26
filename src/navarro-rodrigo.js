import { antonioMartin } from './antonio-martin.js'
import { casaGarciaAlix } from './casa-garcia-alix.js'
import { casaCapri, confiteriaCapri, entradaCapri } from './confiteria-capri.js'
import { pisosSobre, replantear } from './fincas.js'
import { aticoAlix, ayLolita, edificioAlix, plantasAlix, portalAlix } from './garcia-alix.js'
import { navarroDieciocho } from './la-villa.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { colocar } from './locales-centro.js'
import { along, bounds } from './math.js'
import { M } from './mesh.js'
import { mobiliarioNavarro } from './mobiliario-navarro.js'
import { navarroVeintidos } from './navarro-veintidos.js'
import { opticaCentral } from './opticas-paseo.js'
import { vadoAlix } from './vado-alix.js'
import { cristalera, ventana } from './ventanas.js'
import { zapateria } from './zapaterias.js'

const metal=0x323535,marfil=0xe6e1d6
const lados=[-1,1]

function portal23(m,t,w,h,detalle){
  paño(m,0,h*.5-.272,.021,w,h+.544,0x948686,M.marble)
  m.box(0,h-.409,.129,w-.376,.676,.271,metal,M.metal)
  letters(m,'EDIFICIO TORREFER II',[0,h-.413,.277],[1,0],w-1.071,.388,marfil)
  cristalera(m,0,.074,w-.662,h-.831,metal,0x354143,detalle)
  paño(m,w/2-.186,1.825,.121,.254,.243,0x233d31)
  letters(m,'23',[w/2-.186,1.825,.133],[1,0],.223,.192,marfil)
  return true
}

function balconesVerdes({m,w,y,top,plantas,detalle}){
  const n=2,d=w/n,h=(top-y)/plantas
  paño(m,0,(y+top)/2,0,w,top-y,0xc88c73,M.brick,[0,0,w/3,(top-y)/3])
  for(let j=0;j<plantas;j++){
    const v=y+j*h
    for(const s of lados){
      const x=s*d/2
      ventana(m,x,v+h*.475,.062,d-.566,h-.762,0x726057,0x434846,detalle,3)
      m.box(x,v+.123,.129,d-.284,.303,.379,marfil,M.marble)
      m.box(x,v+h-.076,.073,d-.284,.175,.237,marfil,M.marble)
      paño(m,x,v+.659,.296,d-.363,.933,0x1d4831,M.rail,[0,0,d,.916])
      m.box(x,v+1.121,.295,d-.352,.064,.073,0x21402c,M.metal)
      if(detalle)for(let k=0;k<15;k++)
        m.box(x+(k-7)*(d-.419)/14,v+.689,.315,.088,.861,.063,0x30513d,M.metal)
    }
  }
}

// El zócalo de Torrefer II comprende el último tramo de la finca
// de seis plantas y el comienzo de la torre de la esquina de Orberá.
// La calle ve nueve plantas de esa torre. Las demás se retranquean.
function torrefer(city,t,c,pisos){
  const central=t?.facades?.get(0)?.[0]
  if(central?.title!=='Óptica Central' || t.minHeight || t.plinth || t.points.length!==6)return
  Object.assign(central,{modelo:opticaCentral,number:'23'})
  const base=city.land.base(t.cx,t.cz),desnivel=city.land.base(c.cx,c.cz)-base
  const p=contorno(t),corte=along(p[0],p[1],.467)
  t.height=c.height+desnivel
  t.levels=1
  t.frentesCentro=['balcones']
  const oeste=pisosSobre(city,t,[p[0],corte,p[4],p[5]],5,pisos.height-c.height)
  oeste.frentesCentro=[balconesVerdes]
  const parcela=[corte,p[1],p[2],p[3],p[4]]
  const este=pisosSobre(city,t,parcela,8,29.09-t.height)
  este.frentesCentro=['galerias']
  const decimo=pisosSobre(city,este,[[228.93,19.193],[236.561,18.181],...parcela.slice(2)],1,3.104)
  decimo.frentesCentro=['galerias']
  const alto=pisosSobre(city,decimo,[[228.65,17.87],[235.69,16.847],...parcela.slice(2)],1,3.104)
  alto.frentesCentro=['bandas']
  pisosSobre(city,alto,[[229.216,15.54],[235.618,14.572],[235.249,9.779],[228.928,10.5]],1,3.104)
}

function torreAlix(city,b,t){
  const recorte=vadoAlix(city,b,contorno(b),edificioAlix,plantasAlix)
  const ajuste=city.land.base(b.cx,b.cz)-city.land.base(t.cx,t.cz)
  delete t.datum
  t.minHeight=22.397+ajuste
  t.height=25.518+ajuste
  t.levels=1
  t.frentesCentro=[]
  for(const i of [0,8,9])t.frentesCentro[i]=aticoAlix
  // La octava planta retrocede en ambas calles. En la novena el
  // patio norte continúa abierto y sólo sobresale la caja de escalera.
  const planta=contorno(t).slice()
  planta[0]=[202.11,19.42]
  planta[9]=[189.03,21.51]
  const novena=pisosSobre(city,t,planta,1,3.126)
  novena.frentesCentro=t.frentesCentro.slice()
  pisosSobre(city,novena,[[191.89,17.56],[197.06,16.71],[196.52,13.22],
    [194.92,13.58],[194.84,12.45],[191.2,12.83]],1,2.658)
  return recorte
}

// El extracto comparte zócalo entre tres fincas. Separar las cinco
// crujías de la confitería y su portal de los dos bloques vecinos.
// Las tres fachadas se apoyan en el mismo lindero, también por detrás.
function impares(city,finca){
  const b=finca(201.05,13.22),alto=finca(195.47,13.63)
  const c=finca(219.91,12.52),pisos=finca(219.95,13.61)
  const fila=b?.facades?.get(1),otros=c?.facades?.get(0),garcia=b?.facades?.get(0)
  if(!alto?.minHeight || !pisos?.minHeight || fila?.length!==4 || otros?.length!==2 || garcia?.length!==1)return
  const [baru,optico,ropa,portal]=fila,[capri,portal23c]=otros
  if(baru.title!=='Baru' || optico.title!=='Óptica Valdivia' || ropa.title!=='Dolores Promesas' ||
    capri.title!=='Capri' || portal.number!=='21' || garcia[0].number!=='7' || portal23c.number!=='23')return
  const p=contorno(b),q=contorno(c),r=contorno(pisos)
  if(p.length!==6 || q.length!==9 || r.length!==10 || contorno(alto).length!==10)return
  const inicio=[202.77,23.83],fondo=along(p[5],p[0],.344)
  const division=[[200.38,7.382],[206.131,6.569],fondo]
  const points=[inicio,r[3],r[2],r[1],p[3],p[4],p[5],...division.slice().reverse()]
  replantear(city,b,[p[0],p[1],inicio,...division])
  replantear(city,c,[r[3],...q.slice(1),r[1],r[2]])
  city.addBuilding({points,type:'commercial',height:12.236,levels:3},bounds(points))
  const casa=city.buildings.at(-1)
  const recorte=torreAlix(city,b,alto)
  const w=frente(contorno(b),5).w
  colocar(garcia[0],b,4,5.282-recorte,8.941-recorte).modelo=portalAlix
  Object.assign(colocar(optico,b,5,.047,10.393),{number:'19',modelo:antonioMartin,
    title:'Óptica Antonio Martín',aliases:'Centro Óptico y Auditivo · Óptica Valdivia'})
  Object.assign(colocar(ropa,b,5,10.458,w-.068),{title:'Ay Lolita',aliases:'Dolores Promesas',number:'19',modelo:ayLolita})
  b.facades=new Map([[4,garcia],[5,[optico,ropa]]])
  const d=frente(points,0).w/5
  Object.assign(colocar(baru,casa,0,.061,d-.057),{number:'21',modelo:zapateria,colorRotulo:0x372a29})
  colocar(portal,casa,0,2*d,3*d).modelo=entradaCapri
  Object.assign(colocar(capri,casa,0,3*d,5*d),{number:'21',aliases:'Confitería Bombonería Cafetería',modelo:confiteriaCapri})
  casa.facades=new Map([[0,[baru,portal,capri]]])
  casa.frentesCentro=[casaCapri]
  const patio=[along(inicio,division[0],.181),r[1],...points.slice(4)]
  const oficinas=pisosSobre(city,casa,patio,2,6.27,'office')
  oficinas.frentesCentro=['bandas']
  pisosSobre(city,oficinas,[[200.96,10.971],[201.946,17.372],[205.73,16.89],[204.75,10.39]],1,2.866,'office')
  Object.assign(colocar(portal23c,c,0,.093,6.899),{modelo:portal23,aliases:'Edificio Torrefer II'})
  c.facades.set(0,[portal23c])
  pisos.frentesCentro=[,,,balconesVerdes]
  torrefer(city,finca(229.21,15.11),c,pisos)
  pisosSobre(city,pisos,[[214.81,18.16],[213.96,12.53],[216.94,12.54],[217.62,17.75]],1,3.104)
  return [b,casa]
}

export function* navarroRodrigo(world,finca){
  const {city}=world
  navarroDieciocho(city,finca)
  const casa=finca(196.8,45.3)
  casaGarciaAlix(city,casa)
  yield
  const pares=navarroVeintidos(city,finca,casa)
  yield
  const esquina=impares(city,finca)
  if(esquina)yield* mobiliarioNavarro(world,finca,...esquina,pares)
}
