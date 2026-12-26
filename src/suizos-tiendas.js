import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { cruzFarmacia } from './tiendas.js'
import { calzado } from './zapaterias.js'

const marfil=0xfffaeb,crema=0xe7dacc,negro=0x202126,hierro=0x404143,acero=0xbbbdbb
const oro=0xd5a052,rosa=0xd63978,verde=0x09655f,rojo=0xba2533
const lados=[-1,1]

// La luna de cada escaparate coincide con la alineación del plano.
// Las jambas, la mercancía y los fondos quedan dentro del local.
function interior(m,w,h,d,mat,uv,color=marfil,pared=crema,umbrales=[0,0]){
  const fondo=-d,[l,r]=umbrales.map(y=>y+.106)
  paño(m,0,h/2-.2,fondo,w,h+.4,color,mat,uv)
  m.quad([-w/2,l,.063],[w/2,r,.063],[w/2,r,fondo],[-w/2,l,fondo],pared,M.marble)
  m.quad([-w/2,-.4,.063],[w/2,-.4,.063],[w/2,r,.063],[-w/2,l,.063],pared,M.marble)
  m.quad([-w/2,h,fondo],[w/2,h,fondo],[w/2,h,0],[-w/2,h,0],pared,M.plaster)
  for(const s of lados){
    const x=s*w/2
    m.quad([x,-.4,0],[x,-.4,fondo],[x,h,fondo],[x,h,0],pared,M.plaster,undefined,[-s,0,0])
  }
}

function montante(m,x,h,c,detalle){
  m.box(x,h*.5-.154,.062,.141,h+.308,.163,c,M.metal)
  if(!detalle)return
  m.box(x,.237,.081,.156,.613,.194,c,M.metal)
  for(const y of [.544,.619,h-.56,h-.395])m.box(x,y,.106,.182,.046,.202,c,M.metal)
  paño(m,x,h/2,.153,.026,h-.98,acero,M.chrome)
}

// Mostrar los collares en bustos y los bolsos sobre pedestales bajos.
function expositor(m,x,ancho,y,detalle,bolso){
  m.box(x,y/2-.098,-.323,ancho,y+.196,.551,crema,M.marble)
  m.box(x,y,-.294,ancho+.017,.066,.586,marfil,M.marble)
  if(!detalle)return
  for(const s of lados){
    const u=x+s*ancho*.22
    m.box(u,y+.102,-.233,ancho*.377,.157,.259,marfil,M.plaster)
    if(bolso && s<0){
      m.box(u,y+.318,-.217,.387,.284,.154,rosa,M.leather)
      for(const k of lados)m.tube([u+k*.102,y+.442,-.211],[u+k*.059,y+.551,-.205],.016,.016,rosa,M.leather,5,false)
      m.box(u,y+.551,-.205,.144,.034,.034,rosa,M.leather)
      paño(m,u,y+.331,-.131,.064,.037,oro,M.metal)
    }else{
      const c=s<0?negro:marfil
      m.loft([[y+.183,.134,.078,u,-.203],[y+.478,.199,.092,u,-.241],
        [y+.526,.076,.067,u,-.252],[y+.61,.073,.064,u,-.252]],c,M.cloth,8)
      for(const k of lados)m.tube([u+k*.116,y+.505,-.165],[u,y+.293,-.095],.011,.011,oro,M.metal,4,false)
      m.ellipsoid(u,y+.282,-.094,.034,.043,.019,oro,M.chrome,6,3)
    }
  }
}

export function tous(m,t,w,h,detalle){
  const alto=h-.897,puerta=w*.456
  interior(m,w,alto,.923,M.marble,undefined,0xeccabf)
  m.box(0,alto+.438,.021,w,.918,.142,crema,M.marble)
  const x=(puerta-w)/2
  m.box(x,alto/2,-.263,puerta,alto,.102,negro,M.metal)
  paño(m,x,alto/2,-.198,puerta-.163,alto-.187,0xe7d2ca,M.workshops,[.326,.004,.672,.242])
  m.box(x,2.411,-.137,puerta,.1,.049,negro,M.metal)
  m.box(x,1.203,-.137,.063,2.391,.044,negro,M.metal)
  for(const u of [-w/2+.065,puerta-w/2,w/2-.066])montante(m,u,h,hierro,detalle)
  expositor(m,puerta/2,w-puerta-.194,.726,detalle,true)
  if(detalle){
    for(const s of lados)m.box(x+s*.092,1.119,-.062,.031,.89,.075,acero,M.chrome)
    letters(m,t.title,[puerta/2,alto-.436,-.116],[1,0],1.03,.319,negro)
    m.box(puerta/2,alto-.043,-.27,w-puerta-.247,.042,.101,marfil,M.lamp)
    m.box(puerta/2,1.779,-.609,w-puerta-.328,.081,.526,oro,M.metal)
    m.at(pose(puerta/2,1.807,-.287),()=>expositor(m,0,w-puerta-.429,.072,detalle,false))
  }
  return true
}

export function vueltaTous(m,w,h,detalle){
  const d=w/4
  interior(m,w,h,.798,M.marble,undefined,0xf6e8d8)
  m.box(0,h-.441,.03,w,.879,.137,crema,M.marble)
  m.box(w/2-d*.5,h*.5-.19,.041,d,h+.38,.151,crema,M.marble)
  letters(m,'TOUS',[w/2-d*.5,h-.646,.131],[1,0],1.714,.739,negro)
  for(let i=0;i<3;i++){
    const u=i*d-w/2
    expositor(m,u+d/2,d-.224,.627,detalle,i===2)
    montante(m,u+.063,h,hierro,detalle)
    if(detalle){
      m.box(u+d/2,h-.939,-.269,d-.364,.049,.112,marfil,M.lamp)
      m.box(u+d/2,1.914,-.714,d-.518,1.208,.067,i===1?0x944060:0xc2ded3,M.marble)
      if(i===1)letters(m,'TOUS',[u+d/2,1.927,-.667],[1,0],d-.541,.469,marfil)
      else for(const s of lados)
        m.tube([u+d/2+s*.307,2.369,-.653],[u+d/2,1.747,-.624],.022,.022,oro,M.metal,4)
    }
  }
}

export function bijou(m,t,w,h,detalle){
  const alto=h-.922
  interior(m,w,alto,1.014,M.workshops,[.153,.757,.854,.997],0xfed2bf,crema,t.umbrales)
  m.box(0,h-.459,.032,w,.932,.154,marfil,M.marble)
  m.box(0,h-.522,.17,w*.534,.743,.177,negro,M.metal)
  letters(m,'BIJOU',[-w*.152,h-.549,.269],[1,0],w*.146,.354,marfil,null,M.backlit)
  letters(m,'BRIGITTE',[w*.122,h-.549,.269],[1,0],w*.206,.354,marfil,null,M.backlit)
  for(const s of lados)letters(m,'B',null,null,.213,.603,marfil,
    (u,v)=>[s*(u+.112)-.147,h-.502+v,.271],M.backlit)
  if(detalle)for(const k of [-1,0,1])m.box(-.147+.092*k,h-.278+.044*(1-Math.abs(k)),.268,.038,.057,.024,marfil,M.lamp)
  for(const s of lados){
    m.box(s*w*.438,h-.501,.114,w*.106,.46,.042,acero,M.shutter)
    const x=s*w*.316
    expositor(m,x,w*.29,.593,detalle,false)
    for(const u of [w/2-.065,w*.156])m.box(u*s,alto/2-.106,.041,.092,alto+.212,.15,marfil,M.metal)
    if(detalle){
      m.box(x,alto-.053,-.146,w*.3,.057,.086,marfil,M.lamp)
      m.box(s*.097,1.142,.092,.046,.684,.057,acero,M.chrome)
      for(let j=0;j<3;j++){
        m.box(x,1.394+j*.24,-.283,w*.26,.047,.227,marfil,M.marble)
        for(let k=-2;k<=2;k++)
          paño(m,x+k*.173,1.498+j*.24,-.176,.108,.142,[oro,rosa,negro][(k+j+3)%3],M.metal)
      }
    }
  }
  return true
}

// La marquesina se lee de frente y desde las dos bocacalles.
export function coimbra(m,t,w,h,detalle){
  const alto=h-1.029,d=1.634
  interior(m,w,alto,1.412,M.grocers,[.084,.004,.822,.247],0xfbe0c3,0xbf9664,t.umbrales)
  m.box(0,alto+.478,.044,w,1.104,.126,crema,M.plaster)
  for(const s of lados)montante(m,s*(w/2-.058),alto,hierro,detalle)
  m.box(0,alto+.328,d/2,w,.743,d,rojo,M.metal)
  for(const [y,c] of [[-.058,acero],[-.127,hierro],[-.181,acero]])m.box(0,alto+y,d/2,w+.039,.071,d+.061,c,M.chrome)
  for(const k of [-1,0,1]){
    const a=k?d:w
    m.at(pose(k*(w/2+.017),alto,k?d/2:d+.017,-k*Math.PI/2),()=>{
      letters(m,'Coimbra',null,null,a*.712,k?.36:.579,marfil,(u,v)=>[u+v*.241,.397+v,0],M.backlit)
      if(detalle){
        letters(m,'CAFETERÍA · CHURRERÍA',[0,.11,.008],[1,0],a*.854,.162,marfil)
        if(!k){
          const x=a*.316
          paño(m,x,.283,.003,.441,.025,marfil)
          m.quad([x-.119,.296,0],[x+.119,.296,0],[x+.158,.455,0],[x-.158,.455,0],marfil)
          paño(m,x+.19,.384,.002,.083,.061,marfil)
          for(const s of lados)m.tube([x+s*.031,.501,.002],[x+s*.092,.593,.002],.016,.01,marfil,M.metal,4)
        }
      }
    })
  }
  const u=w*.187
  m.box(u,.521,-.286,w*.582,1.029,.611,marfil,M.marble)
  m.box(u,1.042,-.287,w*.593,.088,.683,acero,M.chrome)
  m.box(u,1.635,-.292,w*.571,.078,.594,acero,M.metal)
  for(const s of lados)m.box(u+s*w*.268,1.326,-.068,.047,.554,.044,hierro,M.metal)
  if(!detalle)return true
  for(const y of [.189,.901])paño(m,u,y,.031,w*.579,.047,rojo)
  paño(m,u,.136,.031,w*.579,.058,acero,M.chrome)
  letters(m,'Coimbra',null,null,1.372,.366,rojo,(x,y)=>[u+x+y*.241,.54+y,.037])
  for(const k of [-1,0,1]){
    m.box(k*w*.323,alto-.221,.866,.156,.026,.153,marfil,M.lamp)
    const x=u+w*.178*k
    m.box(x,1.104,-.247,.642,.034,.379,marfil,M.marble)
    for(let i=-1;i<=1;i++)m.ellipsoid(x+i*.174,1.181,-.211,.092,.059,.137,k?0xd89a4e:0x9e5436,M.plaster,7,3)
  }
  m.box(-w*.372,2.222,-.922,.831,.656,.049,0x283434)
  letters(m,'CHURROS',[-w*.372,2.346,-.887],[1,0],.72,.189,marfil)
  letters(m,'CHOCOLATE',[-w*.372,2.107,-.887],[1,0],.734,.153,marfil)
  return true
}

export function farmacia(m,t,w,h,detalle){
  const alto=h-.742
  interior(m,w,alto,1.044,M.services,[.05,.003,.98,.245],marfil,crema,t.umbrales)
  m.box(0,h-.363,.064,w,.759,.186,hierro,M.metal)
  for(const x of [-.487,-.139,.139,.487])montante(m,w*x,h,0x656669,detalle)
  letters(m,'FARMACIA',[0,h-.29,.191],[1,0],2.026,.482,marfil,null,M.backlit)
  const d=.728
  m.quad([-w/2,alto-.162,d],[w/2,alto-.162,d],[w/2,alto+.126,.159],[-w/2,alto+.126,.159],0x939698,M.cloth)
  paño(m,0,alto-.277,d,w,.237,0x8e9397,M.cloth)
  letters(m,'FARMACIA',[0,alto-.277,d+.009],[1,0],2.047,.333,marfil)
  cruzFarmacia(m,.037,h+.214)
  if(!detalle)return true
  for(const s of lados){
    const x=s*w*.314
    paño(m,x,h-.312,.171,w*.294,.483,acero,M.shutter,[0,0,1,1.17])
    paño(m,x,alto-.648,.066,w*.306,.317,0x476669,M.glass)
    letters(m,s<0?'FARMACIA':'HORARIO',[x,alto-.646,.078],[1,0],1.071,.207,marfil)
    m.box(s*.079,1.135,.038,.049,.747,.106,acero,M.chrome)
    m.box(x,.177,-.169,w*.311,.633,.427,crema,M.marble)
    for(let k=-2;k<=2;k++){
      const v=.418+.048*((k+3)%4)
      m.box(x+k*.265,.491+v/2,-.166,.216,v,.239,k%2?marfil:0x709195,M.plaster)
      paño(m,x+k*.265,.717,-.035,.162,.067,k%2?verde:marfil)
    }
  }
  return true
}

// El salón ocupa el hueco estrecho del antiguo portal, aún con la placa del 4.
export function vinh(m,t,w,h,detalle){
  interior(m,w,h,.776,M.services,[.323,.252,.602,.496],0xa48b7a,hierro)
  for(const s of lados)montante(m,s*(w/2-.116),h,negro,detalle)
  m.box(0,h-.42,.077,w,.847,.162,negro,M.iroko)
  m.box(0,h-.034,.178,.334,.231,.087,hierro,M.metal)
  letters(m,t.number,[0,h-.035,.235],[1,0],.212,.281,marfil)
  const x=-w/2+.111
  m.box(x,h-.945,.748,.09,1.109,1.169,0xb21968,M.metal)
  for(const s of lados){
    letters(m,'VINH',[x+s*.053,h-.797,.749],[0,-s],.909,.444,marfil,null,M.backlit)
    letters(m,'NAIL',[x+s*.053,h-1.117,.749],[0,-s],.676,.291,marfil,null,M.backlit)
  }
  if(detalle){
    m.box(w*.237,1.311,.092,.041,.747,.049,oro,M.metal)
    m.box(0,.492,-.281,w*.421,.832,.383,marfil,M.marble)
    for(let j=-1;j<=1;j++)m.post(j*.164,.911,-.172,.137,.048,j?rosa:rojo,M.metal,6)
  }
  return true
}

export function julia(m,t,w,h,detalle){
  const alto=h-.757
  interior(m,w,alto,1.27,M.showcase,[.075,.507,.938,.744])
  m.box(0,h-.378,.084,w,.758,.198,verde,M.metal)
  // El rótulo y la banderola usan el alfabeto del juego con algo de inclinación.
  letters(m,t.title,null,null,1.804,.897,marfil,(u,v)=>[u+v*.211,h-.384+v,.208],M.backlit)
  const x=w/2-.091
  m.box(x,alto-.137,.625,.098,.844,1.031,verde,M.metal)
  for(const s of lados)letters(m,t.title,[x+s*.059,alto-.132,.638],[0,-s],.846,.396,marfil,null,M.backlit)
  m.box(0,alto/2,.007,.038,alto,.073,acero,M.metal)
  m.box(w*.243,alto-.228,-.21,w*.481,.218,.36,marfil,M.metal)
  m.floor(w*.241,.119,-.343,w*.449,.769,negro,M.cloth)
  m.box(-w*.25,1.082,-.39,.947,1.958,.157,negro,M.metal)
  paño(m,-w*.25,1.11,-.303,.871,1.818,0x627893,M.light)
  if(!detalle)return true
  m.box(-w*.25,1.112,-.287,.529,.703,.054,0xf3c7b9,M.glass)
  paño(m,-w*.25,1.549,-.256,.309,.184,oro,M.metal)
  letters(m,'JÚLIA',[-w*.25,1.114,-.244],[1,0],.444,.235,marfil,null,M.backlit)
  for(let i=-3;i<=3;i++)m.post(w*i/7.42,alto-.115,-.334,.113,.054,marfil,M.lamp,7)
  const u=-w*.403
  for(let j=0;j<4;j++){
    const y=.628+.37*j
    m.box(u,y,-.599,w*.133,.053,.281,marfil,M.marble)
    for(let k=-2;k<=2;k++){
      const c=[0xc9a271,0xde8f97,verde,marfil][(k+j+2)%4]
      m.box(u+.136*k,y+.123,-.566,.113,.192,.129,c,M.metal)
      m.box(u+.136*k,y+.236,-.566,.045,.034,.052,oro,M.metal)
    }
  }
  return true
}

// El rótulo y las lámparas doradas quedan en las dos lunas del Paseo.
// En Tenor Iribarne cada hueco tiene una balda a la altura del antepecho.
export function vitrinaSuizos(m,x,w,h,detalle,serie,frontal=false){
  m.box(x,.109,-.21,w,.24,.571,0x664535,M.iroko)
  if(frontal){
    for(const [i,palabra] of ['Plaza','Suizos.'].entries())
      letters(m,palabra,[x,h-.511-i*.329,.053],[1,0],w*.762,.537,negro)
    if(detalle)letters(m,'DESDE 1917',[x,h-1.109,.054],[1,0],w*.455,.122,negro)
  }
  if(!detalle)return
  m.box(x,h-.061,-.192,w*.862,.054,.096,marfil,M.lamp)
  if(frontal){
    const u=x*.769
    m.post(u,h-1.716,-.418,1.671,.015,oro,M.metal,5)
    for(let i=-4;i<=4;i++)m.tube([u,h-1.742,-.418],[u+i*.069,h-1.438,-.411],.008,.011,oro,M.metal,4,false)
    m.ellipsoid(u,h-1.637,-.424,.043,.126,.041,marfil,M.lamp,6,3)
  }
  for(let j=0;j<(frontal?3:1);j++){
    const y=frontal?.319+j*.316:.726,z=-.207-j*.145
    m.box(x,y,z,w-.114,.041,.273,marfil,M.marble)
    m.at(pose(x,y+.026,z-.168),()=>{
      for(let k=-1;k<=1;k++)calzado(m,k*w*.273,0,serie+j*3+k+1)
    })
  }
}

export function suizos(m,t,w,h,detalle){
  const alto=h-.608,d=w/3
  interior(m,w,alto,1.117,M.showcase,[.013,.253,.546,.496],0xe1cba5)
  paño(m,0,alto-.752,-1.092,w,1.505,0xe1d7bc,M.marble)
  m.box(0,alto-1.498,-.963,w,.046,.277,crema,M.marble)
  m.box(0,h-.301,.076,w,.649,.178,negro,M.metal)
  for(const s of lados){
    for(const u of [.5,1.5])montante(m,s*(u*d-.056),h,negro,detalle)
    vitrinaSuizos(m,s*d,d-.139,alto,detalle,s>0?1:3,true)
    if(detalle)m.box(s*.119,1.126,.019,.036,.767,.083,acero,M.chrome)
  }
  paño(m,0,alto-.146,.027,d-.118,.294,acero,M.shutter)
  if(detalle)for(const k of [-1,0,1]){
    const x=k*d
    m.box(x,h+.014,.32,.053,.052,.556,hierro,M.metal)
    m.box(x,h-.042,.603,.243,.122,.107,hierro,M.metal)
    m.box(x,h-.097,.596,.179,.023,.09,marfil,M.lamp)
    for(const s of lados)m.box(x+s*.489,alto-1.531,-.919,.108,.023,.085,marfil,M.lamp)
  }
  return true
}
