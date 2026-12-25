import { M, UP } from './mesh.js'
import { offset, pose, TAU } from './math.js'
import { letters } from './lettering.js'
import { libre, maceta, paño } from './levante-arquitectura.js'
import { plaza, solado, visita } from './plazas.js'

const añil=0x284772,azul=0x4695a7,cal=0xf8edcc,barro=0xb34a32,oro=0xe6a43b,nogal=0x623626

// Panel original de azulejos. El perfil de la caja se estrecha en la
// cintura y la roseta se repite en el suelo de la pequeña plazoleta.
function guitarra(m){
  const perfil=[[-.573,.018],[-.555,.136],[-.498,.231],[-.388,.317],[-.276,.327],
    [-.151,.289],[-.042,.213],[.038,.194],[.168,.238],[.269,.202],[.356,.092],[.362,0]]
  for(let i=1;i<perfil.length;i++){
    const [y,l]=perfil[i-1],[v,r]=perfil[i]
    m.quad([-l,y,0],[l,y,0],[r,v,0],[-r,v,0],oro,M.tile)
    for(const s of [-1,1])m.tube([l*s,y,0],[r*s,v,0],.014,.014,nogal,M.tile,5,false)
  }
  for(const [x,y,w,h,c] of [[0,.606,.112,.823,nogal],[0,1.08,.154,.242,barro],[0,-.344,.269,.064,nogal]]){
    paño(m,x,y,.012,w,h,c,M.tile)
  }
  for(let i=0;i<28;i++){
    const p=(j,r)=>[Math.cos(j*TAU/28)*r,.014+Math.sin(j*TAU/28)*r,.019]
    m.tri(p(i,.116),p(i+1,.116),[0,.014,.019],añil,M.tile)
    m.quad(p(i,.116),p(i+1,.116),p(i+1,.147),p(i,.147),i%2?cal:barro,M.tile)
  }
  for(let i=0;i<6;i++)paño(m,(i-2.5)*.019,.378,.037,.006,1.468,cal,M.metal)
  for(const s of [-1,1])for(let i=0;i<3;i++)m.box(.088*s,1.016+i*.064,.032,.056,.031,.023,cal,M.tile)
}

function banco({m,h,on,at,tree,rect}){
  at(-2.446,0,-Math.PI/2,()=>{
    m.box(0,1.133,0,3.456,3.041,.203,cal,M.plaster)
    m.box(0,2.658,0,3.577,.128,.339,barro,M.tile)
    paño(m,0,1.532,.112,3.193,1.951,añil,M.tile)
    paño(m,0,1.532,.123,3.036,1.797,cal,M.tile)
    for(let i=0;i<14;i++){
      const x=(i-6.5)*.216
      for(const s of [-1,1]){
        const y=1.536+s*.786
        m.quad([x-.107,y,.143],[x,y-.109,.143],[x+.107,y,.143],[x,y+.109,.143],i%2?barro:azul,M.tile)
      }
    }
    for(const [u,v,r] of [[-.831,2.016,.171],[1.121,1.804,.202],[.719,1.609,.132],[-1.147,1.749,.092]]){
      for(let j=0;j<14;j++){
        const p=(i,t)=>[u+Math.cos(i*TAU/14)*t,v+Math.sin(i*TAU/14)*t,.151]
        m.tri(p(j-.58,r*.513),p(j,r*1.472),p(j+.58,r*.513),j%2?barro:oro,M.tile)
        m.tri(p(j,r*.521),p(j+1,r*.521),[u,v,.151],añil,M.tile)
      }
    }
    m.at(pose(-.291,1.722,.158,0,0,-1.148),()=>guitarra(m))
    letters(m,'PLAZA FOSFORITO',[.49,1.309,.215],[1,0],1.698,.191,añil)
  })
  // El respaldo comparte el paño de la placa. Se asienta el banco
  // antes de cerrar el volumen de la pared a su espalda.
  tree(-1.967,0,'bench',1,Math.PI/2)
  rect(-2.446,0,.233,3.456,2.733)
  for(const s of [-1,1]){
    const z=s*1.316
    maceta(m,-1.923,h(-1.923,z),z,.277,s>0?0xc44036:0xde5d95)
    rect(-1.923,z,.463,.463,.621)
  }
  const p=(i,r)=>on(.227+r*Math.cos(i*TAU/24),r*Math.sin(i*TAU/24),.03)
  for(let j=0;j<24;j++){
    m.quad(p(j,.916),p(j+1,.916),p(j+1,1.026),p(j,1.026),añil,M.tile,undefined,UP)
    m.tri(p(j,.284),p(j+.5,.914),p(j+1,.284),j%2?barro:azul,M.tile,UP)
  }
}

export function fosforito(world){
  const {city}=world,a=.124
  const centro=offset([2350,-1011],12.174,-2.148,a)
  if(!city.survey || !libre(city,...centro,5.721,3.713,a))return
  const site=plaza(world,{real:[...centro,a]},s=>{
    solado(s,[[-2.814,-1.83],[2.841,-1.83],[2.841,1.876],[-2.814,1.876]],cal)
    banco(s)
  },5.611,139)
  visita(site,'Los Molinos','Fosforito','Plaza Fosforito · Banco de los azulejos',
    [2.993,1.912],[-2.44,-.051],.061,10.623,'San Antonio de los Molinos')
}
