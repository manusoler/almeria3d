import { along, clamp, distance, mix } from './math.js'
import { M, UP } from './mesh.js'

export function indexRail(world,lines){
  for(const path of lines){
    let shift=0
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],len=distance(a,b)
      if(len<.08)continue
      const n=Math.ceil(len/44),dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len
      for(let j=0;j<n;j++){
        const mid=along(a,b,(j+.5)/n)
        const tile=world.tile(...mid)
        tile.rail.push({a,dx,dz,start:len*j/n,end:len*(j+1)/n,shift})
      }
      shift+=len
    }
  }
}
export function railMesh(city,parts,lod,m) {
  for(const {a,dx,dz,start,end,shift} of parts) {
    const pos=(u,d,y=0)=>{
      const x=a[0]+dx*d-dz*u,z=a[1]+dz*d+dx*u
      return [x,city.land.base(x,z)+y,z]
    }
    const slab=(u,v,d0,d1,y,c,mat,scale=3)=>{
      const uv=[u/scale,(shift+d1)/scale,v/scale,(shift+d0)/scale]
      m.quad(pos(u,d0,y),pos(v,d0,y),pos(v,d1,y),pos(u,d1,y),c,mat,uv,UP)
    }
    const n=Math.ceil((end-start)/6)
    for(let i=0;i<n;i++){
      const s=mix(start,end,i/n),e=mix(start,end,(i+1)/n)
      const [x,y,z]=pos(0,(s+e)*.5)
      const crossing=city.net.surface(x,z,2.1)
      if(city.land.water(x,z) || city.buildingAt(x,z,.15))continue
      if(!crossing){
        slab(-1.83,1.83,s,e,.003,0x8e8072,M.dirt)
        if(lod===2){
          for(let d=Math.ceil((s+shift)/.62)*.62-shift;d<e;d+=.62)
            slab(-1.36,1.36,d-.125,d+.125,.064,0x6c645d,M.plaster)
        }
      }
      for(const side of [-1,1]){
        const u=.834*side,h=crossing?.039:.147
        slab(u-.115,u+.115,s,e,h-.026,0x554330,M.metal)
        slab(u-.047,u+.047,s,e,h,0xc5c2b9,M.metal)
        if(lod===2 && !crossing)m.quad(pos(u,s),pos(u,e),pos(u,e,h),pos(u,s,h),0x6e4a35,M.metal)
      }
      if(!lod)continue
      for(const u of [-.15,.15])m.tube(pos(u,s,5.9),pos(u,e,5.9),.012,.012,0x433e37,M.metal,3,false)
      const pole=Math.ceil((s+shift)/48)*48-shift
      if(pole>=e || crossing)continue
      const [u,v,w]=pos(3.2,pole)
      if(city.net.surface(u,w,1) || city.buildingAt(u,w,1))continue
      m.post(u,v-.4,w,8.35,.116,0x807d75,M.metal,6,.086)
      m.tube([u,v+6.32,w],pos(-.85,pole,6.32),.072,.056,0x636463,M.metal,4,false)
      m.tube([u,v+7.86,w],pos(-.72,pole,6.32),.037,.031,0x636463,M.metal,4,false)
    }
  }
}
