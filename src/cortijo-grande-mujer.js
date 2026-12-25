import { M } from './mesh.js'
import { offset, pose, TAU } from './math.js'
import { edificio } from './fincas.js'
import { contorno, frente, volumen } from './levante-arquitectura.js'
import { isla, plaza, senda, solado } from './plazas.js'
import { paving } from './suelo.js'
import { panel } from './viviendas.js'
import { vistaBarrio } from './vistas-barrio.js'
import { letrero } from './zapillo-barrio-escaparates.js'

const cal=0xfffaeb,crema=0xeedfc4,acero=0x465059,aluminio=0xa7acac
const morado=0x814579,viola=0xa54481,rojo=0xba3439
const p=(u,v)=>offset([1735,658],u,v,-.111)

// Dos azulejos con la cruz de la ciudad y una placa de acceso con el
// símbolo del centro. El dibujo se mantiene legible desde la acera.
function escudo(m,x,y){
  panel(m,x,y-.82,.042,1.321,1.638,cal,M.porcelain)
  panel(m,x,y-.363,.053,.785,.872,0x76513f,M.metal)
  panel(m,x,y-.293,.066,.671,.722,cal)
  panel(m,x,y-.298,.073,.135,.741,rojo)
  panel(m,x,y-.012,.079,.676,.121,rojo)
  for(const s of [-1,1]){
    panel(m,x+s*.411,y-.226,.081,.099,.621,0x777e43)
    panel(m,x+s*.277,y+.493,.077,.113,.174,0xc58536,M.metal)
  }
  panel(m,x,y+.451,.082,.658,.102,0xb27b26,M.metal)
  panel(m,x,y+.464,.091,.164,.244,0xc58536,M.metal)
  letrero(m,'AYUNTAMIENTO',x,y-.492,.086,1.111,.132,acero)
  letrero(m,'DE ALMERÍA',x,y-.671,.086,.951,.134,acero)
}

function placa(m,x,y,z){
  panel(m,x,y-.844,z,2.526,1.74,cal,M.plaster)
  const punto=(a,r)=>[x+r*Math.cos(a*TAU/24),y+.386+r*Math.sin(a*TAU/24),z+.025]
  for(let i=0;i<24;i++)m.quad(punto(i,.36),punto(i+1,.36),punto(i+1,.284),punto(i,.284),morado)
  panel(m,x,y-.33,z+.032,.076,.409,morado)
  panel(m,x,y-.201,z+.039,.429,.083,morado)
  letrero(m,'CENTRO DE LA MUJER',x,y-.576,z+.031,2.202,.192,morado)
}

function portico(m,l,r,y,h,detalle){
  const fondo=-1.783,w=r-l,x=(l+r)/2
  const quicio=(u,a)=>m.quad([u,y,a],[u,y,fondo-a],[u,h,fondo-a],[u,h,a],crema,M.plaster)
  quicio(l,0)
  quicio(r,fondo)
  m.quad([l,y,0],[r,y,0],[r,y,fondo],[l,y,fondo],crema,M.marble)
  m.quad([l,h,fondo],[r,h,fondo],[r,h,0],[l,h,0],cal,M.plaster)
  panel(m,x,y,fondo,w,h-y,0xe3d3b9,M.ashlar,[0,0,w/3,(h-y)/3])
  panel(m,x,y,fondo+.041,w*.67,3.257,0x42484a,M.window)
  if(!detalle)return
  for(const s of [-1,1])panel(m,x+s*w*.196,y+.016,fondo+.071,.082,3.227,aluminio,M.metal)
  panel(m,x,y+2.434,fondo+.079,w*.667,.071,aluminio,M.metal)
  placa(m,x,h-1.785,fondo+.061)
}

function entrada(m,w,base,top,wall,detalle){
  const r=w*.5,iz=-r+.754,ancho=w*.563,lim=iz+ancho
  const l=lim+.81,d=r-1.127,y=base-.083
  wall(-r,l,base-.68,top)
  wall(d,r,base-.68,top)
  wall(l,d,top-.618,top)
  portico(m,l,d,y,top-.618,detalle)
  const x=(iz+lim)/2
  panel(m,x,y+.316,.017,ancho,top-y-1.089,0x364044,M.window)
  panel(m,x,y+3.777,.026,ancho,top-y-4.654,aluminio,M.metal)
  panel(m,x,y+3.16,.077,ancho+.071,.562,cal,M.plaster)
  letrero(m,'CENTRO MUNICIPAL DE LA MUJER',x,y+3.442,.101,ancho*.918,.336,acero)
  if(!detalle)return
  const n=Math.max(9,Math.floor(ancho/.347))
  for(let i=0;i<=n;i++){
    const u=iz+ancho*i/n
    panel(m,u,y+.331,.062,.054,2.841,acero,M.metal)
    panel(m,u,y+3.749,.059,.112,top-y-4.658,0x8c9398,M.metal)
    panel(m,u-.046,y+3.781,.073,.041,top-y-4.688,0xc2c4c0,M.metal)
  }
  m.box(x,y+3.738,.094,ancho+.048,.094,.291,crema,M.marble)
  m.box(x,y+3.119,.094,ancho+.048,.085,.268,acero,M.metal)
  for(const s of [-1,1])m.box(x+s*ancho*.5,(top+y)*.5,.111,.185,top-y,.278,cal,M.plaster)
}

function ala(m,w,y,h,detalle){
  const u=w*.195
  for(let j=0;j<3;j++){
    const x=-w*.329+j*1.436
    panel(m,x,y+.917,.032,.637,2.449,0x333739,M.window)
    if(detalle){
      panel(m,x-.224,y+.916,.051,.172,2.443,0xb4a38b,M.marble)
      panel(m,x,y+.881,.056,.773,.072,cal,M.marble)
    }
  }
  m.box(0,y+3.892,.123,w,.263,.284,cal,M.plaster)
  if(!detalle)return
  escudo(m,u,y+2.166)
  escudo(m,-w*.335,h-1.538)
  for(const d of [4.364,4.569])panel(m,0,y+d,.134,w,.061,acero,M.metal)
  for(let i=0;i<7;i++)panel(m,(i-3)*w/6,y+3.981,.158,.066,.614,acero,M.metal)
}

function sede(m,b,city,detalle,frontal){
  const h=b.height,top=city.survey?h:8.007
  return volumen(m,b,city,crema,({i,w,base,low,wall})=>{
    if(i===frontal)entrada(m,w,base,top,wall,detalle)
    else{
      wall(-w/2,w/2,low,top)
      if(i===(city.survey?9:1))ala(m,w,base,top,detalle)
      else if(w>6)for(let f=0;f<2;f++)
        panel(m,0,base+f*3.925+1.336,.014,w*.813,1.332,0x838981,M.briseSoleil,[0,0,w/4,.391])
    }
    if(!city.survey){
      // El plano aproximado sitúa la sede en los bajos de un bloque.
      wall(-w/2,w/2,top,h,cal)
      panel(m,0,top,.013,w,.312,acero,M.metal)
      for(let j=0;j<2;j++){
        const y=top+1.834+j*4.227
        panel(m,0,y,.024,w-.933,1.664,0x677579,M.window)
        if(detalle)for(let k=-4;k<=4;k++)panel(m,k*(w-.933)*.102,y,.046,.106,1.684,cal,M.metal)
      }
    }
  },h,0xe0d5c9)
}

function verja(m,w,y,detalle){
  const n=Math.max(2,Math.round(w/(detalle?.194:1.027)))
  for(const d of [.117,1.52,1.927])
    if(detalle)m.box(0,y+d,.034,w,.057,.091,acero,M.metal)
    else panel(m,0,y+d,.038,w,.083,acero,M.metal)
  for(let i=0;i<n;i++){
    const x=(i+.5-n*.5)*w/n
    panel(m,x,y+.093,.073,detalle?.035:.057,1.84,acero,M.metal)
  }
  if(detalle)for(const s of [-1,1])m.box(w*.5*s,y+.937,.034,.077,2.041,.097,acero,M.metal)
}

function patio(m,b,city,detalle){
  const puntos=contorno(b),{x,z,w,yaw}=frente(puntos,0)
  const on=(x,z,d)=>[x,city.land.base(x,z)+d,z]
  paving({m,on},puntos,0xd1c4b8,M.paving,.044,3.769,[],detalle?3.415:16.207)
  const base=u=>city.land.base(...offset([x,z],u,0,yaw))
  m.at(pose(x,0,z,yaw),()=>{
    let l=-w*.5
    for(const r of [-18.361,-13.477,-8.461,-4.693,.853,6.227,11.577,16.934,w*.5]){
      const x=(r+l)/2,y=base(x)
      m.at(pose(x,0,0),()=>verja(m,r-l,y,detalle))
      if(l===-13.477 || l===-8.461){
        m.box(l,base(l)+1.126,0,.434,2.506,.458,crema,M.plaster)
        if(detalle){
          m.box(l,base(l)+2.329,0,.497,.089,.51,cal,M.marble)
          panel(m,l,base(l)+1.366,.239,.278,.562,viola,M.metal)
          panel(m,l,base(l)+1.431,.25,.203,.044,cal)
        }
      }
      l=r
    }
    if(detalle){
      m.box(-10.969,base(-10.969)+2.384,-.424,5.837,.178,1.345,acero,M.metal)
      m.box(-10.969,base(-10.969)+2.231,.246,5.695,.285,.083,cal,M.plaster)
      letrero(m,'CENTRO DE LA MUJER',-10.969,base(-10.969)+2.222,.309,3.659,.187,morado)
    }
  })
  return true
}

function paseo(site){
  solado(site,[[-6.66,-11.738],[7.058,-11.133],[6.897,-4.002],[-6.816,-4.147]],0xd1c4b8,M.paving,.029)
  isla(site,[[-4.302,-7.996],[-1.794,-7.823],[-1.879,-5.447],[-4.416,-5.639]],0x819457,.07)
  senda(site,[[.453,-9.736],[1.964,-3.468],[2.645,8.068],[2.026,17.901]],3.071,0xddd2c4,M.paving,.046,0xbc7652)
  site.tree(5.426,-6.271,'bench',.881,1.574)
  site.tree(5.739,9.118,'bench',.881,1.622)
  site.tree(4.767,-2.852,'lamp',5.38)
}

export function centroMujer(world){
  const {city}=world
  // La cartografía superpone la parcela de uso público y su edificio.
  // El triángulo es el recinto vallado, unido a las medianeras laterales.
  // Se conserva su límite de paso y se rebaja la altura para la cámara.
  if(city.survey){
    const cierre=edificio(city,{nombre:'',real:[1683.875,846.725,0],dibuja:patio})
    if(!cierre)return
    cierre.height=1.978
    cierre.alero=.188
    plaza(world,{real:[...p(-84,216),-.111]},paseo,23,199)
  }
  const b=edificio(city,{nombre:'Centro de la mujer Almería',real:[1686.655,852.63,8],
    local:[1676.977,786.188,3],dibuja:sede})
  if(!b)return
  vistaBarrio(city,'Cortijo Grande',{key:'Mujer',description:'Centro Municipal de la Mujer',
    access:city.survey?p(-82.324,215.539):p(-70.124,103.015),
    face:city.survey?p(-74.501,189.261):p(-70.641,114.946),pitch:-.093,hour:15.763,
    aliases:['Centro de la Mujer','Antonio Muñoz Zamora']})
}
