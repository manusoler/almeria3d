import { M, Mesh } from './mesh.js'
import { distantHead } from './rostros.js'
import { fabric } from './ropa.js'

// One lighter set per outfit, with the same pivots as the close model.
// Keeping the joints means runners and riders retain their actual poses
// when they cross the distance threshold.
export function lightRig(near,renderer){
  const mesh=fn=>{const m=new Mesh(256);fn(m);return renderer.upload(m)}
  const look={...near.look,detail:false}
  const {skin,hair,portrait,half,waist,shirt,trousers,long,shoes,cloth,kit}=look
  const white=0xf5f2ee
  const head=mesh(m=>distantHead(m,portrait,skin,hair))
  const chest=mesh(m=>{
    const pattern=kit?[4,i=>i%2?white:shirt]:[4,shirt]
    fabric(m,[[-.064,.179,.119],[.007,.187,.134],[.169,waist,.119],
      [.358,half,.14,0,-.013],[.462,half,.117],[.532,.115,.074]],kit?9:4,look.print||pattern,pattern)
    m.loft([[-.129,.134,.069],[-.062,.17,.121],[.022,.162,.109]],trousers,M.cloth,7)
    m.post(0,.485,0,.172,.061,skin,M.skin,7)
  })
  const upper=mesh(m=>{
    if(kit){
      m.post(0,-.49,0,.24,.062,skin,M.skin,7,.077)
      fabric(m,[[-.27,.087,.098],[-.189,.081,.099],[.024,.096,.107]],3,cloth)
    }else fabric(m,[[-.489,.054,.058],[-.411,.071,.074],[-.189,.081,.099],[.024,.096,.107]],3,cloth)
  })
  const shin=mesh(m=>{
    if(kit){
      m.post(0,-.445,0,.322,.054,white,M.cloth,7,.067)
      m.post(0,-.124,0,.164,.065,skin,M.skin,7,.058)
    }else fabric(m,[[-.445,.061,.066],[-.248,.067,.068],[-.094,.071,.079],[.04,.061,.067]],3,cloth)
  })
  const foot=mesh(m=>{
    m.loft([[-.087,.058,.143,0,-.062],[-.052,.059,.145,0,-.063],
      [-.011,.052,.122,0,-.044],[.048,.042,.053]],shoes,M.cloth,8)
  })
  const arm=mesh(m=>{
    m.loft([[long?-.334:-.201,.066,.071],[-.071,.081,.089],[.015,.071,.077],[.066,.041,.045]],shirt,M.cloth,7)
    if(!long)m.post(0,-.322,0,.145,.05,skin,M.skin,6,.053)
  })
  const gripArm=mesh(m=>m.loft([[-.268,.038,.036],[-.108,.059,.062],[.036,.052,.053]],
    long?shirt:skin,long?M.cloth:M.skin,6))
  const hand=mesh(m=>m.loft([[-.161,.014,.026,-.012],[-.084,.028,.043],[.012,.025,.031]],skin,M.skin,6))
  const grip=mesh(m=>m.ellipsoid(0,.018,0,.046,.039,.049,skin,M.skin,6,4))
  const hands=[hand,hand]
  return {chest,head:{basic:head,animated:()=>head},upper,shin,foot,arm,gripArm,grips:[grip,grip],
    hands:{loose:hands,fist:hands,open:hands,point:hands},look,shoulder:near.shoulder}
}
