import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'

const marfil=0xfff3dd,acero=0x5b5753,negro=0x1e1d21,hueso=0xefe9dc
const tonos=[0x955445,0xe7d2ab,0x414838,0xbb9255,0x4c5868,0x79485d]

export function maniqui(m,x,k,traje=tonos[k%tonos.length],pantalon=negro){
  const falda=k%3!==0,z=.178
  m.box(x,.217,z,.704,.238,.297,0xc3b5a1,M.marble)
  for(const s of [-1,1]){
    const p=x+s*(s===1?.121:.168)
    m.box(p,.391,z+.046,.113,.108,.216,acero,M.leather)
    m.tube([p,.417,z],[x+s*.094,1.237,z],falda?.05:.087,.094,falda?marfil:pantalon,M.cloth,6)
    const a=x+s*.247,d=k%2===0 && s===1?-1:1
    m.tube([x+s*.183,1.732,z],[a,1.374,z+.02],.068,.053,traje,M.cloth,6)
    m.tube([a,1.384,z+.02],[x+s*(.185+.082*d),1.142,z+.057],.047,.031,marfil,M.plaster,5)
  }
  const bajo=falda?.562+.139*(k%4):1.168
  m.loft([[bajo,falda?.323:.218,.109,x,z],[1.194,.194,.093,x,z],
    [1.341,.152,.08,x,z],[1.592,.201,.106,x,z],[1.737,.223,.082,x,z],
    [1.784,.085,.064,x,z]],traje,M.cloth,9)
  m.tube([x,1.76,z],[x,1.903,z],.067,.051,marfil,M.plaster,6)
  m.ellipsoid(x,1.943,z,.102,.136,.092,marfil,M.plaster,7,5)
  m.box(x,1.337,z+.083,.311,.043,.039,0xb38d58,M.metal)
  if(k%2===0){
    m.tube([x,1.779,z],[x,1.833,z],.11,.106,tonos[(k+3)%tonos.length],M.cloth,8)
    m.box(x+.079,1.649,z+.092,.071,.32,.052,tonos[(k+3)%tonos.length],M.cloth)
  }
}

function perchero(m,x,w,k){
  m.box(x,1.85,.178,w,.043,.046,acero,M.chrome)
  for(const s of [-1,1])m.box(x+s*w/2,.984,.178,.038,1.77,.044,acero,M.chrome)
  const n=Math.min(9,Math.ceil(w/.192))
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5),h=.782+.075*((i+k)%5)
    m.box(u,1.786,.171,.025,.173,.033,acero,M.chrome)
    m.loft([[1.687-h,.108,.107,u+.071,.164],[1.612,.078,.115,u,.164],[1.71,.042,.084,u,.164]],
      tonos[(k+Math.floor(i/2))%tonos.length],M.cloth,6)
  }
}

export function exhibidor(m,x,w=1.492){
  const frascos=[0xc9a680,0xf5cfc4,0xb1414b,0xd18c7b,0xb8abbd]
  const n=Math.floor(w/.177)
  for(let j=0;j<3;j++){
    const y=.645+.433*j
    m.box(x,y,.173,w,.071,.293,negro,M.metal)
    for(let i=0;i<n;i++){
      const u=x+(i-(n-1)/2)*.177,h=.112+.042*((j+3*i)%4)
      m.box(u,y+.032+h/2,.143,.122,h,.109,frascos[(i+2*j)%5],M.glass)
      m.box(u,y+.07+h,.143,.074,.071,.067,marfil,M.metal)
    }
    paño(m,x,y-.027,.321,w-.031,.023,marfil,M.lamp)
  }
}

// La lámina de fondo y los cuerpos de escaparate quedan detrás del
// perfil de la vitrina, para dejar libres los pasos de la calle.
export function exposicion(m,x,w,h,serie,detalle){
  const n=Math.max(1,Math.round(w/4.64)),d=w/n
  for(let i=0;i<n;i++){
    const a=x+(i+.5-n/2)*d,k=i+serie,r=[1,3,0][k%3]*.25
    paño(m,a,h/2,.038,d,h,0xd0c0af,M.showcase,[.014,r+.008,.982,r+.243])
    if(detalle && d>2.077){
      if(k%4===0){
        perchero(m,a+d*.197,d*.441,k)
        maniqui(m,a-d*.164,k)
      }else{
        const n=d>4.9 && k%2===1?3:2
        for(let j=0;j<n;j++)maniqui(m,a+(j+.5-n/2)*d*.284,k*2+j)
      }
      paño(m,a,h-.035,.106,d*.633,.039,0xffefcf,M.lamp)
    }
  }
}

export function vitrina(m,x,y,w,h,detalle){
  m.box(x,y+h+.053,.175,w,.106,.375,acero,M.metal)
  if(!detalle)return
  const n=Math.max(1,Math.round(w/1.948))
  for(let i=0;i<=n;i++)m.box(x+w*(i/n-.5),y+h/2,.331,.042,h,.047,acero,M.metal)
  m.box(x,y+.046,.183,w,.109,.358,0xcebbac,M.marble)
}

export function entradaModa(m,t,w,h,detalle){
  const perfume=t.kind==='store',alto=h-.753
  const color=t.colorRotulo??(perfume?negro:hueso),serie=Math.abs(t.seed)%26
  const ancho=perfume?1.84:2.198+.373*(serie%3)
  const puerta=perfume?.147:w*.074*(serie%4-1.5)
  paño(m,0,h*.5-.24,.019,w,h+.48,0x4f4948,M.marble)
  for(const s of [-1,1]){
    const d=(w-ancho)/2-s*puerta,x=s*(w-d)/2
    if(perfume){
      paño(m,x,alto/2,.04,d,alto,0xe4cdc5,M.services,[.08,.503,.921,.746])
      if(detalle)exhibidor(m,x,Math.min(1.492,d-.105))
    }else exposicion(m,x,d,alto,serie+s+1,detalle)
    vitrina(m,x,0,d,alto,detalle)
  }
  paño(m,puerta,alto*.5,.051,ancho,alto,0x415159,M.glass)
  if(detalle){
    for(const s of [-1,1]){
      m.box(puerta+s*ancho/4,1.141,.089,ancho*.5-.045,.077,.032,marfil,M.metal)
      m.box(puerta+s*.117,1.138,.134,.034,.704,.103,marfil,M.chrome)
      if(perfume && color===negro)for(let k=0;k<4;k++)
        paño(m,s*(w/2-.117),.406+.617*k,.376,.212,.284,marfil,M.metal)
    }
    m.box(puerta,alto*.5,.073,.059,alto,.073,acero,M.metal)
    m.box(puerta,alto-.282,.129,ancho,.096,.219,acero,M.metal)
  }
  m.box(0,h-.362,.168,w,.782,.416,color,M.metal)
  letters(m,t.title,[puerta,h-.365,.388],[1,0],4.698,.639,color===hueso?negro:marfil,null,color===hueso?M.decal:M.backlit)
  return true
}
