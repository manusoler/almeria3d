import assert from 'node:assert/strict'
import { along, distance, offset } from '../src/math.js'
import { district } from '../src/almeria.js'
import { drawBuilding } from '../src/buildings.js'
import * as escaparates from '../src/comercios-norte-escaparates.js'
import { Mesh } from '../src/mesh.js'
import { districtCorners, districtEntry } from '../src/rincones.js'
import { Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { shop } from '../src/tiendas.js'
import { accesoNorte } from './norte-equipamientos.mjs'
import { checkEdificiosComerciales } from './edificios-comerciales.mjs'

function niveles(dibuja,nombre,tienda=false){
  const m=new Mesh(256)
  let anterior=0
  for(const detalle of [false,true]){
    m.clear()
    dibuja(m,detalle)
    assert.ok(m.n>anterior,nombre)
    for(let i=0;i<m.n;i++){
      const k=i*7,x=m.floats[k],y=m.floats[k+1],z=m.floats[k+2]
      assert.ok(Number.isFinite(x+y+z),nombre)
      if(tienda && y<1.977)assert.ok(z<.556,nombre)
    }
    anterior=m.n
  }
}

export function checkComerciosNorte(check,city,world,plan){
  checkEdificiosComerciales(check,city,world,plan)
  check(plan+' · El circuito de educación vial tiene calzada propia y acceso desde la acera',()=>{
    const {points,ancho,ramales,stops,access}=city.parqueTrafico
    assert.deepEqual(points[0],points.at(-1))
    assert.ok(distance(points[0],points[1])>6 && ancho>=2.9)
    assert.ok(distance(access,points[0])>ancho/2 && distance(access,points[0])<3)
    assert.equal(district(...access),'Regiones Devastadas')
    assert.ok(!city.collision(...access,.44))
    assert.equal(stops.length,2)
    for(const p of stops){
      assert.ok(points.includes(p)||points.some(q=>distance(q,p)<.01))
      assert.ok(city.streetProps.some(o=>o.sign==='stop' && distance(p,[o.x,o.z])<ancho*.5+.5))
    }
    for(const linea of [points,...ramales,[access,points[0]]])for(let i=1;i<linea.length;i++){
      const a=linea[i-1],b=linea[i],angulo=Math.atan2(b[1]-a[1],b[0]-a[0])
      const n=Math.ceil(distance(a,b)/.178)
      let anterior=walkLevel(city,...a)
      for(let j=0;j<=n;j++){
        const p=along(a,b,j/n),nivel=walkLevel(city,...p)
        assert.ok(Math.abs(nivel-anterior)<.093,p.join())
        assert.ok(!city.net.surface(...p,.163,true),p.join())
        for(const lado of [-1,0,1]){
          const q=offset(p,0,lado*(ancho/2-.399),angulo)
          assert.ok(!city.collision(...q,.391),q.join())
        }
        anterior=nivel
      }
    }
  })
  check(plan+' · El GPS enlaza comercios, juegos y el jardín de La Esperanza con la calle',()=>{
    const sim=new Simulation(city),vistas=districtCorners(city)
    const barrios={'Regiones Devastadas':['SolRonda','PerezGaldos','ParqueTrafico'],
      'Nueva Andalucía':['MusicaAsensio','Floristeria'],'Los Molinos':['Cauce','Bodega','VictorHugo'],
      'La Loma':['FelipeII','VelasFelipe'],'Los Ángeles':['Espana','Bedar'],
      'El Quemadero':city.survey?['LaEsperanza','JuanaInes']:['LaEsperanza']}
    for(const [barrio,claves] of Object.entries(barrios))for(const key of claves){
      const vista=vistas.find(v=>v.name===barrio && v.key===key)
      assert.ok(vista,key)
      assert.equal(district(...vista.access),barrio,key)
      accesoNorte(sim,vista)
    }
  })
  check(plan+' · Los dieciséis escaparates del norte y los del centro conservan sus referencias y los dos niveles de detalle',()=>{
    const modelos=new Set(Object.values(escaparates)),tiendas=[],centro=[]
    const calles=['Calle Javier Sanz','Calle Rambla Obispo Orberá','Calle Navarro Rodrigo']
    for(const b of city.buildings)if(b.facades){
      for(const fila of b.facades.values())for(const t of fila)if(modelos.has(t.modelo)){
        if(calles.includes(t.street))centro.push(t)
        else tiendas.push(t)
      }
    }
    assert.equal(tiendas.length,16)
    assert.deepEqual(centro.map(t=>t.title).sort(),city.survey?['ALGO','Barista38','Luis Gázquez','VeraCruz']:[])
    const bodega=tiendas.find(t=>t.modelo===escaparates.bodega)
    assert.equal(bodega?.title,'Bodega Gálvez')
    if(city.survey)assert.match(bodega.aliases,/Gávez/)
    for(const t of [...tiendas,...centro]){
      if(city.survey)assert.equal(city.frontage[t.id],t,t.title)
      else assert.ok(t.id==null && !city.frontage.includes(t),t.title)
      niveles((m,detalle)=>shop(m,t,t.r-t.l,3.664,detalle),t.title,true)
    }
  })
  check(plan+' · El hotel, las naves y las casas escalonadas mantienen la huella y dos niveles de detalle',()=>{
    const obras=city.survey?[[1016.17,-431.31],[1342.6,-619.3],[273.65,-1187.53],[-415.91,-888.23]]:
      [[1013.4,-416.03],[-363.4,-852.97]]
    const casas=city.buildings.filter(b=>b.type==='terrace' && b.modelo && Math.hypot(b.cx+333,b.cz+917)<38)
    assert.equal(casas.length,city.survey?14:0)
    for(const [x,z] of obras){
      const b=[...city.blocks.near(x,z,1)].find(b=>Math.hypot(b.cx-x,b.cz-z)<.024)
      assert.ok(b?.modelo,[x,z].join())
      casas.push(b)
    }
    for(const b of casas){
      const puntos=b.points.map(p=>[...p])
      niveles((m,detalle)=>drawBuilding(m,b,city,detalle),b.name||[b.cx,b.cz].join())
      assert.deepEqual(b.points,puntos)
    }
  })
  check(plan+' · Bédar y Víctor Hugo ofrecen dos asientos y Felipe II conserva el acceso de La Loma',()=>{
    const sim=new Simulation(city)
    for(const [nombre,vista,parque] of [['Los Ángeles','Bedar','Bédar'],['Los Molinos','VictorHugo','la plaza Víctor Hugo'],
      ['La Loma','VelasFelipe']]){
      const {access}=city.vistasBarrio.get(nombre).get(vista)
      const asientos=city.swings.filter(o=>o.swingHeight && distance(access,[o.x,o.z])<19)
      assert.equal(asientos.length,2,nombre)
      const entrada=sim.resolve(districtEntry(nombre,'Columpio'))
      assert.equal(asientos.includes(entrada.seat),!!parque,nombre)
      if(!parque)continue
      assert.equal(entrada.seat.swingPark,parque)
      accesoNorte(sim,entrada)
    }
  })
}
