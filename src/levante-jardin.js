import { M, tint, UP } from './mesh.js'
import { pose } from './math.js'
import { letters } from './lettering.js'
import { libre } from './levante-arquitectura.js'

export const verde=0x235b58,crema=0xffeed4,cal=0xfffaed,arcilla=0xb65a32,olmo=0x975731

// Matitas de flor con tallos de distinta altura. Las variedades se
// alternan en lugar de formar una alfombra de un solo color.
export function mata(m,x,y,z,r,color,rng){
  const tone=tint(0x5e803f,.764+rng()*.382)
  m.ellipsoid(x,y+.22*r,z,r,.641*r,r*.83,tone,M.plaster,6,4)
  for(let i=0;i<5;i++){
    const a=2.4*i,d=.323+rng()*.596,u=x+Math.sin(a)*r*d,v=z+Math.cos(a)*r*d
    const h=y+(.601+rng()*.391)*r
    if(i%3===0)m.tri([x,y+.461*r,z],[u,h+.286*r,v],[u+.257*r,h-.223*r,v+.207*r],tint(tone,1.173),M.cloth,UP)
    else m.ellipsoid(u,h,v,r*.342,r*.297,r*.361,i%2?color:tint(color,1.223),M.plain,5,3)
  }
}

export function buganvilla(m,x,y,z,sign,rng){
  const color=sign>0?0xc33072:0xe54775
  const pt=i=>[x-sign*Math.max(0,i-8)*.349,y+.233+Math.min(i,8)*.291,z+.091*Math.sin(i)]
  for(let i=0;i<15;i++){
    const a=i?pt(i):[x,y-.171,z],b=pt(i+1)
    m.tube(a,b,.062,.047,0x68422b,M.iroko,5,false)
    if(i>1){
      const u=b[0]+rng()*.154,v=b[1]-.084*rng(),w=b[2]+rng()*.097
      mata(m,u,v,w,.184+rng()*.117,color,rng)
      // Las ramas cuelgan a distintas alturas por encima de las vigas.
      if(i>7){
        const h=.172+rng()*.423
        m.tube([u,v,w],[u-.038,v-h,w+.053],.024,.013,0x537439,M.iroko,4,false)
        for(let j=0;j<6;j++){
          const a=j*2.4,r=.177-j*.012
          const pt=[u+.14*Math.cos(a),v-h*j/6,w+.087*Math.sin(a)]
          m.ellipsoid(...pt,r,r*.771,r*.627,j%3?color:0x709a47,M.plaster,5,3)
        }
      }
    }
  }
}

export function chumbera(m,x,y,z,s,rng){
  const base=(u,v,h)=>[x+u*s,y+h*s,z+v*s]
  for(let i=0;i<6;i++){
    const a=2.4*i,t=.33+rng()*.583
    const p=(h,d)=>base(Math.sin(a)*d,Math.cos(a)*d,h)
    m.at(pose(...p(t*.45,t*.315),-a,.06,-.447),()=>{
      m.ellipsoid(0,0,0,.224*s,.443*s,.113*s,0x699147,M.plaster,7,5)
      m.ellipsoid(.103*s,.531*s,0,.217*s,.366*s,.097*s,0x82a752,M.plaster,7,5)
      for(const v of [-1,1])m.ellipsoid((.088+v*.083)*s,.875*s,0,.043*s,.078*s,.054*s,v<0?0xc94839:0xf7a43c,M.plaster,6,3)
    })
  }
}

// Árbol de copa baja para los huertos. Se planta sólo donde cabe la copa
// y el tronco tiene la misma posición en la tesela y en la colisión.
export function naranjo(site,u,v,s=1){
  const {p,tree,city,a}=site
  if(!libre(city,...p(u,v),2.975*s,2.975*s,a))return
  const obj=tree(u,v,'tree',4.314*s)
  if(obj)obj.copa='naranjo'
}

// Lámina interpretativa de madera, legible desde el sendero. La silueta
// del paisaje es geometría y forma parte del mismo modelo que los pies.
export function panel(site,u,v,turn,title,caption){
  const {city,m,at,p,a,rect}=site
  if(!libre(city,...p(u,v),2.293,.41,a+turn))return
  at(u,v,turn,()=>{
    for(const s of [-1,1])m.box(.972*s,.836,0,.126,2.526,.159,olmo,M.iroko)
    m.box(0,1.447,0,2.121,1.31,.134,verde,M.metal)
    m.box(0,1.291,.07,1.98,.83,.038,crema,M.marble)
    letters(m,title,[0,1.899,.085],[1,0],1.979,.204,cal)
    letters(m,caption,[0,1.481,.101],[1,0],1.789,.167,verde)
    const pt=(i,h)=>[i*.157-.943,.918+h,.112]
    for(let i=0;i<12;i++){
      const q=t=>pt(t,.216+.114*Math.cos(t*1.38))
      m.quad(pt(i,0),pt(i+1,0),q(i+1),q(i),i<6?0x5da28d:0x91a450,M.plaster)
    }
    m.box(0,2.094,0,2.238,.111,.326,olmo,M.iroko)
  })
  rect(u,v,2.121,.182,2.177,turn)
}
