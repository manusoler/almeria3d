import assert from 'node:assert/strict'
import { activityEntry } from '../src/actividades.js'
import { drawBuilding } from '../src/buildings.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Plaza de Toros',fin='Souza',ruta='PaseoBerruezo'
const vistas=['EmilioVilches','PortonBerruezo','ToldoBerruezo','BlancaBerruezo','MoldurasBerruezo',
  'BajaBerruezo','RojaBerruezo','BalconBerruezo','ForjaBerruezo','MarfilCalvario','EsquinaCalvario',fin]
export function checkBerruezo(check,city,plan){
  const titulo=plan+' · Acera de Emilio Berruezo · '
  const s=new Simulation(city)
  if(!city.survey){
    check(titulo+'El paseo del bulevar se conserva en el plano aproximado',()=>{
      assert.ok(activityEntry(s,'PaseoVilches') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:147,
    cruces:['Calle Calvario','Calle Emilio Berruezo','Calle Arqueros'],fin,vistas})
  check(titulo+'El ojo queda delante de la pared en la acera de enfrente',()=>{
    for(const key of vistas.slice(1,-1)){
      const t=districtEntry(barrio,key)
      for(const proporcion of [16/9,9/16]){
        assert.ok(s.visit(t,false),key)
        const pies=at(s.player)
        for(let i=0;i<24;i++){
          const {eye:[x,y,z],target:[u,alto,v]}=s.viewpoint(1/30,proporcion)
          assert.ok(!city.buildingAt(x,z,.205,y-city.land.height(x,z)),key)
          assert.ok(Math.hypot(u-x,v-z)>.18 && Number.isFinite(alto),key)
        }
        assert.deepEqual(at(s.player),pies)
      }
    }
  })
  check(titulo+'A pie entre Vilches, la casa roja y el taller',()=>{
    assert.ok(s.visit(districtEntry(barrio,'BancoVilches'),false))
    for(const key of ['RojaBerruezo',fin,'GranadaVilches']){
      const destino=districtEntry(barrio,key)
      s.target(destino)
      assert.ok(s.route?.guidedWalk,key)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      follow(s,points.slice(1))
      assert.ok(!s.goal && distance(at(s.walker),s.resolve(destino).access)<.17,key)
    }
  })
  check(titulo+'La ficha del 27 deja Arqueros y sigue sirviendo para recuperar la partida',()=>{
    const t=city.vistasBarrio.get(barrio)
    for(const [key,n] of [['PortonBerruezo',27],['ToldoBerruezo',25],['BlancaBerruezo',23],['MoldurasBerruezo',17],
      ['BajaBerruezo',15],['RojaBerruezo',13],['ForjaBerruezo',14],['BalconBerruezo',12]]){
      const nombre='Calle Emilio Berruezo, '+n
      const v=t.get(key),a=addressEntry(city,nombre,[0,0])
      assert.equal(a?.name,nombre,key)
      assert.equal(a.access,v.access,key)
      if(n===27){
        assert.equal(a.premise.id,3973)
        assert.equal(savedPremise(city,{p:[228.169,-625.791],name:nombre})?.access,v.access)
      }
      assert.ok(city.collision(...a.premise.wall,.29),key)
      assert.ok(distance(a.premise.wall,v.face)<.16,key)
    }
    const local=addressEntry(city,'Souza Motos',[0,0])
    assert.equal(local?.premise?.street,'Calle Arqueros')
    assert.equal(local?.access,t.get(fin).access)
  })
  check(titulo+'Una sola fila de ventanas en las tres casas bajas y mallas sencillas al alejarse',()=>{
    for(const [x,z,baja] of [[224.57,-624.245],[185.775,-613.265,1],[182.65,-612.275,1],[179.8,-611.275,1],
      [206.975,-617.225],[194.455,-599.875],[185.25,-593.33,1]]){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.1)
      assert.ok(b?.modelo,x)
      if(baja)assert.ok(b.height<3.96,x)
      let n
      for(const d of [false,true]){
        const m=new Mesh(512)
        drawBuilding(m,b,city,d)
        let ventana=false
        for(let j=0;j<m.n;j++){
          const k=j*STRIDE/4,f=m.floats
          assert.ok(Number.isFinite(f[k]+f[k+1]+f[k+2]),x)
          ventana||=m.bytes[j*STRIDE+15]===M.window
        }
        assert.ok(ventana && m.count/3<8400,b.cx+' '+m.count/3)
        if(d)assert.ok(m.count>n,b.cx)
        else n=m.count
      }
    }
  })
}
