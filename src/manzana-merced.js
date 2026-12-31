import { edificio } from './edificio-calle.js'
import { pisosSobre } from './fincas.js'
import { bounds } from './math.js'
import { M } from './mesh.js'
import { compressor, panel } from './viviendas.js'

// La planta baja ocupa toda la parcela. Las plantas 2 a 10 se apartan
// de Alta de la Iglesia y dejan tres patios abiertos a las dos calles.
const solar=[
  [1288.016,-448.761],[1354.472,-449.419],[1353.845,-511.497],[1337.809,-500.927],
  [1324.431,-486.53],[1308.341,-473.965],[1302.182,-472.468],[1288.067,-470.611]
]
const merced=[
  [1355.859,-460.223],[1355.748,-468.683],[1348.461,-468.718],[1348.348,-485.17],
  [1355.54,-485.031],[1355.477,-492.652],[1347.677,-492.683],[1347.717,-501.064],
  [1338.205,-500.914],[1338.08,-478.398],[1339.507,-478.389],[1339.565,-469.185],
  [1344.239,-469.187],[1344.25,-464.703],[1347.672,-464.71],[1347.685,-461.382],
  [1352.051,-461.318],[1352.107,-460.243]
]
const delMar=[
  [1294.985,-450.981],[1303.36,-450.837],[1303.412,-459.182],[1316.974,-459.124],
  [1316.901,-450.653],[1324.937,-450.698],[1324.981,-460.521],[1339.364,-460.871],
  [1339.374,-451.096],[1347.847,-450.885],[1347.942,-461.082],[1339.45,-461.317],
  [1339.444,-469.035],[1322.78,-469.282],[1322.668,-467.079],[1318.955,-467.127],
  [1318.968,-468.392],[1300.852,-468.429],[1300.798,-467.218],[1295.116,-467.234],
  [1295.054,-468.476],[1288.501,-468.459],[1288.444,-458.337],[1294.998,-458.314]
]
const cal=0xf1eddd,ladrillo=0xbd6b53,rosado=0xc28269,cobre=0x9b5948
const acero=0x50443e,vidrio=0x3e4547,crema=0xeed6ae

function taller({m,detalle,cierre,rotulo,cristal,nivel,puerta}){
  // La fotografía catastral se tomó frente al local del 17. El rótulo
  // y el portón verde corresponden a aquella época.
  const x=-10.301,z=-3.345
  for(const s of [-1,1]){
    cierre(x+s*1.684,3.106,3.363,0x405a4f)
    if(detalle)for(const d of [-1,1])m.box(x+s*1.684+d*.15,nivel(x)+1.548,.092,.057,.379,.043,cal,M.metal)
  }
  rotulo(x,nivel(x)+3.869,6.795,.857,'Automecánica SERJOMA',0x2d594a,0xffedb5,.486)
  puerta(z-2.51,null,1.008)
  cierre(z+.547,4.676,2.447)
  cristal(z,nivel(z)+2.731,5.956,1.342,6,cal)
  rotulo(z,nivel(z)+4.341,4.019,.744,'FRIOELECTRIC',cal,0x375681)
  if(detalle){
    compressor(m,z+2.568,nivel(z)+4.284,.119,1)
    compressor(m,z+3.516,nivel(z)+3.261,.096,2)
  }
}

function bajos(lado){
  const {m,i,w,h,detalle,puerta,calle,cierre,bajo,cristal,nivel}=lado
  bajo(h,crema,M.ashlar)
  m.box(0,h-.151,.096,w,.301,.256,cobre,M.brick)
  if(i===1){
    taller(lado)
    for(const x of [-27.708,-22.274,-16.962,7.752,18.614,24.823])cierre(x,4.441,3.121)
    puerta(2.261,null,1.934,acero)
    puerta(12.568,21,2.27,acero)
    if(detalle){
      calle(-28.901,3.904,'DE LA MERCED')
      compressor(m,4.332,3.826,.14)
      compressor(m,5.251,3.826,.14,1)
    }
  }else if(i===0){
    calle(30.316,3.773,'N. S. DEL MAR')
    for(const [x,n] of [[.066,69],[16.086,73],[30.151,75]])puerta(x,n,2.328)
    for(const x of [-29.672,-24.331,-18.865,-13.399,-7.933,-3.558,5.509,10.974,20.718,26.232])
      cierre(x,x<-29 || Math.abs(x)<4?3.34:4.586,2.913,x>14?0x9d7663:0x958983)
  }else if(i===2){
    for(const x of [-5.536,.186,5.609]){
      const y=nivel(x)+1.069
      cristal(x,y,2.314,1.564)
      panel(m,x,y-.038,.166,2.334,1.618,acero,M.rail,[0,0,2.31,1])
    }
  }
}

const cierres=[.182,.746,.32,.99,.14]
function hueco({m,detalle},x,y,w,puerta,cierre){
  const h=puerta?2.459:1.425
  panel(m,x,y,.027,w,h,acero)
  panel(m,x,y+.063,.045,w-.119,h-.125,vidrio,M.window)
  if(cierre>.08)panel(m,x,y+h*(1-cierre),.057,w-.097,h*cierre-.024,0xd7cfbf,M.shutter)
  if(detalle){
    panel(m,x,y,.063,.071,h,cal,M.metal)
    panel(m,x,y-.025,.082,w+.191,.105,cal,M.marble)
  }
}

function terraza(lado,x,y,w,cerrada){
  const {m,detalle}=lado
  hueco(lado,x,y,w*.747,true,.239)
  m.box(x,y-.092,.518,w,.159,1.091,cal,M.marble)
  m.box(x,y+.32,1.032,w,.753,.068,ladrillo,M.brick)
  if(cerrada){
    panel(m,x,y+.709,1.046,w,2.129,vidrio,M.window,[0,0,2,1])
    if(detalle)for(let k=-2;k<=2;k++)panel(m,x+k*(w-.065)/4,y+.711,1.063,.052,2.112,cal,M.metal)
  }
  if(!detalle)return
  for(const s of [-1,1]){
    m.box(x+s*(w/2-.033),y+.324,.499,.066,.748,1.004,cobre,M.brick)
    if(cerrada)m.box(x+s*(w/2-.033),y+1.771,.502,.065,2.115,.99,vidrio,M.window)
    else m.box(x+s*(w/2-.033),y+.862,1.019,.053,.379,.053,acero,M.metal)
  }
  m.box(x,y+.993,1.02,w,.057,.058,acero,M.metal)
}

function viviendas(lado,calle){
  const {m,i,w,h,low,detalle}=lado
  if(w<2.39)return
  panel(m,0,low,.012,w,h-low,ladrillo,M.brick,[0,0,w/3,(h-low)/3])
  const balcon=i===0 || i===4 || !calle && i===8
  const patio=i===2 || !calle && i===6
  const n=balcon?2:Math.max(1,Math.round(w/3.519)),d=w/n,alto=(h-low-.508)/9
  for(let j=0;j<9;j++){
    const y=low+j*alto+.157
    for(let k=0;k<n;k++){
      const x=(k+.5)*d-w/2
      if(balcon && k===(i===0?1:0)){
        terraza(lado,x,y,d-.165,(i+j*3)%7===0)
      }else if(patio && k>0 && k<n-1){
        if(k===1)terraza(lado,0,y,2*d-.213,j%3===0)
      }else{
        hueco(lado,x,y+1.021,Math.min(1.776,d*.674),false,cierres[(i+2*j+k)%5])
        if(detalle && balcon && (j+2*i)%5===1)compressor(m,x+.177,y+.55,.08,j)
      }
    }
  }
  if(balcon || patio)m.box(0,h-.184,.136,w,.221,.388,rosado,M.brick)
}

// Construir antes de repartir las casas de relleno en Regiones. Así se
// conserva la calle en pendiente sin retirar ni duplicar portales del mapa.
export function manzanaMerced(city){
  const points=solar.map(p=>p.slice()),box=bounds(points)
  if(!city.available(points,box,true))return
  const zocalo=5.097
  city.addBuilding({points,type:'commercial',height:zocalo,levels:1,era:4},box)
  const b=city.buildings.at(-1)
  edificio(b,zocalo,crema,[0,1,2],bajos)
  for(const p of [merced,delMar]){
    const t=pisosSobre(city,b,p.map(q=>q.slice()),9,27.792,'apartments')
    edificio(t,t.height,ladrillo,p.map((_,i)=>i),lado=>viviendas(lado,p===merced))
  }
}
