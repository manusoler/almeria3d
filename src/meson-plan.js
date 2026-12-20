import { offset } from './math.js'

// El eje largo es paralelo a la calle Fernández. La parte de la
// explanada que vuela sobre la calle tiene suelo y petos en meson.js.
export const centre=[-892.81,-89.19],yaw=.29843,level=41.18
export const point=(u,v)=>offset(centre,u,v,yaw)
export const half=37.29,front=3.964

export function caveTerrace(land){
  land.platform(...point(-.779,-12.046),half+.081,7.124,yaw,1.746,level-.064)
  land.platform(...point(1.293,-14.016),41.91,5.868,yaw,3.892,level-.064)
}
