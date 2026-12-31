import assert from 'node:assert/strict'
import { activityEntry } from '../src/actividades.js'
import { drawBuilding } from '../src/buildings.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { enSeneca as p } from '../src/paseo-seneca.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Centro',fin='PuertaRock',ruta='PaseoSeneca'
const vistas=['MasnouReal','TabernaBuena','SenecaReal','AzulejosBuena','Kutre','MiradorKutre','Psychedelic','Guitarras',fin]

export function checkSeneca(check,city,plan){
  const titulo=plan+' · Pubs de Séneca · '
  if(!city.survey){
    check(titulo+'El plano propio sigue enlazando con el teatro',()=>{
      const s=new Simulation(city)
      assert.ok(activityEntry(s,'PaseoClasica') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:53,cruces:['Calle Murillo','Calle Real','Calle Séneca'],fin,vistas})
  check(titulo+'De los soportales a la taberna y a los pubs, con vuelta por los impares',()=>{
    const s=new Simulation(city)
    paso(city,p(9.84,2),p(24.227,1.963),true)
    assert.ok(s.visit(districtEntry(barrio,'Vhada'),false))
    for(const key of ['TabernaBuena',fin,'Kutre','Guitarras','Porron','EvaTrajano']){
      s.target(districtEntry(barrio,key))
      assert.ok(s.route?.guidedWalk,key)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      follow(s,points.slice(1))
      assert.ok(distance(at(s.player),points.at(-1))<.17,key)
    }
  })
  check(titulo+'La antigua La Mala se recupera en el 69 de Real, junto a los dos pubs',()=>{
    const p=[-143.51,247.58]
    for(const [key,nombre,portal] of [['Kutre','Kutre Pub','11'],['Psychedelic','Psychedelic Rock Bar','7'],
      ['TabernaBuena','Taberna La Buena','69'],['TabernaBuena','La Mala','69']]){
      const v=city.vistasBarrio.get(barrio).get(key),t=addressEntry(city,nombre,p)?.premise
      assert.equal(t?.arrival?.access,v.access,nombre)
      assert.equal(t.number,portal,nombre)
      assert.equal(t.street,portal==='69'?'Calle Real':'Calle Séneca')
      assert.equal(savedPremise(city,{p:nombre==='La Mala'?p:t.wall,name:nombre})?.access,v.access,key)
    }
  })
  check(titulo+'La esquina y los dos pubs conservan los letreros en ambas mallas',()=>{
    for(const [x,z,i] of [[-145.555,252.985,0],[-135.82,256.61,5],[-124.53,262.09,10]]){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.013)
      assert.equal(typeof b?.frentesCentro?.[i],'function',x+' '+i)
      for(const d of [false,true]){
        const m=new Mesh()
        drawBuilding(m,b,city,d)
        let cartel=0
        for(let j=0;j<m.n;j++){
          const k=j*STRIDE/4,f=m.floats
          assert.ok(Number.isFinite(f[k]+f[k+1]+f[k+2]),x)
          if(m.bytes[j*STRIDE+15]===M.backlit)cartel++
        }
        assert.ok(cartel>30 && m.count/3<14000,x+' '+m.count/3)
      }
    }
  })
}
