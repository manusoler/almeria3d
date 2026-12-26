import { frontage, prism } from './facade.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { along, distance, offset, pose } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { drawFronts } from './tiendas.js'

const gris=0xaaa79f,cemento=0xbeb9ad,oscuro=0x4d4d4b,negro=0x232528,aluminio=0xc9cbc8
const cuerpo=7.016,salida=.91,lados=[-1,1]
const ricardos=[.092,2.1,7.5,12.9],paseo=[.432,4.532,7.432]
export const portalGoya=ricardos[1],vitrinaGoya=paseo[1]

// Prolongar cada vuelo hasta la bisectriz real del chaflán. Los dos
// encuentros son distintos porque Ricardos y el Paseo no son ortogonales.
function esquina(p){
  const a=frente(p,0),b=frente(p,1),c=frente(p,2)
  const t=Math.tan((a.yaw-b.yaw)/2),u=Math.tan((b.yaw-c.yaw)/2)
  const ricardos=(x,d)=>offset(p[0],x,d,a.yaw),paseo=(x,d)=>offset(p[2],x,d,c.yaw)
  const linea=d=>[ricardos(.064,d),ricardos(a.w+t*d,d),paseo(-u*d,d),paseo(c.w-.059,d)]
  return {ricardos,paseo,linea,ancho:a.w}
}

function pilar(m,x,detalle){
  const pico=[x,.227]
  prism(m,[[x-.339,-.027],pico,[x+.339,-.027],[x,-.313]],-.577,cuerpo,cemento)
  for(const s of lados){
    // Los brazos de la V unen el pilar a la viga exterior, dejando
    // pasar luz entre el hormigón y la cristalera del entresuelo.
    const brazo=[[x-.121,.038],[x+.121,.038],[x+s*.74+.146,.854],[x+s*.74-.146,.854]]
    prism(m,brazo,3.456,4.036,gris,M.plaster,cemento,true)
    if(detalle)for(let k=1;k<=3;k++)
      paño(m,x+s*(k*.074),1.622,.239-k*.055,.013,3.22,0x928e85)
    const base=(u,y,v)=>[x+s*u,cuerpo-y,v]
    const a=base(.013,.861,.128),b=base(.602,.251,.911)
    const c=base(.883,.251,.911),d=base(.278,.861,.128)
    const e=base(.013,.166,.128),f=base(.602,.166,.911)
    const g=base(.883,.166,.911),h=base(.278,.166,.128)
    m.quad(a,b,c,d,gris,M.plaster)
    m.quad(a,e,f,b,cemento,M.plaster)
    m.quad(c,g,h,d,cemento,M.plaster)
    m.quad(b,f,g,c,cemento,M.plaster)
  }
}

function baseGoya(m,{i,w,low,wall},detalle){
  if(i>2)return wall()
  const l=-w/2,r=w/2
  const inicio=i===0?portalGoya:0
  const f=i===0?[inicio,ricardos[2],w]:i===2?[0,paseo[0],3.316,vitrinaGoya]:[0,w]
  for(let k=1;k<f.length;k++){
    const a=f[k]-f[k-1],x=l+f[k]-a/2
    const cierre=i===0?k===1:i===2 && k===3
    paño(m,x,(3.526+low)/2,0,a,3.526-low,negro,M.metal)
    if(cierre)paño(m,x,1.584,.019,a-.236,3.474,0x676863,M.shutter,[0,0,a,3.468])
    else{
      paño(m,x,1.524,.027,a-.139,2.964,0x354248,M.window)
      m.box(x,3.223,.046,a,.423,.157,negro,M.metal)
      m.box(x,.013,.036,a,.273,.13,oscuro,M.marble)
      if(detalle){
        const n=Math.ceil(a/1.317)
        for(let j=1;j<n;j++)m.box(x+a*(j/n-.5),1.582,.073,.043,3.137,.082,oscuro,M.metal)
        for(const y of [.288,1.327,2.446])paño(m,x,y,.07,a,.044,gris,M.metal)
      }
    }
  }
  if(i===1){
    m.quad([l,3.427,.126],[l,2.923,.896],[r,2.923,.896],[r,3.427,.126],negro,M.cloth)
    paño(m,0,2.834,.896,w,.192,negro,M.cloth)
    letters(m,'26',[0,2.836,.912],[1,0],.481,.273,aluminio)
    letters(m,'EDIFICIO',[0,3.74,.905],[1,0],1.543,.395,0x373635)
  }
  if(i!==1)letters(m,'GOYA',[i===0?r-1.228:l+1.173,3.741,.909],[1,0],2.116,.533,0x373635)
  if(i===0){
    wall(l,l+.113,low,3.534)
    m.box(l+1.141,3.498,.307,2.301,.912,.753,cemento,M.plaster)
    if(detalle)placaCalle(m,l+3.227,2.746,'RICARDOS')
  }else if(i===2)wall(l+7.672,r,low,3.498)
  wall(l,r,3.488,cuerpo,oscuro,M.metal)
  const n=Math.round((w-inicio)/1.135),d=(w-inicio)/n
  for(let j=0;j<n;j++){
    const x=l+inicio+d*(j+.5)
    paño(m,x,5.324,.031,d-.057,2.465,j%3?0x465760:0x546167,M.window)
    if(detalle)paño(m,x,5.854,.063,d,.067,aluminio,M.metal)
  }
  if(i===0)for(let j=0;j<12;j++)
    m.box(l+inicio/2,4.103+j*.244,.123,inicio,.137,.357,cemento,M.plaster)
  if(i!==1)for(const x of i===0?ricardos:paseo)pilar(m,l+x,detalle)
}

// Planta tipo de Vallejo y De la Fuente. Los ejes de Ricardos distan
// 5,40 m y los del Paseo 4,10 y 2,90 m. El mirador gana fondo sobre
// el chaflán del bajo con dos paños de unos 2,20 m a los lados.
function perfil({ricardos:r,paseo:p,ancho:w},q){
  const [,,a,b]=ricardos,[c,d,f]=paseo
  const pliegue=(lado,x,ancho)=>[lado(x-ancho,salida),lado(x,.012),lado(x+ancho,salida)]
  return [r(portalGoya,0),r(portalGoya+.689,salida),...pliegue(r,a,.689),...pliegue(r,b,.689),
    r(w+2.512,salida),p(-2.412,salida),...pliegue(p,c,.639),...pliegue(p,d,.639),
    p(f-.639,salida),p(f,.012),q[3],q[4],r(-1.215,-6.431),r(portalGoya,-6.431)]
}

function vivienda(m,{i,w,wall},alto,detalle){
  const h=(alto-cuerpo)/8
  if(i>=17)return wall()
  const ciego=i===1 || i===4,galeria=i===7 || i===8 || i===9 || i===12 || i===15
  const azulejo=0xacb9ca
  if(ciego){
    paño(m,0,(alto+cuerpo)/2,0,w,alto-cuerpo,azulejo,M.tile,[0,0,w/.381,(alto-cuerpo)/.762])
    return
  }
  for(let j=0;j<8;j++){
    const y=cuerpo+h*j,d=y+h*.244,a=h*.483
    paño(m,0,d,.012,w+.016,a,azulejo,M.tile,[0,0,w/.381,a/.762])
    paño(m,0,y+h*.743,0,w+.011,h*.526,oscuro,M.metal)
    if(galeria){
      const u=(i+j)%3===1?.5:0,v=(j+2*i)%4===0?.5:0
      const recorte=i===8?.154:i===12?.078:.104
      paño(m,0,y+h*.739,.019,w-.075,h*.472,0xb5b7bc,M.veranda,[u+recorte,v+.019,u+.5-recorte,v+.19])
      if((j+2*i)%5===1)paño(m,0,y+h*.837,.032,w-.087,h*.304,0xb9b6aa,M.shutter,[0,0,w,.966])
      if(detalle)paño(m,0,y+h*.737,.038,.057,h*.482,aluminio,M.metal)
    }else{
      paño(m,0,y+h*.74,.024,w-.086,h*.468,0x43515a,M.window)
      if(detalle && (i+j)%4===1)paño(m,0,y+h*.801,.037,w-.105,.944,0xbfb9ad,M.shutter,[0,0,1,1])
    }
    if(detalle){
      for(const s of lados)paño(m,s*(w/2-.022),y+h*.739,.045,.045,h*.462,aluminio,M.metal)
      m.box(0,y+h*.484,.027,w,.061,.095,gris,M.metal)
      m.box(0,y+.016,.041,w,.046,.128,cemento,M.marble)
    }
  }
}

function jardineras(m,p,i,alto,detalle){
  const a=along(p[i],p[i-1],.927),b=along(p[i],p[i+1],.927)
  for(let j=0;j<8;j++){
    const y=cuerpo+(alto-cuerpo)*j/8+.461
    prism(m,[a,p[i],b],y-.242,y,gris,M.plaster,0x5e493a)
    m.tri([a[0],y-.241,a[1]],[p[i][0],y-.913,p[i][1]],[b[0],y-.241,b[1]],cemento,M.plaster)
    if(detalle)frontage(m,a,b,w=>{
      for(const h of [.052,.164])m.box(0,y-h,.021,w,.039,.049,cemento,M.plaster)
    })
    if(!detalle || (i+j)%3)continue
    for(const u of [.31,.59,.731]){
      const [x,z]=along(along(a,b,u),p[i],.267)
      m.ellipsoid(x,y+.103,z,.18,.183,.143,u>.41?0x677e48:0x4c6036,M.grass,6,3)
    }
  }
}

export function edificioGoya(m,b,city,detalle){
  const p=contorno(b),e=esquina(p),y=city.land.base(b.cx,b.cz)
  for(const ts of b.facades.values())drawFronts(m,ts,city,y+b.height,y+3.488,detalle)
  volumen(m,b,city,cemento,d=>baseGoya(m,d,detalle),cuerpo)
  const q=perfil(e,p)
  m.at(pose(0,y,0),()=>{
    prism(m,[...e.linea(.891),...e.linea(.612).reverse()],3.397,4.112,gris,M.plaster,cemento,true)
    prism(m,q,cuerpo-.207,cuerpo,cemento,M.plaster,null,true)
    const r=e.ricardos,s=e.paseo
    // La viga de coronación pasa sobre las cuatro hendiduras.
    const coronacion=[q[0],r(2.785,.969),r(e.ancho+2.542,.969),s(-2.441,.969),s(6.781,.969),...q.slice(17)]
    prism(m,coronacion,b.height-.463,b.height+.081,cemento,M.plaster,gris,true)
    for(let i=0;i<5;i++)frontage(m,coronacion[i],coronacion[i+1],w=>{
      m.box(0,b.height+.414,-.091,w+.044,.716,.203,cemento,M.plaster)
      m.box(0,b.height+.813,-.092,w+.072,.093,.267,gris,M.marble)
      if(detalle)for(let k=0;k<3;k++)paño(m,0,b.height+.027+.271*k,.023,w,.031,0x776e62)
    })
    for(const i of [6,11])jardineras(m,q,i,b.height,detalle)
  })
  return volumen(m,{...b,outer:q,minHeight:cuerpo},city,cemento,d=>vivienda(m,d,b.height,detalle))
}

// Entre la cornisa y el casetón troncopiramidal queda una terraza.
export function aticosGoya(m,b,city,detalle,bajo){
  const p=contorno(b),y=city.land.base(...b.datum),h=b.minHeight+3.113
  const {ricardos:r,paseo:f,ancho:w}=esquina(contorno(bajo))
  const primero=[p[0],r(portalGoya,-1.965),r(w-1.06,-1.965),f(.919,-1.89),f(7.749,-1.89),...p.slice(4)]
  m.at(pose(0,y,0),()=>{
    prism(m,primero,b.minHeight,h,gris,M.plaster,cemento)
    for(let i=1;i<=3;i++)frontage(m,primero[i],primero[i+1],w=>{
      paño(m,0,h-1.752,.037,w-.091,1.468,0x42545a,M.window)
      m.box(0,h-.154,.108,w+.132,.321,.424,cemento,M.plaster)
      if(detalle)for(let k=1;k<w;k++)paño(m,k-w/2,h-1.755,.063,.071,1.468,aluminio,M.metal)
    })
    const cima=p.map(v=>along(v,[b.cx,b.cz],.173))
    for(let i=0;i<p.length;i++){
      const j=(i+1)%p.length,[x,z]=p[i],[u,v]=p[j],[a,c]=cima[i],[d,f]=cima[j]
      m.quad([x,h,z],[u,h,v],[d,b.height,f],[a,b.height,c],cemento,M.plaster,
        [0,0,distance(p[i],p[j])/3,1])
      if(i===1 || i===2){
        const yaw=frente(p,i).yaw
        const punto=(k,t)=>{
          const centro=along(along(p[i],p[j],k),along(cima[i],cima[j],k),t)
          const [px,pz]=offset(centro,0,.026,yaw)
          return [px,h+(b.height-h)*t,pz]
        }
        for(const k of [.114,.476,.657])
          m.quad(punto(k,.296),punto(k+.126,.296),punto(k+.126,.665),punto(k,.665),oscuro,M.shutter)
      }
    }
    m.polygon(cima,b.height,gris,M.plaster)
  })
  return true
}
