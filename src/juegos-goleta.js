import { M } from './mesh.js'
import { pose, TAU } from './math.js'

const cuerda=0x426672,madera=0xc5925a,rojo=0xe7633e,oro=0xffc337,turquesa=0x27a29e

// Dos arcos de entrada quedan libres de tirantes. Los pies y las
// aberturas de la cúpula siguen el suelo de caucho, incluso en la ladera.
export function cupula(site,x,z){
  const {m,h,prop}=site
  const n=16,base=h(x,z),radio=3.624
  const q=(i,t)=>{
    const a=TAU*i/n,k=t*Math.PI*.5,r=Math.cos(k)*radio
    const u=x+Math.sin(a)*r,v=z+Math.cos(a)*r
    return [u,base+Math.sin(k)*3.644+(1-t)*(h(u,v)-base),v]
  }
  for(let i=0;i<n;i++){
    const col=[rojo,oro,turquesa,0x4584c2][Math.floor(i/4)]
    const hueco=i%8===0
    for(let j=0;j<7;j++){
      if(hueco && j<4)continue
      m.tube(q(i,j/7),q(i,(j+1)/7),.059,.063,col,M.metal,6,false)
      if(j===0 || j%2 && j<4 || (i%8===7||hueco) && j<4)continue
      m.tube(q(i,j/7),q(i+1,j/7),.033,.033,cuerda,M.cloth,5,false)
      if(j===4 || j===6)m.ellipsoid(...q(i,j/7),.106,.108,.103,oro,M.rubber,6,4)
      if(j===5 && i%4!==2){
        const [a,b,c,d]=[q(i,5/7),q(i+1,5/7),q(i+1,6/7),q(i,6/7)]
        m.quad(a,b,c,d,col,M.cloth)
        m.quad(d,c,b,a,col,M.cloth)
      }
    }
    if(hueco)continue
    const [u,y,v]=q(i,0)
    m.post(u,y-.112,v,.376,.122,0xc3b89e,M.metal,8)
    prop(u,v,.133,1.43)
    if(i%8===7)continue
    // Los paneles y la malla ocupan los costados, no el corredor central.
    const [a,,b]=q(i+1,0),d=Math.hypot(a-u,b-v)
    site.rect((a+u)/2,(b+v)/2,d,.102,1.734,Math.atan2(b-v,a-u))
    if(i%2){
      for(let j=1;j<=6;j++){
        const punto=(k,t)=>q(k,t*.026+.053*j)
        m.tube(punto(i,0),punto(i+1,0),.02,.02,cuerda,M.cloth,5,false)
        m.tube(punto(i+j/7,-1),q(i+j/7,.548),.021,.021,cuerda,M.cloth,5,false)
      }
    }else{
      const punto=(s,t)=>q(i+s,.102+t*.188)
      for(let k=0;k<4;k++){
        const a=punto(k*.25,0),b=punto(k*.25,1)
        m.tube(a,b,.137,.117,[rojo,oro,turquesa,0x478cbf][k],M.plaster,8)
      }
    }
  }
  site.soffit(x,z,3.349,5.383,base+2.704)
}

// La pasarela de tablones cae hacia el centro entre los dos pórticos.
// Las cuerdas laterales descansan en cada tablón, también en pendiente.
export function puente({m,h,rect},x,z){
  const n=14,l=7.725
  const pie=(t,s)=>{
    const u=x+(t-.5)*l,v=z+s*.713
    return [u,h(u,v)+1.373-1.383*t*(1-t),v]
  }
  const mano=(t,s)=>{
    const [a,b,c]=pie(t,s)
    return [a,b+.896,c]
  }
  for(let i=0;i<n;i++){
    const u=i/n,v=(i+1)/n
    const a=pie(u,0),b=pie(v,0),c=pie((u+v)*.5,0)
    m.at(pose(...c,0,0,Math.atan2(b[1]-a[1],b[0]-a[0])),()=>{
      m.box(0,0,0,l/n-.034,.115,1.541,i%3?madera:0xb27948,M.iroko)
    })
    for(const s of [-1,1]){
      m.tube(mano(u,s),mano(v,s),.055,.055,turquesa,M.cloth,7)
      m.tube(pie(u,s),mano(u,s),.027,.027,cuerda,M.cloth,5)
      m.tube(pie(u,s),mano(v,s),.018,.018,cuerda,M.cloth,5,false)
    }
  }
  for(const s of [-1,1]){
    const u=x+s*(l/2+.752),y=h(u,z)
    m.box(u,y+1.289,z,1.546,.184,1.617,madera,M.iroko)
    for(const i of [-1,1])for(const j of [-1,1]){
      const a=u+i*.723,b=z+j*.753,d=h(a,b),t=y+3.073+.448*i*s
      m.tube([a,d-.357,b],[a,t,b],.112,.093,madera,M.iroko,10)
      m.ellipsoid(a,t,b,.116,.099,.115,oro,M.metal,6,3)
      if(j===1)m.tube([a,t-.21,z-.753],[a,t-.21,z+.753],.08,.08,cuerda,M.metal,7)
      if(i===s)m.tube([a,y+2.381,b],[a-i*1.45,y+2.381,b],.051,.051,turquesa,M.cloth,7)
    }
    for(let k=0;k<5;k++){
      const a=u+s*(.835+(4-k)*.247)
      m.box(a,y+.246+k*.225,z,.187,.119,1.048,k%2?rojo:oro,M.iroko)
    }
    for(const p of [-.54,.54])m.tube([u+s*1.892,h(u+s*1.892,z)-.13,z+p],
      [u+s*.674,y+1.329,z+p],.066,.066,0x794133,M.iroko,8)
    rect(u+s*.589,z,2.821,1.635,2.437)
  }
  rect(x,z,l,1.515,1.948)
}

export function muelle({m,at,prop},x,z,a,col){
  at(x,z,a,()=>{
    const r=t=>[.12*Math.cos(TAU*4*t),.078+t*.407,.12*Math.sin(TAU*4*t)]
    for(let i=0;i<36;i++)m.tube(r(i/36),r((i+1)/36),.033,.033,0x344962,M.metal,6,false)
    m.box(0,.52,0,.392,.094,.72,0x344962,M.rubber)
    for(const s of [-1,1]){
      const x=.204*s
      m.ellipsoid(x,.563,0,.049,.173,.539,col,M.plaster,10,5)
      m.ellipsoid(x,.757,-.402,.052,.223,.201,col,M.plaster,9,5)
      m.ellipsoid(x,.722,-.639,.047,.093,.162,oro,M.plaster,8,4)
      m.ellipsoid(x*1.224,.816,-.477,.016,.047,.044,0x193844,M.rubber,7,3)
      m.tube([x,.536,.332],[x,.76,.614],.144,.017,col,M.plaster,7)
    }
    for(const y of [.393,.744])m.tube([-.365,y,-.273],[.365,y,-.273],.041,.041,cuerda,M.rubber,8)
  })
  prop(x,z,.495,.937)
}
