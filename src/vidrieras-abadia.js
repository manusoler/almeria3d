import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'

const madera=0x291e24,oro=0xf5c778,piedra=0xffecd0
const paños=[0x4a7ea8,0xb7d2cb,0x35689c,0x688694]

// El nombre ocupa el ladrillo bajo las vidrieras y se repite en los
// dos faldones del toldo. Cada trazo varía de ancho como una pluma.
const trazos={
  L:[[[.011,.777,.017],[.118,.951,.083],[.278,.988,.138],[.536,.866,.076],[.702,.942,.016]],
     [[.364,.921,.146],[.282,.166,.167],[.088,.062,.047]],
     [[.017,-.018,.021],[.231,.099,.094],[.557,.033,.137],[.753,.192,.021]],
     [[.114,.557,.019],[.246,.646,.085],[.426,.524,.048],[.502,.583,.013]]],
  a:[[[.013,.544,.019],[.207,.676,.109],[.493,.541,.145],[.486,.157,.141],[.584,.032,.069],[.65,.089,.015]],
     [[.445,.488,.029],[.098,.361,.129],[.098,.108,.142],[.237,.039,.096],[.46,.162,.024]]],
  A:[[[.014,.787,.018],[.117,.949,.072],[.301,.987,.122],[.561,.843,.135],[.84,.086,.173],[.97,.151,.016]],
     [[.452,.89,.032],[.141,.088,.083]],[[.016,.005,.023],[.159,.088,.107],[.392,.015,.029]],
     [[.214,.427,.02],[.437,.512,.077],[.723,.393,.029]]],
  b:[[[.016,.954,.027],[.158,1.012,.154],[.14,.166,.148],[.397,.03,.112],[.603,.203,.022]],
     [[.172,.477,.02],[.372,.669,.09],[.541,.551,.159],[.541,.157,.124]]],
  d:[[[.075,.889,.023],[.245,.984,.102],[.523,.677,.165],[.523,.15,.142],[.62,.029,.052]],
     [[.467,.519,.03],[.268,.634,.099],[.113,.49,.143],[.113,.137,.139],[.269,.032,.097],[.488,.166,.022]]],
  í:[[[.016,.566,.019],[.131,.649,.109],[.189,.532,.151],[.177,.136,.146],[.288,.031,.067],[.371,.136,.02]],
     [[.095,.774,.025],[.292,.974,.117],[.36,.993,.019]]]
}
export function nombreAbadia(m,x,y,z,w,h,color=oro){
  const texto='La Abadía'
  const espaciado={L:.807,a:.709,A:1.034,b:.711,d:.713,í:.413,' ':.343}
  const largo=[...texto].reduce((n,c)=>n+espaciado[c],0)
  let u=-largo/2
  for(const letra of texto){
    for(const linea of trazos[letra]||[]){
      for(let j=1;j<linea.length;j++){
        const [a,b,r]=linea[j-1],[c,d,s]=linea[j]
        const l=Math.hypot(c-a,d-b),p=(i,k,t)=>{
          const du=(d-b)*t/(l*2),dv=(a-c)*t/(l*2)
          return [x+(i+u+du)*w/largo,y+(k+dv-.5)*h,z]
        }
        m.quad(p(a,b,-r),p(a,b,r),p(c,d,s),p(c,d,-s),color,M.metal)
      }
    }
    u+=espaciado[letra]
  }
}

export function letreroAbadia(m,x,y,z,w,detalle){
  const alto=Math.min(.706,w*.166)
  if(detalle){
    nombreAbadia(m,x+.022,y-.032,z,w,alto,0x68351d)
    nombreAbadia(m,x,y,z+.016,w,alto)
  }else letters(m,'La Abadía',[x,y,z],[1,0],w,alto*1.221,oro)
  letters(m,'CAFETERÍA - PUB',[x,y-alto*.847,z+.007],[1,0],w,alto*.7,madera)
}

export function vidriera(m,x,y,z,w,h,n,detalle){
  paño(m,x,y,z,w,h,piedra,M.marble)
  paño(m,x,y,z+.027,w-.124,h-.124,madera,M.iroko)
  const d=(w-.064)/n
  for(let i=0;i<n;i++){
    const u=x+d*(i-(n-1)/2)
    if(!detalle){
      paño(m,u,y,z+.043,d-.136,h-.26,paños[i%4],M.window)
      continue
    }
    // Dos arcos apuntados rematan las hojas de cada ventana.
    const bottom=y-h/2+.102,base=y+h*.165
    for(let j=0;j<4;j++){
      const a=u+d*(j-1.5)/4
      for(let k=0;k<3;k++){
        const dh=(base-bottom)/3
        paño(m,a,bottom+(k+.5)*dh,z+.054,d*.25-.041,dh-.045,paños[(i+j+3*k)%4],M.window)
      }
      const s=j%2?1:-1
      m.tri([a-d*.097,base,z+.054],[a+d*.097,base,z+.054],[a-s*d*.094,y+h*.394,z+.054],
        paños[(i+j+2)%4],M.window)
    }
    for(const s of [-1,0,1]){
      const r=Math.min(d,h)*.049
      m.tube([u+s*r*1.34,y+h*.327,z+.032],[u+s*r*1.34,y+h*.327,z+.058],r,r,piedra,M.glass,6)
    }
    m.box(u-d/2,y,z+.067,.071,h-.098,.139,madera,M.iroko)
  }
  m.box(x,y-h/2-.046,z+.094,w+.181,.162,.279,piedra,M.marble)
  if(detalle)m.box(x,y-h/2-.198,z+.08,w+.123,.129,.19,0xe5ccab,M.marble)
}
