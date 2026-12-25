import { electric, mini } from './bus-types.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'

const caucho=0x171d24,blanco=0xf5f2e8,vidrio=0x223e54,gris=0xa8b5bd

// Autocares en espera. Mantienen las dimensiones de los vehículos del
// juego, incluidas las posiciones de los ejes y las puertas de servicio.
function lateral(m,b,h,s,color,franja){
  const {start:l,end:r,width,axles}=b,x=s*width*.5
  const p=(u,v,t=0)=>[x+s*t,v,u]
  const banda=(a,b,y,z,c,mat,t=0)=>m.quad(p(a,y,t),p(a,z,t),p(b,z,t),p(b,y,t),c,mat,
    undefined,[s,0,0])
  const radio=b===mini?.384:.465,base=h-1.784
  const pasos=axles.flatMap(u=>[u-radio-.07,u+radio+.07])
  const cortes=[l+.176,...pasos,r-.108]
  for(let i=1;i<cortes.length;i++){
    const a=cortes[i-1],d=cortes[i]
    if(i%2){
      banda(a,d,.226,base,blanco,M.body)
      banda(a,d,.227,.427,color,M.body,.008)
    }else{
      const z=(a+d)*.5
      // Recortar el faldón sobre el neumático. El labio del arco da
      // espesor a la chapa sin intersecar la cara exterior de la llanta.
      const arco=(j,dr,t)=>{
        const ang=Math.PI*(1-j/8),r=radio+dr
        return p(z+r*Math.cos(ang),radio+r*Math.sin(ang),t)
      }
      const borde=j=>p(z-(radio+.07)*Math.cos(Math.PI*j/8),base)
      for(let j=0;j<8;j++){
        m.quad(arco(j,.07,0),borde(j),borde(j+1),arco(j+1,.07,0),blanco,M.body)
        m.quad(arco(j,.07,0),arco(j,.013,.028),arco(j+1,.013,.028),arco(j+1,.07,0),gris,M.metal)
      }
      m.tube([s*(b.hubX-.181),radio,z],p(z,radio,.013),radio,radio,caucho,M.rubber,12,true)
      m.tube(p(z,radio,.016),p(z,radio,.061),.262,.217,gris,M.metal,9)
      m.tube(p(z,radio,.063),p(z,radio,.079),.117,.109,caucho,M.rubber,7)
    }
  }
  banda(l+.176,r-.108,base,h-.18,vidrio,M.glass)
  const n=b===mini?5:7
  for(let i=1;i<n;i++){
    const u=l+.154+(r-l-.253)*i/n
    banda(u,u+.056,base,h-.179,caucho,M.rubber,.021)
  }
  const linea=base-.115
  for(const [alt,ancho,c] of [[0,.143,color],[-.225,.06,franja]]){
    const y=linea+alt
    banda(l+.176,.576,y-ancho,y,c,M.body,.015)
    m.quad(p(.576,y-ancho,.015),p(.576,y,.015),p(r-1,y+.746,.015),
      p(r-1,y-ancho+.746,.015),c,M.body)
    banda(r-1,r-.109,y+.746-ancho,y+.746,c,M.body,.015)
  }
  if(s>0)for(const u of b.doors.slice(0,2)){
    const a=u-.471,d=u+.471
    banda(a,d,.279,h-.243,caucho,M.rubber,.027)
    banda(a+.059,d-.059,.59,h-.302,vidrio,M.glass,.031)
    banda(a+.046,d-.046,1.203,1.257,gris,M.metal,.038)
    banda(a+.06,d-.06,.349,.42,franja,M.body,.039)
  }
  for(const z of [-1.125,1.124])
    banda(z,z+.032,.449,linea-.301,0x646e72,M.metal,.021)
  for(let j=0;j<4;j++)banda(r-1.259,r-.173,.546+j*.079,.581+j*.079,caucho,M.rubber,.019)
  // Retrovisor alto con brazo en codo sobre la primera puerta.
  m.tube(p(l+.45,h-.411),p(l-.179,h-.307,.352),.053,.066,color,M.body,5,false)
  m.box(x+s*.352,h-.56,l-.179,.167,.496,.185,color,M.body)
}

function carroceria(m,b,h,c,f){
  const {start:l,end:r,width:w}=b,d=r-l,x=w*.5
  m.box(0,.614,0,w-.539,.722,d-.374,caucho,M.rubber)
  m.box(0,h-.172,0,w-.035,.268,d-.589,blanco,M.body)
  m.box(0,h+.033,.844,w-.548,.205,d*.329,gris,M.metal)
  for(const s of [-1,1])lateral(m,b,h,s,c,f)
  // Luna inclinada, montantes curvos y cajón retroiluminado.
  const parabrisas=(s,y,z,t)=>[s*(x-t),y,z]
  const pie=[1.077,l,.169],alto=[h-.076,l+.341,.163]
  m.quad(parabrisas(1,...pie),parabrisas(-1,...pie),parabrisas(-1,...alto),
    parabrisas(1,...alto),vidrio,M.glass)
  m.box(0,.656,l+.107,w-.318,.865,.211,blanco,M.body)
  m.box(0,h-.602,l+.201,w-.564,.366,.12,caucho,M.rubber)
  letters(m,'ALMERÍA',[0,h-.594,l+.115],[-1,0],w-.677,.387,0xffdb72,null,M.signLED)
  m.box(0,.422,l-.015,w-.356,.191,.069,c,M.body)
  m.box(0,.477,l-.064,.48,.116,.024,blanco,M.metal)
  m.box(0,h*.5,r-.148,w-.14,h-.424,.153,blanco,M.body)
  m.box(0,h-.866,r-.061,w-.344,1.155,.054,vidrio,M.glass)
  m.box(0,.833,r-.055,w-.342,.284,.071,c,M.body)
  for(const s of [-1,1]){
    const punta=(y,z)=>[x*s,y,z]
    m.quad(punta(.228,l+.177),punta(h-.18,l+.176),
      parabrisas(s,...alto),parabrisas(s,...pie),vidrio,M.glass)
    m.tri(punta(.228,l+.177),parabrisas(s,...pie),parabrisas(s,.224,l,.169),blanco,M.body)
    m.box((x-.465)*s,.791,l-.022,.439,.158,.053,0xd1e2ea,M.chrome)
    m.box((x-.174)*s,.847,r-.025,.137,.646,.069,0xac2024,M.body)
    m.tube([s*.659,1.142,l-.023],[s*.14,1.492,l+.013],.019,.021,caucho,M.rubber,4,false)
  }
  m.box(0,.719,l-.011,w-.979,.116,.044,0x273342,M.metal)
  m.box(0,.818,l-.042,w-1.159,.032,.024,gris,M.metal)
}

export function autocar(s,[u,v,giro],pintura,raya){
  const m=new LandmarkMesh(),b=s.real?electric:mini
  const h=s.real?3.581:3.076,centro=s.p(u,v),yaw=s.a+giro
  const y=z=>s.city.land.base(...offset(centro,0,z,yaw))
  const [del,tras]=b.axles,pitch=Math.atan2(y(del)-y(tras),tras-del)
  const suelo=y(del)+del*Math.sin(pitch)-.041
  s.city.solid(...centro,b.width,b.end-b.start,yaw,h+.135)
  m.at(pose(centro[0],suelo,centro[1],yaw,pitch),()=>carroceria(m,b,h,pintura,raya))
  s.world.attachLandmark(...centro,m,b.end+1.613,261,.054)
}
