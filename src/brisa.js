import { M } from './mesh.js'

// Las UV miden metros desde la costura, a la derecha del mástil o debajo
// de la cuerda. En los pliegues se comparte la dirección de desplazamiento
// para que no se separen las franjas al ondear.
const front=[0,0,1]
export function flag(m,x,y,z,width,height,colors,{stripe=1/3,slope=0,pointed=false}={}){
  const steps=Math.max(3,Math.ceil(width/.223))
  const point=(u,v)=>[x+u,y-v-.096*u+.036*u*Math.sin(4*u),
    z-slope*v+u*(.083+.072*Math.sin(5.43*u+.6*v))]
  const cuts=colors.length===1?[0,1]:[0,stripe,1-stripe,1]
  for(let j=0;j<colors.length;j++)for(let i=0;i<steps;i++){
    const a=width*i/steps,b=width*(i+1)/steps
    const top=height*cuts[j],bottom=height*cuts[j+1]
    if(pointed){
      const start=a/width*height*.5,end=b/width*height*.5
      const k=m.vertex(point(a,height-start),front,colors[j],M.pennant,a,height-start)
      m.vertex(point(b,height-end),front,colors[j],M.pennant,b,height-end)
      m.vertex(point(a,start),front,colors[j],M.pennant,a,start)
      m.index(k,k+1,k+2)
      if(i+1<steps){
        m.vertex(point(b,end),front,colors[j],M.pennant,b,end)
        m.index(k+2,k+1,k+3)
      }
    }else{
      m.quad(point(a,bottom),point(b,bottom),point(b,top),point(a,top),
        colors[j],M.pennant,[a,top,b,bottom],front)
    }
  }
}

export function linen(m,a,b,height,color){
  const dx=b[0]-a[0],dz=b[2]-a[2],w=Math.hypot(dx,dz)
  const n=[-dz/w,0,dx/w]
  const point=(s,v)=>{
    const fold=v*(.099+.083*Math.sin(9*s+v))
    return [a[0]+s*dx+n[0]*fold,a[1]+(b[1]-a[1])*s-v,a[2]+s*dz+n[2]*fold]
  }
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
    const l=i/3,r=(i+1)/3,t=j*height*.5,v=(j+1)*height*.5
    m.quad(point(l,v),point(r,v),point(r,t),point(l,t),color,M.linen,[l*w,t,r*w,v],n)
  }
}

// La misma onda que meshVertex, para el rasterizador por software.
export function breeze(x,y,z,time,free){
  const a=time*4.32+x*.245+z*.168+y*.43-free*4.67
  return free*(.112*Math.sin(a)+.028*Math.sin(a*1.7+.3*time))
}
