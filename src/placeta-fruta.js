import { fruit } from './balanza.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { offset, pose, TAU } from './math.js'
import { M, tint } from './mesh.js'

const crema=0xfff3db,vino=0x932839,bronce=0x664334,verde=0x355238

function rodaja(m,x,y,r,color){
  const pt=(i,d)=>[x+Math.cos(i)*d,y+Math.sin(i)*d,.274]
  m.tube([x,y,.246],[x,y,.259],r,r,verde,M.plaster,18)
  m.tube([x,y,.259],[x,y,.266],r*.871,r*.871,crema,M.plaster,18)
  for(let i=0;i<18;i++){
    const a=TAU*i/18,b=TAU*(i+1)/18
    m.tri(pt(a+(i%3===0?.054:0),r*.797),pt(b-(i%3===2?.054:0),r*.797),pt(a,.034),color,M.plaster)
  }
}

function cajon(m,x,y,z,w,indice,detalle){
  const c=fruit[indice].color
  m.box(x,y,z,w,.223,.431,0xb67e48,M.iroko)
  m.box(x,y+.113,z,w-.051,.018,.381,c,M.plaster)
  if(!detalle)return
  m.box(x,y+.026,z+.222,w-.041,.026,.008,bronce,M.iroko)
  for(const s of [-1,1])m.box(x+s*(w/2-.046),y,z+.224,.059,.21,.019,0xdeac6f,M.iroko)
  const n=Math.max(3,Math.min(6,Math.floor(w/.159)))
  for(let j=0;j<2;j++)for(let i=0;i<n;i++){
    const k=j*n+i,u=x+(i-(n-1)*.5)*w/n,v=z+(j-.5)*.167
    const a=tint(c,.866+((k+indice)*13%5)*.054)
    m.ellipsoid(u,y+.142,v,.093,.086,.089,a,M.plaster,5,3)
    if(indice===1)m.ellipsoid(u+.014,y+.205,v,.054,.064,.053,a,M.plaster,5,2)
    if(k%3===0)m.tri([u,y+.204,v+.016],[u+.055,y+.265,v-.024],[u-.013,y+.253,v],verde,M.grass)
  }
  paño(m,x,y,.245+z,.209,.121,0x263839)
  letters(m,['1,40','1,90','2,30'][indice],[x,y+.004,z+.249],[1,0],.18,.089,crema)
}

// Dos filas de cajas, dejando libre la hoja que da al paso de la plaza.
const expositor=w=>[-w*.153,w*.558]
export function cajasFruta(city,t){
  const [u,w]=expositor(t.r-t.l),a=Math.atan2(t.dz,t.dx)
  city.solid(...offset(t.wall,u,.574,a),w+.055,1.103,a,1.23)
}

export function fruteriaPlaceta(m,t,w,h,detalle){
  const alto=Math.min(2.537,h-.717),[centro,ancho]=expositor(w)
  paño(m,0,h/2-.324,.051,w,h+.667,0xe89c78)
  paño(m,0,alto/2-.174,.087,w*.891,alto+.21,0x5d6656,M.metal)
  paño(m,0,alto/2,.116,w*.867,alto-.177,0xfdf9e1,M.grocers,[.025,.506,.79,.743])
  m.box(0,alto+.327,.149,w*.956,.688,.18,crema,M.metal)
  letters(m,'FRUTERÍA',[0,alto+.321,.253],[1,0],w*.724,.649,vino)
  for(const s of [-1,1]){
    rodaja(m,s*.415*w,alto+.321,.276,s>0?vino:0xf78229)
    m.box(w*(.313+s*.108),alto*.488,.144,.053,alto+.057,.055,crema,M.metal)
  }
  m.box(centro,.055,.535,ancho,.968,1.056,verde,M.iroko)
  m.box(centro,.728,.343,ancho,.427,.536,verde,M.iroko)
  const paso=ancho/3
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)
    cajon(m,centro+(i-1)*paso,.658+j*.408,.827-j*.46,paso-.025,(i+j)%3,detalle)
  return true
}

export function bodegaGitanilla(m,t,w,h,detalle){
  const alto=Math.min(h-.603,2.685),ancho=w*.241
  paño(m,0,h/2-.371,.052,w,h+.769,0xedbaa4,M.brick,[0,0,w/3,h/3])
  for(const s of [-1,1]){
    const x=s*w*.268
    paño(m,x,alto/2-.217,.088,ancho*1.35,alto+.408,0x563325,M.iroko)
    paño(m,x,alto*.56,.115,ancho*1.17,alto*.774,0xc79976,M.services,[.014,.5,.337,.737])
    if(detalle){
      for(const q of [-1,0,1])m.box(x+q*ancho*.533,alto*.5,.151,.072,alto,.061,bronce,M.iroko)
      for(const k of [.31,.764])m.box(x,k*alto,.151,ancho*1.208,.058,.063,bronce,M.iroko)
    }
  }
  const altoLosa=Math.min(1.81,alto-.456),fondo=0x46603f
  m.box(0,1.517,.155,ancho,altoLosa,.259,0xe3d3b1,M.marble)
  letters(m,'BODEGA',[0,1.894,.302],[1,0],ancho*.67,.218,0x293d29)
  letters(m,'LA',[0,1.637,.302],[1,0],.433,.259,0x293d29)
  letters(m,'GITANILLA',[0,1.324,.302],[1,0],ancho*.908,.337,0x293d29)
  if(detalle){
    for(const s of [-1,1]){
      for(let j=0;j<6;j++){
        const x=s*(.466-j*.047)*ancho
        m.at(pose(x,.687+.024*j,.294,0,0,-s*.59),()=>m.ellipsoid(0,0,0,.063,.133,.035,fondo,M.plaster,6,3))
      }
      for(let j=0;j<5;j++)m.ellipsoid(s*ancho*.356+(j%2)*.071,2.296-j*.074,.31,.06,.066,.059,fondo,M.plaster,6,3)
    }
    m.box(0,2.518,.287,.049,.184,.354,bronce,M.metal)
    m.post(0,2.46,.423,.111,.111,crema,M.lamp,8,.164)
  }
  return true
}
