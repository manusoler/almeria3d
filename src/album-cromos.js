import { elegido } from './cromos.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { mix, mul, pose, smooth, TAU } from './math.js'
import { M, Mesh, tint } from './mesh.js'

const tinta=0x203446,papel=0xfff9df,oro=0xffc526,rojo=0xee4938,mar=0x147e93,menta=0x76d4b8
// El papel recibe la luz del pequeño tubo del puesto incluso de noche.
const impreso=c=>tint(c,.748)
const borde=.342,arriba=1.647,abajo=1.189

function sello(m,x,y,z,r,c){
  const punto=i=>[x+r*Math.cos(i*TAU/18),y+r*Math.sin(i*TAU/18),z]
  for(let i=0;i<18;i++)m.tri([x,y,z],punto(i),punto(i+1),impreso(c),M.light)
}

// Tres ilustraciones en el propio papel. Cada una tiene una silueta y
// un nombre distintos para que el juego no dependa de distinguir colores.
function cromo(i){
  const m=new Mesh()
  const dibujo=(u,v,d,w,h,c)=>paño(m,u,v,d*.001,w,h,impreso(c),M.light)
  m.box(0,0,0,.298,.36,.006,impreso(papel),M.light)
  dibujo(0,.026,4,.272,.282,[oro,mar,rojo][i])
  if(i===0){
    sello(m,.056,.091,.005,.046,rojo)
    for(const [x,h,c] of [[-.092,.082,tinta],[-.008,.052,0xb04822],[.078,.014,tinta]]){
      const base=-.115
      dibujo(x,(base+h)/2,6,.086,h-base,c)
      for(const s of [-1,0,1])dibujo(x+s*.034,h+.008,6,.018,.018,c)
      dibujo(x,h-.056,7,.025,.048,oro)
    }
  }else if(i===1){
    sello(m,-.058,.09,.005,.036,oro)
    m.quad([-.06,-.071,.006],[.063,-.071,.006],[.034,.063,.006],[-.031,.063,.006],impreso(papel),M.light)
    for(const y of [-.034,.026])dibujo(0,y,7,y<0?.102:.08,.032,rojo)
    dibujo(0,.072,7,.112,.022,tinta)
    dibujo(0,.106,7,.049,.043,papel)
    dibujo(0,.138,7,.083,.023,rojo)
    for(const s of [-1,1])dibujo(.046*s,-.073+s*.013,8,.159,.021,menta)
  }else{
    m.at(pose(0,.017,0,0,0,-.469),()=>{
      sello(m,0,-.037,.005,.083,oro)
      sello(m,0,.042,.006,.064,oro)
      dibujo(0,.097,7,.036,.112,tinta)
      dibujo(0,.158,8,.056,.045,oro)
      sello(m,0,.018,.008,.036,tinta)
      dibujo(0,-.067,8,.088,.017,tinta)
      for(const s of [-1,1])dibujo(s*.007,.041,9,.003,.218,papel)
    })
  }
  letters(m,['ALCAZABA','FARO','GUITARRA'][i],[0,-.141,.007],[1,0],.246,.039,tinta,null,M.backlit)
  return m
}

function album(){
  const m=new Mesh()
  m.box(0,1.479,.081,1.108,1.027,.023,0x195055)
  paño(m,0,1.875,.096,1.106,.227,tinta)
  letters(m,'MI ÁLBUM',[0,1.904,.098],[1,0],.525,.096,papel,null,M.backlit)
  for(const s of [-1,1])paño(m,.407*s,1.903,.098,.199,.011,impreso(oro),M.light)
  paño(m,0,arriba,.103,.297,.36,impreso(papel),M.light)
  paño(m,0,arriba,.105,.271,.334,0x1c696d)
  // Interrogante calado en la casilla vacía.
  for(const [x,y,w,h] of [[0,.096,.115,.029],[-.049,.069,.028,.052],
    [.049,.056,.028,.083],[.023,.014,.078,.03],[0,-.017,.03,.067],[0,-.092,.036,.035]])
    paño(m,x,arriba+y,.108,w,h,impreso(papel),M.light)
  return m
}

function sobre(){
  const m=new Mesh()
  m.box(0,0,0,.343,.412,.013,impreso(rojo),M.light)
  for(const s of [-1,1]){
    paño(m,0,s*.188,.007,.343,.019,impreso(oro),M.light)
    for(let i=-7;i<=7;i++)paño(m,i*.022,s*.188,.008,.006,.019,impreso(rojo),M.light)
  }
  paño(m,0,.106,.007,.343,.083,impreso(tinta),M.light)
  letters(m,'CROMOS',[0,.106,.009],[1,0],.284,.058,papel,null,M.backlit)
  sello(m,0,-.025,.008,.081,oro)
  letters(m,'3',[0,-.025,.009],[1,0],.082,.109,tinta,null,M.backlit)
  letters(m,'ALMERÍA',[0,-.129,.009],[1,0],.251,.044,papel,null,M.backlit)
  return m
}

function marco(c){
  const m=new Mesh()
  m.box(0,0,0,.336,.399,.012,tint(c,.86),M.light)
  m.tri([-.038,.2,.001],[.038,.2,.001],[0,.244,.001],tint(c,.86),M.light)
  return m
}

export function dibujarCromos(world,list,cam){
  // Los recursos se suben al abrir el primer sobre. Las dos cartas de
  // arriba y las tres que salen del sobre reutilizan las mismas mallas.
  const mallas=world.mallasCromos??=[cromo(0),cromo(1),cromo(2),album(),marco(oro),marco(rojo),sobre()]
    .map(m=>world.renderer.upload(m))
  const {x,y,z,giro}=world.city.cromos
  const origen=pose(x,y,z,giro),j=cam.cromos,i=elegido(j,cam.time)
  const t=cam.time-j.inicio,pegado=j.fin!=null,dt=pegado?cam.time-j.fin:0
  const poner=(id,u,h,v,a=0,r=0)=>list.push({mesh:mallas[id],model:mul(origen,pose(u,h,v,a,0,r)),cast:false})
  poner(3,0,0,0)
  if(t<.822){
    const baja=smooth(.155,.822,t)
    poner(6,-.229*baja,1.223+.041*Math.sin(13*t)-1.989*baja,.487,0,.043-.43*baja)
  }
  for(const s of [-1,1])poner((j.falta+3+s)%3,s*borde,arriba,.122)
  for(let k=0;k<3;k++){
    const f=smooth(k*.117,.642+k*.117,t),e=i===k
    const a=pegado && e && j.acierto?smooth(.103,.872,dt):0
    const fallo=pegado && e && !j.acierto
    const rebote=fallo?.028*Math.sin(29*dt)*(1-smooth(0,.599,dt)):0
    const u=f*(1-a)*(k-1)*borde+rebote
    const h=mix(1.172,abajo,f)+.104*Math.sin(f*Math.PI)+(e?.041:0)
    // Las cartas deben quedar delante del expositor de sobres del mostrador.
    const v=.351+k*.014+(e?.041:0)
    if(e && !a)poner(fallo?5:4,u,h,v-.012)
    poner(j.mazo[k],u,mix(h,arriba,a),mix(v,.122,a)+a*(1-a)*.579,
      (1-f)*Math.PI,(k-1)*.177*(1-f)+.081*Math.sin(Math.PI*a))
  }
}
