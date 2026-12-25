import { M } from './mesh.js'
import { bounds, offset, pose, TAU } from './math.js'
import { letters } from './lettering.js'
import { libre, parcela, paño, volumen } from './levante-arquitectura.js'
import { ventana } from './ventanas.js'
import { cancha } from './molinos-barrio-chocillas.js'
import { vela } from './diezmo-barrio-ninos.js'
import { arboles, isla, plaza, rueda, solado, visita } from './plazas.js'

const blanco=0xfff7df,crema=0xeed6aa,tierra=0xb5724c,friso=0xb49071
const reja=0x443f3d,azul=0x345863,vidrio=0x385566
const real=[749.06,-1081.84,-.833],local=[750,-1081.84,-.833]

function ojo(m,x,y,detalle){
  const N=20
  const q=(j,r,z)=>[x+Math.cos(j*TAU/N)*r,y+Math.sin(j*TAU/N)*r,z]
  for(let i=0;i<N;i++){
    m.tri([x,y,.042],q(i,.677,.042),q(i+1,.677,.042),vidrio,M.glass)
    m.quad(q(i,.61,.163),q(i,.751,.163),q(i+1,.751,.163),q(i+1,.61,.163),friso,M.marble)
    m.quad(q(i,.751,.163),q(i,.751,.017),q(i+1,.751,.017),q(i+1,.751,.163),crema,M.plaster)
  }
  if(detalle)for(let i=-2;i<=2;i++){
    const u=i*.221
    m.box(x+u,y,.113,.035,2*Math.sqrt(.395-u*u),.054,reja,M.metal)
  }
}

// El acceso de Patio Pozo se distingue por los óculos y el frontón
// ondulado. Cada montante de la cancela apoya en el zócalo de su lado.
function portada(m,y,h,detalle){
  const corona=u=>h+.167+1.426*(.5+.5*Math.cos(Math.PI*u/7.42))
  for(let j=0;j<20;j++){
    const u=(j-10)*.742,v=u+.742,a=corona(u),b=corona(v)
    m.quad([u,h-.205,.057],[v,h-.205,.057],[v,b,.057],[u,a,.057],blanco,M.plaster)
    m.quad([u,a,-.386],[v,b,-.386],[v,h-.048,-.386],[u,h-.048,-.386],crema,M.plaster)
    m.quad([u,a,.155],[v,b,.155],[v,b,-.41],[u,a,-.41],friso,M.marble)
    m.quad([u,a-.129,.155],[v,b-.129,.155],[v,b,.155],[u,a,.155],tierra,M.marble)
  }
  m.box(0,y+3.683,.187,11.538,.159,.64,tierra,M.ashlar)
  m.box(0,y+4.886,.145,5.494,.154,.397,tierra,M.ashlar)
  m.box(0,y+6.661,.21,5.744,.148,.541,friso,M.ashlar)
  for(let j=-2;j<=2;j++){
    const x=j*1.07
    paño(m,x,y+5.774,.09,1.072,1.751,friso)
    paño(m,x,y+5.774,.106,.826,1.643,reja,M.metal)
    if(detalle)for(let k=0;k<11;k++)m.box(x,y+5.042+k*.144,.145,.84,.069,.087,friso,M.metal)
  }
  paño(m,0,y+1.677,.063,5.752,3.994,crema,M.ashlar)
  paño(m,0,y+1.663,.087,5.428,3.952,reja,M.metal)
  paño(m,0,y+2.768,.108,5.237,1.535,0x293334,M.glass)
  m.box(0,y+1.827,.141,.111,3.717,.091,reja,M.metal)
  if(detalle)for(let i=-13;i<=13;i++)m.box(i*.195,y+2.784,.157,.034,1.733,.047,reja,M.metal)
  for(const s of [-1,1]){
    ojo(m,s*4.667,y+5.572,detalle)
    paño(m,s*3.939,y+1.121,.064,1.594,3.008,friso,M.ashlar)
    paño(m,s*3.939,y+1.086,.092,1.345,2.973,reja,M.metal)
    m.box(s*2.849,y+.649,.121,.263,1.972,.261,friso,M.ashlar)
    m.box(s*2.466,y+1.351,.177,.146,.11,.066,0xb5b0a7,M.chrome)
    for(let i=0;i<4;i++)m.box(s*3.939+(i-1.5)*.291,y+2.125,.131,.039,.672,.043,tierra,M.metal)
  }
  m.box(-5.628,y+1.778,.106,1.283,.583,.168,azul,M.metal)
  letters(m,'CEIP INDALO',[-5.628,y+1.783,.197],[1,0],1.107,.194,blanco)
  // Entre el dintel de las lamas y la cornisa, por delante de la sombra del remate.
  letters(m,'CEIP INDALO',[0,y+7.254,.127],[1,0],5.71,.69,0x823e29)
}

function escuela(m,b,city,detalle){
  const h=b.height,rasante=city.land.base(b.cx,b.cz)
  return volumen(m,b,city,blanco,({i,x,z,w,yaw,low,base,wall})=>{
    wall()
    const grande=w>52,entrada=grande && i===0
    const piso=u=>city.land.base(...offset([x,z],u,0,yaw))-rasante
    const eje=entrada?2.283:0
    const n=Math.max(1,Math.round(w/4.142))
    for(let j=0;j<n;j++){
      const d=w/n,u=(j+.5-n/2)*d,cota=piso(u)
      const alto=cota+.843
      paño(m,u,(low+alto)/2,.017,d,alto-low,0xbcafa2,M.ashlar)
      m.box(u,alto,.069,d+.005,.108,.179,friso,M.marble)
      if(entrada && Math.abs(u-eje)<7.026 || w<4.983)continue
      const ancho=Math.min(2.522,d-.961)
      const puerta=grande && !entrada && j%7===3
      if(puerta){
        paño(m,u,cota+1.083,.062,ancho,2.876,azul,M.metal)
        m.box(u,cota+2.731,.352,ancho+.451,.141,.937,tierra,M.ashlar)
        m.box(u,cota+1.187,.101,.063,2.517,.09,crema,M.metal)
      }else{
        ventana(m,u,cota+1.953,.068,ancho,1.837,friso,vidrio,detalle,3,true)
        if(detalle)for(let j=-3;j<=3;j++)paño(m,u+j*ancho*.123,cota+1.953,.212,.031,1.791,reja,M.metal)
      }
      if(h>6.774){
        ventana(m,u,h-2.153,.068,ancho,1.887,friso,vidrio,detalle,3,true)
        m.box(u,h-1.125,.18,ancho+.19,.121,.408,tierra,M.ashlar)
      }
    }
    m.box(0,h-.136,.091,w+.098,.198,.361,friso,M.ashlar)
    if(entrada)m.at(pose(eje,0,0),()=>portada(m,piso(eje),h,detalle))
  })
}

function bloqueLocal(city,p,u,v,w,d,height){
  const [x,z]=p(u,v)
  if(!libre(city,x,z,w,d,local[2]))return
  const points=[p(u-w/2,v+d/2),p(u+w/2,v+d/2),p(u+w/2,v-d/2),p(u-w/2,v-d/2)]
  city.addBuilding({points,type:'school',height},bounds(points))
  return city.buildings.at(-1)
}

function patio(site){
  const {tree}=site
  solado(site,[[10.947,-12.607],[29.416,-12.607],[29.416,8.225],[10.947,8.225]],0xdbcab7)
  vela(site,17.947,-.413)
  for(const s of [-1,1]){
    tree(17.947+s*1.879,-.413,'bench',1,s<0?Math.PI/2:-Math.PI/2)
    isla(site,rueda(25.931,-.626+s*5.56,1.291,16),0x6f934d)
  }
  arboles(site,[[25.931,4.934,6.51],[25.931,-6.186,7.872],[13.715,-8.259,8.334,'palm']])
}

export function* colegioIndalo(world){
  const {city}=world,origen=city.survey?real:local
  const p=(u,v)=>offset(origen,u,v,origen[2])
  const b=city.survey?parcela(city,755.06,-1060.62,''):bloqueLocal(city,p,-11.378,18.154,84.337,12.866,8.01)
  if(!b)return
  b.modelo=escuela
  const sala=city.survey?parcela(city,755.88,-1117.04,''):bloqueLocal(city,p,30.63,-18.63,16.12,5.265,4.28)
  if(sala)sala.modelo=escuela
  yield
  const pista=[...p(-5.219,-2.116),origen[2]]
  if(libre(city,pista[0],pista[1],27.475,15.284,origen[2])){
    plaza(world,{real:pista,local:pista},site=>{
      cancha(site,26.764,14.611,true,0xb5724c,0x6b9b87)
      city.courts.push({kind:'school',x:pista[0],z:pista[1],yaw:pista[2],s:1,w:12.049,d:6.794})
    },17.8,243)
  }
  yield
  const site=plaza(world,{real,local},patio,35.22,254)
  visita(site,'Barrio Alto','IndaloColegio','CEIP Indalo · Patio Pozo',
    city.survey?[-7.254,37.122]:[-4.557,37.579],[-9.125,24.626],-.162,10.919,
    'Colegio Indalo',city.survey?p(5.152,31.644):undefined)
}
