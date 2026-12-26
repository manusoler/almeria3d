import { M, tint } from './mesh.js'
import { letters } from './lettering.js'
import { pose, random, TAU } from './math.js'
import { arena, colores, grafito, paneles, turquesa } from './vias-climbbox.js'
import { cal, metal, rotulo } from './interior-deporte.js'

// Los cantos tienen una base irregular pegada al tablero, un labio redondeado
// y un taladro central. Se varían giro, profundidad y sección con semilla fija.
function canto(m,p,r,color,azar,principal=false){
  const n=principal?11:7,ang=(azar()-.5)*(principal?.842:2.49)
  const c=Math.cos(ang),s=Math.sin(ang)
  const d=r*(principal?.882:.827),h=r*(.51+.294*azar()),forma=azar()
  const punto=(x,y,z)=>[p[0]+x*c-y*s,p[1]+y*c+x*s,p[2]+z]
  const a=[],b=[]
  for(let i=0;i<n;i++){
    const t=i*TAU/n,k=.891+.163*azar(),x=k*r*Math.cos(t),y=k*h*Math.sin(t)
    const v=y+(forma>.67?.36*(r-Math.abs(x)):0)
    a.push(punto(x,v,-r*.135))
    b.push(punto(.871*x,.752*v+.173*h,d*(.67+.224*Math.sin(t))))
  }
  const cap=punto(0,h*.184,d)
  const lado=tint(color,.794)
  for(let i=0;i<n;i++){
    const j=(i+1)%n
    m.quad(a[i],a[j],b[j],b[i],lado,M.rubber)
    m.tri(b[i],b[j],cap,color,M.rubber)
    if(principal){
      const o=x=>[cap[0]+.009*Math.cos(x),cap[1]+.009*Math.sin(x),cap[2]+.002]
      m.tri(o(i*TAU/n),o((i+1)*TAU/n),[cap[0],cap[1],cap[2]+.004],metal)
    }
  }
}

function volumen(m,p,r,c,azar){
  const t=azar()*TAU,base=[]
  for(let j=0;j<3;j++){
    const a=t+TAU*j/3
    base.push([p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r,-.006])
  }
  const pico=[p[0]+r*.117,p[1]+r*.029,r*.468]
  for(let j=0;j<3;j++){
    m.tri(base[j],base[(j+1)%3],pico,j===0?c:tint(c,j===1?.92:.785),M.plaster)
    const punto=base[j].map((x,i)=>x*.61+pico[i]*.39)
    m.ellipsoid(...punto,.011,.011,.009,grafito,M.metal,5,3)
  }
}

function tablero(m,panel,azar){
  const {ancho,alto,pendiente,via}=panel,a=ancho/2,h=alto*Math.hypot(1,pendiente)
  const x0=azar()*.45+.22,x1=azar()*.48+.35
  const p=(x,y,z=0)=>[ancho*x-a,y*h,z]
  const l=azar()*.31+.13,r=azar()*.34+.21
  const A=p(0,l),B=p(x0,.675),C=p(1,r),D=p(0,.84),E=p(x1,.95),F=p(1,.714)
  m.quad(p(0,0),p(1,0),C,A,arena,M.plaster)
  m.tri(A,C,B,arena,M.plaster)
  m.quad(A,B,E,D,cal,M.plaster)
  m.quad(B,C,F,E,cal,M.plaster)
  m.quad(D,F,p(1,1),p(0,1),turquesa,M.plaster)
  // Vértice blanco por delante del turquesa y una arista gris quebrada.
  m.tri([D[0],D[1],.004],[F[0],F[1],.004],[E[0],E[1],.004],cal,M.plaster)
  m.tri(p(0,l,.007),p(x0,.675,.007),p(x0+.046,.61,.007),grafito,M.plaster,[0,0,1])
  m.tri(p(x0+.046,.61,.007),p(x0,.675,.007),p(1,r+.167,.007),grafito,M.plaster,[0,0,1])
  for(let i=1;i<ancho/1.26;i++)
    m.quad([i*1.26-a,0,.011],[i*1.26-a+.007,0,.011],[i*1.26-a+.007,h,.011],[i*1.26-a,h,.011],0xc1baad)
  for(let i=0;i<ancho/.228;i++)for(let j=0;j<h/.221;j++){
    const x=i*.228+.047+(j%2)*.103-a,y=j*.221+.076
    if(x>a-.016 || y>h-.024)continue
    m.tri([x-.01,y-.005,.012],[x+.01,y-.005,.012],[x,y+.012,.012],0x746e63)
  }
  const ocupadas=[]
  function libre(x,y,r){
    return Math.abs(x)<a-r && y>r+.051 && y<h-r-.143 &&
      !ocupadas.some(([u,v,d])=>(x-u)**2+(y-v)**2<(r+d+.043)**2)
  }
  if(via){
    const l=Math.hypot(1,pendiente)
    for(const {mano,pie} of via.apoyos){
      for(const q of [mano,pie]){
        const radio=mano===q?.104:.071,y=q[1]*l
        canto(m,[q[0],y,0],radio,via.color,azar,true)
        ocupadas.push([q[0],y,radio])
      }
    }
  }
  const escala=colores.filter(c=>c!==via?.color)
  for(let j=0;j<7;j++){
    const x=(azar()-.5)*ancho,y=azar()*h,r=azar()*.454+.284
    if(via && Math.abs(x)<1.76 || !libre(x,y,r))continue
    const color=azar()>.71?cal:escala[Math.floor(azar()*escala.length)]
    volumen(m,[x,y],r,color,azar)
    ocupadas.push([x,y,r])
  }
  // Vías secundarias de un mismo color, con apoyos pequeños entre ellas.
  for(let j=0;j<ancho/1.1;j++){
    const tono=escala[Math.floor(azar()*escala.length)]
    for(let i=0;i<h/.367;i++){
      const x=-a+.527+j*1.096+.44*Math.sin(j+i*.913)+azar()*.28
      const y=.223+i*.367+azar()*.212,r=.071+azar()*.119
      if(!libre(x,y,r))continue
      canto(m,[x,y,0],r,tono,azar)
      ocupadas.push([x,y,r])
    }
  }
  for(let i=0;i<h*ancho*2.35;i++){
    const x=(azar()-.5)*ancho,y=azar()*h,r=azar()*.043+.038
    if(!libre(x,y,r))continue
    canto(m,[x,y,0],r,escala[i%escala.length],azar)
    ocupadas.push([x,y,r])
  }
}

function lateral(m,q,y,z,color){
  const a=[q,0,0],b=[q,y,z],c=[q,y,-.348],d=[q,0,-.348]
  m.quad(a,b,c,d,color,M.plaster,[0,0,1,1],[Math.sign(q),0,0])
}

function cuerdas(m,panel){
  const {alto,pendiente}=panel
  for(const [x,c] of [[-3.173,0x293644],[-1.892,0x1762bc],[2.771,0xde4027],[3.719,grafito]]){
    const y=alto-.144,z=y*pendiente+.241
    m.tube([x,y,z-.39],[x,y,z],.031,.031,metal,M.metal,7)
    for(const s of [-1,1]){
      const at=h=>[x+s*.028+.026*Math.sin(h),h,z-(y-h)*.059]
      for(let j=1;j<=6;j++)m.tube(at(j===1?.95:j),at(j===6?y:j+1),.012,.012,c,M.cloth,5,false)
    }
    for(let i=0;i<4;i++){
      const p=t=>[x+Math.cos(t)*.083,y-5.973+.05*i+.163*Math.sin(t),.553+i*.029]
      for(let j=0;j<11;j++)m.tube(p(j*TAU/11),p((j+1)*TAU/11),.01,.01,c,M.cloth,5,false)
    }
  }
}

export function muros(m,r){
  const azar=random(8295)
  for(const panel of paneles){
    const {u,v,nivel,yaw,pendiente,ancho,alto,via,s}=panel
    m.at(pose(u,nivel,v,yaw),()=>{
      const a=ancho/2,z=pendiente*alto
      m.at(pose(0,0,0,0,Math.atan(pendiente)),()=>tablero(m,panel,azar))
      for(const f of [-1,1])lateral(m,f*a,alto,z,f===1?turquesa:grafito)
      m.box(0,alto+.012,z-.074,ancho,.058,.176,grafito,M.rubber)
      if(!s)cuerdas(m,panel)
      if(via){
        const x=via.apoyos[0].x
        m.floor(x,.007,1.694,1.884,.396,via.color)
        m.floor(x,.009,1.694,1.836,.345,metal)
        const plano=(t,y)=>[x+t,.013,1.694-y]
        letters(m,via.nombre,null,[1,0],1.686,.32,cal,plano)
        for(const z of [.794,1.232])m.tri([x-.246,.006,z],[x+.246,.006,z],[x,.006,z-.31],via.color)
        if(s){
          m.box(x,alto+.267,z-.067,1.979,.454,.138,metal,M.metal)
          rotulo(m,x,alto+.271,z+.012,via.nombre,1.794,.357)
          m.box(x,alto+.069,z+.014,1.786,.044,.031,via.color)
        }
      }
    })
    const ext=.59+Math.max(0,pendiente)*1.885
    if(s)r.block(u-s*(ext-.33)*.5,v,ext+.33,ancho,alto+nivel)
    else r.block(0,v,ancho,2.073,r.h)
  }
}
