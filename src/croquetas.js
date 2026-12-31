import { letters } from './lettering.js'
import { mix, mul, pose, smooth, TAU } from './math.js'
import { M, Mesh, tint } from './mesh.js'

const sabores=['rabo de toro','cabrales','trufa']
const tiza=0xe6e1d3,pizarra=0x343338,acero=0xe5e6e3
const costra=[0xcb681a,0xe6972f,0xcd831b],masa=[0xca7641,0xffedb5,0xe3bd86]
const tropezon=[0x772d13,0x458881,0x462522]
const centro=1.094,servir=1.243,bocado=2.846
const inicio=()=>({detalle:false,t:0,turno:0,probar:null})
const x=i=>(i-1)*.134,z=i=>(1-i)*.067
const acerca=e=>smooth(0,servir,e.t)
const posicion=e=>mix(-.739,-.246,acerca(e))
const alzar=t=>smooth(.391,.889,t)-smooth(2.384,bocado,t)
const sitio=(i,e)=>i===e.turno && e.probar!=null?alzar(e.probar):0

export const cata={
  start:inicio,
  action(e,x,z){
    if(Math.abs(x)>1.196 || z>1.376)return null
    if(!e.detalle)return 'Pedir tres croquetas'
    if(e.t<servir)return 'Ver la pizarra'
    if(e.probar!=null)return 'De '+sabores[e.turno]
    return 'Probar la de '+sabores[e.turno]
  },
  operate(e,sim){
    if(!e.detalle){
      e.detalle=true
      sim.announce('Tres croquetas',Math.round(servir*900))
      return
    }
    if(e.t>=servir && e.probar==null)e.probar=0
  },
  advanceMotion(e,dt,sim){
    if(!e.detalle)return
    if(e.t<servir){
      e.t=Math.min(servir,e.t+dt)
      if(e.t===servir)sim.event('bell',1)
    }else if(e.probar!=null){
      e.probar+=dt
      if(e.probar<bocado)return
      e.probar=null
      if(++e.turno===sabores.length){
        Object.assign(e,inicio())
        if(sim.roomAction)sim.announce('¡Que aproveche!')
      }
    }
  },
  detailView(hour,aspect,e){
    const p=(u,y,v)=>{
      const [x,z]=this.point(u,v)
      return [x,this.y+y,z]
    }
    const a=acerca(e),b=sitio(e.turno,e),u=b*x(e.turno)*.65
    // Dejar sitio a los botones del móvil sin cortar los lados de la pizarra.
    const extra=.086*(1-smooth(.414,.63,aspect))
    return {eye:p(.025+u,1.611-.117*a+extra,.218-.074*a+extra),target:p(u,1.114+.137*b,posicion(e)+.035+.13*b),
      hour,inside:true,hideActor:true,yaw:this.yaw-.047,fov:Math.min(1.473,.797/Math.min(1,aspect))}
  }
}

function tabla(){
  const m=new Mesh()
  m.box(0,.005,0,.421,.009,.268,0x181a1b,M.rock)
  m.box(0,.011,0,.426,.009,.271,pizarra,M.rock)
  m.at(pose(0,.016,.093,0,-Math.PI/2),()=>{
    letters(m,'LA MALA',[.069,0,0],[1,0],.131,.028,tiza)
    m.box(.071,-.019,0,.129,.001,.001,0xe27355)
  })
  for(let i=0;i<3;i++){
    for(let k=0;k<16;k++){
      const a=k*2.399,r=.027+.031*Math.sin(k*17+i)**2
      m.box(x(i)+Math.cos(a)*r,.017,z(i)+Math.sin(a)*r*.901,.003,.002,.003,k%3?costra[i]:0xeebb61)
    }
  }
  return m
}

// La forma sigue el empanado hasta el extremo. Al volver del primer
// bocado se ve una sección de la misma pieza, con el relleno a la vista.
function croqueta(i,mordida){
  const m=new Mesh(),pan=costra[i],n=20
  const borde=a=>Math.sign(a)*Math.pow(Math.abs(a),.69)
  const seccion=(j,h,r)=>{
    const a=j*TAU/n,k=r*(1+.022*Math.cos(7*a+i+h*160))
    return [.033*k*borde(Math.cos(a)),.028*k*borde(Math.sin(a)),h]
  }
  const perfil=[[-.044,.03],[-.041,.53],[-.032,.878],[-.017,1],[.006,1]]
  if(!mordida)perfil.push([.026,.941],[.038,.621],[.043,.03])
  for(let j=0;j<n;j++){
    for(let k=1;k<perfil.length;k++){
      const a=perfil[k-1],b=perfil[k]
      m.quad(seccion(j,...a),seccion(j+1,...a),seccion(j+1,...b),seccion(j,...b),
        tint(pan,.991+.129*Math.cos(j*2.416+k*4)),M.plaster)
    }
    if(mordida){
      const a=seccion(j,.006,1),b=seccion(j+1,.006,1)
      m.tri(a,b,[0,0,.006],0xebaf49)
    }
  }
  for(let j=0;j<121;j++){
    const a=j*2.399,h=Math.sin(j*13.276)*.037,r=.988-120*Math.max(0,Math.abs(h)-.014)**1.644
    if(mordida && h>.003)continue
    const [u,v,w]=seccion(j*.381*n,h,r)
    m.at(pose(u,v,w,a,-a),()=>m.box(0,0,0,.0028,.0021,.0032,
      j%4===0?0xffc463:j%3===0?0x994910:pan,M.plaster))
  }
  if(mordida){
    m.ellipsoid(0,0,.008,.03,.025,.007,masa[i],M.plaster,14,7)
    for(let k=0;k<19;k++){
      const r=.021*Math.sqrt(k/19),a=k*2.386
      m.at(pose(Math.cos(a)*r,Math.sin(a)*r,.015,0,0,a),()=>{
        m.ellipsoid(0,0,0,i===2?.002:.004,.002,.002,tropezon[i],M.plaster,6,3)
      })
    }
  }else if(i===2){
    for(let k=-1;k<=1;k++)m.ellipsoid(.007*k,.029,.012*k,.013,.002,.009,tropezon[i],M.plaster,8,4)
  }else if(i===1){
    for(let k=-2;k<=2;k++)
      m.box(.007*k,.029,Math.sin(k*2)*.018,.011,.007,.008,k%2?masa[i]:0x8aac8f,M.plaster)
  }else{
    const p=j=>[(j%2?1:-1)*.017,.028,(j-3)*.008]
    for(let k=0;k<6;k++)m.tube(p(k),p(k+1),.002,.002,0xb72d13,M.paint,6)
  }
  return m
}

function tenedor(){
  const m=new Mesh()
  for(let k=0;k<4;k++){
    const x=(k-1.5)*.006
    m.tube([x,0,-.013],[x,.034,.002],.0006,.0016,acero,M.chrome,5)
  }
  m.tube([0,.034,.002],[0,.042,.013],.012,.006,acero,M.chrome,10)
  m.tube([0,.042,.013],[0,.126,.118],.0035,.004,acero,M.chrome,9)
  m.tube([0,.121,.113],[0,.268,.286],.006,.008,0xb6392b,M.iroko,10)
  return m
}

export function emplatar(r){
  const origen=pose(r.x,r.y,r.z,r.yaw)
  const sombra=new Mesh()
  sombra.post(0,0,0,.001,.036,0x19181a,M.paint,12)
  r.mobiles=[{mesh:tabla(),motion:(t,e,f)=>f?.base},
    {mesh:sombra,copies:(t,e,f)=>f?.sombras||[]},
    {mesh:tenedor(),motion:(t,e,f)=>f?.cubierto}]
  for(let i=0;i<3;i++)for(const abierta of [false,true]){
    r.mobiles.push({mesh:croqueta(i,abierta),motion:(t,e,f)=>
      f && (i===e.turno && e.probar>=1.017)===abierta && f.piezas[i]})
  }
  r.frame=(t,e)=>{
    if(!e?.detalle)return
    const base=mul(origen,pose(0,centro,posicion(e))),piezas=[],sombras=[]
    let cubierto
    for(let i=e.turno;i<3;i++){
      const a=sitio(i,e),u=x(i),v=z(i)
      const mov=i===e.turno && e.probar!=null
      if(a<.034)sombras.push(mul(base,pose(u,.0159,v)))
      const b=mov?smooth(.811,1.079,e.probar)-smooth(1.166,1.51,e.probar)+smooth(2.111,2.426,e.probar):0
      const encima=pose(u*(1-.342*a)+.009*a+.012*b,.045+.127*a+.223*b,v*(1-a)+.136*a+.249*b)
      const centroPieza=mul(base,encima)
      // Desde el lado derecho para que el mango no oculte el relleno
      // cuando la pieza vuelve a la vista después del primer bocado.
      const ver=mov?smooth(1.121,1.52,e.probar):0
      const sitioPieza=mul(centroPieza,pose(0,0,0,-.418+.378*a,.051*a-.736*ver,.069*a))
      if(!mov || e.probar<2.427)piezas[i]=sitioPieza
      if(mov && e.probar<2.427){
        const toma=1-smooth(0,.461,e.probar)
        cubierto=mul(centroPieza,pose(.015+.212*toma,.013+.061*toma,-.011+.181*toma,-1.035,.371,.008))
      }
    }
    return {base,piezas,sombras,cubierto}
  }
}
