import { rejaMercado } from './portada-mercado.js'
import { letters } from './lettering.js'
import { pose } from './math.js'
import { M } from './mesh.js'

const hierro=0x343b40,zinc=0x5c6366,claro=0xf5ebd8,sillar=0xd6ac91
const cubierta=0x767976,cristal=0x56716d

// Paños de hierro entre montantes. El vidrio queda retranqueado respecto
// a las lamas y a los travesaños que recorren toda la nave baja.
export function ventanal(m,w){
  const r=w*.424
  m.box(0,.438,-.025,w,1.975,.299,sillar,M.ashlar)
  rejaMercado(m,0,.137,w*.496)
  m.box(0,2.56,-.037,w,2.487,.228,claro,M.plaster)
  m.box(0,1.427,.046,w,.174,.342,0xd3a578,M.marble)
  m.box(0,3.682,.047,w,.143,.282,0xbb7d5e,M.brick)
  m.box(0,4.956,-.047,w,2.535,.147,cristal,M.glass)
  m.box(0,3.796,.076,w,.131,.205,hierro,M.metal)
  for(const s of [-1,1]){
    m.box(s*w*.5,2.566,.075,.142,2.366,.155,0xce906c,M.brick)
    m.box(s*w*.5,4.986,.071,.134,2.512,.236,hierro,M.metal)
    m.box(s*w*.5,5.921,.112,.266,.312,.264,zinc,M.metal)
    m.box(s*r,4.404,.082,.113,1.291,.157,hierro,M.metal)
    m.box(s*r*.5,4.126,.092,.05,.631,.115,zinc,M.metal)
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

// Los accesos de los lados largos están entre las columnas de hierro.
// La franja blanca del rótulo y el acristalamiento quedan bajo las lamas.
function puertaLateral(m,lado,rect){
  for(const s of [-1,1]){
    rect(2.346*s,19.338*lado,.721,.311,4.122)
    m.box(3.681*s,1.676,0,1.966,4.33,.327,claro,M.plaster)
    m.box(3.68*s,4.944,.034,1.963,2.383,.231,0xaaa9a1,M.shutter)
    m.box(3.676*s,.681,.113,1.957,2.063,.298,0xdedbcf,M.marble)
    m.box(3.676*s,1.986,.145,1.944,.616,.185,0xacbcb7,M.window)
    m.box(3.676*s,2.307,.135,1.956,.073,.309,0x9ca5a5,M.metal)
    m.box(3.676*s,3.719,.139,1.968,.17,.412,hierro,M.metal)
    for(let i=0;i<14;i++)m.box(3.676*s,3.926+i*.137,.168,1.88,.084,.144,0xb3b6b5,M.metal)
    for(const x of [2.782,4.589]){
      m.box(x*s,2.996,.164,.203,6.487,.303,hierro,M.metal)
      for(const h of [1.315,3.752,5.854,6.087])m.box(x*s,h,.177,.339,.167,.41,zinc,M.metal)
    }
    for(const x of [1.959,2.244,2.57])m.box(x*s,2.064,-.074,.089,4.124,.142,zinc,M.metal)
    m.box(s*2.347,2.072,-.171,.675,4.162,.109,0x688387,M.glass)
    m.box(2.346*s,1.547,-.023,.733,.115,.076,claro,M.metal)
    m.tube([s*2.69,5.304,.141],[s*1.387,6.086,.141],.077,.077,hierro,M.metal,6,false)
    m.tube([s*2.87,5.267,.235],[s*3.707,6.086,.235],.064,.064,hierro,M.metal,6,false)
    for(let j=0;j<7;j++)m.box(s*(2.935+.23*j),5.961,.197,.09,.364,.152,hierro,M.metal)
  }
  // Mantener el paso central a la nave y abrir la bajada de Juan Leal
  // a la izquierda de la escalinata, bajo la flecha azul.
  if(lado===1)m.at(pose(-3.682,0,0,0),()=>{
    const azul=0x304c64,blanco=0xf5f3ed
    m.box(0,1.121,.329,1.641,2.438,.082,0x354549,M.metal)
    m.box(0,.925,.377,1.285,1.931,.036,0x18272d,M.metal)
    m.box(0,1.852,.414,.799,.062,.047,0xfaedcf,M.lamp)
    for(const s of [-1,1]){
      m.box(s*.784,1.12,.42,.092,2.423,.219,zinc,M.metal)
      m.box(s*.742,.659,.427,.101,1.423,.157,0xd3cfc5,M.marble)
      m.tube([s*.674,.974,.53],[s*.337,.131,.404],.035,.035,0xd8dcda,M.chrome,6)
    }
    m.box(0,2.616,.377,1.821,.889,.159,blanco,M.marble)
    letters(m,'PESCADERÍAS',[0,2.763,.473],[1,0],1.713,.318,azul)
    m.box(0,2.467,.473,.132,.179,.037,0x41669c,M.metal)
    m.tri([-.211,2.423,.503],[0,2.24,.503],[.211,2.423,.503],0x41669c,M.metal)
    m.box(0,2.142,.404,1.647,.074,.187,hierro,M.metal)
  })
  m.box(0,5.337,-.074,5.377,1.721,.157,cristal,M.glass)
  for(let i=-6;i<=6;i++)m.box(i*.39,5.392,.034,.054,1.717,.132,hierro,M.metal)
  m.box(0,4.236,.023,5.441,.753,.415,claro,M.marble)
  letters(m,'MERCADO CENTRAL',[0,4.261,.251],[1,0],4.567,.622,hierro)
  m.box(0,3.877,.086,5.526,.116,.681,zinc,M.metal)
  m.box(0,3.808,.164,3.737,.06,.142,0xffefd6,M.lamp)
}

export function lateralMercado(m,s,rect,finLevante){
  puertaLateral(m,s,rect)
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
  // El exterior es de chapa y el intradós conserva el color de la madera.
  // Se dibuja cada faldón también por debajo de las cerchas.
  const tablones=0xd78f52
  for(const s of [-1,1]){
    const a=19.816*s,b=7.788*s
    m.quad([izq,6.397,a],[der,6.397,a],[der,7.916,b],[izq,7.916,b],cubierta,M.metal,[0,0,18,3],[0,.992,s*.125])
    m.quad([izq,6.317,a],[der,6.317,a],[der,7.836,b],[izq,7.836,b],tablones,M.iroko,[0,0,17,9],[0,-.992,-s*.125])
    m.box(centro,8.845,s*7.923,largo,2.083,.095,0xb5c9ca,M.window)
    for(const h of [7.93,9.826])m.box(centro,h,s*7.945,largo,.229,.463,hierro,M.metal)
    m.quad([izq,9.863,b],[der,9.863,b],[21.724,12.641,0],[-22.746,12.641,0],
      cubierta,M.metal,[0,0,11,3],[0,.941,s*.336])
    m.quad([izq,9.78,b],[der,9.78,b],[21.724,12.558,0],[-22.746,12.558,0],
      tablones,M.iroko,[0,0,16,7],[0,-.941,-s*.336])
    const x=s>0?der:izq,t=s>0?21.724:-22.746
    m.tri([x,9.863,b],[x,9.863,-b],[t,12.641,0],cubierta,M.metal,[s*.254,.967,0])
    m.tri([x,9.78,b],[x,9.78,-b],[t,12.558,0],tablones,M.iroko,[-s*.254,-.967,0])
    for(const k of [-1,1])varilla([x,9.861,k*b],[t,12.665,0],.118,zinc)
    for(let i=0;i<=26;i++){
      const u=izq+largo*i/26
      varilla([u,6.426,a],[u,7.946,b],.067,zinc)
      varilla([u,6.25,a],[u,7.768,b],.067)
      varilla([u,9.708,b],[-22.746+44.47*i/26,12.486,0],.065)
      m.box(u,8.867,s*7.936,.199,1.961,.227,hierro,M.metal)
      varilla([u,9.897,b],[-22.746+44.47*i/26,12.694,0],.061,zinc)
    }
  }
  for(const s of [-1,1])for(let i=1;i<13;i++){
    const f=i/13
    m.box(centro,6.241+1.519*f,s*(19.816-12.028*f),largo,.076,.113,hierro,M.metal)
    m.box(centro,9.709+2.778*f,s*7.788*(1-f),largo-21.781*f,.082,.109,hierro,M.metal)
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
      m.box(x,7.528,z,.53,.261,.481,hierro,M.metal)
      varilla([x,5.98,z],[x,7.242,s*12.574],.107)
      varilla([x,6.782,z],[x,9.237,s*4.697],.109)
      varilla([x,9.072,z],[x,11.169,0],.121)
      for(let j=0;j<4;j++)varilla([x,9.05,s*j*1.95],[x,10.729-j*.522,s*(j+1)*1.95])
    }
    m.box(x,9.011,0,.209,.242,16.221,hierro,M.metal)
    m.post(x,6.402,0,2.64,.049,hierro,M.metal)
    m.post(x,6.23,0,.484,.644,0x9ca6a8,M.metal,14,.179)
    m.post(x,6.134,0,.122,.533,0xffeed9,M.lamp,12)
  }
}
