import { escaleraStella } from './escalera-stella.js'
import { pisosSobre } from './fincas.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { along, offset, pose } from './math.js'
import { M } from './mesh.js'
import { bars } from './precinct.js'
import { ventana } from './ventanas.js'

const cal=0xf5f2e9,verde=0x304842,metal=0x9ca49a,gris=0x555451,vidrio=0x42545b

function cancela(m,x,y,w,detalle){
  paño(m,x,y+1.147,.052,w,2.797,verde,M.metal)
  paño(m,x,y+1.237,.072,w-.192,2.345,vidrio,M.window)
  if(detalle){
    m.at(pose(x,0,0,0),()=>bars(m,w-.181,.093,y+.056,2.384,verde))
    m.box(x,y+1.24,.148,.073,2.489,.106,verde,M.metal)
    m.box(x+.116,y+1.064,.205,.048,.566,.097,metal,M.chrome)
  }
  m.box(x,y+2.599,.354,w+.442,.149,.813,cal,M.marble)
}

function corredor(m,w,y,h,detalle,escala){
  const n=Math.max(2,Math.round(w/4.61)),d=w/n
  for(let j=0;j<n;j++){
    const x=(j+.5-n/2)*d
    if(j===1 || j===n-1)cancela(m,x,y,1.825,detalle)
    else ventana(m,x,y+1.84,.041,1.762,1.104,verde,vidrio,detalle,3)
  }
  m.box(0,h-.176,.181,w,.296,.443,verde,M.metal)
  if(!escala)return
  escala(m,detalle)
  // El último rellano interrumpe el antepecho de la terraza.
  const a=10.962-w/2
  m.box(a,h+.404,0,21.924,.813,.176,verde,M.metal)
  paño(m,a,h+.406,.096,21.924,.766,0x596968,M.glass)
  m.box(a,h+.894,0,21.924,.081,.224,metal,M.metal)
  m.box(w/2-2.434,h+.494,0,4.868,.951,.172,verde,M.metal)
  if(detalle)for(let k=0;k<11;k++)m.box(.961+k*2-w/2,h+.429,.112,.066,.949,.094,verde,M.metal)
}

function piso(m,b,city,detalle){
  const h=b.height,y=b.minHeight
  return volumen(m,b,city,cal,({i,w,wall})=>{
    wall()
    m.box(0,h-.149,.131,w,.287,.291,0xc0c1b6,M.marble)
    const n=Math.max(2,Math.ceil(w/4.383)),d=w/n
    for(let j=0;j<n;j++){
      const x=d*(j+.5-n/2)
      if(i===0){
        if(j===n-1)cancela(m,x,y,2.069,detalle)
        else ventana(m,x,y+1.695,.055,d-.092,2.172,verde,vidrio,detalle,4,true)
      }else if(i===4 || i===1){
        ventana(m,x,h-1.026,.047,d*.64,1.024,metal,vidrio,detalle,3)
        if(detalle)m.box(x,y+.885,.092,d*.64,.112,.225,gris,M.metal)
      }
    }
    if(i===0){
      m.box(0,h-.267,1.935,w+.579,.264,4.111,cal,M.marble)
      m.box(0,h-.161,3.951,w+.591,.414,.178,metal,M.metal)
      for(let j=0;j<=n;j++)
        m.box(d*(j-n/2),y+(h-y)/2,3.416,.119,h-y,.127,verde,M.metal)
    }
  },h,0x807d75)
}

// El gimnasio ocupa el fondo del recinto. La galería baja dobla
// por el lateral, delante del cuerpo de dos alturas.
export function pabellonStella(city,b,ala){
  if(ala && contorno(ala).length===4){
    ala.height=3.625
    ala.levels=1
    ala.modelo=(m,b,city,detalle)=>volumen(m,b,city,cal,({wall,w,base,low,i})=>{
      wall()
      paño(m,0,(low+1.1)/2,.022,w,1.1-low,gris,M.ashlar)
      if(i===0)corredor(m,w,base,b.height,detalle)
    },b.height,0xbeb9af)
  }
  if(!b)return
  const p=contorno(b)
  if(p.length!==5 || Math.abs(frente(p,3).w-31.211)>.14)return
  const giro=frente(p,3).yaw,q=(u,v)=>offset(p[3],u,v,giro)
  const h=3.862
  b.levels=1
  b.height=h
  const escala=escaleraStella(city,b,3,7.953,0,h,1)
  b.modelo=(m,b,city,detalle)=>volumen(m,b,city,cal,({i,w,base,low,wall})=>{
    wall()
    paño(m,0,(low+.541)/2,.023,w,.541-low,gris,M.ashlar)
    if(i===3 || i===4)corredor(m,w,base,h,detalle,i===3?escala:null)
    else if(i===2){
      cancela(m,3.322,base,3.887,detalle)
      for(const x of [-6.684,-3.717,-.75])
        ventana(m,x,base+2.223,.044,1.747,.876,metal,vidrio,detalle,3)
    }
    m.box(0,h-.058,.101,w,.095,.257,metal,M.metal)
  },h,0xb56655)
  const planta=pisosSobre(city,b,[q(0,-3.679),q(26.173,-3.514),along(p[0],p[1],.391),p[1],p[2]],1,4.621)
  planta.modelo=piso
}
