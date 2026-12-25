import { letters } from './lettering.js'
import { distance, pose, TAU } from './math.js'
import { M } from './mesh.js'
import { drawFronts, shop } from './tiendas.js'
import { panel } from './viviendas.js'

const hueso=0xf5f2e9,aluminio=0xc4c5bf,vidrio=0x304858,acero=0x41494b,marmol=0xe6dbca
const oeste=Math.PI/2,centro=-15.084,radio=2.314
const pozos=[10.883,25.104,39.341]
const huecos=pozos.map(z=>[[centro-2.807,z-2.807],[centro+2.807,z-2.807],
  [centro+2.807,z+2.807],[centro-2.807,z+2.807]])

// Las saeteras altas de la plaza contrastan con el muro cortina a los
// andenes. Revestimiento continuo en la planta superior de la estación.
function revestir(m,w,y,h,d=0){
  panel(m,0,y,d,w,h-y,hueso,M.siding,[0,0,w*.347,(h-y)*3.414],[.783,.783,1,1])
}

function cuerpo(m,s,detalle){
  const altura=s.b?.height||10.055
  const superior=s.puntos.filter(([x,z])=>x>=-30 || z>20)
  // El bloque pétreo sobre la entrada de la plaza termina bajo el rótulo.
  m.polygon(s.puntos,7.24,0xf5f0e2,M.plaster,4,huecos)
  m.polygon(superior,altura,0xd3cfc5,M.rooftop,4,huecos)
  for(let i=0;i<superior.length;i++){
    const p=superior[i],q=superior[(i+1)%superior.length],w=distance(p,q)
    m.at(pose((p[0]+q[0])/2,0,(p[1]+q[1])/2,Math.atan2(q[1]-p[1],q[0]-p[0])),()=>{
      revestir(m,w,7.24,altura)
      if(detalle)panel(m,0,altura-.103,.019,w,.12,aluminio,M.metal)
    })
  }
  for(const {u,v,w,yaw,tramos} of s.paredes){
    const patio=(u> -1 && v>0 && v<59.8 || u>0 && Math.abs(v)<.2)
    const puerta=u< -29.87 && v<10
    const dintel=puerta?4.324:patio?4.563:4.031
    m.at(pose(u,0,v,yaw),()=>{
      if(puerta)panel(m,0,dintel,0,w,7.24-dintel,marmol,M.marble,[0,0,w*.4,2])
      else revestir(m,w,dintel,7.24)
      if(detalle && patio)panel(m,0,dintel,.069,w,.15,aluminio,M.metal)
    })
    for(const {x,z,ancho} of tramos){
      const base=-1.882
      m.at(pose(x,0,z,yaw),()=>{
        if(patio || puerta){
          panel(m,0,base,0,ancho,dintel-base,vidrio,M.window)
          panel(m,0,base,.022,ancho,.83-base,aluminio,M.metal)
          if(detalle){
            const n=Math.ceil(ancho/1.76)
            for(let k=0;k<=n;k++)
              panel(m,ancho*(k/n-.5),base,.044,.076,dintel-base,hueso,M.metal)
            panel(m,0,3.376,.051,ancho,.095,hueso,M.metal)
          }
        }else revestir(m,ancho,base,dintel)
        if(!detalle)return
        for(const lado of [-1,1]){
          const a=ancho*.5*lado
          m.quad([a,base,0],[a,base,-.241],[a,dintel,-.241],[a,dintel,0],aluminio,M.metal)
        }
        panel(m,0,base,-.234,ancho,dintel-base,patio?0x68828d:hueso,patio?M.window:M.plaster)
      })
    }
  }
}

// Los tres lucernarios dejan huecos físicos en los dos planos de
// cubierta. El vidrio se dibuja tras la estructura en el pase de mezcla.
export function lucernarios(m){
  for(const anillo of huecos)for(let i=0;i<4;i++){
    const [x,z]=anillo[i],[u,v]=anillo[(i+1)%4]
    m.quad([x,10.19,z],[u,10.19,v],[u,7.24,v],[x,7.24,z],hueso,M.plaster,[0,0,1.83,1])
  }
  for(const z of pozos){
    for(const lado of [-1,1]){
      for(const y of [10.175,7.242]){
        m.box(centro+lado*2.83,y,z,.156,.198,5.837,aluminio,M.metal)
        m.box(centro,y,z+lado*2.83,5.837,.198,.156,aluminio,M.metal)
      }
      for(let j=0;j<=4;j++){
        const x=centro+(j-2)*1.401
        m.tube([x,10.188,z+lado*2.8],[x,10.933,z],.081,.074,hueso,M.metal,5,false)
      }
    }
    m.box(centro,10.944,z,5.728,.134,.112,hueso,M.metal)
  }
}

export function cristal(m){
  for(const z of pozos){
    for(const lado of [-1,1]){
      const l=centro-2.808,r=centro+2.808,q=z+lado*2.824
      m.quad([l,10.196,q],[r,10.196,q],[r,10.94,z],[l,10.94,z],0x73aec0,M.balustrade)
    }
    for(const x of [centro-2.808,centro+2.808])
      m.tri([x,10.188,z-2.81],[x,10.188,z+2.81],[x,10.94,z],0x8db7bd,M.balustrade)
  }
}

function reloj(m,s){
  const r=radio*s.escala
  m.at(pose(-29.586,4.728,-4.403,oeste),()=>{
    for(let i=0;i<12;i++){
      const t=TAU*i/12,x=radio*.809*Math.sin(t),y=r*.809*Math.cos(t)
      if(i%3===0)m.box(x,y,0,i%6?.877:.106,i%6?.106:r*.413,.147,acero,M.metal)
      else m.tube([x,y,.037],[x,y,.114],.089,.091,acero,M.metal,8,false)
    }
    m.tube([0,0,0],[0,0,.261],.158,.085,acero,M.metal,12)
  })
}

export function horaIntermodal(s){
  const [x,z]=s.p(-29.786,-4.403)
  s.world.clock(x,s.y+4.728,z,0,s.a+oeste,radio*s.escala)
}

function acceso(m,s,detalle){
  m.at(pose(-29.487,0,1.327,oeste),()=>{
    // Letras recortadas sobre la chapa plegada de color blanco.
    letters(m,'ESTACIÓN INTERMODAL',[1.37,9.276,.012],[1,0],19.011,1.518,acero)
    const w=30.694
    panel(m,18.653,6.196,.006,w+.211,1.827,aluminio,M.metal)
    panel(m,18.653,6.302,.02,w,1.598,vidrio,M.window)
    if(detalle){
      for(let i=-9;i<=9;i++)panel(m,18.653+i*w/18,6.302,.045,.086,1.599,hueso,M.metal)
      m.box(18.653,6.194,.047,w+.36,.118,.181,aluminio,M.metal)
      for(let i=0;i<5;i++){
        const x=5.226+6.037*i
        m.box(x,3.747,.021,.297,.303,.238,acero,M.metal)
        panel(m,x,3.662,.149,.214,.162,0xffefc4,M.lamp)
      }
    }
  })
  m.at(pose(-32.477,0,1.421,oeste),()=>{
    m.box(0,4.292,-1.582,4.403,.155,3.232,acero,M.metal)
    panel(m,0,4.427,.024,4.077,.886,acero,M.metal)
    letters(m,'ALMERÍA',[.531,4.884,.054],[1,0],2.829,.929,0xfffdf1,null,M.backlit)
    for(const x of [-1.724,-1.211]){
      panel(m,x,4.659,.069,.364,.412,hueso,M.metal)
      panel(m,x,4.792,.081,.284,.225,vidrio,M.glass)
      for(const s of [-1,1])panel(m,x+s*.098,4.704,.083,.061,.061,acero)
    }
    for(const x of [-1.772,1.772]){
      m.box(x,1.819,.035,.086,4.783,.106,aluminio,M.metal)
      panel(m,x-.001,1.172,.129,.711,.069,hueso,M.metal)
    }
    m.box(0,3.542,.016,4.26,.126,.159,aluminio,M.metal)
  })
  if(detalle)reloj(m,s)
}

export function estacion(m,s,detalle=true){
  cuerpo(m,s,detalle)
  acceso(m,s,detalle)
  if(!s.real)m.at(pose(-32.267,s.h(-32.2,44.921),44.921,oeste),()=>{
    shop(m,{kind:'cafe',title:'Café Estación',seed:313},5.814,3.58,detalle)
  })
}

export function edificio(m,b,city,detalle,s){
  m.at(pose(s.x,s.y,s.z,s.a),()=>estacion(m,s,detalle))
  // Mantener la referencia del negocio y el punto de llegada guardado.
  for(const filas of b.facades?.values()||[])
    drawFronts(m,filas,city,s.y+b.height,s.y+5.156,detalle)
  return true
}
