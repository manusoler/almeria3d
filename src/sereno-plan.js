import { bounds, distance } from './math.js'

// La reserva de la Alcazaba incluye por el sur las casas de Encuentro
// y Reducto. Se recuperan sus plantas y alturas del propio extracto,
// sin abrir la ladera del castillo a edificios automáticos.
export function bajoFernandez(city,b,box){
  const {cx:x,cz:z}=box
  if(x<=-862 || x>=-687 || z<=-44 || z>=7 || b.part || b.minHeight || !b.levels)return false
  const patio=Math.hypot(x+758.16,z-6.785)<.08
  if(z>=2 && !patio && Math.hypot(x+766.165,z-4.495)>.08)return false
  let points
  if(patio){
    points=b.points.map(([u,v])=>u< -761?[u+(u< -762?1.048:.481),v]:[u,v])
  }else if(x> -711 && x< -687 && z> -5){
    // La esquina del 40 da al cambio de dirección junto al pasaje.
    // Recortar el mismo borde de las dos fincas adosadas al girar.
    points=b.points.map(([u,v])=>v> -2 && u< -694?[u,v-.783]:[u,v])
  }else if(x> -770 && x< -764 && z>=-14){
    // Una misma medianera termina en dos fachadas contiguas.
    // Conservar un paso a pie al oeste de Sereno y la línea de portales.
    points=b.points.map(([u,v])=>{
      const borde=-763.98+(15.81-v)*.07483-2.291
      return u>borde && v>=-14 && v<11?[borde,v]:[u,v]
    })
  }else if(x> -776 && x< -773 && z>-.5 && z<1){
    // Dejar sitio detrás de la marquesina de Reducto.
    points=b.points.map(([u,v])=>v>5 && u< -777?[u+.435,v-1.621]:[u,v])
  }
  city.addBuilding(points?{...b,points}:b,points?bounds(points):box)
  return true
}

export function callejonSereno(roads){
  const n=roads.length
  for(let i=0;i<n;i++){
    const t=roads[i],p=t.points
    if(t.name==='Calle Sereno' && p.length===4 && distance(p[0],[-763.98,15.81])<.034){
      const bajo={...t,hw:'living_street',width:2.127,lanes:1,major:false,kerbs:[-1,-1],sereno:true}
      // El ensanche de arriba, entre Pendiente y Fernández, queda
      // separado de la parte baja entre las casas de puerta y ventana.
      const fin=[-758.917,-27.002]
      roads[i]={...bajo,points:[p[0],p[1],[-760.192,-23.101],fin]}
      roads.push({...t,points:[fin,...p.slice(2)]})
    }else if(t.name==='Calle Encuentro' && p.length===7 && distance(p[6],[-761.5,-17.33])<.034){
      roads[i]={...t,points:p.slice(0,3)}
      roads.push({...t,lanes:1,width:2.25,kerbs:[-1,-1],sereno:true,
        points:[p[2],p[3],p[4],[-795.738,-26.551],[-781.328,-21.851],[-772.996,-19.638],p[6]]})
    }else if(t.name==='Calle Medalla' && p.length===4 && distance(p[2],[-813.21,-32.51])<.034){
      roads[i]={...t,lanes:1,width:3.027,kerbs:[-1,-1],sereno:true}
    }
  }
}
