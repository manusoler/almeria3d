import { pisosSobre } from './fincas.js'
import { contorno, paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const hueso=0xf5f2e7,vidrio=0x465a65,cerco=0xbeb9ac
const lados=[-1,1]

function locales({m,y,top,w}){
  paño(m,0,(y+top)/2,0,w,top-y,0xb7a692,M.marble)
  m.box(0,top-.128,.163,w,.255,.409,hueso,M.marble)
}

// Las ventanas del primer piso arrancan sobre los rótulos. Las plantas
// altas vuelan sobre la acera y giran con el quiebro de las dos calles.
function galerias({m,i,w,nivel,top,plantas,detalle,semilla}){
  const n=i===0?3:5,d=w/n,h=(top-nivel)/plantas
  paño(m,0,(nivel+top)/2,0,w,top-nivel,0xdedacc,M.plaster)
  for(let j=0;j<plantas;j++){
    const y=nivel+h*j,z=j?.442:.103
    m.box(0,y+.391,z*.5,w,.782,z+.153,hueso,M.marble)
    m.box(0,y+h-.213,z*.5,w,.426,z+.176,hueso,M.marble)
    for(let k=0;k<n;k++){
      const x=d*(k+.5-n/2),a=d-.297,alto=h-1.189
      const t=(semilla+7*k+3*j)%11
      ventana(m,x,y+.775+alto/2,z-.026,a,alto,cerco,vidrio,detalle,4)
      if(!detalle)continue
      if(t<6){
        const cerrado=(alto-.059)*(.16+.152*t)
        paño(m,x,y+h-.454-cerrado*.5,z+.091,a-.109,cerrado,0xd5cdbb,M.shutter)
      }
      if(j===0 && k>0){
        m.box(x,y+.519,z+.041,a,.136,.14,0xc0ad81,M.metal)
        for(const s of lados)m.box(x+s*d*.269,y+1.709,z+.031,.098,2.184,.126,hueso,M.metal)
      }
    }
    for(let k=0;k<=n;k++)m.box((w-.227)*(k/n-.5),y+h/2,z*.5,.221,h,z+.19,hueso,M.marble)
  }
}

function paredes({m,w,y,top,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,0xe3dece)
  if(w>2.66){
    const n=Math.max(1,Math.round(w/3.74))
    for(let i=0;i<n;i++)ventana(m,w*((i+.5)/n-.5),y+1.631,.058,w*.684/n,1.53,cerco,vidrio,detalle)
  }
  m.box(0,top-.109,.076,w,.216,.244,hueso,M.marble)
}

export function esquinaVeracruz(city,b,p){
  // La planta décima marca la cornisa en las dos fachadas. Encima, el
  // ático se retira en ángulo y un segundo cuerpo asoma sobre el patio.
  const planta=contorno(b)
  b.levels=1
  b.height=4.18
  b.frentesCentro=[]
  b.frentesCentro[0]=b.frentesCentro[7]=locales
  const torre=pisosSobre(city,b,planta,9,27.457)
  torre.frentesCentro=[]
  torre.frentesCentro[0]=torre.frentesCentro[7]=galerias
  torre.holes=[[p(77.39,19.29),p(77.05,11.26),p(81.29,11.08),p(81.72,14.5),p(78.9,17.01)]]
  const atico=pisosSobre(city,torre,[[73.9,4.83],[73.9,19.4],[77.4,19.2],[77.05,11.26],
    [81.29,11.08],[81.72,14.5],[86.69,18.62],[87.42,17.96],[90.13,20.54],[87.28,23.1],
    [90.07,26.21],[95.27,21.45],[86.82,12.75],[90.48,9.47],[85.61,5],[82.3,8.07],
    [81.74,7.5],[77.04,7.69],[77.05,4.86]].map(([u,v])=>p(u,v)),1,2.861)
  atico.frentesCentro=contorno(atico).map(()=>paredes)
  const remate=pisosSobre(city,atico,[[77.22,15.35],[77.59,23.78],[82.88,24.19],
    [86.71,29.28],[90.07,26.21],[85.93,21.6],[84.8,20.33],[86.69,18.62],
    [81.72,14.5],[78.9,17.01]].map(([u,v])=>p(u,v)),1,2.841)
  remate.frentesCentro=contorno(remate).map(()=>paredes)
}
