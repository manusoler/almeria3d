import { M } from './mesh.js'
import { pose } from './math.js'
import { letters } from './lettering.js'
import { cuarterones, maceta, paño, reja, volumen } from './levante-arquitectura.js'
import { ventana } from './ventanas.js'
import { balconForjado } from './casa-puche.js'
import { banderas } from './fotografia.js'
import { oculo } from './portadas.js'
import { institutoPrevision } from './prevision.js'
import { edificio } from './fincas.js'

const hierro=0x293034,cerco=0x494647,vidrio=0x395265,caliza=0xebdfc9,piedra=0xc6bbaa,gris=0xa99f96

// Banco de España. En el plano real la fábrica sobre la primera imposta
// tiene sus propios retranqueos, incluido el chaflán a la plaza.
function banco(m,b,city,detalle,portada=1){
  const alto=b.height,arriba=!!b.minHeight
  const coronacion=arriba||!city.survey
  return volumen(m,b,city,piedra,({i,w,base,low,wall})=>{
    const centro=i===portada
    wall(-w/2,w/2,low,alto,0xe3d7c8,M.ashlar)
    if(!arriba){
      paño(m,0,(1+low)*.5,.018,w,1-low,gris,M.ashlar)
      m.box(0,3.985,.041,w,.264,.316,gris,M.marble)
      m.box(0,7.912,.084,w+.066,.226,.357,piedra,M.ashlar)
    }
    if(coronacion){
      m.box(0,alto-.697,.093,w+.18,.455,.493,caliza,M.marble)
      m.box(0,alto-.344,.109,w+.31,.151,.616,piedra,M.marble)
    }
    if(w<1.78)return
    const n=centro?3:Math.max(1,Math.floor(w/3.271)),paso=w/n
    for(let j=0;j<n;j++){
      const x=(j-(n-1)*.5)*paso
      const central=centro&&j===1
      const ancho=Math.min(central?2.764:1.824,paso*.63)
      if(!arriba){
        if(!b.facades?.has(i)){
          if(central)cuarterones(m,x,base-.162,.065,ancho,3.571,0x35413d,detalle)
          else{
            ventana(m,x,2.14,.043,ancho,1.825,hierro,vidrio,false)
            if(detalle)reja(m,x,2.142,.1,ancho+.124,1.93)
          }
        }
        ventana(m,x,5.975,.047,ancho,2.496,cerco,vidrio,detalle,2,true)
        if(central){
          balconForjado(m,0,4.528,ancho+1.22,.791,gris,detalle)
          banderas(m,0,5.314,.804,.718)
        }
      }
      if(coronacion){
        ventana(m,x,9.913,.038,ancho,2.522,cerco,central?0x4c6066:vidrio,detalle,2,true)
        ventana(m,x,13.441,.038,ancho,central?2.165:2.252,cerco,vidrio,detalle,2,true)
        m.box(x,11.774,.041,ancho+.126,.219,.182,piedra,M.ashlar)
        if(central){
          oculo(m,0,14.495,.057,1.211,caliza,vidrio,detalle,true)
          if(detalle){
            m.box(0,14.478,.086,ancho,.14,.136,cerco,M.metal)
            for(const s of [-1,0,1])m.box(.603*s,14.956,.109,.066,s?.936:1.234,.088,cerco,M.metal)
          }
        }
        const attic=alto-16.55
        if(attic>.846)ventana(m,x,15.419+attic*.5,.047,ancho*.935,attic*.769,cerco,vidrio,detalle)
      }
    }
    const a=arriba?low:4.098,c=coronacion?15.656:alto
    if(w<2.22)return
    for(let j=0;j<=n;j++){
      const x=(j-n*.5)*paso+(j===0?.241:j===n?-.241:0)
      const r=centro?.73:.564
      m.box(x,(a+c)*.5,.03,r,c-a,.329,piedra,M.ashlar)
      if(coronacion){
        m.box(x,c-.253,.073,r+.221,.396,.404,caliza,M.marble)
        if(!j||j===n)m.box(x,alto+.168,.006,.568,.516,.583,piedra,M.marble)
      }
      if(!arriba)m.box(x,4.283,.09,r+.14,.333,.352,gris,M.marble)
    }
    if(coronacion)m.box(0,15.738,.127,w+.083,.34,.488,piedra,M.ashlar)
  })
}

function entradaBanco(m,t,w,h,detalle){
  // La dirección de Emilio Pérez conserva su hueco y su número.
  const ancho=Math.min(2.694,w*.39)
  for(const s of [-1,1]){
    const x=s*w*.316
    ventana(m,x,h*.504,.077,1.467,h*.522,hierro,vidrio,detalle)
    if(detalle)reja(m,x,h*.507,.207,1.637,h*.58)
    m.box(s*(ancho/2+.24),h*.465,.136,.465,h*.969,.32,piedra,M.marble)
  }
  cuarterones(m,0,-.139,.056,ancho,h-.607,0x34433d,detalle)
  m.box(0,h-.302,.139,ancho+1.446,.748,.392,caliza,M.ashlar)
  if(detalle){
    letters(m,'BANCO DE ESPAÑA',[0,h-.285,.356],[1,0],ancho+1.065,.271,hierro)
    paño(m,ancho/2+.222,2.351,.313,.288,.381,0x324760)
    letters(m,t.number||'1',[ancho/2+.222,2.345,.33],[1,0],.209,.214,caliza)
  }
  return true
}

function torreJusticia(m,w,alto,detalle){
  const a=Math.min(4.738,w*.246),x=w*.342,z=-a*.661
  m.box(x,alto+1.042,z,a,2.136,a,caliza,M.ashlar)
  m.box(x,alto+4.582,z,a*.877,5.031,a*.877,piedra,M.plaster)
  for(let i=0;i<4;i++)m.at(pose(x,alto,z,i*Math.PI/2),()=>{
    for(const s of [-1,1]){
      const u=a*s*.163
      paño(m,u,4.636,.445*a,a*.207,3.872,cerco)
      m.box(s*a*.415,4.478,a*.416,a*.178,4.957,.164*a,caliza,M.ashlar)
    }
    if(detalle)m.box(0,4.558,a*.481,.103*a,4.975,.169*a,caliza,M.ashlar)
  })
  m.box(x,alto+7.13,z,a+.31,.383,a+.31,caliza,M.marble)
  m.box(x,alto+7.459,z,a*.881,.268,a*.881,piedra,M.marble)
  m.post(x,alto+7.577,z,3.484,.053,hierro,M.metal,6,.035)
}

function justicia(m,b,city,detalle,portada){
  const alto=b.height,paso=(alto-1.446)/4
  return volumen(m,b,city,caliza,({i,w,base,low,wall})=>{
    const frente=i===portada
    wall(-w/2,w/2,low,alto,0xf5ebd6,M.ashlar)
    paño(m,0,(low+1.069)*.5,.015,w,1.069-low,piedra,M.ashlar)
    m.box(0,alto-.324,.112,w+.343,.532,.613,caliza,M.marble)
    if(detalle)m.box(0,alto-.645,.084,w,.112,.324,gris,M.marble)
    const n=Math.max(5,Math.round((w/2.959-1)/2)*2+1),d=w/n,puerta=Math.min(6.626,w*.396)
    for(let j=0;j<n;j++){
      const x=(j-(n-1)*.5)*d
      const entrada=frente&&Math.abs(x)<puerta/2+.66
      for(let f=0;f<4;f++){
        if(entrada&&f<2)continue
        const y=(f+.566)*paso
        ventana(m,x,y,.048,d*.534,paso*.528,cerco,0x354654,detalle)
        if(detalle){
          paño(m,x,y-paso*.296,.055,d*.572,.081,gris)
          if(!f)reja(m,x,y,.181,d*.556,paso*.526)
        }
      }
    }
    if(!frente)return
    const h=paso*1.838
    paño(m,0,(base+h)*.5,.036,puerta,h-base+.64,0x585453,M.ashlar)
    ventana(m,0,h*.698,.075,puerta*.623,paso*.543,hierro,vidrio,detalle,3)
    cuarterones(m,0,base-.183,.127,puerta*.564,3.665,0x40302d,detalle)
    for(const s of [-1,1]){
      const x=s*(puerta/2-.117)
      m.box(x,(low+h)*.5,.115,.39,h-low,.584,piedra,M.ashlar)
      if(detalle){
        m.box(x,3.373,.424,.115,4.054,.155,hierro,M.metal)
        for(let j=0;j<6;j++)m.box(x,1.499+j*.699,.502,.257,.069,.17,0xaa8859,M.metal)
      }
    }
    m.box(0,h,.28,puerta+.2,.456,.949,piedra,M.marble)
    banderas(m,0,h+.191,.674,1.018)
    letters(m,'PALACIO DE JUSTICIA',[0,alto-1.419,.121],[1,0],Math.min(w*.831,14.53),.72,hierro)
    torreJusticia(m,w,alto,detalle)
  },alto,0xbfb5ac)
}

function gobierno(m,b,city,detalle,portada){
  const alto=b.height
  return volumen(m,b,city,0xf8ebd3,({i,w,base,low,wall})=>{
    const frente=i===portada
    wall()
    paño(m,0,(low+4.131)*.5,.021,w,4.131-low,piedra,M.ashlar)
    m.box(0,4.223,.071,w,.209,.264,caliza,M.marble)
    m.box(0,alto-.204,.046,w+.145,.391,.582,piedra,M.marble)
    if(w<2)return
    const n=frente?Math.floor(w/6.641)*2+1:Math.max(1,Math.floor(w/3.169))
    const d=w/n,portal=d*1.697
    for(let j=0;j<n;j++){
      const x=(j-(n-1)*.5)*d,ancho=d*.548
      if(!frente||Math.abs(x)>.3){
        ventana(m,x,2.175,.081,d*.696,2.526,hierro,vidrio,detalle,3)
        if(detalle)reja(m,x,2.253,.209,d*.732,2.702)
        ventana(m,x,6.124,.043,ancho,2.677,cerco,vidrio,detalle,2,true)
        if(detalle&&frente)maceta(m,x,4.364,.216,.279)
      }
      ventana(m,x,10.308,.034,ancho,2.416,cerco,vidrio,detalle)
      if(detalle){
        m.box(x,11.666,.126,ancho+.452,.235,.245,piedra,M.marble)
        if(frente&&Math.abs(x)<portal)reja(m,x,9.56,.262,ancho+.226,.856)
      }
      ventana(m,x,13.813,.052,ancho*.901,1.207,cerco,vidrio,detalle)
    }
    if(!frente)return
    cuarterones(m,0,base-.135,.228,portal*.496,3.856,0x573824,detalle)
    ventana(m,0,6.011,.092,2.087,3.349,cerco,vidrio,detalle,2,true)
    oculo(m,0,7.693,.092,.936,piedra,vidrio,detalle,true)
    for(const s of [-1,1])m.box(s*(portal*.5-.193),(low+4)*.5,.12,.366,4-low,.587,piedra,M.ashlar)
    m.box(0,4.013,.253,portal+.044,.687,.788,caliza,M.marble)
    letters(m,'SUBDELEGACIÓN DEL GOBIERNO',[0,4.011,.662],[1,0],portal-.218,.261,hierro)
    balconForjado(m,0,4.375,portal,.594,piedra,detalle)
    banderas(m,0,5.187,.537,1.338)
  })
}

export function* circular(world){
  const {city}=world,barrio='Oliveros'
  institutoPrevision(world)
  yield
  const sede=edificio(city,{barrio,key:'BancoEspana',nombre:'Edificio del Banco de España',
    real:[66.21,546.48,0,[10.11,21.42,-.297]],local:[53.79,512.64,2,[-.2,16.86,-.369]],
    alto:city.survey?undefined:19.2,dibuja:banco,plantas:banco,hora:11.86,
    aliases:['Banco de España','Plaza Circular','Emilio Pérez']})
  for(const t of sede?.facades?.get(0)||[])t.modelo=entradaBanco
  edificio(city,{barrio,key:'PalacioJusticia',nombre:'Palacio de Justicia',
    real:[41.4,577.2,0,[5.08,21.8,-.321]],local:[49.2,601.41,3,[3.1,20.28,-.291]],
    alto:city.survey?19.2:16.529,dibuja:justicia,hora:11.999})
  yield
  edificio(city,{barrio,key:'Subdelegacion',nombre:'Subdelegación de Gobierno',descripcion:'Subdelegación del Gobierno · Arapiles',
    real:[19.59,514.46,1,[.8,11.92,-.353]],local:[53.31,495.36,3,[3.4,10.02,-.391]],
    alto:15.47,dibuja:gobierno,hora:15.619})
  yield
}
