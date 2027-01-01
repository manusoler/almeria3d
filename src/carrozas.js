import { M, Mesh, uploadCached } from './mesh.js'
import { heading, mulLocal, offset, pose, TAU } from './math.js'
import { comitiva, distanciaReyes, lugarReyes } from './cabalgata.js'

const oro=0xffc054,marfil=0xffedc4,luz=0xffdc83,noche=0x181838
const colores=[
  {manto:0xc42040,tunica:0xf4e1bb,brocado:0x821735,piel:0xe5ac85,pelo:0xfff6e8},
  {manto:0x057667,tunica:0x93e2c6,brocado:0x0b4352,piel:0xe3a076,pelo:0x963b20},
  {manto:0x643cb8,tunica:0x70d7f0,brocado:0x282160,piel:0x804632,pelo:0x291e28}
]

// Ocho puntas biseladas alrededor de un centro de luz. El anverso mira hacia −Z.
function estrella(m,x,y,z,r,giro=0){
  m.at(pose(x,y,z,giro),()=>{
    const punta=i=>{
      const a=i*TAU/16,l=r*(i%2?.32:i%4?.68:1)
      return [l*Math.sin(a),l*Math.cos(a),0]
    }
    for(let i=0;i<16;i++){
      const a=punta(i),b=punta(i+1)
      m.tri(a,b,[0,0,-r*.22],i%2?luz:marfil,M.light)
      m.tri(b,a,[0,0,r*.22],oro,M.light)
    }
  })
}

function regalo(m,x,y,z,s,c){
  m.box(x,y+s*.5,z,s,s,s,c)
  m.box(x,y+s*.94,z,s*1.05,s*.14,s*1.05,c)
  m.box(x,y+s*.515,z,s*.17,s*1.04,s*1.067,oro)
  m.box(x,y+s*.515,z,s*1.067,s*1.043,s*.17,oro)
  for(const lado of [-1,1]){
    const a=[x,y+s*1.045,z],b=[x+lado*s*.236,y+s*1.183,z]
    m.tube(a,b,.012,s*.083,oro,M.plain,6)
  }
}

function ruedas(){
  const m=new Mesh(512)
  for(const l of [-1,1]){
    m.tube([l*.79,0,0],[l*1.017,0,0],.313,.313,0x151222,M.rubber,16)
    m.tube([l*1.017,0,0],[l*1.034,0,0],.229,.229,oro,M.plain,16)
    for(let i=0;i<6;i++){
      const a=i*TAU/6
      m.tube([l*1.033,.132*Math.cos(a),.132*Math.sin(a)],[l*1.039,.132*Math.cos(a),.132*Math.sin(a)],.047,.047,noche,M.plain,6)
    }
    m.tube([l*1.035,0,0],[l*1.062,0,0],.073,.056,marfil)
  }
  return m
}

// La manga gira en torno al codo. La mano, el pulgar y los cuatro dedos
// permanecen unidos al puño bordado durante el saludo.
function saludo({manto,piel}){
  const m=new Mesh(512)
  m.post(0,0,0,.273,.098,manto,M.cloth,10,.065)
  m.post(0,.222,0,.042,.076,oro)
  m.ellipsoid(0,.313,0,.057,.063,.029,piel,M.skin)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.026
    m.tube([x,.34,0],[x*1.39,.423-Math.abs(x)*.5,-.009],.013,.009,piel,M.skin,6)
  }
  m.tube([.034,.292,0],[.083,.351,-.011],.018,.012,piel,M.skin,6)
  return m
}

function monarca(m,i,{manto,tunica,piel,pelo,brocado}){
  // Escalinata, asiento y respaldo tapizado.
  m.box(0,1.02,.52,1.68,.22,1.93,brocado)
  m.box(0,1.151,.56,1.45,.055,1.68,oro)
  m.box(0,1.411,.858,1.07,.5,.878,brocado)
  m.box(0,1.709,.85,1.12,.127,.91,manto)
  m.box(0,2.104,1.242,1.107,1.166,.151,oro)
  m.box(0,2.195,1.136,.962,.941,.116,brocado)
  for(const lado of [-1,1]){
    m.post(lado*.501,1.67,.448,.373,.068,oro)
    m.box(lado*.501,2.071,.81,.129,.085,.88,oro)
    m.post(lado*.541,1.745,1.221,1.064,.057,oro)
    m.ellipsoid(lado*.541,2.861,1.221,.09,.112,.09,luz,M.light,8,4)
    m.ellipsoid(lado*.165,1.243,.086,.093,.074,.166,0x532e28,M.leather)
  }
  // Rodillas bajo la túnica, capa y cuello de armiño.
  m.tube([0,1.295,.249],[0,1.865,.337],.354,.307,tunica,M.cloth,14)
  m.post(0,1.287,.249,.056,.36,oro,M.plain,14)
  // Dos franjas bordadas caen desde las rodillas hasta el dobladillo.
  for(const l of [-1,1]){
    m.tube([l*.267,1.312,.023],[l*.202,1.917,.124],.054,.051,manto,M.cloth,7)
    m.tube([l*.215,1.322,-.047],[l*.153,1.912,.063],.012,.013,oro,M.plain,6)
    m.tube([l*.198,1.904,.13],[l*.161,2.127,.421],.068,.048,manto,M.cloth,7)
  }
  for(let k=0;k<3;k++)estrella(m,0,1.448+k*.144,-.07+k*.035,.04)
  m.tube([0,1.875,.335],[0,1.92,.749],.281,.306,tunica,M.cloth,12)
  m.tube([0,1.747,.812],[0,2.399,.791],.418,.296,manto,M.cloth,14)
  m.tube([0,1.96,.663],[0,2.36,.669],.276,.189,tunica,M.cloth,12)
  m.ellipsoid(0,2.329,.749,.383,.107,.316,marfil,M.cloth,14,5)
  m.post(0,2.353,.737,.164,.102,piel,M.skin)
  for(const l of [-1,1]){
    m.tube([l*.219,2.327,.699],[l*.145,2.015,.412],.018,.018,oro)
    m.ellipsoid(l*.263,2.273,.745,.138,.139,.149,manto,M.cloth)
  }
  m.ellipsoid(0,2.147,.436,.059,.069,.035,oro)
  // El brazo derecho saluda y el otro sujeta el cetro.
  m.tube([-.251,2.289,.735],[-.493,2.158,.514],.127,.106,manto,M.cloth,10)
  m.tube([.267,2.292,.736],[.388,2.044,.552],.126,.105,manto,M.cloth,10)
  m.tube([.388,2.044,.552],[.42,2.166,.319],.112,.077,manto,M.cloth,10)
  m.post(.427,1.222,.277,1.51,.026,oro)
  m.ellipsoid(.426,2.192,.287,.067,.071,.061,piel,M.skin)
  estrella(m,.427,2.835,.277,.158)

  m.ellipsoid(0,2.574,.763,.207,.211,.211,pelo,M.hair,14,8)
  m.ellipsoid(0,2.57,.685,.156,.198,.16,piel,M.skin,16,9)
  for(const l of [-1,1]){
    m.ellipsoid(l*.153,2.553,.687,.032,.054,.038,piel,M.skin,8,5)
    m.ellipsoid(l*.063,2.596,.535,.017,.013,.012,0x291c22,M.plain,8,4)
    m.tube([l*.026,2.624,.53],[l*.091,2.627,.551],.012,.011,pelo,M.hair,6)
    m.ellipsoid(l*.099,2.481,.58,.057,.091,.053,pelo,M.hair)
    m.ellipsoid(l*.048,2.504,.516,.064,.022,.029,pelo,M.hair)
  }
  m.ellipsoid(0,2.548,.523,.029,.035,.035,piel,M.skin)
  m.ellipsoid(0,2.465,.542,.049,.016,.018,0x792833)
  m.tube([0,2.153+i*.094,.491],[0,2.448,.587],.038,.133,pelo,M.hair,12)
  if(i===2){
    m.ellipsoid(0,2.765,.703,.232,.157,.232,tunica,M.cloth,16,8)
    m.tube([0,2.863,.628],[.073,3.148,.727],.052,.011,marfil,M.cloth)
  }else{
    m.post(0,2.689,.702,.161,.183,manto,M.cloth,16,.174)
    for(let k=0;k<8;k++){
      const a=k*TAU/8
      m.at(pose(.182*Math.sin(a),2.757,.702-.182*Math.cos(a),a),()=>{
        m.post(0,0,0,.147,.079,oro,M.plain,4,.012)
        m.ellipsoid(0,.146,0,.023,.024,.023,luz,M.light,6,4)
      })
    }
  }
  m.post(0,2.68,.702,.077,.2,oro,M.plain,16)
  m.ellipsoid(0,2.733,.494,.051,.056,.027,i===2?manto:0x1e8e91,M.light)
}

// Las otras tres carrozas son interpretaciones de los motivos municipales.
// Desde lejos se conserva la silueta y se omiten los detalles de primer plano.
const auxiliares=[
  {manto:0xcb2638,brocado:0x214074},
  {manto:0xea487e,brocado:0x138686},
  {manto:0xcc3830,brocado:0x1d3858}
]

function carta(m,x,y,z,s,a){
  m.at(pose(x,y,z,0,.13,a),()=>{
    m.box(0,0,0,s,s*.62,.062,marfil)
    for(const l of [-1,1])m.tube([l*s*.5,s*.31,-.033],[0,-s*.052,-.033],.014,.014,0x9b5432,M.plain,5)
    m.tube([0,-s*.052,-.031],[0,-s*.052,-.076],s*.091,s*.094,0xd02233,M.plain,10)
  })
}

function cartero(m,cerca){
  const lacre=0xc72133
  m.post(0,.914,.505,2.139,.69,lacre,M.plain,16)
  m.post(0,2.938,.505,.15,.784,oro,M.plain,16)
  m.ellipsoid(0,3.094,.505,.706,.338,.706,lacre,M.plain,14,6)
  m.box(0,2.565,-.151,.96,.272,.221,oro)
  m.box(0,2.561,-.269,.841,.161,.032,noche)
  m.post(0,3.34,.505,.172,.074,oro)
  estrella(m,0,3.716,.505,.421)
  carta(m,0,1.862,-.252,.894,0)
  if(!cerca)return
  for(const alto of [.945,1.26,2.846])m.post(0,alto,.505,.08,.718,oro,M.plain,16)
  for(const l of [-1,1]){
    m.ellipsoid(l*.516,1.304,-1.065,.436,.43,.474,0xd1964e,M.cloth)
    m.post(l*.516,1.592,-1.065,.211,.222,0xd1964e,M.cloth,10,.342)
    m.post(l*.516,1.61,-1.065,.067,.246,lacre)
    carta(m,l*.539,1.875,-1.079,.54,-l*.265)
    m.at(pose(l*.703,1.927,.505,-l*Math.PI*.5),()=>carta(m,0,0,0,.685,0))
    regalo(m,l*.542,.91,1.74,.47,lacre)
  }
  carta(m,-.058,1.212,-1.795,.797,.117)
}

function piruleta(m,x,y,z,r,color){
  m.post(x,.89,z,y-.89,.038,marfil)
  m.tube([x,y,z-.063],[x,y,z+.064],r,r,marfil,M.plain,16)
  for(let i=0;i<16;i+=2){
    const p=(a,s)=>[x+r*s*Math.sin(a),y+r*s*Math.cos(a),z-.066]
    const t=i*TAU/16
    m.tri(p(t,1),p(t+.39,1),p(t+.735,.39),color)
    m.tri(p(t,1),p(t+.735,.39),p(t+.618,.39),color)
    m.tri(p(t+.618,.39),p(t+.735,.39),p(t,0),color)
  }
}

function fabrica(m,cerca){
  const rosa=0xec3572,menta=0x40ceb1
  m.box(0,1.696,.773,1.727,1.57,1.927,rosa)
  m.box(0,2.476,.773,1.902,.156,2.101,marfil)
  for(const l of [-1,1]){
    const h=l<0?.225:.147
    for(let i=0;i<6;i++)m.post(l*.472,2.548+h*i,1.078,h,.216,i%2?rosa:marfil,M.plain,10,.216-.016*i)
    m.post(l*.472,2.548+h*6,1.078,.124,.246,menta)
    m.box(l*.465,2.066,-.209,.402,.434,.062,luz,M.light)
    if(cerca)for(let k=0;k<3;k++){
      m.box(l*.877,1.952,.176+k*.621,.051,.568,.398,luz,M.light)
      m.box(l*.908,1.952,.176+k*.621,.026,.568,.035,menta)
    }
  }
  piruleta(m,-.562,2.51,-.607,.414,menta)
  piruleta(m,.543,2.172,-.957,.39,rosa)
  if(!cerca)return
  m.box(0,1.353,-.231,.636,.886,.094,menta)
  for(let n=0;n<4;n++){
    m.box(0,1.23+n*.033,-1.853+.266*n,1.01,.087,.266,0x733642)
    for(const lado of [-1,1])m.post(lado*.46,.901,-1.853+.266*n,.356+n*.033,.036,marfil)
  }
  for(const [x,z,c] of [[-.223,-1.731,rosa],[.134,-1.381,menta],[-.131,-.999,0x8052b6],[.179,-.654,oro]]){
    const y=1.56+z*.073
    m.ellipsoid(x,y,z,.156,.121,.121,c,M.plain,8,4)
    for(const l of [-1,1])m.tube([x+l*.127,y,z],[x+l*.246,y,z],.033,.118,c,M.plain,5)
  }
}

function carbon(m,cerca){
  const hierro=0x29354a,rojo=0xba2531
  // Locomotora de carbón con farol frontal, caldera y vagoneta.
  m.box(0,1.118,0,1.632,.36,3.97,rojo)
  m.box(0,2.011,.86,1.53,1.722,1.102,hierro)
  m.box(0,2.931,.86,1.876,.148,1.441,rojo)
  m.tube([0,1.849,-1.694],[0,1.849,.372],.615,.615,hierro,M.plain,14)
  m.tube([0,1.849,-1.768],[0,1.849,-1.692],.549,.549,oro,M.plain,14)
  m.tube([0,1.849,-1.785],[0,1.849,-1.767],.484,.484,hierro,M.plain,14)
  m.post(0,2.399,-.999,.695,.18,hierro,M.plain,10,.347)
  m.post(0,3.058,-.999,.114,.376,rojo,M.plain,10)
  m.ellipsoid(0,1.862,-1.821,.198,.198,.082,luz,M.light,10,5)
  for(const l of [-1,1]){
    m.box(l*.416,2.547,.293,.485,.479,.054,luz,M.light)
    m.box(l*.783,2.325,.854,.045,.706,.735,luz,M.light)
  }
  m.box(0,1.436,1.798,1.58,.761,.778,0x764331)
  for(let i=0;i<(cerca?13:5);i++)
    m.ellipsoid(.535*Math.cos(i*2.15),1.847+.063*(i%3),1.798+.218*Math.sin(i),.222,.215,.177,0x1f2636,M.plain,6,3)
  if(!cerca)return
  for(const z of [-1.537,-.294,.188])m.tube([0,1.849,z],[0,1.849,z+.067],.634,.634,oro,M.plain,14)
  for(const l of [-1,1])for(let n=0;n<3;n++){
    const z=-1.24+.879*n
    m.tube([l*.755,1.302,z],[l*.885,1.302,z],.348,.348,rojo,M.plain,12)
    m.tube([l*.884,1.302,z],[l*.895,1.302,z],.148,.148,oro,M.plain,10)
  }
  estrella(m,0,2.668,.223,.275)
}

function tronoLejano(m,{manto,piel,pelo,brocado,tunica}){
  m.box(0,1.173,.583,1.53,.513,1.95,brocado)
  m.box(0,2.073,1.231,1.112,1.483,.213,oro)
  m.post(0,1.434,.561,1,.397,manto,M.cloth,8,.296)
  m.ellipsoid(0,2.552,.633,.192,.212,.231,piel,M.skin,8,5)
  m.post(0,2.29,.459,.208,.051,pelo,M.plain,7,.142)
  m.post(0,2.697,.635,.21,.19,oro,M.plain,8,.214)
  for(const l of [-1,1]){
    m.post(l*.882,.896,1.737,2.028,.051,oro,M.plain,5)
    m.tube([l*.882,2.924,1.737],[0,3.626,1.737],.053,.053,luz,M.light,5)
    m.box(l*.45,1.151,-1.25,.48,.477,.494,l<0?manto:tunica)
  }
  estrella(m,0,3.719,1.681,.527)
}

const motivos=[cartero,fabrica,carbon]
function carroza(n,cerca){
  const i=n>>1,conRey=n%2===0
  const m=new Mesh(cerca?10240:1536),paleta=conRey?colores[i]:auxiliares[i],{manto,brocado,tunica}=paleta
  m.box(0,.436,0,1.56,.36,4.36,noche)
  m.box(0,.706,0,2.211,.386,4.764,brocado)
  for(const alto of [.521,.88])m.box(0,alto,0,2.289,.062,4.824,oro)
  m.floor(0,.914,0,1.841,4.518,manto,M.cloth)
  for(const l of [-1,1]){
    m.at(pose(l*1.148,0,0,l*Math.PI*.5),()=>{
      m.quad([2.35,.839,0],[-2.35,.839,0],[-2.35,.911,0],[2.35,.911,0],luz,M.bulbs,[0,0,42,1])
    })
    m.at(pose(0,0,l*2.416,l<0?0:Math.PI),()=>{
      m.quad([1.116,.839,0],[-1.116,.839,0],[-1.116,.911,0],[1.116,.911,0],luz,M.bulbs,[0,0,20,1])
    })
  }
  if(!cerca){
    for(const z of [-1.498,1.498])m.tube([-1.01,.313,z],[1.01,.313,z],.313,.313,noche,M.rubber,8)
    for(const x of [-.97,.97])for(const z of [-2.167,2.167]){
      m.post(x,.907,z,.566,.048,oro,M.plain,5)
      m.post(x,1.473,z,.295,.116,luz,M.light,5)
    }
    if(conRey)tronoLejano(m,paleta)
    else motivos[i](m,false)
    return m
  }
  for(const l of [-1,1]){
    // Guirnaldas de terciopelo y fanales en las cuatro esquinas.
    for(let n=-2;n<=2;n++){
      const z=n*.942
      m.ellipsoid(l*1.111,.711,z,.042,.153,.443,manto,M.cloth,12,5)
      estrella(m,l*1.163,.686,z,.169,l*Math.PI*.5)
    }
    for(const z of [-2.167,2.167]){
      m.post(l*.97,.907,z,.566,.044,oro)
      m.post(l*.97,1.44,z,.055,.132,oro)
      m.post(l*.97,1.495,z,.262,.111,luz,M.light,6,.132)
      m.post(l*.97,1.75,z,.15,.167,oro,M.plain,6,.018)
    }
    for(const z of [-1.44,-.64,.18,1.44])m.post(l*.967,.896,z,.17,.029,oro)
    m.tube([l*.967,1.061,-2.16],[l*.967,1.061,2.16],.029,.029,oro)
    for(const x of [-.856,-.427,0,.427,.856])estrella(m,x,.7,l*2.39,.162,l<0?0:Math.PI)
  }
  if(!conRey){
    motivos[i](m,true)
    return m
  }
  // Arco de estrellas detrás del trono. La altura permite ver al rey bajo el arco.
  const punto=a=>[.927*Math.cos(a),2.662+.949*Math.sin(a),1.789]
  for(const l of [-1,1]){
    m.post(l*.927,.899,1.789,1.798,.068,oro,M.plain,10)
    m.post(l*.927,1.254,1.789,1.298,.075,manto,M.cloth,10)
  }
  for(let n=0;n<18;n++){
    const a=punto(n*Math.PI/18),b=punto((n+1)*Math.PI/18)
    m.tube(a,b,.055,.055,oro,M.plain,7,false)
    if(n%3===0)estrella(m,a[0],a[1],a[2]-.064,.114)
  }
  estrella(m,0,3.719,1.681,.527)
  // Los regalos se apoyan en la cubierta, por delante de las gradas del trono.
  for(const [x,z,s,c] of [[-.574,-1,.58,tunica],[.596,-.754,.458,brocado],[.69,-1.521,.344,manto],
    [.226,-1.148,.32,0xdd382d],[-.676,-1.816,.331,0x126773],[.406,-1.981,.284,tunica],[-.094,-.63,.304,manto]]){
    regalo(m,x,.91,z,s,c)
  }
  m.post(0,.91,-1.925,.518,.049,oro)
  estrella(m,0,1.442,-1.925,.387)
  monarca(m,i,paleta)
  return m
}

export function liberarCarrozas(world){
  if(!world.carrozas)return
  for(const mesh of world.carrozas.partes.values())world.renderer.free(mesh)
  world.carrozas=null
}

// Solo la carroza elegida necesita el detalle del rostro, los radios y el
// saludo. En la vista general se ve el cortejo entero en su versión ligera.
export function dibujarCarrozas(world,lista,j){
  const cache=world.carrozas??={partes:new Map(),dispose:()=>liberarCarrozas(world)}
  const {partes}=cache,{land}=world.city
  const elegida=j.vista===1?-1:j.carroza
  const subir=(clave,crear)=>{
    if(!partes.has(clave))partes.set(clave,uploadCached(world.renderer,crear()))
    return partes.get(clave)
  }
  try{
    if(cache.elegida!==elegida){
      for(const k of ['cerca','saludo'])if(partes.has(k)){
        world.renderer.free(partes.get(k))
        partes.delete(k)
      }
      cache.elegida=elegida
    }
    for(let i=0;i<comitiva.length;i++){
      const d=j.d+(j.carroza-i)*distanciaReyes,{p,yaw}=lugarReyes(j.ruta,d)
      const a=land.height(...offset(p,0,-1.498,yaw)),b=land.height(...offset(p,0,1.498,yaw))
      const base=pose(p[0],(a+b)*.5+.034,p[1],yaw,Math.atan2(a-b,2.996))
      const detalle=i===elegida
      const mesh=subir(detalle?'cerca':i,()=>carroza(i,detalle))
      lista.push({mesh,model:base,cast:detalle})
      if(!detalle)continue
      if(i%2===0){
        const giro=j.quieto?.362:.42+.391*Math.sin(j.t*4.2+i*2.3)
        lista.push({mesh:subir('saludo',()=>saludo(colores[i>>1])),
          model:mulLocal(base,pose(-.493,2.158,.514,0,-.294,giro)),cast:true})
      }
      for(const z of [-1.498,1.498])
        lista.push({mesh:subir('ruedas',ruedas),model:mulLocal(base,pose(0,.313,z,0,-d/.313)),cast:true})
    }
  }catch(error){
    liberarCarrozas(world)
    throw error
  }
}

// Grupos estables en las aceras. No forman parte del tráfico, no alteran las
// colisiones y solo consultan el suelo al entrar en el tramo visible.
export function publicoReyes(people,items,city,camera){
  const j=camera.cabalgata,sector=Math.floor(j.d/12)
  if(j.vista===1)return
  if(j.sector!==sector){
    j.sector=sector
    j.publico=[]
    for(let n=3*sector-7;n<=3*sector+9;n++)for(const lado of [-1,1]){
      const semilla=Math.abs(n*73+lado*17)
      if(semilla%5===0)continue
      const {p,yaw}=lugarReyes(j.ruta,n*4+lado)
      for(const u of [4.1,3.37,4.85]){
        const q=offset(p,lado*u,0,yaw)
        if(city.collision(...q,.41))continue
        const [x,z]=q
        j.publico.push({x,z,y:city.stepAt(x,z)??city.land.height(x,z),yaw:heading(q,p),
          style:1+semilla%9,phase:semilla,gesture:semilla%3===0?1:0})
        break
      }
    }
  }
  people.eye=camera.eye
  for(const p of j.publico){
    const radio=(p.x-camera.eye[0])**2+(p.z-camera.eye[2])**2
    if(radio<2 || radio>23**2)continue
    p.elapsed=j.quieto?0:(j.t+p.phase)%6
    people.draw(items,p,p.style,j.quieto?0:j.t)
  }
}
