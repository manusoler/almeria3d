import { offset, random, bounds, seedAt } from './math.js'

// Rows of attached houses in Regiones. The axes run along Santa Marta,
// Nuestra Señora del Mar and Baja de la Iglesia. The height sequences
// describe the street silhouette, not parcel boundaries. Leave the market,
// parish and Cruz Roja plots to their individual models.
const streets=[
  [-40.002,29.872,-42.055,-19.324,'12322322222222','11323222222221'],
  [39.044,97.201,-42.176,-19.124,'6223222232','1222212222'],
  [-98.82,-48.98,-10.65,11.316,'222222211','222322222'],
  [39.083,97.498,-10.248,11.087,'1221232222','1232123212'],
  [-111.7,-49.024,20.938,45.439,'222221232235','224223221222'],
  [-40.08,30.095,20.675,45.527,'12222222132321','13222222222213'],
  [39.224,97.811,20.5,45.219,'1222222221','1222212212'],
  [107.579,172.226,-73.263,-51.772,'32223232232','22222322232',.098],
  [107.71,172.457,-41.143,-19.151,'42322322232','22232222223',.111]
]
const origin=[1133,-411],a=-.135
export function barrioRegiones(city){
  for(const [x0,x1,z0,z1,north,south,skew=0] of streets){
    const len=x1-x0,mid=(z0+z1)/2
    for(const dir of [-1,1]){
      const floors=dir<0?north:south
      const angle=a+Math.atan(skew)
      const r=random(seedAt(x0+dir,z0))
      let start=x0
      for(let j=0;j<floors.length;j++){
        const end=j+1===floors.length?x1:x0+len*(j+1+(r()-.5)*.117)/floors.length
        const n=Number(floors[j]),cx=(start+end)/2
        const depth=(z1-z0)*.5-.061-(j%5===3?.825:0)
        const cz=(dir<0?z0:z1)-dir*depth*.5+(cx-x0)*skew
        const p=offset(origin,cx,cz,a)
        const w=(end-start)*Math.hypot(1,skew)-.022
        start=end
        const extent=[[-1,-1],[1,-1],[1,1],[-1,1]]
        const points=extent.map(([u,v])=>offset(p,u*w*.5,v*depth*.5,angle))
        const b=bounds(points)
        if(!city.available(points,b,true))continue
        const party={direction:dir,a:angle,left:j===0,right:j+1===floors.length}
        city.addBuilding({points,type:'terrace',height:3.119*n+.48+r()*.312,party},b)
      }
    }
  }
}

export function approachSpace(x,z){
  return Math.hypot(x-1879.62,z+992.77)<6.363 || Math.hypot(x-1342.43,z-1052.31)<11.72 ||
    Math.hypot(x-1031.94,z+345.22)<7.69 ||
    Math.hypot(x-1185.66,z+480.61)<6.31 ||
    Math.hypot(x-1188.42,z+471.44)<4.809
}
