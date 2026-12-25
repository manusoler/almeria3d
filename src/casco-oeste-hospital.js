import { along, distance, offset, pose, TAU } from './math.js'
import { M } from './mesh.js'
import { arcadeTop } from './architecture.js'
import { arco, contorno, cuarterones, frente, paño, parcela, volumen } from './levante-arquitectura.js'
import { volumenConPaso } from './porticos.js'
import { edificio } from './fincas.js'
import { letters } from './lettering.js'
import { vistaBarrio } from './vistas-barrio.js'
import { abrirPatio, accesoMuseo, huecosHospital, patiosHospital, radioMuseo } from './casco-oeste-patio.js'

const cal=0xfffaeb,crema=0xe6d4ba,piedra=0xc9ae8d,cantera=0xf5dfc2
const cristal=0x28414d,hierro=0x332c27,caoba=0x42281b,madera=0x643b26,teja=0xc77755
const alto=8.126

function forja(m,detalle){
  const y=4.847
  m.box(0,y-.166,.419,3.911,.221,1.091,piedra,M.ashlar)
  m.box(0,y-.034,.481,4.176,.126,1.167,crema,M.marble)
  m.box(0,y-.327,.368,3.581,.163,.916,crema,M.ashlar)
  for(const z of [.085,.961])m.box(0,y+z,1.021,3.958,.043,.071,hierro,M.metal)
  for(let i=-12;i<=12;i++)m.box(i*.163,y+.491,1.017,.027,.964,.033,hierro,M.metal)
  for(const s of [-1,1]){
    for(const z of [.085,.961])m.box(s*1.958,y+z,.537,.056,.046,1,hierro,M.metal)
    for(let i=1;i<6;i++)m.box(s*1.958,y+.481,.084+i*.153,.029,.964,.031,hierro,M.metal)
    if(!detalle)continue
    for(const t of [-1,1])for(let i=0;i<8;i++){
      const p=i=>[1.222*s+t*.149*Math.sin(i*Math.PI/4),y+.195+i*.079,1.053]
      m.tube(p(i),p(i+1),.015,.016,hierro,M.metal,4,false)
    }
    m.ellipsoid(s*1.958,y+1.037,1.026,.061,.092,.063,piedra,M.metal,7,4)
  }
}

function escudo(m,detalle){
  const y=8.183
  for(let i=0;i<14;i++){
    const p=(j,r)=>[Math.sin((j/14-.5)*1.956)*r,y-1.026+Math.cos((j/14-.5)*1.956)*r,.361]
    m.quad(p(i,1.444),p(i+1,1.444),p(i+1,1.64),p(i,1.64),crema,M.marble)
    const a=p(i,1.62),b=p(i+1,1.62)
    m.quad(a,b,[b[0],b[1],-.18],[a[0],a[1],-.18],piedra,M.ashlar)
    m.quad(p(i,1.44),p(i+1,1.44),[b[0],y-.299,.247],[a[0],y-.299,.247],cantera,M.ashlar)
  }
  m.box(0,y-.22,.311,2.471,.164,.49,crema,M.marble)
  m.ellipsoid(0,y-.136,.596,.377,.452,.143,piedra,M.marble,10,5)
  if(!detalle)return
  m.ellipsoid(0,y-.136,.688,.296,.369,.109,crema,M.marble,11,7)
  m.box(0,y-.124,.791,.043,.477,.042,piedra,M.marble)
  m.box(0,y-.153,.801,.421,.042,.034,piedra,M.marble)
  m.box(0,y+.254,.614,.519,.071,.168,hierro,M.metal)
  for(let i=-2;i<3;i++){
    const x=i*.108
    m.tube([x,y+.251,.617],[x*1.331,y+.36,.599],.019,.021,hierro,M.metal,5)
    m.ellipsoid(x*1.33,y+.376,.601,.038,.045,.04,hierro,M.metal,6,3)
  }
}

function pilastra(m,x,detalle){
  m.box(x,1.977,.211,.51,3.996,.469,crema,M.ashlar)
  m.box(x,.217,.227,.612,.566,.574,cantera,M.marble)
  m.box(x,3.949,.247,.611,1.033,.531,crema,M.marble)
  for(const y of [.487,3.482,3.895,4.361])m.box(x,y,.23,.708,.093,.631,piedra,M.marble)
  if(!detalle)return
  for(let i=-2;i<=2;i++)m.box(x+i*.096,1.997,.441,.047,2.852,.044,cantera,M.marble)
  for(const s of [-1,1]){
    for(let i=0;i<12;i++){
      const p=t=>{
        const r=.117-.00763*t
        return [x+s*(.164+r*Math.sin(t*TAU/9)),3.68+r*Math.cos(t*TAU/9),.561]
      }
      m.tube(p(i),p(i+1),.031,.028,piedra,M.marble,6,false)
    }
  }
}

function portada(m,detalle){
  m.box(0,2.452,.057,2.748,4.754,.188,cantera,M.ashlar)
  cuarterones(m,0,0,.178,1.842,3.714,caoba,detalle)
  for(const s of [-1,1]){
    pilastra(m,s*1.397,detalle)
    m.box(s*1.01,1.843,.256,.153,3.719,.219,crema,M.marble)
    if(detalle)for(const y of [.893,2.99])for(let i=0;i<10;i++){
      const p=j=>[s*.444+.194*Math.cos(j*TAU/10),y+.195*Math.sin(j*TAU/10),.331]
      m.tube(p(i),p(i+1),.026,.027,madera,M.iroko,5,false)
    }
  }
  m.box(0,3.765,.267,2.173,.157,.277,crema,M.marble)
  m.box(0,4.157,.266,.382,.619,.411,crema,M.marble)
  m.box(0,6.232,.101,1.353,2.902,.167,cristal,M.window)
  for(const s of [-1,1]){
    m.box(s*.768,6.299,.181,.227,3.017,.296,crema,M.marble)
    m.box(s*.837,7.435,.257,.334,.543,.424,piedra,M.marble)
    m.box(s*.824,7.692,.319,.465,.143,.449,crema,M.marble)
    if(detalle){
      m.post(s*1.197,4.267,.345,.317,.183,cantera,M.marble,7,.292)
      m.box(s*2.841,4.163,.086,.093,8.314,.11,0x826946,M.metal)
    }
  }
  for(let j=1;j<=5;j++)m.box(0,4.831+j*.483,.223,1.394,.048,.077,caoba,M.iroko)
  m.box(0,6.201,.217,.074,2.819,.081,caoba,M.iroko)
  forja(m,detalle)
  escudo(m,detalle)
}

function vano(m,x,y,w,h,detalle,medioPunto=false){
  const r=w/2,k=y+h-(medioPunto?r:0)
  paño(m,x,(y+k)/2,.127,w+.16,k-y+.172,cantera,M.ashlar)
  paño(m,x,(y+k)/2,.158,w,k-y,cristal,M.window)
  if(medioPunto){
    const n=detalle?8:4
    for(let i=0;i<n;i++){
      const p=j=>[x+Math.cos(j*Math.PI/n)*r,k+Math.sin(j*Math.PI/n)*r,.159]
      m.tri([x,k,.159],p(i),p(i+1),cristal,M.window,[0,0,1])
    }
    if(detalle)arco(m,x,k,.184,r,.154,cantera,12)
  }
  if(detalle){
    m.box(x,y-.05,.143,w+.29,.133,.281,crema,M.marble)
    m.box(x,(y+k)/2,.177,.058,k-y,.052,caoba,M.iroko)
    m.box(x,k-.531,.181,w,.06,.053,caoba,M.iroko)
    for(const s of [-1,1])m.box(x+s*w/2,(y+k)/2,.174,.067,k-y,.046,caoba,M.iroko)
  }
}

function verja(m,x,y,w,h){
  for(const s of [-1,0,1])paño(m,x,y+s*h*.452,.238,w,.053,hierro,M.metal)
  for(let i=-5;i<=5;i++)paño(m,x+w*i/10,y,.243,.033,h,hierro,M.metal)
}

function rotulo(m,x,z){
  m.box(x,2.549,z,1.968,.664,.061,0x383531,M.metal)
  letters(m,'MUREC',[x,2.598,z+.037],[1,0],1.649,.336,cal)
  m.box(x,2.349,z+.047,1.622,.022,.021,crema,M.metal)
}

function entradaMuseo(m,base,techo,detalle){
  const x=accesoMuseo,y=base+2.214,r=radioMuseo
  arcadeTop(m,x,y,.095,r,y+r+.261,.528,.163,cantera,crema,detalle?18:8)
  m.box(x,(y+r+.261+techo)/2,.012,2*r,techo-y-r-.261,.117,cantera,M.ashlar)
  for(const s of [-1,1])m.box(x+s*(r+.09),y-1.134,.148,.175,2.274,.136,crema,M.ashlar)
  m.box(x,y+r+.132,.223,.201,.272,.114,crema,M.ashlar)
  rotulo(m,x+2.619,.174)
}

function zocalo(m,l,r,bajo,alto){
  if(r-l<.061)return
  const w=r-l,x=(l+r)/2
  m.box(x,(bajo+alto)/2,.012,w,alto-bajo,.117,cantera,M.ashlar)
  m.box(x,bajo+.531,.053,w,.718,.157,0x9e836d,M.ashlar)
  m.box(x,bajo+.916,.071,w,.093,.201,crema,M.marble)
}

function hospicio(m,l,r,top,base,detalle,arriba,capilla=false){
  const ancho=r-l
  if(ancho<1.582)return
  const n=Math.max(1,Math.round(ancho/(capilla?5.731:4.578))),paso=ancho/n
  for(let j=0;j<=n;j++){
    const x=l+paso*j
    m.box(x,(base+top)/2,.086,.409,top-base,.218,piedra,M.ashlar)
    if(detalle)for(const h of [base+.241,top-.161])m.box(x,h,.087,.57,.267,.256,crema,M.marble)
    if(j===n)continue
    const u=x+paso/2
    if(arriba){
      vano(m,u,base+1.016,capilla?1.536:1.324,2.013,detalle,capilla)
      if(detalle && !capilla)verja(m,u,base+2.023,1.326,1.991)
    }else{
      vano(m,u,base+1.121,1.537,Math.min(2.802,top-base-1.339),detalle,true)
      if(detalle)verja(m,u,base+2.121,1.552,2.006)
    }
  }
  m.box((l+r)/2,top-.126,.146,ancho,.204,.335,crema,M.marble)
  m.box((l+r)/2,top-.298,.109,ancho,.141,.242,piedra,M.ashlar)
}

function cubierta(m,b,city,detalle){
  const p=contorno(b),y=city.land.base(b.cx,b.cz)+b.height+.025
  const q=b.holes[0],esquinas=[p[15],p[14],p[9],along(p[4],p[5],.371)]
  const borde=(i,k,h)=>{const [x,z]=along(esquinas[i],q[i],k);return [x,y+h,z]}
  for(let i=0;i<4;i++){
    const j=(i+1)%4,a=borde(i,.49,1.413),d=borde(j,.49,1.413)
    const l=distance(esquinas[i],esquinas[j])
    m.quad(borde(i,0,0),a,d,borde(j,0,0),teja,M.brick,[0,0,1.921,l/3.889])
    m.quad(borde(j,1,.078),d,a,borde(i,1,.078),teja,M.brick,[0,0,1.691,l/3.889])
    m.tube(a,d,.159,.159,0x9e573b,M.brick,detalle?8:5)
    m.tube(borde(i,0,0),a,.094,.094,0xb96945,M.brick,5)
  }
  const f=frente(p,15),w=32.712
  m.at(pose(f.x,y,f.z,f.yaw),()=>{
    for(const signo of [-1,1]){
      const z=4.851*signo-5.017
      m.quad([-w/2,0,z],[-w/2,2.042,-5.017],[w/2,2.042,-5.017],[w/2,0,z],
        teja,M.brick,[0,0,1.652,w/3.773])
      m.tri([w/2*signo,2.042,-5.017],[w/2*signo,0,-.166],[w/2*signo,0,-9.868],crema,M.plaster)
    }
    m.box(0,2.054,-5.017,w+.114,.169,.236,0xc06541,M.brick)
  })
}

function hospital(m,b,city,detalle){
  if(!city.survey)return hospitalLocal(m,b,city,detalle)
  const {clearance:paso,height}=b
  const arriba=({i,w,base,wall})=>{
    wall()
    m.box(0,height-.128,.083,w+.069,.267,.238,crema,M.marble)
    if(i===14){
      m.at(pose(0,base,0),()=>portada(m,detalle))
      entradaMuseo(m,base-.047,paso,detalle)
      for(const x of [-14.013,-7.343,7.315,14.043]){
        vano(m,x,5.379,1.279,1.827,detalle)
        m.box(x,4.928,.109,1.419,.763,.156,crema,M.ashlar)
        m.box(x,4.584,.192,1.412,.079,.053,piedra,M.marble)
      }
    }else if(i<=3 || i===15)hospicio(m,-w/2,w/2,height,paso,detalle,true,i===15)
    else if(w>3.329){
      const n=Math.max(1,Math.round(w/4.677))
      for(let j=0;j<n;j++)vano(m,(j+.5-n/2)*w/n,5.186,1.282,2.093,false,true)
    }
  }
  const abajo=({i,patio,l,r,low,base,top})=>{
    if(patio || r-l<.08)return
    if(i===14){
      zocalo(m,l,r,low,top)
      for(const x of [-14.531,7.596,11.535,15.791])if(x>l && x<r)
        vano(m,x,base+.871,1.061,2.14,detalle,x<0)
    }else if(i<=3 || i===15){
      m.box((l+r)/2,base+.152,.054,r-l,1.163,.143,cantera,M.ashlar)
      hospicio(m,l,r,top,base,detalle,false,i===15)
    }else{
      zocalo(m,l,r,low,base+.478)
      const n=Math.floor((r-l)/3.719)
      for(let j=0;j<n;j++)vano(m,l+(j+.5)*(r-l)/n,base+.934,1.1,2.173,false)
    }
  }
  volumenConPaso(m,{...b,holes:huecosHospital(b)},city,detalle,cal,arriba,abajo,0xc38264)
  patiosHospital(m,b,city,detalle)
  cubierta(m,b,city,detalle)
  return true
}

// La manzana local se reparte en fincas estrechas. Al conservar cada
// huella hay tres cuerpos alineados y se mantienen las entradas laterales.
function hospitalLocal(m,b,city,detalle,ala=0){
  return volumen(m,b,city,cal,({i,w,base,wall,low})=>{
    wall()
    m.box(0,alto-.176,.115,w+.037,.263,.249,crema,M.marble)
    if(ala===1 && i===3){
      hospicio(m,-w/2,w/2,4.053,base,detalle,false)
      hospicio(m,-w/2,w/2,alto,4.053,detalle,true)
      return
    }
    zocalo(m,-w/2,w/2,low,4.076)
    if(i!==3){
      for(const s of [-1,1])vano(m,s*w*.251,5.176,1.296,1.912,false,true)
      return
    }
    if(!ala){
      for(const s of [-1,1]){
        m.box(s*w/2,alto/2,-.057,.716,alto,.558,crema,M.ashlar)
        m.box(s*w/2,alto-.146,-.036,.761,.305,.624,crema,M.marble)
      }
      m.at(pose(0,base,0),()=>portada(m,detalle))
    }
    else{
      vano(m,2.229,base+.017,2.154,3.36,detalle,true)
      rotulo(m,-.128,.169)
    }
    for(const s of [-1,1]){
      vano(m,s*3.455,5.341,1.215,1.962,detalle)
      if(!ala || s<0)vano(m,s*3.455,base+.848,1.105,2.109,detalle)
    }
  },alto,teja)
}

export function hospitalProvincial(world){
  const {city}=world
  const b=edificio(city,{barrio:'Casco histórico',key:'Murec',nombre:'Hospital de Santa María Magdalena',
    descripcion:'MUREC · portada de Santa María Magdalena',dibuja:hospital,alto,pasaje:true,hora:8.893,
    real:[-412.59,318.88,14,[-4.12,10.58,-.203]],local:[-423.99,363.07,3,[-3.95,13.314,-.166]]})
  if(!b)return
  if(city.survey){
    abrirPatio(city,b)
    const {x,z,yaw}=frente(contorno(b),1)
    vistaBarrio(city,'Casco histórico',{key:'Hospicio',description:'Antiguo Hospicio · fachada del Parque',hour:15.812,
      access:offset([x,z],4.86,15.74,yaw),face:[x,z],pitch:-.142})
  }else{
    for(const [x,z,lado] of [[-433.18,358.36,-1],[-414.2,366.48,1]]){
      const t=parcela(city,x,z,'')
      if(!t)continue
      t.height=alto
      t.modelo=(m,b,city,d)=>hospitalLocal(m,b,city,d,lado)
    }
  }
}
