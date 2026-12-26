import { M } from './mesh.js'
import { offset, pose } from './math.js'
import { cafePair, parasol, table } from './merenderos.js'
import { freeTable } from './terraza.js'

export function barril(m,x,z,roble,laton){
  m.loft([[-.177,.262,.262,x,z],[.547,.351,.351,x,z],
    [1.026,.294,.294,x,z]],roble,M.iroko,14)
  for(const y of [.23,.403,.827])m.post(x,y,z,.044,.349,0x484644,M.metal,14)
  m.post(x,1.025,z,.059,.389,laton,M.iroko,14)
}

// Las dos sillas se abordan desde la acera, por el lado opuesto al
// mástil. Cada mesa se nivela por separado en las calles en pendiente.
export function mesaCalle({city,m,p,h,y,a,prop,rect},u,v,ang,i,abierta=true,lona=0xefe3cb,altura=.137){
  const cota=h(u,v)+altura,toldo=abierta===null
  m.at(pose(u,cota,v,ang),()=>{
    m.box(0,-.116,0,1.513,.232,2.214,toldo?0xcbd1d7:0xcdab98,M.tile)
    if(toldo){
      table(m,lona,0,1,0x362a27)
      m.box(.273,.859,0,.127,.144,.163,0xe9e0ca,M.plaster)
      return
    }
    table(m,0x535748,0,2)
    if(abierta)parasol(m,.724,0,0,1.621,3.151,lona)
    else{
      m.post(.724,-.046,0,3.219,.046,0x424441,M.metal,7)
      m.post(.724,.846,0,2.239,.261,lona,M.cloth,9,.087)
      m.post(.724,1.894,0,.123,.192,0xa48e73,M.cloth,9)
    }
  })
  city.addStep(...p(u,v),1.513,2.214,a+ang,y+cota)
  rect(u,v,.965,2.042,i%2?1.57:1.04,ang)
  if(!toldo)prop(...offset([u,v],.724,0,ang),.067,3.081)
  if(i%2)cafePair(city,p(u,v),y+cota,a+ang,1+i%5,1.118*i)
  else freeTable(city,p(u,v),y+cota,a+ang)
}
