import { vuelo } from './escaparates-centro.js'
import { pisosSobre } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, cuarterones, frente, paño } from './levante-arquitectura.js'
import { colocar } from './locales-centro.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const hueso=0xfff3d9,cal=0xfefbf4,canteria=0xd7c3ab,castaño=0x6a4130,cobre=0x995d45
const colores=[0xe08c95,0x293848,0xecc056,0xe9e9dc,0xa5c7c7,0xb54244,0x447295]

// Una estantería estrecha de madera y un mueble blanco más bajo. La suela,
// la puntera y el talón dan una silueta legible al pasar junto al cristal.
function estante(m,x,y,w,n,filas,pintura){
  for(let i=0;i<filas;i++){
    const v=y+.26*i
    m.box(x,v,.168,w,.035,.206,pintura,M.marble)
    for(let j=0;j<n;j++){
      const u=x+w*((j+.5)/n-.5),color=colores[(3*i+5*j)%colores.length]
      m.ellipsoid(u,v+.036,.193,.103,.02,.055,cal,M.plain,6,3)
      m.ellipsoid(u,v+.058,.192,.099,.042,.054,color,M.cloth,6,3)
      m.ellipsoid(u-.041,v+.082,.192,.052,.044,.052,color,M.cloth,6,3)
      paño(m,u+.009,v+.084,.244,.034,.013,cal)
    }
  }
  for(let j=0;j<=n;j++)m.box(x+(w-.024)*(j/n-.5),y+.13*(filas-1),.16,.024,.26*(filas-1),.193,pintura)
}

function pasitos(m,t,w,h,detalle){
  const y=Math.min(2.813,h-.451),l=-w/2,r=w/2,d=r-.635
  paño(m,0,h/2-.186,.035,w,h+.379,canteria,M.ashlar)
  paño(m,0,y/2,.055,w-.293,y,0xb98a50,M.iroko)
  paño(m,l+.493,y/2,.069,.556,y,0xf6e6c6)
  paño(m,l+1.196,y/2,.069,.865,y,0xf7deaf,M.showcase,[.105,.255,.259,.492])
  paño(m,d,y*.483,.074,.85,y*.889,0x966525)
  paño(m,d,.359,.081,.778,.407,0xc5a278,M.iroko)
  paño(m,.342,y-.347,.078,1.405,.548,0xd4b983)
  for(const s of [-1,1]){
    m.box(s*(r-.112),y/2-.091,.151,.22,y+.239,.332,castaño,M.iroko)
    m.box(s*(r-.239),y/2,.238,.063,y,.117,cobre,M.metal)
    m.box(d+s*.389,1.207,.226,.06,2.411,.145,cobre,M.metal)
  }
  m.box(d,2.284,.221,.823,.077,.148,cobre,M.metal)
  m.box(0,.033,.161,w,.242,.37,hueso,M.marble)
  m.box(0,y+.151,.152,w,.332,.327,castaño,M.iroko)
  const cartel=pose(.076,y+.151,.344)
  cartel[4]=.213
  m.at(cartel,()=>letters(m,'Pasitos',[0,0,0],[1,0],1.245,.314,hueso))
  m.tube([-.793,y+.151,.309],[-.793,y+.151,.352],.207,.207,hueso,M.plain,22)
  if(!detalle)return true
  for(const s of [-1,1]){
    const x=-.793+s*.064
    m.ellipsoid(x,y+.22,.355,.042,.047,.015,0xbc845c,M.plain,7,4)
    paño(m,x,y+.119,.379,.078,.099,s<0?0xce933e:0xd46964)
    for(const a of [-1,1])paño(m,x+a*.019,y+.041,.377,.019,.082,0x435673)
  }
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
    const color=(i+j)%3===1?0xc49657:0xd9b378
    paño(m,-.121+i*.439,1.074+j*.324,.092,.408,.297,color)
  }
  estante(m,l+.517,.263,.499,2,7,0xe5ccab)
  estante(m,-.289,.29,1.391,4,3,cal)
  for(const x of [-.974,.396])m.box(x,.193,.162,.026,.172,.194,cal)
  // La hoja del acceso queda recogida a un lado de la tienda.
  m.quad([d+.136,.531,.088],[d+.361,.147,.21],[d+.361,2.214,.21],[d+.136,2.058,.088],cobre,M.iroko)
  for(let j=0;j<3;j++){
    const a=1.328+j*.234
    m.box(d+.057,a,.098,.498,.033,.042,0xe9c99c,M.iroko)
    for(let i=0;i<3;i++)m.ellipsoid(d-.123+i*.161,a+.067,.12,.064,.043,.043,colores[i*2+j],M.cloth,5,3)
  }
  m.box(-.023,y-.526,.096,.014,.61,.023,castaño,M.metal)
  m.ellipsoid(-.023,y-.831,.098,.085,.118,.065,hueso,M.lamp,7,4)
  m.box(-.663,1.019,.156,.386,.283,.168,0xa3dcc4)
  for(const s of [-1,1])paño(m,-.663+s*.056,1.026,.251,.023,.278,cal)
  for(let j=0;j<3;j++)m.ellipsoid((j-1)*.753,y-.142,.162,.083,.024,.081,hueso,M.lamp,7,4)
  m.box(r-.302,1.015,.302,.038,.314,.111,cal,M.chrome)
  m.box(l+.108,1.29,.341,.146,.352,.062,0xa79880,M.metal)
  return true
}

function portal(m,t,w,h,detalle){
  const y=Math.min(h-.481,2.874)
  paño(m,0,h/2-.136,.039,w,h+.28,canteria,M.ashlar)
  m.box(0,.083,.118,1.51,.17,.264,canteria,M.marble)
  cuarterones(m,0,.131,.078,1.328,y-.131,0x493024,detalle)
  for(const s of [-1,1])m.box(.735*s,y*.5,.097,.153,y,.245,0xe7d2b8,M.marble)
  const p=(u,v)=>[u*.812,y+.237*(1-u*u)+v,.211]
  for(let i=0;i<12;i++){
    const a=i/6-1,b=a+1/6
    m.quad(p(a,-.117),p(b,-.117),p(b,.032),p(a,.032),0xe7d2b8,M.marble)
    if(i>0 && i<11)m.quad([a*.812,y-.14,.139],[b*.812,y-.14,.139],p(b,-.117),p(a,-.117),0x48342b,M.iroko)
  }
  paño(m,-.803,2.181,.239,.23,.166,0x214257)
  letters(m,'10',[-.803,2.181,.252],[1,0],.181,.176,hueso)
  return true
}

function balcones({m,w,y,top,detalle}){
  paño(m,0,(y+top)*.5,0,w,top-y,cal)
  for(const s of [-1,0,1]){
    const x=s*w*.349,d=s?1.347:1.961
    ventana(m,x,y+1.476,.023,d,2.548,canteria,0x35444a,detalle,2)
    if(s){
      paño(m,x,y+1.519,.144,d-.084,2.432,0xe6ddca,M.shutter,[0,0,d,2.48])
      m.box(x,y+2.874,.102,d+.242,.173,.322,canteria,M.marble)
      if(detalle)m.ellipsoid(x,y+2.894,.212,.118,.141,.081,canteria,M.marble,8,4)
    }else paño(m,0,y+1.478,.054,d-.156,2.379,0xc4b698,M.veranda,[.032,.021,.271,.191])
    vuelo(m,x,y+.163,d+.455,.613,canteria,detalle)
    if(detalle)for(let k=-4;k<=4;k++){
      const a=x+k*(d+.455)*.101
      m.ellipsoid(a,y+.348,.641,.037,.053,.041,0x2d2925,M.metal,5,3)
    }
  }
  m.box(0,top-.128,.095,w,.252,.417,canteria,M.marble)
  m.box(0,top-.298,.069,w,.088,.286,hueso,M.marble)
}

// La ficha del extracto corresponde al local antiguo de Artés. Mover el
// mismo objeto al lado derecho del portal sin alterar los locales del 12.
export function trasladarPasitos(city,finca,t){
  const b=finca(110.11,81.85),fila=b?.facades?.get(7)
  const puerta=fila?.find(q=>q.kind==='door' && q.number==='10')
  if(!b?.plinth || !puerta || fila.some(q=>q!==puerta && q.r>28.28))return false
  const P=contorno(b),{w,yaw}=frente(P,7)
  if(w<34.166)return false
  // El arco se centra bajo el balcón más ancho de los tres.
  colocar(puerta,b,7,28.281,30.091).modelo=portal
  Object.assign(colocar(t,b,7,30.139,w-.038),{street:puerta.street,number:'10',modelo:pasitos,
    aliases:'Calzados Pasitos zapatos infantiles'})
  b.facades.set(7,[...fila,t].sort((a,b)=>a.l-b.l))
  const p=(u,v)=>offset(P[7],u,v,yaw)
  const piso=pisosSobre(city,b,[p(24.157,-.057),p(w-.034,-.057),p(w-.034,-9.327),p(24.157,-9.327)],1,4.039)
  piso.frentesCentro=[balcones]
  return true
}
