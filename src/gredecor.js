import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { portalRambla } from './locales-neyra.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'

const cal=0xfffaeb,marfil=0xf1dfc4,negro=0x292a2b,aluminio=0xc4bfb1
const tejidos=[0x819797,marfil,0xd29982,0x75837a,0xd9b481,0xa18377]

function cortinas(m,x,w,h,k){
  m.box(x,h-.143,.156,w,.048,.095,aluminio,M.chrome)
  const n=14
  for(let i=0;i<n;i++){
    const u=x+w*(i/n-.5),d=w/n,a=i%2?.1:.194,b=.294-a
    m.quad([u,.219,a],[u+d,.212,b],[u+d,h-.134,b],[u,h-.134,a],
      i<4 || i>=n-4?tejidos[k]:cal,M.cloth)
  }
  for(let j=0;j<4;j++)m.box(x,.251+j*.151,.233,w*.444,.139,.196,tejidos[(j+k)%tejidos.length],M.cloth)
}

function cama(m,x,w){
  m.box(x,.767,.091,w,1.148,.091,0x887567,M.cloth)
  m.box(x,.518,.189,w,.553,.316,marfil,M.cloth)
  m.box(x,.543,.226,w*.62,.496,.284,0x83989c,M.cloth)
  for(const s of [-1,1]){
    m.ellipsoid(x+s*w*.236,1.047,.182,w*.223,.221,.111,cal,M.cloth,9,5)
    m.ellipsoid(x+s*w*.184,.918,.273,w*.127,.186,.094,s<0?tejidos[2]:tejidos[4],M.cloth,8,4)
  }
}

function lienzo(m,w,h,detalle,reyes){
  const s=reyes?1:-1,d=(w-1.161)/3,alto=h-.901
  paño(m,0,h*.5-.109,.023,w,h+.721,cal,M.marble,[0,0,w/3.6,2.1])
  const pilar=(w*.5-.572)*s
  for(let i=0;i<3;i++){
    const x=s*(w/2-1.161-d*(i+.5)),luz=d-.417
    m.box(x,h-.413,.096,luz,.813,.226,negro,M.metal)
    const texto=i===0?'GREDECOR':i===1 && !reyes?'GR':'DECORACIÓN TEXTIL'
    letters(m,texto,[x,h-.407,.222],[1,0],luz-.202,i===0?.406:i===1 && !reyes?.522:.179,cal)
    paño(m,x,alto/2,.047,luz,alto,cal,M.workshops,[.184,.006,.656,.244])
    if(!detalle)continue
    for(const lado of [-1,1])m.box(x+lado*(luz/2+.011),alto/2,.198,.062,alto,.381,cal,M.marble)
    const puerta=!i && !reyes
    if(puerta){
      m.box(x,alto/2,.187,.041,alto,.066,aluminio,M.chrome)
      m.box(x,1.023,.209,luz,.065,.046,aluminio,M.metal)
      for(const lado of [-1,1])m.box(x+lado*.112,1.095,.252,.029,.584,.044,aluminio,M.chrome)
    }else{
      if(i===1)cama(m,x,luz-.18)
      else cortinas(m,x,luz-.195,alto,i+(reyes?1:0))
    }
    m.box(x,.102,.164,luz,.141,.359,aluminio,M.marble)
    m.box(x,alto-.042,.174,luz,.136,.368,cal,M.metal)
    paño(m,x,alto-.092,.365,luz-.116,.039,0xffefcd,M.lamp)
  }
  if(reyes)letters(m,'GR',[pilar,1.782,.095],[1,0],.653,.539,negro)
  if(detalle)for(let k=0;k<4;k++)paño(m,pilar,h-.184-.536*k,.057,1.13,.027,0xada18d)
  return true
}

function entrada(m,t,w,h,detalle){
  return lienzo(m,w,h,detalle,false)
}

export function gredecor(city,b){
  const t=b?.facades?.get(1)?.find(t=>t.title==='Gredecor')
  if(!t || t.r-t.l<8 || b.facades.get(0)?.at(-1)?.title!=='Natura')return
  t.modelo=entrada
  t.number='13'
  t.aliases='Cortinas decoración textil Rizomas'
  const coche=city.net.nearest(...t.wall,{drive:true,radius:103,filter:e=>e.road.name==='Calle Javier Sanz'})
  if(coche)t.arrival={access:[147.291,153.121],face:offset(t.wall,-2.678,.14,Math.atan2(t.dz,t.dx)),
    carAccess:[coche.x,coche.z],pitch:-.134}
  alta(city,b,1,9.041,10.832,'door','','13',portalRambla,t.street)
}

// Un solo comercio y un solo destino, con el escaparate de Reyes
// Católicos ocupando el paño que va de Natura a la esquina.
export function retornoGredecor({m,b,i,w,cota,nivel,filas,detalle}){
  if(i!==0 || b.facades?.get(1)?.[0]?.modelo!==entrada)return filas
  const l=filas.at(-1).r+.065,r=w-.025,x=(l+r-w)/2,y=cota(x)
  m.at(pose(x,y,0),()=>lienzo(m,r-l,Math.min(4.173,nivel-y-.068),detalle,true))
  return [...filas,{l,r}]
}
