import { edificio } from './edificio-calle.js'
import { contorno, cuarterones, frente } from './levante-arquitectura.js'
import { letters } from './lettering.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { facadeOutline } from './portales.js'
import { panel } from './viviendas.js'

const cal=0xfff3df,marmol=0xe7d5b5,laton=0xd6ac60,hierro=0x343032
const nogal=0x604235,arena=0xdbc2a6,azul=0x153557,cuero=0x794435

// Pilastras, recercados, impostas y ménsulas de la planta principal.
// Las jambas del piso alto repiten el ritmo de los huecos del comercio.
function balconada(lado,pilares,n){
  const {m,w,h,balcon,detalle}=lado
  const p=n===41?4.493:4.108,alto=h-p-1.383
  const an=Math.min(1.48,(pilares[1]-pilares[0])*.543)
  const piedra=n===41?cal:marmol
  for(const [j,x] of pilares.entries()){
    panel(m,x,p,.041,an+.37,alto+.179,piedra,M.ashlar)
    panel(m,x,p,.064,an,alto,n===35 || n===37?0x435553:0x544235,M.shutter,[0,0,an*.8,alto])
    const continuo=n===39 || n===29
    if(!continuo)balcon(x,p,an+.586,.632,hierro)
    if(!detalle)continue
    for(const s of [-1,1]){
      const u=x+s*(an/2+.088)
      m.box(u,p+alto/2,.117,.148,alto,.183,piedra,M.marble)
      m.box(u,p+alto-.103,.157,.21,.23,.233,piedra,M.marble)
      m.box(x+s*an*.389,p-.289,.237,.105,.264,.344,piedra,M.marble)
    }
    m.box(x,p+alto+.141,.126,an+.673,.136,.328,piedra,M.marble)
    if(n===41 || n===33 || j===0){
      m.box(x,p+alto+.364,.129,an*.693,.265,.172,piedra,M.marble)
      m.box(x,p+alto+.547,.124,an+.257,.117,.313,piedra,M.marble)
    }
    panel(m,x,p,.088,.063,alto,nogal)
  }
  if(n===39 || n===29)balcon(0,p,w-.537,.588,hierro)
  for(const [y,d] of [[p-.11,.277],[h-.66,.358],[h-.148,.537]])
    m.box(0,y,d*.39,w,.153,d,piedra,M.marble)
  if(!detalle)return
  const mod=Math.floor(w/.452)
  for(let i=0;i<mod;i++)m.box((i+.5-mod/2)*w/mod,h-.32,.145,.132,.197,.311,piedra,M.marble)
  const base=lado.b.minHeight
  for(const s of [-1,1])m.box(s*(w/2-.117),(h+base)/2,.036,.233,h-base-.39,.183,piedra,M.ashlar)
}

function señorial(n,vanos,tono){
  return lado=>{
    const {m,w,nivel,placa,bajo,cristal,detalle,cierre,calle}=lado
    const plazas=Array.from({length:vanos},(_,j)=>(j-(vanos-1)/2)*(w-.713)/vanos)
    if(!lado.b.plinth)balconada(lado,plazas,n)
    if(lado.b.minHeight)return
    bajo(.873,n===41?0xad6d59:arena,M.granito)
    const an=Math.min(1.748,(w-.651)/vanos*.661)
    for(const [j,u] of plazas.entries()){
      const y=nivel(u),portal=j===(n===35 || n===37?vanos-1:n===18?1:0)
      panel(m,u,y-.158,.037,an+.458,3.682,marmol,M.ashlar)
      if(portal){
        cuarterones(m,u,y-.143,.062,an,3.224,n===41?nogal:tono,detalle)
        panel(m,u,y+3.103,.114,an,.32,hierro,M.rail,[0,0,1.08,.61])
        placa(u+an/2+.216,y+2.873,n)
      }else if(n===29 || n===39)cierre(u,an,3.312,n===29?0x785350:0xc2b7ae)
      else{
        const c=n===41?azul:tono
        cristal(u,y-.065,an,3.359,j===2?2:3,c)
        if(detalle){
          m.box(u,y+2.589,.128,an,.091,.087,c,M.metal)
          m.box(u,y+.297,.115,an,.662,.064,c,M.iroko)
          if(n===41){
            m.box(u,y+.579,.166,an-.103,.031,.083,laton,M.metal)
            for(const s of [-1,1])m.box(u+s*an*.071,y+1.153,.179,.023,.276,.063,laton,M.metal)
          }
        }
      }
      m.box(u,y+3.452,.103,an+.384,.159,.246,marmol,M.marble)
      if(!detalle)continue
      m.box(u,y+3.46,.125,.211,.347,.274,marmol,M.marble)
      for(const s of [-1,1])m.box(u+s*(an/2+.11),y+1.632,.084,.173,3.477,.166,marmol,M.marble)
    }
    if(n===41){
      const x=plazas[2]
      m.box(x,3.894,.187,6.237,.649,.273,azul,M.metal)
      for(const s of [-1,1]){
        m.box(x,3.894+s*.267,.342,6.172,.028,.044,laton,M.metal)
        m.box(x+s*3.054,3.894,.342,.024,.512,.044,laton,M.metal)
      }
      letters(m,'LA CÚPULA',[x,3.89,.364],[1,0],4.79,.537,0xffdb94)
      if(detalle)for(const s of [-1,1]){
        const v=x+2.366*s
        m.box(v,3.857,.355,.486,.028,.044,laton,M.metal)
        m.ellipsoid(v,3.921,.349,.188,.116,.048,laton,M.metal,10,5)
      }
    }else if(n===35 || n===33){
      const u=(plazas[0]+plazas[1])/2
      lado.rotulo(u,3.518,Math.min(w*.57,4.146),.644,n===35?'CAPITOL':'GRAN CASA',n===35?0x68423e:0xf3e9d8,n===35?cal:hierro)
    }else if(n===18)calle(w*.29,3.787,'GRANADA')
  }
}

function fotografias(lado){
  const {m,w,detalle,nivel,cristal,ventana,rotulo,puerta,balcon,cierre}=lado
  const x=w*.236
  puerta(-w*.378,31)
  cristal(.827,nivel(.827),w*.485,2.966,5,nogal)
  cierre(w*.393,w*.169,3.037)
  rotulo(.827,3.173,w*.522,.664,'FOTOGRAFÍA D. VENTURA',0x342f3b,cal,.421)
  for(let i=0;i<5;i++){
    const y=3.814+3.061*i
    for(const s of [-1,1]){
      ventana(s*w*.381,y+.093,1.526,2.224,i+4,0xa59c91)
      balcon(s*w*.381,y,Math.min(3.182,w*.215),.717,nogal,0xddcdb9)
    }
    m.box(0,y+1.433,.317,x*2,3.068,.703,i===2?0xa4a3a6:0xcbc4bd,M.marble)
    for(const s of [-1,1]){
      panel(m,s*x*.5,y+.998,.689,1.623,1.325,0x64594e,M.window)
      if(detalle){
        panel(m,s*x*.5,y+1.487,.717,1.623,.869,0xb7af9f,M.shutter)
        m.box(s*x*.5,y+.969,.731,1.847,.097,.153,cal,M.marble)
      }
    }
  }
}

function cruz(lado){
  const {m,w,h,ventana,balcon,puerta,nivel,cristal,calle,cierre}=lado
  const x=w*.33
  puerta(-x,27)
  cristal(0,nivel(0),w*.35,2.982,4,cal)
  cierre(x,w*.263,2.838,0xa1988f)
  calle(-x,3.267,'CRUZ')
  for(let j=0;j<2;j++){
    const y=3.839+j*3.892
    panel(m,0,y-.281,.045,w*.353,3.927,0x976f69,M.brick,[0,0,1.66,1.62])
    ventana(0,y+.757,1.411,1.437,8+j)
    for(const s of [-1,1]){
      ventana(x*s,y,1.642,2.326,j+7+(s===1?1:0))
      balcon(x*s,y,2.667,.696)
    }
  }
  m.box(0,h-.471,.155,w,.262,.438,marmol,M.marble)
}

function pares(lado){
  const {m,b,i,w,h,ventana,balcon,detalle,nivel,cristal,cierre,rotulo,puerta}=lado
  const fila=b.facades?.get(i)
  // El mapa sitúa el portal del 24, pero deja los dos bajos sin uso.
  // Abrir los huecos a ambos lados sin asignarles nombres ni números.
  const portal=fila?.find(t=>t.kind==='door' && t.number==='24')
  if(portal){
    const hueco=(a,b)=>{
      if(b-a<1.6)return
      const x=(a+b-w)/2,an=b-a-.437
      if(an>3.9){
        cierre(x-an*.262,an*.463,2.95,0x64666a)
        cristal(x+an*.248,nivel(x)-.098,an*.46,2.96,3,nogal)
      }else cierre(x,an,2.966,0x626568)
      m.box(x,nivel(x)+3.152,.136,an+.197,.411,.262,0x303442,M.metal)
    }
    hueco(0,portal.l)
    hueco(portal.r,w)
    const u=(portal.l+portal.r-w)/2
    panel(m,u,nivel(u)-.158,.032,portal.r-portal.l,3.892,marmol,M.ashlar)
    m.box(u,3.612,.248,portal.r-portal.l+.299,.158,.51,cal,M.marble)
  }
  if(fila?.length){
    for(const t of fila){
      const u=(t.l+t.r-w)/2,an=t.r-t.l-.14
      if(t.kind==='door'){
        puerta(u,t.number,Math.min(an,1.559))
        continue
      }
      cristal(u,nivel(u)-.117,an,2.958,Math.max(1,Math.floor(an/1.48)))
      const titulo=t.title.includes('padel')?'PÁDEL':t.title
      rotulo(u,nivel(u)+3.046,an,.569,titulo.toUpperCase(),0x693934,cal)
    }
  }else if(w>=5.87){
    puerta(0,24)
    for(const s of [-1,1])cierre(w*.277*s,w*.392,2.923)
  }else cierre(0,w-.231,3.038)
  const pisos=Math.max(1,Math.round((h-4.982)/3.269))
  m.box(0,h-.291,.139,w,.165,.365,marmol,M.marble)
  if(portal){
    for(let j=0;j<pisos;j++){
      const y=3.976+j*(h-4.713)/pisos
      for(const s of [-1,1]){
        const x=s*w*.316
        ventana(x,y,2.262,2.345,4+j,cuero)
        balcon(x,y,3.776,.817,hierro)
        ventana(s*1.019,y+.155,1.353,2.041,5+j,nogal)
        if(detalle)m.box(x,y+2.449,.214,2.793,.135,.463,marmol,M.marble)
      }
      balcon(0,y+.142,3.587,.368,hierro)
      m.box(0,y-.123,.133,w,.112,.314,cal,M.marble)
    }
    return
  }
  const n=Math.max(1,Math.round(w/3.436))
  for(let j=0;j<pisos;j++)for(let k=0;k<n;k++){
    const u=w*((k+.5)/n-.5),y=3.836+j*(h-4.725)/pisos,an=Math.min(1.429,w/n*.663)
    ventana(u,y,an,2.334,4+k+j)
    balcon(u,y,an+.492,.549,hierro)
    if(detalle)m.box(u,y+2.475,.092,an+.373,.157,.236,marmol,M.marble)
  }
}

export function* casasCruz(city){
  const casa=fincasCentro(city),real=city.survey
  const tramos=real?[
    [121.365,-317.305,1,11.894,0xe4cdb0,cruz],
    [127.995,-323.4,10,8.662,0xc0ad94,señorial(29,2,nogal)],
    [136.605,-328.93,0,19.875,arena,fotografias],
    [139.26,-340.32,0,8.961,0xf2ddba,señorial(33,3,nogal)],
    // Capitol se reparte entre el local y la planta retranqueada.
    // Conservar la cota en la que se encuentran los dos polígonos.
    [146.43,-348.21,0,null,0xa67c64,señorial(35,3,cuero)],
    [149.16,-343.08,0,8.644,0xa67c64,señorial(35,3,cuero)],
    [152.145,-349.875,0,8.681,0xb39373,señorial(37,2,nogal)],
    [155.79,-352.715,0,8.78,0xc39577,señorial(39,2,cuero)],
    [140.28,-299.65,2,8.929,0xf1933b,señorial(18,3,cal)],
    [151.185,-306.14,11,8.816,0xd0985c,pares],
    [158.245,-314.07,3,11.76,0xcf9674,pares],
    [169.55,-322.66,5,11.47,0xdfb394,pares],
    [174.4,-344.9,1,9.173,0xe0c2a3,pares],
    [185,-350.1,3,8.766,0xdac6a2,pares]
  ]:[
    [81.49,-316.194,3,12.026,0xe4cdb0,cruz],
    [82.592,-334.627,3,19.875,arena,fotografias],
    [117.217,-331.418,3,8.929,0xee973a,señorial(18,5,cal)],
    [116.952,-349.977,3,11.816,0xd0985c,pares]
  ]
  for(const [x,z,i,h,c,fn] of tramos){
    // El 37 recibe un bajo comercial genérico antes del paseo. Conservar
    // su parcela y sustituir solo ese dibujo, igual que en Vilches.
    const b=casa(x,z) || city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.1 &&
      t.comercio && !t.modelo && !t.modelled && !t.passages && !t.minHeight)
    if(!b)continue
    // Algunos comercios tienen una sola fachada con un nodo por
    // portal. Unificar los tramos rectos solo al dibujar, como el mapa.
    b.outer??=facadeOutline(b)
    if(!b.outer[i] || frente(b.outer,i).w<3.849)continue
    delete b.comercio
    edificio(b,h??b.height,c,[i],fn)
    yield
  }
  const b=real?casa(163.03,-356.955):casa(86.111,-352.835)
  if(!b)return
  const i=real?0:3
  const {x,z,yaw,w}=frente(contorno(b),i)
  const local=b.facades?.get(i)?.find(t=>t.title==='Working')
  if(real && !local)return
  const l=w*.271,r=w-.169
  if(local){
    local.anterior={nombre:local.title,p:local.wall}
    colocar(local,b,i,l,r)
    Object.assign(local,{title:'La Cúpula',kind:'cafe',street:'Calle Granada',number:'41'})
  }
  const t=local||alta(city,b,i,l,r,'cafe','La Cúpula','41',null,'Calle de Granada')
  if(!t)return
  t.nombres=['Cafetería La Cúpula','Pastelería La Cúpula','Granada 41']
  edificio(b,9.35,0xd5a057,[i],señorial(41,4,azul))
  return {t,b,yaw,pared:offset([x,z],(w-.713)/8,0,yaw)}
}
