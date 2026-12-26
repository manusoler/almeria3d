import { nivelBocacalle } from './ejes-centro.js'
import { M } from './mesh.js'
import { nivelPaseo } from './paseo.js'

// Bandas de granito de la calle comercial. Se cortan en la propia
// malla para que la cenefa siga la pendiente sin parpadear a distancia.
const granito=0xbfd9ff,gris=0x839bb5,oscuro=0x637789
export function losasReyes(e,start,end,detail,plane){
  const a=Math.max(start,e.inicio||0),b=Math.min(end,e.len-(e.fin||0))
  if(a>=b)return
  const w=e.plataforma||e.anden,nivel=e.bocacalleReyes?nivelBocacalle:nivelPaseo
  const losa=(u,v,d,f,color,adoquin=false)=>{
    d=Math.max(d,a)
    f=Math.min(f,b)
    if(f-d<=.0001)return
    if(adoquin)plane(u,v,d,f,nivel,color,M.buffBrick,1.61,null,[u/1.76,f/3.731,v/1.76,d/3.731])
    else plane(u,v,d,f,nivel,color,M.tile,3.8,null,[u/3.6,f/2.54,v/3.6,d/2.54])
  }
  if(!detail){
    const n=Math.ceil((b-a)/9)
    for(let i=0;i<n;i++)losa(-w,w,a+(b-a)*i/n,a+(b-a)*(i+1)/n,granito)
    return
  }
  // Mitad de la cuadrícula en cada paño contiguo. Comparten la
  // bisectriz, incluso en el cambio de dirección junto a Méndez Núñez.
  const cruce=(fin,remate)=>{
    const banda=(x,y,d,f,color)=>fin?losa(x,y,e.len-f,e.len-d,color):losa(x,y,d,f,color)
    const paso=1.148
    banda(-w,w,0,.082,oscuro)
    for(let j=0;j<2;j++){
      const d=j*paso+.082,f=(j+1)*paso-.082
      for(let i=-2;i<2;i++){
        banda(i*paso-.082,i*paso+.082,d,f,oscuro)
        banda(i*paso+.082,(i+1)*paso-.082,d,f,granito)
      }
      const l=paso*2
      banda(l-.082,l+.082,d,f,oscuro)
      banda(-w,-l-.082,d,f,granito)
      banda(l+.082,w,d,f,granito)
      banda(-w,w,f,f+.164,oscuro)
    }
    const l=2*paso+.082
    if(!remate)return l
    banda(-w,w,l,l+.609,granito)
    banda(-w,w,l+.609,l+.934,oscuro)
    return l+.934
  }
  const cuadricula=e.reyes && e.len>9
  const inicio=cuadricula && e.cutStart!=null?cruce(false,e.mendez===1):e.inicio||0
  const fin=e.len-(cuadricula && e.cutEnd!=null?cruce(true,e.mendez===-1):e.fin||0)
  // El despiece sigue el tramo completo aunque se dibuje en dos teselas.
  const n=Math.ceil((fin-inicio)/3.261)
  for(let i=0;i<n;i++){
    const d=inicio+(fin-inicio)*i/n,f=inicio+(fin-inicio)*(i+1)/n
    // En el tramo del Educador los adoquines grises alternan junta
    // entre las dos bandas oscuras, sin travesaños de granito.
    if(e.entradaMendez)losa(-1.342,1.342,d,f,0xb7b6b9,true)
    else{
      const l=i?d+.108:d
      if(i)losa(-1.342,1.342,d,l,0x98b5ce)
      losa(-1.342,1.342,l,f,granito)
    }
    for(const s of [-1,1]){
      const lado=(x,y,c)=>s<0?losa(-y,-x,d,f,c):losa(x,y,d,f,c)
      lado(1.342,1.589,gris)
      lado(1.589,w,0xc9dfff)
    }
  }
}
