import assert from 'node:assert/strict'
import { activityEntry,beginActivity } from '../src/actividades.js'
import { localMatches,shopAccess } from '../src/map-fronts.js'
import { districtRooms } from '../src/rooms.js'
import { terms } from '../src/search.js'
import { accessWalk } from '../src/acceso-pie.js'
import { drawBuilding } from '../src/buildings.js'
import { carCollision } from '../src/driving.js'
import { footAccess } from '../src/enlaces-pie.js'
import { along, distance, heading, offset, TAU } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { follow } from './a-pie.mjs'

const p=(u,v)=>offset([1735,658],u,v,-.111)

function paso(city,puntos){
  let y=walkLevel(city,...puntos[0])
  for(let i=1;i<puntos.length;i++){
    const a=puntos[i-1],b=puntos[i],n=Math.ceil(distance(a,b)/.147)
    for(let j=1;j<=n;j++){
      const q=along(a,b,j/n),nivel=walkLevel(city,...q)
      assert.equal(city.collision(...q,.328),null,'Paso ocupado en '+q)
      assert.ok(Math.abs(nivel-y)<.22,'Salto al pisar '+q)
      y=nivel
    }
  }
}

function edificio(city,x,z){
  const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.02)
  assert.ok(b?.modelo,'Falta modelo en '+[x,z])
  return b
}

function accesos(city,real){
  const claves=['MiradoresCajal','Albaida','Mujer','Coscoja','TalleresNogal','Tesoreria','Climbbox','O3']
  if(real)claves.push('Alcala','Dalias')
  const sim=new Simulation(city)
  for(const key of claves){
    const ficha=districtEntry('Cortijo Grande',key),v=sim.resolve(ficha)
    assert.equal(v.key,key)
    sim.view=0
    assert.ok(sim.visit(ficha,false))
    assert.ok(distance(at(sim.player),v.access)<.01)
    assert.ok(!city.net.surface(...v.access,.313,true),'Visita en la calzada '+key)
    const guardado=restorable(snapshot(sim),city.map)
    for(const modo of [0,1]){
      sim.view=modo
      for(let j=0;j<20;j++)sim.viewpoint(.025)
      const {eye}=sim.viewpoint(.016)
      assert.ok(distance(v.access,[eye[0],eye[2]])>3.1,'Cámara tapada en '+key)
    }
    const gps=footAccess(city,v)||accessWalk(city,v)
    assert.ok(gps && distance(gps.points.at(-1),v.access)<.01,'GPS a '+key)
    paso(city,gps.points)
    const inicio=gps.points[0]
    sim.placeWalker(...inicio,heading(inicio,gps.points[1]))
    sim.resetCamera()
    follow(sim,gps.points.slice(1))
    follow(sim,gps.points.slice().reverse().slice(1))
    assert.ok(sim.visit(ficha,true))
    const {x,z,yaw}=sim.car
    assert.ok(!carCollision(city,x,z,yaw),'Coche en '+key)
    sim.resumeFrom(guardado)
    assert.ok(!sim.drive && distance(at(sim.player),v.access)<.052)
  }
}

export function checkCortijoGrande(check,city,world,plan){
  const real=!!city.survey
  check(plan+' · Los accesos de Cortijo Grande conservan el paso, la cámara y la partida',()=>accesos(city,real))

  check(plan+' · Climbbox y CrossFit O3 enlazan fachada, plano, puestos, cámaras y partida',()=>{
    const sim=new Simulation(city)
    const destinos=[['Climbox','Escalada',districtRooms.climbbox,'28','Benitagla'],
      ['CrossFit O3','CrossFit',districtRooms.o3,'47','Fuente Victoria']]
    for(const [nombre,clave,id,numero,calle] of destinos){
      const r=city.rooms.get(id)
      const ficha=localMatches(city,terms(nombre),[0,0],'shops')[0]
      assert.equal(ficha.premise.number,numero)
      assert.ok(ficha.premise.street.includes(calle))
      const frente=shopAccess(city,ficha),puerta=r.doors[0].slice(0,2)
      assert.ok(distance(frente.access,puerta)<.01)
      assert.ok(sim.visit(frente,false))
      assert.equal(sim.doorway,r)
      assert.ok(sim.interact())
      assert.equal(sim.room,r)
      assert.ok(distance(at(sim.player),r.point(...r.entry.slice(0,2)))<.01)
      const plan=activityEntry(sim,clave)
      assert.equal(plan.category,'games')
      assert.equal(plan.start.insideAt,clave)
      assert.ok(beginActivity(sim,plan))
      assert.equal(sim.roomState.practica.sitio,r.juego.puestos[0])
      assert.ok(sim.interact())
      for(const sitio of r.juego.puestos){
        const [u,v]=sitio.acceso
        assert.ok(!r.blocked(...r.point(u,v)),sitio.nombre)
        sim.placeWalker(...r.point(u,v),r.yaw+sitio.yaw)
        assert.equal(sim.roomAction,sitio.accion)
        assert.ok(sim.interact())
        const p=sim.roomState.practica
        assert.equal(p.sitio,sitio)
        for(let i=0;i<20;i++)sim.update(1/60,{})
        if(sitio.apoyos){
          const dir=sitio.apoyos[2].direccion
          r.juego.elegir(p,['presaIzq','presaArriba','presaDer'][dir+1],sim)
        }else sim.jump()
        for(let i=0;i<20;i++)sim.update(1/60,{})
        assert.ok(p.t>0)
        const vistas=[],antes=p.t
        for(const aspecto of [.47,1.77,2.1])for(let i=0;i<2;i++){
          const c=sim.viewpoint(1/30,aspecto)
          assert.ok([...c.eye,...c.target,c.fov].every(Number.isFinite))
          const [a,b]=r.local(c.eye[0],c.eye[2])
          assert.ok(Math.abs(a)<r.w && Math.abs(b)<r.d)
          assert.ok(c.eye[1]>r.y && c.eye[1]<r.y+r.h)
          vistas.push(c.eye)
          sim.changeCamera()
        }
        assert.notDeepEqual(vistas[0],vistas[1])
        assert.equal(p.t,antes)
        const partida=restorable(snapshot(sim),city.map)
        assert.ok(distance(at(partida.walker),puerta)<.05)
        sim.recover()
        assert.equal(sim.roomState.practica.t,0)
        assert.equal(sim.roomState.practica.sitio,sitio)
        sim.interact()
        assert.ok(!sim.roomState.practica)
        assert.ok(distance(at(sim.player),r.point(u,v))<.01)
      }
      const partida=restorable(snapshot(sim),city.map)
      assert.ok(sim.leaveRoom())
      sim.resumeFrom(partida)
      assert.ok(!sim.drive && !sim.room && distance(at(sim.player),puerta)<.05)
    }
    if(real){
      const vecino=city.buildingAt(1886.11,390.65)
      assert.ok(vecino.name.includes('Mizoki'))
      assert.notEqual(city.buildingAt(1868.24,400.3),vecino)
      assert.equal(city.buildingAt(1868.24,400.3).name,'CrossFit O3')
    }
  })

  check(plan+' · La fuente de Albaida se puede rodear y la verja del centro respeta el patio',()=>{
    const fuente=city.fountains.find(t=>t.index===89 && distance([t.x,t.z],[1767.07,672.65])<19)
    assert.ok(fuente && city.collision(fuente.x,fuente.z,.32))
    paso(city,Array.from({length:65},(_,i)=>offset([fuente.x,fuente.z],2.451,0,i*TAU/64)))
    if(!real)return
    const recinto=edificio(city,1683.875,846.725),centro=edificio(city,1686.655,852.63)
    assert.equal(centro.name,'Centro de la mujer Almería')
    assert.ok(recinto.height<2 && recinto.alero<.3 && centro.height>8)
    const puerta=p(-85.317,204.553)
    assert.equal(city.buildingAt(...puerta,.331),recinto)
    assert.equal(city.buildingAt(...puerta,.331,2.4),null)
    paso(city,[p(-81.8,232.538),p(-82.319,214.987),p(-85.273,205.338)])
    paso(city,[p(96.675,-12.1),p(117.286,-12.01)])
  })

  check(plan+' · Los miradores, las 104 Viviendas y los talleres conservan sus huellas y comercios',()=>{
    const bloques=real?[[1588.61,556.095],[1596.885,597.34],[1637.2,567.7],[1855.505,634.73],
      [1898.07,550.485],[1857.9,559.9],[1852.315,467.635],[1686.655,852.63],[1683.875,846.725]]:
      [[1578.25,535.525],[1584.197,633.579],[1633.383,555.932],[1845.556,625.88],
        [1876.277,550.48],[1841.527,457.997],[1676.977,786.188]]
    const m=new Mesh(),comercios=[]
    for(const [x,z] of bloques){
      const b=edificio(city,x,z)
      for(const rows of b.facades?.values()||[])for(const t of rows)if(t.modelo)comercios.push(t.title)
      for(const d of [false,true]){
        m.clear()
        drawBuilding(m,b,city,d)
        assert.ok(m.count>0 && m.count/3<(d?10500:620))
        for(let i=0;i<m.n;i++){
          const k=i*7
          assert.ok(Number.isFinite(m.floats[k]+m.floats[k+1]+m.floats[k+2]))
        }
      }
    }
    if(!real)return
    for(const nombre of ['La Barquilla','Fisiocampos','Mr Beers','Jauja','Cafetería Pastelería Hernández'])
      assert.ok(comercios.includes(nombre),nombre)
    const marina=[[1591.465,685.515],[1586.225,708.78],[1635.45,691.3],[1656.66,690.18],
      [1685.055,688.03],[1706.97,686.04],[1728.03,684.62]]
    for(const q of marina)assert.equal(edificio(city,...q).levels,4)
  })
}
