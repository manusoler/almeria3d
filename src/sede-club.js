import { aMuelle, muelle } from './amarres-club.js'
import { forecourtSteps } from './forecourt.js'
import { letters } from './lettering.js'
import { contorno, paño, volumen } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xfcfbf2,arena=0xefe9d9,mar=0x284e78,cielo=0x7ab8cd,vidrio=0x486878
const aluminio=0xd4dedb,ocre=0xc28b6b,rojo=0xc74135

function proa(m,w,h,detalle,rotulo){
  const n=4,d=4.213,a=w/n
  // La crujía blanca sobresale sobre la terraza. Los huecos se ven
  // desde el extremo del dique incluso sin los parteluces y el pasamanos.
  m.box(0,3.027,d/2,w,.323,d,cal,M.plaster)
  m.box(0,h-.207,d/2,w,.588,d,cal,M.plaster)
  m.box(0,h-.037,d-.071,w+.116,1.377,.271,cal,M.plaster)
  if(rotulo)letters(m,'CLUB DE MAR',[0,h-.031,d+.079],[1,0],w*.828,1.12,mar)
  for(let i=0;i<n;i++){
    const x=(i+.5)*a-w*.5
    ventana(m,x,1.396,.061,a-.422,2.658,aluminio,vidrio,detalle,3,true)
    ventana(m,x,4.775,d-1.11,a-.358,2.953,cal,i%2?vidrio:cielo,detalle,5,true)
    if(detalle){
      m.box(x,3.661,d-.107,a-.17,.887,.082,cal,M.rail)
      m.box(x,4.104,d-.115,a,.069,.089,aluminio,M.metal)
      m.box(x,5.871,d-.679,a,.123,1.197,arena,M.siding)
    }
  }
  for(let i=0;i<=n;i++){
    const x=(i-n/2)*(w-.234)/n
    m.box(x,3.059,d-.161,.219,6.53,.252,cal,M.plaster)
    if(i===0 || i===n){
      const s=i===0?-1:1
      m.box(x-s*.02,4.793,1.311,.123,3.198,2.689,vidrio,M.window)
      if(detalle)for(let k=1;k<=5;k++)m.box(x,4.793,k*.527,.231,3.147,.071,cal,M.metal)
    }else m.box(x,4.794,d-1.057,.363,3.207,.376,cal,M.plaster)
  }
}

function edificio(m,b,city,detalle){
  const h=b.height
  return volumen(m,b,city,cal,({i,w,wall,low})=>{
    wall()
    paño(m,0,.305+low/2,.017,w,.61-low,arena,M.marble)
    if(i===3 || i===7)return proa(m,w,h,detalle,i===3)
    if(w<2.74)return
    const n=Math.floor(w/2.29),ancho=w/n
    // Ojos de buey en el lateral que da a la entrada de las pistas.
    if(i===8 || i===0){
      paño(m,0,4.67,.019,w,2.415,mar)
      for(let j=0;j<n;j++){
        const x=(j+.5)*ancho-w/2
        if(detalle){
          m.tube([x,4.697,.036],[x,4.697,.199],.838,.838,cal,M.metal,14)
          m.tube([x,4.697,.193],[x,4.697,.223],.705,.675,vidrio,M.window,14)
          m.box(x,4.696,.234,1.411,.071,.074,aluminio,M.metal)
        }else paño(m,x,4.722,.024,1.35,1.339,cielo)
        ventana(m,x,1.678,.057,1.496,1.618,aluminio,vidrio,detalle)
      }
    }else{
      for(let j=0;j<n;j++){
        const x=(j+.5)*ancho-w/2
        ventana(m,x,4.886,.059,ancho-.19,2.081,cal,vidrio,detalle,3)
        ventana(m,x,1.672,.058,ancho-.389,2.446,aluminio,vidrio,detalle)
      }
      if(i===15 || i===10 || i===5){
        m.box(0,3.158,.512,w,.287,1.17,cal,M.plaster)
        if(detalle){
          m.box(0,3.731,1.074,w,.933,.066,aluminio,M.rail)
          m.box(0,4.233,1.079,w,.076,.084,mar,M.metal)
        }
      }
    }
    m.box(0,h+.122,.036,w,.412,.192,cal,M.plaster)
  },h,arena)
}

// Los dos soportales y el patio se comparten entre todos los niveles
// de detalle. Los soportes, la cancela y los árboles se colocan una vez.
function* terrazas({m,rect,tree,soffit,at,patch,bays,h}){
  patch(-38.14,-11.988,65.94,15.791,0xd18c73,M.tile)
  patch(-34.342,-21.305,15.35,20.216,0xe5d9c1,M.tile)
  patch(-34.355,-45.113,15.74,6.023,0xd8d1c5,M.marble)
  yield
  for(const [x,z,w,ang] of [[-51.71,-22.157,19.498,-.0123],[-16.321,-22.52,19.68,-.01624]]){
    const v=z+4.066
    for(let i=-2;i<=2;i++){
      const u=i*(w-.234)/4
      rect(x+u,v+ang*u,.267,.296,3.05,ang)
    }
    soffit(x,z+2.113,w,4.22,2.857,ang)
    for(let k=0;k<4;k++){
      const u=x+(k-1.5)*4.857
      m.box(u,7.36,z-1.388,4.674,.093,8.74,0xa5bed2,M.photovoltaic)
    }
  }
  // Tres mástiles y una banderola bicolor sobre el rótulo.
  for(let i=-1;i<=1;i++){
    const x=-51.741+4.626*i
    m.post(x,7.053,-19.79,4.608,.052,aluminio,M.metal,6)
    const col=i===0?rojo:mar
    m.quad([x,11.38,-19.817],[x,10.392,-19.817],[x+1.251,10.687,-20.086],[x+1.771,11.137,-20.152],col,M.plaster)
    m.quad([x+1.771,11.137,-20.152],[x+1.251,10.687,-20.086],[x,10.392,-19.817],[x,11.38,-19.817],col,M.plaster)
  }
  for(const x of [-69.92,-63.06,-41.06,-27.42,-7.128])tree(x,-16.341,'palm',8.62-Math.sin(x)*1.215)
  for(const [a,b] of [[-71.779,-56.72],[-51.331,-39.584],[-36.966,-22.619],[-19.42,-6.514]]){
    const x=(a+b)*.5,w=b-a
    at(x,-15.091,0,()=>{
      m.box(0,.177,0,w,.517,.272,arena,M.marble)
      m.box(0,1.197,0,w,1.59,.094,cal,M.rail)
      m.box(0,2.017,0,w,.063,.151,cal,M.metal)
      const n=Math.ceil(w/2.65)
      for(let k=0;k<=n;k++)m.box((k/n-.5)*w,.991,0,.109,2.128,.134,cal,M.metal)
    })
    rect(x,-15.091,w,.271,2.074)
  }
  yield
  // El paso norte da a la Rambla. El techo se puede atravesar por debajo.
  const x=-34.267,z=-46.805
  at(x,z,Math.PI,()=>{
    m.box(0,3.527,-1.827,15.642,.492,5.508,cal,M.plaster)
    m.box(0,3.65,.925,15.84,1.028,.187,mar,M.metal)
    letters(m,'CLUB DE MAR',[0,3.657,1.033],[1,0],10.187,.722,cal,null,M.backlit)
    for(const s of [-1,1]){
      m.box(s*6.782,1.594,.474,.412,3.679,.424,cal,M.plaster)
      m.box(s*6.79,1.285,.701,.424,.431,.054,cielo,M.metal)
      m.tube([s*6.569,3.641,1.017],[s*6.569,3.642,1.109],.383,.383,cal,M.metal,14)
      m.tube([s*6.569,3.641,1.107],[s*6.569,3.642,1.152],.248,.248,mar,M.metal,14)
    }
  })
  for(const s of [-1,1])rect(x+s*6.782,z-.474,.413,.427,3.71)
  soffit(x,z+1.827,15.642,5.508,h(x,z)+3.27)
  bays(-65.121,-6.231,Math.PI,4,2.64,.68)
  bays(-21.213,-6.231,Math.PI,6,2.64,.55)
}

export function* sedeClub(world){
  const {city}=world,[x,z]=aMuelle(-48,-34)
  const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-236,t.cz-904.3)<.26)
  if(!b || b.modelo || b.modelled || contorno(b).length!==16)return
  b.modelo=edificio
  yield* forecourtSteps(world,muelle,terrazas,89,571)
  return true
}
