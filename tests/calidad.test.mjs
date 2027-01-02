import test from 'node:test'
import assert from 'node:assert/strict'
import { AdaptiveQuality, resizeCanvas, surfacePlan } from '../src/calidad.js'
import { FramePacer } from '../src/ritmo.js'

// Suministrar intervalos ya presentados, incluido el tiempo del limitador.
function play(q,seconds,fps,{limit=30,work=.005,loading=false,driving=false}={}){
  const changes=[]
  for(let i=0;i<Math.round(seconds*fps);i++){
    if(q.sample(1/fps,work,limit,loading,driving))changes.push([q.level,q.scale])
  }
  return changes
}

test('Un parón aislado por tramo no equivale a varios segundos lentos',()=>{
  const q=new AdaptiveQuality(2)
  for(let i=0;i<10;i++){
    assert.deepEqual(play(q,1,48,{limit:60}),[])
    assert.equal(q.sample(1.1,1,60,false),false)
  }
  assert.deepEqual(play(q,3.8,20),[])
  assert.deepEqual(play(q,.5,20),[[1,1]])
  assert.deepEqual(play(q,4.2,20),[[0,1]])
})

test('Si ya pasó el atasco, el promedio de los segundos anteriores no quita otro nivel',()=>{
  const q=new AdaptiveQuality(2)
  assert.deepEqual(play(q,4,10),[[1,1]])
  assert.deepEqual(play(q,3,10),[])
  assert.deepEqual(play(q,10,30),[])
  assert.deepEqual(play(q,4,30),[[2,1]])
})

test('Un vaivén sostenido entre 10 y 30 fps no se confunde con salir del atasco',()=>{
  const q=new AdaptiveQuality(1)
  for(let i=0;i<3;i++){
    play(q,1,10)
    play(q,1,30)
  }
  assert.equal(q.level,0)
})

test('El reposo y las llegadas con calles pendientes cortan las rachas',()=>{
  const q=new AdaptiveQuality(1)
  play(q,2.4,10)
  q.reset()
  assert.deepEqual(play(q,2.2,10),[])
  assert.deepEqual(play(q,7,9,{loading:true}),[])
  assert.deepEqual(play(q,2.2,10),[])
  assert.deepEqual(play(q,2.2,10),[[0,1]])
  play(q,10,30)
  q.reset()
  assert.deepEqual(play(q,8,30),[])
  assert.deepEqual(play(q,20,30,{loading:true}),[])
  assert.deepEqual(play(q,10,30),[])
  assert.deepEqual(play(q,3,30),[[1,1]])
})

test('Preparar calles a ratos no oculta que el resto del recorrido también va lento',()=>{
  const q=new AdaptiveQuality(1)
  // Uno de cada tres dibujos deja trabajo del barrio para el siguiente.
  for(let i=0;i<70;i++)q.sample(.1,.06,30,i%3===0)
  assert.equal(q.level,0)
  for(let i=0;i<900;i++)q.sample(1/30,.005,30,i%3===0)
  assert.equal(q.level,0)
})

test('El dibujo por software protege antes los fotogramas de Equilibrado y conserva la resolución de Fluido',()=>{
  const q=new AdaptiveQuality(1,true)
  assert.deepEqual(play(q,15,20),[[0,1]])
  assert.deepEqual(play(q,15,16),[])
  assert.deepEqual(play(q,4.5,12),[[0,.85]])
})

test('El redondeo de los intervalos no reduce la imagen justo en el límite',()=>{
  for(const [fps,limit,cpu] of [[24,30,true],[24,30,false],[42,60,false],[42,Infinity,false]]){
    const q=new AdaptiveQuality(1,cpu)
    assert.deepEqual(play(q,60,fps,{limit}),[])
    assert.deepEqual(play(q,5,fps-1,{limit}),[[0,1]])
  }
  // En Fluido la resolución solo se reduce por debajo de 28 fps.
  for(const limit of [60,Infinity]){
    const q=new AdaptiveQuality(0)
    assert.deepEqual(play(q,60,28,{limit}),[])
    assert.deepEqual(play(q,5,27,{limit}),[[0,.85]])
  }
})

test('Por encima de Fluido, Automático baja si no llega a 42 fps y no vuelve a subir a un ritmo que lo haría bajar',()=>{
  // Alto a 38 fps con el límite en 60: antes se quedaba ahí.
  const q=new AdaptiveQuality(2)
  assert.deepEqual(play(q,6,38,{limit:60}),[[1,1]])
  // En Equilibrado va a 46: se queda, y no prueba a subir sin margen.
  assert.deepEqual(play(q,120,46,{limit:60,work:.004}),[])
  // Con margen prueba Alto; si allí vuelve a 43 fps, regresa y espera.
  assert.deepEqual(play(q,13,60,{limit:60,work:.004}),[[2,1]])
  assert.deepEqual(play(q,5,43,{limit:60,work:.004}),[[1,1]])
  assert.deepEqual(play(q,25,60,{limit:60,work:.004}),[])
  // Con el límite en 30 no cambia nada: 26 fps siguen bastando.
  const lento=new AdaptiveQuality(2)
  assert.deepEqual(play(lento,60,26,{limit:30}),[])
})

test('En una pantalla táctil solo se recupera la resolución, sin pasar de Fluido',()=>{
  const q=new AdaptiveQuality(0)
  assert.deepEqual(play(q,40,10),[[0,.85],[0,.85**2],[0,.85**3]])
  assert.deepEqual(play(q,10,30),[])
  assert.deepEqual(play(q,60,30),[[0,.85**2],[0,.85],[0,1]])
  assert.equal(q.reduced,false)
})

test('En táctil con ritmo de sobra se amplía solo la resolución y se devuelve si el ritmo cae',()=>{
  const q=new AdaptiveQuality(0,false,1)
  // Seis tramos con margen: sube un paso de nitidez sin cambiar de perfil.
  assert.deepEqual(play(q,13,60,{limit:60,work:.004}),[[0,1]])
  assert.equal(q.sharper,1)
  assert.equal(q.reduced,false)
  // A 60 fps se queda. Si cae por debajo de 42, vuelve y espera.
  assert.deepEqual(play(q,20,60,{limit:60,work:.004}),[])
  assert.deepEqual(play(q,7,38,{limit:60,work:.004}),[[0,1]])
  assert.equal(q.sharper,0)
  // Sin margen de trabajo no se intenta.
  const justo=new AdaptiveQuality(0,false,1)
  assert.deepEqual(play(justo,40,60,{limit:60,work:.009}),[])
  // Con el límite en 30 tampoco: no se puede saber si sobra ritmo.
  const ahorro=new AdaptiveQuality(0,false,1)
  assert.deepEqual(play(ahorro,40,30,{limit:30,work:.004}),[])
  // Sin el permiso, como en Estable o por software, nada cambia.
  const fijo=new AdaptiveQuality(0)
  assert.deepEqual(play(fijo,40,60,{limit:60,work:.004}),[])
})

test('Alcanzar el límite ocupado todo el fotograma no basta para subir',()=>{
  const q=new AdaptiveQuality(2)
  play(q,10,10)
  assert.deepEqual(play(q,20,30,{work:.031}),[])
  assert.deepEqual(play(q,20,26),[])
  assert.deepEqual(play(q,20,30,{limit:60}),[])
  assert.deepEqual(play(q,20,60,{limit:60,work:.015}),[])
  assert.deepEqual(play(q,45,60,{limit:60}),[[1,1],[2,1]])
})

test('Una subida que pierde el ritmo se deshace y los reintentos se espacian',()=>{
  const q=new AdaptiveQuality(1)
  play(q,5,10)
  assert.deepEqual(play(q,13,30),[[1,1]])
  for(const delay of [60,120,240,240]){
    assert.deepEqual(play(q,2.5,25),[[0,1]])
    q.reset()
    assert.deepEqual(play(q,delay-5,30),[])
    assert.deepEqual(play(q,7,30),[[1,1]])
  }
  // Una subida que se sostiene borra los fallos anteriores. Tras cambiar
  // de escena y volver a fallar, el primer reintento tarda un minuto.
  play(q,7,30)
  q.reset()
  assert.deepEqual(play(q,5,10),[[0,1]])
  assert.deepEqual(play(q,13,30),[[1,1]])
  assert.deepEqual(play(q,2.5,25),[[0,1]])
  q.reset()
  assert.deepEqual(play(q,55,30),[])
  assert.deepEqual(play(q,7,30),[[1,1]])
})

test('Una pausa aislada del navegador no deshace la subida aunque coincida con su comprobación',()=>{
  const q=new AdaptiveQuality(0)
  play(q,4,10)
  assert.deepEqual(play(q,12,30),[[0,1]])
  assert.equal(q.sample(.32,.008,30,false),false)
  assert.deepEqual(play(q,7,30),[])
  assert.equal(q.reduced,false)
})

test('Esperar para reintentar un perfil no impide recuperar antes la resolución de Fluido',()=>{
  const q=new AdaptiveQuality(1)
  play(q,4,10)
  play(q,12,30)
  assert.deepEqual(play(q,2.2,25),[[0,1]])
  assert.deepEqual(play(q,4.2,10),[[0,.85]])
  assert.deepEqual(play(q,35,30),[[0,1]])
})

test('El limitador de ahorro y las pantallas de alta frecuencia permiten recuperar el detalle',()=>{
  for(const hz of [60,75,90,120,144,165]){
    for(const mode of ['eco','auto','60','free']){
      const q=new AdaptiveQuality(1),pace=new FramePacer()
      assert.deepEqual(play(q,4,10),[[0,1]])
      let previous=0
      const changes=[]
      for(let i=0;i<24*hz;i++){
        const now=i*1000/hz
        if(!pace.due(now,mode,true))continue
        if(now && q.sample((now-previous)/1000,.004,pace.limit,false))changes.push(now)
        previous=now
      }
      assert.equal(changes.length,1,mode+' a '+hz+' Hz')
      assert.ok(changes[0]>=11990 && changes[0]<12600,mode+' a '+hz+' Hz, '+changes[0]+' ms')
      assert.equal(q.level,1)
    }
  }
})

test('Estable comparte los niveles bajos de Automático y mantiene el margen al mejorar el ritmo',()=>{
  const q=new AdaptiveQuality(-1)
  assert.equal(q.level,0)
  assert.equal(q.scale,.85)
  assert.deepEqual(play(q,40,10),[[0,.85**2],[0,.85**3]])
  assert.deepEqual(play(q,60,30),[[0,.85**2],[0,.85]])
  assert.equal(q.reduced,false)
})

test('Decidir la resolución del atlas respeta los perfiles, las capacidades y los enlaces existentes',()=>{
  const plan=(quality,query='',gl=true,level=2,memory)=>surfacePlan(quality,new URLSearchParams(query),gl,level,memory)
  assert.deepEqual(plan('stable'),{light:true,normal:512,size:256})
  assert.equal(plan('stable','',false).size,256)
  assert.equal(plan('0').size,512)
  assert.equal(plan('0','hd').size,1024)
  assert.equal(plan('1','ligero').size,512)
  assert.equal(plan('3','ligero').size,512)
  assert.equal(plan('auto','',true,1,4).size,512)
  assert.equal(plan('auto','',true,1,8).size,1024)
  assert.equal(plan('auto','',true,0).size,512)
  assert.equal(plan('auto','',false).size,512)
  assert.equal(plan('auto','hd',true,0).size,1024)
})

test('Al girar la pantalla se acorta el lado que disminuye antes de ampliar el otro',()=>{
  const sizes=[]
  const canvas=new Proxy({width:1356,height:627},{
    set(c,k,v){c[k]=v;sizes.push([c.width,c.height]);return true}
  })
  resizeCanvas(canvas,627,1356)
  resizeCanvas(canvas,1356,627)
  resizeCanvas(canvas,1356,627)
  assert.deepEqual(sizes,[[627,627],[627,1356],[627,627],[1356,627]])
  resizeCanvas(canvas,1356,604)
  assert.equal(sizes.length,5)
})

test('Seguir cargando calles mientras se conduce permite bajar ante lentitud sostenida',()=>{
  const moving={loading:true,driving:true}
  const q=new AdaptiveQuality(1)
  assert.deepEqual(play(q,3,12,moving),[])
  assert.deepEqual(play(q,2,12,moving),[[0,1]])
  assert.deepEqual(play(q,5,12,moving),[[0,.85]])
  assert.deepEqual(play(q,18,30,moving),[])
  assert.equal(q.step,-1)
  assert.ok(play(q,16,30).length)
  assert.equal(q.level,0)
  assert.equal(q.scale,1)
})

test('Un traslado, una calle breve o un coche parado no bastan para reducir la calidad',()=>{
  const q=new AdaptiveQuality(0)
  assert.deepEqual(play(q,3,10,{loading:true,driving:true}),[])
  assert.deepEqual(play(q,12,10,{loading:true}),[])
  assert.deepEqual(play(q,3,10,{loading:true,driving:true}),[])
  assert.deepEqual(play(q,6,30,{loading:true,driving:true}),[])
  assert.equal(q.scale,1)
})

test('El trabajo de preparar calles a 26 FPS no reduce la resolución ni la distancia de la vista',()=>{
  const moving={loading:true,driving:true,limit:60}
  for(const initial of [0,1,2]){
    const q=new AdaptiveQuality(initial)
    assert.deepEqual(play(q,15,26,moving),[])
    assert.equal(q.step,initial)
  }
  const q=new AdaptiveQuality(1)
  assert.deepEqual(play(q,6,20,moving),[[0,1]])
  q.reset()
  assert.deepEqual(play(q,15,17,moving),[])
  q.reset()
  assert.deepEqual(play(q,5,12,moving),[[0,.85]])
  q.reset()
  assert.deepEqual(play(q,10,15,moving),[])
  q.reset()
  assert.deepEqual(play(q,5,26,{limit:60}),[[0,.85**2]])
})
