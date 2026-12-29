import { anchoPlaza, fondoPlaza, sortearHuecos } from './aparcar-hospital.js'
import { pita } from './barrios-norte-torre.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { heading, inside, offset, pose, random, seedAt } from './math.js'
import { M, UP } from './mesh.js'
import { SURFACE } from './terrain.js'

// La explanada de Astrofísica se estrecha en la esquina junto a la
// carretera. La última hilera sigue el quiebro del borde del hospital.
// En el plano local el acceso está entre dos bloques frente a Consultas.
function plano(real){
  const origen=real?[1851,-2568.4]:[1864,-2435],a=real?-.304:0
  const p=(u,v)=>offset(origen,u,v,a)
  const limite=real?
    [[-5.7,1.51],[-10.36,-4.21],[-10.36,-82.54],[75.22,-109.51],[55.49,7.44]]:
    [[-25,2],[-25,-57],[32,-57],[50,-36],[50,1],[43,35],[-2,35]]
  // Centro de la primera plaza, cantidad y sentido de entrada desde
  // el pasillo. Las cabeceras quedan fuera del barrido de los giros.
  const trazas=real?[
    [-6.793,-7.26,22,-1],[6.83,-7.26,23,1],[20.33,-6,25,1],
    [34.74,-4.36,27,1],[52.94,-4.06,31,1,.175]
  ]:[
    [-17,-10,14,-1],[-3,-10,14,1],[11,-10,14,-1],[25,-10,14,1],
    [39,-10,9,1],[5,29,8,-1],[19,29,8,1],[33,29,8,1]
  ]
  const entrada=real?[1841,-2566.5]:[1946,-2439.6]
  const salida=real?entrada:[1938.46,-2439.032]
  const salidaCoche={x:salida[0],z:salida[1],yaw:heading(salida,real?p(4,.4):[1907,-2435.3])}
  const borde=limite.map(q=>p(...q))
  const centro=real?p(26,-48):p(10,-11)
  return {p,a,borde,centro,entrada,salidaCoche,trazas}
}

const blanco=0xfffbec,azul=0x185787,verde=0x147766
function rotulo(city,m,[x,z],yaw,letra){
  const y=city.land.base(x,z)
  city.prop('wall',x,z,yaw,.134,2.77)
  m.at(pose(x,y,z,yaw),()=>{
    m.box(0,1.088,0,.097,2.51,.097,0x646e6d,M.metal)
    m.box(0,2.272,0,.953,1.033,.099,blanco,M.paint)
    for(const lado of [-1,1]){
      m.box(0,2.272,lado*.053,.867,.951,.024,azul,M.paint)
      letters(m,letra,[0,2.272,lado*.07],[lado,0],.672,.901,blanco,null,M.backlit)
    }
  })
}

function acceso(city,m,[x,z],yaw){
  city.prop('wall',x,z,yaw,.189,3.54)
  m.at(pose(x,city.land.base(x,z),z,yaw),()=>{
    m.box(0,1.352,0,.173,3.02,.185,0x64737e,M.metal)
    m.box(0,2.944,0,4.522,1.225,.148,blanco,M.paint)
    m.box(-1.629,2.944,.086,1.092,1.107,.046,azul,M.paint)
    letters(m,'P',[-1.629,2.948,.117],[1,0],.933,1.2,blanco,null,M.backlit)
    m.box(.56,2.944,.086,3.241,1.107,.046,verde,M.paint)
    letters(m,'HOSPITAL',[.56,3.153,.117],[1,0],2.922,.559,blanco,null,M.backlit)
    letters(m,'TORRECÁRDENAS',[.56,2.677,.117],[1,0],2.922,.396,blanco,null,M.backlit)
    m.box(0,2.944,-.084,4.38,1.107,.037,verde,M.paint)
    letters(m,'SALIDA',[0,2.944,-.112],[-1,0],3.765,.844,blanco,null,M.backlit)
  })
}

// En el plano aproximado se entra por el paso entre las dos fachadas.
// La cuadrícula del terreno es demasiado gruesa para marcar sus bordes.
function vado(city,m,{x,z,yaw}){
  const punto=(u,v,h=-.071)=>{
    const [a,b]=offset([x,z],u,v,yaw)
    return [a,city.land.triangleHeight(a,b)+h,b]
  }
  for(let i=0;i<16;i++){
    const a=3.31-2*i,b=a-2
    m.quad(punto(-2.163,a),punto(2.163,a),punto(2.163,b),punto(-2.163,b),
      0xecebf1,M.road,[0,-a/8.5,.509,-b/8.5],UP)
    for(const s of [-2.034,2.034]){
      const raya=(u,v)=>punto(s+u,v,-.054)
      m.quad(raya(-.048,a),raya(.048,a),raya(.048,b),raya(-.048,b),blanco,M.stripe,undefined,UP)
    }
  }
  for(const z of [-6.6,-21.6]){
    const p=(u,v)=>punto(u,z+v,-.053)
    m.quad(p(-.139,1.497),p(.139,1.497),p(.139,0),p(-.139,0),blanco,M.stripe,undefined,UP)
    m.tri(p(-.739,0),p(.739,0),p(0,-1.323),blanco,M.stripe,UP)
  }
}

function pintar(city,m,{p,yaw,fila,numero},fin){
  const w=anchoPlaza*.5,h=fondoPlaza*.5
  const punto=(u,v)=>{
    const [x,z]=offset(p,u,v,yaw)
    return [x,city.land.triangleHeight(x,z)-.089,z]
  }
  const raya=(l,r,b,t)=>m.quad(punto(l,t),punto(r,t),punto(r,b),punto(l,b),blanco,M.stripe,undefined,UP)
  raya(-w,w,-h,-h+.102)
  letters(m,fila+numero,null,null,1.176,.566,blanco,(u,v)=>punto(u,h+.361-v))
  for(const u of fin?[-w,w]:[-w]){
    for(let i=0;i<3;i++)raya(u-.048,u+.048,h*(i*2/3-1),h*((i+1)*2/3-1))
  }
}

const modelos=[0,1,2,3,4,5,6,7,8,10,11]
function colocar(city,plaza){
  const {p,yaw}=plaza
  const r=random(seedAt(...p))
  const [x,z]=offset(p,(r()-.5)*.243,(r()-.5)*.514,yaw)
  const a=yaw+(r()<.326?Math.PI:0)+(r()-.5)*.096
  const coche=city.prop('parked',x,z,a,1.26,1.56,plaza.modelo)
  coche.padHeight=-.108
  plaza.coche=coche
}

// En la ladera de levante queda el arbolado del hospital. Las luminarias
// van en el perímetro para no estrechar las calles de maniobra.
function* bordes(city,m,p,a){
  const r=random(427)
  for(const s of [-1,1]){
    const angulo=s>0?a+.175:a
    for(let i=0;i<5;i++){
      const q=offset(s>0?p(56.82,-4.06):p(-10.56,-7.26),0,-i*(s>0?22.789:15.688),angulo)
      if(!city.collision(...q,.573) && !city.net.surface(...q,.48,true))
        city.prop('lamp',...q,angulo-s*Math.PI/2,.132,7.517)
    }
    for(let i=0;i<22;i++){
      const [x,z]=offset(s>0?p(59.18,-5.5):p(-12.27,-6.39),s*(1.16+r()*5.717),-i*(s>0?4.209:3.331),angulo)
      if(city.collision(x,z,1.17) || city.net.surface(x,z,1.614))continue
      if(s>0 && i%4===0)city.prop('tree',x,z,0,.24,4.818+2.274*r()).copa='redonda'
      else m.at(pose(x,city.land.base(x,z)-.193,z,r()*6.28),()=>pita(m,.697+r()*.684,seedAt(x,z)))
    }
    yield
  }
}

export function* parkingHospital(world){
  const {city}=world,real=city.survey
  const {p,a,entrada,salidaCoche,borde,centro,trazas}=plano(real)
  const m=new LandmarkMesh(),filas=[]
  city.land.paint(borde,SURFACE.parking)
  for(const [u,v,n,lado,desvio=0] of trazas){
    const inicio=p(u,v),eje=a+desvio,yaw=eje+lado*Math.PI/2
    const fila=String.fromCharCode(65+filas.length)
    const puntos=[],sur=real || v<0
    for(let i=0;i<n;i++){
      const q=offset(inicio,0,-anchoPlaza*i,eje)
      // No tapar una construcción o una calle si se cambia la cartografía.
      if([-1.26,0,1.26].some(d=>city.collision(...offset(q,0,d,yaw),1.139)))continue
      const apta=[3.56,5.25,7.06].every(d=>!city.collision(...offset(q,0,d,yaw),1.314))
      const opciones=modelos.filter(id=>id!==puntos.at(-1)?.modelo && id!==puntos.at(-2)?.modelo)
      const modelo=opciones[Math.floor(random(seedAt(...q))()*opciones.length)]
      puntos.push({p:q,yaw,fila,numero:sur?i+1:n-i,apta,modelo})
    }
    if(!puntos.length)continue
    for(const q of puntos)pintar(city,m,q,q===(lado>0?puntos[0]:puntos.at(-1)))
    const cabecera=sur?puntos[0]:puntos.at(-1)
    rotulo(city,m,offset(cabecera.p,0,sur?1.986:-1.986,eje),eje,fila)
    filas.push(puntos)
    yield
  }
  if(!filas.length)return
  const libres=sortearHuecos(filas)
  if(!libres.length)return
  if(real)yield* bordes(city,m,p,a)
  else vado(city,m,salidaCoche)
  for(const fila of filas){
    for(const plaza of fila)if(!libres.includes(plaza))colocar(city,plaza)
    yield
  }
  acceso(city,m,real?p(6.13,5.75):[1916,-2441.18],real?a+Math.PI/2:-Math.PI/2)
  city.parkingHospital={entrada,salidaCoche,centro,filas,libres,dentro:(x,z)=>inside(x,z,borde)}
  world.attachLandmark(...centro,m,real?83:65,263,.45)
}
