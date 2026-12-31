import assert from 'node:assert/strict'
import { activityEntry } from '../src/actividades.js'
import { drawBuilding } from '../src/buildings.js'
import { carCollision } from '../src/driving.js'
import { along, distance } from '../src/math.js'
import { Mesh, STRIDE } from '../src/mesh.js'
import { Simulation } from '../src/simulation.js'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Casco histórico',ruta='PaseoSereno',fin='FloresEncuentro'
const vistas=['BajadaCruces','CasasDelCuarenta','AzoteasCruces','PuertaVentana',
  'HaciaReducto','EsquinaSereno','CallejonSereno','PatiosSereno','CasaSalmon','ArcoSereno','RombosSereno',fin]

export function checkSereno(check,city,plan){
  const titulo=plan+' · Del pasaje a la calle del Encuentro · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva la vista de la Almedina',()=>{
      assert.ok(city.vistasBarrio.get(barrio).get('Almedina'))
      assert.ok(!activityEntry(new Simulation(city),ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:98,cruces:['Calle Cruces Bajas','Calle Sereno'],fin,vistas})
  const grupo=city.vistasBarrio.get(barrio)
  check(titulo+'El paseo arranca al final de Cruces Bajas y reconoce las dos aceras',()=>{
    assert.ok(distance(grupo.get(vistas[0]).access,grupo.get('PasoSantaMaria').access)<.001)
    for(const [key,n] of [['AzoteasCruces',44],['PuertaVentana',52],['CasaSalmon',10],['ArcoSereno',12],['RombosSereno',14]]){
      const calle=n<20?'Calle Sereno':'Calle Cruces Bajas'
      const t=city.frontage.find(t=>t.number===String(n)&&t.street===calle&&t.arrival)
      assert.equal(t?.arrival.access,grupo.get(key).access,key)
      assert.ok(distance(t.wall,t.arrival.access)<(n<20?6.1:9.6),n)
      if(n===14)assert.ok(distance(t.wall,[-758.87,-17.704])<.025)
    }
  })
  check(titulo+'La reserva del castillo deja sitio a las casas de los dos lados de Encuentro',()=>{
    const vecinos=city.buildings.filter(b=>b.cx> -862 && b.cx< -687 && b.cz> -44 && b.cz<2)
    assert.ok(vecinos.length>=70)
    for(const b of vecinos)assert.ok(!b.passages && b.levels,b.cx+' '+b.cz)
    assert.ok(vecinos.filter(b=>b.modelo).length>=17)
    for(const [x,z] of [[-719.83,-6.86],[-752.86,-14.395],[-752.365,-17.93],[-752.01,-21.35],[-767.512,-13.44]]){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.09)
      assert.ok(b?.modelo && city.collision(x,z,.174),x)
      for(const d of [false,true]){
        const m=new Mesh()
        drawBuilding(m,b,city,d)
        assert.ok(m.count/3>62 && m.count/3<9200,x)
        for(let i=0;i<m.n;i++){
          const k=i*STRIDE/4,f=m.floats
          assert.ok(Number.isFinite(f[k]+f[k+1]+f[k+2]),x)
        }
      }
    }
  })
  check(titulo+'El paso se estrecha entre las puertas, sin cortar el giro ni las bocacalles',()=>{
    const tramos=city.net.edges.filter(e=>e.road.sereno)
    assert.ok(tramos.length>=10)
    for(const e of tramos)for(let d=0;d<e.len;d+=.143)
      assert.ok(!carCollision(city,...along(e.a,e.b,d/e.len),e.yaw),e.road.name+' '+e.a+' '+d)
  })
}
