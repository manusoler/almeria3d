import { M } from './mesh.js'
const limestone=0xe5ca9d

// The imported centre lines take precedence over hand-modelled monuments.
// Try a nearby plot, then a smaller version, before omitting a conflicting mesh.
export function fit(city,x,z,w,d,yaw=0) {
  if(city.map.source==='local')return [x,z,1]
  for(const s of [1,.88,.75,.63,.52]){
    const site=city.site(x,z,w*s,d*s,yaw,Math.min(18,Math.max(6,w*.34)))
    if(site)return [...site,s]
  }
}
export function fitMesh(m,x,y,z,s){
  if(s===1)return
  m.edit(0,(data,start,end)=>{
    for(let k=start*7;k<end*7;k+=7){
      data[k]=x+(data[k]-x)*s
      data[k+1]=y+(data[k+1]-y)*s
      data[k+2]=z+(data[k+2]-z)*s
    }
  })
}
export function masonry(m,x,y,z,w,h,d,c,mat=M.stone,scale=6) {
  const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2
  for(const s of [-1,1]) {
    const X=x+s*w/2,Z=z+s*d/2
    m.quad([x0,y,Z],[x1,y,Z],[x1,y+h,Z],[x0,y+h,Z],c,mat,[0,0,w/scale,h/scale],[0,0,s],[.62,.62,1,1])
    m.quad([X,y,z0],[X,y,z1],[X,y+h,z1],[X,y+h,z0],c,mat,[0,0,d/scale,h/scale],[s,0,0],[.62,.62,1,1])
  }
  m.floor(x,y+h,z,w,d,limestone,M.plaster)
}
// Recessed circular arch in the local XY plane. Keep the centre open so the
// interior and the background remain visible as the viewer moves around it.
export function arcadeTop(m,x,y,z,r,ceiling,depth,thick,c,stone=c,segments=16) {
  const pos=(a,rad,v)=>[x+Math.cos(a)*rad,y+Math.sin(a)*rad,z+v]
  for(let i=0;i<segments;i++){
    const a=i*Math.PI/segments,b=(i+1)*Math.PI/segments
    const l=pos(a,r,0),q=pos(b,r,0)
    m.quad(q,l,[l[0],ceiling,z],[q[0],ceiling,z],c,M.plaster)
    m.quad(l,q,pos(b,r,-depth),pos(a,r,-depth),stone,M.plaster)
    if(thick>0){
      const o=pos(a,r+thick,.112),p=pos(b,r+thick,.112)
      m.quad(pos(a,r,.112),pos(b,r,.112),p,o,stone,M.plaster)
      m.quad(o,p,pos(b,r+thick,0),pos(a,r+thick,0),stone,M.plaster)
      m.quad(l,q,pos(b,r,.112),pos(a,r,.112),stone,M.plaster)
    }
  }
}
