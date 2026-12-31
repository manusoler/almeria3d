import { edificio } from './edificio-calle.js'
import { contorno, frente } from './levante-arquitectura.js'
import { fincasCentro } from './locales-centro.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { panel } from './viviendas.js'

const salmon=0xdc9473,quemado=0xa96049,aluminio=0xf5eee4,gris=0x46525b

// Cada pareja de portales comparte zócalo. Las cornisas saltan el
// hueco de la escalera y la fábrica continúa por los petos de ladrillo.
function galeria({m,detalle,cristal},u,y,w,k,c){
  const cerrada=k%7<2
  if(!detalle){
    panel(m,u,y+.21,.046,w-.38,2.127,0x485b65,M.window)
    m.box(u,y+.391,.456,w,.896,.954,c,M.buffBrick)
    m.box(u,y+.847,.941,w,.068,.136,aluminio,M.marble)
    return
  }
  cristal(u,y+.076,w-.727,2.271,4,aluminio,cerrada?.878:.068)
  m.box(u,y-.019,.502,w,.166,1.076,0xe3bd98,M.marble)
  m.box(u,y+.436,.956,w,.816,.163,c,M.buffBrick)
  panel(m,u,y+.044,1.051,w,.812,c,M.buffBrick,[0,0,w/3,.274])
  for(const s of [-1,1]){
    m.box(u+s*(w/2-.078),y+.448,.488,.153,.861,.928,c,M.buffBrick)
    if(cerrada)m.box(u+s*(w/2-.06),y+1.692,.47,.12,1.719,.912,aluminio,M.metal)
  }
  m.box(u,y+.87,.952,w,.067,.199,aluminio,M.marble)
  if(!cerrada){
    for(const s of [-1,0,1])m.box(u+s*(w/2-.174),y+.995,.959,.039,.221,.042,gris,M.metal)
    m.box(u,y+1.112,.962,w,.052,.059,gris,M.metal)
  }else if(k%2===0){
    panel(m,u,y+1.854,1.014,w-.236,.657,aluminio,M.shutter)
  }
}

// En torno a los patios de luces quedan bandas de cubierta plana.
// Apoyar las salidas de ventilación en esas bandas, sin tapar los huecos.
function cubierta({m,b,w,h,i,detalle}){
  m.box(0,h+.297,-.091,w,.681,.191,0xebd2b9,M.ashlar)
  m.box(0,h+.659,-.092,w,.079,.26,aluminio,M.marble)
  if(w<9.5)return
  const ancho=b.minHeight?6.967:4.214
  const color=b.cx<2690 && b.cz<306 && [1,5,11].includes(i)?0xe6e1d6:0xd59984
  m.floor(0,h+.028,-ancho/2,w-.659,ancho-.511,color,M.tile)
  const n=Math.max(1,Math.floor(w/9.066))
  for(let j=0;j<n;j++){
    const u=w*((j+.5)/n-.5)
    m.box(u,h+.429,-2.889,.671,.863,.852,0xcfb597,M.ashlar)
    m.box(u,h+.924,-2.889,.893,.141,1.076,aluminio,M.metal)
    if(!detalle || j%2===0)continue
    for(let k=0;k<3;k++){
      const v=-4.064-k*.978
      m.box(u,h+.53,v,1.221,1.089,.823,0xdedbc8,M.metal)
      m.post(u,h+1.069,v,.049,.289,gris,M.metal,8)
    }
  }
  if(w<29 || !b.minHeight)return
  const u=w*.206
  m.box(u,h+.881,-5.535,4.313,1.763,2.748,0xe8c5a3,M.ashlar)
  m.box(u,h+1.781,-5.535,4.671,.151,3.126,0x97918a,M.marble)
}

function pisos(lado,base,c){
  const {m,b,i,h,w,detalle,ventana}=lado
  if(w<2.32 || h-base<2.71)return
  cubierta(lado)
  const n=Math.max(1,Math.round((h-base-.46)/3.016)),al=(h-base-.451)/n
  panel(m,0,base,.011,w,h-base,c,M.buffBrick,[0,0,w/3,(h-base)/3])
  m.box(0,h-.291,.137,w,.171,.577,0xf1dfc8,M.marble)
  const tramo=Math.max(1,Math.round(w/18.38)),an=w/tramo
  for(let k=0;k<tramo;k++){
    const u=(k+.5)*an-w/2
    if(an>10 && detalle)for(const d of [-.235,.235])
      m.box(u+an*d,(h+base)/2,.183,.372,h-base-.184,.376,c,M.buffBrick)
    for(let j=0;j<n;j++){
      const y=base+.093+al*j
      const seed=Math.round(b.cx)+i*13+j*23+k*71
      if(an>10){
        galeria(lado,u,y,Math.min(an*.439,7.194),seed,c)
        for(const s of [-1,1]){
          const x=u+an*.367*s
          ventana(x,y+.859,Math.min(3.091,an*.188),1.346,seed+s*8)
          if(detalle)m.box(x,y+.779,.163,an*.215,.128,.306,0xd59f83,M.marble)
        }
      }else if(an>=4)ventana(u,y+.777,an*.53,1.461,seed)
    }
  }
}

function bajo(lado,tono,placa){
  const {m,w,i,bajo,puerta,calle,cierre,nivel,cristal}=lado
  bajo(3.527,tono,M.granito)
  m.box(0,3.535,.159,w,.217,.43,0xe6d1bc,M.marble)
  const local=lado.b.facades?.get(i)?.[0]
  if(local?.modelo){
    const u=local.u-w/2,y=nivel(u)
    m.at(pose(u,y,0),()=>local.modelo(m,local,local.r-local.l,3.389-y,lado.detalle))
  }
  const pasos=Math.max(1,Math.floor(w/4.031)),an=w/pasos
  for(let j=0;j<pasos;j++){
    const u=-w/2+an*(j+.5)
    if(local?.modelo && j*an<local.r && (j+1)*an>local.l)continue
    if(j===Math.floor(pasos/2))puerta(u,null,2.127,gris)
    else if((i+j)%3===0)cierre(u,an-.76,2.526,0x998e81)
    else cristal(u,nivel(u)+.671,an-.838,1.863,3,gris)
  }
  if(placa)calle(w/2-1.024,2.871,placa)
}

function blanco(q,altura,caras,placa){
  edificio(q,altura,aluminio,caras,lado=>{
    const {w,m,h,b,i,ventana,balcon,cristal}=lado
    if(w<3)return
    m.box(0,h+.19,-.095,w,.444,.222,aluminio,M.plaster)
    bajo(lado,0xa7a4a0,placa)
    const n=Math.round((h-4.1)/3),alto=(h-4.043)/n
    const lamas=Math.max(1,Math.round(w/3.564))
    for(let j=0;j<n;j++){
      const y=3.65+alto*j
      if(j===n-1 || j<2)panel(m,0,y,.031,w,alto,gris,M.plaster)
      if((i===0 || i===16 || i===8) && w>7.5){
        cristal(0,y+.031,w-.672,2.308,lamas+1,gris)
        balcon(0,y+.169,w,1.271,aluminio)
      }else for(let k=0;k<lamas;k++)
        ventana(w*((k+.5)/lamas-.5),y+.288,1.322,2.18,Math.round(b.cz)*5+j*7+k*19,gris)
      m.box(0,y-.027,.119,w,.169,.368,aluminio,M.marble)
    }
  })
}

// En el plano local algunos bloques son hileras de casas. Mantener
// los solares, adaptar la altura y dejar el paso junto a la esquina.
function* local(f){
  const casas=[
    [2562.709,206.962],[2577.629,214.461],[2593.955,216.596],[2609.664,221.088],
    [2669.102,239.79],[2668.465,256.948],[2669.936,274.243],
    [2668.32,291.336],[2667.8,308.501],[2665.339,325.538],
    [2727.63,266.006],[2726.35,282.606],[2727.631,299.303],[2726.511,315.909],[2726.778,332.568],
    [2693.31,338.606],[2712.055,340.854],[2672.124,365.041],[2690.655,369.807],[2709.404,372.009],
    [2660.868,378.935],[2661.314,397.296],[2656.727,415.194],[2657.753,433.608],
    [2725.313,383.094],[2722.91,400.16],[2720.135,417.207],[2721.037,434.438]
  ]
  for(const [x,z] of casas){
    const q=f(x,z)
    if(!q || q.facades?.size)continue
    // En los testeros de las hileras sólo se ve la fachada libre.
    const lados=(z<224 || z>333 && z<375)?[3]:[1,3]
    if(z<242 || z>325 && z<387 || z>432)lados.push(0,2)
    edificio(q,25.371,salmon,lados,lado=>{
      bajo(lado,0xc3a18a)
      pisos(lado,3.65,salmon)
    })
    yield
  }
  for(const [x,z] of [[2751.373,384.397],[2751.628,401.596],[2751.975,418.799],[2750.014,435.886]])
    blanco(f(x,z),25.371,[0,3],z>435?'ÁRBOL DEL AMOR':'')
  const esquina=f(2744.864,463.631)
  if(!esquina || esquina.facades?.size)return
  edificio(esquina,22.435,aluminio,[2,3],lado=>{
    bajo(lado,0xaaa79c,'C. GOLETA')
    pisos(lado,3.65,0xe5e4d7)
  },[2,3.139])
}

export function* bloquesGoleta(city){
  const f=fincasCentro(city)
  if(!city.survey){yield* local(f);return}
  // Los comercios de Acebo, Árbol de la Seda y Árbol del Amor
  // conservan sus bajos originales. Sólo sustituir el volumen alto.
  for(const [x,z] of [[2572.88,270.43],[2676.7,300.34],[2744.69,316.11],[2650.98,415.01],[2718.88,430.88]]){
    const b=f(x,z)
    if(!b?.minHeight || b.facades?.size)continue
    const p=contorno(b),caras=p.map((_,i)=>i).filter(i=>frente(p,i).w>5)
    const color=x<2600?0xe1a27d:z<350?salmon:0xd98b69
    edificio(b,b.height,color,caras,lado=>pisos(lado,b.minHeight,color))
    yield
  }
  for(const [x,z,i] of [[2649.105,414.005,3],[2716.595,431.035,2]]){
    const b=f(x,z)
    if(!b?.plinth || b.facades?.size)continue
    edificio(b,b.height,quemado,[0,1,2,3],lado=>bajo(lado,0xbe9d82,lado.i===i?'GALÁN DE NOCHE':''))
  }
  yield
  blanco(f(2769.1,460.9),25.491,[7,8,9,11])
  blanco(f(2757.9,466.7),22.494,[1])
  blanco(f(2765.2,478.3),25.302,[1,3,5,6,16,17],'ÁRBOL DEL AMOR')
}
