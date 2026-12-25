import { M } from './mesh.js'
import { offset, pose } from './math.js'
import { edificio } from './fincas.js'
import { paño, volumen } from './levante-arquitectura.js'
import { elevationUV, planter } from './balcones.js'
import { drawFronts } from './tiendas.js'
import { vistaBarrio } from './vistas-barrio.js'
import { personalizar, tapas } from './zapillo-barrio-escaparates.js'
import { burPollo, panaderia, ultramarinos } from './zapillo-barrio-hornos.js'

const blanco=0xfff9ea,azul=0x327487,barro=0xc28366,arena=0xead8bb
const eje=[1528,1685,.725]
const p=(x,z)=>offset(eje,x,z,eje[2])
const frentes=[
  [1509.923,1669.64,'PKO',ultramarinos],
  [1519.024,1677.703,'Bur-Pollo',burPollo],
  [1528.084,1685.73,'La Palmera',panaderia],
  [1535.783,1692.552,'La Taberna de Domi',tapas]
]

function terraza(m,x,y,d,w,h,k){
  const c=k%3?azul:0x5a8073
  const cerrada=k%5===0
  if(cerrada){
    const u=(k%2)/2,v=(k%4)/4
    paño(m,x,y+h*.5,d-.131,w-.163,h-.071,blanco,M.veranda,[u+.003,v+.003,u+.497,v+.247])
    paño(m,x,y+.818,d-.117,w-.135,.092,blanco,M.metal)
    return
  }
  paño(m,x,y+.346,d-.026,w-.116,.537,blanco)
  paño(m,x,y+.832,d-.022,w-.136,.465,c,M.rail,[0,0,w,.95])
  paño(m,x,y+1.062,d-.018,w-.121,.057,0x293f45,M.metal)
  for(let i=1;i<=3;i++)paño(m,x+(i-2)*w/4,y+.82,d-.013,.054,.552,blanco,M.metal)
  if(k%4===0)planter(m,x-w*.293,y+.554,d-.238,1.173,k)
  if(k%3===0){
    const n=17,paso=(w-.157)/n,caida=k%2?.791:1.393
    for(let i=0;i<n;i++){
      const a=x+(i-.5*n)*paso,b=a+paso,t=i%2?blanco:c
      m.quad([a,y+h-caida,d],[b,y+h-caida,d],[b,y+h-.067,.179],[a,y+h-.067,.179],t,M.cloth)
      paño(m,(a+b)*.5,y+h-caida-.084,d,paso,.183,t,M.cloth)
    }
  }
}

// Los cuatro cuerpos de la azotea se leen también desde el Palmeral.
// Cada uno agrupa dos viviendas. Los cantos de las terrazas retroceden
// hacia la coronación sin alterar la huella de la planta comercial.
function bandas(m,w,arranque,techo,n,k,detalle){
  const cuerpos=Math.max(1,Math.round(w/17.64)),ancho=w/cuerpos,modulo=ancho/2
  const h=(techo-arranque)/n
  for(let j=0;j<=n;j++){
    const y=arranque+h*j,d=1.613-j/n
    if(detalle || j===0 || j===n)m.box(0,y-.095,d/2,w-.059,.187,d,blanco,M.marble)
    else paño(m,0,y-.095,.029,w,.187,blanco,M.marble)
    if(detalle)m.box(0,y+.004,d/2,w-.106,.026,d-.077,barro,M.tile,false)
    if(j===n || !detalle)continue
    for(let i=0;i<=2*cuerpos;i++){
      const x=(i-cuerpos)*modulo
      const lado=i===0?.092:i===2*cuerpos?-.092:0
      m.box(x+lado,y+h*.461,d*.5,i%2?.144:.217,h-.144,d+.032,blanco,M.plaster)
      if(i===2*cuerpos)break
      terraza(m,x+modulo/2,y,d,modulo-.077,h-.209,(k+37*j+13*i)%787)
    }
  }
  for(let i=0;i<cuerpos;i++){
    const x=(i+.5-cuerpos*.5)*ancho
    const c=i%2?0xc7c8c0:0xc7957d
    m.box(x,techo+.031,-3.365,ancho-.383,.057,6.557,c,M.rooftop,false)
    m.box(x,techo+.551,-4.778,2.476,1.102,3.773,blanco,M.plaster,false)
    m.box(x,techo+1.131,-4.778,2.668,.079,3.98,c,M.rooftop,false)
    if(detalle){
      paño(m,x,techo+.697,-2.876,1.657,.359,0x4b5c61,M.window)
      for(const s of [-1,1])m.box(x+s*ancho*.5,techo+.172,-3.36,.127,.401,6.555,blanco,M.plaster)
    }
  }
}

// Solo se completan paños libres. Tanto las tiendas como los portales
// registrados mantienen el ancho y la posición asignados por el plano.
function entradas(m,w,y,h,frentes,detalle){
  let l=0
  for(const {l:r,r:fin} of [...frentes,{l:w,r:w}]){
    const ancho=r-l
    if(ancho>4.1){
      const n=Math.max(1,Math.floor(ancho/7.42)),a=ancho/n
      for(let j=0;j<n;j++){
        const x=l+(j+.5)*a-w*.5
        paño(m,x,(h+y)/2-.246,.035,a-.073,h-y+.48,arena,M.marble,[0,0,a/2,1.56])
        paño(m,x,y+1.336,.068,a*.618,2.805,azul,M.window)
        if(!detalle)continue
        for(const s of [-1,1]){
          m.box(x+s*.822,y+1.387,.105,.097,2.817,.11,blanco,M.metal)
          m.box(x+s*.094,y+1.189,.137,.032,.562,.076,0xcecdca,M.chrome)
          paño(m,x+s*(a*.309+.208),y+1.42,.09,.241,.413,0x939481,M.metal)
        }
        paño(m,x,y+1.257,.082,.046,2.639,blanco,M.metal)
        paño(m,x,y+2.189,.087,a*.618,.083,blanco,M.metal)
        m.box(x,y+2.793,.152,a*.651,.119,.242,blanco,M.marble)
      }
    }
    l=fin
  }
}

function palmeral(m,b,city,detalle,frente,tienda){
  const base=city.land.base(b.cx,b.cz),top=b.height
  const n=(b.levels||Math.round(top/3.2))-1
  const h=top/(n+1)+.363
  volumen(m,b,city,arena,({i,w,low,base:y,wall})=>{
    wall(-w/2,w/2,low,h)
    const k=Math.abs(b.seed+17*i),mat=i===frente?M.veranda:M.lime
    if(w>2.612){
      const l=-w*.5,r=w*.5,uv=elevationUV(mat,w,n,k)
      m.quad([l,h,0],[r,h,0],[r,top,0],[l,top,0],blanco,mat,uv,[0,0,1],[.782,.782,1,1])
      paño(m,0,y+1.171,.016,w,2.725,0xafa99c,M.shutter,[0,0,Math.ceil(w/4.7),1])
    }else wall(-w/2,w/2,h,top,blanco)
    if(i===frente){
      bandas(m,w,h,top,n,k,detalle)
      if(tienda){
        const [,,title,dibuja]=tienda
        m.at(pose(0,y,0,0),()=>dibuja(m,{title},Math.min(w-.149,12.075),h-y-.063,detalle))
      }else entradas(m,w,y,h,b.facades?.get(i)||[],detalle)
    }else if(detalle && w>3.517){
      for(let j=0;j<=n;j++)paño(m,0,h+(top-h)*j/n-.076,.014,w,.151,blanco,M.marble)
    }
  },top,0xc89682)
  for(const rows of b.facades?.values()||[])drawFronts(m,rows,city,base+top,base+h,detalle)
  return true
}

export function comerciosPalmeral(city){
  const real=city.survey
  if(real){
    personalizar(city,frentes)
    edificio(city,{nombre:'',real:[1530.185,1681.475,7],portalPropio:true,
      dibuja:(m,b,c,d,i)=>palmeral(m,b,c,d,i)})
  }else{
    // Los tres solares contiguos del plano aproximado dan a la avenida.
    // Junto a la parada queda un escaparate sin toldo.
    for(const [x,z,id] of [[1509.328,1620.334,1],[1524.482,1630.493,2],[1537.889,1643.045,0]]){
      edificio(city,{nombre:'',local:[x,z,3],portalPropio:true,
        dibuja:(m,b,c,d,i)=>palmeral(m,b,c,d,i,frentes[id])})
    }
  }
  vistaBarrio(city,'El Zapillo',{key:'Palmera',description:'La Palmera · Comercios de la avenida de Cabo de Gata',
    access:real?p(6.662,18.478):p(-33.813,-26.769),face:real?p(.52,.497):p(-38.12,-29.776),
    pitch:real?.116:.162,hour:14.563,aliases:['Panadería La Palmera','Bur-Pollo','Palmeral']})
}
