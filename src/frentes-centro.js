import { nearest, pose } from './math.js'
import { M } from './mesh.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { balconera, escaparates, vuelo } from './escaparates-centro.js'
import { sobreZocalo } from './fincas.js'

const cal=0xfff3dd,aluminio=0xd6d2c8,gris=0x5b5550
const revocos=[0xe9c79d,0xf2e5d6,0xe8caae,0xe3ba86,0xe4ddca,0xeac09f,0xf1dfd0]

function acabado(b,f,paseo,orbera){
  // En la esquina de Lachambre el entresuelo y las diez plantas
  // superiores son piezas distintas de la misma fachada de bandas.
  if(paseo && Math.hypot(f.x-47.32,f.z-229.13)<.28)return 'bandas'
  const alto=b.height-(b.minHeight||0)
  if(paseo && alto<18.4 && f.w<24 || orbera && alto<15 && f.w<18)return 'balcones'
  return Math.abs(b.seed)%3===1?'ladrillo':'galerias'
}

// La cota del edificio se mide en el centro de la parcela. En una
// cuesta, la acera puede quedar hasta dos metros por encima. Dejar
// espacio para el dintel también en el extremo alto de cada fachada.
function nivelComercial(city,b){
  const p=contorno(b),y=city.land.base(b.cx,b.cz)
  let cota=-Infinity
  for(const [i,tipo] of b.frentesCentro.entries()){
    if(typeof tipo!=='string')continue
    cota=Math.max(cota,city.land.base(...p[i]),city.land.base(...p[(i+1)%p.length]))
  }
  const nivel=cota+2.848
  const n=b.levels || Math.max(1,Math.round((b.height-.6)/3.2))
  if(n>1){
    const altura=Math.min(nivel,y+b.height-.2-(n-1)*2.534)
    for(const [i,tipo] of b.frentesCentro.entries()){
      if(typeof tipo==='string')(b.dintelesCentro??=[])[i]=altura
    }
    return
  }
  if(!b.plinth || y+b.height>=nivel)return
  // Si el zócalo es un volumen independiente, desplazar su encuentro
  // con los pisos superiores conservando el contorno y la azotea.
  const altos=sobreZocalo(city,b)
  let altura=nivel-y
  for(const t of altos){
    if(t.modelo || t.modelled || t.frentesCentro?.some(f=>typeof f==='function'))return
    altura=Math.min(altura,t.height-.2-t.levels*2.534)
  }
  if(!altos.length || !(altura>b.height))return
  b.height=altura
  for(const t of altos)t.minHeight=altura
}

// Asociar una vez cada paño que mira a alguno de los ejes. Una
// medianera o un segundo bloque tras una casa baja no recibe tiendas.
export function* frentesCentro(city){
  const bajos=new Set()
  let i=0
  for(const e of city.net.grid.rect(-25,-456,591,549)){
    const paseo=e.paseo,orbera=e.orbera
    const comercial=orbera || e.reyes || e.entornoDiputacion || e.travesiaPaseo || e.ulpiano || e.sanLeonardo
    if(!paseo && !comercial && !e.rambla)continue
    const radio=paseo?19.1:orbera?16.27:e.rambla?18.44:10.45
    const [x,z]=e.a,[u,v]=e.b
    for(const b of city.blocks.scan(Math.min(x,u)-radio,Math.min(z,v)-radio,Math.max(x,u)+radio,Math.max(z,v)+radio)){
      if(++i%132===0)yield
      if(b.monument || b.modelled || b.modelo || b.passages || b.comercio ||
        b.clearance || b.party || b.type==='church' || b.type==='school')continue
      const p=contorno(b)
      for(let j=0;j<p.length;j++){
        if(b.frentesCentro?.[j])continue
        const f=frente(p,j)
        if(f.w<3.19)continue
        const q=nearest(f.x,f.z,e.a,e.b)
        if(q.d>radio || q.d<(e.ulpiano?1.162:e.road.width*.5+.384))continue
        const nx=-Math.sin(f.yaw),nz=Math.cos(f.yaw)
        if(nx*(q.x-f.x)+nz*(q.z-f.z)<.87*q.d)continue
        const tapado=d=>city.buildingAt(f.x+nx*d,f.z+nz*d,.156)
        if(tapado(1.121) || tapado(q.d*.489))continue
        ;(b.frentesCentro??=[])[j]=acabado(b,f,paseo,comercial)
        if(!b.minHeight)bajos.add(b)
      }
    }
  }
  for(const b of bajos){
    nivelComercial(city,b)
    if(++i%48===0)yield
  }
}

function bandas(m,w,y,h,fila,detalle){
  const alto=h*.438,centro=y+.487*h
  paño(m,0,centro,.018,w,alto,0xc0ad9d,M.buffBrick,[0,0,w/3.5,alto/3.5])
  for(const s of [-1,1]){
    const z=centro+s*(alto*.5+h*.119)
    m.box(0,z,.075,w,.243*h,.174,0xf4e1d1,M.marble)
    m.box(0,z-s*(.121*h),.122,w,.063,.151,0xe7d4be,M.marble)
  }
  const d=w/4
  for(let i=0;i<4;i++){
    const x=(i-1.5)*d,a=(i===1 || i===2)?.728*d:.573*d
    paño(m,x,centro,.043,a+.082,alto,aluminio,M.metal)
    paño(m,x,centro,.066,a,alto-.096,0x354854,M.window)
    const fraccion=(3+fila*5+i*i*4+i*fila)%9
    if(detalle)for(const s of [-1,0,1])paño(m,x+s*a*.25,centro,.082,.046,alto,aluminio,M.metal)
    if(fraccion<3)continue
    const persiana=alto*fraccion/8
    paño(m,x,centro+(alto-persiana)*.5,.115,a,persiana,0xebdfd1,M.shutter,[0,0,a,persiana])
  }
}

function galerias(m,w,y,h,fila,semilla,detalle,ladrillo){
  const n=Math.max(1,Math.round(w/(ladrillo?3.264:4.617))),ancho=w/n
  const salida=ladrillo?.169:.634
  const alto=Math.min(2.27,h*.708),base=y+h*.225
  m.box(0,y+.024,salida/2,w,.177,salida+.129,cal,M.marble)
  m.box(0,y+h-.21,.067,w,.334,.244,cal,M.marble)
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*ancho,orden=semilla+fila*5+i*7
    const d=ancho*(ladrillo?.707:.925)
    paño(m,x,base+alto/2,.045,d+.141,alto+.155,aluminio,M.metal)
    paño(m,x,base+alto/2,.067,d,alto,orden%3?0x4c5f6c:0x566268,M.window)
    if(!detalle)continue
    const hojas=d<2.471?2:4
    for(let j=1;j<hojas;j++)paño(m,x+d*(j/hojas-.5),base+alto/2,.089,.059,alto,aluminio,M.metal)
    const cierre=(orden%6)*alto*.188
    if(cierre>.282)paño(m,x,base+alto-cierre/2,.119,d,cierre,0xe6dfd0,M.shutter,[0,0,d*.63,cierre*1.155])
    if(!ladrillo && orden%9===1){
      m.quad([x-d*.5,base+alto,.128],[x-d*.5,base+alto-.502,.887],
        [x+d*.5,base+alto-.502,.887],[x+d*.5,base+alto,.128],semilla%2?0x717e4b:0xc2aa89,M.cloth)
    }
  }
  if(ladrillo)return
  paño(m,0,y+.592,salida,w,.898,semilla%2?0x455158:0xacb7b9,M.rail,[0,0,w,1])
  m.box(0,y+1.015,salida,w,.066,.094,gris,M.metal)
  if(detalle)for(let k=0;k<=n;k++)
    m.box((w-.129)*(k/n-.5),y+h/2,.298,.137,h,.648,cal,M.plaster)
}

export function alzadoCentro(datos){
  const {m,b,i,a,f,w,base,top,ya,yb,plantas,nivel,filas,detalle}=datos
  const estilo=b.frentesCentro[i],semilla=Math.abs(b.seed),viejo=estilo==='balcones',ladrillo=estilo==='ladrillo'
  const color=ladrillo?0xf2cbb5:viejo?revocos[semilla%revocos.length]:estilo==='bandas'?0xe2cdbd:0xe5ddd1
  const y=b.minHeight?base:Math.min(ya,yb)-.52
  const giro=Math.atan2(f[1]-a[1],f[0]-a[0])
  m.at(pose((a[0]+f[0])/2,0,(a[1]+f[1])/2,giro),()=>{
    const cota=x=>ya+(yb-ya)*(x/w+.5)
    if(typeof estilo==='function'){
      estilo({...datos,cota,y,semilla})
      return
    }
    paño(m,0,(top+y)/2,0,w,top-y,color,ladrillo?M.brick:M.plaster,[0,0,w/3.415,(top-y)/3.415])
    if(!b.minHeight)escaparates(m,w,cota,nivel,filas,semilla,detalle)
    const n=plantas-(b.minHeight?0:1)
    if(n>0 && top-nivel>2.495*n){
      const h=(top-nivel-.2)/n
      const ventanas=Math.max(1,Math.round(w/3.453)),d=w/ventanas
      for(let j=0;j<n;j++){
        const z=nivel+j*h
        if(estilo==='bandas'){
          bandas(m,w,z,h,j,detalle)
          continue
        }
        if(!viejo){
          galerias(m,w,z,h,j,semilla,detalle,ladrillo)
          continue
        }
        m.box(0,z,.074,w,.136,.263,cal,M.marble)
        for(let k=0;k<ventanas;k++){
          const x=(k-(ventanas-1)*.5)*d,ancho=Math.min(1.563,d*.455)
          balconera(m,x,z+.154,ancho,h*.719,cal,detalle,(semilla+j*3+k)%7!==0)
          vuelo(m,x,z+.154,ancho+.547,.493,cal,detalle)
        }
      }
    }
    m.box(0,top-.116,.133,w+.056,.235,.467,cal,M.marble)
    if(viejo && detalle)m.box(0,top-.367,.05,w,.098,.346,0xc0ad95,M.marble)
  })
}
