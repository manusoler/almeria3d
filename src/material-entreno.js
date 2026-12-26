import { M, Mesh, tint } from './mesh.js'
import { letters } from './lettering.js'
import { mul, pose, TAU } from './math.js'
import { aluminio, cal, madera, metal, posicion, rojo, rotulo } from './interior-deporte.js'
import { alturaCaja, barraAlta, distanciaCaja, faseEntreno, posturaEntreno, puestos } from './entrenamiento.js'

const goma=0x303036,gris=0x46484c
export const discos=[0x367cca,0xd03121,0x269453,0xe9a532,goma]

export function barra(m,color=goma){
  const eje=(a,b,r,c,mat=M.metal,n=9)=>m.tube([a,0,0],[b,0,0],r,r,c,mat,n)
  eje(-1.093,1.093,.016,aluminio)
  for(const s of [-1,1]){
    eje(s*.67,s*1.093,.026,aluminio,M.chrome)
    eje(s*.66,s*.742,.046,gris)
    for(let i=0;i<2;i++){
      const c=i?goma:color,x=s*(.748+i*.072)
      eje(x,x+s*.069,.225,c,M.rubber,24)
      eje(x+s*.069,x+s*.077,.191,tint(c,.87),M.rubber,20)
    }
    eje(s*.888,s*.896,.136,gris,M.rubber,20)
    eje(s*.896,s*.908,.048,aluminio,M.metal,13)
    eje(s*.903,s*.943,.036,rojo)
    eje(s*1.087,s*1.102,.021,metal)
    for(const x of [.234,.46])eje(s*x,s*(x+.021),.017,gris)
  }
}

export function pesa(m,c){
  m.ellipsoid(0,-.179,0,.117,.103,.119,c,M.metal,12,8)
  m.post(0,-.278,0,.032,.079,goma,M.rubber,10)
  m.tube([-.099,0,0],[.099,0,0],.017,.017,metal,M.metal,10)
  for(const s of [-1,1]){
    m.tube([s*.098,0,0],[s*.121,-.046,0],.017,.017,metal,M.metal,8)
    m.tube([s*.121,-.046,0],[s*.067,-.134,0],.017,.021,metal,M.metal,8)
    m.tube([s*.083,-.109,0],[s*.069,-.132,0],.021,.023,rojo,M.metal,8)
    m.tube([0,-.179,s*.099],[0,-.179,s*.122],.047,.047,gris,M.metal,9)
  }
}

export function cajon(m,y=alturaCaja){
  m.box(0,y/2,0,.781,y,.676,madera,M.iroko)
  for(const s of [-1,1]){
    m.at(pose(0,0,s*.341,s>0?0:Math.PI),()=>{
      m.box(0,y*.743,.001,.131,.044,.008,0x44332a,M.iroko)
      rotulo(m,0,y*.366,.006,'O3',.272,.227,0x654637)
      for(const x of [-.359,.359])for(const h of [.052,y*.5,y-.052])
        m.ellipsoid(x,h,0,.005,.005,.005,metal,M.metal,4,3)
    })
    m.box(s*.392,y*.743,0,.006,.047,.154,0x44332a,M.iroko)
  }
}

export function mancuerna(m){
  m.tube([-.164,0,0],[.164,0,0],.018,.018,aluminio,M.chrome,8)
  for(const s of [-1,1]){
    m.tube([.071*s,0,0],[.169*s,0,0],.079,.079,goma,M.rubber,6)
    m.tube([.169*s,0,0],[.181*s,0,0],.079,.067,gris,M.rubber,6)
  }
}

export function anillas(m,y,alto){
  for(const s of [-1,1]){
    const x=s*.257,r=.108
    m.box(x,(y+r+alto)/2,0,.037,alto-y-r,.016,metal,M.cloth)
    m.box(x,y+.446,0,.061,.092,.033,gris,M.metal)
    for(let j=0;j<20;j++){
      const p=i=>[x+Math.cos(i*TAU/20)*r,y+Math.sin(i*TAU/20)*r,0]
      m.tube(p(j),p(j+1),.015,.015,0xe2b989,M.iroko,6,false)
    }
  }
}

export function columna(m,h,detalle=true){
  m.box(0,h/2,0,.084,h,.082,metal,M.metal)
  m.box(0,.026,0,.249,.048,.193,metal,M.metal)
  if(detalle)for(let y=.4;y<2.132;y+=.116){
    m.box(0,y,.041,.018,.022,.005,0x727275,M.metal)
    m.box(0,y,-.041,.018,.022,.005,0x727275,M.metal)
  }
  m.box(0,h-.332,0,.092,.067,.088,rojo,M.metal)
}

function bastidor(m,r,sitio){
  const {u,v}=sitio
  for(const s of [-1,1]){
    m.at(pose(s*1.072,0,0),()=>columna(m,barraAlta+.175))
    r.block(u+1.072*s,v,.198,.171,barraAlta+.175)
    m.tube([s*.648,barraAlta,0],[1.072*s,barraAlta-.397,0],.026,.026,metal,M.metal,6)
    m.box(s*1.072,.053,.212,.126,.079,1.067,metal,M.metal)
  }
  m.tube([-1.112,barraAlta,0],[1.112,barraAlta,0],.018,.018,metal,M.metal,11)
  for(const s of [-1,1])m.tube([.267*s,barraAlta,0],[.378*s,barraAlta,0],.021,.021,gris,M.cloth,9)
}

function zona(m,r,sitio){
  const {u,v,yaw,estilo,tipo,nombre}=sitio
  const ancho=2.782,largo=3.967
  m.at(pose(u,0,v,yaw),()=>{
    for(const s of [-1,1]){
      const color=estilo?0xb2b5b4:cal
      m.floor(s*ancho/2,.006,0,.052,largo,color)
      m.floor(0,.006,s*largo/2,ancho,.052,color)
      if(!estilo)m.floor(s*1.253,.009,-largo/2,.281,.057,rojo)
    }
    if(!estilo){
      m.floor(0,.008,-1.779,2.184,.294,rojo)
      letters(m,nombre,null,[1,0],2.026,.219,cal,(x,y)=>[-x,.012,-1.779+y])
    }
    if(tipo==='cajon'){
      m.at(pose(0,0,-distanciaCaja),()=>cajon(m))
      r.block(u,v+distanciaCaja,.793,.685,alturaCaja)
    }
    if(tipo==='barra')bastidor(m,r,sitio)
  })
  if(estilo){
    const len=tipo==='cajon'?1.964:1.381
    r.block(u,v+(tipo==='cajon'?.339:0),tipo==='press'?2.373:1.074,len,2.682,yaw)
  }else if(tipo==='press' || tipo==='pesa'){
    r.block(u,v+.269,tipo==='press'?2.191:.279,tipo==='press'?.467:.269,.463,yaw)
  }
}

// Los discos y las pesas en uso se instancian tanto para las series de
// los compañeros como para las del jugador. En reposo descansan en el suelo.
export function circuito(m,r){
  for(const puesto of puestos)zona(m,r,puesto)
  r.mobiles=['pesa','press'].map(tipo=>{
    const mesh=new Mesh(),sitios=puestos.filter(s=>s.tipo===tipo)
    if(tipo==='press')barra(mesh,0x32669b)
    else pesa(mesh,0x31a072)
    const bases=sitios.map(s=>posicion(r,s))
    return {mesh,copies(time,state){
      return sitios.map((s,i)=>{
        const t=faseEntreno(s,state?.practica,time)
        const carga=t==null?[0,tipo==='press'?.226:.279,-.269]:posturaEntreno(tipo,t).carga
        return mul(bases[i],pose(...carga))
      })
    }}
  })
}
