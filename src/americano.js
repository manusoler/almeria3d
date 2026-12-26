import { M, Mesh } from './mesh.js'
import { TAU } from './math.js'

// Vaso cónico sin asa. El sorbo gira alrededor del punto del borde
// que toca los labios, tanto en primera persona como desde la plaza.
export const vaso={alto:.146,radio:.043,agarre:[.064,.079,.062]}

export function americano(renderer){
  const m=new Mesh(960)
  const {alto,radio}=vaso,n=20
  m.post(0,0,0,.012,.03,0xb7bfbb,M.chrome,n,.032)
  m.post(0,.01,0,alto-.02,.032,0xffacb2,M.plain,n,radio-.0007)
  m.post(0,alto-.01,0,.007,radio-.0007,0xffd5cb,M.plain,n,radio)
  m.post(0,alto-.003,0,.003,radio,0xd7e6ea,M.chrome,n)
  m.post(0,alto,0,.0007,radio-.002,0xffe6d9,M.plain,n)
  for(const a of [.89,1.017,2.38,4.157,5.94]){
    const p=(r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r]
    m.tube(p(.0328,.017),p(.0429,alto-.012),.00062,.0011,0xffebeb,M.plain,4,false)
  }
  // Espuma, canela espolvoreada y una tira retorcida de piel de limón.
  for(let i=0;i<104;i++){
    const a=2.4*i,r=.0031*Math.sqrt(i),b=.001+(i%6)*.00047
    const x=r*Math.cos(a),z=r*Math.sin(a)
    const p=t=>[x+b*Math.cos(t),alto+.001+.00004*(i%4),z+b*.78*Math.sin(t)]
    m.tri(p(a),p(a-2.1),p(a-4.2),i%3?0xba6327:0xdd9951,M.plain)
  }
  const piel=(i,s)=>{
    const a=i/9*TAU
    return [-.016+.011*Math.cos(a)+s*.004*Math.sin(a),
      alto+.004+.011*Math.sin(a*.5)+.004*s*Math.cos(a),-.021+.011*Math.sin(a)+.002*s]
  }
  for(let i=0;i<9;i++)m.quad(piel(i,1),piel(i,-1),piel(i+1,-1),piel(i+1,1),0xffcf3c,M.plain)
  return renderer.upload(m)
}
