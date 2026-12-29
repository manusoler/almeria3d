import { M } from './mesh.js'
import { letters } from './lettering.js'
import { pose, TAU } from './math.js'
import { frontage, prism } from './facade.js'
import { panel } from './viviendas.js'

const cal=0xffefd9,granito=0xa77564,rosa=0xe1b7a5,acero=0x5c5550,bronce=0x785034
const aluminio=0xe9e5d7,vidrio=0x415562,oscuro=0x2d3539

// Los rombos de las rejas siguen el hueco, también en las alas estrechas.
// Recortar cada diagonal en el rectángulo evita solapes con el enfoscado.
export function verjas(m,u,y,z,an,h){
  panel(m,u,y-.083,z,an+.156,h+.166,cal,M.plaster)
  panel(m,u,y,z+.016,an,h,vidrio,M.window)
  for(const s of [-1,1]){
    for(let i=0;i<an+h*.56;i+=.234){
      const a=Math.max(0,(i-an)/.56),b=Math.min(h,i/.56)
      if(b-a<.05)continue
      const p=(j,d)=>[u+s*(i-.56*j-an/2)+d,y+j,z+.038]
      m.quad(p(a,-.018),p(a,.018),p(b,.018),p(b,-.018),aluminio,M.metal)
    }
  }
  for(const d of [0,.5,1])panel(m,u+(d-.5)*an,y,z+.043,.052,h,aluminio,M.metal)
}

function bajos(m,d,s){
  // La pared de cada lado se recoge en cuarto de círculo hasta el cristal.
  // El aparcabicis queda en el retranqueo del lado de la avenida.
  const curva=t=>[s*(4.176-1.024*Math.sin(t)), -2.785-1.024*(1-Math.cos(t))]
  const perfil=[[s*9.147,-2.785],...Array.from({length:11},(_,i)=>curva(i*Math.PI/20)),[s*3.152,-4.232],[s*8.784,-4.232]]
  prism(m,perfil,-.671,4.36,cal,M.plaster,null)
  for(let i=0;i<perfil.length-3;i++){
    const a=perfil[i],b=perfil[i+1]
    frontage(d,s===1?b:a,s===1?a:b,w=>{
      panel(d,0,-.179,.014,w,.59,granito,M.marble)
      for(let j=0;j<25;j++)panel(d,0,.47+j*.149,.012,w+.002,.02,0xcab39f,M.plaster)
      panel(d,0,2.139,.018,w,.463,rosa,M.plaster)
    })
  }
  verjas(m,s*5.649,.454,-2.731,2.332,1.525)
  const u=s*8.264
  panel(m,u,.041,-2.721,1.232,2.033,cal)
  for(let j=0;j<5;j++)for(const lado of [-1,1])panel(d,u+lado*.262,.512+j*.291,-2.68,.447,.228,vidrio,M.window)
  d.box(u-.29*s,.783,-2.666,.041,.356,.072,acero,M.metal)
  // El nombre oficial actual de la plaza se lee junto al chaflán.
  if(s>0){
    panel(d,6.744,3.073,-2.761,2.256,.72,cal,M.porcelain)
    panel(d,6.744,3.112,-2.743,2.181,.643,0x344962,M.porcelain)
    letters(d,'PLAZA JUAN',[6.744,3.539,-2.728],[1,0],1.934,.21,cal)
    letters(d,'DEL ÁGUILA MOLINA',[6.744,3.293,-2.728],[1,0],2.026,.208,cal)
  }
}

function barandilla(d,s,post,barrera){
  // Se abre el centro para comunicar la parada de las bicis con el
  // itinerario a pie. El hierro queda por dentro del bordillo de la ronda.
  const p=j=>[s*(2.661+j*1.562),1.821+.042*j*j]
  for(let i=0;i<5;i++){
    const [u,v]=p(i)
    d.post(u,.041,v,1.008,.038,oscuro,M.metal,6)
    d.post(u,.154,v,.138,.061,acero,M.metal,6)
    post(u,v,.068,1.042)
    if(i===4)continue
    barrera(p(i),p(i+1))
    frontage(d,p(i),p(i+1),w=>{
      for(const y of [.314,.988])d.box(0,y,0,w,.034,.036,oscuro,M.metal)
      for(const lado of [-1,1])d.tube([lado*w/2,.31,0],[-lado*w/2,.973,0],.021,.021,oscuro,M.metal,4,false)
    })
  }
}

export function marquesina(m,d,post,barrera){
  m.box(0,4.473,-2.169,19.36,.213,4.426,cal,M.plaster)
  m.box(0,4.453,.118,19.29,.109,.281,0xad8171,M.marble)
  m.box(0,4.465,.262,19.32,.048,.095,0x756558,M.metal)
  m.box(0,4.023,-1.288,6.812,.699,.447,0xf5ddb7,M.plaster)
  letters(m,'MERCADONA',[0,4.013,-1.051],[1,0],5.593,.814,bronce)
  m.box(0,3.722,-2.875,6.723,.066,2.773,0xffd392,M.lamp)
  m.box(0,3.391,-3.742,6.392,.516,.454,cal)
  letters(d,'EXCMO. AYUNTAMIENTO DE ALMERÍA',[0,3.408,-3.496],[1,0],5.618,.238,bronce)
  m.box(0,1.439,-4.106,6.294,3.581,.139,0x374852,M.window)
  for(const s of [-1,1]){
    const u=s*3.246
    m.post(u,-.284,-1.184,4.729,.147,acero,M.metal,14)
    m.post(u,-.081,-1.184,.312,.195,granito,M.marble,14)
    m.post(u,4.074,-1.184,.279,.191,bronce,M.metal,14)
    post(u,-1.184,.172,4.411)
    m.post(s*3.013,-.024,-3.788,3.332,.115,acero,M.metal,10)
    bajos(m,d,s)
    for(const k of [.52,1.479,2.471]){
      const x=k*s
      panel(d,x,.307,-4.027,.864,1.879,k<1?0x4c6066:0x556569,M.window)
      panel(d,x,.117,-4.009,.879,.179,aluminio,M.metal)
      panel(d,x,1.103,-4.008,.867,.051,0xdeb876,M.metal)
      for(const v of [-.24,.24])panel(d,x+v,2.546,-4.004,.038,.536,aluminio,M.metal)
    }
    for(let j=0;j<=3;j++)m.box(j*.981*s,1.681,-3.981,.059,3.244,.098,aluminio,M.metal)
    for(const h of [.181,2.331,2.529,3.032])m.box(s*1.468,h,-3.934,2.945,.065,.096,aluminio,M.metal)
    d.box(s*.144,1.153,-3.896,.047,.414,.051,aluminio,M.metal)
    d.box(s*1.476,2.43,-3.91,2.912,.137,.049,0x39734b,M.metal)
    for(const q of [-1,1])d.post(6.88*s+q,4.31,-.317,.063,.089,0xffd8a2,M.lamp,7)
    for(const v of [-3.11,-1.69])d.box(.911*s,3.661,v,.851,.056,.112,0xffe6be,M.lamp)
    barandilla(d,s,post,barrera)
  }
  panel(d,0,.659,-3.893,.463,.703,0xffd779)
  panel(d,0,.981,-3.88,.386,.239,0x347645)
  panel(d,0,.754,-3.874,.36,.081,0x4c5241)
}

// Pabellón de menor altura tras la segunda escalera de Ronda.
export function zocalo(m,w){
  panel(m,0,.68,.039,w,8.48,rosa,M.plaster)
  for(const y of [1.73,5.595,7.769,9.117])m.box(0,y,.077,w,.141,.227,cal)
  for(const u of [-4.713,2.553]){
    m.tube([u,4.132,.05],[u,4.132,.19],.817,.817,cal,M.plaster,18)
    m.tube([u,4.132,.18],[u,4.132,.208],.691,.691,vidrio,M.window,18)
    for(let j=-1;j<2;j++)panel(m,u+j*.327,3.591,.215,.039,1.082,aluminio)
  }
  verjas(m,-1.066,.773,.104,2.123,3.004)
  m.box(-1.066,4.102,.273,2.71,.207,.582,cal)
}

// Desde la plaza 3 de Abril se ve el revés de la antigua estación.
// Las lamas giran con la curva y se retiran con la malla de detalle.
export function darsenas(m,d,bajo,alto){
  for(let i=1;i<bajo.length;i++)frontage(m,bajo[i-1],bajo[i],w=>{
    panel(m,0,-.415,.019,w,1.141,granito,M.marble)
    panel(m,0,.718,.022,w,3.966,aluminio,M.plaster)
    m.box(0,4.729,.052,w+.048,.323,.199,cal,M.plaster)
    const n=Math.max(1,Math.round(w/3.692))
    for(let j=0;j<n;j++){
      const x=(j+.5-n/2)*w/n
      panel(m,x,2.822,.041,w/n-.265,1.167,oscuro,M.window)
      for(let k=0;k<4;k++)m.box(x,2.942+.299*k,.092,w/n-.227,.089,.129,cal,M.metal)
    }
  })
  for(let i=1;i<alto.length;i++){
    const a=alto[i],b=alto[i-1]
    frontage(m,a,b,w=>{
      panel(m,0,4.881,.027,w,4.224,oscuro,M.window)
      for(const h of [5.08,8.981])m.box(0,h,.046,w+.042,.392,.193,cal,M.plaster)
      m.box(-w/2,7,.084,.181,3.45,.214,cal,M.metal)
    })
    frontage(d,a,b,w=>{
      for(let k=0;k<7;k++)d.box(0,5.467+.488*k,.105,w+.076,.168,.184,aluminio,M.metal)
      for(let x=2.06;x<w-.38;x+=2.06)d.box(x-w/2,7,.077,.064,3.45,.081,acero,M.metal)
    })
  }
}

export function cubierta(m,d,curva,real){
  // La cubierta inclinada de teja de la crujía central se ve sobre
  // las azoteas planas desde las calles altas y en la vista aérea.
  const cumbrera=[[-9.26,-4.672],[8.957,-4.737]]
  const faldon=[[-11.891,-3.117],[-8.37,-6.212],[9.059,-7.379],[12.647,-3.887],[9.321,-.554],[0,-2.434],[-9.284,-.495]]
  const vert=([x,z],h)=>[x,h,z]
  const [a,b]=cumbrera.map(q=>vert(q,14.479))
  const p=faldon.map(q=>vert(q,13.027))
  const teja=0xad584f
  m.quad(p[1],p[2],b,a,teja,M.brick)
  m.tri(p[0],p[1],a,teja,M.brick)
  m.tri(p[2],p[3],b,teja,M.brick)
  m.tri(p[3],p[4],b,teja,M.brick)
  m.quad(p[4],p[5],a,b,teja,M.brick)
  m.tri(p[5],p[6],a,teja,M.brick)
  m.tri(p[6],p[0],a,teja,M.brick)
  d.tube(a,b,.089,.089,teja,M.plaster,6)
  for(let i=0;i<curva.length-1;i++)frontage(m,curva[i+1],curva[i],w=>{
    m.box(0,4.826,.05,w+.012,.165,.168,cal)
    panel(m,0,.234,.017,w,.794,granito,M.marble)
    if(i===1){
      verjas(m,0,.735,.046,1.513,2.584)
      m.box(0,3.706,.156,2.326,.154,.315,cal)
    }
  })
  if(real){
    for(let i=0;i<5;i++)m.at(pose(9.371+3.483*i,9.25,-20.347-i*3.683,-.821),()=>{
      m.box(0,.379,0,2.442,.759,1.604,0xd4c4ae,M.metal)
      for(const s of [-1,1])m.post(.536*s,.76,0,.032,.462,acero,M.metal,10)
    })
    for(let j=0;j<5;j++)m.at(pose(-18.911+4.138*j,4.888,-18.814,TAU/4),()=>{
      m.box(0,.28,0,5.111,.56,1.105,cal)
      for(let i=-1;i<2;i++)m.box(i*1.558,.551,0,1.38,.283,.961,0x82919b,M.window)
    })
  }
}
