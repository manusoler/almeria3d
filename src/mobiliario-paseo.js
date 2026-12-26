import { distance, offset, random } from './math.js'
import { nivelPaseo } from './paseo.js'
import { vistaBarrio } from './vistas-barrio.js'

const acero={family:'acero',paint:0x454742}

// El eje discurre entre dos alineaciones ligeramente asimétricas. Se
// conservan los troncos del plano y los huecos en las bocacalles.
export function* mobiliarioPaseo(city){
  const filas=[[],[]],real=city.survey
  const centenario=real?[55.72,236.07]:[42.11,282.44]
  for(const a of city.features.scan(-18,-192,129,550)){
    const {x,z,type}=a
    if(type!=='tree' && type!=='palm' && type!=='lamp' && type!=='bench')continue
    const p=city.net.nearest(x,z,{radius:10.1,filter:e=>e.paseo})
    if(!p || p.d<3.51 || z< -139 && city.survey || z>507 && city.survey)continue
    if(type==='lamp' || type==='bench'){
      a.finish=acero
      a.y=city.land.base(x,z)+nivelPaseo
      continue
    }
    if(a.copa==='jacaranda')continue // Dos lados de la plaza del Educador.
    const r=random(a.seed)
    a.type='tree'
    a.copa='ficus'
    a.poda=true
    a.yaw=p.e.yaw-Math.PI
    a.height=8.656+r()*1.289
    a.y=city.land.base(x,z)+nivelPaseo
    if(distance([x,z],centenario)<.17){
      a.height=18
      a.radius=1.518
      a.copa='centenario'
      a.bed=0
      vistaBarrio(city,'Centro',{key:'Ficus',description:'Ficus centenario · Paseo de Almería',
        aliases:['Ficus gigante','Lachambre','Higuera australiana'],face:[x,z],
        access:real?[62.19,252.13]:[49.862,297.783],pitch:-.278,hour:11.63})
      continue
    }
    a.alcorque=!a.bed
    filas[x>p.x?1:0].push(a)
  }
  if(!city.survey)return
  const libre=(p,r)=>!city.net.surface(...p,r) && !city.collision(...p,r) &&
    distance(p,[34.12,54.31])>2.65
  for(const [lado,fila] of filas.entries()){
    const s=lado?1:-1
    fila.sort((a,b)=>a.z-b.z)
    for(let i=0;i<fila.length;i++){
      if(i%24===0)yield
      const a=fila[i],{x,z,yaw}=a
      if(Math.abs(z-(lado?485:436))<8.5 || !lado && Math.abs(z-322)<14)a.height=5.908+(a.seed&15)*.027
      const cerca=(u,v)=>offset([x,z],s*u,v,yaw)
      const largo=Math.min(3.24,((fila[i+1]?.z??z+7)-z)*.496,(z-(fila[i-1]?.z??z-7))*.496)
      const cruce=city.net.surface(x,z,largo+.394,true)
      const plaza=[-121,-72,-26,123,164,295,316,450].some(n=>Math.abs(n-z)<7.69)
      a.garland=i%2===0
      if(!cruce && !plaza && largo>2.43 && [-1,1].every(t=>libre(cerca(0,t*(largo-.517)),.689))){
        a.bed=largo
        a.alcorque=false
      }
      if(cruce || plaza || Math.abs(z-(lado?485:436))<3.86)continue
      if(i%3===lado){
        const p=cerca(1.944,2.658)
        if(libre(p,1.039)){
          const farol=city.prop('lamp',...p,yaw-s*Math.PI*.5,.118,5.282)
          farol.y=city.land.base(...p)+nivelPaseo
          farol.finish=acero
        }
      }
      if(i%3===(lado+1)%3)continue
      // Asientos en el borde interior de los macizos, con respaldo
      // hacia los árboles y acceso desde la franja central del Paseo.
      for(const d of [-.977,.977]){
        const p=cerca(-1.417,d)
        if(!libre(p,.987) || !libre(cerca(-2.506,d),.391))continue
        const banco=city.prop('bench',...p,yaw-s*Math.PI*.5,.451,.934)
        banco.y=city.land.base(...p)+nivelPaseo
        banco.finish=acero
      }
    }
  }
}
