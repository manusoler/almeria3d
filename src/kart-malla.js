import { kart } from './body-spec.js'
import { letters } from './lettering.js'
import { drawArm, drawLeg } from './limbs.js'
import { clamp, mul, offset, point, pose, TAU } from './math.js'
import { M, Mesh } from './mesh.js'
import { curvedLine, interp, patch, rounded, sample } from './surface.js'
import { bone, joint } from './transfer.js'

const {eje,via,radio,largo,ancho}=kart
const coral=0xea4b33,crema=0xfff1d8,tinta=0x14344b,negro=0x1b1d22,aluminio=0xc6c7bd,goma=0x292931
const columna=pose(0,.762,-.203,0,.427)

function rueda(m){
  const perfil=[[0,radio],[.042,radio-.002],[.062,radio-.009],[.074,radio-.025],[.076,.105]]
  const banda=(x,a,d=0)=>{
    const r=interp(perfil,Math.abs(x),1)+d
    return [x,r*Math.cos(a),r*Math.sin(a)]
  }
  patch(m,(u,v)=>banda(.152*(v-.5),u*TAU),28,10,negro,M.rubber)
  m.tube([-.073,0,0],[.073,0,0],.124,.124,negro,M.rubber,24)
  for(const s of [-1,1]){
    const aro=(x,r,c)=>m.tube([.071*s,0,0],[x*s,0,0],r,r,c,M.metal,20)
    aro(.075,.097,aluminio)
    aro(.076,.079,tinta)
    aro(.087,.027,coral)
    for(let i=0;i<5;i++)m.at(pose(0,0,0,0,TAU*i/5),()=>{
      m.box(.079*s,.054,0,.013,.067,.017,aluminio,M.metal)
      m.box(.087*s,.038,0,.01,.009,.009,negro,M.metal)
    })
    for(let i=0;i<24;i++)patch(m,(u,v)=>banda(s*(.012+.036*u),TAU*i/24+.139*u+.026*v,.001),
      3,1,0x0c1012,M.rubber,s<0)
  }
}

function volante(m){
  const borde=a=>[.153*Math.cos(a),.138*Math.sin(a),0]
  curvedLine(m,sample(t=>borde(t*TAU),32),.018,negro,M.rubber,8)
  for(const a of [-Math.PI/2,.132,Math.PI-.132])
    m.tube([0,0,-.015],borde(a),.032,.016,tinta,M.paint,8)
  m.tube([0,0,-.044],[0,0,.016],.053,.052,aluminio,M.metal,16)
  m.tube([0,0,.017],[0,0,.027],.043,.038,coral,M.paint,16)
  m.box(0,.138,0,.022,.038,.038,crema,M.rubber)
}

function bastidor(m){
  // El bastidor queda libre en los pasos de rueda al girar a tope.
  rounded(m,0,.111,0,.523,.056,1.34,.067,tinta,M.metal)
  rounded(m,0,.163,-.019,ancho,.123,.493,.058,negro,M.rubber)
  rounded(m,0,.239,.181,.474,.105,.478,.071,negro,M.seat)
  m.at(pose(0,.501,.375,0,.198),()=>{
    rounded(m,0,0,0,.424,.536,.071,.032,tinta,M.paint)
    rounded(m,0,.016,-.037,.398,.497,.053,.025,goma,M.seat)
    for(let j=0;j<3;j++)m.box(0,.084*j-.087,-.066,.377,.013,.01,negro,M.seat)
    for(const s of [-1,1])rounded(m,s*.21,-.064,-.048,.053,.347,.148,.026,tinta,M.paint)
    letters(m,'04',[0,.115,.038],[1,0],.242,.171,crema)
  })
  for(const s of [-1,1]){
    const z=s*(largo/2-.056)
    rounded(m,0,.149,z,ancho-.126,.141,.112,.054,negro,M.rubber)
    rounded(m,0,.235,z,.876,.041,.09,.04,coral,M.paint)
    m.tube([-.418,.166,eje*s],[.418,.166,eje*s],.024,.024,aluminio,M.metal)
    rounded(m,s*.373,.292,-.015,.227,.145,.431,.085,coral,M.paint)
    rounded(m,s*.396,.284,-.014,.193,.053,.404,.051,crema,M.paint)
    rounded(m,s*.346,.373,-.011,.168,.026,.267,.013,tinta,M.metal)
    for(let j=0;j<4;j++)m.box(s*.35,.387,.057*j-.101,.131,.009,.023,goma,M.rubber)
    // Luces encastradas en los travesaños, protegidas por el borde de goma.
    for(const k of [-1,1]){
      const x=k*.29
      m.box(x,.169,z+s*.056,.164,.063,.008,tinta,M.metal)
      if(s>0)m.box(x,.17,z+.062,.137,.042,.007,0xf02b17,M.brake)
    }
  }
  rounded(m,0,.267,.584,.562,.224,.287,.056,coral,M.paint)
  for(let i=0;i<7;i++)m.box(0,.381,.493+.029*i,.398,.008,.014,tinta,M.metal)
  m.box(0,.301,.731,.351,.104,.012,crema,M.metal)
  letters(m,'PISTA 04',[0,.303,.739],[1,0],.296,.072,tinta)
  m.tube([0,.146,-.498],[0,.762,-.203],.034,.024,aluminio,M.metal)
  m.at(pose(0,.36,-.628,0,.465),()=>{
    rounded(m,0,0,0,.423,.451,.104,.046,coral,M.paint)
    m.box(0,.03,-.055,.287,.283,.01,crema,M.paint)
    letters(m,'04',[0,.047,-.062],[-1,0],.216,.164,tinta)
    m.box(0,-.137,-.055,.282,.024,.009,tinta,M.paint)
    m.box(0,.221,0,.341,.036,.106,tinta,M.rubber)
  })
}

export function mallasKart(renderer){
  const hacer=fn=>{
    const m=new Mesh()
    fn(m)
    return renderer.upload(m)
  }
  const sombra=hacer(m=>{
    m.shade(0,.016,0,1.672,2.489,.919)
    for(const x of [-via,via])for(const z of [-eje,eje])m.shade(x,.012,z,.457,.603,.91)
  })
  // El haz del patinete se centra en un único faro. Aquí las ópticas
  // van separadas y deben apagarse también con el coche en la cochera.
  const luces=on=>hacer(m=>{
    for(const x of [-.29,.29])m.box(x,.17,-largo/2-.006,.137,.042,.007,
      on?0xffffe7:0x9ca6a1,on?M.scooterHead:M.metal)
  })
  return {sombra,bastidor:hacer(bastidor),rueda:hacer(rueda),volante:hacer(volante),
    faros:luces(true),apagados:luces(false)}
}

function conducir(draw,personas,s,tiempo,mando,interior){
  const rig=personas.rigs[0]
  const torso=pose(0,.353,.197,0,.117+.012*s.accel,-.01*s.steer*s.speed**2)
  const cabeza=mul(torso,pose(0,.619,-.018,.49*s.steer,-.167))
  draw(rig.chest,torso,interior)
  draw(rig.head.animated(tiempo),cabeza,interior)
  draw(personas.scooters.helmet,cabeza,interior)
  const lado=[1,0,0]
  for(const k of [-1,1]){
    const cadera=point(torso,[k*.096,0,0])
    const pedal=k<0?(s.brake?1:0):clamp(s.accel,0,1)
    const talon=[k*.139,.238,-.463-.022*pedal]
    const [rodilla,pie]=joint(cadera,talon,[k*.143,1,0],.451,.445)
    drawLeg(draw,rig,k,bone(cadera,rodilla,lado),bone(rodilla,pie,lado))
    draw(rig.foot,pose(...pie,k*.088,.54-.125*pedal))
    const hombro=point(torso,[rig.shoulder*k,.433,0])
    const objetivo=point(mando,[k*.152,.017,.041])
    const [codo,mano]=joint(hombro,objetivo,[k*.59,-1,.37],.29,.261)
    const antebrazo=bone(codo,mano,lado)
    if(interior)draw(rig.gripArm,antebrazo)
    else drawArm(draw,rig,k,bone(hombro,codo,lado),antebrazo)
    draw(rig.grips[k>0?1:0],mul(mando,pose(k*.151,.017,.004,0,.047,-k*1.451)))
  }
}

export function dibujarKart(items,mallas,personas,sim,camera){
  const s=sim.kart,p=s?sim.walker:sim.city.parqueTrafico.kart
  const {x,z,yaw}=p
  const h=(u,v)=>sim.groundY(...offset([x,z],u,v,yaw))
  const y=s?p.y:(h(0,-eje)+h(0,eje))/2
  const pitch=s?s.pitch:Math.atan2(h(0,-eje)-h(0,eje),2*eje)
  const lean=s?s.lean:Math.atan2(h(via,0)-h(-via,0),2*via)
  const base=pose(x,y+.005,z,yaw,pitch,lean)
  const tint=[1,1,1,s?.brake?1:s?.lights?0:-.43]
  const draw=(mesh,local,hidden=false)=>items.push({mesh,model:local?mul(base,local):base,cast:true,hidden,tint})
  items.push({mesh:mallas.sombra,model:base,blend:true})
  draw(mallas.bastidor)
  draw(s?.lights?mallas.faros:mallas.apagados)
  const giro=s?.steer||0,mando=mul(columna,pose(0,0,0,0,0,-giro*1.774))
  draw(mallas.volante,mando)
  // Los dos neumáticos delanteros giran alrededor del mismo centro
  // instantáneo, en la prolongación del eje trasero.
  for(let i=0;i<2;i++){
    const k=2*i-1
    const direccion=Math.atan2(2*eje*Math.tan(giro),2*eje-via*k*Math.tan(giro))
    draw(mallas.rueda,pose(k*via,radio,-eje,direccion,s?.spin[i]||0))
    draw(mallas.rueda,pose(k*via,radio,eje,0,s?.spin[i+2]||0))
  }
  if(s)conducir(draw,personas,s,sim.time,mando,camera.inside)
}
