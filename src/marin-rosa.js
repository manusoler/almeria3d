import { escaparates } from './escaparates-centro.js'
import { entradaModa, exposicion, vitrina } from './escaparate-moda.js'
import { pisosSobre } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { along, distance, pose } from './math.js'
import { M } from './mesh.js'

const piedra=0xefe9dc,aluminio=0xbcbab1,oscuro=0x353738

function escalera(m,x,y){
  // La diagonal de la escalera mecánica vista tras el vidrio de la primera planta.
  const a=x-2.404,b=x+2.404
  for(const z of [.098,.246]){
    m.quad([a,y,z],[b,y+2.027,z],[b,y+2.928,z],[a,y+.901,z],0x758890,M.glass)
    m.tube([a,y+.901,z],[b,y+2.928,z],.05,.05,oscuro,M.rubber,6)
    m.tube([a,y+.136,z],[b,y+2.163,z],.084,.084,aluminio,M.chrome,5)
  }
  for(let k=0;k<16;k++)m.box(a+.151+k*.3,y+.182+k*.126,.179,.31,.136,.128,0x55585a,M.metal)
}

function plantas(m,x,w,y,top,n,detalle,fila){
  const h=(top-y)/n,k=Math.max(2,Math.round(w/3.273)),d=w/k
  for(let j=0;j<n;j++){
    const piso=y+h*j,mitad=piso+.528*h,alto=h*.538
    m.box(x,piso+.092,.056,w,.164,.239,piedra,M.marble)
    paño(m,x,mitad,.025,w,alto+.179,0x817c71,M.metal)
    for(let i=0;i<k;i++){
      const u=x+(i+.5-k/2)*d,ancho=d-.411
      const color=(i+j)%3===1?0x4c616c:0x42545c
      paño(m,u,mitad,.046,ancho,alto,color,M.window)
      m.box(u-(d-.396)/2,mitad,.047,.397,alto+.258,.182,piedra,M.marble)
      if(!detalle)continue
      for(const s of [-1,1])paño(m,u+s*ancho*.166,mitad,.081,.052,alto,aluminio,M.metal)
      const l=(i*7+(j+fila)*(i+1)*3)%11
      if(l>=5){
        const bajada=alto*(l-4)/6
        paño(m,u,mitad+(alto-bajada)/2,.095,ancho,bajada,0xe5ddd1,M.shutter,[0,0,ancho,bajada])
      }
    }
    for(const s of [-1,1])m.box(x+s*(w/2-.117),mitad,.066,.235,alto+.261,.2,piedra,M.marble)
    m.box(x,mitad-alto/2-.112,.103,w,.155,.235,aluminio,M.metal)
  }
}

function bajos({m,i,w,base,top,y,nivel,cota,filas,semilla,detalle}){
  const paseo=i===4,fondo=i===2
  const ancho=fondo?0:paseo?w:28,centro=(w-ancho)/2,resto=w-ancho
  const h=(top-nivel)/4
  paño(m,0,(y+top)/2,0,w,top-y,piedra,M.marble,[0,0,w/3,(top-y)/3])
  if(!paseo){
    const x=-ancho*.5
    m.at(pose(x,0,0),()=>escaparates(m,resto,u=>cota(u+x),nivel,[],semilla,detalle))
    plantas(m,x,resto,nivel,top,4,detalle,0)
    if(fondo)return
    const suelo=cota(centro)
    m.at(pose(centro,suelo,0),()=>{
      const alto=nivel-suelo-.787
      exposicion(m,0,ancho,alto,5,detalle)
      vitrina(m,0,0,ancho,alto,detalle)
      m.box(0,alto+.392,.15,ancho,.791,.427,piedra,M.marble)
      letters(m,'SFERA',[ancho/2-3.065,alto+.39,.383],[1,0],4.12,.652,0x221f1c)
    })
  }
  // Sótanos y dos plantas comerciales en esquina. El vidrio de arriba
  // continúa desde el Paseo por los primeros 28 m de Aguilar de Campoo.
  const n=Math.round(ancho/5)
  for(let k=0;k<n;k++){
    const x=centro+ancho*((k+.5)/n-.5)
    paño(m,x,nivel+h*.48,.039,ancho/n,h-.211,0xbda891,M.showcase,[.014,.753,.975,.996])
  }
  if(detalle)escalera(m,centro+(paseo?-.938:4.264),nivel+.097)
  vitrina(m,centro,nivel,ancho,h-.218,detalle)
  m.box(centro,nivel+h-.093,.083,ancho,.246,.558,piedra,M.marble)
  m.box(centro,nivel+.038,.179,ancho,.147,.412,oscuro,M.metal)
  if(paseo && filas?.length)for(const t of filas){
    const x=t.u-w/2
    m.box(x,nivel-.101,.032,t.r-t.l,.216,.121,t.kind==='store'?oscuro:piedra,M.metal)
  }
  plantas(m,centro,ancho,nivel+h,top,3,detalle,1)
}

function altos({m,w,base,top,plantas:n,detalle}){
  paño(m,0,(base+top)/2,0,w,top-base,piedra,M.marble,[0,0,w/3,(top-base)/3])
  plantas(m,0,w,base,top,n,detalle,5)
  m.box(0,top-.073,.066,w,.15,.299,0xf6f2e6,M.marble)
}

export function marinRosa(city){
  const finca=fincasCentro(city),b=finca(61.05,-17.09),t=finca(61.06,-16.11)
  const fila=b?.facades?.get(3)
  if(fila?.length!==1 || fila[0].title!=='Sfera' || b.facades.has(4) || b.facades.has(2) ||
    t?.datum?.[0]!==b.cx || contorno(t).length!==8 || contorno(b).length!==6)return
  const w=frente(contorno(b),4).w
  const local=colocar(fila[0],b,4,.098,12.827)
  Object.assign(local,{number:'17',modelo:entradaModa,aliases:'Almacenes Marín Rosa · Almacenes Avenida'})
  b.facades.delete(3)
  b.facades.set(4,[local])
  const tienda=alta(city,b,4,12.874,w-.113,'store','Sephora','17',entradaModa,'Paseo de Almería')
  tienda.aliases='Perfumería'
  b.frentesCentro=[]
  for(const i of [2,3,4])b.frentesCentro[i]=bajos
  // El cuerpo que mira al mercado termina en la quinta. El de ocho
  // alturas tiene una novena retirada unos cuatro metros del Paseo.
  const p=contorno(t).slice(),h=(t.height-t.minHeight)/4
  t.height-=h
  t.levels=3
  t.frentesCentro=[]
  t.frentesCentro[1]=t.frentesCentro[2]=altos
  for(const [a,b] of [[2,1],[3,4]])p[a]=along(p[a],p[b],4.132/distance(p[a],p[b]))
  const atico=pisosSobre(city,t,p,1,h)
  atico.frentesCentro=t.frentesCentro.slice()
  const f=frente(contorno(b),4)
  city.fixture([f.x,f.z],city.land.base(b.cx,b.cz)+3.089,.327)
}
