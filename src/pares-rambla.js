import { rambla } from './ejes-centro.js'
import { escaparates } from './escaparates-centro.js'
import { pisosSobre } from './fincas.js'
import { contorno, paño } from './levante-arquitectura.js'
import { M } from './mesh.js'

const crema=0xe3d8c5,perfil=0x594a40,blanco=0xf5ebde

function lonja({m,w,y,cota,filas,nivel,top,semilla,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,0xbeb9b0,M.marble)
  escaparates(m,w,cota,nivel,filas,semilla,detalle)
  m.box(0,top-.12,.135,w,.24,.341,crema,M.marble)
}

// Miradores poligonales y tramos de terraza entre ellos. Los pequeños
// paños en diagonal son los retornos de las ventanas, incluyen un solo
// vidrio y comparten los forjados con el frente de cuatro hojas.
function miradores({m,w,nivel,top,plantas,semilla,i,detalle},terraza=false){
  const h=(top-nivel-.423)/plantas,retorno=w<1.46
  const huecos=Math.max(1,Math.round(w/(terraza?4.7:4.1))),d=w/huecos
  const volado=terraza && !retorno?.79:.08
  paño(m,0,(nivel+top)/2,0,w,top-nivel,terraza?0xe5bba4:crema,terraza?M.brick:M.marble,[0,0,w/3,(top-nivel)/3])
  for(let j=0;j<plantas;j++){
    const y=nivel+h*j,z=y+.968
    m.box(0,y+.024,volado/2,w,.197,volado+.153,blanco,M.marble)
    const b=terraza?.242:.916,alto=h-b-.213
    for(let k=0;k<huecos;k++){
      const n=(semilla+7*j+5*i+2*k)%13
      const x=d*(k+.5-huecos*.5),ancho=d-(retorno?.064:terraza?.674:.185)
      paño(m,x,y+b+alto*.5,.024,ancho+.046,alto+.048,perfil)
      paño(m,x,y+b+alto*.5,.047,ancho,alto,n<4?0x596060:0x435665,M.window)
      if(!terraza)paño(m,x,y+.504,.026,d-.03,.729,0xc0ad97,M.marble)
      if(!detalle)continue
      const hojas=retorno?1:Math.max(2,Math.round(ancho/.863))
      for(let a=1;a<hojas;a++)paño(m,x+ancho*(a/hojas-.5),y+b+alto/2,.067,.053,alto,perfil,M.metal)
      if(!retorno && n>=5){
        const cierre=alto*[.861,.128,.462,.676,.348][n%5]
        paño(m,x,y+b+alto-cierre*.5,.084,ancho,cierre,n%4?blanco:0xa08671,M.shutter,[0,0,ancho,cierre])
      }
      if(terraza && !retorno){
        m.box(x-d*.5+.053,y+h*.5,volado*.5,.106,h,.823,crema,M.marble)
        if(n===4 || n===10){
          const l=x-ancho*.5,r=l+ancho
          m.quad([l,y+h-.611,.816],[r,y+h-.611,.816],[r,y+h-.163,.113],[l,y+h-.163,.113],0x758264,M.cloth)
        }
      }
    }
    if(terraza && !retorno){
      paño(m,0,z-.398,volado,w,.859,0x514234,M.rail,[0,0,w,1])
      m.box(0,z+.045,volado,w,.073,.103,perfil,M.metal)
    }
  }
  m.box(0,top-.256,volado/2,w,.534,volado+.19,blanco,M.marble)
}

const alzado=d=>miradores(d,true)
const puntos=p=>p.map(([u,v])=>rambla(u,v))
const rectangulo=(a,b,c,d)=>puntos([[a,b],[a,d],[c,d],[c,b]])

// El fondo edificado del bajo es mucho mayor que el de las viviendas.
// Sobre la policlínica se conservan los dos patios de luces incluso al
// retirarse la planta once. Los casetones se elevan sobre el núcleo.
export function policlinicaRambla(city,b){
  if(!b || b.minHeight || b.plinth || contorno(b).length!==9)return
  b.levels=1
  b.height=5.133
  b.frentesCentro=[,lonja]
  const frente=[[34.76,162.56],[34.76,166.68],[35.73,167.17],[35.74,170.43],[34.76,170.94],
    [34.76,175.08],[35.76,175.6],[35.77,178.56],[34.76,179.11],[34.77,182.85],[35.8,183.41],
    [35.8,186.63],[34.76,187.18],[34.77,191.09],[35.83,191.66],[35.84,195.41]]
  const t=pisosSobre(city,b,puntos([...frente,[57.11,195.4],[57.09,162.54]]),9,26.695)
  const patios=[rectangulo(44.579,169.114,49.015,172.925),rectangulo(44.582,185.368,49.019,188.99)]
  const atico=pisosSobre(city,t,rectangulo(36.272,162.56,57.102,195.4),1,2.978)
  t.holes=atico.holes=patios
  t.frentesCentro=Array(frente.length-1).fill(miradores)
  atico.frentesCentro=[alzado]
  const q=pisosSobre(city,atico,rectangulo(37.937,162.56,56.794,195.4),1,2.971)
  q.holes=patios
  q.frentesCentro=[miradores]
  for(const [a,d] of [[168.72,173.25],[184.83,189.58]])
    pisosSobre(city,q,rectangulo(37.91,a,44.571,d),1,2.283)
  pisosSobre(city,q,rectangulo(49.022,170.86,56.79,187.16),1,2.721)
}

// La esquina de Gregorio Marañón tiene dos alas con un ángulo entrante.
// La galería comercial une las dos, el primer piso se retira hasta diez
// metros y el cuerpo corto sobre el café se queda en tres plantas.
export function esquinaMarañon(city,b){
  if(!b || b.minHeight || b.plinth || contorno(b).length!==32)return
  b.height=4.813
  b.levels=1
  b.frentesCentro=[]
  for(const i of [0,1,11,12,17,19,31])b.frentesCentro[i]=lonja
  const p=[[40.42,135.73],[40.42,139.93],[39.35,139.93],[37.55,140.43],[37.55,142.85],
    [39.35,143.44],[39.32,147.12],[37.64,147.12],[37.64,152.15],[37.35,152.2],
    [37.35,155.4],[36.63,155.4],[36.65,162.56],[48.96,162.56],[48.95,154.45],
    [51.55,154.1],[51.55,148.36],[52.4,148.36],[52.4,147.78],[54.4,147.78],
    [54.4,143.08],[66.77,143.08],[66.76,137.92],[67.67,137.92],[67.64,129.5],
    [70.73,129.5],[70.83,123.63],[73.1,120.74],[73.09,116.62],[58.21,116.62],
    [58.2,120.17],[55.02,120.17],[55.02,124.36],[55.93,124.36],[55.55,128.14],
    [55.54,131.64],[55.23,132.96],[55.23,135.73]]
  const alto=pisosSobre(city,b,puntos(p),10,29.638)
  alto.frentesCentro=[]
  for(const i of [0,3,5,7,9,11,28,29,30,31,33,34,37])alto.frentesCentro[i]=alzado
  const galeria=pisosSobre(city,b,puntos([[37.54,135.74],[37.55,140.43],[39.35,139.93],
    [40.42,139.93],[40.42,135.73]]),2,5.928)
  galeria.frentesCentro=[miradores,,,,miradores]
  pisosSobre(city,alto,rectangulo(43.51,145.49,49.93,150.92),1,2.562)
  pisosSobre(city,alto,rectangulo(60.89,126.25,67.64,131.55),1,2.562)
}
