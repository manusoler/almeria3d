import { M, UP, tint } from './mesh.js'
import { TAU, along, clamp, distance, offset, pose, random } from './math.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { masonry } from './architecture.js'
import { vistaBarrio } from './vistas-barrio.js'

const tapia=0xf6d8b1, restaurado=0xe6c598, piedra=0xf5ddb7, albardilla=0xffedc9, hierro=0x594b3d
const giro=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])

// Las tres parcelas son una sola fortificación. Permanecen registradas para
// colisiones y búsquedas. Los caminos que recorren sus coronaciones son
// adarves y sólo los tres cruces de calzada pasan realmente bajo la muralla.
export function huellasJayran(city){
  if(!city.survey)return null
  const partes=[[-632.59,-188.36],[-597.91,-221.67],[-437.69,-288.84]].map(([x,z])=>
    city.blocks.cell(x,z).find(b=>b.name==='Muralla de Jayrán' && b.passages && distance([x,z],[b.cx,b.cz])<.56))
  return partes.every(Boolean)?partes:null
}

// El tramo se corta en cada torre o portillo. En las torres de planta
// rectangular, los dos extremos se corresponden con la entrada y la
// salida del pequeño desvío que dibuja el camino sobre su terraza.
function rasante(city){
  const punto=(x,z,h,r=0)=>({a:[x,z],b:[x,z],y:city.land.base(x,z)+h,r})
  const torre=(x,z,u,v,d,h)=>{
    const a=[x,z],b=[u,v],centro=along(a,b,.5)
    return {a,b,y:city.land.base(...centro)+h,r:1.524,d}
  }
  const cruce=(x,z,r,turn)=>({...punto(x,z,0),r,turn})
  return [
    punto(-647.15,-172.86,.049),
    torre(-637.77,-181.56,-636.26,-183.09,5.17,6.536),
    torre(-618.41,-200.57,-616.5,-202.43,3.542,6.231),
    cruce(-596.66,-220.01,5.356,-.776),
    punto(-586.86,-229.67,3.614),
    torre(-576.76,-239.14,-574.6,-241.8,5.634,5.676),
    torre(-556.27,-260.26,-553.89,-262.23,4.611,5.756),
    torre(-535.22,-280.02,-533.01,-282.1,4.973,6.224),
    torre(-510.76,-301.37,-508.48,-303.41,5.62,6.49),
    torre(-488.74,-320.06,-486.66,-322.04,6.232,6.798),
    punto(-473.61,-333.1,5.793,1.769),
    punto(-475.3,-334.92,5.894,1.769),
    punto(-473.82,-342.92,6.392,1.769),
    punto(-461.386,-341.302,6.309),
    punto(-438.48,-338.315,5.831),
    cruce(-417.71,-335.61,4.499,.13),
    punto(-404.81,-333.917,4.381),
    punto(-394.87,-332.62,5.798,1.769),
    punto(-360.21,-322.36,5.792),
    punto(-346.404,-318.279,5.714),
    cruce(-332.096,-314.043,5.27,.288),
    punto(-317.76,-309.817,5.658),
    punto(-298.601,-304.135,5.298),
    punto(-285.75,-300.33,.034)
  ]
}

// A ambos lados de los tres cruces la escalera baja al nivel del camino.
// La función de contacto consulta exactamente la misma contrahuella que
// el modelo, sin insertar centenares de sólidos en la rejilla.
function adarve({city,m,cerca,rng},a,b){
  const largo=distance(a.b,b.a),yaw=giro(a.b,b.a)
  const p=along(a.b,b.a,a.r/largo),q=along(b.a,a.b,b.r/largo)
  const len=distance(p,q)
  const h0=a.turn!=null?city.land.base(...p)+.044:a.y
  const h1=b.turn!=null?city.land.base(...q)+.044:b.y
  const n=Math.max(Math.ceil(len/.768),Math.ceil(Math.abs(h1-h0)/.181))
  const dx=len/n,dy=(h1-h0)/n
  city.addStep(...along(p,q,.5),len+.111,3.432,yaw,h0,
    u=>dy*clamp(Math.round((u+len/2)/dx),0,n))
  // En las curvas la arista del parapeto puede salir unos centímetros de
  // la antigua huella. Los dos petos impiden entrar por debajo de la escalera.
  for(const s of [-1,1])city.solid(...offset(along(p,q,.5),0,s*1.52,yaw),len-.29,.318,yaw,.947)
  const marco=pose(p[0],h0,p[1],yaw)
  m.at(marco,()=>{
    const N=Math.ceil(len/2.746)
    for(let i=0;i<N;i++){
      const l=i*len/N,r=(i+1)*len/N
      const color=tint(tapia,.955+rng()*.063)
      for(const s of [-1,1]){
        const v=1.69*s
        const base=(u,k)=>[u,k+u*(h1-h0)/len,v]
        m.quad(base(l,-11),base(r,-11),base(r,.269),base(l,.269),color,M.ashlar,[l/3,0,r/3,3.4],[0,0,s],[.56,.56,1,1])
        const parapeto=s<0?.823:.409
        const top=(u,d,h=parapeto)=>[u,(h1-h0)*u/len+h,v-s*d]
        m.quad(top(l,0,.261),top(r,0,.261),top(r,0),top(l,0),restaurado,M.plaster,[0,0,1,1],[0,0,s])
        m.quad(top(l,.361,-.114),top(r,.361,-.114),top(r,.361),top(l,.361),restaurado,M.plaster,[0,0,1,1],[0,0,-s])
        m.quad(top(l,0),top(r,0),top(r,.361),top(l,.361),albardilla,M.marble,[0,0,1,1],UP)
      }
    }
    for(const x of [0,len]){
      const h=x===0?0:h1-h0
      m.quad([x,h-10.95,-1.69],[x,h-10.95,1.69],[x,h-.051,1.69],[x,h-.051,-1.69],tapia,M.ashlar,[0,0,1,3.4])
    }
    for(let j=0;j<=n;j++){
      const x0=j===0?-.098:(j-.5)*dx,x1=j===n?len+.098:(j+.5)*dx,h=j*dy
      m.floor((x0+x1)/2,h,0,x1-x0+.007,2.679,j%2?0xf9dfb9:0xf6d6a8,M.tile,[0,0,(x1-x0)/2,1.273])
      if(j)m.quad([x0,h-dy,-1.333],[x0,h-dy,1.333],[x0,h,1.333],[x0,h,-1.333],piedra,M.plaster)
    }
  })
  cerca.at(marco,()=>{
    const n=Math.ceil(len/1.94)
    const punto=(i,v,h)=>[len*i/n,(h1-h0)*i/n+h,v]
    cerca.tube(punto(0,1.536,.925),punto(n,1.536,.925),.033,.033,hierro,M.metal,6)
    for(let k=0;k<n;k++){
      const [x,y,z]=punto(k,1.536,.654)
      cerca.box(x,y,z,.041,.593,.047,hierro,M.metal)
      if(k%3===0)cerca.box(x,y,-1.317,.144,.082,.054,0xffd792,M.lamp)
      for(let j=0;j<4;j++){
        const [u,h,v]=punto(k+.354,1.699,-.846-j*.923)
        for(const s of [-1,1])mechinal(cerca,u,h,s*v)
      }
    }
  })
}

function almenas(m,w,n){
  for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5)
    m.box(u,.286,0,.568,.572,.531,restaurado,M.plaster,false)
    const p=(x,z)=>[x+u,.572,z],top=[u,.978,0]
    for(const s of [-1,1]){
      m.tri(p(-.284,.266*s),p(.284,.266*s),top,piedra,M.plaster,[0,.56,s*.83])
      m.tri(p(.284*s,-.266),p(.284*s,.266),top,piedra,M.plaster,[s*.83,.56,0])
    }
  }
}

function torre({city,m,cerca},b,t,alta){
  const {a,b:fin,y,d,r}=t,turn=giro(a,fin),w=distance(a,fin)+r*2
  const [x,z]=along(a,fin,.5)
  // El parapeto rodea el saliente de la torre y deja abiertos los
  // dos lados que llevan a los tramos contiguos del adarve.
  const punto=(u,v)=>offset([x,z],u,v,turn)
  city.addStep(...punto(0,-d*.5),w+.08,d+3.46,turn,y)
  b.passages.push({a,b:fin,width:1.302},{a:punto(0,0),b:punto(0,-d),width:w/2-.269})
  const marco=pose(x,y,z,turn)
  m.at(marco,()=>{
    masonry(m,0,-11.42,-d*.5,w,11.403,d+3.38,tapia,M.ashlar,3.245)
    m.floor(0,0,-d*.5,w+.105,d+3.383,0xf2d4a0,M.tile,[0,0,w/2,(d+3.383)/2])
    for(const s of [-1,1]){
      m.box(0,.348,(s<0?-d:0)+s*1.485,w,.711,.403,piedra,M.plaster)
      m.box(0,.728,(s<0?-d:0)+s*1.485,w+.02,.078,.463,albardilla,M.marble)
      m.box(s*(w-.392)*.5,.345,-d*.5-1.446,.392,.719,d,restaurado,M.plaster)
      m.box(s*(w-.392)*.5,.727,-d*.5-1.446,.435,.081,d+.107,albardilla,M.marble)
      if(alta)m.at(pose(s*(w-.392)*.5,.768,-d*.5-1.446,Math.PI/2),()=>almenas(m,d-.112,4))
    }
    if(alta)m.at(pose(0,.768,-d-1.481),()=>almenas(m,w,5))
  })
  cerca.at(marco,()=>{
    for(const s of [-1,1]){
      muescas(cerca,w,(s<0?-d:0)+1.697*s)
      cerca.box(0,.653,(s<0?-d:0)+1.267*s,.254,.116,.085,0xffdc9e,M.lamp)
    }
    cerca.box(0,-2.682,-d-1.706,.296,1.53,.042,0x442d1e,M.rubber)
  })
}

function muescas(m,w,v){
  for(let j=0;j<4;j++)for(let i=-1;i<=1;i++)mechinal(m,i*w*.315,-1.429-j*.948,v)
}

function mechinal(m,x,y,z){
  m.quad([x-.073,y-.051,z],[x+.073,y-.051,z],[x+.073,y+.051,z],[x-.073,y+.051,z],0x725032,M.plaster,[0,0,1,1],[0,0,Math.sign(z)])
}

function puerta({city,m,cerca},{a:[x,z],r,turn,y}){
  const marco=pose(x,y,z,turn),l=r-1.024
  const p=(u,v)=>offset([x,z],u,v,turn)
  city.addCeiling(x,z,2*l,4.117,turn,y+4.494)
  city.fixture([x,z],y+4.628,.52)
  m.at(marco,()=>{
    const altura=7.292
    for(const s of [-1,1]){
      const v=s*2.091
      for(const q of [-1,1]){
        const u=(l+.52)*q
        masonry(m,u,-2.116,v,1.077,8.802,1.314,tapia,M.ashlar,3.271)
        m.box(u,4.192,v,1.152,.18,1.426,albardilla,M.plaster)
        // Los estribos acompañan la subida y apoyan en la jamba.
        const talon=q*(r-.04),pie=q*(r+3.516)
        const cima=(a,b,c)=>[a,b,c+s*1.995]
        for(const lado of [-.694,.694])m.quad(cima(talon,-2,lado),cima(pie,-2,lado),
          cima(pie,1.161,lado),cima(talon,4.125,lado),tapia,M.ashlar,[0,0,1.238,1.917],[0,0,Math.sign(lado)])
        m.quad(cima(talon,4.125,-.694),cima(pie,1.161,-.694),cima(pie,1.161,.694),cima(talon,4.125,.694),piedra,M.plaster)
        m.quad(cima(pie,-2,.694),cima(pie,-2,-.694),cima(pie,1.161,-.694),cima(pie,1.161,.694),restaurado,M.ashlar)
      }
    }
    const punto=(i,v,e=0)=>{
      const t=Math.PI*i/18
      return [-(l+e)*Math.cos(t),4.298+(1.824+e)*Math.sin(t),v]
    }
    for(let i=0;i<18;i++){
      for(const s of [-1,1]){
        const v=2.741*s,a=punto(i,v),b=punto(i+1,v)
        m.quad(a,b,[b[0],altura,v],[a[0],altura,v],tapia,M.ashlar,[a[0]/3,0,b[0]/3,1],[0,0,s])
        const p=j=>punto(j,v+s*.058,.46)
        m.quad(a,b,p(i+1),p(i),i%2?piedra:restaurado,M.plaster,[0,0,1,1],[0,0,s])
      }
      m.quad(punto(i,-2.742),punto(i+1,-2.742),punto(i+1,2.742),punto(i,2.742),0xd0a47b,M.ashlar,[0,0,.172,1.76])
    }
    for(const s of [-1,1]){
      m.box(s*(l+.498),6.366,0,1.063,1.855,5.491,restaurado,M.plaster)
      m.box(0,7.351,2.493*s,r*2+.091,.181,.64,piedra,M.ashlar)
      m.at(pose(0,7.43,2.51*s),()=>almenas(m,2*r,Math.round(r*1.52)))
    }
    m.floor(0,altura-.012,0,r*2,5.482,piedra,M.tile,[0,0,r*.69,1.971])
  })
  cerca.at(marco,()=>{
    for(const s of [-1,1])for(const q of [-1,1]){
      const v=2.085*s
      cerca.box(q*(l-.044),3.292,v,.193,.691,.322,hierro,M.metal)
      cerca.box(q*(l-.083),3.371,v,.195,.32,.298,0xffd183,M.lamp)
    }
  })
  for(const s of [-1,1])for(const q of [-1,1]){
    const v=s*2.091,u=(l+.52)*q
    if(!city.net.surface(...p(u,v),.714))city.solid(...p(u,v),1.05,1.26,turn,7.59)
    // Los estribos se adelantan a la huella de la muralla. Fraccionar la
    // pendiente permite acercar la cámara sin ocultar al peatón en la loma.
    const tramo=3.556/4
    for(let i=0;i<4;i++){
      const t=(i+.5)/4,centro=p(q*(r-.04+t*3.556),s*1.995)
      const alto=y+4.125-2.964*t-city.land.base(...centro)
      city.solid(...centro,tramo+.012,1.384,turn,alto)
    }
  }
}

function arranque({m,city}){
  // Los últimos metros hasta la Alcazaba cierran el lienzo sin cegar
  // el desembarco al sur, que comunica el adarve con la ladera.
  const pasos=[[-663.4,-164.5],[-651.56,-174.533],[-648.684,-171.629]]
  for(let i=1;i<pasos.length;i++){
    const a=pasos[i-1],b=pasos[i],n=Math.ceil(distance(a,b)/2.136)
    for(let k=0;k<n;k++){
      const [x,z]=along(a,b,(k+.5)/n)
      const w=distance(a,b)/n+.117,y=city.land.base(x,z)+6.441,turn=giro(a,b)
      m.at(pose(x,y,z,turn),()=>{
        masonry(m,0,-13,0,w,13,2.781,tapia,M.ashlar,3.198)
        m.box(0,.333,-1.073,w,.699,.638,piedra,M.plaster)
        m.at(pose(0,.681,-1.073),()=>almenas(m,w-.078,2))
      })
    }
  }
  const x=-652.04,z=-173.31,y=city.land.base(x,z)+8.148
  m.at(pose(x,y,z,-.75),()=>{
    masonry(m,0,-13,0,4.427,13,5.384,piedra,M.ashlar,3.39)
    for(const s of [-1,1]){
      m.at(pose(0,0,s*2.39),()=>almenas(m,4.39,4))
      m.at(pose(s*1.916,0,0,Math.PI/2),()=>almenas(m,3.946,4))
    }
  })
}

function loma(s,nodos){
  const {city,m,cerca}=s
  // Las torres redondas del cerro se adosan a la cara norte. El parapeto
  // interior conserva las vistas largas hacia la Hoya y la bahía.
  for(const [x,z,r,subida,frente] of [[-476.236,-348.107,3.826,7.388,3.662],[-458.653,-343.17,3.342,7.714,.83],
    [-442.86,-342.286,4.153,8.317,1.849],[-394.877,-336.971,3.711,8.199,2.947]]){
    const y=city.land.base(x,z)+subida
    m.at(pose(x,y,z,.129),()=>{
      // Cilindros cortados por la cara de la cortina. Un tambor entero
      // sobresaldría por el otro lado y cerraría el camino al jugador.
      const borde=j=>[r*Math.sin(j*TAU/18),Math.min(frente,-r*Math.cos(j*TAU/18))]
      for(let j=0;j<18;j++){
        const [u,v]=borde(j),[x,z]=borde(j+1)
        m.quad([u,-12.22,v],[x,-12.22,z],[x,.048,z],[u,.048,v],piedra,M.ashlar,
          [j/3,0,(j+1)/3,3.6])
        m.tri([u,.048,v],[x,.048,z],[0,.048,0],restaurado,M.plaster,UP)
        m.at(pose((u+x)/2,0,(v+z)/2,Math.atan2(z-v,x-u)),()=>{
          m.box(0,.388,0,Math.hypot(x-u,z-v)+.068,.711,.458,restaurado,M.plaster)
          if(j%5!==2)m.box(0,.981,0,.602,.563,.571,tapia,M.plaster)
        })
      }
    })
    cerca.at(pose(x,y,z,.129),()=>{
      for(let j=2;j<9;j++)if(Math.cos(j*TAU/10)*r<frente-.11)cerca.at(pose(0,0,0,j*TAU/10),()=>{
        cerca.box(0,-2.517,r*.998,.146,1.213,.147,0x684930,M.plaster)
      })
    })
  }
  for(const [x,z,w,d,a,h] of [[-423.379,-342.493,4.988,6.12,.129,8.829],[-389.921,-325.828,4.29,4.782,.284,8.178],
    [-370.413,-329.19,4.764,4.571,.287,7.285],[-345.689,-321.775,4.893,4.454,.286,8.131],
    [-319.461,-313.484,4.466,4.08,.291,5.906],[-295.337,-306.961,4.411,4.049,.29,5.464]]){
    const y=city.land.base(x,z)+h
    m.at(pose(x,y,z,a),()=>{
      masonry(m,0,-13,0,w,13,d,tapia,M.ashlar,3.7)
      for(const s of [-1,1]){
        m.box(0,.323,s*(d-.438)*.5,w,.649,.438,piedra,M.plaster)
        m.box(s*(w-.438)*.5,.326,0,.438,.655,d-.83,piedra,M.plaster)
        if(h>7)m.at(pose(0,.644,s*(d-.423)*.5),()=>almenas(m,w,4))
      }
    })
    cerca.at(pose(x,y,z,a),()=>{
      muescas(cerca,w,-d/2-.021)
      cerca.box(0,-1.799,-d/2-.021,.274,1.626,.067,0x604129,M.plaster)
      cerca.box(0,-1.886,d/2+.021,.281,1.521,.067,0x513824,M.plaster)
    })
  }
  // Descansillo en el cambio de dirección junto al torreón de poniente.
  for(const i of [10,11,12,17]){
    const {a:[x,z],y,r}=nodos[i]
    m.post(x,y-8.135,z,8.107,r+.068,restaurado,M.ashlar,16)
    city.addStep(x,z,2*r+.12,2*r+.12,0,y,(u,v)=>u*u+v*v<(r+.059)**2?0:null)
  }
}

export function* murallaJayran(world){
  const {city}=world,partes=huellasJayran(city)
  if(!partes)return
  const s={city,m:new LandmarkMesh(),cerca:new LandmarkMesh(),rng:random(23711)}
  const nodos=rasante(city)
  nodos[11].y=nodos[10].y
  for(const p of partes){
    p.modelled=true
    for(const e of p.passages)e.width=Math.max(e.width,1.178)
  }
  partes[0].passages.push({a:nodos[0].a,b:[-645.26,-169.39],width:1.291})
  partes[2].passages.push({a:nodos.at(-1).b,b:[-280.92,-297.6],width:1.268})
  arranque(s)
  for(let i=0;i<nodos.length;i++){
    const t=nodos[i]
    if(t.d)torre(s,partes[i<3?0:2],t,i!==5 && i!==6)
    if(t.turn!=null)puerta(s,t)
    if(i && i!==11)adarve(s,nodos[i-1],t)
    if(i%6===5)yield
  }
  loma(s,nodos)
  world.attachLandmark(-477,-279,s.m,237,2048,.749)
  world.attachLandmark(-477,-279,s.cerca,237,473,.394)
  vistaBarrio(city,'La Hoya',{key:'Adarve',description:'Muralla de Jayrán · el adarve',
    access:[-451.02,-339.943],face:[-609,-169],pitch:.273,hour:15.849})
  vistaBarrio(city,'La Hoya',{key:'EscaleraJayran',description:'Torres de la Hoya · subida al cerro',
    access:[-548.481,-267.417],face:[-457,-343],pitch:-.193,hour:15.681})
}
