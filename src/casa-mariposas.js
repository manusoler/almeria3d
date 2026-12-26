import { places } from './almeria.js'
import { letters } from './lettering.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { paño, volumen } from './levante-arquitectura.js'
import { drawFronts } from './tiendas.js'
import { escaparates, vuelo } from './escaparates-centro.js'
import { oculo } from './portadas.js'

const cal=0xf9e8d0,ocre=0xc6a881,piedra=0xe2c8a9,hierro=0x333333
const nogal=0x583525,laton=0xd6ac60

// Las carpinterías, el friso oscuro y la piedra continúan alrededor
// de la curva. El portal número 10 conserva su rótulo y su posición.
function vitrina(m,x,y,w,h,detalle){
  paño(m,x,y+h/2-.138,.056,w,h+.276,nogal,M.iroko)
  paño(m,x,y+h/2-.331,.079,w-.154,h-.511,0x776a57,M.services,[.295,.755,.7,.994])
  m.box(x,y+h-.301,.081,w,.602,.164,nogal,M.iroko)
  if(!detalle)return
  for(const z of [.436,1.034,2.185])paño(m,x,y+z,.102,w-.122,.026,laton,M.chrome)
  for(const s of [-1,1])m.box(x+s*w/2,y+h/2,.055,.092,h,.238,piedra,M.marble)
}

export function oficinaMariposas(m,t,w,h,detalle){
  vitrina(m,0,0,w,h,detalle)
  const d=(w-.169)/4
  for(let i=-1;i<=1;i++)m.box(i*d,(h-.558)/2,.116,.064,h-.559,.103,nogal,M.iroko)
  letters(m,t.title,[0,h-.318,.176],[1,0],w-.673,.59,0xf5dfaa,null,M.backlit)
  for(const s of [-1,1]){
    m.box(s*(w-.326)*.5,h*.5,.135,.322,h+.32,.317,piedra,M.marble)
    m.box(s*.061,1.148,.178,.034,.577,.074,laton,M.chrome)
  }
  return true
}

function bajo(m,w,base,filas,detalle){
  let fin=0
  for(let i=0;i<=filas.length;i++){
    const ancho=(filas[i]?.l??w)-fin
    const n=Math.max(1,Math.round(ancho/3.344)),d=ancho/n
    if(d>1.223)for(let k=0;k<n;k++){
      const x=fin+(k+.5)*d-w/2
      vitrina(m,x,base,Math.min(d-.29,d*.693),4.193-base,detalle)
    }
    fin=filas[i]?.r
  }
}

function voluta(m,x,y){
  const punto=(j,r)=>{
    const t=j/23,a=10.053*t,d=.327-.271*t+r
    return [x+Math.cos(a)*d,y+Math.sin(a)*d,.571]
  }
  for(let j=0;j<23;j++)
    m.quad(punto(j,0),punto(j,.036),punto(j+1,.036),punto(j+1,0),hierro,M.metal)
}

// Sobre los huecos extremos, la cornisa sube formando un arco rebajado.
// Las dos caras y el canto se ven al asomarse desde las azoteas.
function remate(m,x,h,w,detalle){
  const n=detalle?16:8
  const p=(j,d,z)=>[x+w*(j/n-.5),h+.954*4*j*(n-j)/(n*n)+d,z]
  for(let i=0;i<n;i++){
    const iz=x+w*(i/n-.5)
    m.quad([iz,h-.19,.271],[iz+w/n,h-.19,.271],p(i+1,0,.271),p(i,0,.271),piedra,M.marble)
    m.quad([iz+w/n,h-.19,-.24],[iz,h-.19,-.24],p(i,0,-.24),p(i+1,0,-.24),piedra)
    m.quad(p(i,0,.483),p(i+1,0,.483),p(i+1,.296,.483),p(i,.296,.483),cal,M.marble)
    m.quad(p(i,.296,.483),p(i+1,.296,.483),p(i+1,.296,-.24),p(i,.296,-.24),cal,M.marble)
    if(detalle)m.quad(p(i,-.133,.396),p(i+1,-.133,.396),p(i+1,.047,.396),p(i,.047,.396),ocre,M.marble)
  }
  if(detalle)for(let k=0;k<11;k++){
    const ray=j=>[x-.671*Math.cos(Math.PI*j/11),h-.195+.664*Math.sin(Math.PI*j/11),.514]
    m.tri(ray(k),ray(k+.854),[x,h-.195,.536],k%2?cal:ocre,M.marble)
  }
  oculo(m,x,h-.203,.543,.198,ocre,hierro,detalle)
}

// El encuentro de Orberá y Pablo Iglesias tiene su propia planta en la
// cartografía incluida. Apoyar la cúpula en ese chaflán, sin superponer
// otra casa ni ocupar el solar de enfrente con la planta rectangular.
export function casaMariposas(city,castillete){
  const casa=city.blocks.cell(30,-190).find(b=>b.name==='Edificio de las Mariposas' &&
    Math.hypot(b.cx-30.735,b.cz+190.545)<.28 && !b.minHeight && !b.modelo && !b.modelled)
  if(!casa)return false
  casa.modelo=(m,b,city,detalle)=>{
    const y=city.land.base(b.cx,b.cz),h=b.height
    volumen(m,b,city,cal,({x,z,w,base,low,wall,i})=>{
      const curvo=Math.hypot(x-19.936,z+190.121)<4.191
      if(!curvo && i!==2 && i!==9){wall();return}
      const n=curvo?1:Math.round(w/3.359),d=w/n
      const filas=b.facades?.get(i)
      const pie=4.34
      paño(m,0,(low+pie)/2,0,w,pie-low,piedra,M.marble,[0,0,w/2.63,1.56])
      if(curvo){
        vitrina(m,0,base,w,4.202-base,detalle)
        if(i%2){
          m.box(-w/2,1.99,.103,.461,4.923,.349,piedra,M.marble)
          m.box(-w/2,3.664,.299,.165,.167,.091,0x555351,M.metal)
        }
        if(i===5){
          m.box(w*.35,3.851,.179,.394,.326,.065,laton,M.metal)
          for(let k=0;k<3;k++)m.ellipsoid(w*.35+.143*(k-1),4.097,.193,.058,.056,.046,laton,M.metal,6,3)
        }
      }else if(i===9 && filas?.some(t=>t.modelo===oficinaMariposas)){
        bajo(m,w,base,filas,detalle)
      }else escaparates(m,w,()=>base,pie,filas,b.seed+i,detalle)
      // Seis caras en el chaflán. Cada pareja forma un solo ventanal.
      const inicio=curvo?(i-3)/8:0
      paño(m,0,(h+pie)/2,0,w,h-pie,0xfffcf6,M.purchena,[inicio,.004,inicio+(curvo?.125:n/4),.747])
      for(let k=0;k<=3;k++){
        const a=pie+(h-pie)*k/3
        m.box(0,a-.063,.091,w+(curvo?.26:.068),.174,.449,piedra,M.marble)
        if(k===3)continue
        for(let j=0;j<n;j++){
          const u=(j-(n-1)/2)*d
          if(curvo){
            m.box(u,a+.041,.264,d+.218,.131,.693,cal,M.marble)
            paño(m,u,a+.593,.535,d+.184,.943,hierro,M.rail,[0,0,d,1])
            m.box(u,a+1.052,.534,d+.185,.053,.074,hierro,M.metal)
            if(detalle){
              voluta(m,u,a+.591)
              if(i%2)m.box(-w*.5,a+2.117,.078,.358,3.994,.292,piedra,M.marble)
            }
          }else vuelo(m,u,a+.156,d*(k?.79:.945),.487,cal,detalle)
          if(detalle && !curvo){
            for(const s of [-1,1])m.box(u+s*d*.337,a+2.013,.064,.107,3.456,.093,cal,M.marble)
            m.box(u,a+3.717,.091,d*.81,.187,.241,ocre,M.marble)
            m.box(u,a+3.832,.15,.317,.434,.308,cal,M.marble)
          }
        }
      }
      m.box(0,h+.137,.126,curvo?w+.286:w-2*d,.252,.661,cal,M.marble)
      if(!curvo)for(const s of [-1,1])remate(m,s*(w-d)/2,h,d,detalle)
    })
    for(const filas of b.facades?.values()||[])drawFronts(m,filas,city,y+h,y+4.34,detalle)
    m.at(pose(19.936,y,-190.121),()=>{
      m.post(0,h-.232,0,.359,4.234,piedra,M.marble,32)
      m.post(0,h+.093,0,.197,4.435,cal,M.marble,32)
      castillete(m,h)
    })
    return true
  }
  city.entrances.set(2,{...places[2],p:[10.94,-166.2],access:[16.922,-163.729],
    carAccess:[3.76,-184.18],face:[24.214,-185.315],pitch:-.368,roadside:[19.936,-190.121,-.193]})
  return true
}
