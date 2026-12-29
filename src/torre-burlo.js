import { arcadeTop } from './architecture.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xffefd0,arena=0xe6c294,teja=0xc16b51,oxido=0x9e4735
const vidrio=0x373239,hierro=0x383435,bronce=0xb08243
const r=2.288,borde=14.686

// Cada cara tiene tres paños altos rematados en medio punto. Sólo
// el del centro lleva las aspilleras que alumbran la escalera.
function fuste(m,i){
  for(const u of [-1.235,0,1.235]){
    paño(m,u,9.264,r+.014,1.089,7.752,teja)
    for(let k=0;k<12;k++){
      const p=a=>[u+.5445*Math.cos(a*Math.PI/12),13.14+.5445*Math.sin(a*Math.PI/12),r+.014]
      m.tri([u,13.139,r+.014],p(k),p(k+1),teja,M.plaster)
    }
  }
  for(const y of [7.749,11.683]){
    paño(m,0,y,r+.036,.476,.811,oxido)
    paño(m,.032,y+.036,r+.059,.369,.687,vidrio,M.window)
    m.box(0,y-.383,r+.095,.572,.052,.171,arena,M.marble)
  }
  for(let j=-2;j<=2;j++){
    const u=j*1.024
    m.box(u,14.206,r+.112,.243,.315,.347,cal,M.plaster)
    m.box(u,14.365,r+.188,.312,.139,.442,arena,M.marble)
    if(j<2)paño(m,u+.512,14.261,r+.012,.788,.414,oxido)
  }
  if(i===0 || i===1){
    m.box(0,4.063,r+.041,1.354,1.941,.082,oxido,M.plaster)
    ventana(m,0,4.064,r+.095,1.064,1.664,0x714534,vidrio,true,2,true)
    m.box(0,3.126,r+.13,1.683,.097,.424,oxido,M.marble)
    for(const s of [-1,1])m.box(.544*s,3.007,r+.136,.151,.222,.23,arena,M.marble)
    const calle=i?'SAN FRANCISCO JAVIER':'ALTA DE LA IGLESIA',u=i?-1.255:1.255
    m.box(u,2.451,r+.045,1.547,.385,.066,arena,M.marble)
    paño(m,u,2.451,r+.084,1.467,.309,0x315977,M.porcelain)
    letters(m,calle,[u,2.466,r+.093],[1,0],1.372,.166,cal)
  }
  for(const s of [-1,1]){
    const x=s*2.166
    m.box(x,9.677,r+.018,.239,8.925,.087,arena,M.plaster)
    if(s<0)continue
    m.box(x,15.123,2.158,.469,.824,.475,teja,M.plaster)
    m.box(x,15.558,2.158,.521,.098,.524,cal,M.marble)
    m.post(x,15.574,2.158,.852,.279,cal,M.plaster,4,.025)
  }
  for(const y of [14.93,15.43])m.box(0,y,2.155,3.966,.044,.044,hierro,M.metal)
  for(let j=-8;j<=8;j++)m.box(.225*j,15.193,2.155,.024,.512,.027,hierro,M.metal)
}

function linterna(m){
  for(let i=0;i<4;i++)m.at(pose(0,0,0,i*Math.PI/2),()=>{
    for(const s of [-1,1]){
      m.box(s*.977,16.086,1.018,.513,2.449,.442,cal,M.plaster)
      m.box(s*.968,16.611,1.049,.577,.136,.508,arena,M.marble)
    }
    arcadeTop(m,0,16.602,1.211,.74,17.74,.47,.105,teja,cal,14)
  })
  m.box(0,16.887,0,.131,.219,2.321,hierro,M.metal)
  m.post(0,15.653,0,1.097,.613,0x84633e,M.metal,14,.191)
  m.post(0,15.574,0,.14,.669,bronce,M.metal,14,.584)
  m.post(0,15.339,0,.297,.077,hierro,M.metal,7)
  m.box(0,17.746,0,2.645,.193,2.645,arena,M.marble)
  m.box(0,17.912,0,2.943,.153,2.943,cal,M.plaster)
  m.post(0,17.986,0,.243,.484,arena,M.plaster,8,.159)
}

export function torreBurlo(m,cruz){
  m.box(0,6.875,0,r*2,15.153,r*2,cal,M.plaster)
  for(const [w,y,h,c] of [[4.621,.199,1.05,arena],[4.778,5.247,.182,cal],
    [4.734,13.971,.137,arena],[5.067,14.414,.159,cal],[5.378,borde-.078,.209,arena],
    [5.458,borde+.044,.071,cal]])m.box(0,y,0,w,h,w,c,M.marble)
  for(let i=0;i<4;i++)m.at(pose(0,0,0,i*Math.PI/2),()=>fuste(m,i))
  linterna(m)
  cruz(m,0,18.181,0,1.642)
}
