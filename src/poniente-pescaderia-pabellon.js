import { M, tint } from './mesh.js'
import { offset } from './math.js'
import { edificio } from './fincas.js'
import { contorno, volumen } from './levante-arquitectura.js'
import { panel } from './viviendas.js'
import { letrero } from './zapillo-barrio-escaparates.js'
import { vistaBarrio } from './vistas-barrio.js'

const crema=0xffedc4,cal=0xf5f2e8,hierro=0x303b40,arena=0xdbc590
const p=(u,v)=>offset([-1232,119.88],u,v,.297)

function placa(m,x,y){
  m.box(x,y,.124,3.288,.872,.068,0x236155,M.metal)
  panel(m,x,y-.411,.169,3.223,.82,cal)
  letrero(m,'PLAZA',x,y+.193,.184,1.04,.271,0x1b5b4b)
  letrero(m,'DE LOS PESCADORES',x,y-.122,.184,3.029,.302,0x1b5b4b)
}

function escudo(m,x,y,c){
  panel(m,x,y-.162,1.292,.406,.423,c,M.metal)
  m.tri([x-.203,y-.161,1.292],[x,y-.321,1.292],[x+.203,y-.161,1.292],c,M.metal)
  panel(m,x,y-.161,1.304,.063,.425,cal)
  panel(m,x,y+.019,1.305,.406,.069,cal)
  panel(m,x,y+.271,1.302,.442,.075,0xd18c28)
}

function acceso(m,w,y,h,detalle){
  const vano=Math.min(5.41,w*.438),luz=Math.min(2.85,h-.86)
  panel(m,0,y-.188,.082,vano,luz+.304,0xa0885a,M.plaster)
  for(const s of [-1,1]){
    panel(m,s*.628,y-.138,.112,1.214,2.629,0x283336,M.window)
    if(detalle)panel(m,s*.628,y,.133,1.21,2.465,hierro,M.rail,[0,0,1.21,1])
    m.box(s*vano*.496,y+luz*.5-.087,.124,.237,luz+.441,.33,arena,M.ashlar)
    const u=s*vano*.821
    panel(m,u,y+1.138,.061,vano*.442,1.245,0x344354,M.glass)
    m.box(u,y+1.042,.104,vano*.459,.131,.218,crema,M.ashlar)
    if(detalle)for(let k=0;k<8;k++)panel(m,u,y+1.182+k*.16,.088,vano*.443,.045,hierro,M.metal)
  }
  m.box(0,y+luz+.052,.616,vano+.277,.231,1.277,arena,M.plaster)
  m.box(0,y+luz+.635,1.144,vano+.286,1.165,.245,crema,M.plaster)
  if(detalle){
    m.box(0,y+luz+1.241,1.144,vano+.358,.075,.297,cal,M.ashlar)
    for(const s of [-1,1])escudo(m,s*vano*.439,y+luz+.562,s<0?0xaf4640:0xc16e47)
  }
  letrero(m,'PABELLÓN MUNICIPAL',0,y+luz+.802,1.298,vano*.751,.352,0xad5726)
  letrero(m,'DE PESCADERÍA',0,y+luz+.395,1.298,vano*.632,.37,0xad5726)
}

function cubierta(m,b,y,detalle){
  const pts=contorno(b)
  const borde=pts.map(([x,z])=>[x,y+b.alero,z])
  const eje=pts.map((_,i)=>{
    const [x,z]=p(i<2?-14.491:i<4?-49.462:i<7?-54.38:-38.628,-8.512)
    return [x,y+b.height,z]
  })
  for(let i=0;i<pts.length;i++){
    const j=(i+1)%pts.length
    const a=borde[i],c=borde[j],u=eje[i],v=eje[j]
    if(u[0]===v[0])m.tri(a,c,u,cal,M.siding)
    else m.quad(a,c,v,u,i%2?cal:0xd9d8cd,M.siding,[0,0,8,7])
    if(detalle)m.tube(a,c,.133,.133,0xd7d3c8,M.metal,6,false)
  }
}

function pabellon(m,b,city,detalle,frente){
  const h=b.alero??b.height
  volumen(m,b,city,cal,({i,x,z,w,yaw,low,base,wall})=>{
    const puerta=i===frente
    if(puerta)panel(m,0,low,0,w,h-low,crema,M.porcelain,[0,0,w/.577,(h-low)/.337])
    else wall(-w/2,w/2,low,h,cal,M.siding)
    panel(m,0,low,.029,w,base+.706-low,puerta?arena:0xbdb9b2,M.ashlar)
    if(puerta){
      acceso(m,w,base,h-base,detalle)
      return
    }
    if(w<4.892)return
    const n=Math.max(2,Math.ceil(w/4.731)),paso=w/n
    for(let j=0;j<n;j++){
      const u=paso*(j+.5-n*.5)
      const suelo=city.land.base(...offset([x,z],u,0,yaw))-city.land.base(b.cx,b.cz)
      if(i!==0 && h-suelo>3.751){
        panel(m,u,h-1.771,.054,paso-.486,1.18,hierro,M.metal)
        panel(m,u,h-1.714,.073,paso-.617,1.062,0x839d9f,M.window)
        if(detalle)for(const s of [-1,0,1])panel(m,u+s*paso*.223,h-1.714,.089,.056,1.062,cal)
      }
      if(detalle){
        m.box(u-paso*.5+.053,(low+h)*.5,.031,.103,h-low,.14,tint(cal,.892),M.metal)
        if(city.survey && i===0 && j%2===1){
          const y=h-.687
          m.tube([u,y-.277,0],[u,y,.436],.037,.037,hierro,M.metal,6)
          m.post(u,y-.171,.436,.142,.199,hierro,M.metal,8,.077)
          m.post(u,y-.214,.436,.053,.163,0xffedb5,M.lamp,8)
        }
      }
    }
    if(city.survey && i===0)placa(m,-7.527,base+2.331)
  },h,cal)
  if(b.alero) cubierta(m,b,city.land.base(b.cx,b.cz),detalle)
  return true
}

export function pabellonMunicipal(city){
  const b=edificio(city,{nombre:'',real:[-1260.385,103.825,5],local:[-1269.033,82.361,3],dibuja:pabellon})
  if(!b)return
  const real=city.survey
  if(real)b.alero=b.height-.676
  vistaBarrio(city,'Pescadería',{key:'Pabellon',description:'Pabellón municipal de Pescadería',
    access:real?p(-65.692,3.783):p(-34.038,-20.711),face:real?p(-63.008,-3.306):p(-38.244,-26.886),
    pitch:real?-.154:-.217,hour:15.763,
    carAccess:real?p(-66.925,-15.483):p(-11.336,-12.207)})
}
