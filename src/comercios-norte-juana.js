import { M } from './mesh.js'
import { along, bounds, distance, offset } from './math.js'
import { cuarterones, maceta, paño, volumen } from './levante-arquitectura.js'
import { diamondRail, windowFrame } from './viviendas.js'
import { arboles, flores, isla, plaza, solado, visita } from './plazas.js'
import { ribbon } from './suelo.js'
import { placaCalle } from './norte-urbano-casas.js'

// Medianeras de la hilera de Juana Inés de la Cruz. La anchura del fondo
// de cada parcela va cambiando con la curva. Las dos casas contiguas
// comparten las coordenadas del muro pero no la cota de la azotea.
const medianeras=[
  [[-359.23,-890.76],[-369.45,-895.87]],[[-356.38,-896.47],[-367.19,-902.48]],
  [[-353.82,-902.18],[-364.04,-908.79]],[[-351.12,-907.59],[-361.03,-914.65]],
  [[-348.27,-913.45],[-357.43,-921.71]],[[-345.41,-919],[-355.03,-927.27]],
  [[-342.26,-925.01],[-350.52,-934.63]],[[-338.2,-929.22],[-342.26,-941.24]],
  [[-333.24,-931.77],[-334,-945.59]],[[-327.69,-932.82],[-326.79,-946.34]],
  [[-321.68,-932.52],[-317.32,-943.64]],[[-317.02,-930.12],[-308.76,-939.73]],
  [[-313.42,-926.06],[-300.5,-932.52]],[[-310.86,-921.26],[-296.59,-926.06]],
  [[-310.26,-917.05],[-295.24,-920.51]]
]
const blanco=0xfff4df,teja=0xb76643,verde=0x456655
const revocos=[0xf1ba8c,0xf6d8b7,0xf4c49e,0xe29b77,0xf0c7a6]

function tejado(m,b,y,detalle){
  const [a,c,d,e]=b.points,h=y+b.height
  const q=(p,t)=>[p[0],h+t,p[1]]
  const pie=q(a,-.048),fin=q(c,-.048)
  const u=q(along(a,e,.314),1.237),v=q(along(c,d,.314),1.237)
  m.quad(pie,fin,v,u,teja,M.tile,[0,0,2.4,1.8])
  m.tri(pie,u,q(along(a,e,.314),-.048),0xd6ac8a)
  m.tri(fin,q(along(c,d,.314),-.048),v,0xd6ac8a)
  m.quad(u,v,q(along(c,d,.314),-.048),q(along(a,e,.314),-.048),0xe0b291,M.plaster)
  if(!detalle)return
  const n=Math.ceil(distance(a,c)/.263)
  for(let i=0;i<=n;i++){
    const x=i/n
    const p=q(along(a,c,x),-.036),t=q(along(along(a,e,.314),along(c,d,.314),x),1.239)
    m.tube(p,t,.063,.078,i%3?0xb97051:0xa15a41,M.marble,5,false)
  }
  m.tube(u,v,.081,.081,teja,M.marble,6)
}

function casa(m,b,city,detalle,numero){
  const h=b.height,y=city.land.base(b.cx,b.cz),color=revocos[numero%5]
  const puerta=numero%3?verde:0x9a493b
  volumen(m,b,city,color,({i,x,z,w,yaw,low,base,wall})=>{
    wall()
    if(i===2){
      if(h-base>2.641)windowFrame(m,0,h-2.056,.053,1.465,1.115,numero)
      return
    }
    if(i!==0)return
    const cota=u=>city.land.base(...offset([x,z],u,0,yaw))-y
    const s=numero%2?1:-1,u=w*.281*s,v=-w*.166*s
    paño(m,0,(low+base+.662)/2,.023,w,base+.662-low,0xc3aa98,M.ashlar)
    m.box(0,h-3.358,.063,w,.164,.224,blanco,M.marble)
    m.box(0,h-.178,.132,w+.124,.248,.369,blanco,M.marble)
    const pie=cota(u)
    paño(m,u,pie+1.087,.053,1.352,2.676,blanco,M.ashlar)
    cuarterones(m,u,pie-.215,.072,1.134,2.466,puerta,detalle)
    m.box(u,pie+2.464,.288,1.57,.156,.696,teja,M.ashlar)
    const ancho=Math.min(2.891,w*.504),suelo=cota(v)
    paño(m,v,suelo+1.11,.047,ancho+.223,2.74,blanco,M.ashlar)
    paño(m,v,suelo+1.047,.062,ancho,2.681,0x9b9792,M.metal)
    if(detalle){
      for(let j=0;j<12;j++)paño(m,v,suelo+.128+j*.198,.073,ancho,.036,0xcac1b7)
      m.box(v,suelo+1.288,.114,.247,.067,.089,verde,M.metal)
      if(numero===4 || numero===11)placaCalle(m,0,h-3.046,'JUANA INÉS DE LA CRUZ',2.719)
    }
    const balcon=numero%4!==0
    windowFrame(m,u,h-2.539,.073,1.028,1.326,numero*73,true,puerta)
    windowFrame(m,v,h-(balcon?2.984:2.536),.073,1.797,balcon?2.116:1.381,numero*29)
    if(balcon){
      m.box(v,h-3.105,.438,2.244,.173,.914,blanco,M.ashlar)
      if(detalle){
        diamondRail(m,v,h-3.018,.867,2.152,.864,verde)
        for(const lado of [-1,1])m.box(v+lado*1.059,h-2.198,.476,.066,.059,.795,verde,M.metal)
        if(numero%2)maceta(m,v+.779,h-3.017,.614,.139)
      }
    }
  },h,0xe8c294)
  tejado(m,b,y,detalle)
  return true
}

function jardin(site){
  // El borde exterior se ajusta al bisel de la acera en la curva.
  solado(site,[[-14.56,5.812],[-10.8,-1.504],[-5.374,-12.578],[-.938,-14.708],[2.182,-14.699],
    [4.26,-12.783],[5.562,-7.587],[5.562,-.496],[5.722,10.36]],0xe4cbb1,M.paving,-.058)
  ribbon(site,[[-14.009,5.566],[-10.437,-1.322],[-5.072,-12.274],[-.847,-14.303],
    [2.023,-14.294],[3.896,-12.568],[5.157,-7.537]],.183,0xb0674e,M.tile,-.036)
  isla(site,[[-10.46,4.439],[-4.894,-7.172],[2.109,-10.963],[4.624,-8.847],
    [4.637,-2.613],[-3.332,.251],[-5.482,5.729]],0x81974f,.015)
  isla(site,[[-3.927,6.352],[-1.535,1.446],[4.856,-.767],[4.943,8.314]],0x778548,.019)
  isla(site,[[17.473,-8.298],[26.976,-9.832],[30.282,-6.883],[25.832,4.65],[23.134,14.891],[18.316,10.572]],0x869947,-.039)
  arboles(site,[[-6.437,1.648,6.515],[-3.362,-4.676,6.998,'estrecha'],[2.251,-6.491,7.631],
    [1.961,3.519,7.403,'jacaranda'],[20.3,1.145,8.127,'estrecha'],[24.361,-6.887,6.491],[22.343,8.314,5.48]])
  flores(site,[-8.349,3.99],[-4.747,-4.116])
  flores(site,[-2.776,5.363],[-.492,1.831],0xf1b863)
  site.tree(5.413,4.678,'bench',.945,Math.PI/2)
  site.tree(.079,-12.124,'bench',.938,.436)
}

export function* curvaJuana(world){
  const {city}=world
  if(!city.survey)return
  const lista=[]
  for(let j=1;j<medianeras.length;j++){
    const [a,e]=medianeras[j-1],[c,d]=medianeras[j]
    const points=[a,c,d,e],box=bounds(points)
    if(!city.available(points,box,null))continue
    const altura=p=>city.land.base(...p)
    const nivel=city.land.base(box.cx,box.cz)
    const height=Math.max(altura(along(a,c,.5))+6.614,Math.max(altura(e),altura(d))+.664)-nivel
    lista.push({points,box,height,j})
  }
  for(const {points,box,height,j} of lista){
    city.addBuilding({points,type:'terrace',height},box)
    city.buildings.at(-1).modelo=(m,b,city,detalle)=>casa(m,b,city,detalle,j)
  }
  yield
  const site=plaza(world,{real:[-326,-905,0]},jardin,36)
  visita(site,'El Quemadero','JuanaInes','La Esperanza · Juana Inés de la Cruz',
    [-11.213,5.08],[-20.879,-10.161],-.134,10.583,'casas adosadas terraza barrio Esperanza Teresa de Ávila')
}
