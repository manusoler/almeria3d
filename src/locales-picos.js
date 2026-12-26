import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { postal } from './postales.js'

const cal=0xfcf8ec,bronce=0x5b4638,arena=0xd8c6b3,oro=0xecc88d,gris=0xa69e90
const madera=0x835338,negro=0x2a2826,burdeos=0x842a36,malva=0xc598bd,morado=0x65375f

function puerta(m,x,d,w,color,detalle){
  paño(m,x,d/2+.065,.123,w,d-.164,color,M.metal)
  paño(m,x,d/2+.065,.149,w-.115,d-.286,0x514c45,M.glass)
  if(!detalle)return
  m.box(x,d-.42,.161,w,.075,.059,color,M.metal)
  m.box(x-w*.358,1.203,.208,.052,.548,.073,cal,M.chrome)
}

// El portal de Artés tiene un cierre de tijera exterior, sobre la
// carpintería del vestíbulo. Conservar los dos sentidos del entramado.
function tijera(m,w,h){
  for(const s of [-1,1]){
    const p=(u,v)=>m.vertex([u,v+.147,.214+s*.011],[0,0,1],bronce,M.rail,.874*u+.277*v*s,0)
    const a=p(-w/2,0),b=p(w/2,0),c=p(w/2,h),d=p(-w/2,h)
    m.index(a,b,c)
    m.index(a,c,d)
  }
}

export function portalPicos(m,t,w,h,detalle){
  const n=t.number,d=Math.min(h-.55,n==='4'?3.57:2.794)
  const l=n==='12'?1.481:n==='6'?2.636:1.995
  const marco=n==='12'?madera:n==='4'?bronce:negro
  paño(m,0,h*.5-.098,.034,w,h+.268,n==='6'?0xdabbad:n==='12'?cal:arena,M.marble,[0,0,w/1.948,h/1.781])
  paño(m,0,d*.5+.089,.059,l+.163,d+.044,0x2c2621)
  paño(m,0,d*.5+.091,.084,l,d,0x574b3f,M.workshops,[.401,.005,.643,.243])
  for(const s of [-1,1]){
    const x=s*(l/2+.078)
    m.box(x,d/2+.07,.122,.144,d+.089,.236,n==='4'?0xbb9780:arena,M.marble)
    puerta(m,s*l/4,d,l*.5-.012,marco,detalle)
  }
  m.box(0,.176,.129,l+.212,.141,.32,arena,M.marble)
  m.box(0,d+.114,.116,l+.413,.127,.234,n==='12'?madera:arena,M.marble)
  const x=w/2-.186
  paño(m,x,d+.296,.212,.253,.227,0x292f33)
  letters(m,n,[x,d+.296,.236],[1,0],.198,.219,cal)
  if(n==='6')letters(m,'EDIFICIO STELLA',[0,d+.336,.128],[1,0],2.359,.276,bronce)
  if(!detalle)return true
  if(n==='4')tijera(m,l,d-.274)
  if(n==='10')paño(m,0,d*.5+.12,.228,l,d-.132,negro,M.rail,[0,0,l*1.5,2])
  m.box(x,1.397,.185,.178,.452,.091,gris,M.metal)
  for(let i=0;i<6;i++)paño(m,x,1.283+i*.047,.239,.133,.019,negro)
  return true
}

export function lilas(m,t,w,h,detalle){
  const d=h-.579,x=w*.283
  paño(m,0,h*.5-.157,.038,w,h+.329,malva)
  paño(m,-w*.169,d/2,.055,w*.604,d-.145,morado)
  paño(m,-w*.169,d/2,.082,w*.551,d-.359,cal,M.workshops,[.656,.756,.882,.991])
  m.box(0,d+.148,.14,w-.061,.311,.316,morado,M.metal)
  letters(m,'Mercería',[0,d+.153,.309],[1,0],w*.712,.265,cal)
  m.box(x,d*.652,.088,1.011,1.636,.174,morado)
  paño(m,x,d*.652,.183,.864,1.479,cal)
  letters(m,'Lilas',[x,d*.672,.202],[1,0],.787,.308,morado)
  if(!detalle)return true
  const hilos=[0xdfb146,0x6da790,0xab364f,0x6d6287,0x99a8c1,0xe68c69]
  for(let i=0;i<6;i++){
    const u=x-.275+i*.108
    m.box(u,d*.525,.219,.072,.126,.05,hilos[i],M.cloth)
    for(const s of [-1,1])paño(m,u,d*.525+s*.061,.252,.093,.017,morado)
  }
  for(const y of [.464,.915,1.36]){
    m.box(-.764,y,.153,1.293,.043,.183,cal)
    for(let i=0;i<8;i++)m.post(-1.281+i*.148,y+.023,.161,.215+(i%3)*.052,.067,hilos[i%6],M.cloth,6)
  }
  return true
}

export function dosD(m,t,w,h,detalle){
  const d=h-.584,l=w/2
  paño(m,0,h*.5-.138,.033,w,h+.294,cal)
  paño(m,0,d*.5,.056,w-.251,d-.171,0xc0ad9c,M.workshops,[.014,.01,.962,.244])
  m.box(0,d+.179,.141,w,.442,.316,burdeos,M.metal)
  m.box(l-1.727,d+.179,.174,3.319,.442,.321,negro,M.metal)
  letters(m,'Enmarcaciones',[-1.701,d+.182,.318],[1,0],3.127,.277,cal)
  letters(m,'Dos-D',[l-2.527,d+.181,.351],[1,0],1.309,.379,cal)
  letters(m,'Fotógrafos',[l-.988,d+.181,.351],[1,0],1.539,.22,cal)
  puerta(m,l-1.089,d,1.133,madera,detalle)
  for(const u of [-l+.118,-1.476,-.058,l-.111])m.box(u,d*.493,.127,.157,d,.231,cal,M.marble)
  if(!detalle)return true
  for(let j=0;j<2;j++)for(let i=0;i<3;i++){
    const x=-2.867+i*1.08,y=.879+j*.863
    m.box(x,y,.122,.962,.642,.127,(i+j)%2?bronce:oro,M.iroko)
    paño(m,x,y,.191,.876,.559,cal)
    postal(m,j*3+i,x,y,.206,.781)
  }
  return true
}

export function maes(m,t,w,h,detalle){
  const d=h-.736,chaflan=t.number==='2',perfil=chaflan?0x286da1:0x54443b
  const x=chaflan?w*.252:-w*.334
  paño(m,0,h*.5-.141,.039,w,h+.292,chaflan?0x5e9bbd:arena,M.marble)
  paño(m,0,d*.5,.067,w-.361,d-.292,cal,M.services,[.068,.256,.936,.493])
  for(const u of [-w*.478,0,w*.472])m.box(u,d*.5,.104,.074,d,.114,perfil,M.metal)
  puerta(m,x,d,1.137,perfil,detalle)
  m.box(0,d+.303,.116,w-.054,.658,.267,chaflan?perfil:cal)
  letters(m,chaflan?'Maes':'Donnabella',[0,d+.393,.268],[1,0],w-.653,.434,chaflan?cal:perfil)
  letters(m,'Peluquería',[0,d+.141,.272],[1,0],1.99,.165,chaflan?cal:bronce)
  if(detalle)for(const s of [-1,1]){
    m.box(s*w*.418,d+.592,.157,.075,.064,.576,negro,M.metal)
    m.box(s*w*.418,d+.566,.461,.226,.069,.154,cal,M.lamp)
  }
  return true
}

export function nati(m,t,w,h,detalle){
  const d=h-.512
  paño(m,0,h*.5-.166,.038,w,h+.343,arena,M.marble)
  paño(m,0,d*.5,.061,w-.33,d-.252,cal,M.showcase,[.009,.005,.985,.243])
  puerta(m,.487,d,1.086,gris,detalle)
  for(const u of [-w*.483,-.237,w*.477])m.box(u,d*.5,.127,.223,d,.224,arena,M.marble)
  m.box(0,d+.118,.098,w-.279,.386,.216,cal)
  letters(m,t.title,[0,d+.143,.218],[1,0],3.63,.402,negro)
  if(detalle){
    paño(m,-1.573,d+.142,.218,.153,.177,burdeos)
    for(const s of [-1,1])m.box(s*2.327,.25,.135,1.503,.139,.243,cal,M.marble)
  }
  return true
}
