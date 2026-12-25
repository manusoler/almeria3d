import { M, tint } from './mesh.js'
import { offset } from './math.js'
import { cuarterones, maceta, paño, parcela, reja, volumen } from './levante-arquitectura.js'
import { arboles, flores, isla, plaza, solado } from './plazas.js'
import { acceso } from './portadas.js'
import { ventana } from './ventanas.js'
import { vistaBarrio } from './vistas-barrio.js'
import { placaCalle } from './norte-urbano-casas.js'

const marfil=0xfff6df,cal=0xfef5e8,ocre=0xedb568,forja=0x30403c
const encalados=[cal,0xffdfa3,0xf5c1a6,0xffebc3,0xf2eee6,0xf7d990]
const portones=[0x773322,0x44634a,0x314e63,0x934734,0x396454,0x794435]

function dintel(m,x,y,w,c,detalle){
  const p=(u,v,z)=>[x+w*u,y+v-.197*u*u,z]
  for(let i=0;i<8;i++){
    const l=i/8-.5,r=l+.125
    m.quad(p(l,0,.129),p(r,0,.129),p(r,.215,.129),p(l,.215,.129),c,M.marble)
    if(detalle)m.quad(p(l,.191,.159),p(r,.191,.159),p(r,.241,.159),p(l,.241,.159),tint(c,.837),M.ashlar)
  }
  m.box(x,y+.195,.136,.207,.345,.115,c,M.ashlar)
}

function ventanal(m,x,y,w,c,tono,detalle,abajo){
  const alto=abajo?1.856:1.518
  paño(m,x,y,.026,w+.248,alto+.182,c,M.ashlar)
  ventana(m,x,y,.059,w,alto,marfil,0x3e5962,detalle,2,true)
  if(!detalle)return
  if(abajo){
    dintel(m,x,y+alto/2-.041,w+.274,c,detalle)
    reja(m,x,y,.221,w+.023,alto+.077,forja)
    for(const s of [-1,1]){
      m.box(x,y+s*alto*.257,.221,w+.041,.038,.053,forja,M.metal)
      m.box(x+s*w/2,y,.213,.047,alto+.054,.073,forja,M.metal)
    }
    for(let i=-1;i<=1;i++)m.ellipsoid(x+w*i/4,y,.243,.055,.113,.034,0xb28846,M.metal,6,3)
  }else{
    for(const s of [-1,1]){
      const u=x+(w/2+.198)*s
      m.box(u,y,.057,.322,alto+.054,.118,tono,M.iroko)
      for(let j=0;j<11;j++)paño(m,u,y-.562+j*.114,.121,.293,.059,tint(tono,.767))
    }
    m.box(x,y+alto*.5+.054,.097,w+.811,.112,.227,c,M.marble)
  }
}

function mirador(m,x,y,w,c,tono,detalle){
  const d=.592
  for(const s of [-1,1]){
    m.box(x,y+1.013*s,d/2,w+.167,.171,d+.228,c,M.marble)
    m.box(x+s*w*.463,y,d/2,.132,1.93,d+.085,c,M.ashlar)
    m.box(x+s*w*.493,y+.115,d/2,.049,1.314,d-.114,0x455b67,M.window)
    if(detalle)m.box(x+s*w*.503,y+.115,d/2,.043,1.406,.053,tono,M.metal)
  }
  m.box(x,y-.716,d/2,w,.536,d+.062,c,M.plaster)
  ventana(m,x,y+.212,d,w-.118,1.41,tono,0x486570,detalle,3,true)
  if(!detalle)return
  for(let i=-1;i<=1;i++){
    const u=x+i*w*.297
    paño(m,u,y-.747,d+.044,w*.244,.328,tint(c,.746))
    paño(m,u,y-.747,d+.06,w*.193,.257,marfil)
  }
  for(const s of [-1,1]){
    const u=x+s*w*.347
    m.box(u,y-1.189,.23,.173,.166,.443,marfil,M.ashlar)
    m.box(u,y-1.346,.119,.122,.192,.208,marfil,M.ashlar)
  }
}

function balcon(m,x,y,w,c,tono,detalle){
  ventana(m,x,y,.068,w,2.053,tono,0x465c69,detalle,2,true)
  m.box(x,y-1.019,.266,w+.279,.163,.566,c,M.marble)
  if(!detalle)return
  reja(m,x,y-.51,.479,w+.173,.94,forja)
  for(const s of [-1,1]){
    for(const a of [-.947,-.076])m.box(x+s*(w/2+.086),y+a,.26,.049,.043,.481,forja,M.metal)
  }
  maceta(m,x-w*.292,y-.948,.298,.164,0xc83565)
  dintel(m,x,y+1.021,w+.271,c,detalle)
}

function cornisa(m,w,h,c,detalle){
  m.box(0,h-.261,.074,w+.03,.208,.186,c,M.plaster)
  m.box(0,h-.106,.113,w+.07,.11,.328,c,M.marble)
  m.box(0,h+.179,0,w,.482,.149,marfil,M.plaster)
  m.box(0,h+.446,.034,w+.066,.102,.231,c,M.marble)
  if(!detalle)return
  const n=Math.floor(w/.374)
  for(let i=0;i<n;i++)m.box((i+.5)*w/n-w/2,h-.266,.184,.128,.176,.107,c,M.ashlar)
}

// Las portadas de madera y los huecos enrejados siguen la pendiente del
// callejón. Las casas de planta alta rematan en balcón o mirador cerrado.
function finca(lados,tipo,placa){
  const color=encalados[tipo],tono=portones[tipo]
  const c=tipo%2?marfil:ocre
  return (m,b,city,detalle)=>volumen(m,b,city,color,({i,x,z,w,yaw,low,base,wall})=>{
    wall()
    if(!lados.includes(i))return
    const alto=b.height,plantas=Math.max(1,Math.round((alto-base)/3.483)),piso=(alto-base)/plantas
    const nivel=u=>base+city.land.base(...offset([x,z],u,0,yaw))-city.land.base(x,z)
    const n=Math.max(1,Math.round(w/2.853)),paso=w/n,puerta=Math.floor((n-tipo%2)/2)
    const zocalo=base+.648
    paño(m,0,(zocalo+low)/2,.022,w,zocalo-low,tipo%2?0xb7ada1:0xddcdb9,M.ashlar)
    cornisa(m,w,alto,c,detalle)
    for(let k=1;k<plantas;k++)m.box(0,base+k*piso-.092,.016,w,.137,.198,c,M.marble)
    for(let j=0;j<n;j++){
      const u=paso*(j-(n-1)/2),y=nivel(u),ancho=Math.min(paso*.519,1.368)
      const asiento=Math.min(y,base+piso-2.754)
      if(j===puerta){
        if(tipo===2 || tipo===4)acceso(m,u,asiento,.034,ancho*.508,2.01,c,detalle,tono)
        else{
          paño(m,u,asiento+1.083,.037,ancho+.331,2.437,c)
          cuarterones(m,u,asiento-.141,.049,ancho,2.438,tono,detalle)
          dintel(m,u,asiento+2.251,ancho+.339,c,detalle)
        }
      }else ventanal(m,u,asiento+1.541,ancho*.903,c,tono,detalle,true)
      for(let k=1;k<plantas;k++){
        const altura=base+piso*(k+.447)
        if(j===puerta && k===1 && tipo%3===0)mirador(m,u,altura,Math.min(paso*.849,2.221),c,tono,detalle)
        else if(j===puerta && k===1)balcon(m,u,altura,ancho,c,tono,detalle)
        else ventanal(m,u,altura,ancho,c,tono,detalle,false)
      }
    }
    if(detalle && placa?.[0]===i){
      const u=placa[1]*(w/2-paso)
      placaCalle(m,u,base+2.232,placa[2],Math.min(1.365,paso*.411))
    }
  },b.height,0xd1936e)
}

const fachadas=[
  [113.86,-448,[1,2],0,[1,1,'LAS CRUCES']], [120.89,-454.88,[1,2],1,[1,1,'PARRA']],
  [142.52,-441.82,[0],0,[0,-1,'PRIM']], [145.81,-439.33,[6],2], [148.57,-435.9,[4],3],
  [152.88,-435.23,[3],4], [154.29,-431.83,[0],1], [95.73,-430.18,[0],3],
  [91.56,-425.41,[0],4], [85.3,-413.85,[1,2],1], [109.28,-411.98,[0,2],0],
  [105.96,-407.92,[0,2],3], [102.54,-403.77,[0,2],2,[2,-1,'ESPARTEROS']],
  [154.44,-387.32,[2,3],0,[3,-1,'JUDÍA']], [144.36,-377.22,[0,1],1],
  [155.16,-367.10,[5,6],4,[5,1,'SAN EUGENIO']], [140.35,-383.35,[4],2],
  [137.45,-390.3,[0],0], [143.86,-361.6,[4],5]
]
const local=[
  [123.36,-425.67,[0,1,2,3],0,[1,1,'LAS CRUCES']],
  [151.56,-397.99,[1,2,3],1,[2,1,'JUDÍA']], [161.94,-369.1,[0,1,2,3],2]
]

// En la cuadrícula aproximada las fachadas dan a una explanada. Los
// alcorques y el banco de la derecha dejan el acceso libre desde Granada.
const origenLocal=[130.457,-425.143,-1.472]
function rellano(world){
  plaza(world,{local:origenLocal},site=>{
    solado(site,[[-11.68,-1.67],[7.5,-1.67],[7.5,2.426],[18.33,2.426],
      [18.33,9.917],[-11.68,9.917]],0xe3cbae,M.paving,.017)
    isla(site,[[3.731,6.233],[8.44,6.233],[8.869,8.927],[3.233,8.927]])
    arboles(site,[[4.331,7.431,6.34],[7.743,7.842,6.187],[14.351,6.412,6.369,'palm']])
    flores(site,[3.834,6.599],[8.249,6.599],0xcb4376)
    site.tree(5.915,5.47,'bench',.947)
    site.tree(9.162,5.637,'lamp',6.77)
  },23,232)
}

export function* lasCruces(world){
  const {city}=world,real=city.survey
  let contador=0
  for(const [x,z,lados,tipo,placa] of real?fachadas:local){
    const b=parcela(city,x,z,'')
    if(!b)continue
    b.modelo=finca(lados,tipo,placa)
    if(++contador%5===0)yield
  }
  if(!real)rellano(world)
  const p=(u,v)=>real?offset([126.92,-444.613],u,v,.646):offset(origenLocal,u,v,origenLocal[2])
  vistaBarrio(city,'Plaza de Toros',{
    key:'LasCruces',description:'Barrio de las Cruces · Portadas y miradores',
    access:real?p(-7.384,.721):p(-6.144,7.833),
    face:real?p(-13.642,-1.194):p(.836,-1.819),
    carAccess:real?p(-3.048,10.122):p(-1.073,-21.935),
    streetGate:real?p(-3.054,.369):p(-10.163,-21.847),pitch:-.132,hour:11.572
  })
  if(real)vistaBarrio(city,'Plaza de Toros',{
    key:'Prim',description:'Barrio de las Cruces · Calle Prim',
    access:p(9.436,-.278),face:p(18.921,-1.899),carAccess:p(-3.116,-12.616),
    streetGate:p(-3.054,.184),pitch:-.126,hour:16.483
  })
}
