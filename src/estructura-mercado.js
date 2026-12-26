import { arcadeTop } from './architecture.js'
import { letters } from './lettering.js'
import { pose } from './math.js'
import { M } from './mesh.js'

const hierro=0x304846,zinc=0x738781,claro=0xeee4cc,sillar=0xd4b68a
const cubierta=0x767976,cristal=0x56716d

// Paños de hierro entre montantes. El vidrio queda retranqueado respecto
// a las lamas y a los travesaños que recorren toda la nave baja.
export function ventanal(m,w){
  const r=w*.424
  m.box(0,.582,-.025,w,2.978,.299,sillar,M.ashlar)
  m.box(0,4.104,-.041,w,4.206,.134,cristal,M.glass)
  m.box(0,2.131,.046,w,.194,.362,claro,M.marble)
  m.box(0,3.951,.076,w,.131,.205,hierro,M.metal)
  m.box(0,3.287,.052,.109,2.263,.132,hierro,M.metal)
  for(const s of [-1,1]){
    m.box(s*w*.5,3.018,.071,.134,6.414,.236,hierro,M.metal)
    m.box(s*w*.5,5.921,.112,.266,.312,.264,zinc,M.metal)
    m.box(s*r,3.265,.082,.113,2.214,.157,hierro,M.metal)
    m.box(s*r*.5,3.011,.092,.05,1.708,.115,zinc,M.metal)
  }
  for(let j=0;j<7;j++){
    const t=j/7
    m.box(0,4.491+t*r,.087,2*r*Math.sqrt(1-t*t),.091,.102,zinc,M.metal)
  }
  m.box(0,4.369,.122,w,.141,.227,hierro,M.metal)
  for(let j=0;j<10;j++){
    const p=k=>[Math.cos(k*Math.PI/10)*r,4.423+Math.sin(k*Math.PI/10)*r,.138]
    m.tube(p(j),p(j+1),.072,.072,hierro,M.metal,5,false)
  }
  m.box(0,5.991,.06,w,.121,.192,hierro,M.metal)
}

function puertaLateral(m){
  for(const s of [-1,1]){
    m.box(3.681*s,2.284,.09,1.966,5.853,.766,0xb26a52,M.brick)
    for(const x of [2.782,4.589]){
      m.box(x*s,2.996,.443,.361,6.487,.363,sillar,M.ashlar)
      for(const h of [.884,3.215,5.854,6.281])m.box(x*s,h,.467,.552,.21,.537,claro,M.marble)
    }
    m.box(3.697*s,3.283,.519,1.158,2.707,.134,cristal,M.glass)
    m.box(3.694*s,3.295,.633,.096,2.842,.12,hierro,M.metal)
    for(const h of [1.907,3.845,4.648])m.box(3.697*s,h,.62,1.311,.123,.209,hierro,M.metal)
  }
  m.box(0,4.752,-.123,9.21,3.073,.226,cristal,M.glass)
  arcadeTop(m,0,3.419,.156,2.688,6.48,.346,.303,0xb56542,claro,18)
  for(let i=0;i<15;i++){
    const a=i*Math.PI/14
    m.tube([0,3.418,.09],[2.69*Math.cos(a),3.418+2.69*Math.sin(a),.09],.056,.038,hierro,M.metal,5,false)
  }
  m.box(0,3.476,.296,5.726,.68,.682,hierro,M.metal)
  letters(m,'MERCADO CENTRAL',[0,3.503,.645],[1,0],5.046,.64,0xffedc4,null,M.backlit)
  m.box(0,3.181,.428,5.928,.115,1.201,zinc,M.metal)
  m.box(0,3.106,.565,3.767,.065,.187,0xfff1de,M.lamp)
  m.box(0,6.456,.393,9.873,.292,1.01,claro,M.marble)
  m.box(0,6.649,.366,10.011,.118,1.142,hierro,M.metal)
}

export function lateralMercado(m,s,rect,finLevante){
  puertaLateral(m)
  for(const k of [-1,1]){
    const extremo=s*k>0?finLevante:34.029
    const n=s*k>0?9:10,w=(extremo-4.611)/n
    for(let i=0;i<n;i++)m.at(pose(k*(4.611+w*(i+.5)),0,0),()=>ventanal(m,w))
    rect(k*s*(extremo+2.687)/2,s*19.331,extremo-2.687,.531,6.524)
  }
  m.box(-s*.835,6.231,.053,66.784,.34,.631,hierro,M.metal)
  m.box(-s*.835,6.443,.221,66.84,.123,.372,zinc,M.metal)
}

// Cubierta a cuatro aguas sobre una franja continua de luz. Las cerchas
// forman dos líneas de pilares, con arriostramiento en ambos sentidos.
export function armadura(m,rect){
  const izq=-34.213,der=32.038,centro=(izq+der)*.5,largo=der-izq
  const varilla=(p,q,r=.081,c=hierro)=>m.tube(p,q,r,r,c,M.metal,5,false)
  for(const s of [-1,1]){
    const a=19.816*s,b=7.788*s
    m.quad([izq,6.397,a],[der,6.397,a],[der,7.916,b],[izq,7.916,b],cubierta,M.metal,[0,0,18,3],[0,.992,s*.125])
    m.box(centro,8.845,s*7.923,largo,2.083,.095,0x829c99,M.glass)
    for(const h of [7.93,9.826])m.box(centro,h,s*7.945,largo,.229,.463,hierro,M.metal)
    m.quad([izq,9.863,b],[der,9.863,b],[21.724,12.641,0],[-22.746,12.641,0],
      cubierta,M.metal,[0,0,11,3],[0,.941,s*.336])
    const x=s>0?der:izq,t=s>0?21.724:-22.746
    m.tri([x,9.863,b],[x,9.863,-b],[t,12.641,0],cubierta,M.metal,[s*.254,.967,0])
    for(const k of [-1,1])varilla([x,9.861,k*b],[t,12.665,0],.118,zinc)
    for(let i=0;i<=26;i++){
      const u=izq+largo*i/26
      varilla([u,6.426,a],[u,7.946,b],.067,zinc)
      m.box(u,8.867,s*7.936,.199,1.961,.227,hierro,M.metal)
      varilla([u,9.897,b],[-22.746+44.47*i/26,12.694,0],.061,zinc)
    }
  }
  varilla([-22.79,12.684,0],[21.787,12.684,0],.147,zinc)
  for(const k of [-1,1])for(let i=0;i<5;i++){
    const x=k*(3.348+6.552*i)
    for(const s of [-1,1]){
      const z=7.934*s
      m.post(x,0,z,9.861,.147,hierro,M.metal,8)
      m.post(x,0,z,1.128,.237,zinc,M.metal,8,.183)
      rect(x,z,.426,.426,9.86)
      for(const y of [5.696,6.017,7.468,9.451])m.post(x,y,z,.191,.266,zinc,M.metal,8)
      varilla([x,5.98,z],[x,7.242,s*12.574],.107)
      varilla([x,6.782,z],[x,9.237,s*4.697],.109)
      varilla([x,9.072,z],[x,11.169,0],.121)
      for(let j=0;j<4;j++)varilla([x,9.05,s*j*1.95],[x,10.729-j*.522,s*(j+1)*1.95])
    }
    m.box(x,9.011,0,.209,.242,16.221,hierro,M.metal)
    m.post(x,6.402,0,2.64,.049,hierro,M.metal)
    m.post(x,6.23,0,.484,.644,zinc,M.metal,14,.179)
    m.post(x,6.134,0,.122,.533,0xffeed9,M.lamp,12)
  }
}
