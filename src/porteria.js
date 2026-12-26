import { offset } from './math.js'

// Metros en el sistema del campo antes de girar y escalar el estadio.
// La línea de fondo pasa por el eje de los postes. El césped se eleva
// ligeramente sobre la base donde están anclados.
export const goal={half:3.66,bar:2.44,post:.063,net:2,roof:1.39,mark:11,turf:.036,line:.12}
export const crossbar=goal.bar-goal.turf
export const ballRadius=.11
export const netDepth=y=>goal.net-(goal.net-goal.roof)*(y+goal.turf)/goal.bar

// Desde el balón, X va a la derecha del lanzador y −Z hacia la portería.
export function penaltySpots(field,built=true){
  const {x,y,z,yaw,s,d}=field
  return [yaw,yaw+Math.PI].map(a=>{
    const access=offset([x,z],0,(goal.mark-d)*s,a)
    return {access,face:offset(access,0,-goal.mark*s,a),yaw:a,s,y,field,boards:built?screens:compactScreens}
  })
}

export const spotPoint=(spot,x,z)=>offset(spot.access,spot.s*x,spot.s*z,spot.yaw)

// Los videomarcadores y el perímetro LED se encienden sobre el bastidor
// que ya está construido en el estadio de la cartografía incluida.
export const screens=[
  {x:78.411,z:0,yaw:Math.PI*.5,y:22.556,w:26.133,h:5.253},
  ...[-1,1].map(s=>({x:0,z:s*110.21,yaw:s>0?Math.PI:0,y:21.431,w:17.4,h:4.421}))
]
// El estadio del plano aproximado no tiene videomarcadores. En esa
// versión la cubierta queda más baja. Colgarlos de su borde delantero.
const compactScreens=screens.map(b=>({...b,x:b.x?65.6:0,z:Math.sign(b.z)*92.4,y:18.71}))
export const endBoards={x:21.629,z:57.713,w:37.022}
