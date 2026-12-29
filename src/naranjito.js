import { letters } from './lettering.js'
import { paño, reja } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { cristalera, ventana } from './ventanas.js'

const cal=0xfff0d7,verde=0x18523d,menta=0x64a44b,piel=0xf68718,ocre=0xc89b66
const piedra=0xdbc39c,plata=0xbeb9b0,hierro=0x38302e,cristal=0x394443

// Una misma marquesina gira en la esquina. La parte corta apunta a
// Altamira. En Canga el mostrador queda al lado de la puerta, bajo el toldo.
function toldo(m,x,w,y,d){
  m.box(x,y,.592,w,.166,1.214,verde,M.metal)
  m.box(x,y-.141,1.146,w,.411,.13,verde,M.metal)
  m.box(x,y-.34,1.224,w,.044,.048,piel,M.metal)
  letters(m,'NARANJITO',[x,y-.108,1.222],[1,0],w*.724,.437,cal,null,M.backlit)
  if(!d)return
  for(const s of [-1,1]){
    const u=x+s*(w/2-.549)
    m.tube([u,y-.139,1.211],[u,y-.139,1.237],.139,.139,piel,M.plaster,12)
    m.ellipsoid(u+.062,y+.013,1.246,.092,.03,.021,menta,M.plaster,7,3)
    m.box(u,y-.107,.54,.381,.042,.105,cal,M.lamp)
  }
}

function cajones(m,x,y){
  for(let i=0;i<3;i++){
    const v=y+.231*i
    m.box(x,v,.213,.99,.201,.19,0x684834,M.iroko)
    for(const s of [-1,1])m.box(x+s*.503,v,.231,.034,.218,.221,ocre,M.iroko)
    for(let j=0;j<7;j++){
      const u=x+(j-3)*.131
      m.ellipsoid(u,v+.071+(j%2)*.012,.261,.069,.073,.065,
        [piel,0xc9301c,0xacc644][i],M.plaster,6,3)
    }
    m.box(x,v-.027,.356,1.012,.095,.03,ocre,M.iroko)
  }
}

export function fruteria(m,t,w,h,detalle){
  const u=-w/2
  paño(m,0,h/2-.171,.032,w,h+.391,cal,M.tile,[0,0,w/2.5,h/2.5])
  cristalera(m,u+1.814,.022,2.911,2.514,verde,cristal,detalle)
  paño(m,1.477,1.323,.058,5.51,2.53,verde,M.iroko)
  toldo(m,0,w,h-.093,detalle)
  if(detalle){
    letters(m,'FRUTAS Y VERDURAS',[u+1.824,2.199,.181],[1,0],2.628,.211,cal)
    for(const s of [-1,1]){
      const x=u+1.818+s*1.14
      paño(m,x,1.47,.137,.381,.551,cal)
      letters(m,s<0?'FRUTA':'VERDE',[x,1.536,.151],[1,0],.318,.134,verde)
      paño(m,x,1.291,.145,.341,.053,piel)
    }
  }
  return true
}

function lateral(m,w,v,detalle){
  const x=w/2-3.137
  paño(m,x,1.328,.033,6.273,2.79,cal,M.tile,[0,0,2.084,1.32])
  paño(m,x,1.371,.053,5.684,2.363,verde,M.iroko)
  paño(m,x,1.592,.071,5.434,1.766,cristal,M.window)
  toldo(m,x+.567,7.408,v-.094,detalle)
  letters(m,'FRUTERÍA',[x,2.155,.096],[1,0],3.509,.485,cal)
  if(detalle){
    for(let j=-2;j<=2;j++)cajones(m,x+j*1.096,.789)
    paño(m,x,.39,.073,5.613,.296,menta,M.iroko)
  }
}

// En los cuerpos salientes los balcones se alinean con los huecos de
// las persianas. Las medianeras y los patios conservan su propio material.
function pisos({m,w,nivel,top,plantas,b,detalle},saliente){
  const n=plantas-(b.minHeight?0:1),alto=(top-nivel)/n
  if(!n || alto<2.1)return
  paño(m,0,(nivel+top)/2,.023,w,top-nivel,saliente?0xdeb47d:0xd6ac75)
  const huecos=Math.max(1,Math.floor(w/2.635)),paso=w/huecos
  for(let i=0;i<n;i++)for(let j=0;j<huecos;j++){
    const u=(j+.5-huecos/2)*paso,v=nivel+i*alto,balcon=saliente && j===huecos-1
    const a=balcon?2.176:1.381,y=v+2.503-a/2
    const l=Math.min(1.538,paso-.393)
    ventana(m,u,y,.048,l,a,piedra,cristal,detalle)
    if(detalle){
      m.box(u,v+2.522,.154,l+.076,.118,.185,piedra,M.marble)
      m.box(u,v+2.515,.212,.158,.177,.146,cal,M.marble)
      const d=(i+2*j)%5,h=d===1?a-.195:.232+d*.092
      paño(m,u,v+2.409-h/2,.154,l-.168,h,0x725549,M.shutter,[0,0,l,h])
    }
    if(!balcon)continue
    m.box(u,v+.231,.201,l+.289,.168,.469,piedra,M.marble)
    if(detalle)reja(m,u,v+.786,.404,l+.197,.946,hierro)
    else m.box(u,v+1.219,.398,l+.18,.077,.064,hierro,M.metal)
  }
  for(const t of [nivel+.063,top-.128])m.box(0,t,.107,w+.043,.195,.275,piedra,M.marble)
}

export function gemelo(datos){
  const {m,b,i,w,y,nivel,detalle,cota}=datos
  if(b.minHeight)return pisos(datos,[18,22,27,31,35].includes(i))
  const lado=i===3
  paño(m,0,(nivel+y)*.5,.008,w,nivel-y,0xe5ddd2,M.ashlar,[0,0,w/2.7,1.255])
  const x=lado?w/2-3:0
  if(lado)m.at(pose(0,cota(x),0),()=>lateral(m,w,nivel-cota(x)-.051,detalle))
  const cierres=lado?(w>20?[-w*.408,.029,.152*w]:[-w*.363,.052]):w>16?[6.189,2.31]:[4.722]
  for(const u of cierres){
    const base=cota(u),h=nivel-base-.549,a=lado?2.312:2.856
    paño(m,u,base+h/2,.032,a,h,plata,M.shutter,[0,0,a,h])
    m.box(u,base+h+.067,.085,a+.13,.158,.181,0xb7a692,M.marble)
  }
  m.box(0,nivel-.081,.087,w,.144,.184,piedra,M.marble)
  if(nivel<datos.top-.22)pisos(datos,true)
}
