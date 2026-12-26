import { M, tint } from './mesh.js'
import { pose } from './math.js'
import { acceso, oculo } from './portadas.js'
import { paño, volumen } from './levante-arquitectura.js'
import { ventana } from './ventanas.js'
import { balconera, escaparates, vuelo } from './escaparates-centro.js'

const cal=0xffecd0,arena=0xd2ae83,dorado=0xba8d62,crema=0xe6c6a2
const hierro=0x343032,vidrio=0x434a4d,blanco=0xf5ebdf
const lados=[-1,1]

function modillones(m,w,y,d,c){
  const n=Math.max(2,Math.round(w/.493))
  for(let k=0;k<n;k++)m.box(w*((k+.5)/n-.5),y,d*.447,.143,.213,d,c,M.marble)
}

export function balaustrada(m,x,y,w,z,c,detalle){
  m.box(x,y-.061,z*.475,w+.186,.213,z+.178,c,M.marble)
  m.box(x,y+.933,z,w+.117,.135,.269,c,M.marble)
  const n=Math.max(3,Math.floor(w/.329))
  if(detalle){
    for(let i=0;i<n;i++){
      const u=x+w*((i+.5)/n-.5)
      m.post(u,y,z,.462,.119,c,M.marble,6,.062)
      m.post(u,y+.45,z,.421,.064,c,M.marble,6,.107)
    }
  }else paño(m,x,y+.459,z,w,.92,c,M.rail,[0,0,w*.51,1])
  for(const s of lados){
    const u=x+s*w/2
    m.box(u,y+.431,z,.261,.919,.22,c,M.marble)
    m.box(u,y+.924,z*.5,.221,.124,z,c,M.marble)
  }
}

function cornisa(m,w,h,detalle){
  for(const [a,d,v] of [[-.784,.335,.135],[-.394,.514,.166],[-.176,.731,.272]])
    m.box(0,h+a,.084,w+.092,v,d,cal,M.marble)
  if(detalle)modillones(m,w,h-.583,.393,arena)
}

function bajoBanesto(m,x,paso,base,detalle,toldo){
  const d=paso*.783,alto=4.187-base
  paño(m,x,base+alto/2,.055,d+.191,alto,0x423930,M.metal)
  paño(m,x,base+alto/2,.077,d-.081,alto-.146,0x364146,M.glass)
  if(!detalle)return
  for(const s of lados){
    m.box(x+s*d*.5,base+alto/2,.104,.121,alto,.162,dorado,M.marble)
    m.box(x+s*d*.405,base+alto/2,.095,.044,alto,.083,hierro,M.metal)
  }
  for(const y of [base+.213,base+.433,3.376])m.box(x,y,.111,d,.078,.115,hierro,M.metal)
  m.box(x,base+.136,.087,d+.22,.218,.314,crema,M.marble)
  if(!toldo)return
  const l=x-d/2-.117,r=x+d/2+.117
  m.quad([l,4.163,.165],[l,3.569,1.148],[r,3.569,1.148],[r,4.163,.165],0x292a29,M.cloth)
  paño(m,x,3.491,1.148,r-l,.167,0x262724,M.cloth)
  paño(m,x,1.956,.158,.776,.922,0x366680)
  for(let i=0;i<4;i++)paño(m,x,1.823+i*.097,.176,.587,.042,blanco)
}

// Casa de los Rodríguez. Sobre la plaza, cada tramo del mirador sigue
// el arco que describe la planta, incluido el vuelo de las impostas.
export function banesto(m,b,city,detalle,frente){
  const h=b.height
  return volumen(m,b,city,0xf2e5d6,({wall,w,base,low,i})=>{
    const curvo=city.survey && i>=5,principal=i===frente,norte=city.survey && i===2
    wall()
    paño(m,0,(low+4.623)/2,.019,w,4.623-low,0xc7976b,M.marble)
    const n=curvo?1:norte?5:Math.max(1,Math.round(w/3.879)),paso=w/n
    if(principal || !city.survey || i===3){
      escaparates(m,w,()=>base,4.387,b.facades?.get(i),b.seed+i,detalle)
    }else for(let j=0;j<n;j++)bajoBanesto(m,(j-(n-1)/2)*paso,paso,base,detalle,norte)
    for(const y of [4.526,8.489,12.475]){
      m.box(0,y,.132,w+(curvo?.214:.063),.187,.394,cal,M.marble)
      if(detalle)m.box(0,y-.167,.103,w+.042,.095,.297,dorado,M.marble)
    }
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*paso
      const d=Math.min(1.639,paso*.542)
      const balc=curvo?paso*.968:Math.min(d+.837,paso*.949)
      for(const y of [4.802,8.748,12.712]){
        const arriba=y>12
        if(arriba){
          const a=Math.min(d*.5,.783)
          oculo(m,x,y+1.824,.066,a,cal,vidrio,detalle,true)
          ventana(m,x,y+.909,.056,2*a,1.874,0x6a543b,vidrio,detalle)
        }else balconera(m,x,y,d,2.669,cal,detalle,true)
        if(curvo){
          m.box(x,y-.113,.206,paso+.338,.215,.624,crema,M.marble)
          paño(m,x,y+.404,.487,paso+.233,.81,hierro,M.rail,[0,0,paso,1])
          m.box(x,y+.818,.478,paso+.232,.052,.064,hierro,M.metal)
        }else if(norte && y<5)balaustrada(m,x,y,paso-.256,.814,crema,detalle)
        else vuelo(m,x,y,balc,arriba?.266:.527,cal,detalle)
        if(detalle && !curvo){
          const y0=y+(arriba?2.978:2.923)
          m.box(x,y0,.179,d+.781,.121,.382,arena,M.marble)
          m.box(x,y0+.093,.207,.28,.317,.367,cal,M.marble)
          for(const s of lados)m.box(x+s*d*.519,y-.436,.203,.232,.478,.356,crema,M.marble)
        }
      }
    }
    if(!curvo && w>3.64)for(const s of lados){
      const x=s*(w/2-.276)
      m.box(x,h*.491,.088,.494,h+.392,.315,arena,M.marble)
      if(detalle){
        for(let i=0;i<15;i++)m.box(x,.042+i*.534,.111,.514,.493,.337,crema,M.marble)
        for(const y of [8.52,12.44,15.46])m.box(x,y,.173,.71,.296,.494,cal,M.marble)
      }
    }
    cornisa(m,w,h,detalle)
    if(norte || principal){
      const largo=Math.min(4.29,w*.339)
      m.box(0,h+.264,.094,largo,.639,.282,cal,M.marble)
      oculo(m,0,h+.369,.156,.878,cal,arena,detalle,true)
      if(detalle)for(let k=0;k<8;k++)m.post(w*(k/7-.482),h,.025,.496,.102,cal,M.marble,6,.026)
    }
  })
}

// Dos figuras de piedra soportan la repisa que corona el acceso a la
// Casa Peña. Manos y hombros apoyan bajo los dados de la balconada.
function telamon(m,x,y,detalle){
  const c=0xe3c7a6
  m.box(x,y+1.132,.134,.619,3.144,.418,dorado,M.marble)
  m.post(x,y-.223,.377,1.363,.116,c,M.marble,7,.356)
  m.ellipsoid(x,y+1.389,.436,.393,.532,.208,c,M.marble,8,5)
  m.ellipsoid(x,y+2.053,.44,.201,.266,.216,c,M.marble,8,5)
  m.box(x,y+2.723,.318,.807,.277,.844,crema,M.marble)
  for(const s of lados){
    const hombro=[x+s*.326,y+1.641,.421],codo=[x+s*.431,y+2.153,.564]
    m.tube(hombro,codo,.114,.095,c,M.marble,6)
    m.tube(codo,[x+s*.264,y+2.583,.524],.099,.071,c,M.marble,6)
    if(detalle){
      m.tube([x+s*.268,y+1.021,.597],[x-s*.144,y+.662,.559],.094,.052,arena,M.marble,6)
      m.ellipsoid(x+s*.178,y+2.133,.409,.096,.264,.17,arena,M.marble,6,4)
      m.tube([x+s*.097,y+1.976,.604],[x+s*.063,y+2.106,.649],.028,.039,arena,M.marble,4)
    }
  }
}

// El mirador cerrado ocupa tres alturas. La balaustrada se recorta
// sobre el antepecho y los fustes se apoyan en la repisa de las figuras.
function miradorPeña(m,y,detalle){
  const c=0xeed4b1
  m.box(0,y+1.692,.354,4.267,3.54,.792,c,M.marble)
  balaustrada(m,0,y,4.308,1.016,crema,detalle)
  for(let i=-1;i<=1;i++){
    const u=i*1.387
    ventana(m,u,y+1.924,.764,1.233,1.911,blanco,vidrio,detalle,2,true)
    if(detalle)m.box(u,y+1.677,.819,1.24,.052,.09,blanco,M.metal)
  }
  for(let j=0;j<4;j++){
    const u=(j-1.5)*1.391
    m.post(u,y+.986,.893,2.053,.091,cal,M.marble,8,.084)
    if(detalle)for(const h of [1.046,2.891,3.065])m.box(u,y+h,.913,.284,.152,.298,arena,M.marble)
  }
  m.box(0,y+3.174,.444,4.496,.158,1.258,arena,M.marble)
  m.box(0,y+3.485,.483,4.618,.188,1.329,cal,M.marble)
  if(detalle)modillones(m,4.23,y+3.32,1.11,crema)
}

export function telamones(m,b,city,detalle,principal){
  const h=b.height
  return volumen(m,b,city,0xe9c5a1,({i,w,wall,base,low})=>{
    wall()
    if(city.survey && i===0)return
    const chaflan=city.survey && (i===2 || i===5)
    const portal=i===principal
    const n=portal?(w>14?5:3):Math.max(1,Math.round(w/3.527)),d=w/n
    paño(m,0,(low+7.035)/2,.022,w,7.035-low,0xc49771,M.marble)
    if(!portal)escaparates(m,w,()=>base,3.926,b.facades?.get(i),b.seed+i,detalle)
    else{
      const hueco=Math.min(2.889,d*.767)
      acceso(m,0,base,.041,hueco*.49,Math.max(2.144,2.815-base),arena,detalle,0x392b25)
      for(const s of lados){
        const ancho=w/2-2.187
        m.at(pose(s*(2.187+ancho/2),0,0),()=>escaparates(m,ancho,()=>base,3.871,null,b.seed,detalle))
        telamon(m,s*1.711,4.359,detalle)
      }
      balaustrada(m,0,4.161,2.127,.615,crema,detalle)
      oculo(m,0,3.895,.393,.431,crema,dorado,detalle)
    }
    for(let j=0;j<n;j++){
      const x=(j-(n-1)*.5)*d,ancho=Math.min(1.951,d*.656)
      for(let k=0;k<4;k++){
        const y=k?7.357+(k-1)*3.687:4.209
        const alto=k?2.703:2.062
        if(portal && !x && k){
          miradorPeña(m,y,detalle)
          continue
        }else if(chaflan){
          m.box(x,y+alto/2,.351,d+.051,alto+.832,.81,crema,M.marble)
          ventana(m,x,y+alto/2,.773,d-.298,alto,0x6d5141,vidrio,detalle,3,true)
          m.box(x,y+alto+.393,.458,d+.274,.181,1.174,cal,M.marble)
        }else{
          balconera(m,x,y,ancho,alto,crema,detalle)
          if(!portal || x)vuelo(m,x,y,ancho+.464,k?.614:.409,cal,detalle)
        }
        if(detalle && k && !chaflan){
          const v=y+alto+.294
          m.box(x,v,.115,ancho+.521,.131,.385,cal,M.marble)
          for(const s of lados)m.box(x+s*ancho*.488,v-.123,.175,.217,.364,.266,crema,M.marble)
        }
      }
    }
    if(w>3.81)for(const s of lados){
      m.box(s*(w/2-.154),h*.5,.115,.294,h,.31,crema,M.marble)
      if(detalle)for(let k=0;k<17;k++)
        m.box(s*(w/2-.183),7.775+.599*k,.167,.451,.202,.263,tint(cal,.94),M.marble)
    }
    cornisa(m,w,h,detalle)
  })
}
