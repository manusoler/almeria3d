import { M } from './mesh.js'
import { offset, pose } from './math.js'
import { entryFrame, glazing, grey, nameplate } from './academic.js'
import { forecourt } from './forecourt.js'
import { campusFrame } from './ual-plan.js'
import { contorno, frente, libre, paño, parcela, volumen } from './levante-arquitectura.js'
import { cal, crema, verde, mata, panel } from './levante-jardin.js'
import { agave } from './nature.js'
import { boulder } from './coast.js'
import { letters } from './lettering.js'
import { surface } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'
import { cientificoLocal, jardinSal } from './levante-campus-local.js'

const alabastro=0xf3ebdf,aluminio=0xc4c5c6,gris=0x5d5c59,terracota=0xb76c54
const salon=1.414,entrada=-10.129

// Una banda de lamas se dobla sobre las esquinas de los laboratorios.
// Detrás se ven los montantes de las ventanas y los cantos de los forjados.
function celosia(m,x,y,w,h,detail){
  const n=Math.max(2,Math.round(w/1.524)),dx=w/n
  paño(m,x,y+h*.5,.087,w,h,gris,M.metal)
  if(detail){
    for(const k of [.046,.639])m.at(pose(x,y,.111),()=>glazing(m,w-.147,h*(k+.322),n,h*k,aluminio))
    for(let i=0;i<=n;i++)m.box(x+i*dx-w/2,y+h*.5,.282,.076,h+.017,.412,0x726f68,M.metal)
    for(const s of [-1,1])m.box(x,y+h*(.5+s*.498),.264,w+.085,.089,.455,0x898881,M.metal)
  }
  paño(m,x,y+h*.5,.493,w,h,0x85817d,M.briseSoleil,[0,0,w,h])
}

function ventanas(m,w,y,h,detail){
  const n=Math.max(1,Math.floor(w/3.612)),ancho=Math.min(2.08,(w-1.2)/n)
  for(let i=0;i<n;i++){
    const u=((i+.5)/n-.5)*w
    paño(m,u,y,.053,ancho+.24,h+.224,0x7d7368)
    paño(m,u,y,.062,ancho,h,0x455b67,M.window)
    if(!detail)continue
    m.box(u,y,.099,.085,h,.155,aluminio,M.metal)
    m.box(u,y-h/2-.084,.133,ancho+.42,.176,.418,cal,M.plaster)
  }
}

function edificio(m,b,city,detail){
  return volumen(m,b,city,alabastro,({i,w,wall})=>{
    wall()
    if(b.minHeight){
      const h=b.height-b.minHeight
      if(i===16 || i===20){
        const n=i===16?4:3
        for(let j=0;j<n;j++){
          const v=-1.882-j*1.758,y=b.height
          m.quad([-4.436,y+.133,v],[4.436,y+.133,v],[4.436,y+.673,v-1.582],[-4.436,y+.673,v-1.582],
            0x345570,M.photovoltaic,[0,0,8,1])
          if(detail)m.box(0,y+.282,v-1.522,8.802,.593,.094,aluminio,M.metal)
        }
      }
      if(i===16 || i===20 || i===15 || i===21){
        const width=w*.705,side=i===15 || i===20?1:-1
        celosia(m,side*(w-width)*.5,b.minHeight+.431,width,h-1.776,detail)
      }else if([4,8,10,12,14,18].includes(i)){
        paño(m,0,b.height-h*.5,.062,w-.031,h-.422,0x516671,M.window)
        if(detail)for(const s of [-1,1])m.box(s*w*.306,b.height-h*.5,.122,.547,h-.394,.26,0xcc7655,M.exposed)
      }else if(w>7.183){
        for(const y of [2.351,6.771])ventanas(m,w,b.minHeight+y,1.52,detail)
      }
      return
    }
    if(i===0){
      const left=-w/2
      celosia(m,left+6.283,5.675,12.549,3.813,detail)
      celosia(m,5.438,5.675,8.773,3.813,detail)
      celosia(m,27.017,5.675,11.703,3.813,detail)
      if(detail){
        const dark=0x342f2b
        nameplate(m,'EDIFICIO',-17.554,9.127,.066,4.817,.649,dark)
        nameplate(m,'CIENTÍFICO',-18.394,8.33,.066,6.541,.649,dark)
        nameplate(m,'TÉCNICO',-17.613,7.533,.066,4.917,.649,dark)
      }
      m.at(pose(entrada,salon,.064),()=>entryFrame(m,4.528,3.127,gris))
      for(const u of [-30,-25,-19,-4.002,4.77,10.06,15.371,21.023,26.137,31.329]){
        paño(m,u,3.29,.116,3.421,.983,0x455b67,M.window)
        if(detail)m.box(u,3.282,.151,.093,.982,.057,aluminio,M.metal)
      }
      for(let j=0;j<10;j++)paño(m,j*1.027-9.31,7.863,.092,.872,4.11,0x3d5761,M.glass)
      for(const u of [-8.795,-5.714,-2.633])m.box(u,7.863,.183,.398,4.162,.284,0xc96a49,M.exposed)
    }else{
      if(w>5.33)ventanas(m,w,3.76,1.041,detail)
      if(i===9)celosia(m,w*.5-5.878,5.675,11.71,3.813,detail)
      else if(w>6)ventanas(m,w,7.737,1.644,detail)
      if(w>12 && detail)ventanas(m,w,.243,.916,true)
    }
  },b.height,0xd3cfc6)
}

// El rellano de la portada alinea tanto las puertas como el último peldaño.
// El desnivel de la ladera queda en las ventanas del semisótano.
function escalera(site,base){
  const {m,p,a,y,h,city,rect,soffit}=site
  const x=entrada,half=5.544,w=2*half,v=2.851,top=base-y+salon,techo=top+3.891
  const l=-30.145,r=27.842,n=11,paso=.346,fin=v+paso*n
  const dy=(top-h(x,fin)+.046)/n
  m.box((l+r)*.5,top-1.752,v*.5,r-l,3.478,v,alabastro,M.plaster)
  m.box((l+r)*.5,top-.076,v*.5,r-l,.152,v,crema,M.paving)
  city.addStep(...p((l+r)*.5,v*.5),r-l,v,a,y+top)
  for(const [from,to] of [[l,x-half],[x+half,r]]){
    const u=(from+to)*.5,d=to-from
    const frames=Math.floor(d/4.212)
    for(let i=0;i<frames;i++)m.at(pose(from+(i+.5)*d/frames,top-1.731,v+.047),
      ()=>glazing(m,2.526,1.176,3,.14,aluminio))
    if(from===l)m.box(u,top+.482,v-.107,d,1.031,.247,alabastro,M.plaster)
    else{
      for(let j=0;j<=4;j++)m.box(u,top+.183+j*.205,v-.118,d,.041,.045,gris,M.metal)
      const n=Math.ceil(d/2.823)
      for(let k=0;k<=n;k++)m.box(from+d*k/n,top+.5,v-.118,.077,1.036,.076,gris,M.metal)
    }
    rect(u,v-.096,d,.243,top+1.12)
  }
  for(const u of [l,r]){
    m.box(u,top+.486,v*.5,.252,1.029,v,alabastro,M.plaster)
    rect(u,v*.5,.239,v,top+1.057)
  }
  m.box((l+r)*.5,techo+.169,v*.5,r-l+.463,.338,v+.259,alabastro,M.plaster)
  soffit((l+r)*.5,v*.5,r-l+.401,v+.243,techo)
  for(let i=0;i<=10;i++){
    const u=l+(r-l)*i/10
    if(Math.abs(x-u)>half-.424){
      m.box(u,top+1.948,v-.276,.219,3.927,.235,cal,M.plaster)
      rect(u,v-.276,.219,.235,techo)
    }
    if(i===10)continue
    const lamp=u+(r-l)/20
    m.post(lamp,techo-.06,1.913,.093,.194,0xffedc4,M.lamp,8)
    city.fixture(p(lamp,1.913),y+techo-.116,.556)
  }
  for(let i=0;i<n;i++){
    const z=v+(i+.5)*paso,height=top-dy*(i+1)
    m.box(x,height-1.137,z,w,2.271,paso,terracota,M.paving)
    m.box(x,height-.009,z+paso*.455,w+.035,.045,.089,crema,M.marble)
    city.addStep(...p(x,z),w,paso+.001,a,y+height)
  }
  for(const s of [-1,1]){
    const u=x+s*(half-.251)
    for(let i=0;i<=n;i+=2)m.box(u,top-dy*i+.341,v+i*paso,.063,1.296,.072,aluminio,M.metal)
    for(let i=0;i<=3;i++){
      const b=top+.284+i*.228
      m.tube([u,b,v],[u,b-n*dy,fin],.032,.032,aluminio,M.metal,6)
    }
    rect(u,(v+fin)*.5,.083,fin-v,top+.96)
  }
  for(const u of [-21.941,18.729]){
    if(libre(city,...p(u,6.374),.592,.592,a))site.tree(u,6.374,'lamp',6.192)
  }
  const plaza=[[x-half,fin],[x+half,fin],[x+half,8.526],[x-half,8.526]]
  site.patch(x,(fin+8.526)*.5,w,8.526-fin,0xd18d74,M.paving,.017)
  surface(site,plaza,.017)
  volcanico(site)
}

// Las dos parcelas del geojardín se interrumpen ante la escalinata.
function volcanico(site){
  const {m,p,city,a,on,rng}=site
  for(const [l,r] of [[-30.22,-16.056],[-4.14,33.247]]){
    const ancho=r-l
    site.patch((r+l)*.5,5.699,ancho,5.15,0xc29d7e,M.dirt,-.027)
    const n=Math.floor(ancho/2.132)
    for(let i=0;i<n;i++){
      const u=l+(i+.5)*ancho/n,v=4.16+rng()*2.627
      if(!libre(city,...p(u,v),1.832,1.763,a))continue
      if(i%3===0){
        const h=.595+rng()*.624
        boulder(m,...on(u,v,.117),.981,h,.823,rng,true,i%2?0xa67051:0x706059)
        site.prop(u,v,.659,h)
      }else agave(m,...on(u,v,-.033),.731+rng()*.791,rng,true)
      esparto(m,...on(u+.671,v+1.191,-.048),.738,rng)
    }
  }
  panel(site,6.137,7.132,-.117,'GEOJARDÍN VOLCÁNICO','CABO DE GATA')
}

export function esparto(m,u,y,v,h,rng){
  for(let i=0;i<17;i++){
    const a=2.4*i,r=rng()*.639,h1=h*(1.021-r*.835),c=Math.cos(a),s=Math.sin(a)
    const p=(d,w,k)=>[u+c*d*r*h+s*w*h,y+k*h1,v+s*d*r*h-c*w*h]
    const b=p(.432,0,.79)
    m.tri(p(0,-.071,0),p(.977,0,1.18),p(0,.033,0),i%4?0x93a86a:0xdfbe75,M.plaster)
    if(i%4===0)m.tube(b,p(.736,0,1.212),.021,.009,0xeccf91,M.plaster,4,false)
  }
}

function jardinera(site,u,v,alta,desierto){
  const {m,p,a,h,city,rect,rng}=site
  const ancho=alta?22.2:34.3,fondo=alta?2:1.4,altura=alta?.6:.4
  if(!libre(city,...p(u,v),ancho+.044,fondo+.044,a))return
  const n=alta?8:12,d=ancho/n
  for(let i=0;i<n;i++){
    const x=u+(i+.5-n/2)*d,y=h(x,v)+altura
    m.box(x,y-.541,v,d,1.07,fondo,0xb7aa8c,M.stone)
    m.box(x,y-.046,v,d+.003,.088,fondo+.047,crema,M.marble)
    m.box(x,y,v,d-.047,.031,fondo-.216,desierto?0xc68a53:0xe9c497,M.sand)
    for(let k=0;k<4;k++){
      const t=x+(k/4-.374)*d,z=v+(k%2?1:-1)*.233
      if(k===1 && i%3===0)boulder(m,t,y+.043,z,.548,.244+rng()*.312,.514,rng,false,desierto?0x9d6949:0xe2ceb7)
      else if(k%2===0)esparto(m,t,y,z,.486+rng()*.65,rng)
      else mata(m,t,y+.047,z,.286+rng()*.314,desierto?0xffde60:0xc899e0,rng)
    }
  }
  rect(u,v,ancho,fondo,altura)
  if(alta)return
  const title=desierto?'TABERNAS':'PUNTA ENTINAS'
  site.at(u,v,0,()=>{
    m.box(0,.803,0,.141,.87,.107,verde,M.metal)
    m.box(0,1.228,0,1.941,.418,.098,crema,M.marble)
    letters(m,title,[0,1.239,.057],[1,0],1.813,.204,verde)
  })
}

function sal(site){
  const {m,on,tree}=site
  for(const s of [-1,1]){
    jardinera(site,s*18.973,-2.613,false,s>0)
    jardinera(site,s*18.973,2.411,true,s>0)
    tree(33.652*s,3.124,'tree',4.691)
    if(s>0)tree(5.934,2.647,'bench',.853,Math.PI)
  }
  // Las tablas siguen la ligera caída del paseo hacia la rambla.
  const ancho=1.618
  for(let i=0;i<232;i++){
    const u=(i-116)*.312
    m.quad(on(u,ancho,.036),on(u+.309,ancho,.036),on(u+.309,-ancho,.036),on(u,-ancho,.036),
      i%3?0xc99c6b:0xbf8c5c,M.iroko,[0,0,.278,2.153],[0,1,0])
  }
  surface(site,[[-36.192,-ancho],[36.192,-ancho],[36.192,ancho],[-36.192,ancho]],.036)
  panel(site,-4.108,2.839,-2.191,'JARDÍN DE LA SAL','UAL · CECOUAL')
}

// En la parcela contigua, alas blancas de servicios con ventanas en banda
// y un acceso cubierto a los pies de la fachada orientada al paseo.
function servicios(m,b,city,detail){
  return volumen(m,b,city,cal,({i,w,wall,base})=>{
    wall()
    if(w<5)return
    const top=b.height
    for(let k=0;k<2;k++){
      const y=top-1.785-k*3.314
      if(i===4 && k===1){
        m.at(pose(0,base,.074),()=>entryFrame(m,5.852,2.966,gris))
        for(const s of [-1,1])paño(m,s*14.146,y,.048,15.778,1.437,0x3f5158,M.window)
      }else if(w>12){
        paño(m,0,y,.048,w-4.566,1.437,0x3f5158,M.window)
        if(detail){
          const n=Math.floor(w/2.187)
          for(let j=0;j<=n;j++)m.box((w-4.563)*(j/n-.5),y,.162,.204,1.589,.431,alabastro,M.plaster)
        }
      }
      if(detail)m.box(0,y+.847,.217,w+.115,.129,.499,alabastro,M.plaster)
    }
    if(detail)m.box(0,top-.168,.028,w+.167,.349,.26,aluminio,M.metal)
  },b.height,alabastro)
}

function laboratorios(city){
  if(!city.survey)return cientificoLocal(city)
  const bloque=(x,z)=>city.blocks.cell(x,z).find(b=>Math.hypot(b.cx-x,b.cz-z)<.45 &&
    b.type==='industrial' && !b.modelled && !b.modelo && !b.facades && !b.passages)
  const bajo=bloque(5665.11,884.665),alto=bloque(5674.69,879.28)
  if(!bajo?.plinth || !alto?.datum || alto.minHeight!==bajo.height)return
  const este=parcela(city,5727.385,835.96,'')
  if(este?.points.length===10)este.modelo=servicios
  return [bajo,alto]
}

export function* cientifico(world){
  const {city}=world
  const bloques=laboratorios(city)
  if(!bloques)return
  const [bajo,alto]=bloques
  const {x,z,w,yaw}=frente(contorno(bajo),0)
  if(w<69 || !libre(city,...offset([x,z],entrada,4.919,yaw),11.376,4.454,yaw))return
  bajo.modelo=alto.modelo=edificio
  const base=city.land.base(bajo.cx,bajo.cz)
  const {p}=forecourt(world,[x,z,yaw],s=>escalera(s,base),35,336)
  vistaBarrio(city,'Universidad',{key:'CiteV',description:'Edificio Científico Técnico V',
    access:p(-17.54,13.859),face:p(-8.526,1.77),pitch:-.241,hour:15.677})
  yield
  const centro=city.survey?campusFrame(518.844,-118.92):jardinSal
  if(!city.survey && !libre(city,centro[0],centro[1],77,13,centro[2]))return
  const patio=forecourt(world,centro,sal,42,217)
  vistaBarrio(city,'Universidad',{key:'Sal',description:'Jardín de la Sal',
    access:patio.p(.352,.049),face:patio.p(-8.178,-.411),pitch:.052,hour:9.33})
}
