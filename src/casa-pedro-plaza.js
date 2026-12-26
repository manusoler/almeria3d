import { escaparates, vuelo } from './escaparates-centro.js'
import { frontage } from './facade.js'
import { letters } from './lettering.js'
import { contorno, cuarterones, frente, paño } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { pose } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { arco } from './poniente-fachadas.js'

const cal=0xfff6df,crema=0xf0cea4,arena=0xd4ac84,hierro=0x323736
const azul=0x295666,madera=0x5d4636,hoja=0x59665b,vidrio=0x485959

function redondo(m,x,y,detalle){
  const n=detalle?12:6
  const p=(j,h)=>{
    const a=(j/n-.5)*Math.PI
    return [x+.929*Math.sin(a),y+h,.047+.793*Math.cos(a)]
  }
  for(let j=0;j<n;j++){
    const a=p(j,0),b=p(j+1,0),c=p(j,-.137),d=p(j+1,-.137)
    m.tri([x,y,.046],a,b,cal,M.marble,[0,1,0])
    m.tri([x,y-.137,.046],d,c,crema,M.marble,[0,-1,0])
    m.quad(c,d,b,a,cal,M.marble)
    const u=p(j,.878),v=p(j+1,.878)
    m.quad(a,b,v,u,hierro,M.rail,[j*2.7/n,0,(j+1)*2.7/n,1])
    if(detalle)m.tube(u,v,.032,.032,hierro,M.metal,4,false)
  }
  if(detalle)for(const s of [-1,1]){
    const u=x+s*.337
    m.box(u,y-.253,.263,.173,.237,.436,cal,M.marble)
    m.box(u,y-.394,.121,.189,.111,.193,arena,M.marble)
    m.tube([u-.093,y-.258,.459],[u+.093,y-.258,.459],.099,.099,crema,M.marble,7)
  }
}

// Cartelas de cerámica vidriada y molduras. Los colores y la trama
// de las piezas pequeñas son una interpretación para la escala del juego.
function cartela(m,x,y,w,detalle){
  m.box(x,y,.057,w,.419,.152,cal,M.marble)
  paño(m,x,y,.141,w-.117,.293,azul,M.marble)
  if(!detalle)return
  for(let j=-2;j<=2;j++){
    const u=x+w*.163*j
    m.at(pose(u,y,.151,0,0,Math.PI/4),()=>{
      paño(m,0,0,0,.177,.177,j%2?crema:0x9cb6af)
      paño(m,0,0,.007,.084,.084,j%2?azul:cal)
    })
  }
}

function ventana(m,x,y,w,h,arcoAlto,detalle,cerrada){
  const r=w/2,t=arcoAlto?h-r:h
  paño(m,x,y+t*.5,.074,w+.292,t,cal)
  paño(m,x,y+t*.5,.082,w,t,madera)
  paño(m,x,y+t*.5,.097,w-.123,t-.112,vidrio,M.window)
  if(arcoAlto){
    arco(m,x,y+t,.205,r,.143,.117,cal,vidrio,detalle?14:7)
    if(detalle)for(let k=-2;k<=2;k++){
      const a=k*Math.PI/6
      m.tube([x,y+t,.122],[x+r*Math.sin(a),y+t+r*Math.cos(a),.122],.023,.022,madera,M.iroko,4,false)
    }
  }else m.box(x,y+t+.085,.101,w+.498,.181,.269,cal,M.marble)
  if(!arcoAlto)cartela(m,x,y+h+.466,w+.179,detalle)
  if(!detalle)return
  if(arcoAlto){
    m.box(x,y+h+.09,.166,.196,.274,.261,cal,M.marble)
    m.box(x,y+h+.217,.212,.274,.068,.136,arena,M.marble)
  }
  m.box(x,y+t,.119,w,.078,.073,madera,M.iroko)
  for(const s of [-1,1]){
    m.box(x+s*(r+.067),y+t/2,.132,.157,t,.147,cal,M.marble)
    const d=w*(cerrada?.446:.142)
    paño(m,x+s*(w-d)/2,y+t/2,.158,d,t-.069,hoja,M.shutter,[0,0,d/.514,t/1.49])
  }
  paño(m,x,y+t/2,.136,.061,t,madera)
  paño(m,x,y+t*.773,.135,w,.059,madera)
}

function mirador(m,y,h,detalle){
  const frente=[[-2.415,.028],[-1.811,.912],[1.811,.912],[2.415,.028]]
  for(let i=1;i<frente.length;i++)frontage(m,frente[i-1],frente[i],w=>{
    m.box(0,y+h/2,-.057,w+.036,h,.228,crema,M.plaster)
    m.box(0,y+.254,.036,w+.121,.496,.238,cal,M.marble)
    m.box(0,y+h-.149,.097,w+.23,.294,.453,cal,M.marble)
    const n=i===2?4:1
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      paño(m,x,y+h/2+.11,.099,w/n-.124,h-.833,azul,M.window)
      if(!detalle)continue
      m.box(x,y+h-.883,.152,w/n,.081,.084,cal,M.metal)
      m.box(x+w/n*.5-.027,y+h*.5,.107,.116,h-.434,.26,cal,M.iroko)
      m.box(x,y+.592,.141,w/n,.172,.074,arena,M.marble)
    }
  })
  m.polygon(frente,y,crema,M.plaster)
  m.polygon(frente,y+h,cal,M.plaster)
}

// La cornisa sube en el eje del zaguán. La franja de cerámica se
// interrumpe en los machones y vuelve sobre el lado corto del Paseo.
function remate(m,w,y,paseo,detalle){
  const centro=paseo?w*.346:3.379
  m.box(0,y-.613,.139,w+.143,.214,.461,cal,M.marble)
  m.box(0,y-.387,.092,w,.253,.207,arena,M.plaster)
  const n=paseo?16:64
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    paño(m,x,y-.383,.212,w/n-.042,.211,i%2?azul:0x608686,M.marble)
    if(detalle)m.at(pose(x,y-.385,.228,0,0,Math.PI/4),()=>paño(m,0,0,0,.118,.118,cal))
  }
  m.box(0,y-.198,.187,w+.161,.117,.514,cal,M.marble)
  const punto=u=>{
    const f=Math.min(1,Math.abs(u)/centro)
    const h=(1-f)*.816-.146*Math.sin(f*Math.PI*2)+.066*Math.cos(f*4*Math.PI)
    return [u,y+h,.166]
  }
  const pasos=detalle?28:12
  for(const s of [-1,1]){
    m.box(s*(centro+w*.5)/2,y,.174,w/2-centro+.128,.234,.563,crema,M.marble)
    for(let i=0;i<pasos;i++){
      const a=punto(s*centro*i/pasos),b=punto(s*centro*(i+1)/pasos)
      m.quad([a[0],y-.131,.166],[b[0],y-.131,.166],b,a,crema,M.plaster)
      m.tube(a,b,.129,.129,cal,M.marble,6,false)
    }
  }
  m.ellipsoid(0,y+.354,.206,.387,.374,.106,cal,M.marble,10,5)
  m.ellipsoid(0,y+.354,.319,.211,.229,.056,azul,M.marble,9,4)
}

function casa({m,i,w,y,nivel,top,filas,semilla,cota,detalle}){
  const paseo=i===0,h=(top-.747-nivel)/3
  paño(m,0,(y+top)/2,0,w,top-y,crema)
  if(!paseo)escaparates(m,w,cota,nivel,filas,semilla,detalle)
  else joyeria(m,w-.254,nivel-cota(0)-.048,detalle,cota(0))
  m.box(0,nivel-.189,.151,w+.193,.268,.454,cal,M.marble)
  m.box(0,nivel-.054,.253,w+.132,.128,.704,arena,M.marble)
  for(const s of [-1,1]){
    const x=s*(w/2-.157)
    m.box(x,(top+nivel)/2,.086,.374,top-nivel,.283,cal,M.plaster)
    for(let j=0;j<3;j++)m.box(x,nivel+h*j+.18,.157,.451,.359,.336,arena,M.marble)
  }
  const columnas=paseo?4:10
  if(!paseo){
    if(detalle)placaCalle(m,-w/2+.982,nivel+.792,'AGUILAR DE CAMPOO')
    for(let i=0;i<4;i++){
      const x=6.838*(i-1.5)
      m.box(x,nivel+h*1.5,.062,.386,3*h,.221,cal,M.marble)
      for(let j=0;j<3;j++){
        const a=nivel+h*j
        m.box(x,a+.219,.104,.49,.356,.281,arena,M.marble)
        m.box(x,a+h-.318,.126,.583,.132,.332,cal,M.marble)
        if(detalle){
          paño(m,x,a+h*.5,.181,.212,h-.891,crema)
          m.ellipsoid(x,a+h-.549,.219,.189,.205,.117,cal,M.marble,7,5)
        }
      }
    }
  }
  for(let j=0;j<3;j++){
    const base=nivel+j*h+.14
    if(paseo && j===1){
      mirador(m,base,h-.171,detalle)
      continue
    }
    for(let k=0;k<columnas;k++){
      const x=paseo?(k-1.5)*1.59:(Math.floor(k/2)-2)*6.838+(k%2?1:-1)*1.339
      ventana(m,x,base,paseo?1.122:1.381,h*.707,j===2,detalle,(k*7+j)%5===0)
      if(!paseo){
        if(!j && k%2===0)vuelo(m,x+1.339,base,4.914,.687,cal,detalle)
        if(j)redondo(m,x,base,detalle)
      }
    }
    if(paseo)vuelo(m,0,base,w-.518,.839,cal,detalle)
  }
  remate(m,w,top,paseo,detalle)
}

export function joyeria(m,w,h,detalle,y=0,nombre='Joyería Regente'){
  const nogal=0x47372d,oro=0xe1b76a
  m.at(pose(0,y,0),()=>{
    paño(m,0,(h-.66)/2,.029,w,h+.66,nogal,M.iroko)
    m.box(0,h-.471,.141,w,.886,.249,0x353330,M.metal)
    letters(m,nombre,[0,h-.445,.275],[1,0],w*.86,.574,0xffdd97,null,M.backlit)
    const alto=h-1.097
    paño(m,0,alto*.5,.096,1.321,alto,vidrio,M.glass)
    for(const s of [-1,1]){
      const ancho=(w-2.056)*.5,x=s*(.831+ancho/2)
      paño(m,x,alto*.5+.116,.081,ancho,alto-.268,0x252326,M.window)
      if(!detalle)continue
      m.box(s*.637,alto*.5,.137,.057,alto,.084,oro,M.chrome)
      m.box(x,alto-.122,.138,ancho,.058,.123,cal,M.lamp)
      for(let j=0;j<2;j++){
        const v=.632+j*.831
        m.box(x,v,.195,ancho,.093,.216,j?arena:cal,M.marble)
        for(let k=0;k<4;k++){
          const a=x+ancho*((k+.5)/4-.5)
          m.ellipsoid(a,v+.268,.206,.166,.22,.07,k%2?0x49484a:cal,M.plaster,6,4)
          for(const d of [-1,1])m.tube([a,v+.197,.283],[a+d*.109,v+.376,.274],.011,.012,oro,M.metal,4,false)
          m.ellipsoid(a,v+.19,.293,.034,.045,.02,oro,M.metal,6,3)
        }
      }
    }
  })
  return true
}

function portal(m,t,w,h,detalle){
  paño(m,0,h*.5-.27,.022,w,h+.56,crema)
  cuarterones(m,0,.086,.048,w-.624,h-.379,madera,detalle)
  m.box(0,.075,.106,w-.182,.184,.314,cal,M.marble)
  m.box(0,h-.13,.109,.412,.322,.205,azul,M.marble)
  letters(m,'1',[0,h-.134,.227],[1,0],.243,.247,cal)
  return true
}

export function casaPedroPlaza(city){
  const b=fincasCentro(city)(57.98,-39.02)
  const local=b?.facades?.get(1)?.find(t=>t.title==='Joyería Regente')
  if(!local)return
  const w=frente(contorno(b),1).w
  colocar(local,b,1,.122,7.535)
  local.modelo=(m,t,w,h,detalle)=>joyeria(m,w,h,detalle)
  const puerta=alta(city,b,1,w*.5-1.289,w*.5+1.289,'door','','1',portal,'Calle Aguilar de Campoo')
  if(puerta)puerta.aliases='Casa de Pedro Plaza Guillermo Langle'
  b.frentesCentro=[casa,casa]
}
