import { trafficSpec } from './body-spec.js'
import { vehicleParts } from './contactos.js'
import { smooth } from './math.js'

// Primer corte entre el rayo del personaje al ojo y una carrocería,
// expresado en metros sobre la proyección horizontal de la cámara.
function entry(x,z,dx,dz,w,front,rear){
  let start=0,end=Infinity
  if(Math.abs(dx)<1e-8){
    if(Math.abs(x)>w)return Infinity
  }else{
    const a=(-w-x)/dx,b=(w-x)/dx
    start=Math.max(start,Math.min(a,b))
    end=Math.max(a,b)
  }
  if(Math.abs(dz)<1e-8){
    if(z<front || z>rear)return Infinity
  }else{
    const a=(front-z)/dz,b=(rear-z)/dz
    start=Math.max(start,Math.min(a,b))
    end=Math.min(end,Math.max(a,b))
  }
  return end>=start?start:Infinity
}

// Mantener a la vista el punto de contacto. En un turismo el capó
// puede quedar justo detrás de una rueda y el techo algo más lejos.
// En el articulado cada una de las dos cajas tiene su propio giro.
export function roofAngle(traffic,p,ax,ay,az,forward,range){
  if(!traffic?.enabled)return 0
  const dx=(ax-p.x)/range-forward[0],dz=(az-p.z)/range-forward[1]
  const focus=p.y+.39,extra=(ay-focus)/range
  let pitch=0
  for(const a of traffic.cars||[]){
    const limit=range+(a.bus?a.articulated?14.6:7.6:4)
    if(Math.abs(a.x-p.x)>limit || Math.abs(a.z-p.z)>limit)continue
    for(const b of vehicleParts(a)){
      const u=p.x-b.x,v=p.z-b.z
      const x=u*b.u+v*b.v,z=v*b.u-u*b.v
      const sx=dx*b.u+dz*b.v,sz=dz*b.u-dx*b.v
      const w=b.w+b.r,n=b.n+b.r
      // Anticipar el cruce desde un lado. Ensanchar hasta que el rayo
      // roce la esquina y atenuar la subida en ese margen exterior.
      const over=(side,front,rear,top)=>{
        const cross=Math.abs(x*sz-(z-(front+rear)*.5)*sx)
        const gap=cross-side*Math.abs(sz)-(rear-front)*.5*Math.abs(sx)
        if(gap>.78)return
        const pad=gap>0?gap/(Math.abs(sx)+Math.abs(sz))+.0001:0
        const d=entry(x,z,sx,sz,side+pad,front-pad,rear+pad)
        if(d>range+1)return
        const slope=(top-focus)/Math.max(.13,d-.161)-extra
        const angle=Math.atan(slope)*(1-smooth(range,range+1,d))*(1-smooth(0,.78,gap))
        pitch=Math.max(pitch,angle)
      }
      const y=a.y??p.y
      if(a.bus){
        over(w+.08,-n,n,Math.max(y,a.trailerY??y)+(a.line===1?3.13:3.47))
      }else{
        const spec=trafficSpec(a)
        over(w+.08,-n,n,y+spec.belt+.139)
        over(w,spec.a,spec.b,y+spec.y+.115)
      }
    }
  }
  return Math.min(pitch,1.516)
}
