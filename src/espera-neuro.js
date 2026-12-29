import { letters } from './lettering.js'
import { pose, TAU, unit } from './math.js'
import { M, tint } from './mesh.js'

const cuero=0xb36a3a,oscuro=0x663315,crema=0xfffaee,madera=0xd6ac75,tinta=0x2a4354

export function plantaGabinete(m,x,y,z,k=1){
  const verde=[0x476634,0x487948,0x69934b,0x34604a]
  m.post(x,y,z,.297*k,.129*k,crema,M.porcelain,14,.179*k)
  m.post(x,y+.294*k,z,.028*k,.188*k,crema,M.porcelain,14)
  m.post(x,y+.312*k,z,.012*k,.167*k,oscuro,M.dirt,14)
  for(let i=0;i<11;i++){
    const c=verde[i%4],a=i*2.39,h=.554+.719*((i*7)%11)/10
    const lejos=.369-.249*(h-.55)
    m.at(pose(x,y,z,a),()=>{
      const punta=[lejos*k,(h+.116)*k,0]
      m.tube([.04*k,.3*k,0],punta,.013*k,.007*k,c,M.plaster,5,false)
      m.at(pose((lejos+.116)*k,(h+.257)*k,0,0,0,-.436-i%3*.244),()=>{
        m.ellipsoid(0,0,0,.026*k,.246*k,.092*k,c,M.plaster,8,4)
        m.tube([0,-.21*k,0],[.025*k,.176*k,0],.009*k,.003*k,0x92ad53,M.plaster,5,false)
      })
    })
  }
}

// La tapicería es una superficie continua. Los pliegues se hunden hacia
// los cuatro botones, con la misma forma en el asiento y en el respaldo.
function cojin(m,w,h){
  m.box(0,0,-.013,w,h,.136,cuero,M.cloth)
  const relieve=(x,y)=>{
    const u=Math.sin(3*Math.PI*x)**2,v=Math.sin(3*Math.PI*y)**2
    const borde=Math.min(1,32*Math.min(x,y,1-x,1-y))
    return .055+borde*(.013*(u+v)+.032*(1-(1-u)**3*(1-v)**3))
  }
  const n=18
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
    const x=i/n,y=j/n,z=relieve(x,y)
    const normal=unit([(relieve(x-.01,y)-relieve(x+.01,y))/w,(relieve(x,y-.01)-relieve(x,y+.01))/h,.02])
    const k=m.vertex([(x-.5)*w,(y-.5)*h,z],normal,cuero,M.cloth,x,y,.681+3.46*z)
    if(i && j){
      m.index(k-n-2,k-n-1,k)
      m.index(k-n-2,k,k-1)
    }
  }
  for(const s of [-1,1])for(const a of [-1,1])
    m.ellipsoid(s*w/6,a*h/6,.056,.012,.012,.005,oscuro,M.cloth,7,3)
}

function sofa(m,r){
  const x=.243,z=1.392
  r.block(x,z,2.218,.954,1.061)
  m.at(pose(x,0,z),()=>{
    for(const s of [-1,1])for(const a of [-1,1])
      m.post(.971*s,0,.349*a,.185,.028,0xa09282,M.metal,9,.036)
    m.box(0,.248,0,2.143,.211,.857,tint(cuero,.784),M.cloth)
    m.box(0,.636,-.345,2.135,.723,.177,cuero,M.cloth)
    for(const s of [-1,1]){
      const u=.472*s
      m.box(s*1.011,.477,0,.168,.548,.878,cuero,M.cloth)
      m.box(s*1.011,.756,0,.171,.033,.872,tint(cuero,1.1),M.cloth)
      m.at(pose(u,.425,.099,0,-Math.PI/2),()=>cojin(m,.934,.732))
      m.at(pose(u,.756,-.172,0,-.125),()=>cojin(m,.933,.544))
    }
  })
}

export function sillaGabinete(m,r,x,z,a,color=0x2e3337){
  r.block(x,z,.531,.523,.84,a)
  m.at(pose(x,0,z,a),()=>{
    for(const s of [-1,1])for(const d of [-1,1])
      m.tube([.23*s,0,.23*d],[.173*s,.447,.174*d],.015,.022,tinta,M.metal,8,false)
    m.box(0,.456,0,.488,.052,.477,color,M.plaster)
    m.at(pose(0,.621,-.224,0,-.107),()=>{
      m.box(0,0,0,.49,.332,.04,color,M.plaster)
      m.ellipsoid(0,.16,0,.245,.051,.021,color,M.plaster,14,5)
    })
  })
}

function mesaEspera(m,r){
  const x=1.908,z=1.416
  r.block(x,z,.851,.729,.532)
  m.box(x,.511,z,.829,.047,.652,madera,M.iroko)
  for(const s of [-1,1])for(const d of [-1,1])
    m.tube([x+.353*s,0,z+.289*d],[x+.293*s,.491,z+.218*d],.02,.04,madera,M.iroko,9)
  plantaGabinete(m,x+.2,.537,z-.098,.239)
  m.at(pose(x-.134,.537,z+.085,.23),()=>{
    for(let i=0;i<3;i++)m.box(i*.015,.008+i*.014,0,.174,.014,.264,[0x417588,crema,0xf6c174][i],M.cloth)
    m.box(.037,.045,.089,.129,.004,.026,crema)
  })
}

function estrellas(m){
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const x=(i-1.5)*.332+(j%2?.052:0),y=1.493+.3*j
    for(let k=0;k<5;k++){
      const p=a=>[x+Math.sin(a*TAU/5)*.084,y+Math.cos(a*TAU/5)*.084,.034]
      m.tri(p(k),p(k+3),p(k+2),(i+j)%3?0x707c87:0xc2b7ae)
    }
  }
}

// Letras blancas en minúscula, inclinadas y separadas del tablero.
function nombre(m){
  const trazos={
    n:[[.04,.61],[.04,0],[.12,.34],[.32,.59],[.5,.57],[.47,.15],[.54,.02],[.68,.17]],
    e:[[0,.18],[.32,.3],[.47,.52],[.35,.61],[.14,.52],[.055,.23],[.16,.037],[.37,.015],[.684,.22]],
    u:[[.08,.61],[.044,.18],[.132,.033],[.286,.081],[.51,.467],[.51,.606],[.481,.131],[.547,.022],[.678,.134]],
    r:[[.038,0],[.044,.586],[.079,.324],[.253,.57],[.425,.62],[.501,.512]],
    o:[[.437,.534],[.211,.582],[.054,.438],[.024,.151],[.175,.028],[.39,.068],[.493,.281],[.429,.543],[.61,.417]],
    d:[[.472,.5],[.305,.591],[.108,.484],[.028,.208],[.153,.038],[.344,.098],[.519,.487],[.556,.957],[.453,.09],[.589,.013],[.704,.16]],
    c:[[.486,.453],[.385,.604],[.134,.536],[.021,.285],[.086,.092],[.244,.018],[.431,.09],[.638,.274]],
    a:[[.483,.483],[.326,.591],[.115,.46],[.036,.16],[.159,.022],[.316,.107],[.537,.61],[.487,.116],[.562,.007],[.69,.13]],
    m:[[.025,.61],[.03,.026],[.194,.47],[.379,.6],[.441,.489],[.416,.028],[.57,.438],[.805,.6],[.907,.535],[.835,.139],[.897,.02],[1.048,.149]],
    s:[[.486,.463],[.39,.59],[.166,.558],[.106,.446],[.346,.273],[.407,.129],[.274,.019],[.107,.046],[.015,.15]]
  }
  for(const fondo of [true,false]){
    let inicio=-4.474
    const p=(u,v)=>[.243+(inicio+u+.279*v)*.161,1.836+.163*v+(fondo?0:.013),fondo?.969:.984]
    for(const c of 'neuroeducamos'){
      const trazo=trazos[c]
      for(let j=1;j<trazo.length;j++){
        const [u,v]=trazo[j-1],[x,y]=trazo[j]
        const k=(fondo?.085:.073)/Math.hypot(x-u,y-v),a=k*(x-u),b=k*(y-v)
        m.quad(p(u-a-b,v+a-b),p(u-a+b,v-a-b),p(x+a+b,y-a+b),p(x+a-b,y+a+b),fondo?0x65402a:crema,M.plaster)
      }
      inicio+=c==='m'?1.06:c==='r'?.592:.659
    }
  }
}

export function esperaNeuro(m,r,luz){
  // Panel retroiluminado sobre el respaldo, a la derecha del paso.
  for(const s of [-1,1]){
    const x=.243+s*.888
    for(let i=0;i<5;i++){
      const y=.562+i*.443
      luz.quad([x-.236,y-.574,.878],[x+.236,y-.574,.878],
        [x+.236,y+.574,.878],[x-.236,y+.574,.878],0xffedc4,M.shade)
    }
  }
  m.box(.243,1.406,.895,1.869,2.455,.029,0xffe6be,M.lamp)
  for(let i=-2;i<=2;i++)
    m.box(.243+i*.357,1.412,.93,.355,2.374,.065,tint(0xb6824c,1+.046*(i%2)),M.iroko)
  nombre(m)
  sofa(m,r)
  mesaEspera(m,r)
  plantaGabinete(m,2.622,0,1.39,1.237)
  r.block(2.622,1.39,.446,.49,1.842)
  m.at(pose(3.059,0,2.992,Math.PI/2),()=>{
    m.box(0,1.427,0,1.672,2.459,.034,tinta)
    m.box(0,1.427,.02,1.619,2.402,.02,crema)
    estrellas(m)
  })
  for(const s of [-1,1])sillaGabinete(m,r,2.683,2.996+s*.444,Math.PI/2,crema)
  // El marco del ascensor queda detrás del jugador al entrar.
  m.at(pose(0,0,4.619,Math.PI),()=>{
    m.box(0,1.126,0,1.686,2.252,.053,tinta,M.metal)
    for(const s of [-1,1])m.box(.37*s,1.074,.042,.731,2.148,.058,0xbab6b0,M.metal)
    m.box(0,2.435,.015,.618,.238,.048,0x147352)
    letters(m,'SALIDA',[0,2.435,.042],[1,0],.495,.151,crema)
    m.box(1.052,1.284,.034,.22,.486,.046,0xdfd5c7,M.metal)
    letters(m,'3ª',[1.052,1.373,.062],[1,0],.135,.107,tinta)
    m.ellipsoid(1.052,1.161,.066,.049,.049,.017,0x74c287,M.lamp,8,4)
  })
}
