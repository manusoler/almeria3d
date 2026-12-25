import { M, tint } from './mesh.js'
import { offset, pose, TAU } from './math.js'
import { panel } from './viviendas.js'
import { letrero } from './zapillo-barrio-escaparates.js'
import { plaza, solado } from './plazas.js'
import { vistaBarrio } from './vistas-barrio.js'

const bronce=0x638271,luz=0x799381,oscuro=0x38483f,oro=0xe6ca8b
const origen=[-1353.24,276.497,Math.PI+.136]

// Homenaje a las familias del barrio. Tres figuras facetadas inclinadas
// hacia el mar, unidas por la curva que dibujan las manos sobre la red.
function rostro(m,x,y,z,giro,mujer){
  m.at(pose(x,y,z,giro,.028,mujer?.056:-.035),()=>{
    m.loft([[-.169,.087,.082,0,-.027],[-.047,.096,.088,0,-.012],
      [-.046,.072,.089,0,.052],[.012,.121,.133,0,.035],[.098,.131,.153],
      [.196,.114,.117],[.226,.012,.014]],luz,M.metal,9)
    m.loft([[.097,.136,.133,0,-.021],[.184,.139,.151,0,-.007],
      [.241,.094,.121,0,-.037],[.264,.011,.036,0,-.047]],oscuro,M.metal,10)
    if(mujer){
      m.loft([[-.126,.133,.085,0,-.097],[.032,.152,.113,0,-.068],
        [.151,.138,.119,0,-.052],[.224,.093,.092,0,-.071]],bronce,M.metal,9)
    }
    const punta=[0,.044,.197],a=[0,.135,.153]
    for(const s of [-1,1]){
      m.tri(a,punta,[s*.034,.04,.143],s>0?bronce:luz,M.metal)
      m.tri([s*.027,.109,.156],[s*.085,.121,.119],[s*.058,.091,.142],oscuro,M.metal)
    }
  })
}

function pescador(m){
  for(const s of [-1,1]){
    const u=-.284+s*.138
    m.loft([[0,.115,.187,u,.076],[.077,.128,.187,u,.058],[.139,.109,.104,u],
      [.523,.084,.093,u,.014],[.824,.129,.117,u-s*.023,-.013],
      [1.093,.138,.155,u-s*.027]],s<0?bronce:0x567160,M.metal,8)
  }
  m.loft([[.872,.249,.163,-.297],[1.046,.224,.175,-.293],
    [1.282,.214,.124,-.295,-.017],[1.525,.265,.196,-.27,-.031],
    [1.694,.289,.139,-.223,-.053],[1.771,.153,.102,-.207,-.064],
    [1.782,.044,.036,-.205,-.068]],bronce,M.metal,11)
  m.tube([-.451,1.606,-.052],[-.578,1.313,.003],.121,.092,bronce,M.metal,8)
  m.tube([-.562,1.372,.004],[-.487,1.064,.113],.083,.062,luz,M.metal,7)
  m.tube([-.499,1.094,.109],[-.411,.991,.174],.064,.05,bronce,M.metal,7)
  m.tube([-.041,1.617,-.064],[.361,1.607,-.136],.115,.067,luz,M.metal,8)
  m.tube([.342,1.608,-.143],[.469,1.578,.006],.075,.061,bronce,M.metal,7)
  rostro(m,-.203,1.861,-.048,-.249,false)
}

function marinera(m){
  m.loft([[.01,.209,.166,.251,.019],[.134,.281,.227,.256,.013],
    [.414,.256,.201,.266,-.021],[.765,.207,.166,.269,-.04],
    [.939,.231,.155,.254,-.021],[1.143,.186,.139,.244,-.015],
    [1.349,.214,.154,.231,.013],[1.554,.207,.137,.203,-.026],
    [1.631,.122,.083,.201,-.047]],0x718c75,M.metal,11)
  for(let k=-2;k<=2;k++){
    const v=Math.cos(k*.541)
    m.tri([.157+k*.101,.128,.227*v],[.227+k*.104,.122,.226*v],
      [.23+k*.084,.929,.144*v],k%2?bronce:luz,M.metal)
  }
  m.tube([.389,1.521,-.012],[.483,1.259,.037],.099,.071,bronce,M.metal,8)
  m.tube([.49,1.287,.033],[.316,1.054,.191],.075,.06,luz,M.metal,8)
  m.tube([.324,1.067,.184],[.191,1.021,.239],.065,.047,bronce,M.metal,7)
  m.tube([.037,1.535,-.034],[.013,1.201,.151],.079,.059,bronce,M.metal,8)
  rostro(m,.184,1.664,-.017,.209,true)
}

function infancia(m){
  for(const s of [-1,1]){
    const x=s*.066
    m.tube([x,.036,.276],[x,.573,.242],.055,.084,bronce,M.metal,7)
    m.tube([x,.075,.24],[x,.084,.411],.066,.054,oscuro,M.metal,7)
    m.tube([x,.831,.285],[s*.177,.642,.362],.051,.042,luz,M.metal,7)
  }
  m.loft([[.377,.166,.116,0,.257],[.583,.127,.106,0,.263],
    [.794,.151,.117,0,.278],[.844,.164,.093,0,.26],[.887,.063,.071,0,.267]],luz,M.metal,9)
  m.loft([[.873,.056,.069,0,.261],[.95,.104,.116,0,.301],
    [1.036,.103,.133,0,.266],[1.107,.018,.036,0,.272]],bronce,M.metal,9)
  m.loft([[.986,.112,.098,0,.248],[1.039,.109,.126,0,.273],
    [1.116,.045,.054,0,.264],[1.122,.01,.027,0,.261]],oscuro,M.metal,9)
}

function red(m){
  const tramo=(u,v)=>[u*.471,.496+.537*u*u+.184*v,.462-.297*u*u]
  for(let i=0;i<14;i++){
    const l=i/7-1,r=(i+1)/7-1
    for(const [a,b,d] of [[1,1,.021],[0,0,.019],[0,1,.011],[1,0,.011]]){
      m.tube(tramo(l,a),tramo(r,b),d,d,bronce,M.metal,5,false)
    }
  }
}

function homenaje(site){
  const {m,rect}=site
  solado(site,[[-3.009,-1.554],[2.074,-1.554],[2.727,1.084],
    [1.261,1.171],[-3.483,1.013]],0xd7d1bb,M.paving,.029)
  m.box(0,.068,0,1.666,.217,1.173,0xb9a68e,M.ashlar)
  m.box(0,.599,0,1.412,.919,.936,0xe4dabd,M.marble)
  m.box(0,1.029,0,1.431,.069,.959,0xcfbf9f,M.marble)
  m.post(0,1.055,0,.068,.627,oscuro,M.metal,14)
  panel(m,0,.381,.484,.995,.417,0x765d38,M.metal)
  letrero(m,'FAMILIA',0,.677,.501,.771,.168,oro)
  letrero(m,'MARINERA',0,.506,.502,.807,.168,oro)
  for(let i=0;i<4;i++){
    const a=TAU*(i+.5)/4
    m.tube([.627*Math.cos(a),.592+.225*Math.sin(a),.477],
      [.627*Math.cos(a),.592+.225*Math.sin(a),.507],.012,.012,tint(oro,.884),M.metal,6)
  }
  m.at(pose(0,1.112,0),()=>{
    pescador(m)
    marinera(m)
    infancia(m)
    red(m)
  })
  rect(0,0,1.666,1.173,3.239)
}

export function familiaMarinera(world){
  const {city}=world
  if(!city.survey)return
  const p=(u,v)=>offset(origen,u,v,origen[2])
  // El homenaje queda en la acera, entre la vía ciclista y la calzada
  // de la glorieta. La cara principal mira hacia la calle Cordoneros.
  plaza(world,{real:origen},homenaje,6,137)
  vistaBarrio(city,'Pescadería',{key:'Marinera',description:'Homenaje a la familia marinera',
    access:p(1.882,4.413),face:p(-.794,.15),pitch:.024,hour:15.736,carAccess:p(-10.347,12.631)})
}
