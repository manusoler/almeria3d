import { letters } from './lettering.js'
import { pose, TAU } from './math.js'
import { M } from './mesh.js'

const acero=0x9d4828,canto=0x653422,oxido=0xb15b30

// Dos chapas plegadas con el cielo visible entre las órbitas. La cara
// de atrás y el interior del recorte también se ven al rodear la pieza.
function calado(m){
  const y=2.544,r=.471,d=.613
  for(let i=0;i<32;i++){
    const borde=(n,t,exterior=false)=>{
      const a=n*TAU/32,c=Math.cos(a),s=Math.sin(a)
      const h=exterior?d/Math.max(Math.abs(s),Math.abs(c)):r
      return [c*h,y+s*h,t]
    }
    const a=borde(i,.05),b=borde(i+1,.05),u=borde(i,-.05),v=borde(i+1,-.05)
    m.quad(a,borde(i,.05,true),borde(i+1,.05,true),b,oxido,M.metal)
    m.quad(v,borde(i+1,-.05,true),borde(i,-.05,true),u,acero,M.metal)
    m.quad(a,b,v,u,canto,M.metal)
  }
  for(const s of [-1,1]){
    const punto=i=>{
      const a=i*TAU/22,u=Math.sin(a)*.458,v=Math.cos(a)*.127
      return [(u+s*v)*.707,y-.086+(-s*u+v)*.707,.001]
    }
    for(let i=0;i<22;i++)m.tube(punto(i),punto(i+1),.039,.039,acero,M.metal,6,false)
  }
  m.post(0,2.919,0,.117,.018,acero,M.metal)
  m.ellipsoid(0,2.881,0,.12,.117,.046,acero,M.metal,12,6)
}

export function homenaje({m,at,rect},x,z){
  const giro=-1.173
  at(x,z,giro,()=>{
    m.box(0,.034,0,2.473,.328,1.623,0xc0ad9a,M.ashlar)
    for(const s of [-1,1])m.at(pose(s*.433,0,0,s*Math.PI/4),()=>{
      m.box(0,1.045,0,1.226,1.773,.102,acero,M.metal)
      for(const sign of [-1,1])m.box(.603*sign,2.544,0,.019,1.226,.099,canto,M.metal)
      const p=(u,v)=>[u,3.151+.392*(.614+s*u),v]
      const a=s*.613
      for(const t of [.05,-.05]){
        const c=p(a,t),e=p(-a,t),b=[a,3.151,t]
        if(t*s>0)m.tri(e,b,c,acero,M.metal)
        else m.tri(e,c,b,acero,M.metal)
      }
      m.tube(p(a,.001),p(-a,.001),.051,.051,canto,M.metal,5)
      if(s>0)calado(m)
      else m.box(0,2.544,0,1.226,1.226,.096,acero,M.metal)
      const rotulo=s>0?['COLEGIO','DE ENFERMERÍA','DE ALMERÍA']:['JARDINES','DE LA','ENFERMERÍA']
      rotulo.forEach((linea,i)=>letters(m,linea,[0,1.669-i*.231,.062],[1,0],1.037,.134,0x4f2b1d))
      m.box(0,.923,.052,1.222,.017,.024,canto,M.metal)
    })
  })
  rect(x,z,2.472,1.622,3.641,giro)
}
