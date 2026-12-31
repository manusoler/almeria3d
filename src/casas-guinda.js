import { letters } from './lettering.js'
import { contorno, paño, volumen } from './levante-arquitectura.js'
import { along } from './math.js'
import { M } from './mesh.js'
import { arco } from './poniente-fachadas.js'

const piedra=0xbba18b,cal=0xfff7eb,oro=0xb99052,guinda=0x9a122e
const sombra=0x33262a,vidrio=0x415462,verde=0x275947,antracita=0x383538

function hueco(m,x,y,r,borde,detalle){
  const c=y+2.436
  paño(m,x,y+1.184,.059,2*r,2.503,sombra,M.glass)
  if(!detalle){
    const p=i=>[x+r*Math.cos(i*Math.PI/5),c+r*Math.sin(i*Math.PI/5),.059]
    for(let i=0;i<5;i++)m.tri([x,c,.059],p(i),p(i+1),sombra)
    return
  }
  arco(m,x,c,.131,r,.091,.07,borde,sombra,10)
  for(const s of [-1,1])paño(m,x+(r+.046)*s,y+1.165,.131,.094,2.551,borde)
  for(const s of [-1,1])paño(m,x+(r-.036)*s,y+1.199,.132,.071,2.423,oro,M.metal)
  paño(m,x,c,.135,r*2,.085,oro,M.metal)
  paño(m,x,y+.095,.158,r*2,.162,piedra,M.marble)
  m.box(x,y+.068,.103,r*2,.112,.191,piedra,M.marble)
}

function reja(m,x,y,w,c,detalle,h=1.338){
  if(detalle)paño(m,x,y,.041,w+.143,h+.14,piedra)
  paño(m,x,y,.052,w,h,vidrio,M.window)
  if(!detalle)return
  for(let i=-3;i<=3;i++)paño(m,x+i*w/6,y,.133,.029,h+.062,c,M.metal)
  for(const s of [-1,1]){
    paño(m,x,y+h*.415*s,.139,w+.073,.042,c,M.metal)
    paño(m,x,y+h*.53*s,.158,w+.185,.067,piedra)
  }
}

// La media luna se corta por el centro. Se ve el merengue blanco de
// frente y la yema tostada al mirar la vitrina desde un lado.
function mediaLuna(m,x,y,z,k){
  const n=6,h=y+.057,r=.141,bizcocho=0xd98b39,merengue=0xfff6df
  const p=(i,a,b)=>[x+a*Math.cos(i*Math.PI/n),b,z-a*Math.sin(i*Math.PI/n)]
  const borde=(i,j)=>p(i,r*Math.cos(j*Math.PI/6),h+.154*Math.sin(j*Math.PI/6))
  paño(m,x,y+.027,z,.287,.058,bizcocho)
  for(let i=0;i<n;i++){
    m.quad(p(i,r,y),p(i+1,r,y),p(i+1,r,h),p(i,r,h),bizcocho)
    m.tri([x,h,z],[x+r*Math.cos(i*Math.PI/n),h+.154*Math.sin(i*Math.PI/n),z],
      [x+r*Math.cos((i+1)*Math.PI/n),h+.154*Math.sin((i+1)*Math.PI/n),z],merengue)
    for(let j=0;j<2;j++)m.quad(borde(i,j),borde(i+1,j),borde(i+1,j+1),borde(i,j+1),
      j===0?0xffdc93:(k+i)%4?0xf9bd47:0xbb692e,M.porcelain)
    m.tri(borde(i,2),borde(i+1,2),[x,h+.154,z],(k+i)%3?0xffcf69:0xbb692e,M.porcelain)
  }
}

function vitrina(m,x,y){
  const crema=0xfff4d4
  paño(m,x,y+1.849,.064,3.124,2.039,piedra,M.marble)
  paño(m,x,y+1.842,.077,2.882,1.807,0x362936,M.glass)
  m.tri([x-1.602,y+2.849,.084],[x+1.602,y+2.849,.084],[x,y+3.038,.084],piedra,M.plaster)
  for(let j=0;j<2;j++){
    const h=y+1.009+.495*j
    m.box(x,h,.178,2.898,.057,.284,0xe1caaa,M.marble)
    for(let i=-3;i<=3;i++){
      const u=x+i*.374
      if(j===0){
        mediaLuna(m,u,h+.031,.276,i+3)
      }else{
        const glaseado=i%2?crema:0x623826
        m.post(u,h+.026,.174,.149,.112,glaseado,M.porcelain,8)
        m.post(u,h+.175,.174,.087,.063,crema,M.plaster,7,.015)
        m.post(u,h+.244,.174,.041,.027,guinda,M.porcelain,6)
      }
    }
  }
  for(const i of [-1,1])m.box(x+i*1.471,y+1.848,.169,.069,1.889,.318,oro,M.metal)
  paño(m,x,y+2.499,.163,2.856,.477,0xd4c9b0,M.shutter)
  paño(m,x,y+2.239,.169,2.85,.039,0xffdb94,M.lamp)
  letters(m,'MEDIAS LUNAS',[x,y+.778,.072],[1,0],1.847,.237,crema)
}

function marquesina(m,x,y,w,detalle){
  const a=x-w*.5,b=x+w*.5
  m.quad([a,y,.015],[a,y-.391,.922],[b,y-.391,.922],[b,y,.015],verde,M.tile,[0,0,1.43,5])
  m.quad([a,y,.014],[b,y,.014],[b,y-.392,.922],[a,y-.392,.922],0x23403a)
  if(!detalle)return paño(m,x,y+.51,-.08,w,.651,cal)
  m.box(x,y-.425,.918,w+.051,.091,.113,verde,M.tile)
  m.box(x,y+.073,-.122,w,.174,.375,cal)
  m.box(x,y+.774,-.131,w,.081,.224,cal)
  for(const s of [-1,0,1]){
    const u=x+s*(w/2-.186)
    m.box(u,y+.45,-.099,.213,.904,.311,cal)
    m.box(u,y+.948,-.104,.294,.099,.368,cal)
    m.ellipsoid(u,y+1.096,-.095,.109,.115,.109,cal,M.plaster,6,3)
  }
  for(let i=1;i<37;i++){
    const u=a+i*w/37
    m.tube([u,y,.016],[u,y-.389,.951],.057,.069,i%3?0x32715c:verde,M.tile,5,false)
    if(i%18===0 || i===19)continue
    for(const s of [-1,1])paño(m,u,y+.441+.228*s,.018,.137,.127,cal)
    paño(m,u,y+.437,.019,.075,.437,cal)
  }
  for(let j=0;j<7;j++){
    const u=a+.289+j*.228,h=y+.206+.21*Math.sin(j*.47)
    m.ellipsoid(u,h,-.199,.239,.174,.221,verde,M.plaster,6,3)
    m.ellipsoid(u+.04,h+.117,-.061,.132,.109,.112,0xad245c,M.plaster,5,3)
  }
}

function pasteleria(m,w,y,detalle){
  const x=.957
  hueco(m,-w/2+.752,y,.412,0x9e8774,detalle)
  for(const s of [-1,1])hueco(m,x+2.697*s,y,.622,piedra,detalle)
  if(detalle){
    vitrina(m,x,y)
    for(const s of [-1,1]){
      const u=x+3.785*s
      m.box(u,y+2.948,.136,.112,.32,.222,oro,M.metal)
      m.ellipsoid(u,y+3.134,.239,.109,.139,.109,cal,M.lamp,7,3)
      paño(m,u,y+1.419,.071,.547,.741,cal,M.plaster)
    }
    for(const u of [-2.341,-2.131,1.053])m.tube([x+u,y+3.329,.082],[x+u,y+3.329,.143],.074,.074,guinda,M.porcelain,8)
    letters(m,'ALMERÍA',[x-3.041,y+3.379,.101],[1,0],1.172,.306,0x75502e)
    letters(m,'PASTELERÍA',[x+3.012,y+3.379,.101],[1,0],1.636,.309,0x75502e)
    paño(m,-w/2+.788,y+2.998,.137,.376,.198,antracita)
    letters(m,'157',[-w/2+.788,y+2.997,.15],[1,0],.321,.187,cal)
  }else paño(m,x,y+1.849,.044,2.98,1.937,vidrio,M.window)
  letters(m,'LA GUINDA',[x,y+3.372,.11],[1,0],4.005,.786,0x744032)
  marquesina(m,.483,y+4.291,w-.936,detalle)
}

const fincas=[
  [0,6.874,0xe2b27a],[12.547,4.157,cal],[22.986,4.268,cal],
  [33.529,4.199,0xe4aa8f],[43.864,4.304,0xa05047],[54.389,6.773,0xe1beaa]
]

function casa(m,k,w,y,h,detalle){
  const c=k<3?0xd4bfad:k===3?0xb67965:0xc7957a
  paño(m,0,y+.171,.01,w,1.389,k===2?piedra:c,M.marble,[0,0,w/4,.55])
  if(detalle)m.box(0,h-.142,.067,w,.178,.229,k===4?0x754539:c)
  else paño(m,0,h-.142,.067,w,.178,c)
  if(k===2)return pasteleria(m,w,y,detalle)
  if(k===0){
    hueco(m,-w*.335,y,1.012,piedra,detalle)
    paño(m,0,y+5.109,.021,w,3.396,0xf4ddbe)
    for(const s of [-1,0,1]){
      const x=w*.336*s
      reja(m,x,y+5.132,s?1.073:1.324,antracita,detalle,s?1.332:1.747)
      if(s>=0)reja(m,x,y+1.794,1.121,antracita,detalle)
      const p=y+6.151
      m.tri([x-.879,p,.062],[x+.879,p,.062],[x,p+.286,.062],piedra)
    }
    if(detalle)m.box(0,y+3.46,.125,w,.153,.253,piedra)
    m.box(0,y+3.966,.238,1.866,.174,.698,cal)
  }else if(k===1){
    for(const s of [-1,1])reja(m,-.774+w*.265*s,y+1.612,1.106,antracita,detalle)
    reja(m,w*.404,y+1.309,1.303,cal,detalle,2.184)
  }else if(k===3){
    for(const s of [-1,0,1])reja(m,w*.347*s,y+1.821,s?1.36:.685,verde,detalle,s?1.539:.956)
  }else if(k===4){
    hueco(m,-3.994,y,1.093,c,detalle)
    if(detalle)m.box(-3.785,y+3.672,.287,2.957,.239,.792,0x964f3c,M.tile)
    for(const s of [-1,0,1])reja(m,1.363+w*.258*s,y+1.822,s?1.114:.748,cal,detalle)
  }else{
    for(const s of [-1,0,1]){
      reja(m,w*.33*s,y+4.937,1.36,cal,detalle)
      if(s)reja(m,w*.33*s,y+1.643,1.424,antracita,detalle)
    }
    reja(m,0,y+1.431,1.587,cal,detalle,2.473)
    paño(m,0,y+3.591,.063,w,.372,0xc19580)
  }
  if(detalle && k>0 && k<5){
    for(let i=0;i<23;i++)paño(m,((i+.5)/23-.5)*w,h-.306,.098,.189,.168,c)
  }
}

// La cartografía agrupa las seis viviendas en una sola manzana. Los
// linderos continúan hasta el fondo y cada azotea tiene su propia cota.
export function casasGuinda(m,b,city,detalle){
  const [a,c,d,e]=contorno(b),longitud=Math.hypot(a[0]-e[0],a[1]-e[1])
  for(const [k,[u,h,pintura]] of fincas.entries()){
    const l=u/longitud,r=k+1===fincas.length?1:fincas[k+1][0]/longitud
    const front=t=>along(e,a,t),fondo=t=>along(d,c,t)
    const outer=[front(r),fondo(r),fondo(l),front(l)]
    const datum=front((l+r)/2)
    volumen(m,{outer,datum},city,pintura,({i,w,wall,base})=>{
      wall()
      if(i===3)casa(m,k,w,.113,h,detalle)
      else if(i===1 || k===0 && i===2 || k===5 && i===0){
        const n=Math.max(2,Math.floor(w/4.319))
        for(let j=0;j<n;j++){
          const x=((j+.5)/n-.5)*w
          reja(m,x,base+1.931,1.112,antracita,detalle)
          if(h>6)reja(m,x,5.291,1.096,cal,false)
        }
        if(detalle)m.box(0,h-.14,.052,w,.171,.144,piedra)
      }
    },h,k===2?0xc8896f:0xd9ab8e)
  }
  return true
}

export function portalesIsla({m,w,y,top,filas,cota,detalle}){
  const n=filas[0].number
  paño(m,0,(y+top)/2,0,w,top-y,0xe5c1a6,M.plaster,[0,0,w/3,(top-y)/3])
  for(const h of [top-.168,top-3.719])paño(m,0,h,.075,w,.156,0xbe907d)
  const alto=cota(0)+3.517
  paño(m,0,alto,.066,w,.097,0xc9927a)
  for(const i of [-2,-1,0,1,2]){
    const x=i*w*.194
    if(i){
      reja(m,x,cota(x)+1.88,1.356,cal,detalle)
      if(detalle)paño(m,x,cota(x)+.328,.027,w*.194,.984,0xba8371)
    }
    for(let j=0;j<2;j++){
      const h=top-1.855-j*3.161,r=i===0?.767:1.358
      paño(m,x,h,.024,r+.1,1.418,piedra)
      paño(m,x,h,.041,r,1.314,vidrio,M.window)
      if(!detalle)continue
      const t=(+n+j+i+3)%4*.263
      if(t)paño(m,x,h+.658-t/2,.055,r,t,0xe7d8c6,M.shutter)
      paño(m,x,h,.053,.041,1.321,cal)
      m.box(x,h-.731,.073,r+.226,.081,.167,cal)
    }
  }
}
