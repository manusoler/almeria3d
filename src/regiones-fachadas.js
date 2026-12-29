import { edificio } from './edificio-calle.js'
import { letters } from './lettering.js'
import { contorno, frente, reja } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { bounds, pose } from './math.js'
import { M, tint } from './mesh.js'
import { compressor, coolingShade, panel } from './viviendas.js'

const cal=0xfff9ea,marfil=0xe7d5b9,carmesi=0xa55243,piedra=0xc3aa8a,hierro=0x323732
const verde=0x166856,azul=0x1669a2,acero=0xb6b8af,chocolate=0x60432f
const baja='Calle Baja de la Iglesia',javier='Calle San Francisco Javier',santiago='Calle Santiago'

// Las parejas de casas tienen el zaguán y la ventana en espejo. Todas
// las placas, incluso las que comparten solar, se miden desde el bordillo.
function cancela(lado,x,n,c,an=.994){
  const {m,nivel,placa,detalle}=lado,y=nivel(x)
  panel(m,x,y-.22,.039,an+.322,2.786,marfil)
  panel(m,x,y-.183,.061,an,2.614,c,M.iroko)
  if(!detalle)return
  for(let i=0;i<4;i++)panel(m,x,y+.122+i*.554,.079,an-.157,.478,tint(c,.73),M.iroko)
  m.box(x+an*.317,y+1.079,.1,.152,.036,.089,0xccab69,M.metal)
  placa(x,y+(n===50||n===54?3.014:2.722),n)
  m.box(x,y+.018,.081,an+.135,.114,.244,piedra,M.marble)
}

function vano({m,detalle,cristal,nivel},u,an,arriba=false){
  const y=arriba?4.128:nivel(u)+.694,h=arriba?1.392:1.659
  panel(m,u,y-.128,.033,an+.278,h+.26,marfil)
  cristal(u,y,an,h,2,marfil)
  m.box(u,y-.061,.084,an+.328,.107,.237,piedra,M.marble)
  if(!detalle)return
  if(arriba)panel(m,u,y+.345,.121,an-.064,h-.366,acero,M.shutter)
  else reja(m,u,y+h*.5,.135,an,h,hierro)
}

function vivienda(n,u){
  return lado=>{
    const {m,w,h,bajo,balcon,cierre,nivel,detalle,ventana}=lado
    const doble=h>6,x=u*w,y=nivel(x)
    const zocalo=n===14?0xbc956d:n===54?0xb8a285:0xb8aba3
    if([14,48].includes(n))bajo(h-.26,zocalo,n===48?M.tile:M.buffBrick)
    bajo(.736,zocalo,n===54?M.ashlar:M.marble)
    const garaje=n===14||n===48||n===50
    if(garaje)cierre(-w*.251,Math.min(w*.442,2.917),2.402,n===14?0x848786:acero)
    cancela(lado,x,n,n===48?0x944338:n===16?chocolate:n>49?cal:0x684b3e,n===16?.856:.994)
    if(n===16){
      for(const s of [-1,1])vano(lado,s*w*.334,.688)
    }else if(!garaje || w>5.36){
      if(u>-.186 && !garaje)vano(lado,-w*.269,Math.min(1.397,w*.333))
      if(u<.186)vano(lado,w*.268,Math.min(1.362,w*.33))
      if(garaje){
        const l=-w*.251+Math.min(w*.442,2.917)/2+.141,r=x-.727
        vano(lado,(l+r)/2,Math.min(r-l-.283,1.158))
      }
    }
    m.box(0,h-.107,.074,w+.009,.132,.209,marfil,M.marble)
    if(!doble)return
    m.box(0,3.126,.069,w,.096,.166,marfil,M.marble)
    if(n===44||n===46){
      const a=n===46?-w*.268:w*.268
      ventana(a,3.282,1.059,2.274,3,marfil)
      balcon(a,3.246,1.462,.436,hierro)
      vano(lado,-a,1.236,true)
      if(detalle)m.box(a,5.683,.079,.173,.291,.144,piedra,M.marble)
    }else{
      const k=w>5.51?2:1
      for(let j=0;j<k;j++)vano(lado,(j-(k-1)/2)*w*.456,k===1?1.43:1.667,true)
      if(detalle && n===48)m.box(0,3.621,.107,w,.162,.277,azul,M.tile)
    }
    if(n===50||n===54){
      const c=n===50?marfil:piedra
      for(const s of [-1,1]){
        const v=x+s*.663
        m.box(v,y+1.241,.106,.157,2.659,.141,c,M.ashlar)
        m.tube([v,y+2.52,.118],[x,y+2.827,.118],.104,.104,c,M.ashlar,4)
      }
    }
  }
}

function esquina(lado){
  const {m,w,h,i,balcon,calle,ventana,bajo}=lado
  bajo(.844,piedra,M.ashlar)
  if(i===2){
    cancela(lado,0,42,hierro,1.462)
    for(const s of [-1,1])vano(lado,w*s*.317,2.054)
  }
  else{
    vano(lado,-w*.28,1.947)
    vano(lado,w*.177,2.276)
    calle(w*.29,2.719,'SAN FCO. JAVIER')
  }
  for(let j=0;j<5;j++){
    const y=3.393+j*3.052
    m.box(0,y-.109,.156,w,.228,.413,marfil,M.marble)
    const n=i===2?4:3
    for(let k=0;k<n;k++){
      const u=(k+.5-n/2)*w/n
      ventana(u,y+.61,1.41,1.536,k+j)
    }
    if(i===2)balcon(w*.353,y,3.546,.622,hierro,0xe5c7a6)
  }
  m.box(0,h-.291,.11,w,.164,.258,cal,M.marble)
}

function cruz(m,x,y,z){
  m.box(x,y,z,.576,.218,.048,0x93fda7,M.lamp)
  m.box(x,y,z,.219,.572,.051,0x93fda7,M.lamp)
}

function botica(lado,frente){
  const {m,i,w,h,detalle,calle,cristal,nivel,cierre,bajo,ventana}=lado
  const principal=i===frente
  bajo(3.42,0xd3c5b6,M.marble)
  m.box(0,3.483,.153,w+.011,.138,.427,cal,M.marble)
  m.box(0,h-.193,.077,w,.152,.234,cal,M.marble)
  if(!principal){
    calle(-w*.347,3.147,'ALTA DE LA IGLESIA')
    for(let k=-1;k<=1;k++)ventana(k*w*.293,4.237,1.535,1.528,3+k)
    for(const u of [-.27,.14])vano(lado,w*u,1.581)
    return
  }
  const u=w*.118,y=nivel(u)
  cristal(u-w*.251,nivel(u-w*.251)+.09,w*.213,2.484,2,hierro)
  cierre(u+w*.059,w*.339,2.516,0x778383)
  cristal(u+w*.286,nivel(u+w*.286)+.062,w*.089,2.498,1,hierro)
  cristal(-w*.382,nivel(-w*.382),w*.143,2.539,2,0x668883)
  m.box(u,y+2.982,.139,w*.739,.733,.219,verde,M.metal)
  letters(m,'FARMACIA',[u,y+2.983,.268],[1,0],w*.478,.711,cal,null,M.backlit)
  for(const s of [-1,1])cruz(m,u+s*w*.309,y+2.984,.283)
  for(let k=-1;k<=1;k++)ventana(k*w*.292,4.242,1.279,1.572,k+8,marfil)
  if(!detalle)return
  m.box(w*.427,4.465,.576,.154,2.453,1.202,cal,M.metal)
  m.box(w*.427,3.073,.616,.108,.397,.088,hierro,M.metal)
  for(const s of [-1,1])m.at(pose(w*.427-s*.092,4.45,.616,s*Math.PI/2),()=>{
    for(const [j,l] of [...'FARMACIA'].entries())letters(m,l,[0,1.024-j*.292,.015],[1,0],.46,.372,carmesi)
    cruz(m,0,-1.603,0)
  })
  compressor(m,w*.149,4.268,.104)
  lado.placa(-w*.27,2.245,110)
}

function santiagoPares(n){
  return lado=>{
    const {m,i,w,h,detalle,ventana,balcon,calle,bajo}=lado
    if(n===116 && i===1){
      bajo(.821,0x927c69,M.marble)
      for(const [k,u] of [-w*.336,0,w*.336].entries()){
        vano(lado,u,1.53)
        ventana(u,4.223,1.576,1.467,k+2)
      }
      m.box(0,h-.257,.096,w,.165,.265,marfil,M.marble)
      return
    }
    const chaflan=n===116 && i===2
    if(chaflan){
      cancela(lado,0,116,hierro,1.223)
      calle(0,2.993,'C. DAMA')
    }else if(n===116)vano(lado,0,1.102)
    else{
      cancela(lado,w*.313,n,chocolate,1.22)
      vano(lado,-w*.214,n===114?2.206:1.625)
    }
    bajo(.781,piedra,M.marble)
    const k=n===114?3:1
    for(let j=0;j<k;j++){
      const x=(j-(k-1)*.5)*w/k
      if(n===112){
        ventana(x,3.236,2.346,2.309,1)
        balcon(x,3.24,w-.432,.581,hierro)
      }else ventana(x,4.181,Math.min(w-.241,1.478),1.429,2+j)
      if(n===114 && j && detalle){
        coolingShade(m,x,5.79,.158,1.852,j===1?0x9e7042:0xbd8886,.81)
        for(let l=-1;l<=1;l++)m.ellipsoid(x+l*.409,4.162,.237,.281,.146,.167,l===0?0xab4440:0x516433,M.grass,7,4)
      }
    }
    m.box(0,h-.257,.096,w,.165,.265,marfil,M.marble)
  }
}

function indalin({m,w,i,h,detalle,cierre,ventana,rotulo,nivel}){
  const tienda=i===6
  if(tienda){
    cierre(-w*.148,w*.567,2.803,0x666464)
    rotulo(-w*.148,nivel(0)+3.162,w*.667,.594,'INDALÍN',0x973b3c,cal,.52)
  }else cierre(0,w*.691,2.786,0x69625a)
  for(let j=0;j<4;j++){
    const y=4.132+3*j
    m.box(0,y-.742,.089,w,.131,.233,0xc3785c,M.plaster)
    for(const s of [-1,1])ventana(s*w*.248,y,1.754,1.439,j+8+7*s)
    if(detalle && j===1)compressor(m,-w*.113,y-.21,.083)
  }
  m.box(0,h-.146,.091,w,.163,.231,cal,M.marble)
}

// Completar los solares vacíos sin modificar las huellas ya reservadas
// para casas, vehículos o pasos. La arista 0 mira al bulevar.
function solar(city,a,b,fondo){
  const fondoDe=([x,z])=>[x+fondo*.135,z+fondo]
  const points=[b,a,fondoDe(a),fondoDe(b)],box=bounds(points)
  if(!city.available(points,box,true))return
  city.addBuilding({points,type:'terrace',height:6.78},box)
  return city.buildings.at(-1)
}

function casa(city,b,i,n,u,color,h,calle=baja){
  if(!b)return
  const ancho=frente(contorno(b),i).w,centro=(.5+u)*ancho
  edificio(b,h,color,[i],vivienda(n,u))
  alta(city,b,i,centro-.566,centro+.566,'door','',String(n),null,calle)
}

// Dos solares cartográficos agrupan, cada uno, dos casas pequeñas.
// El número mayor queda hacia la iglesia (al norte, a la izquierda).
function pareja(city,b,n){
  if(!b)return
  const w=frente(contorno(b),3).w
  const puertas=n===20?[-w*.243,w*.147]:[-w*.167,w*.147]
  const h=3.76
  edificio(b,n===20?6.886:h,cal,[3],lado=>{
    const {m,low,nivel}=lado
    for(const [j,x] of puertas.entries()){
      const num=n-2*j,c=num===12?0xbf9868:num===18?0xc79268:num===10?0xe7bd92:cal
      const u=(j-.5)*w/2
      panel(m,u,low,.012,w/2,h-low,c,num===12?M.buffBrick:M.plaster)
      panel(m,u,low,.024,w/2,nivel(u)-low+.595,num===18?piedra:0xbba998,M.marble)
      cancela(lado,x,num,num===18?0x934032:chocolate)
      if(num===20){
        for(const s of [-1,1])vano(lado,x+s*1.726,1.198)
      }else vano(lado,u*1.448,1.436)
      if(num===18){
        // El cuerpo alto sólo ocupa la mitad de la pareja.
        m.box(u,h+1.524,-2.681,w/2,3.051,5.363,c,M.plaster)
        for(const s of [-1,1]){
          lado.ventana(u+s*1.326,4.265,1.215,1.452,s+3)
          m.box(u+s*1.326,4.118,.121,1.516,.183,.263,marfil,M.marble)
        }
        m.box(u,h+3.066,-2.681,w/2+.088,.152,5.611,marfil,M.marble)
      }
      m.box(u,h-.189,.063,w/2,.247,.245,marfil,M.marble)
    }
  },null,h)
  for(const [j,x] of puertas.entries())
    alta(city,b,3,x+w/2-.567,x+w/2+.567,'door','',String(n-2*j),null,javier)
}

function bloqueBaja(city,b){
  if(!b)return
  edificio(b,10.17,0x9c8064,[0,3],lado=>{
    const {m,w,i,h,ventana,cierre,bajo}=lado
    if(i===0){
      bajo(3.127,0xa18b78,M.ashlar)
      cancela(lado,w*.341,56,cal,1.163)
      cierre(-w*.268,2.417,2.666,0x797875)
      vano(lado,.45,2.442)
      m.box(0,3.291,.264,w,.345,.599,piedra,M.ashlar)
      for(let j=0;j<2;j++)for(const k of [-1,0,1]){
        const u=k*w*.312,y=3.512+j*3.077
        ventana(u,y+.758,1.609,1.379,3+j+k)
        if(k===1 && j===0)compressor(m,u,y+.348,.084)
      }
      m.box(0,h-.177,.121,w,.185,.338,marfil,M.marble)
    }else{
      for(const y of [.941,4.371,7.526])ventana(0,y,1.613,1.376,5)
    }
  })
  const c=frente(contorno(b),0).w*.841
  alta(city,b,0,c-.582,c+.582,'door','','56',null,baja)
}

function farmacia(city,b,i){
  if(!b)return
  // La ficha previa del 110 estaba en Alta de la Iglesia, en el testero.
  // El escaparate y la entrada están en la fachada de la calle Santiago.
  const viejo=b.facades?.get(1)?.find(t=>t.title==='Farmacia Martínez Lao')
  if(city.survey && !viejo)return
  if(viejo){
    // Recortar la esquina de fachada que en la cartografía pisa la
    // calzada. Los dos lados comparten la esquina y la colisión.
    b.points=b.outer=contorno(b).map(([x,z],k)=>[
      k<2?x+1.116:x,k>=1 && k<=3?z-1.947:z])
  }
  const ancho=frente(contorno(b),i).w,l=ancho*.249,r=ancho*.989
  const t=viejo||alta(city,b,i,l,r,'pharmacy','Farmacia Martínez Lao','110',null,santiago)
  if(!t)return
  if(viejo){
    t.anterior={nombre:t.title,p:t.wall}
    const resto=b.facades.get(1).filter(q=>q!==t)
    if(resto.length)b.facades.set(1,resto)
    else b.facades.delete(1)
    b.facades.set(i,[colocar(t,b,i,l,r)])
    t.street=santiago
    t.number='110'
  }
  t.nombres=['Farmacia Regiones','Farmacia de Regiones','Santiago 110']
  edificio(b,6.897,0xab8063,[i,city.survey?1:0],lado=>botica(lado,i))
  return t
}

export function* fachadasRegiones(city){
  const f=fincasCentro(city)
  if(!city.survey){
    casa(city,solar(city,[1192,-441.1],[1196.53,-441.53],8.3),0,44,-.264,carmesi,6.814)
    casa(city,solar(city,[1196.62,-441.54],[1201.15,-441.97],8.3),0,46,.264,carmesi,6.814)
    return farmacia(city,f(1238.5,-498.05),3)
  }
  // Desde el pórtico del mercado se ven las casas de San Francisco
  // Javier y, en la bocacalle, el piso alto del 18.
  pareja(city,f(1175.56,-410.94),12)
  casa(city,f(1177.11,-420.21),7,14,.339,0xc49565,3.831,javier)
  casa(city,f(1176.4,-425.1),3,16,0,0xeabf95,4.039,javier)
  pareja(city,f(1171.3,-441.29),20)
  yield
  const torre=edificio(f(1172.4,-453.6),19.271,0xe2c1a2,[2,3],esquina)
  if(torre){
    const c=frente(contorno(torre),2).w/2
    alta(city,torre,2,c-.704,c+.704,'door','','42',null,baja)
  }
  casa(city,f(1181.1,-454.8),6,44,-.264,carmesi,6.814)
  casa(city,f(1185.6,-455.6),0,46,.264,carmesi,6.814)
  casa(city,f(1191.1,-456.3),0,48,.339,0xeee7d9,6.95)
  casa(city,solar(city,[1193.51,-462.13],[1199.89,-463.05],10.86),0,50,.357,0xe5e2d7,7.045)
  casa(city,f(1203,-457.8),2,52,-.216,0xd39872,6.841)
  casa(city,f(1207.4,-458.4),6,54,.232,0xd8bc9c,6.768)
  bloqueBaja(city,solar(city,[1209.67,-462.558],[1221.715,-464.231],3.71))
  yield
  const t=farmacia(city,f(1236.59,-494.18),0)
  for(const [x,z,i,n,color,d] of [[1236.07,-501.39,4,112,cal,.883],
    [1234.98,-508.3,2,114,0xe9bc91,1.034]]){
    const b=edificio(f(x,z),6.776,color,[i],santiagoPares(n),[i,d])
    if(!b)continue
    const c=frente(contorno(b),i).w*.813
    alta(city,b,i,c-.561,c+.561,'door','',String(n),null,santiago)
  }
  // El chaflán del 116 se prolongaba dentro de Dama. Conservar su
  // trasera y dejar una acera continua por las dos calles.
  const dama=f(1234.07,-514.62)
  if(dama){
    const p=contorno(dama)
    dama.points=dama.outer=[p[0],[1240.68,-516.347],[1229.957,-514.812],
      [1228.284,-513.159],[1228.656,-511.738]]
    edificio(dama,6.776,0xb55c45,[1,2,3],santiagoPares(116))
    const c=frente(contorno(dama),2).w/2
    alta(city,dama,2,c-.611,c+.611,'door','','116',null,santiago)
  }
  const tienda=f(1238.35,-535.42)
  if(tienda?.facades?.get(6)?.some(t=>t.title==='Indalin'))
    edificio(tienda,16.432,0xd4977c,[2,6],indalin)
  return t
}
