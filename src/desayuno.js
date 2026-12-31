import { M, Mesh } from './mesh.js'
import { mix, mul, point, pose, smooth, TAU } from './math.js'
import { cafeTable } from './mobiliario.js'

// El plato pequeño queda a la izquierda de la taza en ambas sillas.
export const plate={x:.171,z:.166,height:.093}
const tip=[.103,0,.022],base=[-plate.x,cafeTable.surface+plate.height,plate.z-cafeTable.chair]
export const onPlate=pose(...base,.23)

// Estrías que recorren toda la curva y miga clara en los dos cortes.
export function churro(m){
  const pt=(i,j)=>{
    const t=i/4-1,a=j*TAU/14,r=j%2?.014:.021
    return [tip[0]*t,r*Math.cos(a),r*Math.sin(a)+tip[2]*t*t]
  }
  for(let j=0;j<14;j++){
    for(let i=0;i<8;i++)m.quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),
      j%2?0xc36922:0xffb443,M.plaster)
    for(const i of [0,8])m.tri(pt(i,j),pt(i,j+1),[i?tip[0]:-tip[0],0,tip[2]],0xffe6a3,M.plaster)
  }
}
export function churroMesh(renderer){
  const m=new Mesh(512)
  churro(m)
  return renderer.upload(m)
}

export function tipoBocado(cafe){
  if(cafe.churro)return 'churro'
  if(cafe.cherigan)return 'cherigan'
  if(cafe.tostada)return 'tostada'
  if(cafe.tomate)return 'tomate'
}
export function tieneBocado(cafe){return !!tipoBocado(cafe)}

export function biteLift(phase){
  return smooth(7.633,8.966,phase)*(1-smooth(9.394,10.72,phase))
}

// El extremo del bocado sigue los labios. La mano se cierra al recogerlo
// y vuelve a descansar antes de iniciar el siguiente sorbo.
export function bite(body,rest,phase,weight,comida='churro'){
  const lift=weight*biteLift(phase)
  const reach=weight*smooth(7.042,7.621,phase)*(1-smooth(10.745,11.379,phase))
  const left=rest.hands[0]
  left.pos=[-.282,.84,-.344]
  rest.glance*=1-reach
  rest.nod-=reach*.196-.117*lift
  rest[comida]=onPlate
  if(!reach)return
  const incline=body.pitch+rest.lean
  const torso=pose(0,body.height,0,0,incline)
  const face=mul(torso,pose(0,.613,-.026,0,rest.nod-.748*body.pitch))
  const mouth=point(face,[0,.037,-.107])
  // Primero se alza sobre el borde del plato, después gira hacia la boca.
  const yaw=.23+.597*lift,roll=.623*lift
  const end=point(pose(0,0,0,yaw,0,roll),tip)
  const q=base.map((v,i)=>mix(v,mouth[i]-end[i],lift))
  q[1]+=.092*Math.sin(Math.PI*lift)
  rest[comida]=pose(...q,yaw,0,roll)
  const grip=point(rest[comida],[-.068,.022,.111])
  left.pos=left.pos.map((v,i)=>mix(v,grip[i],reach))
  left.pos[1]+=.071*Math.sin(Math.PI*reach)
  const table=pose(0,0,0,0,-incline)
  left.up=point(table,[.31+.174*lift,-.041+.392*lift,-.95])
  left.across=point(table,[.063,-1,-.38*lift])
  if(reach>.833)left.shape='fist'
}
