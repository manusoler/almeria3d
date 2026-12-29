import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'

const antracita=0x202126,crema=0xe0cebb,roble=0x9e5e43,oro=0xfed27d
const vidrio=0x344953,gris=0x8c949b

// En la fachada oscura, el acceso queda entre dos pilastras de
// granito. Las letras doradas se reflejan sobre el vidrio del dintel.
export function churreriaAbril(m,t,w,h,detalle){
  const n=3,d=w/n,centro=.074
  paño(m,0,h*.5-.243,.037,w,h+.507,gris,M.granito,[0,0,w/3,h/3])
  for(let i=-1;i<=1;i++){
    const u=i*d,lado=i!==0
    m.box(u,h*.44,.114,d-.23,h*.956,.141,antracita,M.metal)
    if(lado){
      paño(m,u,h*.397,.201,d-.482,h*.657,vidrio,M.window)
      m.box(u,h*.763,.24,d-.233,.324,.164,antracita,M.metal)
      if(!detalle)continue
      m.box(u,h*.401,.218,.048,h*.67,.049,antracita,M.metal)
      m.box(u,.184,.236,d-.246,.428,.14,antracita,M.granito)
      paño(m,u,h*.529,.249,1.27,.426,antracita,M.iroko)
      letters(m,i<0?'CAFÉ':'CHURROS',[u,h*.531,.262],[1,0],1.22,.264,oro)
      continue
    }
    const dintel=h*.735
    paño(m,centro,h*.832,.222,d-.342,h*.206,vidrio,M.window)
    for(const s of [-1,1]){
      const x=centro+s*d*.183
      paño(m,x,dintel/2,.213,d*.337,dintel,0x243132,M.window)
      if(detalle){
        m.box(centro+s*d*.377,dintel*.48,.194,d*.08,dintel,.238,roble,M.iroko)
        m.box(centro+s*.099,1.172,.274,.039,.693,.076,gris,M.metal)
      }
    }
    m.box(0,dintel,.281,d-.319,.144,.276,antracita,M.metal)
    if(detalle)letters(m,'LA CHURRERÍA',[.051,h*.821,.259],[1,0],d-.269,.684,0x513627)
    letters(m,'LA CHURRERÍA',[.024,h*.835,.342],[1,0],d-.264,.682,oro)
  }
  for(const s of [-1,1]){
    const u=s*d*.508
    m.box(u,h*.49,.168,.477,h*1.024,.34,crema,M.granito)
    m.box(u,.292,.176,.487,.792,.359,antracita,M.granito)
    if(s<0)letters(m,t.number,[u,2.127,.351],[1,0],.321,.232,antracita)
  }
  return true
}
