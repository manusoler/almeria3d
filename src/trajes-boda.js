import { Mesh, M } from './mesh.js'
import { fabric, forearm, shin, sleeve, thigh, torso } from './ropa.js'
import { TAU } from './math.js'

const seda=0xfffaf0,rosa=0xd33858,azul=0x202c44,hoja=0x41663c,oro=0xe6c280

function flores(m){
  for(let i=0;i<11;i++){
    const t=i*2.399,r=.133*Math.sqrt(i/11)
    const p=[Math.cos(t)*r,.251-i*.006,Math.sin(t)*r]
    m.tube([0,-.091,.011],p,.006,.007,hoja,M.plaster,5)
    m.ellipsoid(p[0],p[1]-.041,p[2],.053,.052,.054,hoja,M.plaster,7,4)
    m.ellipsoid(...p,.046,.048,.045,[rosa,seda,0xff8d92,0xffcf6c][i%4],M.cloth,9,5)
    m.ellipsoid(p[0],p[1]+.029,p[2],.026,.018,.026,oro,M.cloth,6,3)
  }
  m.post(0,-.035,0,.12,.038,seda,M.cloth,9)
  for(const s of [-1,1])m.tube([0,.076,0],[.083*s,-.104,.032],.022,.013,rosa,M.cloth,5)
}

function vestido(m){
  const tela=[4,seda]
  fabric(m,[[-.929,.401,.381,0,.056],[-.908,.398,.376,0,.055],
    [-.886,.39,.357,0,.052],[-.516,.328,.295,0,.042],[-.28,.289,.227,0,.026],
    [-.027,.211,.174],[.083,.177,.155],[.121,.164,.142]],22,tela,tela,.009)
  m.loft([[.07,.181,.151],[.089,.181,.158],[.114,.167,.153]],oro,M.cloth,24)
  for(let i=-5;i<=5;i++){
    const a=i*.202
    m.ellipsoid(.103*Math.sin(a),.483-.063*Math.cos(a),-.146*Math.cos(a),.008,.009,.009,oro,M.porcelain,6,4)
  }
}

function chaqueta(m){
  const a=[0,.225,-.16],b=[0,.363,-.162],c=[0,.482,-.13]
  for(const s of [-1,1]){
    const d=[s*.081,.508,-.106]
    m.tri(a,b,[s*.042,.362,-.162],seda,M.cloth)
    m.quad(b,c,d,[s*.042,.362,-.162],seda,M.cloth)
    m.quad([s*.152,.462,-.109],d,a,[s*.109,.369,-.15],0x293853,M.cloth)
    m.ellipsoid(s*.038,.452,-.155,.044,.032,.019,0x151720,M.cloth,7,5)
  }
  m.ellipsoid(.109,.368,-.145,.032,.035,.027,rosa,M.cloth,9,5)
  for(const y of [.028,.122,.216])m.ellipsoid(0,y,-.153,.012,.012,.009,oro,M.metal,6,4)
}

function velo(m){
  for(let i=0;i<14;i++){
    const v=j=>{
      const a=(j/14-.5)*Math.PI
      return [[.104*Math.sin(a),.171,.03+.091*Math.cos(a)],
        [.142*Math.sin(a),-.105,.033+.147*Math.cos(a)],
        [.197*Math.sin(a),-.366,.149+.094*Math.cos(a)+.008*Math.sin(j*2.7)]]
    }
    const a=v(i),b=v(i+1)
    for(let k=0;k<2;k++)m.quad(a[k],b[k],b[k+1],a[k+1],seda,M.cloth)
  }
  for(let i=-7;i<=7;i++){
    const a=i*TAU/27
    m.ellipsoid(.103*Math.sin(a),.178-.032*Math.abs(Math.sin(a)),-.089*Math.cos(a),
      .018,.019,.019,i%3?0xffefd7:0xff9a9e,M.cloth,7,4)
  }
}

// Aprovechar las cabezas animadas, manos y zapatos de los vecinos.
// Sólo se suben las prendas específicas al acercarse a la plaza.
export function trajesBoda({renderer,rigs}){
  const hacer=fn=>{const m=new Mesh();fn(m);return renderer.upload(m)}
  const vestir=(rig,c,novia)=>{
    const look={...rig.look,shirt:c,sleeve:[4,c],jacketEdge:c,long:true,denim:false,
      cloth:[4,c],trousers:c}
    return {...rig,chest:hacer(m=>{torso(m,look);if(novia)vestido(m);else chaqueta(m)}),
      upper:hacer(m=>thigh(m,look)),shin:hacer(m=>shin(m,look)),
      arm:hacer(m=>sleeve(m,look)),gripArm:hacer(m=>forearm(m,look))}
  }
  return {novia:vestir(rigs[5],seda,true),novio:vestir(rigs[6],azul,false),
    velo:hacer(velo),flores:hacer(flores),arroz:hacer(m=>{
      // Varias piezas por grupo para que el número de llamadas al
      // dibujar la lluvia de arroz no dependa de cada grano.
      for(let j=0;j<7;j++){
        const a=j*2.4,r=j*.021,x=Math.cos(a)*r,z=Math.sin(a)*r,y=.065*Math.sin(a)
        m.tube([x,y,z],[x+.013*Math.cos(2*a),y+.024,z+.013*Math.sin(2*a)],
          .009,.006,0xfffce9,M.plain,4)
      }
    })}
}
