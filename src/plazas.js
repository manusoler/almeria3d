import { M, tint } from './mesh.js'
import { along, distance, offset, pose, TAU } from './math.js'
import { letters } from './lettering.js'
import { forecourt } from './forecourt.js'
import { paving, ribbon, settleGarden, surface, walkway } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

export const rueda=(x,z,r,n=28,rz=r)=>Array.from({length:n},(_,i)=>
  [x+r*Math.cos(i*TAU/n),z+rz*Math.sin(i*TAU/n)])

export function plaza(world,plan,draw,radio,alcance=286){
  const {city}=world,origen=city.survey?plan.real:plan.local
  if(!origen)return
  const first=city.streetProps.length
  const site=forecourt(world,origen,site=>{
    const borde=!city.survey && plan.reducido || plan.borde
    draw(site,borde)
  },radio,alcance)
  settleGarden(city,first)
  return site
}

export function visita({city,p},barrio,key,description,desde,hacia,pitch,hour,aliases,carAccess){
  return vistaBarrio(city,barrio,{key,description,aliases,access:p(...desde),face:p(...hacia),pitch,hour,carAccess})
}

export function solado(site,borde,color=0xe6d4ba,mat=M.paving,altura=.008,escala=3.12){
  paving(site,borde,color,mat,altura,escala)
  surface(site,borde,altura)
}

export function senda(site,eje,ancho,color=0xe8cda4,mat=M.paving,altura=.043,franja=0xb47450){
  const lados=walkway(site,eje,ancho,color,mat,altura)
  if(franja)for(let k=0;k<2;k++)ribbon(site,lados.map(row=>row[k]),.166,franja,M.tile,altura+.009)
  return lados
}

// Los alcorques y las islas tienen la misma pendiente que sus entradas.
// Los bordes bajos se pueden pisar. Los árboles y bancos son objetos
// normales del juego, con su tronco, sombra, asiento e interacción.
export function isla(site,puntos,color=0x78914d,altura=.061){
  solado(site,puntos,color,M.grass,altura)
  ribbon(site,puntos,.165,0xe2d6c6,M.ashlar,altura-.019,true,.048)
}

export function arboles(site,lista,tipo='redonda',altura=7.4){
  for(const [x,z,h=altura,copa=tipo] of lista){
    const clase=copa==='palm'||copa==='cypress'?copa:'tree'
    const pie=site.tree(x,z,clase,h,site.rng()*TAU)
    if(pie && clase==='tree')pie.copa=copa
  }
}

export function flores({m,h,rng},a,b,c=0xdb5177,fondo=0x50723b){
  const n=Math.ceil(distance(a,b)/.718)
  for(let i=0;i<n;i++){
    const [x,z]=along(a,b,(i+.5)/n),y=h(x,z),r=.287+rng()*.151
    m.ellipsoid(x,y+.143,z,.527,r,.483,tint(fondo,.89+rng()*.25),M.grass,6,3)
    for(let k=0;k<2;k++){
      const u=x+rng()*.478-.234,v=z+rng()*.474-.234
      m.ellipsoid(u,y+.08+r,v,.195,.119,.155,tint(c,.87+.27*rng()),M.plaster,5,3)
    }
  }
}

export function cartel({m,at,rect},x,z,a,titulo,linea,tono=0x23614e){
  const metal=0x335357,marfil=0xfff9df
  at(x,z,a,()=>{
    for(const s of [-1,1]){
      m.post(.872*s,-.253,0,2.139,.058,metal,M.metal,8)
      m.post(.872*s,1.881,0,.065,.071,0x939e91,M.chrome,8)
    }
    m.box(0,1.38,0,1.684,.787,.068,metal,M.metal)
    m.box(0,1.38,.034,1.629,.728,.024,marfil,M.plaster)
    m.box(0,1.52,.05,1.609,.407,.013,tono,M.plaster)
    letters(m,titulo,[0,1.521,.062],[1,0],1.454,.204,marfil)
    letters(m,linea,[0,1.177,.056],[1,0],1.425,.139,metal)
  })
  rect(x,z,1.863,.114,1.938,a)
}

// Galería abierta con travesaños de madera y apoyos que siguen el
// desnivel. Solo los postes ocupan el paso, también al mirar hacia atrás.
export function pergola(site,x,z,a,tramos,ancho=3.211,fondo=2.682,pintura=0x48716b){
  const {m,h,prop}=site,l=tramos*ancho
  const pt=(u,v)=>offset([x,z],u,v,a)
  const cima=Math.max(h(...pt(-l/2,0)),h(...pt(l/2,0)))+2.886
  m.at(pose(x,cima,z,a),()=>{
    for(const s of [-1,1]){
      const v=s*fondo*.5
      for(let j=0;j<=tramos;j++){
        const u=(j-tramos/2)*ancho,base=h(...pt(u,v))-cima
        m.box(u,base*.5-.122,v,.155,.238-base,.155,pintura,M.metal)
        m.box(u,base+.137,v,.275,.471,.273,0xe1d4be,M.ashlar)
        m.box(u,-.089,v,.298,.137,.263,0xd1a66e,M.iroko)
        for(const t of [-1,1])if((t===1 && j<tramos)||(t===-1 && j>0))
          m.tube([u,-.716,v],[u+t*.764,.014,v],.064,.064,pintura,M.metal,5)
        prop(...pt(u,v),.142,-base)
      }
      m.box(0,.084,v,l+.94,.238,.179,0x925432,M.iroko)
    }
    const n=Math.round(l/.314)
    for(let i=-1;i<=n+1;i++)m.box((i/n-.5)*l,.278,0,.178,.166,fondo+.926,
      i%3?0xb8814e:0xc19661,M.iroko)
  })
}
