import { M } from './mesh.js'
import { letters } from './lettering.js'
import { paño, parcela, volumen } from './levante-arquitectura.js'
import { arboles, isla, plaza, solado } from './plazas.js'
import { cristalera } from './ventanas.js'
import { vistaBarrio } from './vistas-barrio.js'

const mortero=0xd2cfc8,marfil=0xfff6df,aluminio=0xd7d5c8,turquesa=0x11858f

// Las palas de aluminio quedan adelantadas respecto del vidrio. Cada aula
// orienta las suyas de forma independiente, a la sombra del dintel corrido.
function lamas(m,x,w,y,tope,detalle){
  const h=tope-y,centro=y+h/2
  paño(m,x,centro,.027,w,h,0x40525c,M.window)
  m.box(x,y,.129,w+.088,.081,.378,aluminio,M.metal)
  m.box(x,tope+.116,.34,w+.175,.25,.872,mortero,M.plaster)
  if(!detalle)return
  const aulas=Math.max(1,Math.round(w/6.216)),paso=w/aulas
  m.box(x,tope-.055,.182,w,.084,.085,0xffdb94,M.backlit)
  for(let i=0;i<aulas;i++){
    const u=x+(i-aulas/2)*paso
    for(let j=1;j<5;j++)paño(m,u+j*paso/5,centro,.049,.048,h,aluminio,M.metal)
    m.box(u,centro,.132,.148,h,.293,mortero,M.plaster)
    const dx=[.074,-.026,.041,-.058][i%4],n=Math.ceil(paso/.173)
    for(let j=0;j<n;j++){
      const t=u+(j+.5)*paso/n
      m.quad([t-dx,y,.139],[t+dx,y,.292],[t+dx,tope,.292],[t-dx,tope,.139],marfil,M.metal)
      paño(m,t+dx,centro,.296,.026,h,marfil,M.metal)
    }
  }
  m.box(x+w/2,centro,.132,.148,h,.293,mortero,M.plaster)
}

function celosia(m,x,y,w,detalle){
  paño(m,x,y,.036,w,.631,0x344953,M.window)
  if(!detalle)return
  for(let i=-1;i<=1;i++)m.box(x,y+.211*i,.105,w,.034,.127,marfil,M.plaster)
  const n=Math.floor(w/.205)
  for(let j=0;j<=n;j++)m.box(x+w*(j/n-.5),y,.101,.046,.637,.133,marfil,M.plaster)
}

// Alicatado a matajunta. Se dibuja una tira por hilada para que el esmalte
// conserve juntas de quince centímetros en los huecos de los dos frentes.
function azulejo(m,x,w,low,tope,detalle){
  if(!detalle)return paño(m,x,(low+tope)/2,.016,w,tope-low,turquesa,M.porcelain,[0,0,w/.15,(tope-low)/.15])
  for(let i=0;i*.15<tope-low;i++){
    const y=tope-i*.15,h=Math.min(.15,y-low),d=i%2*.5
    paño(m,x,y-h/2,.016,w,h,turquesa,M.porcelain,[d,0,d+w/.15,h/.15])
  }
}

function pasillo(m,w,low,tope,base,detalle,rotulo){
  azulejo(m,0,w,low,tope,detalle)
  const puerta=w>8?w/2-2.418:-1.356
  cristalera(m,puerta,base-.197,1.965,tope-base-.785,0x185d62,0x23535a,detalle)
  if(w>8){
    for(let x=-w/2+2.434;x<w/2-4.542;x+=4.684)celosia(m,x,tope-1.42,3.988,detalle)
  }else if(rotulo){
    letters(m,'COLEGIO',[1.057,tope-1.374,.064],[1,0],2.485,.282,marfil)
    letters(m,'EUROPA',[1.057,tope-1.839,.064],[1,0],2.511,.443,marfil)
  }else celosia(m,1.197,tope-1.591,2.427,detalle)
}

function aulas(ventanas,galeria,entrada=-1){
  return (m,b,city,detalle)=>volumen(m,b,city,mortero,({i,w,low,base,wall})=>{
    const alto=b.height
    wall()
    m.box(0,alto+.047,0,w+.022,.096,.137,aluminio,M.metal)
    if(i===galeria || i===entrada){
      pasillo(m,w,low,alto,base,detalle,i===entrada)
    }else if(ventanas.includes(i)){
      const largo=w>13
      if(largo){
        const x=-w/2+2.114
        azulejo(m,x,4.228,low,alto,detalle)
        cristalera(m,x,base-.426,2.071,alto-base-.573,0x175e66,0x285765,detalle)
        letters(m,'C.E.I.P. EUROPA',[x,alto-.461,.061],[1,0],3.365,.371,marfil)
        if(detalle)letters(m,'JOSÉ RAMOS SANTANDER',[x,alto-.814,.061],[1,0],3.365,.179,marfil)
      }
      lamas(m,largo?2.104:0,w-(largo?4.897:1.175),Math.max(base+.934,1.053),alto-.876,detalle)
    }else if(w>4.343)celosia(m,0,alto-1.547,Math.min(w-1.437,4.204),detalle)
  },b.height,0xd7d3ca)
}

const real=[1849.7,-2211.3,.871],local=[1846.35,-2205.125,-.144]
export function colegioEuropa(world){
  const {city}=world,plano=city.survey
  const bloques=plano?[
    [1849.7,-2211.3,aulas([0],4)], [1846.6,-2230.9,aulas([0,2],1)],
    [1855,-2220.8,aulas([0,2],1)], [1863,-2211.4,aulas([0,2],1)],
    [1834.6,-2235.6,aulas([0,2,6,10],-1,1)], [1867,-2185.3,aulas([1,2,3],-1,6)]
  ]:[
    [1837.06,-2209.46,aulas([1],3)], [1853.4,-2213.98,aulas([1],3)]
  ]
  for(const [x,z,modelo] of bloques){
    const b=parcela(city,x,z,'')
    if(!b)continue
    if(!plano)b.height=3.82
    b.modelo=modelo
  }
  plaza(world,{real,local},site=>{
    const {p,tree}=site
    // Los tres salientes dejan dos patios de luz y una galería que se
    // puede recorrer entera. El acceso desde la acera llega al patio grande.
    if(plano)solado(site,[[-32,-17],[22,-17],[22,14.68],[-5,14.68],[-5,16.936],[-32,16.936]],0xe4dace,M.plaster)
    else solado(site,[[-17,-2.14],[16.36,-2.14],[16.36,17],[-17,17]],0xe4dace,M.plaster)
    const u=plano?-18.183:-9.144,v=plano?13.296:14.25
    isla(site,[[u-2,v-1.231],[u+11,v-1.231],[u+11,v+1.231],[u-2,v+1.231]])
    arboles(site,[[u,v,7.912,'palm'],[u+4.621,v,6.392],[u+9.257,v,6.789]])
    tree(u+2.146,v+2.331,'bench',.947)
    tree(u+6.842,v+2.331,'bench',.947)
    vistaBarrio(city,'Torrecárdenas',{
      key:'Europa',description:'CEIP Europa José Ramos Santander',aliases:'Colegio Europa El Eucalipto Madre María Aznar',
      access:plano?p(-23.216,10.474):p(-14.35,10.863),
      face:plano?p(-7.519,5.102):p(-6.145,2.061),pitch:-.039,hour:17.922,
      streetGate:plano?p(-40.61,10.474):[1882.102,-2164.533],
      carAccess:plano?undefined:[1888.46,-2167.512]
    })
  },40,288)
}
