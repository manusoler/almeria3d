import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'

const crema=0xf5ebd8,gris=0x5b575a,rojo=0xb51b3e,aluminio=0xdddbce

// La S vuelve por encima de las demás letras. Los trazos se ensanchan
// en las bajadas, como en la cursiva del rótulo de la plaza.
const a=[[.66,.47],[.57,.58],[.39,.59],[.21,.48],[.08,.23],[.08,.08],[.17,.02],[.32,.05],[.53,.26],[.71,.62],[.55,.14],[.58,.04],[.7,.06],[.88,.21]]
const rotulo=[
  [0,[[.54,.6],[.39,.47],[.33,.23],[.39,.08],[.54,.02],[.76,.05],[.92,.17],[.95,.36],[.8,.72],[.79,.93],[.88,1.08],[1.04,1.12],[1.19,1],[1.36,.96],[1.73,.98],[3.3,1.23],[4.16,1.27],[4.65,1.19],[4.84,1.07]]],
  [1,a],
  [1.731,[[0,.047],[.204,.591],[.233,.548],[.136,.23],[.453,.543],[.61,.604],[.691,.523],[.55,.141],[.594,.046],[.736,.082],[.91,.235]]],
  [2.508,a],[2.508,[[.59,.257],[.91,1.104]]],
  [3.268,[[0,.049],[.182,.581],[.217,.566],[.135,.257],[.413,.519],[.608,.619],[.575,.433]]],
  [3.821,a]
]
function firma(m,x,y,w,h){
  const p=(u,v)=>[x+(u-2.552)*w/4.55,y+(v-.602)*h,.189]
  for(const [origen,trazo] of rotulo){
    for(let i=1;i<trazo.length;i++){
      const q=trazo[i-1],s=trazo[i],a=p(q[0]+origen,q[1]),b=p(s[0]+origen,s[1])
      const u=b[0]-a[0],v=b[1]-a[1],d=Math.hypot(u,v)
      const r=h*(.029+.052*Math.abs(v/d))/d,t=h*.023/d
      const borde=(l,c,k)=>[l[0]+c*v*r+k*u*t,l[1]-c*u*r+k*v*t,l[2]]
      m.quad(borde(a,1,-1),borde(b,1,1),borde(b,-1,1),borde(a,-1,-1),rojo,M.plain)
    }
  }
}

function aire(m,x,y,detalle){
  m.box(x,y,.328,.714,.603,.459,0xddd4c6,M.metal)
  if(!detalle)return
  m.tube([x-.056,y,.551],[x-.056,y,.572],.246,.246,0x3f3d37,M.metal,14)
  for(let i=-3;i<=3;i++)m.box(x-.056,y+i*.061,.583,.45-Math.abs(i)*.047,.015,.021,aluminio,M.metal)
  for(const s of [-1,1])m.box(x+s*.258,y-.331,.296,.052,.054,.525,gris,M.metal)
}

export function cafeSandra(m,t,w,h,detalle){
  const y=Math.min(h-.844,2.351)
  paño(m,0,h/2-.353,.049,w,h+.709,0xead6bb,M.marble,[0,0,w/2.037,h/2.421])
  for(const [u,d,c] of [[-.306,.251,.737],[.182,.316,.456]]){
    const x=u*w,a=d*w
    paño(m,x,(c+y)/2,.087,a+.224,y-c+.291,gris,M.granito)
    paño(m,x,(c+y)/2,.126,a,y-c,0xe4e4de,M.services,[.423,.501,.749,.736])
    if(detalle){
      for(const s of [-1,1]){
        m.box(x+s*a*.497,(c+y)/2,.137,.041,y-c,.038,aluminio,M.metal)
        m.box(x,(c+y+s*(y-c))/2,.136,a,.043,.039,aluminio,M.metal)
      }
      m.box(x,c-.08,.118,a+.247,.068,.177,gris,M.granito)
    }
  }
  const puerta=.055*w
  paño(m,puerta,y/2-.132,.14,1.227,y+.264,gris,M.granito)
  paño(m,puerta,y/2-.183,.153,1.071,y+.148,0x35373a,M.window)
  m.box(puerta+.455,y*.462,.228,.042,.474,.048,crema,M.metal)
  const alto=Math.min(.655,(h-y)*.57)
  letters(m,'CAFÉ-BAR',[-.083*w,y+.465,.176],[1,0],w*.272,.473,rojo)
  firma(m,.198*w,y+.496,.275*w,alto)
  if(!detalle)return true
  letters(m,'DESAYUNOS',[-.301*w,y+.424,.153],[1,0],1.454,.204,0x3a3330)
  for(const k of [-.169,.375])m.box(k*w,y*.523,.076,.039,y*1.042,.037,0xb19d83,M.marble)
  m.box(.405*w,.448,.17,.673,.711,.155,aluminio,M.metal)
  for(let i=0;i<6;i++)paño(m,.405*w,.274+i*.068,.257,.541,.026,gris)
  if(h-y>1.376){
    paño(m,0,h-.297,.117,w*.779,.594,0x403431,M.shutter)
    for(const k of [-.274,-.173,.331])aire(m,w*k,h-.305,true)
  }
  return true
}

export function marMar(m,t,w,h,detalle){
  const alto=Math.min(h-.741,2.499),ancho=w*.799
  paño(m,0,h/2-.411,.053,w,h+.833,0xc0e1e0)
  paño(m,0,alto*.5-.236,.085,ancho,alto+.472,0x373d42,M.shutter)
  paño(m,0,alto+.339,.14,ancho,.653,aluminio,M.metal)
  letters(m,'MAR-MAR',[.088,alto+.368,.157],[1,0],ancho*.727,.514,0x285e65)
  if(detalle){
    const n=13,paso=ancho/n
    for(let i=0;i<n;i++){
      const x=(i-n*.5)*paso
      m.box(x,alto*.5-.07,.165,.032,alto+.132,.032,crema,M.metal)
      for(let j=0;j<3;j++){
        const a=alto*(j+.055)/3,b=alto*(j+.948)/3
        for(const s of [-1,1])m.at(pose(x+paso*.5,(a+b)*.5,.161,0,0,s*Math.atan2(paso,b-a)),()=>{
          paño(m,0,0,0,.026,Math.hypot(paso,b-a),crema,M.metal)
        })
      }
    }
    if(h-alto>1.279)aire(m,0,alto+.981,true)
  }
  return true
}
