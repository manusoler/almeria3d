// Ejecutar con node tools/medir-marcha.mjs. Sólo simula al jugador.
// Añadir --escaleras para medir los tramos largos y los apoyos.
// Usar --mando para el apoyo a paso corto y la transición en cuesta.
// Usar --bordillos para medir la marcha a paso corto sobre un canto.
// Usar --giros para las curvas, los cambios de sentido y la marcha hacia atrás.
// Usar --saltos para saltar tras frenar, repetir el impulso y caer en escaleras.
// Añadir --perfiles a --saltos para comparar cinco escaleras a 30, 60 y 120 fps.
// Un paso de física dura 1/120 s con independencia del dibujo.
import assert from 'node:assert/strict'
import { accelerate,finishStep,posture,stride,takeOff } from '../src/marcha.js'
import { angle,offset,point,pose,TAU } from '../src/math.js'
import { joint } from '../src/transfer.js'

const dt=1/120,fases=64
const sinSonido=()=>{}
const escaleras=process.argv.includes('--escaleras'),fin=escaleras?-6.65:-3
const relieves=[
  ['Rampa',z=>.16*Math.max(0,Math.min(1.7,z))],
  [['Valle','Cresta'],z=>.18*Math.abs(z)],
  ['Bordillo',z=>z>0?.16:0],
  ['Peldaños',z=>.158*Math.min(4,Math.max(0,Math.ceil(z/.34)))],
  ['Resalte',z=>z>0 && z<.25?.075:0]
]

// Dimensiones de un tramo recto sin descansillos ni barandillas. El
// perfil reproduce la altura del suelo a lo largo de la marcha.
const tramos=[
  ['El Puche',.321,6.282/36,18],      // puche-escalera.js
  ['Machado',.322,.157,6],            // escalera-machado.js
  ['Puerto Sur',.314,5.986/34,17],    // puerto-sur-escalera.js
  ['Cortijo',.32,.176,11],            // cortijo-escalera.js
  ['Aljibe',.316,.164,10]             // aljibe.js
].map(([lugar,d,h,n])=>[lugar,z=>h*Math.min(n,Math.max(0,Math.ceil(z/d))),d*n])

const suela=[[-.206,-.071],[-.194,-.08],[-.165,-.086],[-.123,-.087],[-.084,-.087],
  [-.05,-.084],[.021,-.087],[.054,-.087],[.071,-.083],[.079,-.078]]

function llano(speed){
  const n=384,tiempo=2*stride(speed)/speed/n
  const p={style:0,speed,gait:1}
  let min=Infinity,max=-Infinity,pico=0,anterior
  for(let i=0;i<=n;i++){
    p.phase=TAU*i/n
    const {height}=posture(p,i*tiempo)
    min=Math.min(min,height)
    max=Math.max(max,height)
    if(i)pico=Math.max(pico,Math.abs(height-anterior)/tiempo)
    anterior=height
  }
  return {recorrido_mm:Math.round(1000*(max-min)),pico_m_s:+pico.toFixed(2)}
}

function medir(forma,run,signo){
  const suelo=(x,z)=>signo*forma(-z)
  const input={forward:1,right:0,run}
  let max=0,bruscos=0,pasos=0,lecturas=0,tobillo=0,hundido=0
  // Sólo cuentan las consultas de la postura, aparte de la cota ya
  // conocida por el movimiento. La zancada se estabiliza antes del tramo.
  const muestra=(x,z)=>{lecturas++;return suelo(x,z)}
  for(let i=0;i<fases;i++){
    const z=run?8.387:3.825
    const p={x:0,y:suelo(0,z),z,yaw:0,speed:0,phase:TAU*i/fases,gait:0,vx:0,vy:0,vz:0,jump:0}
    let altura
    const anterior=[]
    for(let j=0;j<660;j++){
      const rumbo=accelerate(p,input,0,dt)
      const dx=p.vx*dt,dz=p.vz*dt
      p.x+=dx
      p.z+=dz
      finishStep(p,dt,dx,dz,suelo(p.x,p.z),rumbo,0,false,false,false,false,sinSonido)
      if(p.z>1.3)continue
      if(p.z<fin)break
      const b=posture(p,j*dt,muestra),y=p.y+b.height
      if(escaleras)for(const [lado,f] of b.feet.entries()){
        const nivel=p.y+f.y
        if(altura!=null)tobillo=Math.max(tobillo,Math.abs(nivel-anterior[lado]))
        anterior[lado]=nivel
        const zapato=pose(p.x+f.x,nivel,p.z+f.z,f.yaw,f.pitch,f.roll)
        for(const [z,h] of suela){
          const [u,v,w]=point(zapato,[0,h,z])
          hundido=Math.max(hundido,suelo(u,w)-v)
        }
      }
      if(altura!=null){
        const cambio=Math.abs(y-altura)
        max=Math.max(max,cambio)
        if(cambio>.045)bruscos++
        pasos++
      }
      altura=y
    }
    assert.ok(p.z<fin && Number.isFinite(altura),'El jugador debe completar el tramo')
  }
  assert.ok(Number.isFinite(max))
  const datos={max_mm:Math.round(max*1000),bruscos,pasos,lecturas}
  if(escaleras){
    datos.tobillo_mm=Math.round(tobillo*1000)
    datos.hundido_mm=Math.round(hundido*1000)
  }
  return datos
}

// Se aplica la misma entrada normalizada que en Simulation.updateWalk.
// La posición de la suela se sigue en el mundo, aunque se mueva la cadera.
function palanca(velocidad,pendiente=0,fase=0){
  const llano=pendiente===0
  const p={x:0,z:0,y:0,yaw:0,speed:0,phase:fase,gait:0,vx:0,vy:0,vz:0,jump:0}
  const lento={forward:velocidad/2.08,right:0},andar={forward:1,right:0}
  const suelo=(x,z)=>-z*pendiente
  const huellas=[null,null],anterior=[]
  let deriva=0,apoyos=0,tobillo=0,cadera=0,altura,inicio
  // En llano medimos nueve segundos a ritmo constante. En cuesta
  // damos todo el recorrido de la palanca después de 1,25 s a paso corto.
  const duracion=llano?9:1.28
  for(let i=llano?-240:-150;i<Math.round(duracion/dt);i++){
    const input=llano || i<0?lento:andar
    const rumbo=accelerate(p,input,0,dt)
    const dx=p.vx*dt,dz=p.vz*dt
    p.x+=dx
    p.z+=dz
    finishStep(p,dt,dx,dz,suelo(p.x,p.z),rumbo,0,false,false,false,false,sinSonido)
    if(i< -1)continue
    if(i===-1)inicio=p.phase
    const b=posture(p,i*dt,suelo)
    for(const [j,f] of b.feet.entries()){
      const y=p.y+f.y
      if(i>=0)tobillo=Math.max(tobillo,Math.abs(y-anterior[j]))
      anterior[j]=y
      if(!llano || !f.contact || Math.abs(f.pitch)>.0001){
        huellas[j]=null
        continue
      }
      const x=p.x+f.x,z=p.z+f.z
      if(!huellas[j]){
        huellas[j]=[x,z]
        apoyos++
      }else deriva=Math.max(deriva,Math.hypot(x-huellas[j][0],z-huellas[j][1]))
    }
    const y=p.y+b.height
    if(i>=0)cadera=Math.max(cadera,Math.abs(y-altura))
    altura=y
  }
  assert.ok(Number.isFinite(tobillo+cadera+deriva))
  if(!llano)return {tobillo,cadera}
  return {pasos_s:+((p.phase-inicio)/Math.PI/duracion).toFixed(2),apoyos,deriva_mm:+(1000*deriva).toFixed(2)}
}

function medirPalanca(){
  const filas={},rampas={}
  for(const v of [.105,.15,.25,.33,.45,.51,.74,.96,1.14,2.08])filas[v+' m/s']=palanca(v)
  const n=32
  for(const grado of [-24,-16,-10.1,-6,6,10.1,16,24]){
    let pie=0,tronco=0
    for(let i=0;i<n;i++){
      const {tobillo,cadera}=palanca(.16*2.08,grado/100,TAU*i/n)
      pie=Math.max(pie,tobillo)
      tronco=Math.max(tronco,cadera)
    }
    rampas[grado+' %']={tobillo_mm:+(1000*pie).toFixed(1),cadera_mm:+(1000*tronco).toFixed(1)}
  }
  console.log('En llano · Ritmo medio y distancia máxima a la primera huella con la suela plana')
  console.table(filas)
  console.log('Al acelerar de 0,33 a 2,08 m/s · Máximo cambio vertical por paso de física en',n,'fases')
  console.table(rampas)
}

// Al cambiar de ritmo importan tanto el momento de la pisada como la
// distancia al canto. Medir a partir del cambio, incluidos los dos pies.
function medirBordillos(){
  const ritmos=[.105,.25,.33,.51,.74,.96,1.14]
  const cambios=[[.33,.66],[.66,.33],[.25,1.04],[1.04,.25],[.33,2.08],[2.08,.33],[.33,0],[.74,0],[.51,.91]]
  const resultados={}
  for(const [nombre,escalera,cambia,n] of [
    ['Bordillo',false,false,32],['Cuatro peldaños',true,false,16],['Cambio de ritmo',false,true,16]
  ]){
    const pares=cambia?cambios:ritmos.map(v=>[v,v])
    const final=escalera?-1.72:-.65
    let pasos=0,altos=0,saltos=0,pico=0,cadera=0,lecturas=0,hundido=0,aire=0
    for(const signo of [-1,1])for(const [v,destino] of pares){
      const nivel=z=>.16*signo*(escalera?Math.max(0,Math.min(4,Math.ceil(-z/.325))):Number(z<0))
      const suelo=(x,z)=>{lecturas++;return nivel(z)}
      for(let i=0;i<n;i++)for(let q=0;q<(cambia?7:1);q++){
        const z=(cambia ? .65 : .6)+1.5*v
        const p={x:0,z,y:0,yaw:0,speed:0,phase:TAU*i/n,gait:0,vx:0,vy:0,vz:0,jump:0}
        const palanca={forward:v/2.08,right:0}
        let ultima,trasCambio=0
        const alturas=[]
        for(let j=0;p.z>=final;j++){
          if(j>48/dt)assert.fail('El jugador se ha detenido antes de llegar al canto')
          const cambio=cambia && p.z<=.35-.096*q
          if(cambio){
            if(++trasCambio>1.8/dt)break
            palanca.forward=destino/2.08
          }
          const rumbo=accelerate(p,palanca,0,dt),dx=p.vx*dt,dz=p.vz*dt
          p.x+=dx
          p.z+=dz
          finishStep(p,dt,dx,dz,nivel(p.z),rumbo,0,false,false,false,false,sinSonido)
          if(cambia ? !cambio : p.z>.6)continue
          pasos++
          const cuerpo=posture(p,j*dt,suelo)
          let contacto=false
          for(const [k,f] of cuerpo.feet.entries()){
            const y=p.y+f.y
            if(ultima!=null){
              const d=Math.abs(y-alturas[k])
              pico=Math.max(pico,d)
              if(d>.045)saltos++
            }
            alturas[k]=y
            const m=pose(p.x+f.x,y,p.z+f.z,f.yaw,f.pitch,f.roll)
            for(const [u,h] of suela){
              const [,y,z]=point(m,[0,h,u])
              const dif=nivel(z)-y
              if(dif>-.01)contacto=true
              hundido=Math.max(hundido,dif)
            }
          }
          if(!contacto)aire++
          const y=p.y+cuerpo.height
          if(ultima!=null){
            const d=Math.abs(y-ultima)
            cadera=Math.max(cadera,d)
            if(d>.025)altos++
          }
          ultima=y
        }
        assert.ok(Number.isFinite(ultima))
      }
    }
    const casos=pares.length*n*2*(cambia?7:1)
    resultados[nombre]={casos,pasos,saltos,altos,tobillo_mm:Math.round(1000*pico),cadera_mm:Math.round(1000*cadera),
      hundido_mm:Math.round(1000*hundido),sin_apoyo_pct:+(100*aire/pasos).toFixed(1),consultas:+(lecturas/pasos).toFixed(2)}
  }
  console.log('Palanca y escalones de 16 cm · Saltos de tobillo mayores de 45 mm y cambios de cadera mayores de 25 mm')
  console.log('Sin apoyo si todos los puntos quedan a más de 1 cm del suelo · Consultas al suelo por postura')
  console.table(resultados)
}

// Giro con la palanca, giro de la cámara mientras se mantiene el rumbo
// y desplazamiento en primera persona. Medir cada pie en el mundo.
function medirGiros(){
  const n=12,filas={},suelo=()=>0
  const angulos=[15,45,75,90,120,165,180]
  for(const modo of ['Cambio de rumbo','En curva','Primera persona']){
    const primera=modo==='Primera persona',curva=modo==='En curva'
    for(const v of [.05,.12,.33,.58,.68,1,2]){
      let giro=0,salida=0,rodilla=0,altura=0,apoyo=0,bruscos=0,pasos=0
      for(const grados of angulos)for(let j=0;j<n;j++){
        const p={style:0,x:0,y:0,z:0,yaw:0,speed:0,phase:TAU*j/n,gait:0,vx:0,vy:0,vz:0,jump:0}
        const a=grados*Math.PI/180,k=Math.min(1,v)
        const recto={forward:k,right:0,run:v>1}
        const nuevo={forward:k*Math.cos(a),right:k*Math.sin(a),run:v>1}
        const anterior=[]
        let h
        for(let i=primera?-240:-192;i<=192;i++){
          const input=primera || (i>=0 && !curva)?nuevo:recto
          const dir=curva && i>=0?i*dt*a:0
          const rumbo=accelerate(p,input,dir,dt)
          const dx=p.vx*dt,dz=p.vz*dt
          p.x+=dx
          p.z+=dz
          finishStep(p,dt,dx,dz,0,rumbo,dir,primera,false,false,false,sinSonido)
          if(i< -1)continue
          const b=posture(p,i*dt,suelo)
          if(i>=0)altura=Math.max(altura,Math.abs(b.height-h))
          h=b.height
          for(const [id,f] of b.feet.entries()){
            const yaw=p.yaw+f.yaw
            const [x,z]=offset([p.x,p.z],f.x,f.z,p.yaw)
            const pole=[Math.sin(f.yaw)+(id ? .094 : -.094),0,-Math.cos(f.yaw)]
            const [r]=joint(f.hip,[f.x,f.y,f.z],pole,.451,.445)
            const [rx,rz]=offset([p.x,p.z],r[0],r[2],p.yaw)
            const plana=f.contact && Math.abs(f.pitch)<=.0001
            const tx=x+.196*Math.sin(yaw),tz=z-.196*Math.cos(yaw)
            const prev=anterior[id]
            if(prev){
              const diferencia=Math.abs(angle(yaw-prev.yaw))
              giro=Math.max(giro,diferencia)
              if(diferencia>Math.PI/9)bruscos++
              if(prev.contacto && !f.contact)salida=Math.max(salida,Math.hypot(x-prev.x,f.y-prev.y,z-prev.z))
              if(plana && prev.plana)apoyo=Math.max(apoyo,Math.hypot(tx-prev.tx,tz-prev.tz))
              rodilla=Math.max(rodilla,Math.hypot(rx-prev.rx,r[1]-prev.ry,rz-prev.rz))
            }
            anterior[id]={yaw,x,y:f.y,z,rx,ry:r[1],rz,plana,tx,tz,contacto:f.contact}
          }
          if(i>=0)pasos++
        }
      }
      assert.ok(Number.isFinite(giro+salida+rodilla+altura+apoyo))
      const mm=t=>+(1000*t).toFixed(1)
      filas[modo+(v>1?' · carrera':' · '+v)]={pasos,grados:+(180*giro/Math.PI).toFixed(1),bruscos,
        puntera_mm:mm(apoyo),despegue_mm:mm(salida),rodilla_mm:mm(rodilla),cadera_mm:mm(altura)}
    }
  }
  console.log(angulos.length*n,'recorridos por fila · 1/120 s · Máximos entre pasos de física · Bruscos si el giro supera 20°')
  console.log('Puntera con la suela plana · Tobillo al despegar · Rodilla en el mundo · Altura de la cadera')
  console.table(filas)
}

// Cuatro saltos en llano, dos sobre escaleras y una caída sin impulso. Los
// rumbos de 90°, 120° y 180° mantienen la cámara en primera persona.
function* pruebasSalto(modo,perfiles){
  const escaleras=perfiles?tramos:[[]]
  const sentido=modo==='Subida'?1:modo==='Bajada'?-1:0,saliente=modo==='Saliente'
  const n=perfiles?9:sentido?17:saliente?58:32
  const velocidades=perfiles || sentido ? [1,2] : saliente ? [.16,.5,.8,1,2] : [.16,1,2]
  const direcciones=perfiles?[0,40,90,115,150,180]:saliente?[0,120,180]:[0,90,120,180]
  for(const [,perfil,largo] of escaleras){
    for(const signo of perfiles?[1,-1]:[sentido]){
      for(const v of velocidades)for(const grados of direcciones)for(let j=0;j<n;j++){
        yield {perfil,largo,signo,v,grados,j,n}
      }
    }
  }
}

function medirSaltos(){
  const filas={},quieto={forward:0,right:0},perfiles=process.argv.includes('--perfiles')
  const mm=d=>+(1000*d).toFixed(1)
  const modos=perfiles?[30,60,120]:['En marcha','Frenando','Tras parar','Doble','Subida','Bajada','Saliente']
  for(const modo of modos){
    const saliente=modo==='Saliente',ciclo=perfiles?120/modo:1
    let recorridos=0,pasos=0,apoyos=0,salida=0,altura=0,rodilla=0,espacio=Infinity,inversiones=0,hundimiento=0,lecturas=0,vuelo=0
    for(const {perfil,largo,signo,v,grados,j,n} of pruebasSalto(modo,perfiles)){
      const p={style:0,x:0,y:0,z:0,yaw:0,speed:0,phase:TAU*j/n,gait:0,vx:0,vy:0,vz:0,jump:0}
      const a=grados*Math.PI/180,k=Math.min(1,v),u=Math.sin(a),w=-Math.cos(a)
      const input={forward:-w*k,right:u*k,run:v>1}
      const suelta=modo==='Frenando'?-Math.round(.31*j/n/dt)-1:
        modo==='Tras parar'?-Math.round((.142+.56*j/n)/dt):Infinity
      let inicio=Infinity,antes,nivel
      // Al bajar se parte del rellano. La primera huella aún está a su altura.
      const cima=perfil?.(largo)
      const suelo=perfil?(x,z)=>{
        const d=x*u+z*w-inicio
        return signo>0?perfil(d):perfil(largo-d)-cima
      }:saliente?(x,z)=>x*u+z*w>inicio?-.48:0:
        signo?(x,z)=>.166*signo*Math.max(0,Math.min(11,Math.ceil((x*u+z*w-inicio)/.32))):()=>0
      const terreno=(x,z)=>{lecturas++;return suelo(x,z)}
      const evento=e=>{if(e==='land')apoyos++}
      const ultimo=perfiles?Math.round(1.36/dt):modo==='Doble'?208:152
      for(let i=-196;i<=ultimo;i++){
        // El pie que va a despegar ya ve la escalera en la última zancada.
        // Si el relieve aparece al saltar, se mide un cambio de suelo falso.
        if(i===-24 && (saliente || signo)){
          const origen=p.x*u+p.z*w+p.speed*24*dt
          inicio=origen+(saliente ? .00001 : p.speed*(.442+.385*j/n))
        }
        if(i===0 && !saliente || modo==='Doble' && i===100)assert.ok(takeOff(p,terreno))
        const rumbo=accelerate(p,i>=suelta?quieto:input,0,dt)
        const dx=p.vx*dt,dz=p.vz*dt
        p.x+=dx
        p.z+=dz
        finishStep(p,dt,dx,dz,suelo(p.x,p.z),rumbo,0,grados!==0,false,false,false,evento,terreno)
        if(i< -ciclo || i%ciclo)continue
        const b=posture(p,i*dt,terreno)
        if(antes)altura=Math.max(altura,Math.abs(p.y+b.height-nivel))
        nivel=p.y+b.height
        for(const [id,f] of b.feet.entries()){
          const eje=[Math.sin(f.yaw)+(id ? .094 : -.094),0,-Math.cos(f.yaw)]
          const [r,pie]=joint(f.hip,[f.x,f.y,f.z],eje,.451,.445)
          const [x,z]=offset([p.x,p.z],r[0],r[2],p.yaw)
          f.rodilla=[x,p.y+r[1],z]
          if(!antes)continue
          const anterior=antes.feet[id]
          const [rx,ry,rz]=anterior.rodilla
          rodilla=Math.max(rodilla,Math.hypot(x-rx,p.y+r[1]-ry,z-rz))
          if(i===0)salida=Math.max(salida,Math.hypot(f.x-anterior.x,f.y-anterior.y,f.z-anterior.z))
          espacio=Math.min(espacio,f.hip[1]-pie[1])
          if(f.hip[1]<=pie[1])inversiones++
          if(!signo && !saliente)continue
          const zapato=pose(...pie,f.yaw,f.pitch,f.roll)
          for(const [d,h] of suela){
            const [lx,y,lz]=point(zapato,[0,h,d])
            const [cx,cz]=offset([p.x,p.z],lx,lz,p.yaw)
            const dentro=suelo(cx,cz)-p.y-y
            if(p.airY!=null)vuelo=Math.max(vuelo,dentro)
            else hundimiento=Math.max(hundimiento,dentro)
          }
        }
        antes=b
        if(i>=0)pasos++
      }
      recorridos++
    }
    assert.ok(Number.isFinite(salida+altura+rodilla+espacio+hundimiento+vuelo))
    assert.equal(apoyos,recorridos*(modo==='Doble'?2:1))
    const conRelieve=perfiles || saliente || modo==='Subida' || modo==='Bajada'
    filas[perfiles?modo+' fps':modo]={recorridos,pasos,aterrizajes:apoyos,lecturas,salida_mm:mm(salida),cadera_mm:mm(altura),rodilla_mm:mm(rodilla),
      margen_mm:mm(espacio),inversiones,vuelo_mm:conRelieve?mm(vuelo):'—',suela_mm:conRelieve?mm(hundimiento):'—'}
  }
  console.log(perfiles?'Máximos por imagen a 30, 60 y 120 fps':'Máximos por paso de 1/120 s')
  console.log('Tobillo al despegar respecto al cuerpo · Altura de la cadera y movimiento de la rodilla en el mundo')
  console.log('Lecturas del terreno para animar la pisada · Margen vertical mínimo hasta la cadera · Inversiones si la supera el tobillo')
  console.log('Suela bajo el peldaño en vuelo y tras aterrizar · Una postura por imagen desde la anterior al salto')
  console.table(filas)
}

if(process.argv.includes('--saltos'))medirSaltos()
else if(process.argv.includes('--giros'))medirGiros()
else if(process.argv.includes('--mando'))medirPalanca()
else if(process.argv.includes('--bordillos'))medirBordillos()
else{
  console.log('Movimiento vertical de la cadera en un ciclo completo')
  console.table({Andar:llano(2.08),Correr:llano(5.89)})
  const filas={},perfiles=escaleras?tramos:relieves
  for(const [nombre,forma] of perfiles)for(const correr of [false,true])for(const signo of [1,-1]){
    // El signo invierte el perfil. Un valle invertido ya es una cresta.
    const relieve=Array.isArray(nombre)?nombre[signo>0?0:1]:nombre+(signo>0?' +':' −')
    const caso=relieve+(correr?' · correr':' · andar')
    filas[caso]=medir(forma,correr,signo)
  }
  console.log('Perfil original (+) o invertido (−) · Consultas al suelo desde la postura')
  console.log(fases*Object.keys(filas).length,'pasadas · Máximo en mm por paso de física · Bruscos si superan 45 mm')
  if(escaleras)console.log('Mayor cambio vertical del tobillo y máxima penetración de la suela en mm')
  console.table(filas)
  for(const clave of ['bruscos','pasos','lecturas']){
    console.log(clave,Object.values(filas).reduce((n,f)=>n+f[clave],0))
  }
}
