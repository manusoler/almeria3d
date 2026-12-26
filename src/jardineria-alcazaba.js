import { M, tint } from './mesh.js'

export function seto(m,x,y,z,w,d,h,tono=0x4c662d){
  m.box(x,y+h*.451,z,w,h*.899,d,tono,M.grass,false)
  m.box(x,y+h*.91,z,w-.058,h*.182,d-.058,tint(tono,1.103),M.grass,false)
  // Los bordes recortados de follaje se continúan por las dos caras.
  const n=Math.ceil(w/1.524)
  for(let i=0;i<n;i++)for(const s of [-1,1]){
    const v=z+s*(d/2+.011),l=x+w*(i/n-.5),r=l+w/n
    m.quad([l,y,v],[r,y,v],[r,y+h+.063,v],[l,y+h+.063,v],0xabbb78,M.tree,[.229,.156,.758,.633],[0,.58,s*.814])
  }
}

// Grupos de flor baja. Dos planos de follaje rompen la silueta lisa
// del seto y los tallos quedan sujetos incluso al verlos desde arriba.
export function macizoFlor(m,x,y,z,r,color,rng){
  const c=tint(0x779349,.692+.375*rng())
  m.ellipsoid(x,y+.188*r,z,r,.491*r,.781*r,c,M.grass,7,4)
  for(const s of [-1,1]){
    const p=(u,v)=>[x+u*r,y+v*r,z+u*s*r*.659]
    m.quad(p(-1,0),p(1,0),p(1,.943),p(-1,.943),0xcadb98,M.tree,[.181,.202,.77,.583],[0,.86,s*.513])
  }
  for(let i=0;i<8;i++){
    const a=2.4*i,d=.21+rng()*.639,h=.651+.279*rng()-.239*d
    const u=x+Math.sin(a)*r*d,v=z+Math.cos(a)*r*d*.716,b=y+h*r
    m.tri([u-.042*r,y+.271*r,v],[u+.04*r,y+.271*r,v],[u,b,v],c,M.plaster)
    m.ellipsoid(u,b,v,r*.092,r*(.098+rng()*.153),r*.093,i%2?color:tint(color,1.173),M.plaster,4,2)
  }
}
