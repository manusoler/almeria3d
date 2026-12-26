import { accesoParking, rampaMercado, ventilacion } from './aparcamiento-orbera.js'
import { giroOrbera as giro, orbera } from './ejes-centro.js'
import { broadleaf, forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { M, UP } from './mesh.js'
import { distance, offset, pose, TAU } from './math.js'
import { walkingPath } from './paseos.js'
import { quioscosOrbera } from './quioscos-orbera.js'
import { mesaCalle } from './terrazas-centro.js'
import { vistaBarrio } from './vistas-barrio.js'

const acabado={family:'orbera',paint:0x656964}
const hierro=0x424441

function jardinera({city,p,at,m,rng,a},u,v,arbol=false){
  const pos=p(u,v)
  if(city.collision(...pos,1.136) || city.net.surface(...pos,.946))return
  const obj=city.prop(arbol?'tree':'wall',...pos,a,.904,arbol?4.697:1.482)
  if(arbol){
    obj.copa='redonda'
    obj.y=city.land.base(...pos)+.462
  }
  at(u,v,0,()=>{
    const teja=0xbb6337
    m.loft([[-.06,.676,.676],[.197,.783,.783],[.716,.896,.896],[.952,.873,.873],
      [1.029,.789,.789],[1.032,.733,.733],[.935,.728,.728]],teja,M.metal,20)
    m.post(0,.923,0,.068,.749,0x694837,M.dirt,16)
    for(let i=0;i<11;i++){
      const a=i*TAU/11,r=.431+.151*rng()
      const x=Math.sin(a)*r,z=Math.cos(a)*r,y=1.025+rng()*.131
      m.ellipsoid(x,y,z,.27,.198,.274,i%2?0x436631:0x647b2e,M.grass,6,3)
      for(let j=0;j<7;j++){
        const l=x+(rng()-.5)*.352,k=z+(rng()-.5)*.353,t=y+.134+rng()*.072
        const color=j%4===0?0xc52c1a:j%3===0?0xf78e21:0xffdd37
        m.tri([l-.075,t,k],[l,t+.047,k+.081],[l+.071,t,k],color,M.plaster,UP)
        m.tri([l-.075,t,k],[l+.071,t,k],[l,t+.066,k-.077],color,M.plaster,UP)
      }
    }
  })
}

function banco({city,p,a},u,v){
  const pos=p(u,v)
  if(city.net.surface(...pos,.729) || city.collision(...pos,1.311))return
  const b=city.prop('bench',...pos,a+(v<0?0:Math.PI),.461,.936)
  b.finish={family:'forja',paint:hierro}
  b.y=city.land.base(...pos)+.093
}

// La maceta de chapa del teatro queda a poniente del paso de cebra.
function jardineraApolo({m,at,prop},u,v){
  prop(u,v,.864,1.336)
  at(u,v,0,()=>{
    m.loft([[-.041,.583,.583],[.22,.759,.759],[.585,.869,.869],[.832,.856,.856],
      [1.223,.754,.754],[1.274,.708,.708],[1.166,.661,.661]],0x914f37,M.metal,24)
    m.post(0,1.145,0,.068,.676,0x594234,M.dirt,18)
    m.at(pose(0,1.203,0),()=>broadleaf(m,4974,1.551,null))
    for(let i=0;i<14;i++){
      const x=Math.cos(i*TAU/14)*.534,z=Math.sin(i*TAU/14)*.534
      m.ellipsoid(x,1.269,z,.178,.117,.157,0x405636,M.grass,6,3)
      m.ellipsoid(x,1.388,z,.084,.047,.061,i%3?0xcb4559:0xec959a,M.plaster,5,3)
    }
  })
}

function panel({city,p,m,at,rect},u,v){
  if(city.collision(...p(u,v),1.013) || city.net.surface(...p(u,v),.884))return
  rect(u,v,.359,1.212,2.561)
  at(u,v,Math.PI*.5,()=>{
    m.box(0,1.174,0,1.206,2.807,.28,hierro,M.metal)
    for(const s of [-1,1])m.at(pose(0,0,0,s===1?0:Math.PI),()=>{
      m.box(0,1.472,.149,1.096,2.032,.044,0xf7edd7,M.marble)
      m.box(0,1.576,.183,1.057,1.697,.047,0x235370,M.metal)
      letters(m,'ALMERÍA',[0,2.182,.215],[1,0],.968,.213,0xf8ecda,null,M.backlit)
      for(let k=0;k<8;k++){
        const x=(k-3.5)*.129
        const y=k===2 || k===4?1.517:k>=5?1.288:1.4
        m.box(x,(y+.793)*.5,.216,.131,y-.793,.028,0xdfb57b,M.marble)
        m.box(x,y+.031,.22,.076,.085,.033,0xf7cc8e,M.marble)
      }
      m.ellipsoid(.316,1.816,.219,.119,.119,.034,0xfea54d,M.lamp,9,4)
      letters(m,'CENTRO',[0,.609,.195],[1,0],.812,.13,0x235370)
    })
  })
}

// Contenedores de carga lateral junto al bordillo. Dejar paso por
// detrás de la agrupación y por los dos extremos de cada marquesina.
function recogida({city,p,m,at,rect},u,v,tapa){
  if(city.collision(...p(u,v),.908) || city.net.surface(...p(u,v),.819))return
  rect(u,v,1.533,1.168,1.659)
  at(u,v,0,()=>{
    m.box(0,.676,0,1.478,1.093,1.117,0x535758,M.metal)
    m.box(0,1.137,0,1.549,.172,1.164,0x747676,M.metal)
    m.tube([-.752,1.143,0],[.752,1.143,0],.531,.531,tapa,M.metal,16)
    for(const s of [-1,1]){
      m.box(s*.634,.138,0,.117,.157,.939,hierro,M.metal)
      m.box(s*.637,.678,.568,.063,.723,.049,0x727674,M.metal)
      m.box(s*.632,1.144,.589,.103,.071,.036,0xe39741,M.metal)
    }
    m.box(0,1.279,.511,.917,.056,.127,hierro,M.metal)
    m.box(0,.713,.569,.312,.262,.024,0xf7edd7,M.metal)
    m.box(0,.192,.616,.586,.064,.136,hierro,M.metal)
  })
}

function textil({m,at,rect},u,v){
  const rojo=0xaa3028
  rect(u,v,1.314,1.137,1.931)
  at(u,v,Math.PI/2,()=>{
    m.box(0,.963,0,1.122,1.858,1.272,rojo,M.metal)
    m.box(0,1.881,0,1.191,.12,1.351,0xc54631,M.metal)
    m.box(0,1.447,.641,.929,.368,.073,0x682b28,M.metal)
    m.box(0,1.389,.693,.82,.057,.091,0xd6462b,M.metal)
    letters(m,'ROPA',[0,1.066,.657],[1,0],.683,.221,0xffeee0)
    m.box(0,.592,.637,.923,.057,.032,0x89251f,M.metal)
    m.box(0,1.61,-.646,.192,.058,.022,0xffeee0,M.metal)
    m.box(0,1.61,-.646,.058,.192,.022,0xffeee0,M.metal)
    letters(m,'CÁRITAS',[0,1.401,-.653],[-1,0],.548,.146,0xffeee0)
  })
}

// Los bolardos de Orberá son arcos bajos dispuestos en el sentido de
// la calle. Respetar los vados, las paradas y las bocas de las rampas.
function bolardos({city,p,at,prop,m},u0,u1,s,libre){
  for(let u=u0;u<u1;u+=3.178){
    const v=city.survey?(s<0?-3.957:3.882):s*5.621
    const pos=p(u,v)
    if(libre && !libre(pos) || city.collision(...pos,.681) || city.net.surface(...pos,.416))continue
    prop(u,v,.171,.302)
    at(u,v,0,()=>{
      m.box(0,.092,0,.706,.144,.171,0x97857b,M.marble)
      m.ellipsoid(0,.138,0,.326,.286,.087,0xb4a59e,M.marble,10,5)
      m.ellipsoid(0,.236,0,.042,.042,.095,0x564f4b,M.metal,5,3)
    })
  }
}

function farolas(city){
  for(const a of city.features.scan(-2,-192,394,101)){
    if(a.type!=='lamp')continue
    const q=city.net.nearest(a.x,a.z,{radius:6.7,filter:e=>e.orbera})
    if(!q)continue
    a.finish=acabado
    a.height=7.292
  }
}

// En el plano aproximado hay cinco tramos más anchos y menos fondo
// de acera. Medir los retranqueos en cada uno desde el eje de la calzada.
function* orberaLocal(world){
  const {city}=world
  const accesos=[...city.vistasBarrio.get('Centro').values()].map(v=>v.access)
  const libre=p=>accesos.every(q=>distance(p,q)>2.61)
  for(const e of city.net.names.get('Rambla del Obispo Orberá')?.edges||[]){
    if(!e.orbera || e.len<32)continue
    const mitad=e.len*.5,giro=e.yaw-Math.PI*.5
    const origen=offset(e.a,mitad,0,giro),d=mitad-13
    forecourt(world,[...origen,giro],site=>{
      if(e.a[0]<150)accesoParking(site,-d*.61,6.758)
      for(const s of [-1,1]){
        const v=6.494*s
        bolardos(site,-d,d,s,libre)
        for(let u=-d;u<=d;u+=18.151){
          if(libre(site.p(u,v)))jardinera(site,u,v,u<0 || s<0)
          if(u<d-6 && libre(site.p(u+5.265,v)))banco(site,u+5.265,v)
        }
      }
      panel(site,d-3.116,-6.623)
    },mitad+1,205)
    yield
  }
  vistaBarrio(city,'Centro',{key:'Orbera',description:'Rambla del Obispo Orberá',
    aliases:['Obispo Orberá'],access:[39.91,-179.34],face:[80.91,-149.47],pitch:-.143,hour:13.33})
}

// Los ensanchamientos delante del Mercado y el Apolo admiten mobiliario
// en ambas aceras. Dejar libres el paso de Juan Lirola y los cruces.
export function* orberaCentro(world){
  const {city}=world
  farolas(city)
  if(!city.survey)return yield* orberaLocal(world)
  city.net.assignCrossings([[...orbera(191.93,-.068),false]])
  quioscosOrbera(world)
  yield
  forecourt(world,[...orbera(55,0),giro],site=>{
    for(let i=0;i<5;i++)mesaCalle(site,-14.59+i*3.419,-5.781,Math.PI/2,i,i%2===1)
    accesoParking(site,-18,5.631)
    for(const u of [-31.17,11.67,28.27,43.18])jardinera(site,u,-5.368,u>0)
    for(const u of [-5.62,13.43,30.77])jardinera(site,u,5.372,u>0)
    banco(site,-19.34,-5.051)
    banco(site,5.71,-5.389)
    recogida(site,16.182,-5.348,0x367962)
    recogida(site,17.941,-5.348,0x616567)
    panel(site,.941,4.994)
    panel(site,17.316,-5.276)
    for(const s of [-1,1])bolardos(site,-35,39,s)
  },57,216)
  yield
  forecourt(world,[...orbera(152,0),giro],site=>{
    accesoParking(site,-37.32,5.614)
    rampaMercado(site,-8.165)
    accesoParking(site,34.19,8.941,true)
    ventilacion(site,28.43,4.926)
    textil(site,30.374,4.831)
    for(const u of [-33.18,-10.968,7.383])jardinera(site,u,-5.384,u<0)
    banco(site,-23.91,-5.496)
    panel(site,14.972,-5.142)
    bolardos(site,-38,18,-1)
    bolardos(site,-37,-16,1)
    bolardos(site,31,37,1)
    jardineraApolo(site,36.964,-5.631)
    bolardos(site,31.332,38.094,-1)
    bolardos(site,42.649,51.064,-1)
  },53,234)
  yield
  forecourt(world,[...orbera(279,0),giro],site=>{
    accesoParking(site,-7.172,-5.415)
    for(let i=0;i<4;i++)recogida(site,3.892+i*1.686,-5.184,i?0x65696b:0x42658a)
    for(const u of [-22.15,1.893,17.43])jardinera(site,u,-5.271,u<0)
    // Las jardineras flanquean la parada. En la acera estrecha del
    // centro sólo cabe el banco, junto a la línea del bordillo.
    for(const u of [29.975,51.498])jardinera(site,u,-5.271)
    banco(site,-13.688,-5.289)
    banco(site,42.57,-6.998)
    for(const u of [34.524,44.752,53.819])jardinera(site,u,5.258,u<42)
    panel(site,48.087,6.852)
  },61,208)
  yield
  forecourt(world,[...orbera(339.3,-.195),giro+.0544],site=>{
    accesoParking(site,12.875,-5.37)
    for(const u of [16.93,31.42,48.174])jardinera(site,u,-5.39,u>25)
    for(const u of [8.764,22.58])jardinera(site,u,5.409)
    for(const u of [44.915,53.951])jardinera(site,u,7.218,true)
    banco(site,17.409,5.175)
    panel(site,30.413,5.16)
    bolardos(site,12,31,-1)
    bolardos(site,8,36,1)
  },61,212)
  yield
  vistaBarrio(city,'Centro',{key:'Orbera',description:'Rambla Obispo Orberá · Terrazas',
    aliases:['Obispo Orberá','Rambla del Obispo Orberá'],access:orbera(32.444,-8.134),
    face:orbera(91.211,-4.47),carAccess:[3.76,-184.18],hour:13.33,pitch:-.112})
  vistaBarrio(city,'Centro',{key:'MercadoOrbera',description:'Orberá · Mercado Central y Apolo',
    aliases:['Mercado de abastos de Almería'],access:orbera(193.76,6.12),
    face:orbera(129,1.18),hour:13.84,pitch:-.089})
  llegadaOrbera(city)
}

// San Leonardo es el último giro de salida antes del tramo restringido
// de Juan Lirola. Al bajar, llevar al peatón por las taquillas y el paso
// del Apolo. Quien llegue a pie desde Purchena puede unirse más adelante.
function llegadaOrbera(city){
  const vistas=city.vistasBarrio.get('Centro')
  const carAccess=orbera(254.5,-.151)
  for(const key of ['Apolo','EMMA','MercadoOrbera']){
    const vista=vistas.get(key)
    if(!vista)continue
    const {leg,points,edges}=walkingPath(carAccess)
    leg('San Leonardo',orbera(254.5,-7.315))
    leg('Taquillas del Apolo',orbera(191.93,-7.315))
    leg('Paso de peatones',orbera(191.93,6.392))
    if(key==='EMMA')leg('Calle García Alix',orbera(171.51,6.392))
    leg(vista.description,vista.access)
    const total=points.slice(1).reduce((s,p,i)=>s+distance(points[i],p),0)
    Object.assign(vista,{carAccess,continueOnFoot:true,parkWalk:{points,edges,total}})
  }
}
