import { flatRoof } from './azoteas.js'
import { planter } from './balcones.js'
import { linen } from './brisa.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { M, tint } from './mesh.js'
import { area } from './math.js'
import { agave } from './nature.js'
import { sheet } from './precinct.js'
import { paredes } from './poniente-fachadas.js'
import { paving, ribbon, settleGarden, surface, walkway } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const cal=0xfffbf4,azul=0x304c70,hierro=0x2d3539
const fachadas=[0xf1af67,cal,0x7dbdab,0xe68c47,cal,0xc24c32,0xc1dbba,cal,0x629eb5,0xf6c771]
const zocalos=[0x336d78,0xc4815e,0x357563,0xb2623d,azul,0xe0c598,0xf1d899,0x546e91,cal,0xae6540]

// La moldura deja el hueco rehundido. El enrejado sobresale a partir
// del alféizar y acaba bajo el guardapolvo.
function hueco(m,x,y,w,h,cerco,puerta,i,detail){
  const fondo=puerta?(i%2?0x825035:0x366768):0x30474e
  sheet(m,x,y,.048,w,h,fondo,puerta?M.iroko:M.window)
  if(!detail)return
  const ancho=puerta?.156:.118
  for(const s of [-1,1])m.box(x+s*(w+ancho)/2,y+h/2,.095,ancho,h,.136,cerco,M.plaster)
  m.box(x,y+h+.082,.104,w+ancho*2,.166,.167,cerco,M.plaster)
  m.box(x,y-.064,.138,w+ancho*2,.135,.303,cal,M.marble)
  if(puerta){
    if(i%3===0){
      for(let j=0;j<20;j++)sheet(m,x+w*((j+.5)/20-.5),y+.033,.09,w*.041,h-.081,j%2?0xb48768:0xcaae88,M.cloth)
      m.box(x,y+h-.056,.119,w,.08,.063,0x735542,M.iroko)
    }else{
      for(const s of [-1,1])for(let j=0;j<3;j++)
        sheet(m,x+s*w*.217,y+.139+j*.652,.071,w*.361,.553,tint(fondo,1.321),M.iroko)
      m.box(x+.284,y+.959,.131,.119,.047,.087,0xe3c080,M.metal)
    }
    return
  }
  sheet(m,x,y+h*.515,.074,w,h*.485,i%2?0x698277:0xaaa18f,M.shutter)
  sheet(m,x,y,.079,.047,h,cal)
  const n=Math.ceil(w/.149)
  for(let j=0;j<=n;j++){
    const u=x+w*(j/n-.5)
    m.tube([u,y,.118],[u,y+.22,.264],.013,.018,hierro,M.metal,4,false)
    m.tube([u,y+.22,.264],[u,y+h,.163],.018,.013,hierro,M.metal,4,false)
  }
  for(const k of [.261,h-.202])m.box(x,y+k,.278-.115*k/h,w+.082,.041,.045,hierro,M.metal)
  if(i%3!==1){
    m.box(x,y-.08,.357,w+.052,.09,.282,cerco,M.plaster)
    planter(m,x,y-.036,.316,w*.801,i)
  }
}

function tendal(m,y,w){
  const d=-.627
  const camino=x=>[x,y+1.809+.159*(x/w)**2,d]
  for(const s of [-1,1])m.post(s*w/2,y,d,1.921,.027,hierro,M.metal,5)
  const colores=[0xd45f56,cal,0x387a89,0xe3bcb9]
  const n=Math.max(2,Math.floor(w/.691))
  for(let j=0;j<n;j++){
    const l=w*(j/n-.5),r=l+w/n
    m.tube(camino(l),camino(r),.014,.014,hierro,M.metal,4,false)
    linen(m,camino(l+.054),camino(r-.068),j%2?.732:.53,colores[j%4])
  }
}

function frente(m,i,w,h,ground,pisos,detail){
  const zocalo=zocalos[i],cerco=fachadas[i]===cal?zocalo:cal
  const bajo=Math.min(ground(-w*.5),ground(w*.5))-.31
  sheet(m,0,bajo,.013,w,1.127-bajo,zocalo,M.plaster)
  sheet(m,0,1.118,.019,w,.061,cerco,M.plaster)
  const n=w>4.99?2:1,ancho=w/n,puertas=[]
  for(let j=0;j<n;j++){
    const cx=ancho*((j+.5)-n*.5),d=ancho*.236
    const l=cx-d,r=cx+d
    puertas.push(l)
    const y=ground(l)+.095
    hueco(m,l,y,.916,2.139,cerco,true,i+j,detail)
    hueco(m,r,Math.max(y+1.039,ground(r)+.709),Math.min(1.13,ancho*.343),1.114,cerco,false,i+j,detail)
    if(pisos===2){
      const base=h-2.389
      hueco(m,cx,base,Math.min(1.381,ancho*.454),1.389,cerco,false,i+j+2,detail)
      if(detail && i%3===1){
        const p=base+1.746
        for(let k=0;k<8;k++){
          const a=cx+(k-4)*.231,b=a+.231,c=k%2?cal:0x40796f
          m.quad([a,p-.419,.785],[b,p-.419,.785],[b,p,.123],[a,p,.123],c,M.cloth)
          sheet(m,(a+b)*.5,p-.582,.785,.231,.168,c,M.cloth)
        }
      }
    }
  }
  m.box(0,h-.066,.08,w,.152,.227,cerco,M.plaster)
  if(!detail)return
  // Friso de cerámica bicolor y bajante sobre el extremo del paño.
  const pasos=Math.ceil(w/.224),paso=w/pasos
  for(let j=0;j<pasos;j++){
    const x=(j+.5-pasos*.5)*paso
    if(puertas.some(u=>Math.abs(u-x)<.637))continue
    const v=p=>[x+p*paso,.573,.036]
    const c=j%2?cal:i%2?azul:0xc87c3e
    m.quad(v(-.419),[x,.492,.036],v(.419),[x,.655,.036],c,M.porcelain)
  }
  m.post(w/2-.117,bajo,.133,h-bajo,.048,0x93918a,M.metal,6)
  if(i===1){
    m.box(0,3.291,.138,1.437,.321,.084,azul,M.porcelain)
    letters(m,'SAN JOAQUÍN',[0,3.29,.19],[1,0],1.279,.207,cal)
  }
  if(i%3===1 || i===5)tendal(m,h,w-.692)
}

function casa(m,b,city,detail,i,pisos){
  const y=city.land.base(b.cx,b.cz)+b.height,paint=fachadas[i]
  paredes(m,city,b,y,paint,({yaw,w,y:base},ground)=>{
    if(Math.sin(yaw)<-.97)frente(m,i,w,y-base,ground,pisos,detail)
    if(Math.sin(yaw)>.97 && y-base>2.65)
      hueco(m,0,y-base-2.316,1.024,1.284,cal,false,i+1,detail)
  })
  const ring=area(b.points)>0?b.points.slice().reverse():b.points
  if(detail)flatRoof(m,b,city,[ring],y,0xe3b9a2,paint,false,true)
  else m.polygon(ring,y+.016,0xe3b9a2,M.rooftop)
  return true
}

function arboleda(site){
  const {m,city,on,tree,rng}=site,first=city.streetProps.length
  const monte=[[-26.65,-9.327],[-16.213,-15.521],[-6.914,-18.427],[10.106,-17.924],
    [21.64,-11.327],[24.698,1.331],[22.511,15.731],[12.189,17.093],[-3.219,16.527],
    [-14.728,15.382],[-23.792,11.878],[-25.218,3.947]]
  paving(site,monte,0xf1dfb8,M.rock,-.031,4.744,[],2.156)
  surface(site,monte,-.031)
  ribbon(site,monte,.138,0xebd2a4,M.rock,-.136,true,.127)
  const senda=[[-30.49,-2.16],[-24.32,1.571],[-15.27,5.28],[-5.48,6.17],[5.41,4.632],[11.076,9.12],
    [12.783,14.379],[12.156,18.176]]
  walkway(site,senda,1.617,0xc8a181,M.dirt,.039)
  for(const [x,z] of [[-16.375,8.231],[5.371,7.597]])tree(x,z,'bench',.986,-.118)
  for(const [x,z] of [[-23.62,-2.51],[-20.489,8.66],[-17.63,-6.775],[-13.23,1.56],
    [-11.741,13.43],[-8.26,-9.873],[-7.767,1.671],[-5.177,9.062],[-2.288,-6.118],
    [2.67,1.138],[2.354,12.113],[6.56,-8.13],[10.969,1.183],[15.584,4.165],
    [17.487,-6.621],[19.853,11.282],[22.159,-1.826]]){
    const t=tree(x,z,'tree',6.26+rng()*3.111)
    if(!t)continue
    t.copa=rng()>.389?'extendida':'redonda'
    agave(m,...on(x+.71,z-.68,-.122),.854+rng()*.538,rng,true)
  }
  settleGarden(city,first)
}

export function sanJoaquin(world){
  const {city}=world
  const casas=[...city.blocks.scan(-1015,-362,-1012,-296)].filter(b=>b.cx>=-1015 && b.cx<=-1012 && b.cz>=-362 && b.cz<=-296 &&
    b.type==='terrace' && b.points.length===4 && !b.modelled && !b.modelo && !b.monument &&
    !b.minHeight && !b.holes && !b.passages && !b.facades?.size).sort((a,b)=>a.cz-b.cz)
  if(casas.length!==fachadas.length)return
  for(const [i,b] of casas.entries()){
    const pisos=b.height>5?2:1
    const alta=Math.max(...b.points.map(q=>city.land.base(...q)))
    b.height=Math.max(b.height,alta-city.land.base(b.cx,b.cz)+2.615)
    b.modelo=(m,b,city,detail)=>casa(m,b,city,detail,i,pisos)
  }
  forecourt(world,[-965,-347,0],arboleda,36,307)
  vistaBarrio(city,'La Chanca',{key:'SanJoaquin',description:'Calle San Joaquín · Casas y arboleda',
    access:[-998.731,-333.735],face:[-1007.93,-316.114],pitch:.053,hour:11.3})
}
