import { balconera, vuelo } from './escaparates-centro.js'
import { pisosSobre } from './fincas.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { along, distance } from './math.js'
import { M } from './mesh.js'

// Distancias sobre los 84 m de fachada continua. El tramo
// de la farmacia da la vuelta por la esquina hasta el primer lindero.
export const fondoFarmacia=8.55
const limites=[fondoFarmacia,16.7,27.09,35.52,55.93,65.99,75.94]
// Proyección de los accesos del Catastro sobre el paño de la manzana.
const entradas=[14.33,23.1,32.55,48.57,62.37,72.66,82.12]
const cal=0xfff0d8,gris=0x535756,hierro=0x343632
const color=[0xeed6aa,0xe5bba0,0xecdbc4,0xece7da,0xe9d3be,0xe5c097,0xf5ebd8]

function elite(m,t,w,h,detalle){
  const alto=h-.572,d=w*.5-1.071
  paño(m,0,h*.5,.02,w,h,hierro,M.metal)
  paño(m,0,alto*.5,.04,w-.156,alto,0x645f5c,M.window)
  for(const s of [-1,1]){
    const x=s*(d*.5+.966),c=s>0?0xc6a881:0xe9e5d7
    m.box(x,.46,.115,d,.807,.132,c,M.iroko)
    m.box(x,.908,.172,d+.046,.086,.238,gris,M.marble)
    paño(m,x,1.296,.064,d,.694,0xf6eada,M.marble)
    m.box(x,alto-.362,.099,d,.714,.109,c,M.metal)
    if(!detalle)continue
    for(let i=0;i<5;i++){
      const u=x+d*(i/5-.5)
      m.box(u,.456,.189,.021,.842,.027,gris,M.metal)
      m.box(u,alto-.362,.166,.021,.742,.027,gris,M.metal)
      m.box(u+d/10,.737,.203,d*.098,.029,.039,hierro,M.chrome)
    }
    m.box(x,alto-.748,.183,d,.036,.078,0xffe6bc,M.lamp)
    if(s<0){
      m.box(x,.466,.199,d*.36,.574,.069,hierro,M.metal)
      paño(m,x,.432,.242,d*.318,.394,0x383c3c,M.window)
      m.box(x,.681,.245,d*.318,.033,.066,gris,M.chrome)
    }else{
      m.tube([x,.91,.202],[x,1.389,.202],.03,.03,gris,M.chrome)
      m.tube([x,1.382,.202],[x,1.382,.401],.03,.03,gris,M.chrome)
    }
  }
  for(const x of [-.914,0,.914])m.box(x,alto*.5,.114,.073,alto,.187,gris,M.metal)
  m.box(0,alto+.264,.132,w,.581,.231,hierro,M.metal)
  letters(m,'ÉLITE SELECCIÓN',[0,alto+.282,.259],[1,0],w*.646,.394,cal,null,M.backlit)
}

// El nodo del comercio se proyectaba sobre la biblioteca. Conservar su
// índice y su nombre al trasladarlo a Santos Zárate 14, en los pares.
function portales(city,b,finca){
  const biblioteca=finca(447.83,-198.18)
  const locales=biblioteca?.facades?.get(18)
  const t=locales?.find(t=>t.title==='Élite Selección')
  if(t){
    locales.splice(locales.indexOf(t),1)
    if(!locales.length)biblioteca.facades.delete(18)
    colocar(t,b,3,limites.at(-1)+.129,entradas.at(-1)-.914)
    Object.assign(t,{street:'Calle Santos Zárate',number:'14',modelo:elite,aliases:'Cocinas Élite'})
    ;(b.facades??=new Map()).set(3,[t])
  }
  for(const [i,x] of entradas.entries()){
    alta(city,b,3,x-.821,x+.821,'door','',String(26-2*i),null,'Calle Santos Zárate')
  }
}

function casita(indice){
  return ({m,w,base,top,detalle})=>{
    const h=top-base,tono=color[indice]
    paño(m,0,base+h*.5,0,w,h,tono)
    const n=w>8?3:2
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      balconera(m,x,base+.156,1.382,2.573,cal,detalle,(j+indice)%4!==2)
      if(indice%2 || j===1)vuelo(m,x,base+.144,1.938,.489,cal,detalle)
      else m.box(x,base+.437,.13,1.65,.147,.263,cal,M.marble)
    }
    for(const s of [-1,1])m.box(s*(w/2-.117),base+h*.5,.054,.204,h,.142,cal,M.plaster)
    m.box(0,top-.58,.139,w,.185,.411,cal,M.marble)
    m.box(0,top-.024,.073,w,.127,.234,cal,M.marble)
  }
}

export function paresZarate(city,b,finca,p,{lateral,d,fondo,altura}){
  const w=distance(p[3],p[4]),fin=[...limites,w]
  portales(city,b,finca)
  // Retranquear el bloque del interior hasta el fondo de los solares
  // estrechos. Los pisos superiores del 20 asoman sobre sus vecinos.
  const a=along(d,fondo,12.338/distance(d,fondo)),r=along(p[4],p[5],12.338/distance(p[4],p[5]))
  const q=(j,f)=>f?along(a,r,(fin[j]-fin[0])/(w-fin[0])):along(p[3],p[4],fin[j]/w)
  for(let i=0;i<limites.length;i++){
    const [x,y,z,t]=[q(i),q(i+1),q(i+1,true),q(i,true)]
    const n=i===3?4:1
    const casa=pisosSobre(city,b,[x,y,z,t],n,n>1?12.623:3.853)
    casa.frentesCentro=[n>1?'galerias':casita(i)]
    const ancho=distance(x,y)
    const l=n>1?.018:.48-1.614/ancho,u=n>1?.984:.48+1.614/ancho
    const v=n>1?.483:.537
    const izda=along(x,y,l),dcha=along(x,y,u),a1=along(t,z,l),a2=along(t,z,u)
    const azotea=pisosSobre(city,casa,[along(izda,a1,v),along(dcha,a2,v),a2,a1],1,n>1?3.113:2.477)
    azotea.frentesCentro=['bandas']
  }
  const trasera=pisosSobre(city,b,[p[0],p[1],lateral,fondo,a,r,...p.slice(5)],6,altura-b.height)
  trasera.frentesCentro=[]
  trasera.frentesCentro[3]='ladrillo'
}
