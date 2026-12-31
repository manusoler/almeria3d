import { altoCentro as h, duracionVuelo, puestoDardos as sitio, radios, sectores, vuelo } from './dardos-tiro.js'
import { posicion } from './interior-deporte.js'
import { letters } from './lettering.js'
import { mul, pose, TAU } from './math.js'
import { M, Mesh } from './mesh.js'

const tinta=0x17181f,rojo=0xdb3c38,verde=0x11855d,blanco=0xfff0cc,acero=0xbcbcc2,turquesa=0x36ffdb
const punto=(a,r,z=0)=>[Math.sin(a)*r,Math.cos(a)*r,z]

// Los anillos de la malla y los tantos se leen de la misma tabla.
function circulos(m){
  m.tube([0,0,-.041],[0,0,-.002],.229,.229,tinta,M.rubber,60)
  for(let i=0;i<20;i++){
    const angulo=TAU*i/20
    const fondo=i%2?blanco:tinta,banda=i%2?verde:rojo
    const letra=punto(angulo,.198,.001)
    letters(m,String(sectores[i]),letra,[1,0],.053,.032,blanco,null,M.backlit)
    for(let j=0;j<3;j++){
      const a=angulo+(j-1.5)*TAU/60,b=a+TAU/60
      for(const [k,c] of [verde,fondo,banda,fondo,banda].entries()){
        const u=radios[k]+.00046,v=radios[k+1]-.00046
        m.quad(punto(a,u),punto(b,u),punto(b,v),punto(a,v),c,M.paint)
      }
    }
    const a=angulo+TAU/40
    m.tube(punto(a,radios[1],.0004),punto(a,radios[5],.0004),.00056,.00056,acero,M.metal,4,false)
  }
  m.tube([0,0,-.001],[0,0,.001],radios[0],radios[0],rojo,M.paint,18)
  for(let i=0;i<48;i++){
    const a=TAU*i/48,b=TAU*(i+1)/48
    m.quad(punto(a,.214),punto(b,.214),punto(b,.216),punto(a,.216),acero,M.metal)
  }
}

function guia(){
  const m=new Mesh(128)
  for(const s of [-1,1]){
    m.box(0,s*.102,.003,.0034,.187,.001,tinta,M.rubber)
    m.box(0,s*.102,.004,.0019,.187,.001,turquesa,M.light)
    const y=s*.203
    m.tri([-.009*s,y,.005],[0,y-s*.014,.005],[.009*s,y,.005],turquesa,M.light)
  }
  return m
}

function mira(){
  const m=new Mesh(128)
  for(let i=0;i<20;i++){
    const a=TAU*i/20,b=TAU*(i+1)/20
    const aro=(r,R,z,c,mat)=>m.quad(punto(a,r,z),punto(b,r,z),punto(b,R,z),punto(a,R,z),c,mat)
    aro(.0068,.0124,.005,tinta,M.rubber)
    aro(.0081,.011,.006,turquesa,M.light)
  }
  m.tube([0,0,.005],[0,0,.007],.0018,.0018,0xfefdfa,M.light,7)
  return m
}

function flecha(){
  const m=new Mesh(384)
  const eje=(z,v,r,t,c,mat=M.metal)=>m.tube([0,0,z],[0,0,v],r,t,c,mat,7)
  eje(0,.026,.0003,.0013,acero)
  eje(.026,.036,.0018,.0038,0xd99043)
  eje(.036,.073,.0038,.0031,acero)
  for(const z of [.041,.048,.055,.062])eje(z,z+.003,.0039,.0038,tinta)
  eje(.073,.139,.0026,.0012,rojo,M.paint)
  for(let j=0;j<4;j++)m.at(pose(0,0,0,0,0,.413+j*TAU/4),()=>{
    const a=[0,0,.099],b=[.012,0,.119],c=[.007,0,.138],d=[0,0,.143]
    m.quad(a,b,c,d,rojo,M.paint)
    m.quad(d,c,b,a,rojo,M.paint)
    for(const y of [-.00024,.00024]){
      const u=[.009,y,.124],v=[.007,y,.131],w=[0,y,.122]
      if(y<0)m.tri(u,v,w,blanco,M.paint)
      else m.tri(w,v,u,blanco,M.paint)
    }
  })
  return m
}

export function montarDiana(m,r){
  const base=posicion(r,sitio)
  m.at(pose(sitio.u,h,sitio.v),()=>circulos(m))
  const colocar=(x,y,z,a=0,b=0)=>mul(base,pose(x,h+y,z,a,b))
  r.mobiles=[{mesh:guia(),copies(time,state){
    const p=state?.practica
    if(p?.fase==='lado')return [colocar(p.x,0,0)]
    if(p?.fase==='altura')return [colocar(p.x,0,0),mul(colocar(0,p.y,.0001),pose(0,0,0,0,0,TAU/4))]
    return []
  }},{mesh:mira(),motion(time,state){
    const p=state?.practica
    if(p?.fase==='altura')return colocar(p.x,p.y,0)
  }},{mesh:flecha(),copies(time,state){
    const p=state?.practica
    if(!p)return []
    const n=p.tirados.length
    const desde=n-(p.fase==='puntos' && n%3===0?3:n%3)
    const lista=[]
    for(let i=desde;i<n;i++){
      const {x,y}=p.tirados[i]
      lista.push(colocar(x,y,.001,.031*(i%3-1),-.156))
    }
    if(p.fase==='vuelo' && p.t<duracionVuelo)lista.push(colocar(...vuelo(p)))
    return lista
  }}]
}
