import { M } from './mesh.js'
import { pose } from './math.js'
import { distantHead } from './rostros.js'

// Fixed seated passengers use the same metre scale as the moving people
// in the aisle. Keep the centre clear for the player and the ticket reader.
export function seated(m,x,y,z,id){
  const skin=[0xc08c68,0x966347,0xdb9f80,0xe9b38b,0xb67c63][id%5]
  const hair=[0x302525,0x16161b,0x523424,0xafa8a1,0x624431][id%5]
  const top=[0x7288a3,0x375469,0xc3894b,0x655a7d,0xc3b7a3,0x4c755c,0x995361][id%7]
  const jeans=id%2?0x253147:0x363841
  const headX=x+Math.sin(id)*.029,front=z-.062
  m.ellipsoid(x,y+.153,z,.17,.159,.119,jeans,M.cloth,8,4)
  m.ellipsoid(x,y+.381,z-.006,.188,.301,.127,top,M.cloth,8,6)
  m.tube([x,y+.534,z],[headX,y+.673,z-.026],.063,.055,skin,M.cloth,7)
  const portrait=1+id%9
  m.at(pose(headX,y+.642,z-.046,.173*Math.sin(id),id%3===1?-.394:-.055),
    ()=>distantHead(m,portrait,skin,hair))
  for(const s of [-1,1]){
    const hip=[x+.084*s,y+.112,front],knee=[x+.098*s,y+.079,z-.361]
    const ankle=[knee[0],y-.287,z-.313]
    const shoulder=[x+.156*s,y+.506,z]
    const elbow=[x+.22*s,y+.263,z-.076],wrist=[x+.093*s,y+.194,z-.263]
    m.tube(hip,knee,.091,.081,jeans,M.cloth,7)
    m.tube(knee,ankle,.079,.049,jeans,M.cloth,7)
    m.ellipsoid(ankle[0],y-.327,z-.367,.063,.062,.131,0x272326,M.rubber,7,5)
    m.tube(shoulder,elbow,.083,.052,top,M.cloth,7)
    m.tube(elbow,wrist,.051,.035,id%3===1?top:skin,M.cloth,6)
    m.ellipsoid(...wrist,.054,.042,.063,skin,M.cloth,7,4)
  }
  if(id%3===1)m.box(x,y+.211,z-.271,.069,.023,.145,0x212433,M.glass)
}
