import { M } from './mesh.js'
import { offset } from './math.js'
import { edificio } from './fincas.js'
import { panel } from './viviendas.js'
import { vistaBarrio } from './vistas-barrio.js'
import { escaparate, letrero, personalizar, tapas } from './zapillo-barrio-escaparates.js'
import { hueco, portales, terraza, vivienda } from './cortijo-grande-viviendas.js'

const crema=0xfff6df,teja=0xb4654b,cobre=0x35736d
const fincas=[
  [[1588.61,556.095,3],[1578.25,535.525,3],'Mr Beers',tapas],
  [[1596.885,597.34,0],[1584.197,633.579,3],'Jauja',tapas],
  [[1637.2,567.7,0],[1633.383,555.932,1],'Cafetería Pastelería Hernández',pasteleria],
  [null,[1601.408,632.979,3]],
  [null,[1632.419,571.393,1]],
  [null,[1632.22,589.358,1]]
]

function pasteleria(m,t,w,h,detalle){
  const c=0x732f24,laton=0xd6ac60
  const [alto,y]=escaparate(m,w,h,detalle,c,crema,0x443938,(x,a,alto,s)=>{
    if(!detalle)return
    panel(m,x,.047,.079,a,.653,0x8e5734,M.iroko)
    const n=Math.max(2,Math.floor(a/.441)),paso=a/n
    for(let i=0;i<3;i++){
      const y=.727+.364*i
      m.box(x,y,.111,a,.055,.139,laton,M.metal)
      for(let j=0;j<n;j++){
        const u=x+(j+.5-n*.5)*paso
        const c=(i+j+s)%3?0xc88045:0x70422d
        panel(m,u,y+.042,.134,paso*.78,.193,c,M.cloth)
        for(let l=0;l<3;l++)panel(m,u,y+.074+.063*l,.151,paso*.78,.026,crema)
        panel(m,u,y+.237,.157,paso*.865,.028,crema)
        for(let l=-1;l<=1;l++)panel(m,u+paso*.242*l,y+.264,.157,.044,.042,0xab2822)
      }
    }
    for(const k of [-1,1])panel(m,x+k*(a/2-.078),1.927,.163,.048,alto-1.947,laton,M.metal)
    for(let j=0;j<4;j++)panel(m,x,2.018+j*.069,.166,a-.192,.026,crema,M.metal)
  })
  letrero(m,'HERNÁNDEZ',0,y,.178,w*.487,.561)
  if(detalle){
    for(const k of [-1,1]){
      letrero(m,k<0?'CAFETERÍA':'PASTELERÍA',w*.358*k,y,.174,w*.196,.219,laton)
      panel(m,w*.358*k,y-.178,.17,w*.19,.021,laton)
    }
    m.box(0,alto-.052,.164,w,.057,.287,laton,M.metal)
  }
  return true
}

// La barra del local de la esquina continúa por el lado de las sombrillas.
// Los objetos del mostrador y la carta quedan pegados al plano de la pared.
function cafeteria(m,w,y,nivel,detalle){
  const tramo=(w-3.694)*.5
  for(const s of [-1,1]){
    const u=(w-tramo)*s*.5,alto=nivel-y
    panel(m,u,y-.41,.019,tramo,alto+.347,0x855133,M.iroko,[0,0,tramo/2,alto])
    panel(m,u,y+.764,.034,tramo-.33,alto-1.566,0x3e4543,M.window)
    panel(m,u,nivel-.745,.041,tramo-.315,.584,cobre,M.metal)
    letrero(m,s<0?'CAFÉ  ·  TERRAZA':'DESAYUNOS',u,nivel-.431,.065,tramo*.613,.397)
    if(!detalle)continue
    const paso=tramo/4
    for(let i=0;i<4;i++){
      const x=u+(i-1.5)*paso
      panel(m,x,y+.688,.065,paso-.166,.412,0xa27047,M.iroko)
      m.box(x,y+1.092,.107,paso,.08,.157,0xebd2ac,M.marble)
      for(const d of [-1,1])panel(m,x+paso*.462*d,y+.745,.09,.044,alto-1.466,cobre,M.metal)
      if(i===1 || i===2){
        for(let j=0;j<2;j++){
          const d=y+1.284+j*.446
          panel(m,x,d,.063,paso-.275,.052,0xedc494,M.iroko)
          for(let l=-3;l<=3;l++){
            const v=x+l*.283,c=l%2?crema:0xd9a665
            panel(m,v,d+.07,.078,.199,.146,c,M.marble)
            panel(m,v,d+.218,.081,.224,.029,c,M.marble)
            panel(m,v,d+.057,.083,.241,.023,crema,M.marble)
          }
        }
      }else{
        const x1=x+(s<0?.225:-.225)
        panel(m,x1,y+1.343,.067,1.08,1.181,0xd39869,M.iroko)
        panel(m,x1,y+1.395,.077,.982,1.089,0x23413a)
        letrero(m,'CAFÉ',x1,y+2.202,.096,.691,.25)
        for(let j=0;j<5;j++)panel(m,x1,y+1.536+j*.102,.093,.691-.082*(j%3),.028,crema)
      }
    }
    m.box(u,nivel-.766,.126,tramo-.107,.073,.291,0xe3c699,M.metal)
    for(let i=-1;i<=1;i++)m.box(u+paso*i,nivel-.969,.145,.635,.101,.256,crema,M.lamp)
  }
}

// Los testeros orientales de ambos inmuebles describen arcos distintos
// en el plano. Se conserva cada cuerda para ceñir el vidrio a la curva.
function galeria(m,{w,base,nivel,h,wall,paso,n,i},detalle){
  wall(-w/2,w/2,nivel,h,0x566666,M.window)
  if(!detalle)return
  panel(m,0,base+.571,.017,w,Math.max(.632,nivel-base-1.048),0x52636c,M.window)
  for(let j=0;j<n;j++){
    const y=nivel+j*paso
    panel(m,0,y,.024,w,.792,crema,M.plaster)
    panel(m,0,y+.142,.039,w,.372,teja,M.plaster)
    panel(m,0,y+.797,.034,w,.066,cobre,M.metal)
    panel(m,0,y+paso-.377,.024,w,.385,crema,M.plaster)
    if(i%4===j%3)panel(m,0,y+paso-1.161,.033,w,.913,0xd6cec2,M.shutter,[0,0,w,.913])
  }
  panel(m,w/2-.041,base+.431,.052,.082,h-base-.441,crema,M.metal)
}

function viviendas(m,{w,wall,nivel,h,n,k,paso},detalle,principal){
  wall(-w/2,w/2,nivel,h,0xffedde,M.brick)
  if(!detalle && w<1.78)return
  panel(m,0,nivel-.253,.017,w,.353,crema)
  panel(m,0,h-.353,.018,w,.389,crema)
  if(w<1.78)return
  const vanos=Math.max(1,Math.round(w/(principal?5.139:3.298))),ancho=w/vanos
  if(!detalle){
    panel(m,0,nivel+.172,.042,w-.573,h-nivel-.548,0xffead1,M.veranda,[0,0,vanos*.5,n*.25])
    return
  }
  if(principal){
    m.box(0,nivel-.117,.167,w,.245,.384,crema,M.marble)
    m.box(0,h-.174,.134,w,.287,.342,crema,M.marble)
  }
  for(let i=0;i<vanos;i++){
    const u=(i+.5-vanos*.5)*ancho
    const balcon=principal && vanos>=2 && (vanos<=4 || i%3!==2 && i!==vanos-3)
    const mirador=principal && !balcon
    if(mirador){
      m.box(u,(nivel+h)*.5,.207,ancho-.46,h-nivel,.413,crema,M.plaster)
      panel(m,u,nivel+.115,.425,ancho-.797,h-nivel-.339,cobre,M.metal)
    }
    for(let j=0;j<n;j++){
      const y=nivel+paso*j,q=k+i*53+j*143
      if(balcon)terraza(m,u,y,ancho-.208,paso,q,teja)
      else if(mirador){
        const w=Math.min(ancho*.641,2.884)
        hueco(m,u,y+.556,w,paso*.651,q,true,.443)
        panel(m,u,y+.213,.459,ancho-.798,.043,crema,M.metal)
      }else{
        const corto=i%5===1
        const w=Math.min(corto?.983:1.591,ancho-.46),alto=(corto?.411:.569)*paso
        hueco(m,u,y+paso*.864-alto,w,alto,q,true)
        panel(m,u,y+.084,.027,ancho,.127,crema)
      }
    }
  }
}

function bloque(m,b,city,detalle,frente,tienda,curvo){
  return vivienda(m,b,city,detalle,0xd6ccba,0xe6b699,paño=>{
    const {w,i,base,nivel}=paño
    if(curvo && i>=7 && i<=15){
      galeria(m,paño,detalle)
      return
    }
    const principal=i===frente || (curvo && i===1)
    if(curvo && i===3 && frente===3 && !b.facades?.has(i)){
      portales(m,b,i,3.694,base,nivel,detalle,null,true)
      cafeteria(m,w,base,nivel,detalle)
    }else portales(m,b,i,w,base,nivel,detalle,principal && tienda)
    viviendas(m,paño,detalle,principal)
  })
}

export function portalesCajal(city){
  if(city.survey)personalizar(city,[
    [1577.455,566.18,'Mr Beers',tapas],[1577,548.327,'Jauja',tapas],
    [1641.772,535.419,'Cafetería Pastelería Hernández',pasteleria]
  ])
  for(const [real,local,title,modelo] of fincas){
    if(city.survey && !real)continue
    const tienda=!city.survey && modelo && {title,modelo}
    const curvo=city.survey && modelo===tapas
    edificio(city,{real,local,nombre:'',portalPropio:true,
      dibuja:(m,b,c,d,i)=>bloque(m,b,c,d,i,tienda,curvo)})
  }
  const p=(u,v)=>offset([1586.07,578.03],u,v,-.202)
  vistaBarrio(city,'Cortijo Grande',{key:'MiradoresCajal',description:'Miradores de Ramón y Cajal',
    access:city.survey?p(32.402,1.938):p(23.244,-.456),face:city.survey?p(5.4,-9.41):p(45,-2),
    carAccess:city.survey?undefined:p(10.486,-31.143),
    pitch:city.survey?-.116:-.045,hour:11.756})
}
