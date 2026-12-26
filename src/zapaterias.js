import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'

const suela=0x342b26,claro=0xfff4dd
const cueros=[0x4c3233,0xce9661,0x353538,0xbba685,0x793741,0x544b3d,0x9a6d54]

// Pares de exposición de perfil. La puntera, la caña y el tacón
// tienen su propia silueta incluso al mirar de lado por la vitrina.
export function calzado(m,x,y,k){
  const c=cueros[k%cueros.length]
  m.at(pose(x,y,.173,k%2?.28:-.168),()=>{
    if(k%3===0){
      m.box(-.111,.047,0,.033,.098,.064,suela,M.leather)
      m.tube([-.112,.089,0],[.059,.024,0],.039,.021,c,M.leather,5)
      m.ellipsoid(.081,.036,0,.099,.037,.063,c,M.leather,6,3)
      m.ellipsoid(-.105,.113,0,.059,.047,.046,c,M.leather,6,3)
    }else{
      m.ellipsoid(0,.026,0,.169,.026,.067,suela,M.rubber,7,3)
      m.ellipsoid(0,.066,0,.156,.054,.072,c,M.leather,7,4)
      m.loft([[.07,.103,.071,-.056],[.161,.064,.053,-.074],
        [k%5?.172:.281,.061,.047,-.08]],c,M.leather,7)
      m.ellipsoid(-.08,k%5?.171:.281,0,.053,.011,.043,suela,M.leather,6,3)
    }
  })
}

export function zapateria(m,t,w,h,detalle){
  const puerta=Math.min(1.954,w*.366),d=(w-puerta-.45)/2,alto=h-.802
  const cartel=t.colorRotulo??0x422f28
  paño(m,0,h/2-.38,.02,w,h+.76,0x80614e,M.iroko)
  m.box(0,h-.406,.135,w,.786,.3,cartel,M.metal)
  letters(m,t.title,[0,h-.403,.302],[1,0],w-.437,.699,claro,null,M.backlit)
  paño(m,0,alto/2,.082,puerta,alto,0x384546,M.glass)
  for(const s of [-1,1]){
    const x=s*(puerta+d+.14)/2
    paño(m,x,alto/2,.057,d,alto,0xbcb09d,M.marble,[0,0,d*.5,alto*.5])
    m.box(x,.143,.151,d,.287,.291,0x6a5246,M.iroko)
    if(!detalle)continue
    for(const k of [-1,1])m.box(x+k*d/2,alto/2,.151,.079,alto,.283,cartel,M.metal)
    m.box(.104*s,1.116,.143,.052,.658,.112,0xb59867,M.chrome)
    const n=Math.max(1,Math.min(6,Math.floor(d/.443)))
    for(let i=0;i<3;i++){
      const y=.469+i*(alto-.892)*.323
      m.box(x,y,.198,d-.083,.051,.23,claro,M.marble)
      paño(m,x,y-.029,.31,d-.118,.014,claro,M.lamp)
      for(let k=0;k<n;k++)calzado(m,x+(k+.5-n/2)*(d-.104)/n,y+.03,k+5*i+2+s)
    }
    m.box(x,alto-.053,.168,d-.136,.061,.239,claro,M.lamp)
  }
  return true
}
