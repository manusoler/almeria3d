import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { drawBuilding } from '../src/buildings.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { posture } from '../src/marcha.js'
import { cross, diff, distance, dot } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { districtEntry } from '../src/rincones.js'
import { benchActor, sitPosture } from '../src/sentarse.js'
import { at, Simulation } from '../src/simulation.js'
import { esquinaMasnou as p } from '../src/soportal-masnou.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Centro',fin='VeladoresLupion',ruta='PaseoLupion'
const vistas=['Lupion','BalconesLupion','ArcoMasnou','BajoMasnou','PlacaMasnou','DesayunoLupion','ZumoLupion',fin]
// Un paso no está abierto si queda una cara de la finca cruzándolo,
// aunque la colisión del edificio ya deje circular al caminante.
function mirarPorElPaso(m,city){
  const [x,z]=p(-2.052,1.073),[u,v]=p(-2.052,-9.181)
  const ojo=[x,city.land.base(x,z)+1.61,z],d=[u-x,0,v-z]
  const punto=j=>{
    const i=m.indices[j]*STRIDE/4
    return [m.floats[i],m.floats[i+1],m.floats[i+2]]
  }
  for(let j=0;j<m.count;j+=3){
    const a=punto(j),ab=diff(punto(j+1),a),ac=diff(punto(j+2),a)
    const n=cross(d,ac),k=dot(ab,n)
    if(Math.abs(k)<1e-6)continue
    const h=diff(ojo,a),s=dot(h,n)/k
    if(s<0 || s>1)continue
    const q=cross(h,ab),t=dot(d,q)/k
    if(t<0 || s+t>1)continue
    const f=dot(ac,q)/k
    assert.ok(f<0 || f>1,'La fachada tapa el paso a '+(10.254*f).toFixed(2)+' m del inicio')
  }
}

export function checkLupion(check,city,plan){
  const titulo=plan+' · Del Lupión al arco de Masnou · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva los desayunos propios',()=>{
      const s=new Simulation(city)
      assert.ok(activityEntry(s,'TostadaSandra') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:41,cruces:['Calle Real','Calle Murillo'],fin,vistas})
  const grupo=city.vistasBarrio.get(barrio)
  check(titulo+'Paso cubierto por el 15 y vuelta desde la calle Real',()=>{
    for(const z of [-.342,-4.176,-7.814])assert.ok(city.collision(...p(-.242,z),.31))
    paso(city,p(-2.123,1.121),p(-2.123,-9.051),true)
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry(barrio,'PortalReal'),false))
    for(const k of ['BajoMasnou','DesayunoLupion','Lupion','PuertaRock','ZumoLupion','Vhada']){
      s.target(districtEntry(barrio,k))
      assert.ok(s.route?.guidedWalk,k)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      follow(s,points.slice(1))
      assert.ok(distance(at(s.player),grupo.get(k).access)<.17,k)
    }
  })
  check(titulo+'El destino antiguo se recupera junto a los balcones del 64',()=>{
    const antes=[-158.659,262.956],v=grupo.get('Lupion')
    assert.equal(savedPremise(city,{p:antes,name:'Lupión'})?.access,v.access)
    for(const key of ['Café Lupión','Lupión','Café Bar Lupión','Café Lupión 1948']){
      const t=addressEntry(city,key,antes)?.premise
      assert.equal(t?.arrival?.access,v.access,key)
      assert.ok(t.number==='64' && t.street==='Calle Real' && distance(antes,t.wall)>11)
    }
    for(const [x,z,i,tipo] of [[-165.37,256.975,6,M.backlit],[-160.615,226.24,6,M.decal]]){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.013)
      assert.equal(typeof b?.frentesCentro?.[i],'function')
      for(const d of [false,true]){
        const m=new Mesh()
        drawBuilding(m,b,city,d)
        if(tipo===M.decal)mirarPorElPaso(m,city)
        let cartel=0
        for(let j=0;j<m.n;j++){
          const k=j*STRIDE/4,f=m.floats
          assert.ok(Number.isFinite(f[k]+f[k+1]+f[k+2]),x)
          if(m.bytes[j*STRIDE+15]===tipo)cartel++
        }
        assert.ok(cartel>18 && m.count/3<14000,x+' '+m.count/3)
      }
    }
  })
  check(titulo+'Se puede elegir entre las dos bebidas y dejar la tostada antes de levantarse',()=>{
    const s=new Simulation(city)
    for(const k of ['DesayunoLupion','ZumoLupion']){
      const item=activityEntry(s,k),silla=grupo.get(k).seat
      assert.ok(item && beginActivity(s,item) && s.walker.bench?.seat===silla)
      assert.equal(!!silla.cafe.zumo,k==='ZumoLupion')
      const seats=city.cafeSeats.filter(v=>v.cafe.tomate && distance(at(v),at(silla))<2)
      assert.equal(seats.length,2)
      for(const seat of seats){
        const stand=seat.cafe.stand
        assert.ok(s.travel(...stand,false) && s.nearbyBench?.seat===seat && s.interact())
        const actor=()=>{
          const p=benchActor(s.walker)
          return sitPosture(posture(p,s.time),p,s.time)
        }
        advance(s,3)
        const plato=actor()
        assert.ok(plato.tomate && !plato.churro && !plato.tostada && !plato.cherigan)
        advance(s,7.8)
        const mano=actor()
        assert.ok(mano.cup && mano.tomate[13]>plato.tomate[13]+.18)
        assert.ok(s.interact())
        advance(s,3)
        assert.ok(!s.walker.bench && distance(at(s.walker),stand)<.014)
      }
    }
  })
}
