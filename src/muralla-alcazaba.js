import { M, UP, tint } from './mesh.js'
import { pose } from './math.js'
import { paño } from './levante-arquitectura.js'

export const caliza=0xffe6bd, tapia=0xfff0d7, ladrillo=0xc67c53

// El tapial queda entre dos verdugadas de ladrillo. Las juntas de la
// piedra mantienen la escala de la fábrica al cambiar el ancho del lienzo.
export function lienzo(m,w,base,alto,c=tapia){
  m.quad([-w/2,base,0],[w/2,base,0],[w/2,alto,0],[-w/2,alto,0],c,M.stone,
    [0,-alto/3.35,w/3.35,-base/3.35],[0,0,1],[.72,.72,1,1])
}

export function verdugada(m,x,y,w,z=.029){
  paño(m,x,y,z,w,.137,0xeab18c,M.brick,[0,0,w/1.94,.075])
}

// Dos faldones a cada lado y una meseta pequeña. Evitar remates que se
// solapen en las esquinas cuando los dos frentes comparten almena.
export function almenas(m,w,n,esquinas=true){
  const paso=(w-.84)/(n-1)
  for(let i=esquinas?0:1;i<(esquinas?n:n-1);i++){
    almena(m,(i-(n-1)*.5)*paso)
  }
}

export function almena(m,x=0){
  m.box(x,.349,0,.834,.959,.78,tapia,M.stone,false)
  m.box(x,.828,0,.869,.078,.813,ladrillo,M.plaster,false)
  const p=(u,v)=>[x+u,.866,v],q=(u,v)=>[x+u*.32,1.396,v*.32]
  for(const s of [-1,1]){
    const a=s*.438,b=s*.411
    m.quad(p(-.438,b),p(.438,b),q(.438,b),q(-.438,b),caliza,M.plaster,undefined,[0,.466,.885*s])
    m.quad(p(a,-.411),p(a,.411),q(a,.411),q(a,-.411),caliza,M.plaster,undefined,[.872*s,.489,0])
  }
  m.floor(x,1.396,0,.28,.263,caliza,M.plaster)
}

export function corona(m,w,d,filas,columnas){
  m.floor(0,0,0,w,d,0xd3a478,M.tile,[0,0,w/3,d/3])
  for(const s of [-1,1]){
    m.at(pose(0,0,s*(d/2-.39)),()=>almenas(m,w,filas))
    m.at(pose(s*(w/2-.42),0,0,Math.PI/2),()=>almenas(m,d,columnas,false))
  }
}

export function saetera(m,x,y,w=.62,h=1.09){
  m.at(pose(x,y,.012),()=>{
    paño(m,0,0,.012,w+.48,h+.41,0xe7a977,M.brick)
    const u=w/2,v=h/2
    paño(m,0,0,.022,w,h,0x231913)
    for(const s of [-1,1]){
      m.quad([s*u,-v,.086],[s*u,v,.086],[s*u*.73,v-.094,.027],[s*u*.73,-v+.094,.027],0x754533,M.plaster)
      m.box(s*(u+.092),0,.055,.184,h+.288,.106,ladrillo,M.brick)
      m.box(0,s*(v+.07),.054,w,.142,.118,caliza,M.ashlar)
    }
    m.quad([-u,-v,.089],[u,-v,.089],[u*.732,-v+.094,.027],[-u*.732,-v+.094,.027],0xd79763,M.plaster,undefined,UP)
    for(let i=-3;i<=3;i++){
      const l=(w+.188)/7
      m.quad([(i-.45)*l,v+.015,.119],[(i+.45)*l,v+.015,.119],[(i+.45)*l*1.387,v+.262,.119],[(i-.45)*l*1.387,v+.262,.119],
        i%2?0xc37850:0xd29163,M.plaster)
    }
  })
}

// Una hoja del arco hasta cada lado del vano. La curvatura vuelve bajo
// la línea de centros sólo en la herradura. El hueco sigue abierto por
// las dos caras, también cuando el suelo sube dentro de la torre.
export function arcoPaso(m,ancho,techo,fondo,r,centro,retorno=0){
  const medio=ancho/2,radio=Math.cos(retorno)*r,arranque=centro-r*Math.sin(retorno)
  const alto=centro+r+.66
  const p=(ang,d,z)=>[d*Math.cos(ang),centro+d*Math.sin(ang),z]
  const divisiones=retorno?4:0
  for(const lado of [-1,1]){
    const x=lado*(radio+(medio-radio)/2)
    for(const z of [0,-fondo]){
      const f=lado*(medio+r)/2
      const rect=(u,w,base,alto)=>paño(m,u,(alto+base)/2,z,w,alto-base,tapia,M.stone,
        [(u-w/2)/3.35,-alto/3.35,(u+w/2)/3.35,-base/3.35])
      rect(x,medio-radio,-4,arranque)
      rect(f,medio-r,centro,techo)
    }
    m.quad([lado*radio,-4,0],[lado*radio,-4,-fondo],[lado*radio,arranque,-fondo],[lado*radio,arranque,0],
      0xcd8a61,M.brick,[0,0,fondo/1.49,(arranque+4)/1.49],[-lado,0,0])
    m.box(lado*(radio+.239),(arranque-3)*.5,.027,.483,arranque+3,.086,0xdd9669,M.brick)
    if(retorno){
      m.box(lado*(radio+.221),arranque-.044,.079,.595,.149,.22,caliza,M.marble)
      m.box(lado*(r+.774),(alto-1)/2,.035,.467,alto+1,.092,0xe7a376,M.brick)
      m.box(lado*(r+.531),(alto-1)/2,.094,.069,alto+1,.088,ladrillo,M.plaster)
    }
  }
  if(retorno){
    m.box(0,alto+.052,.033,2*r+2.01,.364,.099,0xe5a472,M.brick)
    m.box(0,alto-.144,.096,2*r+1.273,.069,.101,ladrillo,M.plaster)
  }
  const ang=i=>i<0?i*retorno/divisiones:i>28?Math.PI+(i-28)*retorno/divisiones:i*Math.PI/28
  for(let i=-divisiones;i<28+divisiones;i++){
    const a=ang(i),b=ang(i+1)
    // El paño sobre la rosca lleva UV continuas, incluso en las
    // enjutas, para que las juntas horizontales no giren con las dovelas.
    for(const z of [0,-fondo]){
      const l=p(a,r,z),q=p(b,r,z),exterior=lado=>[i<0?medio:-medio,lado[1],z]
      const sup=v=>i<0||i>=28?exterior(v):[v[0],techo,z]
      const n=[0,0,z?-1:1],k=m.n
      for(const u of [l,q,sup(q),sup(l)])m.vertex(u,n,tapia,M.stone,u[0]/3.35,-u[1]/3.35)
      m.index(k,k+1,k+2)
      m.index(k,k+2,k+3)
    }
    const col=i%3?tint(ladrillo,1.084):ladrillo
    m.quad(p(a,r,0),p(b,r,0),p(b,r,-fondo),p(a,r,-fondo),0xe6a16d,M.brick,[0,0,.123,fondo/1.47])
    m.quad(p(a,r,0),p(b,r,0),p(b,r,.097),p(a,r,.097),0x935637,M.plaster)
    m.quad(p(a,r,.084),p(b,r,.084),p(b,r+.481,.084),p(a,r+.481,.084),0xf0c799,M.plaster)
    m.quad(p(a+.003,r,.098),p(b-.003,r,.098),p(b-.003,r+.465,.098),p(a+.003,r+.465,.098),col,M.plaster)
    m.quad(p(a,r+.481,.084),p(b,r+.481,.084),p(b,r+.481,0),p(a,r+.481,0),0xa76145,M.plaster)
  }
}
