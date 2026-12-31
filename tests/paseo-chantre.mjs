import assert from 'node:assert/strict'
import { activityEntry } from '../src/actividades.js'
import { drawBuilding } from '../src/buildings.js'
import { distance } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Casco histórico',ruta='PaseoChantre',fin='CimaClarin'
const vistas=['SanJuanChantre','EsquinaChantre','AleroChantre','PortonGrana','MiradorRojo','Marimar',
  'AzoteaChantre','PuertaMostaza','VentanasChantre','BajoClarin',fin]
const cruces=['Calle San Juan','Calle Chantre','Calle Clarín']

export function checkChantre(check,city,plan){
  const titulo=plan+' · Del portón de San Juan a la escalera de Clarín · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva la entrada de la iglesia',()=>{
      assert.ok(city.vistasBarrio.get(barrio).get('Almedina'))
      assert.ok(!activityEntry(new Simulation(city),ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:195,cruces,fin,vistas})
  const grupo=city.vistasBarrio.get(barrio)
  check(titulo+'La puerta y el pie de la escalera coinciden con las visitas anteriores',()=>{
    for(const [a,b] of [['SanJuanChantre','Almedina'],['BajoClarin','Clarin']]){
      assert.ok(distance(grupo.get(a).access,grupo.get(b).access)<.008)
    }
    const abajo=walkLevel(city,...grupo.get('Clarin').access)
    const arriba=walkLevel(city,...grupo.get(fin).access)
    assert.ok(arriba-abajo>6.1 && arriba-abajo<6.56)
  })
  check(titulo+'Las puertas de las dos aceras comparten orientación con sus fichas',()=>{
    for(const [k,n] of [['AleroChantre',54],['PortonGrana',48],['MiradorRojo',44],['Marimar',42],
       ['AzoteaChantre',40],['PuertaMostaza',39],['VentanasChantre',29]]){
      const f=city.frontage.find(v=>v.street==='Calle Chantre' && v.number===String(n)&&v.arrival)
      const v=grupo.get(k)
      assert.ok(f && v && v.access===f.arrival.access && f.arrival.face===f.face,k)
      if(n===42)assert.ok(f.nombres.includes('Supermercado Marimar'))
    }
  })
  check(titulo+'Las casas bajas y el mirador conservan sus huecos en las dos distancias',()=>{
    for(const [x,z,pisos]of [[-686.075,41.67,1],[-677.455,60.525,1],[-670.18,43.89,1],
      [-658.935,45.28,2],[-656.025,45.49,2],[-651.45,46.765,1],[-654.39,65.29,1]]){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.1)
      assert.ok(b?.modelo && b.levels===pisos,x)
      let lejos
      for(const d of [false,true]){
        const m=new Mesh()
        drawBuilding(m,b,city,d)
        let hueco=false
        for(let j=0;j<m.n;j++){
          const k=j*STRIDE/4,f=m.floats
          assert.ok(Number.isFinite(f[k]+f[k+1]+f[k+2]),x)
          hueco||=m.bytes[j*STRIDE+15]===M.window
        }
        assert.ok(hueco && m.count/3<4500,x+' '+m.count/3)
        if(d)assert.ok(m.count>lejos,x)
        else lejos=m.count
      }
    }
  })
}
