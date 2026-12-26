import { M, UP, tint } from './mesh.js'
import { along, angle, bounds, distance, inside, mix, offset, pose } from './math.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { adarve, avanceJardin, cotaJardin } from './fortress-plan.js'
import { almena, caliza, corona, ladrillo, lienzo, saetera, tapia } from './muralla-alcazaba.js'
import { contorno, cuarterones, frente, paño, reja, volumen } from './levante-arquitectura.js'
import { letters } from './lettering.js'

const cota=p=>cotaJardin(avanceJardin(...p))
const rumbo=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])

// El borde del adarve es una poligonal continua. Los dos paramentos y
// el remate superior se encuentran en cada bisectriz, incluso en los
// ángulos entrantes de la torre de los Espejos.
function cortina(city,m,path,i,ancho=1.36){
  const a=path[i],b=path[i+1],yaw=rumbo(a,b),w=distance(a,b)
  const l=i?Math.tan(angle(yaw-rumbo(path[i-1],a))*.5):0
  const r=path[i+2]?Math.tan(angle(rumbo(b,path[i+2])-yaw)*.5):0
  const y=a[2]??cota(a)+1.037,alto=b[2]??cota(b)+1.037
  const p=(u,v,h=0)=>[mix(v*l,w-v*r,u),mix(y,alto,u)+h,v]
  const d=ancho/2,prof=31
  const planta=(u,v)=>offset(a,p(u,v)[0],v,yaw)
  city.solidShape([planta(0,d),planta(1,d),planta(1,-d),planta(0,-d)],a[2]?7.6:2.45)
  m.at(pose(a[0],0,a[1],yaw),()=>{
    for(const s of [-1,1]){
      const z=s*d,n=[0,0,s]
      // Los sillares mantienen su horizontal al subir la coronación.
      const k=m.n
      for(const q of [p(0,z,-prof),p(1,z,-prof),p(1,z),p(0,z)]){
        m.vertex(q,n,tapia,M.stone,q[0]/3.24,-q[1]/3.24,q[1]<y-16?.56:1)
      }
      m.index(k,k+1,k+2)
      m.index(k,k+2,k+3)
      const banda=(v,h,base,color)=>m.quad(p(0,v,base),p(1,v,base),p(1,v,h),p(0,v,h),
        color,M.plaster,undefined,n)
      banda(z*1.044,0,-.174,caliza)
      banda(z*1.017,-.174,-.267,ladrillo)
      banda(z*1.027,-.591,-.658,0xbd845e)
    }
    for(const t of [0,1]){
      if(t?i===path.length-2:!i)
        m.quad(p(t,d,-prof),p(t,-d,-prof),p(t,-d),p(t,d),tapia,M.stone,[0,0,ancho/3.24,prof/3.24])
    }
    m.quad(p(0,d*1.044),p(1,d*1.044),p(1,-d*1.044),p(0,-d*1.044),caliza,M.ashlar,[0,0,w/3.4,.404],UP)
    const n=Math.max(1,Math.round(w/1.716))
    for(let j=0;j<n;j++){
      const t=(j+.5)/n
      if(path===adarve && (i===7 || i===13 && Math.abs(t-.5)<.203))continue
      m.at(pose(...p(t,0)),()=>almena(m))
    }
  })
}

// Contrafuertes de la cara de levante. El talud exterior ensancha el
// arranque, sin quitar paso a la ronda por el interior de la muralla.
function estribo(city,m,a,b,t,ancho,fondo,torre=false){
  const yaw=rumbo(a,b),[x,z]=offset(along(a,b,t),0,-fondo/2+.38,yaw)
  const y=cota([x,z])+(torre?6.26:1.04)
  city.solid(x,z,ancho,fondo,yaw,torre?8:2.48)
  m.at(pose(x,y,z,yaw),()=>{
    for(const s of [-1,1]){
      m.at(pose(0,0,s*fondo*.5,s<0?Math.PI:0),()=>{
        lienzo(m,ancho,-29,0)
        if(torre)saetera(m,0,-2.62,.39,1.121)
      })
      m.at(pose(s*ancho*.5,0,0,-s*Math.PI*.5),()=>lienzo(m,fondo,-29,0))
    }
    m.box(0,-.21,0,ancho+.146,.317,fondo+.16,0xe2bf90,M.ashlar,false)
    corona(m,ancho,fondo,Math.round(ancho/1.61)+1,Math.round(fondo/1.61)+1)
    const p=(s,v)=>[s*(ancho/2+v*.45),-8.42-v*19,-fondo/2-v*2.35]
    m.quad(p(-1,1),p(1,1),p(1,0),p(-1,0),tapia,M.stone,[0,0,ancho/3.3,5.86],[0,.124,-.993])
    for(const s of [-1,1])m.quad(p(s,1),[s*ancho/2,-27.42,fondo/2],[s*ancho/2,-8.42,fondo/2],p(s,0),
      caliza,M.stone,[0,0,fondo/3.3,5.86],[s,0,0])
  })
}

function espejos(m,city){
  // La crujía deja libres los tres lados del sendero, incluida la
  // estrecha vuelta en U que sale a la vertical de la Guardia.
  const x=-581.72,z=-25.94,a=.083,w=6.75,d=8.37,y=cota([x,z]),alto=13.12
  city.solid(x,z,w,d,a,alto+1.4)
  m.at(pose(x,y,z,a),()=>{
    for(let i=0;i<4;i++){
      const l=i%2?d:w,f=i%2?w:d
      m.at(pose(0,0,0,i*Math.PI/2),()=>m.at(pose(0,0,f/2),()=>{
        tapial(m,l,-1,alto,0xe4c6a9,true)
        // El enlucido ocre deja algunas hiladas vistas bajo el vano.
        for(let j=0;j<8;j++){
          const ancho=l*(.523+.21*Math.sin(j*3.614))
          paño(m,.4*Math.cos(j*2.519),3.49+j*.289,.011,ancho,.29,0xfde5c8,M.ashlar,[0,0,ancho/2.57,.108])
        }
        paño(m,0,9.52,.047,1.176,1.666,0x231913)
        paño(m,0,9.372,.062,.882,.863,0x4d6371,M.glass)
        m.box(0,9.612,.07,.933,.086,.09,0x4c3b2e,M.iroko)
        for(const s of [-1,1]){
          m.box(s*.608,9.5,.092,.273,1.651,.27,caliza,M.ashlar)
          m.box(0,9.5+s*.861,.094,1.723,.21,.312,caliza,M.ashlar)
        }
        paño(m,0,7.23,.035,.337,.252,0x563526)
        if(i===2){
          cuarterones(m,0,-.123,.059,1.47,2.565,0x78442b,true)
          for(const s of [-1,1])m.box(.864*s,1.16,.093,.239,2.677,.231,caliza,M.ashlar)
          m.box(0,2.541,.093,2.092,.32,.294,caliza,M.ashlar)
          m.box(1.686,1.618,.087,1.182,.51,.099,0x493829,M.metal)
          letters(m,'TORRE DE',[1.686,1.718,.144],[1,0],.913,.14)
          letters(m,'LOS ESPEJOS',[1.686,1.514,.144],[1,0],1.03,.168,0xffd69a)
        }
      }))
    }
    m.at(pose(0,alto,0),()=>corona(m,w,d,6,6))
  })
}

// Las juntas de los cajones de tapial y el hueco de las agujas se
// repiten a escala de la fábrica, sin necesitar nuevas texturas.
function tapial(m,w,base,alto,color,detalle){
  const n=Math.ceil((alto-base)/.923),h=(alto-base)/n,modulos=Math.ceil(w/1.524)
  for(let i=0;i<n;i++){
    const y=alto-(i+1)*h
    paño(m,0,y+h/2,0,w,h,tint(color,.98+.018*Math.sin(i*4)),M.plaster)
    if(!detalle)continue
    paño(m,0,y+.01,.009,w,.02,tint(color,.824))
    for(let j=0;j<modulos;j++){
      const u=w*((j+.42+.063*(i%2))/modulos-.5)
      paño(m,u,y+.038,.021,.106,.066,0x755542)
    }
  }
}

function vano(m,x,puerta,detalle){
  const r=puerta?.842:.511,y=puerta?2.871:2.732,base=puerta?-.14:1.393
  const p=(u,v)=>[x+u*(r+v),y+(.462+v)*(1-u*u),.134]
  for(let i=0;i<16;i++){
    const a=i/8-1,b=a+.125
    m.quad(p(a,0),p(b,0),p(b,.31),p(a,.31),i%2?0xa6664a:0xbf7a55,M.plaster)
    m.quad(p(a,0),p(b,0),[x+b*r,y,.062],[x+a*r,y,.062],0x342119,M.iroko)
  }
  for(const s of [-1,1])paño(m,x+s*(r+.151),(y+base)/2,.132,.308,y-base,0xedb487,M.brick,
    [0,0,.165,(y-base)/1.44])
  paño(m,x,(base+y)*.5,.068,2*r,y-base,0x301f1e,M.iroko)
  if(!detalle)return
  if(!puerta){
    reja(m,x,(base+y)*.5,.122,2*r,y-base)
    m.box(x,base-.042,.113,2*r+.663,.159,.246,caliza,M.ashlar)
    return
  }
  for(let i=0;i<8;i++){
    const v=y*(.06+i*.125)
    paño(m,x,v,.119,2*r-.052,y*.12,i%3?0x50322c:0x432622,M.iroko)
    for(const s of [-1,1])m.box(x+s*.708,v,.149,.055,.055,.055,0x332722,M.metal)
  }
  m.box(x+.61,1.183,.173,.066,.328,.085,0xbc8a56,M.metal)
  m.floor(x,.041,.567,1.791,.85,0x37302c,M.rubber)
}

const accesoOficina=(ancho,z,centro)=>ancho>10 && z<centro

// La oficina del Saliente ocupa el polígono del mapa. La cubierta y
// los huecos cambian de detalle junto con las demás casas de la ciudad.
function oficina(m,b,city,detail){
  return volumen(m,b,city,0xf1dfbc,({z,w})=>{
    tapial(m,w,-1,b.height,0xcea98e,detail)
    if(!accesoOficina(w,z,b.cz)){
      if(w>10)for(const s of [-1,1])vano(m,s*w*.264,false,detail)
      else vano(m,0,false,detail)
      return
    }
    for(const s of [-1,1]){
      vano(m,s*w*.196,true,detail)
      if(!detail)continue
      const u=s*1.651
      m.box(u,.208,.49,.63,.461,.616,caliza,M.ashlar)
      m.floor(u,.442,.49,.531,.523,0x52321e)
      m.post(u,.423,.49,1.014,.042,0x6f5136,M.bark,7)
      m.ellipsoid(u,1.489,.489,.282,.367,.284,0x3c552e,M.grass,8,6)
    }
    if(!detail)return
    m.box(0,2.273,.055,1.884,.396,.083,0x3a483e,M.metal)
    letters(m,'BALUARTE DEL SALIENTE',[0,2.273,.102],[1,0],1.733,.194,0xffefce)
  },b.height,0xc58263)
}

function explanada(city,m){
  // Pavimento hasta el eje de la fábrica, sin grietas sobre las celdas
  // del borde del cerro. Termina al empezar la pendiente del jardín.
  const t=avanceJardin(...adarve[1]),s=avanceJardin(...adarve[2])
  const inicio=along(adarve[1],adarve[2],(t-9)/(t-s))
  const pol=[inicio,...adarve.slice(2),[-593.07,-48.12],[-594.64,-50.34],[-591.32,-58.72]]
  const {cx,cz,x0,x1,z0,z1}=bounds(pol),y=cotaJardin(0)+.009
  m.polygon(pol,y,0xf5ebd7,M.dirt)
  city.addStep(cx,cz,x1-x0,z1-z0,0,y,(u,v)=>inside(u+cx,v+cz,pol)?0:null)
}

// La torre semicircular al poniente de Justicia no es una torre
// cuadrada de la cerca. Su testero norte coincide con el camino alto.
function redonda(city,m){
  const b=city.map.buildings.find(o=>distance(o.points[0],[-626.6,-49.59])<.17)
  if(!b)return
  const p=b.points,alto=63.62
  city.solidShape(p,5.74)
  m.polygon(p,alto,caliza,M.tile)
  for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length],q=along(a,b,.5)
    const w=distance(a,b),giro=rumbo(a,b)+Math.PI
    m.at(pose(q[0],alto,q[1],giro),()=>{
      lienzo(m,w,-28,0)
      m.box(0,-.191,0,w,.263,.173,caliza,M.plaster)
      const n=Math.max(1,Math.round(w/1.76))
      for(let j=0;j<n;j++)m.at(pose(w*((j+.5)/n-.5),0,-.424),()=>almena(m))
    })
  }
}

function defensas(city,m){
  redonda(city,m)
  const tramos=[
    // Barbacana baja al costado de la primera puerta.
    [[-593.39,-12.49,40.46],[-600.39,-13.76,40.68],[-609.07,-15.58,40.51]],
    [[-585.85,-16.71,42.37],[-586.31,-19.01,42.89]],
    // Muro entre las dos torres altas, sin atravesar el zaguán.
    [[-593.91,-36.044,55.55],[-589.58,-38.61,55.55]],
    [[-604.04,-34.78,56.35],[-610.46,-34.81,56.99],[-617.99,-40.11,58.74]],
    [[-594.64,-50.34],[-604.61,-47.18],[-617.02,-45.14]]
  ]
  for(const path of tramos)for(let i=0;i<path.length-1;i++)cortina(city,m,path,i,1.19)
}

export function* adarveAlcazaba(world){
  const {city}=world,m=new LandmarkMesh()
  const b=city.blocks.cell(-481.97,-49.44).find(o=>o.name==='Baluarte del Saliente')
  if(b && !b.modelo && !b.modelled){
    b.height=6.23
    b.modelo=oficina
    const plano=contorno(b)
    for(let i=0;i<plano.length;i++){
      const {x,z,w,yaw}=frente(plano,i)
      if(accesoOficina(w,z,b.cz))for(const s of [-1,1])city.solid(...offset([x,z],s*1.651,.49,yaw),.63,.616,yaw,1.8)
    }
  }
  for(let i=0;i<adarve.length-1;i++){
    cortina(city,m,adarve,i)
    if(i%6===5)yield
  }
  explanada(city,m)
  for(const [i,t,w,d,torre] of [[0,.09,6.45,5.53,true],[1,.735,4.19,3.98],
    [2,.951,4.96,4.39],[4,.122,3.38,4.11],[8,.89,3.61,4.49],[10,.346,3.386,4.92],
    [10,.901,3.58,4.58],[11,.118,4.624,4.52]]){
    estribo(city,m,adarve[i],adarve[i+1],t,w,d,torre)
  }
  espejos(m,city)
  yield
  defensas(city,m)
  world.attachLandmark(-555,-74,m,119,1083,.57)
}
