import { entoldado } from './entoldado.js'
import { forecourt } from './forecourt.js'
import { along, distance } from './math.js'
import { M, UP } from './mesh.js'
import { nivelPaseo } from './paseo.js'
import { mesaCalle } from './terrazas-centro.js'

const oxido=0x774938,acero=0x504d47,farola=0x4c4946,piedra=0xb3ada1

function alcorque({city,p,m,a,at,rng},u,v,copa='hibisco'){
  const pos=p(u,v)
  if(city.collision(...pos,.726) || city.net.surface(...pos,.526,true))return
  const bola=copa==='bola',bajo=copa==='hibisco'
  const altura=bajo?3.603+rng()*.937:3.341+rng()*.324
  const arbol=city.prop('tree',...pos,a,.164,bola?altura-.451:altura)
  arbol.copa=copa
  arbol.anchoCopa=bola?.588:bajo?1.027+rng()*.18:.971
  arbol.y=city.land.base(...pos)+(bajo?nivelPaseo:.094)
  at(u,v,0,()=>{
    const lado=bajo?.964:.858
    m.box(0,.121,0,lado,.235,lado,oxido,M.metal)
    m.floor(0,.244,0,lado-.086,lado-.086,0x514433,M.dirt)
    if(bola){
      m.floor(0,.248,0,lado-.129,lado-.129,0x6a7645,M.grass)
    }else if(!bajo){
      for(const s of [-1,1])for(const t of [-1,1])
        m.box(s*.221,1.083,t*.221,.026,1.687,.026,acero,M.metal)
      for(const y of [.37,1.915])for(const s of [-1,1]){
        m.box(0,y,s*.221,.475,.038,.033,acero,M.metal)
        m.box(s*.221,y,0,.033,.038,.475,acero,M.metal)
      }
    }else{
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4,x=Math.cos(a)*.326,z=Math.sin(a)*.326
        m.ellipsoid(x,.303,z,.172,.112,.184,i%2?0x5a782e:0x43652d,M.plaster,7,4)
        for(let j=0;j<3;j++){
          const l=x+rng()*.185-.092,k=z+rng()*.185-.092,y=.394+rng()*.066
          for(let t=0;t<5;t++){
            const a=t*Math.PI*.4+j,dx=.043*Math.cos(a),dz=.043*Math.sin(a)
            m.tri([l,y-.034,k],[l+dx-dz*.614,y,k+dz+dx*.614],
              [l+dx+dz*.614,y,k+dz-dx*.614],i%3?0xfff9df:0xe98e88,M.plaster,UP)
          }
        }
      }
    }
  })
}

// Junto al 5 y el 7 hay jardineras de acero con el seto recortado
// por debajo de las banderolas. El paso libre queda junto a las puertas.
function seto({city,p,m,at,rect},u,v){
  if(city.collision(...p(u,v),.75))return
  rect(u,v,.785,.858,1.533)
  at(u,v,0,()=>{
    m.box(0,.115,0,.828,.212,.926,oxido,M.metal)
    m.floor(0,.227,0,.758,.857,0x75814a,M.grass)
    m.loft([[.236,.25,.263],[.741,.345,.359],[1.401,.378,.405],[1.564,.332,.369],
      [1.617,.153,.187]],0x325234,M.grass,10)
    for(let i=0;i<24;i++){
      const a=i*2.399,y=.489+i*.043,r=.294+i*.002
      m.ellipsoid(Math.cos(a)*r,y,Math.sin(a)*r,.133,.161,.14,i%3?0x44643b:0x385d35,M.grass,5,3)
    }
  })
}

function farol({city,p,m,at,prop},u,v){
  if(city.collision(...p(u,v),.52) || city.net.surface(...p(u,v),.325,true))return
  prop(u,v,.114,4.918)
  const l=u<0?1:-1
  at(u,v,0,()=>{
    m.post(0,0,0,1.013,.126,farola,M.metal,9,.087)
    let q=[0,.932,0]
    for(let i=1;i<=7;i++){
      const t=i/7,b=[l*(.45*t*t*t-.153*t),.932+3.829*t,0]
      m.tube(q,b,.083-.006*i,.077-.006*i,farola,M.metal,7,false)
      q=b
    }
    m.ellipsoid(.504*l,4.769,0,.398,.074,.252,farola,M.metal,9,4)
    m.post(.517*l,4.682,0,.039,.191,0xfff5dc,M.lamp,10)
  })
  const punto=p(u+l*.517,v)
  city.fixture(punto,city.land.base(...punto)+4.67,.483)
}

function banco({city,p,a},u,v){
  if(city.collision(...p(u,v),1.187) || city.net.surface(...p(u,v),.863,true))return
  const b=city.prop('bench',...p(u,v),a+Math.sign(u)*Math.PI/2,.424,.949)
  b.finish={family:'acero',paint:acero}
  b.y=city.land.base(...p(u,v))+nivelPaseo
}

function pivote({m,p,city,at,prop},u,v,metal){
  if(city.collision(...p(u,v),.395) || city.net.surface(...p(u,v),.257,true))return
  prop(u,v,metal?.078:.19,metal?.898:.533)
  at(u,v,0,()=>{
    if(metal){
      m.post(0,.031,0,.845,.067,0x9f9e96,M.chrome,9)
      m.post(0,.819,0,.051,.069,0xf2e5cf,M.metal,9)
      m.post(0,.869,0,.022,.063,acero,M.metal,9)
    }else{
      m.box(0,.329,0,.315,.534,.319,piedra,M.marble)
      m.box(0,.602,0,.307,.022,.315,0xd3cfc5,M.marble)
    }
  })
}

function desague({patch},v,alto){
  patch(0,v,2.553,.311,0x3c3936,M.metal,alto)
  for(let i=-21;i<=21;i++)patch(i*.058,v,.023,.264,0x89847d,M.metal,alto+.009)
}

function curvaBanco({m,on},e){
  // En el ángulo agudo quedan unos metros entre el comienzo de las
  // dos aceras. Redondear el bordillo hasta las tangentes de cada una.
  const reyes=e.from.edges.find(q=>q.reyes && !q.road.foot)
  if(!reyes)return
  const alfa=Math.acos(-e.dx*reyes.dx-e.dz*reyes.dz)
  const radio=1.078,ancho=e.road.width/2
  const u=ancho+radio,v=u/Math.tan(alfa/2),d=e.len*.5
  const punto=(a,r,h)=>on(-u+r*Math.cos(a),v-r*Math.sin(a)-d,h)
  const centro=on(-u,v-d,.105),p=on(-1.587,2.411-d,.012)
  const sector=(p,q,r,c,mat)=>{
    const vertice=v=>m.vertex(v,UP,c,mat,v[0]/4,v[2]/6)
    m.index(vertice(p),vertice(q),vertice(r))
  }
  for(let i=0;i<9;i++){
    const a=(Math.PI-alfa)*i/9,b=(Math.PI-alfa)*(i+1)/9
    const banda=(r,f,y,h,c,mat)=>m.quad(punto(a,r,y),punto(b,r,y),punto(b,f,h),punto(a,f,h),c,mat)
    sector(p,punto(a,radio,.012),punto(b,radio,.012),0xf1f0ef,M.street)
    banda(radio,radio,.007,.117,0x948f88,M.plaster)
    banda(radio,radio-.19,.117,.117,0xf6e6c6,M.tile)
    sector(centro,punto(a,radio-.19,.105),punto(b,radio-.19,.105),0xd4dfe8,M.tile)
  }
}

function ruedaLopez(site,e){
  const d=e.len*.5,u=e.road.width*.5+.569
  if(e.a[0]<72){
    // Los dos primeros portales dan al tramo más estrecho, al lado
    // del chaflán. Dejar despejados los huecos entre los naranjos.
    for(const z of [8.637,17.628,26.101,36.926,42.38])pivote(site,-u,z-d,false)
    for(const z of [13.32,22.017,39.045])alcorque(site,-u,z-d,'naranjo')
    // Marcar los huecos de la acera de Langle sin tapar la
    // marquesina del Parrilla ni los escaparates a los lados del arco.
    for(const z of [7.409,22.657,31.54,42.187])alcorque(site,u,z-d,'naranjo')
    for(const z of [4.163,11.876,19.259,34.711,39.336,44.666])pivote(site,u,z-d,false)
    farol(site,u,15.624-d)
    farol(site,u,27.714-d)
    farol(site,-u,28.287-d)
    desague(site,12.433-d,.025)
    return
  }
  if(e.road.salidaRambla){
    for(const z of [6.472,10.324,14.22,18.091,21.925]){
      pivote(site,u,z-d,false)
      pivote(site,-u,z-d,false)
    }
    desague(site,3.378-d,.028)
    return
  }
  if(e.a[0]<122){
    // Chaflán del banco y frente de los comercios de ceremonia.
    curvaBanco(site,e)
    for(const z of [4.753,7.236,10.433,18.653,31.281])pivote(site,u,z-d,false)
    for(const z of [5.218,10.843,19.587,29.223])pivote(site,-u,z-d,false)
    for(const z of [13.837,23.393,33.234])alcorque(site,u,z-d,'naranjo')
    for(const z of [15.416,25.228,34.931])alcorque(site,-u,z-d,'naranjo')
    farol(site,u,15.872-d)
    farol(site,-u,30.73-d)
    desague(site,7.933-d,.027)
    for(const v of [.376,1.036])site.at(0,v-d,0,()=>{
      site.m.floor(0,.026,0,.729,.653,0x393834,M.metal)
      site.m.floor(0,.034,0,.543,.543,0x827c73,M.cover)
    })
    return
  }
  if(e.b[0]>225){
    // Las aceras se estrechan hasta 1,3 m en el 16 y en Flowers.
    // Dejar libre el paso entre el chaflán y el portal de Javier Sanz.
    alcorque(site,u-.105,6.759-d,'naranjo')
    farol(site,u-.194,11.927-d)
    return
  }
  // El tramo al este de Marqués de Comillas es más estrecho en la
  // acera sur. Reservar la banda de árboles para la de enfrente.
  for(let z=8.351;z<e.len-5;z+=10.276){
    alcorque(site,u,z-d,'naranjo')
    pivote(site,-u,z-d+1.184,false)
  }
  farol(site,u,12.631-d)
}

function comillas(site,e){
  const d=e.len*.5,sur=!!e.inicio
  const v=sur?e.inicio+.892-d:d-e.fin-.486
  // Dejar libre el paso de la acera en la esquina de Montepicaza.
  for(const u of [-2.919,-1.099,1.099,2.285])pivote(site,u,v,true)
  desague(site,v+(sur?.782:-.782),.079)
  // Los bancos miran al centro de la calle. Las dos hileras se
  // interrumpen en el paso lateral a la altura de Marqués, 6.
  const huecos=sur?[[2.16,9.163],[-2.25,15.877],[2.37,23.762],[-2.33,30.194]]:
    [[-2.27,5.29],[2.073,13.267],[-2.251,21.271],[-2.382,36.071]]
  for(const [u,z] of huecos)alcorque(site,u,z-d)
  if(sur){
    banco(site,2.084,15.452-d)
    banco(site,-2.163,24.132-d)
    farol(site,-2.179,9.381-d)
    farol(site,2.161,30.853-d)
  }else{
    banco(site,-2.394,13.136-d)
    banco(site,-2.527,32.28-d)
    farol(site,2.049,7.419-d)
    farol(site,-2.407,26.482-d)
  }
}

function tramo(site,e){
  const d=e.len*.5
  if(!e.road.foot){
    const u=e.road.width*.5+.621
    for(const s of [-1,1]){
      const v=site.city.survey?d-8.667:-d+8.667
      pivote(site,s*u,v,false)
      for(let z=-d+6.46+(s<0?4.128:0);z<d-9;z+=9.873){
        // Junto a Rueda López la acera de poniente mide 1,62 m.
        // Un alcorque en esa fila cerraría el paso hacia el chaflán.
        if(site.city.survey && s>0 && z+d>80){
          pivote(site,u-.327,z,false)
          continue
        }
        // En el frente de San Nicolás el alcorque se aparta de la portada y los faroles.
        const capilla=site.city.survey && s>0 && Math.abs(z+d-45.952)<.1
        alcorque(site,s*u,capilla?z-2.658:z,site.city.survey && z+d<58?'bola':'naranjo')
        if(capilla)for(const t of [-1.777,1.61])pivote(site,u-.228,z+2.246+t,false)
      }
    }
    for(let i=0,z=15.538;z<e.len-6;z+=25.191,i++){
      // En la primera crujía, dejar a la vista el letrero del 45.
      farol(site,i%2?u:-u,z-d+(site.city.survey && !i?2.846:0))
    }
    desague(site,site.city.survey?d-6.531:-d+6.531,.025)
    return
  }
  if(e.inicio || e.fin){
    const v=e.inicio?-d+e.inicio+.622:d-e.fin-.557
    for(const u of [-3.321,-1.752,1.752,3.321])pivote(site,u,v,true)
    desague(site,v+(e.inicio?.729:-.729),.083)
  }
  if(e.mendez===-1){
    for(const u of [-2.167,2.167])pivote(site,u,d-1.865,true)
    desague(site,d-3.347,.084)
    alcorque(site,1.984,d-7.636)
    alcorque(site,-2.61,d-19.477)
    alcorque(site,2.143,d-31.637)
    banco(site,2.473,d-12.997)
    farol(site,-2.202,d-10.243)
    farol(site,-2.356,d-29.977)
  }else if(site.city.survey && e.a[1]>148){
    const sur=!!e.fin
    for(const [u,z] of sur?[[-2.556,3.797],[3.017,11.331],[2.718,27.529],[-2.787,33.213]]:
      [[-2.336,11.582],[2.318,18.471],[-2.479,26.472],[2.411,25.64]]){
      alcorque(site,u,z-d)
    }
    farol(site,2.556,6.249-d)
    // Dejar libre la entrada del 26, frente al pasillo de Gran Avenida.
    farol(site,-2.358,(e.mendez===1?32.694:29.418)-d)
    if(sur){
      // Dejar una abertura en la fila frente a la puerta de la bodega.
      // Las sillas se abordan desde la franja central del paseo.
      const mesas=[8.214,15.175,18.424]
      for(const [i,z] of mesas.entries())mesaCalle(site,-2.894,z-d,Math.PI,i,false,0xb8a488,.111)
      banco(site,3.158,19.625-d)
    }else{
      banco(site,2.479,21.773-d)
      mesaCalle(site,-2.616,16.523-d,Math.PI,1,false,0xefe3cb,.111)
      mesaCalle(site,-2.616,19.869-d,Math.PI,0,false,0xefe3cb,.111)
    }
  }else{
    const zaragoza=site.city.survey && Math.abs(e.a[1]-78.84)<.1
    const navarro=site.city.survey && e.inicio
    for(let i=0,v=-d+6.924;v<d-5;v+=11.046,i++){
      const s=i%2?-1:1
      // El primer alcorque va pasado el 9. El tercero deja libre
      // el paso recto hasta el portal de la ONCE.
      const ajuste=navarro?[4.962,2.863,-1.898][i]??0:zaragoza && s<0?5.661:0
      alcorque(site,s*2.206,v+ajuste)
      if(i%2)farol(site,-s*2.154,v+2.613)
      if(i%3===0 && v<d-12)banco(site,-s*2.476,v+(navarro?6.992:3.625))
    }
    if(zaragoza)farol(site,-2.631,15.46-d)
  }
  entoldado(site,-d+(e.mendez===1?10.486:5.798),d-(e.fin?7.469:5.467))
}

export function* mobiliarioReyes(world){
  const nombre=world.city.survey?'Calle Reyes Católicos':'Calle de Reyes Católicos'
  const calle=world.city.net.names.get(nombre)
  for(const e of calle?.edges||[]){
    if(!e.reyes || e.road.foot && !e.plataforma)continue
    const centro=along(e.a,e.b,.5),giro=Math.atan2(-e.dx,e.dz)
    forecourt(world,[...centro,giro],site=>tramo(site,e),e.len*.5+9,371)
    yield
  }
  if(!world.city.survey)return
  for(const e of world.city.net.names.get('Calle Rueda López')?.edges||[]){
    if(!e.rueda)continue
    const centro=along(e.a,e.b,.5),giro=Math.atan2(-e.dx,e.dz)
    forecourt(world,[...centro,giro],site=>ruedaLopez(site,e),e.len*.5+7,274)
    yield
  }
  // Dos metros libres delante de las cristaleras de Carreteras.
  // El alcorque automático de la esquina quedaba en medio del giro.
  for(const e of world.city.net.names.get('Calle Méndez Núñez')?.edges||[]){
    if(!e.bocacalleReyes)continue
    const centro=along(e.a,e.b,.5),giro=Math.atan2(-e.dx,e.dz)
    forecourt(world,[...centro,giro],site=>{
      const d=e.len*.5
      // Dos tramos de lonas con el cruce de Reyes Católicos abierto.
      entoldado(site,(e.entradaMendez?8.115:7.247)-d,d-(e.entradaMendez?6.217:7.793))
      if(!e.entradaMendez)return
      for(const z of [8.194,21.651,34.849])alcorque(site,-2.143,z-d,'naranjo')
      // En la acera de los impares, dejar a la vista el portal del 1.
      for(const z of [11.373,23.769])alcorque(site,1.462,z-d,'naranjo')
      farol(site,-2.203,14.612-d)
      farol(site,1.461,42.027-d)
      for(const z of [49.362,61.926,72.891])seto(site,2.053,z-d)
      for(const z of [45.247,57.133,67.712,76.681])pivote(site,1.811,z-d,true)
      for(const z of [50.955,60.361,72.975])alcorque(site,-2.143,z-d,'naranjo')
      farol(site,1.952,64.715-d)
    },e.len*.5+7,274)
    yield
  }
  const marques=world.city.net.names.get('Calle Marqués de Comillas')
  const pasos=marques?.edges.filter(e=>e.road.foot && e.plataforma)
  if(pasos?.length!==2)return
  for(const e of pasos){
    const centro=along(e.a,e.b,.5),giro=Math.atan2(-e.dx,e.dz)
    forecourt(world,[...centro,giro],site=>comillas(site,e),e.len*.5+7,274)
    yield
  }
  // Desde el coche dejamos al jugador antes de la boca peatonal más
  // cercana. No enviar a todo el mundo al cruce de General Tamayo.
  const [sur,norte]=pasos
  const tamayo=[173.13,328.916],rueda=[151.8,241.16]
  for(const t of world.city.frontage)if(t.street===marques.name && t.wall[1]<sur.a[1])
    t.carAccess=distance(t.wall,sur.a)<distance(t.wall,norte.b)?tamayo:rueda
}
