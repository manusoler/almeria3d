import { distance } from './math.js'

// La calle de Granada bordea la terraza antes de la bifurcación.
// La banda de adoquín frente a la puerta sigue abierta al tráfico.
export function callesSebastian(roads){
  const plaza='Plaza de San Sebastián'
  const vias=[
    [plaza,38.22,-213.35,2,3.713],
    [plaza,52.98,-227.07,5,3.584],
    [plaza,58.66,-215.54,8,3.411],
    [plaza,121.15,-217.32,6,3.214],
    ['Calle Granada',128.01,-301.37,4,3.491],
    ['Calle Granada',52.98,-227.07,3,3.528],
    ['Calle Triunfo',97.47,-267.84,4,3.166],
    ['Calle Alcalde Muñoz',121.15,-217.32,7,3.684]
  ]
  for(const [i,r] of roads.entries()){
    // El tramo sin salida al fondo de Relámpago conserva la circulación
    // en ambos sentidos. Su embocadura deja libre la acera del 41 de Granada.
    if(r.name==='Calle Relámpago' && !r.foot && r.points.length===4 &&
      distance(r.points[0],[165.16,-344.41])<.08 && distance(r.points.at(-1),[186.97,-323.37])<.08){
      roads[i]={...r,width:4.447,kerbs:[-1,-1]}
      continue
    }
    // La boca de Menguez tiene un solo carril entre los dos chaflanes.
    // Con el ancho importado, la calzada se mete bajo el portal del 61.
    if(r.name==='Calle Menguez' && r.oneway && r.width===6 && r.points.length===6 &&
      distance(r.points[0],[229.59,-425.5])<.08 && distance(r.points[1],[216.38,-441.98])<.08){
      const linea={...r,points:r.points.slice(0,2),width:3.415,lanes:1,kerbs:[-1,-1],sebastian:true}
      roads.splice(i,1,linea,{...r,points:r.points.slice(1)})
      continue
    }
    if(!r.oneway || r.width!==6.68)continue
    // Frente a Oliveros caben dos carriles. Desde Menguez hasta
    // el hotel el ancho entre portales llega a bajar de siete metros.
    // Prolongar el carril compartido sin mover los nodos de los cruces.
    if(r.name==='Calle Granada' && r.points.length===25 && distance(r.points.at(-8),[258.36,-465.51])<.08 &&
      distance(r.points.at(-7),[229.59,-425.5])<.08 && distance(r.points.at(-1),[128.01,-301.37])<.08){
      roads.splice(i,1,{...r,points:r.points.slice(0,-7)},
        {...r,points:r.points.slice(-8,-6),width:5.312,kerbs:[-1,-1],sebastian:true},
        {...r,points:r.points.slice(-7),width:3.491,lanes:1,kerbs:[-1,-1],sebastian:true})
      continue
    }
    const via=vias.find(([name,x,z,n])=>r.name===name && r.points.length===n && distance(r.points[0],[x,z])<.08)
    if(!via)continue
    const points=r.points.slice(),atrio=r.name===plaza && points.length===6
    // Se mantienen los nodos de cruce. Repartir el ancho libre entre
    // el zócalo de la torre y los bancos y salvar el portal de la posada.
    if(atrio){
      points[1]=[120.882,-218.922]
      points[2]=[114.318,-237.799]
      points[3]=[114.082,-239.314]
      points[4]=[114.377,-240.712]
    }else if(r.name===plaza && points.length===5){
      points[1]=[52.796,-224.68]
    }else if(r.name===plaza && points.length===8){
      points[5]=[110.88,-217.803]
      points[6]=[118.66,-218.061]
    }else if(r.name==='Calle Alcalde Muñoz')points[1]=[128.14,-214.775]
    roads[i]={...r,points,width:via[4],lanes:1,kerbs:[-1,-1],sebastian:true,
      ...(atrio?{enrasada:true,enlosado:true}:{})}
  }
}

export function aceraSebastian(e){
  e.pavement=e.road.enrasada?[3.08,2.38]:e.road.name==='Calle Alcalde Muñoz'?[5.647,4.963]:[3.591,3.876]
  e.ciclocalle=!!e.road.cycle?.[1]
  e.terrazo=0xd4c4ae
  e.luzEnFachada=true
  // Paso adaptado junto al arranque de Alcalde Muñoz.
  if(distance(e.a,[110.88,-217.803])<.05)e.crossings=[3.746]
}
