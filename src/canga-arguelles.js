import { giroRambla, rambla } from './ejes-centro.js'
import { pisosSobre } from './fincas.js'
import { plant } from './landscape.js'
import { contorno, paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { portalRambla } from './locales-neyra.js'
import { M } from './mesh.js'
import { cristalera, ventana } from './ventanas.js'

const cal=0xfffaeb,piedra=0xe7dcca,cerco=0x433f3a,granito=0x78726d,azul=0x455b67
const calle='Calle Doctor Giménez Canga-Argüelles'

// Escaparates corridos en los dos lados de la esquina. La entrada a
// viviendas interrumpe el primer tramo junto al quiebro del edificio.
function zocalo({m,w,nivel,y,cota,filas,detalle,i},n){
  paño(m,0,(y+nivel)/2,.011,w,nivel-y,granito,M.marble,[0,0,w/4,(nivel-y)/4])
  m.box(0,nivel-.137,.152,w,.274,.388,piedra,M.marble)
  const l=filas?.at(-1)?.r || 0,d=(w-l)/n
  if(d<1.46)return
  for(let j=0;j<n;j++){
    const x=-w*.5+l+(j+.5)*d,v=cota(x),h=nivel-v-.623
    if(i===14 && !j){
      const a=d-.416
      paño(m,x,v+h*.5-.073,.082,a,h+.146,cerco,M.metal)
      paño(m,x,v+1.273,.106,a-.196,2.597,0x807d79,M.shutter,[0,0,a,2.6])
      m.box(x,v+2.603,.207,a,.132,.276,cerco,M.metal)
      if(detalle){
        for(let k=0;k<8;k++)paño(m,x+(k-3.5)*a*.105,v+2.174,.132,a*.086,.126,cerco,M.metal)
        m.box(x+a*.484,v+1.162,.178,.14,.326,.139,0xbbbdbb,M.chrome)
      }
    }else{
      cristalera(m,x,v-.067,d-.39,h+.067,cerco,azul,detalle)
      if(detalle)for(const a of [.893,.984])paño(m,x,v+a,.193,d-.681,.037,cal)
    }
    m.box(x,nivel-.43,.146,d-.39,.277,.167,cerco,M.metal)
    if(detalle)for(const s of [-1,1])paño(m,x+s*d*.314,nivel-.45,.249,.29,.042,cal,M.lamp)
  }
}

// Los pilares de fachada remontan cinco plantas. Tras la primera fila
// corrida se alternan ventanales, celosías y antepechos de vidrio.
function fachada(datos){
  const {m,i,w,top,nivel,plantas,y,detalle,semilla}=datos
  const n=i===0?2:i===14 || i===15?3:Math.max(1,Math.round(w/4.657))
  const d=w/n,h=(top-nivel-.556)/(plantas-1)
  paño(m,0,(top+y)/2,0,w,top-y,piedra,M.marble,[0,0,w/3,(top-y)/3])
  zocalo(datos,n)
  if(d<1.79)return
  const principal=i===0 || i>=14
  const vuelo=principal?.567:.162
  for(let k=0;k<=n;k++){
    const x=(d-.482/n)*(k-n/2)
    m.box(x,(top+nivel)/2,vuelo*.5,.485,top-nivel,vuelo+.147,cal,M.marble)
  }
  for(let j=0;j<plantas-1;j++){
    const v=nivel+h*j
    m.box(0,v+h,vuelo*.5,w,.289,vuelo+.184,cal,M.marble)
    for(let k=0;k<n;k++){
      const x=(k+.5-n/2)*d,ancho=d-.639
      const t=(semilla+7*k+3*i+j*11)%13
      const galeria=principal && j>0 && (i===0 || k!==1)
      const b=galeria?.154:j===0?.406:.809
      const alto=h-b-.318
      ventana(m,x,v+b+alto*.5,.03,ancho,alto,cerco,t<4?0x53646c:azul,detalle,Math.round(ancho/1.26))
      if(!j)paño(m,x,v+.203,.035,ancho,.406,cerco,M.metal)
      if(detalle && j && t<5){
        const f=alto*(.231+t*.142)
        paño(m,x,v+b+alto-f*.5,.156,ancho-.059,f,0xbfb5a4,M.shutter,[0,0,ancho,f])
      }
      if(!galeria)continue
      paño(m,x,v+.594,vuelo,ancho,1.008,0x68828a,M.glass)
      m.box(x,v+1.103,vuelo,ancho,.052,.066,cerco,M.metal)
      if(!detalle)continue
      for(const s of [-1,1])m.box(x+s*ancho*.166,v+.608,vuelo,.018,.994,.044,cal,M.chrome)
      const lado=k%2?-1:1
      for(let a=0;a<5;a++)
        m.box(x+lado*(ancho*.5-.069-.146*a),v+h*.5,vuelo-.066,.059,h-.266,.223,0xb3987b,M.metal)
    }
  }
  m.box(0,top-.24,vuelo*.5,w,.482,vuelo+.207,cal,M.marble)
}

function atico({m,w,top,nivel,plantas,detalle}){
  const alto=top-nivel,h=alto/plantas
  paño(m,0,nivel+alto/2,0,w,alto,piedra,M.marble)
  if(w>1.635){
    const n=Math.max(1,Math.round(w/4.69)),d=w/n
    for(let i=0;i<plantas;i++){
      const y=nivel+h*i
      for(let j=0;j<n;j++){
        ventana(m,d*(j+.5-n/2),y+h*.524,.038,d*.664,h*.535,cerco,azul,detalle)
      }
      m.box(0,y+.142,.053,w,.284,.235,cal,M.marble)
    }
  }
  m.box(0,top-.122,.102,w,.244,.248,cal,M.marble)
}

function terraza(city,base,p,plantas,h){
  const b=pisosSobre(city,base,p.map(([u,v])=>rambla(u,v)),plantas,h)
  b.frentesCentro=p.map(()=>atico)
  return b
}

export function esquinaCanga(city,b){
  if(!b || b.minHeight || b.plinth || contorno(b).length!==16 || b.facades?.size)return
  // Sobre el solar de Sevillana. La línea de cornisa gira a seis alturas
  // y los volúmenes del interior escalonan la azotea en torno al patio.
  b.height=20.487
  b.levels=6
  b.dintelesCentro=[]
  b.frentesCentro=[]
  for(const i of [0,1,2,3,8,14,15]){
    b.frentesCentro[i]=fachada
    b.dintelesCentro[i]=city.land.base(b.cx,b.cz)+4.193
  }
  alta(city,b,15,.211,3.713,'door','','2',portalRambla,calle)
  city.net.assignCrossings([[...rambla(30.61,-76.08),false]])
  // Seguir el bordillo ligeramente oblicuo, dejando libre el portal.
  for(const u of [38.24,45.087,55.814,62.145]){
    const p=rambla(u,-72.124-.0145*(u-27.75))
    const t=plant(city,...p,'tree',5.827+.643*Math.sin(u),giroRambla-.0145)
    if(t)Object.assign(t,{copa:'extendida',alcorque:true,y:city.land.base(...p)+.091})
  }
  const a=terraza(city,b,[[36.22,-68.06],[36.23,-56.11],[34.86,-56.11],[34.86,-55.14],
    [44.58,-55.08],[44.55,-60.38],[52.59,-60.37],[52.61,-57.48],[53.07,-57.46],[53.01,-50.21],
    [63.61,-50.21],[63.87,-61.39],[57.63,-61.41],[57.63,-65.42],[53.92,-65.42],[53.91,-67.97]],2,5.749)
  const t=terraza(city,a,[[37.49,-65.38],[37.48,-55.12],[44.58,-55.08],[44.55,-60.38],
    [52.59,-60.37],[52.61,-57.48],[58.05,-57.53],[58.09,-54.44],[63.62,-54.4],[63.87,-61.39],
    [57.63,-61.41],[57.63,-65.42]],1,2.721)
  terraza(city,t,[[37.53,-65.38],[37.49,-57.67],[42.56,-57.63],[42.56,-55.09],[44.58,-55.08],
    [44.55,-60.38],[52.59,-60.37],[52.61,-57.48],[57.77,-57.53],[57.82,-60.26],[55.56,-60.31],
    [55.55,-62.01],[51.93,-61.96],[51.91,-63.77],[48.62,-63.74],[48.61,-65.4]],1,2.502)
}
