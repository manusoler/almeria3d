import { rambla } from './ejes-centro.js'
import { escaparates } from './escaparates-centro.js'
import { alturaZocalo, pisosSobre, sobreZocalo } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { inside, pose } from './math.js'
import { M } from './mesh.js'
import { ibercaja, lateralIbercaja } from './oficinas-rambla.js'

const cal=0xfff1de,arena=0xefd2a6,teja=0xbd664c,gris=0x827d78,forja=0x372d2b
const calle='Calle Rambla Obispo Orberá'

function portal(m,t,w,h,detalle){
  const y=h-.674
  paño(m,0,h/2-.224,.049,w,h+.448,0x645b55,M.marble)
  m.box(0,y+.336,.217,w,.687,.473,forja,M.metal)
  // El atlas no tiene Â. El acento va sobre la letra central.
  letters(m,'GOIANIA',[-.248,y+.341,.463],[1,0],w-.993,.378,cal)
  for(const s of [-1,1])m.tube([-.248,y+.501,.465],[-.248+s*.054,y+.463,.465],.011,.012,cal,M.plaster,4)
  letters(m,'55',[w*.5-.321,y+.341,.463],[1,0],.412,.296,cal)
  paño(m,0,y/2,.081,w-.503,y,0x46525b,M.window)
  for(const s of [-1,1]){
    m.box(s*(w-.553)*.5,y/2,.095,.113,y,.221,0xbdaa7b,M.chrome)
    m.box(s*.626,y/2,.087,.054,y,.151,0xbdaa7b,M.chrome)
    if(detalle)m.box(s*.071,1.261,.197,.057,.724,.089,0xbdaa7b,M.chrome)
  }
  for(const z of [.16,.959,2.369])m.box(0,z,.091,w-.453,.081,.177,0xbdaa7b,M.chrome)
  return true
}

function lonja({m,w,y,cota,filas,nivel,top,i,semilla,detalle}){
  paño(m,0,(y+top)*.5,.008,w,top-y,0xb9a797,M.marble)
  if(i===1){
    const d=7.389,a=(d-w)*.5
    m.at(pose(a,cota(a),0),()=>lateralIbercaja(m,d,nivel-cota(a)-.068,detalle))
    escaparates(m,w,cota,nivel,[{l:0,r:d}],semilla,detalle)
  }else escaparates(m,w,cota,nivel,filas,semilla,detalle)
  m.box(0,top-.128,.265,w,.256,.762,cal,M.marble)
}

// Medianera pintada hacia el patio de la Compañía de María. Las franjas
// blancas son la continuación de los cantos de forjado del frente sur.
function medianera({m,w,base,top,plantas,detalle}){
  const alto=top-base,h=(alto-.764)/plantas
  paño(m,0,base+alto/2,.01,w,alto,arena,M.plaster,[0,0,w/4,alto/4])
  for(const s of [-1,1]){
    const x=s*w*.293
    for(const d of [-1,0,1])paño(m,x+d*1.683,base+alto/2,.026,1.688,alto,teja)
    for(const d of [-1,1])paño(m,x+d*.842,base+alto/2,.041,.684,alto,gris)
  }
  for(let j=0;j<plantas;j++){
    const y=base+h*j
    paño(m,0,y,.054,w,.289,cal)
    paño(m,0,y-.338,.066,.401*w,.357,gris)
    if(!detalle || j%2)continue
    for(let i=0;i<3;i++)paño(m,w*.177-i*.317,y+1.926,.083,.167,.178,forja)
  }
  m.box(0,top-.107,.058,w,.218,.204,cal,M.marble)
}

function aire(m,x,y){
  m.box(x,y,.277,.817,.527,.456,0xe3dbc9,M.metal)
  paño(m,x-.103,y,.512,.422,.393,0x6a6b69,M.shutter)
  paño(m,x+.281,y+.081,.514,.129,.054,0x527087,M.metal)
}

// Nueve vanos hacia Orberá y siete hacia la Rambla en las nueve
// plantas alineadas con la calle. Los áticos tienen su propio perfil.
function viviendas({m,w,base,top,plantas,i,detalle}){
  const alto=top-base,h=(alto-.764)/plantas,n=i===1?9:7,d=w/n
  paño(m,0,base+alto/2,0,w,alto,0xe9b59a,M.brick,[0,0,w/3.331,alto/3.331])
  for(let j=0;j<plantas;j++){
    const y=base+h*j
    m.box(0,y,.083,w,.246,.307,cal,M.marble)
    for(let k=0;k<n;k++){
      const x=(k+.5-n/2)*d,orden=(j*17+k*5+i*3)%23
      const esquina=!k || k===n-1,terraza=esquina || k%2===0
      const cerrada=terraza && orden%5===1
      const ancho=d*(terraza?.81:.496),pie=terraza?.237:.916
      const a=h-.437-pie,fondo=cerrada?.606:.068
      if(esquina)paño(m,x,y+h/2,.018,d,h-.119,cal)
      paño(m,x,y+pie+a/2,fondo-.032,ancho+.124,a+.12,forja)
      paño(m,x,y+pie+a/2,fondo,ancho,a,orden%3?0x515e64:0x43525b,M.window)
      if(terraza){
        m.box(x,y,.382,d,.235,.917,cal,M.marble)
        paño(m,x,y+.581,.794,d-.064,.896,forja,M.rail,[0,0,d,1])
        m.box(x,y+1.024,.789,d,.067,.095,forja,M.metal)
        for(const s of [-1,1]){
          const u=x+s*(d-.079)*.5
          if(cerrada)m.box(u,y+h/2,.322,.082,h,.604,0x728287,M.glass)
          if(detalle)m.box(u,y+.562,.412,.055,.908,.791,forja,M.rail)
        }
        m.box(x,y+h-.04,.322,d,.195,.766,cal,M.marble)
      }
      if(!detalle)continue
      paño(m,x,y+pie+a/2,fondo+.021,.063,a,cal,M.metal)
      const persiana=a*[0,.331,.879,.166,.527,.622,.957,.464][orden%8]
      if(persiana>.1)paño(m,x,y+h-.437-persiana/2,fondo+.038,ancho,persiana,0xe7ded3,M.shutter,[0,0,ancho,persiana])
      if(terraza && orden===9){
        const r=x+ancho/2,l=x-ancho/2
        m.quad([l,y+h-.754,.986],[r,y+h-.754,.986],[r,y+h-.27,.166],[l,y+h-.27,.166],0x367b61,M.cloth)
      }
      if(!terraza && orden%3===0)aire(m,x+d*.293,y+.549)
    }
  }
  m.box(0,top-.629,.083,w,.239,.31,cal,M.marble)
  m.box(0,top-.084,.144,w,.174,.364,cal,M.marble)
}

function aticos(city,b){
  const planta=(base,p,h)=>pisosSobre(city,base,p.map(([u,v])=>rambla(u,v)),1,h)
  const a=planta(b,[[-63.09,81.77],[-30.06,85.59],[-29.59,59.44],[-59.41,55.52]],2.944)
  a.holes=b.holes
  a.frentesCentro=['galerias','galerias']
  const t=planta(a,[[-62.8,79.28],[-50.5,80.71],[-50.36,79.18],[-40.71,80.291],[-40.144,74.59],
    [-34.11,75.57],[-32.45,59.06],[-54.78,56.12],[-55.52,61.51],[-60.23,60.89]],2.918)
  t.holes=b.holes.filter(h=>h.every(([x,z])=>inside(x,z,t.points)))
  t.frentesCentro=['galerias',,'galerias',,,'galerias']
  planta(t,[[-60.85,65],[-54.4,66.33],[-53.79,61.73],[-60.23,60.89]],2.728)
}

export function goiania(city,finca){
  const b=finca(351.39,41.47)
  if(!b?.plinth || !b.facades?.has(0))return
  const p=contorno(b),t=sobreZocalo(city,b).find(t=>t.levels===11 && t.holes?.length===4)
  if(!t || Math.abs(frente(p,0).w-35.23)>.164 || contorno(t).length!==4)return
  alturaZocalo(city,b,4.173)
  b.frentesCentro=[lonja,lonja]
  t.levels=9
  t.height=31.873
  t.frentesCentro=[medianera,viviendas,viviendas]
  aticos(city,t)
  const fila=b.facades.get(0)
  for(const local of fila){
    local.number='55'
    if(local.title==='Don Cabello')colocar(local,b,0,8.118,14.116)
    if(local.title==='Ibercaja'){
      colocar(local,b,0,25.049,35.224)
      local.modelo=ibercaja
    }
  }
  const puerta=alta(city,b,0,14.259,17.332,'door','','55',portal,calle)
  if(puerta)puerta.aliases='Edificio Goiânia'
}
