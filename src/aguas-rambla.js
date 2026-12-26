import { nozzle } from './familias.js'
import { sonidoFuente } from './fuentes-rambla.js'
import { M, UP } from './mesh.js'
import { offset, pose } from './math.js'
import { vistaBarrio } from './vistas-barrio.js'

const agua=0x5ca7a9,espuma=0xb3dfdf,marmol=0xf2e5d2,ocre=0xc39f80

// En las dos bocas de San Juan Bosco el agua abraza la escalera. En
// la de subida el brazo de poniente deja paso al aparcabicis.
function brazos(site,x,z,a,alto,norte){
  const {m,h,rect,y}=site
  const p=(u,v)=>offset([x,z],u,v,a)
  const bajo=h(x,z)+alto,a1=norte?1.126:1.188
  const borde=norte?1.567:2.196
  const fin=norte?2.846:3.156
  const canal=(l,r,i,j,cota)=>{
    const u=(l+r)/2,v=(i+j)/2,w=r-l,d=j-i
    rect(...p(u,v),w,d,1.477,a)
    m.box(u,cota-.662,v,w,1.191,d,ocre,M.ashlar)
    m.box(u,cota-.064,v,w,.086,d,marmol,M.marble)
    m.floor(u,cota,v,w-.11,d-.128,agua,M.lake)
    for(const t of [l,r])m.box(t,cota+.017,v,.081,.164,d,marmol,M.marble)
  }
  m.at(pose(x,0,z,a),()=>{
    for(const s of [-1,1]){
      const izda=s>0?a1:-2.216,dcha=s>0?borde:-a1
      const tope=norte?s>0?5.97:8.692:5.683
      canal(izda,dcha,0,tope,norte?bajo+.29:bajo)
      if(norte)m.box((izda+dcha)/2,bajo+.126,.007,dcha-izda,.37,.124,espuma,M.jet)
    }
    canal(-2.216,borde,-fin,0,bajo)
    m.box((borde-2.216)/2,bajo+.018,-fin,borde+2.216,.164,.093,marmol,M.marble)
    for(let i=0;i<5;i++){
      const u=(i-2)*.654-.233
      nozzle(m,u,bajo+.012,-fin*.5,1.491-Math.abs(i-2)*.313,(norte?271:281)+i,y)
    }
  })
  sonidoFuente(site,...p(0,-fin*.5),norte?271:281)
}

export function fuentesJuegos(site){
  const {m,h,city,p,y}=site
  brazos(site,-2.31,-35.815,-.083,.473,false)
  const t=[[-9.84,72.71],[-8.55,64.55],[-.36,65.82]]
  const punto=([x,z],y)=>[x,y,z]
  const alto=h(-6.251,67.684)+.516
  city.solidShape(t.map(q=>p(...q)),.598)
  m.tri(...t.map(q=>punto(q,alto)),agua,M.lake,UP)
  for(const [i,l] of t.entries()){
    const r=t[(i+1)%3]
    m.quad(punto(r,alto-.943),punto(l,alto-.943),punto(l,alto),punto(r,alto),ocre,M.ashlar)
    m.tube(punto(l,alto),punto(r,alto),.139,.139,marmol,M.marble,8)
  }
  for(let i=0;i<6;i++)nozzle(m,-7.2+i*.94,alto,69.223-i*.516,2.218-i*.261,294+i,y)
  sonidoFuente(site,-6.251,67.684,294)
}

// Secciones medidas sobre el canal curvo del anfiteatro. El borde
// exterior se recoge bajo la acera, dejando libre la calzada de subida.
const secciones=[
  [-89.33,2.58,3.994],[-87.13,3.514,5.81],[-84.4,5.927,8.059],[-81.35,8.476,10.48],
  [-78.5,10.835,12.598],[-73.49,14.611,16.142],[-69.63,16.697,18.384],[-67.86,17.582,19.213],
  [-62.65,19.406,20.845],[-57.26,20.412,21.772],[-51.75,20.905,22.228],[-46.34,20.935,22.286],
  [-40.97,20.788,22.107],[-35.7,19.817,21.906],[-33.12,19.24,21.844],
  [-30.62,18.21,21.784],[-28.86,17.34,21.724],[-26.95,16.92,21.645],[-24.99,16.95,21.596],
  [-20.72,17.084,21.441],[-16.18,17.215,21.297],[-10,17.41,21.122],[-3.703,17.625,20.684],[4.22,17.84,20.29]
]

function cascada(site){
  const {m,p,h,city}=site
  const puntos=i=>secciones.map(q=>p(q[i],q[0]))
  city.solidShape([...puntos(1),...puntos(2).reverse()],1.248)
  const a=secciones[3]
  let nivel=h(a[1],a[0])+.617
  for(let i=1;i<secciones.length;i++){
    const [z,l,r]=secciones[i-1],[v,t,u]=secciones[i]
    const caida=i>=18 && i<=22?.25:[8,11,14].includes(i)?.262:0
    const anterior=nivel
    nivel-=caida
    m.quad([l,nivel,z],[r,nivel,z],[u,nivel,v],[t,nivel,v],agua,M.lake,[0,z/3,1,v/3],UP)
    for(const [x,b,d] of [[l,t,1],[r,u,-1]]){
      const f=[x,nivel,z],g=[b,nivel,v]
      m.quad([x,h(x,z)-.274,z],[b,h(b,v)-.274,v],g,f,ocre,M.ashlar)
      m.quad([x,nivel+.034,z],[b,nivel+.034,v],[b+d*.128,nivel+.034,v],[x+d*.128,nivel+.034,z],
        marmol,M.marble,undefined,UP)
      m.tube(f,g,.069,.069,marmol,M.marble,6)
    }
    for(const [x,b,d] of i===1?[[l,r,z]]:i===secciones.length-1?[[t,u,v]]:[]){
      m.quad([x,nivel-1.42,d],[b,nivel-1.42,d],[b,nivel,d],[x,nivel,d],ocre,M.ashlar)
      m.tube([x,nivel,d],[b,nivel,d],.084,.084,marmol,M.marble,7)
    }
    if(!caida)continue
    for(let j=0;j<4;j++){
      const f=(x,k)=>[x,anterior+.024-(caida+.027)*k*k,z+.291*k]
      const b=j/4,c=b+.25
      m.quad(f(l,b),f(r,b),f(r,c),f(l,c),espuma,M.jet)
    }
    for(let x=l+.184;x<r-.09;x+=.282)
      m.ellipsoid(x,nivel+.014,z+.327,.173,.068,.187,espuma,M.jet,6,3)
    if(i===11 || i===20)sonidoFuente(site,(l+r)/2,z,289+i)
  }
  sonidoFuente(site,-12.47,-38.01,302)
}

export function aguasAnfiteatro(site){
  brazos(site,-.62,70.908,Math.PI+.087,.813,true)
  cascada(site)
  const {city,p}=site
  vistaBarrio(city,'Barrio Alto',{key:'CascadaLateral',description:'Cascada lateral · Anfiteatro de la Rambla',
    access:p(16.826,-15.86),face:p(20.837,-29.4),pitch:-.074,hour:10.72})
}
