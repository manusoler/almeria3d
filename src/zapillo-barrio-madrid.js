import { M } from './mesh.js'
import { barBarro } from './bar-barro.js'
import { offset, pose } from './math.js'
import { drawFronts } from './tiendas.js'
import { flatRoof } from './azoteas.js'
import { elevationUV } from './balcones.js'
import { edificio } from './fincas.js'
import { contorno, paño, volumen } from './levante-arquitectura.js'
import { vistaBarrio } from './vistas-barrio.js'
import { letrero, personalizar, tapas } from './zapillo-barrio-escaparates.js'
import { abastos, estadio, ferreteria } from './zapillo-barrio-mostradores.js'

const eje=[1329,975,-.117],p=(x,z)=>offset(eje,x,z,eje[2])
const marfil=0xfff8e8,almendra=0xdcbf9f,azul=0x335466
const tiendas=[
  [1325.14,961.285,'Ferretería BSNFERCOM',ferreteria],
  [1324.395,950.265,'Pescadería Avenida',abastos],
  [1311.675,980.978,'Carnecería Madrid',abastos],
  [1329.95,994.39,'Papelería Estadio',estadio],
  [1321.282,1005.938,'Bar Barro',barBarro],
  [1328.855,987.211,'72',tapas]
]

function galeria(m,x,base,w,h,n,k){
  const c=k%3?azul:0x477675,d=.784
  for(const s of [-1,1])m.box(x+s*w*.462,base+n*h*.5,d*.5,w*.072,n*h,d,marfil,M.plaster)
  for(let j=0;j<n;j++){
    const b=base+j*h,u=(k+j)%2*.5,v=(k+3*j)%4*.25
    const cerrado=(k+3*j)%7<3
    m.box(x,b+.09,d*.5,w,.173,d+.084,marfil,M.marble)
    if(cerrado){
      paño(m,x,b+.5*h,d-.071,w*.882,h,marfil,M.veranda,[u+.004,v+.004,u+.496,v+.246])
      paño(m,x,b+.641,d-.046,w*.871,.057,c,M.metal)
    }else{
      paño(m,x,b+.628,d-.026,w*.871,.981,c,M.briseSoleil,[0,0,w,.881])
      paño(m,x,b+1.123,d-.014,w*.893,.069,c,M.metal)
      paño(m,x,b+.686,d,w*.872,.044,marfil,M.metal)
    }
  }
  m.box(x,base+n*h-.063,d*.5,w,.126,d+.104,marfil,M.marble)
}

function testero(m,w,base,techo,n,k,detalle,galerias){
  const h=(techo-base)/n
  if(w<2.1)return
  const u=Math.max(1,Math.floor(w/7.42)),a=w/u
  for(let j=0;j<u;j++){
    const x=(j+.5-u/2)*a
    const mat=galerias?M.veranda:M.exposed
    paño(m,x,(techo+base)/2,.023,a,techo-base,marfil,mat,elevationUV(mat,a,n,k+7*j))
    if(!detalle || a<4.2)continue
    if(galerias)galeria(m,x,base,a-.136,h,n,k+j)
    else{
      m.box(x,base+n*h*.5,.066,.381,n*h,.144,almendra,M.plaster)
      for(let f=0;f<=n;f++)paño(m,x,base+f*h-.063,.059,a,.124,marfil,M.marble)
    }
  }
}

function torre(m,b,city,detalle,romeo){
  const base=city.land.base(...(b.datum||[b.cx,b.cz])),top=b.height
  const local=!city.survey
  const comercio=b.minHeight||3.65,n=top>comercio?Math.round((top-comercio)/3.074):0
  const nombre=romeo?'ROMEO':'JULIETA'
  volumen(m,b,city,almendra,({i,w,low,base:y,wall})=>{
    const k=Math.abs(b.seed+17*i)
    if(!b.minHeight){
      wall(-w/2,w/2,low,comercio,almendra,M.marble)
      if(w>3.1)paño(m,0,y+1.382,.014,w-.126,3.349,0xa7a49b,M.shutter,[0,0,Math.ceil(w/4.465),1])
      if(local){
        const montar=(u,a,id)=>{
          const [,,title,dibuja]=tiendas[id]
          m.at(pose(u,y,0,0),()=>dibuja(m,{title},a,comercio-y-(i===1?.628:.132),detalle))
        }
        if(romeo && i===1)montar(0,w*.749,0)
        if(romeo && i===2)montar(-w*.138,w*.628,1)
        if(!romeo && i===1){
          montar(-w*.274,w*.434,2)
          montar(w*.274,w*.434,3)
        }
      }
      const rotulo=local?i===1:romeo?i===5:i===6
      if(rotulo){
        const y=comercio-.308
        paño(m,0,y,.034,w,.602,azul,M.metal)
        letrero(m,nombre,0,y,.051,w*.764,.489)
      }
    }
    if(n){
      wall(-w/2,w/2,comercio,top,marfil)
      // Las galerías se abren al quiebro exterior de la manzana.
      // La medianera de las dos fincas no tiene vuelos.
      const galerias=local?i===1 || romeo && i===2:romeo?[4,6,8].includes(i):[1,6,8].includes(i)
      if(!local && romeo && i===2)return
      testero(m,w,comercio,top,n,k,detalle,galerias)
    }
  },top,0xd7b59d)
  for(const rows of b.facades?.values()||[])drawFronts(m,rows,city,base+top,base+comercio,detalle)
  if(n)flatRoof(m,b,city,[contorno(b)],base+top,0xe3baa3,marfil,false,detalle)
  return true
}

export function avenidaMadrid(city){
  const real=city.survey
  if(real)personalizar(city,tiendas)
  const julieta=(m,b,c,d)=>torre(m,b,c,d,false)
  const romeo=(m,b,c,d)=>torre(m,b,c,d,true)
  edificio(city,{nombre:'Edificio Romeo',real:[1313.7,947.865,4],local:[1321.999,964.004,1],
    portalPropio:true,dibuja:romeo})
  edificio(city,{nombre:'Edificio Julieta',real:[1300.325,956.29,4],local:[1303.997,962.143,1],
    portalPropio:true,dibuja:julieta,plantas:julieta})
  vistaBarrio(city,'Ciudad Jardín',{key:'Madrid',description:'Avenida de Madrid · Edificios Romeo y Julieta',
    access:real?p(5.618,-9.434):p(6.642,2.887),face:real?p(-2.481,-16.525):p(-.84,-8.717),
    pitch:.108,hour:11.517,aliases:['Ferretería BSNFERCOM','Pescadería Avenida','Papelería Estadio']})
}
