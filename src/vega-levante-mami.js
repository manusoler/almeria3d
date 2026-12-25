import { M } from './mesh.js'
import { bounds, offset, pose } from './math.js'
import { letters } from './lettering.js'
import { entryFrame } from './academic.js'
import { contorno, frente, libre, paño, volumen } from './levante-arquitectura.js'
import { volumenConPaso } from './porticos.js'
import { isla, plaza, rueda, senda, solado } from './plazas.js'
import { connectStreet } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'

const ladrillo=0xdd9672,gres=0xdfc3ac,vidrio=0x456577,marfil=0xf4eee2,azul=0x104f93
const metal=0x8c9398,canto=0xeccbbb,senales=0xd0442f
const local=[4135.785,-1859.68,-.018]
const hospital='Hospital Vithas Virgen del Mar'

// El frente central se pliega en diez paños de cristal. Las piezas de
// esquina y los montantes siguen cada pliegue medido de la planta alta.
function mirador(m,w,base,top,izquierda,detalle){
  const h=top-base,mitad=base+h/2
  paño(m,0,mitad,.041,w,h,izquierda?0x4e6d7f:0x688190,M.window)
  for(const s of [-1,1])m.box(s*w/2,mitad,.048,.118,h+.155,.148,marfil,M.metal)
  if(!detalle)return
  for(const s of [-1,1])m.box(s*w/6,mitad,.078,.064,h,.082,marfil,M.metal)
  for(let j=0;j<=6;j++){
    const y=base+h*j/6
    m.box(0,y,.082,w+.059,j%2?.054:.107,.125,j%2?marfil:gres,M.metal)
  }
}

function alas(m,w,base,alto,panel,detalle){
  const n=Math.max(1,Math.floor(w/(panel?4.03:3.631))),dx=w/n
  for(let j=0;j<n;j++){
    const u=(j+.5-n/2)*dx
    const ancho=dx*(panel?.771:.39)
    if(!panel && detalle){
      for(const s of [-1,1])m.box(u+s*dx*.331,base+alto*.527,.204,.31,alto*1.077,.423,ladrillo,M.brick)
    }
    for(let k=0;k<2;k++){
      const y=base+alto*(.251+k*.479),h=alto*(panel?.23:.339)
      paño(m,u,y,.053,ancho+.19,h+.168,0x554943)
      paño(m,u,y,.072,ancho,h,vidrio,M.window)
      if(!detalle)continue
      m.box(u,y,.103,.071,h,.105,marfil,M.metal)
      m.box(u,y-h*.51,.135,ancho+.27,.089,.323,gres,M.marble)
      if(panel)paño(m,u,y+h*.109,.166,ancho+.097,h*.888,metal,M.briseSoleil,[0,0,ancho,h])
    }
  }
}

function letrero(m,base,detalle){
  for(let j=-3;j<=3;j++)m.box(j*2.293,base+.964,0,.131,1.951,.118,metal,M.metal)
  for(let i=0;i<5;i++)m.box(0,base+.581+i*.29,.115,14.479,.176,.151,marfil,M.metal)
  if(detalle)for(let i=-1;i<=1;i++)m.tube([i*6.871,base+1.846,0],[i*6.871,base,-1.34],
    .051,.051,metal,M.metal,5)
  letters(m,'VITHAS HOSPITAL',[0,base+1.199,.295],[1,0],13.448,1.907,azul)
}

function plantaAlta(m,b,city,detalle){
  const y=city.land.base(...b.datum)+b.height
  const [x,z,a]=city.survey?[4134.162,-1790.527,-.331]:[...offset(local,0,14.861,local[2]),local[2]]
  const [u,v,giro]=city.survey?[4158.907,-1788.574,-.341]:[4157.914,-1859.65,local[2]]
  m.at(pose(x,y,z,a),()=>letrero(m,0,detalle))
  if(detalle)m.at(pose(u,y,v,giro),()=>{
    for(let j=0;j<6;j++){
      const v=-6.654+j*3.294
      m.box(0,.35,v-.868,11.316,.716,.129,metal,M.metal)
      m.quad([-5.743,.218,v+.931],[5.743,.218,v+.931],[5.743,.751,v-.939],
        [-5.743,.751,v-.939],0x345570,M.photovoltaic,[0,0,11,2])
    }
  })
  return volumen(m,b,city,ladrillo,({i,w,wall,low})=>{
    const panel=i<3 || i>=26,vidriera=i>=4 && i<=13
    wall(-w/2,w/2,low,b.height,panel?0xc7c6c2:ladrillo,panel?M.plaster:M.brick)
    m.box(0,b.height+.159,.071,w+.091,.429,.173,panel?marfil:canto,M.plaster)
    if(vidriera)mirador(m,w,low,b.height-.371,i%2,detalle)
    else if(w>3.262 && i!==3 && i!==14)alas(m,w,low,b.height-low,panel,detalle)
  },b.height,0xc17a68)
}

function plantaBaja(m,b,city,detalle){
  return volumen(m,b,city,marfil,({i,w,wall,base,low})=>{
    wall(-w/2,w/2,low,b.height,marfil,M.marble)
    m.box(0,b.height-.083,.097,w+.141,.221,.209,gres,M.marble)
    if(i===5){
      m.at(pose(0,base,.037),()=>entryFrame(m,4.933,2.964,azul))
      return
    }
    if(i===15 || w<3.114)return
    const n=Math.max(1,Math.floor(w/3.224)),hueco=Math.min(w/n*.648,2.201)
    const y=Math.min(b.height-1.397,base+1.768)
    for(let j=0;j<n;j++){
      const u=(j+.5-n/2)*w/n
      paño(m,u,y,.053,hueco+.243,1.763,0x939594)
      paño(m,u,y,.089,hueco,1.582,vidrio,M.window)
      if(detalle){
        m.box(u,y,.113,.083,1.584,.134,marfil,M.metal)
        m.box(u,y-.839,.156,hueco+.288,.092,.441,marfil,M.marble)
      }
    }
  },b.height,0xd18d74)
}

function marquesina(site){
  const {m,h,rect,tree,soffit}=site,alto=3.539
  solado(site,[[-4.496,-.109],[4.496,-.109],[4.496,7.531],[-4.496,7.531]],0xd7cfbf,M.paving,.021)
  m.box(0,alto,3.728,6.917,.384,7.481,marfil,M.siding)
  m.box(0,alto-.197,3.754,6.744,.078,7.259,0xc7c8c3,M.siding)
  soffit(0,3.742,6.915,7.491,alto-.249)
  for(const s of [-1,1]){
    const x=s*3.202
    m.box(x,alto-.178,3.774,.201,.271,7.573,azul,M.metal)
    for(const z of [1.933,7.073]){
      const y=h(x,z)-.201
      rect(x,z,.181,.181,alto-y)
      m.box(x,(alto+y)/2,z,.177,alto-y,.177,azul,M.metal)
      m.box(x,y+.418,z,.263,.749,.263,metal,M.chrome)
      m.box(x*.543,alto-.262,z,.526,.063,.527,marfil,M.lamp)
    }
    tree(s*6.013,3.414,'palm',s>0?6.572:3.119)
    tree(s*7.039,1.902,'palm',4.028)
  }
  m.box(0,alto-.016,7.511,6.947,.922,.162,marfil,M.metal)
  letters(m,'VITHAS HOSPITAL',[0,alto-.033,7.624],[1,0],6.445,.824,azul)
}

// Las tres secciones de calzada de Urgencias atraviesan la propia
// cubierta. Recortar las paredes a ambos lados respeta su trazado.
function urgencias(m,b,city,detalle){
  return volumenConPaso(m,b,city,detalle,marfil,({i,w,wall,low})=>{
    wall()
    m.box(0,b.height-.019,.081,w+.183,.189,.226,marfil,M.metal)
    if(i%2!==0)return
    const y=(b.height+low)/2
    m.box(0,y,.178,6.207,.887,.206,senales,M.metal)
    letters(m,'URGENCIAS',[0,y,.304],[1,0],5.978,.968,marfil)
  },({l,r,low,top})=>{
    paño(m,(l+r)*.5,(low+top)*.5,.018,r-l,top-low,0xe5d6bd,M.ashlar)
  },0xcbcbc0)
}

function glorieta(site){
  const {tree}=site
  isla(site,rueda(0,0,13.644,44,10.945),0x92a35e,.052)
  tree(-5.762,-3.482,'tree',6.414)
  tree(8.129,1.991,'tree',6.693)
  tree(1.724,6.851,'palm',8.704)
  tree(-9.221,5.749,'lamp',5.81)
}

// En el plano aproximado la carretera de Níjar ya ocupa el lugar del
// hospital. Los dos cuerpos se adaptan al solar libre del lado norte.
function* hospitalLocal(world){
  const {city}=world,[x,z,a]=local,p=(u,v)=>offset(local,u,v,a)
  if(!libre(city,...p(0,10),84,62,a))return
  const bloque=(planta,height,minHeight,modelo,datum)=>{
    const points=planta.map(q=>p(...q))
    city.addBuilding({points,type:'public',name:hospital,levels:minHeight?3:1,height,minHeight,datum},bounds(points))
    const b=city.buildings.at(-1)
    b.modelo=modelo
    return b
  }
  const baja=bloque([[-40,19],[-23,19],[-23,17],[-6,17],[-6,19.83],[-3.3,19.83],
    [3.3,19.83],[6,19.83],[6,17],[23,17],[23,19],[40,19],[40,-17],[-40,-17]],4.277,0,plantaBaja)
  baja.plinth=true
  const cristal=Array.from({length:11},(_,i)=>[(i-5)*2.98,i%2?16.943:15.123])
  bloque([[-38.3,16],[-28.5,16],[-25.5,14],[-17.7,14],...cristal,[17.7,14],
    [32.4,14],[36.8,11.3],[36.8,-15.88],[-38.3,-15.88]],11.737,baja.height,plantaAlta,[baja.cx,baja.cz])
  plaza(world,{local:[...p(0,19.83),a]},marquesina,11,330)
  yield
  plaza(world,{local},site=>{
    const {bays,tree}=site
    solado(site,[[-41,16.913],[41,16.913],[41,34.924],[-41,34.924]],0xc5c1bb,M.paving,-.044)
    senda(site,[[0,26.421],[0,42.647]],6.327,0xddcdb3,M.paving,.021)
    for(const s of [-1,1]){
      bays(s*22.672,28.433,0,8,2.673)
      isla(site,rueda(7.172*s,34.124,3.257,20,5.932),0x92a35e,.037)
      tree(s*7.172,34.153,'palm',8.873)
      tree(s*37.159,32.671,'tree',7.605)
      tree(s*4.316,26.621,'lamp',5.81)
    }
  },57,319)
  const vista={key:'Mami',description:'El Mamí · Hospital Virgen del Mar',aliases:'Cortijo del Mami Vithas',
    access:p(-1.971,40.252),face:p(-3.376,14.397),pitch:-.157,hour:12.427}
  connectStreet(city,vista,p(-2.445,42.617))
  vistaBarrio(city,'La Cañada',vista)
  yield
}

export function* mami(world){
  const {city}=world
  if(!city.survey)return yield* hospitalLocal(world)
  const busca=(x,z,name,n)=>city.blocks.cell(x,z).find(b=>b.name===name &&
    Math.hypot(x-b.cx,z-b.cz)<.44 && !b.modelo && !b.modelled && !b.facades &&
    !b.rows && !b.holes && b.points.length===n)
  const baja=busca(4135.785,-1794.8,hospital,24)
  const alta=busca(4134.93,-1789.4,hospital,31)
  const paso=busca(4170.28,-1809,'Urgencias',4)
  if(!baja?.plinth || !alta?.datum || !alta.minHeight || baja.passages)return
  // Solo el saliente de la marquesina queda diáfano. Se conserva la
  // caja de la parcela y la cota común con las plantas superiores.
  const puntos=contorno(baja)
  if(Math.hypot(puntos[6][0]-4137.29,puntos[6][1]+1761.87)>.251)return
  baja.points=baja.outer=puntos.filter((_,i)=>i!==6 && i!==7)
  baja.modelo=plantaBaja
  alta.modelo=plantaAlta
  if(paso?.passages){
    paso.height=paso.clearance+.906
    paso.modelo=urgencias
  }
  const f=frente(baja.points,5)
  plaza(world,{real:[f.x,f.z,f.yaw]},marquesina,11,330)
  yield
  const {p}=plaza(world,{real:[4135.967,-1741.668,.427]},glorieta,16,294)
  const vista={key:'Mami',description:'El Mamí · Hospital Virgen del Mar',aliases:'Cortijo del Mami Vithas',
    access:[4141.623,-1743.662],face:[4137.631,-1773.422],pitch:-.119,hour:12.427,carAccess:[4134.176,-1758.611]}
  connectStreet(city,vista,p(1.649,-11.943))
  vistaBarrio(city,'La Cañada',vista)
  yield
}
