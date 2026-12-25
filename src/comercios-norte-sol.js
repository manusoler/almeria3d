import { M } from './mesh.js'
import { TAU } from './math.js'
import { letters } from './lettering.js'
import { edificio } from './fincas.js'
import { parcela, paño, volumen } from './levante-arquitectura.js'
import { ventana } from './ventanas.js'

const bronce=0x493b32,vidrio=0x5681a1,arena=0xdda888,fajon=0xd4b89d
const dorado=0xe7be71,luz=0xffedb5

// Los miradores van desde el forjado de planta baja hasta la azotea.
// En la fachada principal quedan entre ellos dos calles de huecos estrechos.
function mirador(m,x,w,y,h,plantas,detalle){
  const fondo=.694
  m.box(x,y+h/2,.339,w,h,.673,bronce,M.metal)
  for(let i=0;i<plantas;i++){
    const alto=h/plantas,v=y+alto*(i+.5)
    paño(m,x,v,fondo,w-.161,alto-.214,i%2?0x7294a3:vidrio,M.glass)
    if(!detalle)continue
    for(let j=1;j<=2;j++)m.box(x+w*(j/3-.5),v,fondo+.049,.081,alto,.113,bronce,M.metal)
    m.box(x,v+alto*.235,fondo+.042,w,.091,.088,bronce,M.metal)
    for(const s of [-1,1]){
      const u=x+s*(w/2+.011),a=v-alto*.45,b=v+alto*.45
      m.quad([u,a,.095],[u,a,.635],[u,b,.635],[u,b,.095],0x52626d,M.glass)
      m.box(u,v+alto*.235,.353,.054,.084,.625,bronce,M.metal)
    }
  }
  m.box(x,y-.039,.358,w+.086,.137,.79,bronce,M.metal)
}

function letrero(m,x,y,w,detalle){
  m.box(x,y,.379,w,.923,.844,bronce,M.metal)
  for(const s of [-1,1]){
    const h=w*.239
    letters(m,s<0?'HOTEL':'ALMERÍA',[x+s*h,y,.819],[1,0],h*1.723,.835,dorado)
  }
  m.ellipsoid(x,y,.839,.178,.178,.027,dorado,M.metal,10,3)
  if(detalle)for(let k=0;k<12;k++){
    const t=k*TAU/12
    const q=(a,r)=>[x+r*Math.cos(a),y+r*Math.sin(a),.857]
    m.tri(q(t-.143,.216),q(t,.373),q(t+.143,.216),dorado,M.metal)
  }
}

function acceso(m,u,y,w,detalle){
  paño(m,u,y+1.316,.064,w,3.257,bronce,M.marble)
  for(const s of [-1,1]){
    paño(m,u+s*w*.231,y+1.461,.091,w*.417,2.536,0x243b48,M.glass)
    m.box(u+s*.154,y+1.247,.182,.047,.635,.157,dorado,M.chrome)
  }
  m.box(u,y+2.896,.601,w+.368,.242,1.421,bronce,M.metal)
  m.box(u,y+3.038,1.242,w+.389,.524,.179,fajon,M.ashlar)
  letters(m,'SOL ALMERÍA',[u,y+3.057,1.346],[1,0],w+.186,.419,bronce)
  if(detalle)for(const s of [-1,1]){
    const x=u+s*(w*.5+.054)
    m.tube([x,y+2.132,.061],[x,y+2.809,1.277],.051,.051,bronce,M.metal,6)
    m.box(x,y+2.701,.599,.084,.028,.526,luz,M.lamp)
    m.post(x,y-.117,.187,.624,.143,0x874631,M.ashlar,8,.203)
    m.ellipsoid(x,y+.698,.177,.212,.274,.197,0x47632e,M.grass,7,4)
  }
}

function hotel(m,b,city,detalle,frontal){
  return volumen(m,b,city,arena,({i,w,low,base,wall})=>{
    wall()
    const h=b.height,rasante=base+3.42
    const frente=i===frontal,esquina=i===(city.survey?5:2)
    if(!frente && !esquina){
      for(let j=0;j<w/3-1;j++){
        const x=(j+.75)*3-w/2
        for(let y=4.514;y<h-1;y+=3.022)ventana(m,x,y,.048,1.118,1.417,fajon,vidrio,detalle,2,false)
      }
      return
    }
    paño(m,0,(low+rasante)/2,.022,w,rasante-low,0xc9967a,M.ashlar)
    const plantas=Math.max(2,Math.round((h-rasante)/3.12))
    for(let j=0;j<=plantas;j++)paño(m,0,rasante+(h-rasante)*j/plantas-.112,.028,w,.046,0xac775e)
    for(const s of [-1,1])m.box(s*(w/2-.133),h*.5,.04,.173,h,.159,fajon,M.marble)
    if(esquina){
      mirador(m,w*.178,Math.min(w*.497,4.36),rasante,h-rasante-.329,plantas,detalle)
      for(const s of [-1,1])ventana(m,s*w*.207,base+1.628,.049,1.454,1.544,fajon,vidrio,detalle)
      return
    }
    const alto=h-rasante-.169
    for(const [j,x] of [-.369,-.081,.333].entries()){
      mirador(m,x*w,w*(j===2?.19:.204),rasante,alto,plantas,detalle)
      ventana(m,x*w,base+1.676,.069,w*.137,1.611,bronce,vidrio,detalle,3,true)
    }
    for(let j=0;j<plantas;j++){
      const y=rasante+alto*(j+.5)/plantas
      for(const x of [-.221,.199])ventana(m,w*x,y,.032,.615,.736,fajon,0x322c29,detalle,1,false)
      ventana(m,w*.096,y,.028,1.13,1.993,fajon,vidrio,detalle,2,false)
    }
    letrero(m,-w*.22,h-.417,w*.513,detalle)
    acceso(m,-w*.222,base,w*.101,detalle)
    paño(m,w*.143,base+1.26,.067,2.47,2.883,bronce,M.ashlar)
    paño(m,w*.143,base+1.373,.101,2.223,2.419,0x3c5056,M.glass)
    letters(m,'HOTEL',[w*.143,base+3.038,.077],[1,0],2.642,.53,bronce)
    if(detalle){
      const u=-w*.486
      m.box(u,rasante+2.488,.603,.234,4.537,.96,bronce,M.metal)
      for(let j=0;j<5;j++)for(const s of [-1,1]){
        letters(m,'HOTEL'[j],[u+.132*s,rasante+4.137-j*.851,.61],[0,-s],.752,.881,luz,null,M.backlit)
      }
      for(let j=0;j<3;j++){
        const x=w*.094+j*.729
        m.tube([x,rasante+.423,.022],[x,rasante+2.378,1.137],.028,.028,bronce,M.metal,6)
        const y=rasante+1.46,c=[0x4a645f,0x98292e,0x244e8a][j]
        m.quad([x-.357,y-.203,.892],[x+.09,y,.792],[x+.04,y+.933,1.132],[x-.446,y+.676,1.192],c,M.cloth)
      }
    }
  })
}

// El acceso del hotel coincide con el local ya registrado. Conservamos
// la puerta del buscador, la silueta de las alas y la altura de cada cuerpo.
export function hotelSol(city){
  const b=edificio(city,{nombre:'Hotel Sol Almería',real:[1016.17,-431.31,6],local:[1013.4,-416.03,3],
    portalPropio:true,dibuja:hotel})
  if(city.survey)for(const [x,z] of [[1013.21,-438.61],[1014.55,-436],[1014.7,-426.03]]){
    const ala=parcela(city,x,z,'Hotel Sol Almería')
    if(ala)ala.modelo=(m,b,city)=>volumen(m,b,city,arena,({wall})=>wall())
  }
  return b
}
