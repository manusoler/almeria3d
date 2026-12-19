import { clamp,cross,diff,unit } from './math.js'

export function interp(knots,z,k) {
  let i=0
  while (i<knots.length-2 && z>knots[i+1][0]) i++
  const prev=knots[Math.max(i-1,0)],a=knots[i],b=knots[i+1],next=knots[Math.min(i+2,knots.length-1)]
  const dz=b[0]-a[0],t=clamp((z-a[0])/dz,0,1),t2=t*t,t3=t2*t
  const p=(b[k]-prev[k])/(b[0]-prev[0])*dz, q=(next[k]-a[k])/(next[0]-a[0])*dz
  return (2*t3-3*t2+1)*a[k]+(t3-2*t2+t)*p+(-2*t3+3*t2)*b[k]+(t3-t2)*q
}

// Surface normals are averaged in the two parametric directions. Each seam is an independent patch.
export function patch(mesh,fn,nu,nv,col,mat,flip=false,ao=()=>1,uv=null) {
  const base=mesh.n, grid=[]
  for(let i=0;i<=nu;i++){
    const row=[]
    for(let j=0;j<=nv;j++) row.push(fn(i/nu,j/nv))
    grid.push(row)
  }
  for(let i=0;i<=nu;i++) for(let j=0;j<=nv;j++) {
    const du=diff(grid[Math.min(i+1,nu)][j],grid[Math.max(0,i-1)][j])
    const dv=diff(grid[i][Math.min(j+1,nv)],grid[i][Math.max(0,j-1)])
    const n=unit(flip?cross(dv,du):cross(du,dv))
    const u=i/nu,v=j/nv,tex=uv?.(u,v)
    mesh.vertex(grid[i][j],n,col,mat,tex?tex[0]:u,tex?tex[1]:v,ao(u,v))
    if (i && j) {
      const k=base+i*(nv+1)+j,l=k-nv-1
      mesh.index(l-1,k-1,k)
      mesh.index(l-1,k,l)
    }
  }
}

export function curvedLine(m,p,r,c,mat=0,sides=6) {
  for(let i=1;i<p.length;i++) m.tube(p[i-1],p[i],r,r,c,mat,sides,false)
}
export const sample=(fn,n)=>Array.from({length:n+1},(_,i)=>fn(i/n))

// A rounded plan with a rolled edge on both caps. Local Y is the short
// axis, so the same profile also works on a vertical panel after a turn.
export function rounded(m,x,y,z,width,height,depth,radius,color,mat=0,n=4){
  const w=width*.5,h=height*.5,d=depth*.5,r=Math.min(w,d,radius)
  const bevel=Math.min(h*.83,r*.61,.013)
  const count=4*(n+1)
  for(const [row,a] of [-Math.PI/2,-.723,0,0,.723,Math.PI/2].entries()){
    const low=row<3
    const cs=Math.cos(a),sn=Math.sin(a)
    const extent=r-bevel+bevel*cs,level=(low?-1:1)*(h-bevel)+bevel*sn
    const base=m.n,prev=base-count
    for(let i=0;i<4;i++)for(let j=0;j<=n;j++){
      const t=(i+j/n)*Math.PI*.5,c=Math.cos(t),s=Math.sin(t)
      const u=(i===1 || i===2?r-w:w-r)+extent*c
      const v=(i>1?r-d:d-r)+extent*s
      m.vertex([x+u,y+level,z+v],[c*cs,sn,s*cs],color,mat,.5+.5*u/w,.5+.5*v/d)
    }
    if(row)for(let i=0;i<count;i++){
      const j=(i+1)%count
      m.index(prev+i,base+i,base+j)
      m.index(prev+i,base+j,prev+j)
    }
    if(Math.abs(sn)>.999)for(let i=2;i<count;i++)
      m.index(base,base+i-(low?1:0),base+i-(low?0:1))
  }
}
