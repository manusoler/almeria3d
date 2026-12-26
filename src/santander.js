import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { colocar, fincasCentro } from './locales-centro.js'
import { along, offset, pose } from './math.js'
import { M } from './mesh.js'
import { terminal } from './tiendas.js'

const sillar=0xe6dac4,granito=0xb69b77,rojo=0xe51e23,gris=0x5c534c
const cobre=0x997256,blanco=0xfffaf3,cristal=0x36434a,metal=0xa79d89

// Los pisos superiores se escalonan en diagonal sobre la cubierta
// plana de la oficina. Las bandas giran en cada quiebro del mirador.
function pisos({m,i,w,y,top,plantas,detalle}){
  const h=(top-y)/plantas
  const n=Math.max(1,Math.round(w/1.211))
  const lateral=i===4 || i===10
  paño(m,0,(y+top)/2,0,w,top-y,lateral?cobre:cristal,lateral?M.marble:M.window)
  for(let k=0;k<plantas;k++){
    const b=y+k*h
    m.box(0,b+.431,.073,w+.124,.876,.272,granito,M.marble)
    m.box(0,b+h-.143,.068,w+.104,.314,.286,granito,M.marble)
    if(!detalle || lateral)continue
    paño(m,0,b+1.953,.029,w,.072,gris,M.metal)
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      m.box(x-w*.5/n,b+h*.5,.076,.056,h,.127,gris,M.metal)
      if((j+3*k+i)%7<2)paño(m,x,b+h-.628,.048,w/n-.075,.711,0xc0ad95,M.shutter)
      paño(m,x-w*.5/n,b+.431,.214,.015,.865,0x92745f)
    }
  }
}

function acceso(m,t,w,h,detalle){
  const alto=Math.min(3.13,h-.198),n=4
  paño(m,0,alto*.5,.041,w,alto,gris,M.metal)
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    paño(m,x,alto*.5,.073,w/n-.088,alto-.125,cristal,M.glass)
    paño(m,x,1.232,.101,w/n-.088,.078,rojo,M.metal)
  }
  if(detalle){
    m.box(0,alto-.381,.092,w,.079,.124,metal,M.metal)
    for(const s of [-1,1])m.box(.177*s,1.156,.147,.044,.645,.064,metal,M.chrome)
  }
  return true
}

function granitoBajo(m,w,y,top,detalle){
  const h=top-y
  paño(m,0,y+h*.5,0,w,h,sillar,M.marble,[0,0,w/4.5,h/4.5])
  m.box(0,top-.109,.063,w+.046,.208,.18,gris,M.metal)
  if(!detalle)return
  for(let v=top-.966;v>y;v-=1.138)paño(m,0,v,.012,w,.016,0xbcb19c)
  const n=Math.round(w/1.628)
  for(let i=1;i<n;i++)paño(m,w*(i/n-.5),y+h/2,.016,.014,h,0xc7b99f)
}

function bajos({m,i,w,y,top,detalle,cota}){
  const dintel=top-3.661
  if(i===8){
    m.box(0,(dintel+top)/2,1.263,w,top-dintel,2.538,sillar,M.marble)
    m.box(0,dintel+.383,2.52,w+.443,.769,.322,rojo,M.metal)
    letters(m,'SANTANDER',[0,dintel+.371,2.696],[1,0],3.64,.541,blanco,null,M.backlit)
    m.box(0,top-.109,2.546,w,.208,.172,gris,M.metal)
    if(detalle)for(const d of [-1,1]){
      m.box(d*1.394,dintel-.029,1.619,.216,.062,.189,blanco,M.lamp)
      m.box(d*w/2,dintel+.389,1.247,.116,.756,2.588,rojo,M.metal)
    }
    return
  }
  granitoBajo(m,w,y,top,detalle)
  m.box(0,(y+dintel)/2-.684,.034,w,dintel-y-1.368,.126,0x8c8173,M.marble)
  if(i===7){
    m.at(pose(0,cota(0),0),()=>terminal(m,0))
    return
  }
  if(i===9 || i===5)return
  const n=Math.round(w/2.027)
  for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5)
    paño(m,x,dintel-1.692,.109,w/n-.181,1.523,gris,M.metal)
    paño(m,x,dintel-1.694,.133,w/n-.273,1.373,cristal,M.window)
    if(detalle)for(let k=-5;k<=5;k++)paño(m,x+k*(w/n-.343)/10,dintel-1.692,.157,.046,1.405,metal,M.metal)
  }
  if(i===11){
    m.box(-w/2+.799,dintel-1.693,.157,1.483,2.758,.186,rojo,M.metal)
    letters(m,'SANTANDER',[w*.279,top-2.316,.099],[1,0],5.421,.788,rojo)
  }
}

export function santander(city){
  const finca=fincasCentro(city),b=finca(94.04,321.39),t=finca(95.54,321.33)
  const filas=b?.facades,fila=filas?.get(9)
  if(!b?.plinth || !t?.datum || t.datum[0]!==b.cx || t.datum[1]!==b.cz || filas?.size!==1 ||
    fila?.length!==1 || fila[0].title!=='Banco Santander' || contorno(t).length!==17)return
  const p=contorno(b)
  if(p.length!==16 || Math.hypot(p[0][0]-105.04,p[0][1]-333.78)>.15)return
  // El contorno de partida pasa por debajo de los pisos. La planta
  // baja cierra la esquina salvo el entrante rectangular de la puerta.
  const l=[87.65,323.5],r=[88.19,327.69]
  b.outer=b.points=[...p.slice(0,6),along(p[5],p[6],.369),l,[90.15,323.17],[90.69,327.35],r,[89.22,335.83]]
  b.z1=335.83
  const f=frente(b.points,8),y=city.land.base(b.cx,b.cz)+b.height-3.661
  const puerta=colocar(fila[0],b,8,.017,f.w-.017)
  Object.assign(puerta,{number:'65',street:'Paseo de Almería',aliases:['Calle General Tamayo'],modelo:acceso})
  b.facades=new Map([[8,fila]])
  b.frentesCentro=[]
  t.frentesCentro=[]
  for(let i=5;i<12;i++)b.frentesCentro[i]=bajos
  for(let i=2;i<=13;i++)t.frentesCentro[i]=pisos
  city.addCeiling(...offset([f.x,f.z],0,1.263,f.yaw),f.w,2.538,f.yaw,y)
  city.fixture(offset([f.x,f.z],0,1.646,f.yaw),y-.062,.26)
}
