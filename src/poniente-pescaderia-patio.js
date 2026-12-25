import { M } from './mesh.js'
import { clamp, offset, pose } from './math.js'
import { edificio } from './fincas.js'
import { plaza, solado } from './plazas.js'
import { vistaBarrio } from './vistas-barrio.js'
import { panel } from './viviendas.js'
import { corrala } from './poniente-pescaderia-corrala.js'

const origen=[-1067,68,.325],p=(u,v)=>offset(origen,u,v,origen[2])
const valla=0x32383c,borde=0xe6d6c1,ocre=0xc3875e
const oeste=-14.462,canto=-1.38,norte=-23.677,sur=19.78
const eje=-1.95,ancho=3.593,huella=.337,n=8,fondo=n*huella

function pretil({m,rect},y,inicio,fin){
  const l=fin-inicio,z=(inicio+fin)*.5
  rect(canto,z,.123,l,2.857)
  m.at(pose(canto,y,z,-Math.PI/2),()=>{
    m.box(0,-1.063,-.034,l,2.087,.089,ocre,M.plaster,false)
    m.box(0,0,-.116,l,.117,.297,borde,M.marble)
    m.box(0,1.035,-.007,l,.062,.047,valla,M.metal)
    panel(m,0,.065,0,l,.96,valla,M.rail,[0,0,l,1])
    const n=Math.ceil(l/2.132)
    for(let i=0;i<=n;i++)m.box(l*(i/n-.5),.532,0,.052,1.044,.053,valla,M.metal)
  })
}

function escalera({m,rect,h,p,a,city,y},alto){
  const centro=canto+fondo*.5
  const bajo=h(canto+fondo,eje)+.031
  const salto=(alto-bajo)/n
  // El perfil se mide desde la plataforma superior. En la primera
  // huella se pisa a nivel y en la octava queda una sola contrahuella.
  const escalon=u=>alto-clamp(Math.floor((u-canto)/huella),0,n-1)*salto
  city.addStep(...p(centro,eje),fondo+.003,ancho,a,y,u=>escalon(centro+u))
  for(let i=0;i<n;i++){
    const x=canto+(i+.5)*huella,z=escalon(x)
    m.box(x,z-.136,eje,huella,.272,ancho,borde,M.marble,false)
    m.box(x+huella*.5-.028,z+.002,eje,.06,.021,ancho,0xbfb5a4,M.metal)
  }
  for(const s of [-1,1]){
    const z=eje+s*ancho*.5,fin=canto+fondo
    rect(centro,z,fondo+.041,.112,2.332)
    for(const dy of [.118,1.034])m.tube([canto,alto+dy,z],[fin,bajo+dy,z],.032,.032,valla,M.metal,6)
    m.quad([canto,alto+.122,z],[fin,bajo+.122,z],[fin,bajo+1.031,z],[canto,alto+1.031,z],
      valla,M.rail,[0,0,fondo,1])
    m.box(fin,bajo+.512,z,.056,1.084,.057,valla,M.metal)
    m.quad([canto,bajo-.62,z],[fin,bajo-.62,z],[fin,bajo+.086,z],[canto,alto+.086,z],ocre,M.plaster)
  }
}

function pisos(site,plataforma){
  const {m,y,city,p,a}=site
  const x=(oeste+canto)*.5,z=(norte+sur)*.5,w=canto-oeste,d=sur-norte,alto=plataforma-y
  // Los dos pasos de Juan Goytisolo y Estrella Polar desembocan en el
  // patio bajo. Se conserva la pendiente entre ambas bocas.
  solado(site,[[-1.786,-23.617],[15.47,-23.617],[15.47,20.631],[-1.786,20.631]],0xbcb8b2,M.paving,.031)
  city.addStep(...p(x,z),w,d,a,plataforma)
  m.floor(x,alto,z,w,d,0xeccba3,M.paving,[0,0,w/3.6,d/3.6])
  m.floor(x,alto+.011,eje,w,ancho,0xbeb9b1,M.tile,[0,0,w/2.91,ancho/2.91])
  for(const s of [-1,1])m.floor(x,alto+.016,eje+s*ancho*.5,w,.149,0xffedd7,M.marble)
  pretil(site,alto,norte,eje-ancho*.5)
  pretil(site,alto,eje+ancho*.5,sur)
  escalera(site,alto)
}

export function patioChanca(world){
  const {city}=world
  if(!city.survey)return
  const nivel=city.land.base(...p(-14.21,-14))+.216
  const oeste=edificio(city,{nombre:'',real:[-1072.255,64.515,8],dibuja:corrala(nivel,true)})
  const este=edificio(city,{nombre:'',real:[-1049.19,72.16,9],dibuja:corrala(nivel,false)})
  if(!oeste || !este)return
  oeste.alero=oeste.height-1.312
  este.alero=este.height-1.174
  plaza(world,{real:origen},site=>pisos(site,nivel),37,221)
  vistaBarrio(city,'La Chanca',{key:'Patio',description:'El Patio de La Chanca',
    access:p(8.13,11.878),face:p(-6.846,-7.782),pitch:-.177,hour:11.456,
    streetGate:p(11.426,31.873),carAccess:p(-10.925,31.141)})
}
