import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'

const cal=0xfffaeb,carbon=0x262727,verde=0x086647,rojo=0xbc2130,oro=0xf8ce5a

function rotulo(m,nombre,x,y,z,w,h,color=cal,mat=M.backlit){
  letters(m,nombre,[x,y,z],[1,0],w,h,color,null,mat)
}

function local(m,w,h,cerco,fila,detalle,puerta=true){
  const n=Math.max(2,Math.round(w/1.26)),d=w/n
  paño(m,0,h/2-.224,.031,w,h+.458,cerco,M.metal)
  paño(m,0,h/2,.067,w-.102,h,0xf8ecda,M.grocers,[.003,.25*fila+.004,.997,.25*fila+.246])
  m.box(0,.122,.091,w,.147,.162,cerco,M.marble)
  m.box(0,h-.168,.087,w,.068,.134,cerco,M.metal)
  for(let i=0;i<=n;i++)
    m.box((i-n/2)*d,h*.5,.087,.07,h,.132,cerco,M.metal)
  if(!puerta)return
  for(const s of [-1,1]){
    const x=s*.357
    paño(m,x,1.173,.161,.714,2.351,cerco,M.metal)
    paño(m,x,1.182,.177,.606,2.163,0x405554,M.glass)
    if(detalle)m.box(s*.133,1.073,.226,.041,.506,.063,cal,M.chrome)
  }
}

function columna(m,x,h,palabra,base,tinta){
  m.box(x,h*.5-.154,.127,.614,h+.309,.251,base,M.metal)
  const d=(h-.294)/palabra.length
  for(let i=0;i<palabra.length;i++)
    rotulo(m,palabra[i],x,h-.085-d*(i+.5),.271,.435,d*1.181,tinta)
}

export function chilecito(m,t,w,h,detalle){
  const a=h-.803
  local(m,w,a,carbon,1,detalle)
  m.box(0,h-.429,.112,w,.763,.234,cal,M.metal)
  rotulo(m,'El Chilecito',0,h-.432,.251,w-1.228,.652,rojo)
  columna(m,.308-w/2,h-.044,'PIZZA',verde,oro)
  columna(m,w/2-.308,h-.044,'TAQUERÍA',rojo,0x65ce87)
  if(detalle){
    // Caballete de la carta pegado a la esquina de Salitre.
    const x=w/2-.952
    for(const s of [-1,1])m.box(x+.293*s,.671,.421,.042,1.283,.048,carbon,M.metal)
    m.box(x,.877,.407,.731,1.137,.06,0xffedcd,M.plaster)
    rotulo(m,'CHILECITO',x,1.332,.446,.66,.145,rojo,M.decal)
    for(const [i,n] of ['TACOS','BURRITOS','PIZZAS'].entries()){
      const y=1.173-.309*i
      rotulo(m,n,x,y,.451,.631,.11,verde,M.decal)
      for(let j=0;j<3;j++)paño(m,x,y-.086-.036*j,.447,.444-j*.041,.016,carbon)
    }
  }
  return true
}

export function lateralChilecito(m,x,y,w,h,detalle){
  const a=h-.813
  paño(m,x,y+h/2-.183,.043,w,h+.38,verde)
  paño(m,x+.27,y+a*.5,.07,w-.694,a,0xf5ebca,M.grocers,[.012,.269,.648,.498])
  m.box(x,y+h-.44,.107,w,.786,.196,verde,M.metal)
  rotulo(m,'El Chilecito',x,y+h-.441,.227,w-.314,.492)
  if(!detalle)return
  for(const [i,s] of ['Tacos','Burritos','Enrolados'].entries()){
    const b=y+a*.72-.375*i
    paño(m,x+.242,b,.081,1.622,.332,cal,M.metal)
    rotulo(m,s,x+.242,b,.111,1.487,.258,carbon,M.decal)
  }
  m.box(x-w/2+.319,y+1.436,.132,.434,.886,.127,carbon,M.metal)
}

export function barAnfiteatro(m,t,w,h,detalle){
  const pino=0x294538
  local(m,w,h-.538,carbon,0,detalle,!!t)
  const x=w*.5,a=h-.123,b=Math.min(2.793,a-.189),d=1.712
  m.box(0,h-.425,.102,w,.708,.179,pino,M.metal)
  m.quad([-x,a,.09],[-x,b,d],[x,b,d],[x,a,.09],pino,M.cloth)
  m.box(0,b-.149,d,w,.299,.051,pino,M.cloth)
  rotulo(m,t?'Café   Anfiteatro':'Anfiteatro',0,b-.152,d+.046,w-.543,.286)
  if(detalle)for(const s of [-1,1]){
    const u=s*(x-.173)
    m.tube([u,b-.576,.166],[u,b-.064,d],.031,.031,carbon,M.metal,5)
    paño(m,u,1.279,.152,.073,2.483,pino,M.metal)
    paño(m,s*(x-.731),b-.158,d+.049,.819,.029,oro,M.metal)
  }
  return true
}

export function elDorado(m,t,w,h,detalle){
  local(m,w,h-.753,carbon,0,detalle)
  m.box(0,h-.356,.138,w,.718,.227,carbon,M.metal)
  rotulo(m,'TATTOO',0,h-.333,.266,w-.316,.68)
  for(const s of [-1,1])paño(m,s*(w*.25+.36),(h-.726)*.5,.165,w*.5-.792,h-.727,carbon,M.glass)
  const x=-w*.25-.36
  // Tubo de neón sobre vidrio negro.
  for(const s of [-1,1]){
    let a=[x,1.173,.227]
    for(const [u,v] of [[.364,.426],[.392,.615],[.267,.758],[.125,.758],[0,.624]]){
      const b=[x+s*u,1.173+v,.227]
      m.tube(a,b,.032,.032,0xff3687,M.light,6)
      a=b
    }
  }
  rotulo(m,'El Dorado',-x,1.637,.211,1.281,.248,oro)
  rotulo(m,'Electric Tattoo',-x,1.393,.211,1.237,.134)
  return true
}

export function lolita(m,t,w,h,detalle){
  const a=h-.647,x=w*.247,rosa=0xd49d9f
  paño(m,0,h/2-.181,.041,w,h+.391,cal,M.marble)
  m.box(0,h-.388,.129,w,.589,.242,rosa,M.plaster)
  rotulo(m,'Lolita Nails',0,h-.383,.268,w-.486,.49)
  for(const s of [-1,1]){
    paño(m,s*x,a/2,.081,w*.5-.193,a-.159,0x535350,M.glass)
    paño(m,s*x,a/2,.092,w*.5-.252,a-.229,0xdbcabf,M.window)
  }
  m.box(x+.862,1.176,.192,.042,.681,.119,cal,M.chrome)
  if(!detalle)return true
  const tonos=[0xf1dfd7,rosa,0xe06269,0xb0193d,0x6a2846,0x442034]
  for(let i=0;i<3;i++){
    const y=.749+.392*i
    m.box(-x,y,.179,2.073,.057,.168,cal,M.marble)
    for(let k=0;k<12;k++){
      const u=-x+(k-5.5)*.159
      m.box(u,y+.115,.186,.101,.161,.093,tonos[((k>>1)+i)%tonos.length],M.glass)
      m.box(u,y+.252,.184,.073,.12,.064,carbon,M.metal)
    }
  }
  return true
}

export function laCalle(m,t,w,h,detalle){
  local(m,w,h-.691,carbon,0,detalle)
  m.box(0,h-.434,.182,w,.806,.283,0x461e23,M.iroko)
  rotulo(m,'Rock Café',w*.276,h-.431,.341,w*.382,.344)
  const centro=-w*.232
  if(!detalle)rotulo(m,'La Calle',centro,h-.436,.34,2.784,.561,0xff4d50)
  else{
    // Un solo trazo rojo de tubo para cada letra, sobre el dintel.
    const a=[[.26,.165],[.16,.22],[.061,.158],[.03,.026],[.097,0],[.24,.09],[.27,.214],[.234,.022],[.371,.055]]
    const l=[[0,.093],[.193,.412],[.186,.54],[.123,.505],[.02,.216],[.031,.022],[.223,.075]]
    for(const [inicio,trazo] of [
      [0,[[.282,.421],[.369,.518],[.246,.536],[.108,.434],[.063,.328],[.222,.123],[.176,.021],[.055,0],[0,.071],[.096,.123],[.372,.031]]],
      [.344,a],[.918,[[.447,.393],[.462,.504],[.307,.538],[.127,.41],[.037,.234],[.033,.089],[.115,0],[.366,.089]]],
      [1.29,a],[1.637,l],[1.864,l],[2.102,[[0,.073],[.212,.159],[.194,.229],[.083,.218],[.032,.121],[.055,.029],[.167,.013],[.363,.112]]]
    ]){
      let p
      for(const [u,v] of trazo){
        const q=[centro-1.244+inicio+u,h-.713+v,.361]
        if(p)m.tube(p,q,.021,.021,0xff454b,M.light,5)
        p=q
      }
    }
  }
  return true
}
