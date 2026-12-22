import { letters } from './lettering.js'
import { offset, pose, TAU } from './math.js'
import { M, UP } from './mesh.js'

const iron=0x164849,green=0x287170,brass=0xe6a43b,cream=0xffedc4,clay=0xac513b
const side=3.724,half=side*Math.tan(Math.PI/8),floor=.119
export const podium=floor+.652

// Dos entradas opuestas dejan pasar de Mirlo a las capotas sin tener
// que rodear el escenario. El octógono se mide por su apotema.
function stairs({m,p,a,city,rect},angle){
  const at=v=>offset([0,0],0,v,angle)
  for(let i=0;i<4;i++){
    const v=side+.184+i*.368,h=podium-.163*i
    m.box(0,h/2-.175,v,2*half,h+.35,.372,clay,M.brick)
    m.box(0,h-.033,v,2*half+.041,.066,.401,cream,M.marble)
    city.addStep(...p(...at(v)),2*half+.041,.38,a+angle,city.land.base(...p(0,0))+h)
  }
  for(const s of [-1,1]){
    const x=(half-.11)*s
    for(let i=1;i<=3;i++)m.post(x,podium-.174*i-.19,side+.46*i,1.068,.037,iron,M.metal,6)
    for(const k of [.486,.91])m.tube([x,podium+k,side],[x,floor+k,side+1.53],.046,.046,green,M.metal,7)
    rect(...offset([0,0],x,side+.727,angle),.099,1.496,1.63,angle)
  }
}

function railing(m){
  for(const t of [.089,.826,.987])m.box(0,podium+t,side,2*half,.061,.072,iron,M.metal)
  for(let i=-6;i<=6;i++){
    const x=i*.225
    m.box(x,podium+.46,side,.035,.732,.035,green,M.metal)
    if(i%2===0){
      m.at(pose(x,podium+.462,side,0,0,Math.PI/4),()=>{
        m.box(0,0,0,.252,.252,.04,iron,M.metal)
        m.box(0,0,0,.141,.141,.054,brass,M.metal)
      })
    }
  }
}

function arcade(m,i){
  const top=4.315
  m.post(half,podium,side,top-podium,.087,green,M.metal,9)
  for(const [h,r,d,color] of [[podium,.158,.32,iron],[1.09,.137,.063,brass],
    [1.73,.11,.08,brass],[3.57,.143,.111,green],[4.15,.168,.187,brass]]){
    m.post(half,h,side,d,r,color,M.metal)
  }
  m.box(0,top,side,2*half,.167,.174,iron,M.metal)
  m.box(0,top+.064,side,2*half,.045,.217,brass,M.metal)
  const arch=t=>[half*Math.cos(t),3.619+.529*Math.sin(t),side]
  for(let n=0;n<16;n++){
    const b=arch(n*Math.PI/16),c=arch((n+1)*Math.PI/16)
    m.tube(b,c,.048,.048,green,M.metal,5,false)
    if(n%2 && n!==7 && n!==9)m.post(...b,top-b[1],.022,iron,M.metal,4)
  }
  for(const s of [-1,1]){
    const loop=j=>{
      const a=TAU*j/11,r=.275-.014*j
      return [s*(half-.29+r*Math.cos(a)),3.704+r*Math.sin(a),side+.016]
    }
    for(let j=0;j<14;j++)m.tube(loop(j),loop(j+1),.027,.027,iron,M.metal,4,false)
  }
  if(i%4===2){
    m.box(0,4.217,side+.106,3.126,.434,.095,green,M.metal)
    for(const h of [4.009,4.425])m.box(0,h,side+.152,3.154,.039,.037,brass,M.metal)
    letters(m,'PLAZA DE LA LIBERTAD',[0,4.218,side+.163],[1,0],2.922,.304,cream)
  }
  m.post(half,3.285,side-.228,.52,.021,iron,M.metal,5)
  m.post(half,3.384,side-.228,.153,.177,brass,M.metal,8,.067)
  m.ellipsoid(half,3.272,side-.228,.136,.172,.136,0xffe6aa,M.lamp,8,5)
}

// Nervios abiertos. En cada costilla alternan los paños calados y la
// cenefa de chapa que proyecta sombra sobre la balaustrada.
function ribs(m){
  const edge=(x,t)=>[x*Math.cos(t),4.415+2*Math.sin(t),side*Math.cos(t)]
  for(let i=0;i<12;i++){
    const a=i*TAU/48,b=(i+1)*TAU/48
    for(const x of [0,half])m.tube(edge(x,a),edge(x,b),.046,.046,iron,M.metal,5,false)
    if(i%4===1)m.tube(edge(-half,a),edge(half,a),.039,.039,green,M.metal,5,false)
    if(i===0 || i>=9)m.quad(edge(-half,a),edge(half,a),edge(half,b),edge(-half,b),green,M.metal)
  }
  m.post(half,4.392,side,.229,.059,green,M.metal)
  m.ellipsoid(half,4.656,side,.111,.126,.111,brass,M.metal,7,5)
}

export function bandstand(site){
  const {m,p,a,city,y,rect,prop,soffit}=site
  const point=(x,d,h)=>[x,h,d]
  // Los pilares suben más que la balaustrada. También deben detener
  // la cámara cuando se acerca al instrumento desde la escalera.
  soffit(0,0,2*side+.46,2*side+.46,3.55)
  for(let i=0;i<8;i++){
    const angle=i*TAU/8
    prop(...offset([0,0],half,side,angle),.145,4.632)
    m.at(pose(0,0,0,angle),()=>{
      m.box(0,.222,side-.15,2*half,1.028,.304,clay,M.brick)
      m.box(0,podium-.075,side-.093,2*half+.064,.134,.257,cream,M.marble)
      m.tri([0,podium,0],point(-half,side,podium),point(half,side,podium),0xe3c697,M.paving,UP)
      const band=(d,w,color)=>{
        const pt=(s,l)=>point(s*l*half/side,l,podium+.007)
        m.quad(pt(-1,d),pt(1,d),pt(1,d+w),pt(-1,d+w),color,M.porcelain,undefined,UP)
      }
      band(2.968,.114,green)
      band(3.151,.054,clay)
      if(i%4===2)stairs(site,angle)
      else{
        railing(m)
        rect(...offset([0,0],0,side,angle),2*half+.067,.156,podium+1,angle)
      }
      arcade(m,i)
      ribs(m)
    })
  }
  m.post(0,6.341,0,.413,.421,green,M.metal,12,.098)
  m.ellipsoid(0,6.805,0,.112,.152,.112,brass,M.metal)
  m.post(0,5.342,0,1.119,.043,iron,M.metal)
  m.ellipsoid(0,5.231,0,.244,.261,.244,0xffdc92,M.lamp)
  city.addStep(...p(0,0),side*2,side*2,a,y+podium,(x,z)=>Math.abs(x)+Math.abs(z)<=Math.SQRT2*side+.012?0:null)
}
