import assert from 'node:assert/strict'
import { drawBuilding } from '../src/buildings.js'
import { terrainMesh } from '../src/ground.js'
import { along, distance, heading, offset } from '../src/math.js'
import { walkLevel } from '../src/suelo.js'
import { Mesh } from '../src/mesh.js'
import { campusFrame } from '../src/ual-plan.js'
import { jardinSal } from '../src/levante-campus-local.js'
import { arabeOrigen } from '../src/levante-agua.js'
import { contorno, frente } from '../src/levante-arquitectura.js'

function comprobarModelo(city,b){
  assert.equal(typeof b?.modelo,'function')
  const vertices=detail=>{
    const mesh=new Mesh()
    drawBuilding(mesh,b,city,detail)
    for(let i=0;i<mesh.n;i++)for(const j of [0,1,2,5,6]){
      assert.ok(Number.isFinite(mesh.floats[i*7+j]),b.name)
    }
    assert.ok(mesh.count>0 && mesh.n>0)
    return mesh.n
  }
  assert.ok(vertices(false)<vertices(true),b.name)
}

export function checkLevante(check,city,world,plan){
  const real=city.survey
  check(plan+' · Levante conserva las vistas, las huellas y el detalle de las fachadas',()=>{
    const vistas=[
      ['La Cañada','CasaTorres'],['El Puche','MadreDeDios'],['El Puche','Placeta'],['El Puche','Cantores'],
      ['Universidad','Matematicas'],['Costacabana','Chales'],['La Cañada','Bobar'],['Vega de Acá','Ecomuseo'],
      ['Universidad','CiteV'],['Universidad','HistoriaNatural'],['Universidad','Sal'],
      ['Costacabana','Jairan'],['Costacabana','Garona']
    ]
    if(real)vistas.push(['El Puche','Alhadra'],['El Puche','Mairena'],['El Puche','Tonas'],['La Cañada','Partidores'],
      ['La Cañada','Boticario'],['La Cañada','Anfiteatro'],['La Cañada','LagunaBoticario'],
      ['La Cañada','Desembocadura'],['La Cañada','Rocalla'],['La Cañada','Carpas'])
    for(const [name,key] of vistas){
      const v=city.vistasBarrio.get(name)?.get(key)
      assert.ok(v,key)
      assert.ok(!city.collision(...v.access,.36),key)
      assert.ok(!city.net.surface(...v.access,.01,true),key)
    }
    if(real){
      const {access,face}=city.vistasBarrio.get('La Cañada').get('CasaTorres')
      const camera=offset(access,0,3.46,heading(access,face))
      for(const q of [access,camera]){
        assert.ok(!city.collision(...q,.454))
        assert.ok(!city.net.surface(...q,.401,true))
      }
    }
    const coords=real?[[5166.66,10.87],[5167.23,18.19],[2791.22,-530.74],[3433.48,-151.57],[3005.65,-2127.6]]:
      [[5150.82,40.33],[2789.88,-523.89]]
    const chales=city.buildings.filter(b=>b.costa)
    assert.ok(chales.length>=(real?400:100))
    const porches=chales.filter(b=>b.costa.porche)
    assert.ok(porches.length>=3)
    const props=city.streetProps.length
    for(const pt of coords)comprobarModelo(city,city.buildingAt(...pt))
    for(const b of porches)comprobarModelo(city,b)
    assert.equal(city.streetProps.length,props)
  })

  check(plan+' · Levante conserva el suelo de las teselas de costa con el centro en el mar',()=>{
    // Los reflejos y la vista lejana usan la cuadrícula de ocho metros.
    // En el extremo sur del delta hay tierra incluso sin oleaje cartografiado.
    const parcelas=real?[[3552,2976],[3552,2880],[3168,3168],[2400,2592],[4320,2400]]:[[480,1344]]
    const mesh=new Mesh()
    for(const near of [false,true]){
      for(const [x,z] of parcelas){
        assert.ok(city.land.water(x+48,z+48))
        mesh.clear()
        terrainMesh(city,x,z,96,near,mesh)
        assert.ok(mesh.count>0 && mesh.n>0)
      }
      mesh.clear()
      terrainMesh(city,5760,2976,96,near,mesh)
      assert.equal(mesh.count,0)
    }
  })

  check(plan+' · Levante conecta el pipicán de El Bobar con las dos puertas y la orilla',()=>{
    const origen=real?[3556.6,2996.5,1.515]:[3658,1980,2.692]
    const p=(u,v)=>offset(origen,u,v,origen[2])
    for(const u of [-.838,0,.838]){
      let anterior
      for(let v=-17.62;v<4.64;v+=.051){
        const q=p(u,v),h=city.stepAt(...q)
        assert.ok(!city.collision(...q,.357) && !city.net.surface(...q,.14,true))
        assert.ok(Number.isFinite(h))
        if(anterior!=null)assert.ok(h>=anterior-.001 && h-anterior<.012)
        anterior=h
      }
    }
    const y=city.stepAt(...p(0,0))
    for(const s of [-1,1]){
      let anterior=y+.941
      for(let u=0;u<=3.06;u+=.05){
        const q=p(-10.16+s*u,-2.163),h=city.stepAt(...q)
        assert.ok(!city.collision(...q,.34))
        assert.ok(anterior-h>=-.001 && anterior-h<.03)
        anterior=h
      }
      assert.ok(Math.abs(anterior-y)<.025)
      assert.ok(city.collision(...p(s*6.37,4.106),.31))
    }
    assert.ok(city.collision(...p(2.488,3.071),.31))
    assert.ok(city.collision(...p(2.714,-2.095),.31))
  })

  check(plan+' · Levante abre el porche del Ecomuseo a la alberca sin cortar los senderos',()=>{
    const o=real?[2929.73,1373.445,.04128]:[2934,1367,-.085]
    const p=(u,v)=>offset(o,u,v,o[2])
    const b=city.buildingAt(...p(-9.31,-4.41))
    comprobarModelo(city,b)
    assert.ok(b.height>6.7 && b.height<6.9)
    const nivel=city.stepAt(...p(6,9))
    for(let v=8.271;v<12.167;v+=.117){
      const q=p(5.43,v)
      assert.equal(city.stepAt(...q),nivel)
      assert.ok(!city.collision(...q,.346))
    }
    for(let x=5.43;x<=13.49;x+=.117){
      const q=p(x,8.271)
      assert.ok(!city.collision(...q,.346) && Math.abs(city.stepAt(...q)-nivel)<.05)
    }
    for(const q of [[5.34,5.08],[12.48,5.82],[12.48,11.22],[18.352,8.129]]){
      assert.ok(city.collision(...p(...q),.346))
    }
    for(let x=12.4;x<19;x+=.13)assert.ok(!city.collision(...p(x,-14.918),.357))
    for(let v=-19.2;v< -12.89;v+=.146)assert.ok(!city.collision(...p(-.686,v),.352))
    if(real){
      for(let v=6.1;v<10.3;v+=.169)assert.ok(!city.collision(...p(23.185,v),.361))
      let anterior
      for(let j=0;j<=6;j++){
        const q=p(22.467+j*.384,11.749)
        const h=city.stepAt(...q)
        assert.ok(!city.collision(...q,.361) && Number.isFinite(h))
        if(anterior!=null)assert.ok(Math.abs(anterior-h-.169)<.001)
        anterior=h
      }
    }
  })

  check(plan+' · Levante da acceso al parque de Niños Cantores y a los tres sectores de El Puche',()=>{
    const asientos=city.swings.filter(o=>o.swingPark==='Niños Cantores')
    assert.equal(asientos.length,2)
    assert.ok(asientos.includes(city.swingStops.get('El Puche')?.seat))
    for(const s of asientos){
      assert.ok(s.swingHeight>.47 && s.swingHeight<.64)
      const acceso=offset([s.x,s.z],0,-1.152,s.yaw)
      assert.ok(!city.collision(...acceso,.365) && !city.net.surface(...acceso,.41,true))
    }
    const origen=real?[3039.25,-751.912,-.112]:[2958,-747,-.061]
    const p=(u,v)=>offset(origen,u,v,origen[2])
    assert.ok(city.collision(...p(1.415,-4.524),.34))
    assert.equal(city.stepAt(...p(-6.193,-5)),city.stepAt(...p(-6.193,-19)))
    if(!real)assert.ok(city.collision(...p(0,24.244),.34))
    const bloques=city.buildings.filter(b=>b.puche)
    for(const sector of ['norte','centro','sur']){
      const ejemplos=bloques.filter(b=>b.puche.sector===sector)
      assert.ok(ejemplos.length>10)
      comprobarModelo(city,ejemplos[0])
    }
    if(!real)return
    const portales=bloques.filter(b=>b.puche.rampa)
    assert.equal(portales.length,4)
    for(const b of portales){
      const {x,z,yaw}=frente(contorno(b),b.puche.portal)
      const q=(u,v)=>offset([x,z],u,v,yaw)
      let prev=city.stepAt(...q(0,1.22))
      for(let u=0;u<=7.74;u+=.131){
        const punto=q(u,1.22),y=city.stepAt(...punto)
        assert.ok(!city.collision(...punto,.36) && y<=prev && prev-y<.029)
        prev=y
      }
      assert.ok(Math.abs(city.stepAt(...q(0,2.284))-city.stepAt(...q(0,2.671))-.168)<.001)
    }
  })

  check(plan+' · Levante mantiene separados los nueve pedestales del Jardín de los Matemáticos',()=>{
    const local=campusFrame(-98.15,-158.061,.294),half=Math.PI*.5
    const groups=real?[
      campusFrame(-20.42,-152.178,-half),campusFrame(-133.55,-154.251,half),campusFrame(-109,-176.595,Math.PI)
    ]:[26,36,46].map(d=>[...offset(local,0,d,local[2]),local[2]])
    const pedestales=new Set()
    for(const origin of groups){
      for(const x of [-8.116,0,8.116]){
        const b=city.buildingAt(...offset(origin,x,0,origin[2]))
        assert.ok(b?.monument && b.height>.5 && b.height<.6)
        pedestales.add(b)
      }
      for(const x of [-4,4])assert.ok(!city.collision(...offset(origin,x,0,origin[2]),.36))
    }
    assert.equal(pedestales.size,9)
  })

  check(plan+' · Levante nivela las pistas de Costacabana sin cubrir la línea de juego ni la calle',()=>{
    const canchas=city.courts.filter(b=>real?b.x>7020 && b.x<7110 && b.z>161 && b.z<232:
      b.x>7200 && b.x<7240 && b.z>710 && b.z<879)
    assert.equal(canchas.filter(b=>b.kind==='tennis').length,4)
    assert.equal(canchas.filter(b=>b.kind==='school').length,1)
    for(const c of canchas){
      assert.equal(c.id,undefined)
      const p=(u,v)=>offset([c.x,c.z],u,v,c.yaw)
      const y=city.stepAt(...p(0,0))
      for(const s of [-1,1])for(const t of [-1,1]){
        const q=p(s*(c.w-.034),t*(c.d-.034))
        assert.ok(!city.collision(...q,.36))
        assert.equal(city.stepAt(...q),y)
        assert.ok(city.land.triangleHeight(...q)-.135<y)
      }
    }
    if(!real)return
    const c=canchas.reduce((a,b)=>a.x<b.x?a:b)
    let h=city.stepAt(c.x,c.z)
    for(let i=0;i<4;i++){
      const q=offset([c.x,c.z],-8.153-i*.381,0,c.yaw)
      const y=city.stepAt(...q)
      assert.ok(!city.collision(...q,.36) && !city.net.surface(...q,.01))
      assert.ok(h-y>.149 && h-y<.191)
      h=y
    }
  })

  check(plan+' · Levante conecta el paseo del CITE V con su galería a través de los peldaños',()=>{
    const b=real?city.buildingAt(5665.11,884.665):city.buildingAt(5494,997)
    comprobarModelo(city,b)
    const alto=city.blocks.cell(b.cx,b.cz).find(o=>o.datum?.[0]===b.cx && o.datum[1]===b.cz)
    assert.equal(alto.minHeight,b.height)
    comprobarModelo(city,alto)
    comprobarModelo(city,real?city.buildingAt(5690.95,926.22):city.buildingAt(5507,1044))
    const {x,z,yaw}=frente(contorno(b),0)
    const p=(u,v)=>offset([x,z],u,v,yaw)
    for(const u of [-13,-10,-7]){
      let prev,changes=0
      for(let v=1;v<6.64;v+=.056){
        const q=p(u,v),level=city.stepAt(...q)
        assert.ok(!city.collision(...q,.346) && Number.isFinite(level))
        if(prev!=null && prev!==level){
          assert.ok(prev>level && prev-level<.22)
          changes++
        }
        prev=level
      }
      assert.equal(changes,11)
    }
    for(const x of [-18.973,18.973])for(const z of [-2.613,2.411]){
      const origin=real?campusFrame(518.844,-118.92):jardinSal
      assert.ok(city.collision(...offset(origin,x,z,origin[2]),.334))
    }
  })

  if(!real)return
  check(plan+' · Levante abre los cuatro lados del refugio y el paseo entre las carpas de El Boticario',()=>{
    const centro=[6559.73,-2701.465],b=city.blocks.cell(...centro).find(o=>o.modelo && o.passages)
    comprobarModelo(city,b)
    const p=(u,v)=>offset(centro,u,v,-.076)
    for(let d=-4.853;d<=4.853;d+=.122){
      for(const q of [p(0,d),p(d,0)])assert.ok(!city.collision(...q,.354))
    }
    for(const s of [-1,1])for(const t of [-1,1])assert.ok(city.collision(...p(s*2.685,t*2.685),.341))
    for(let v=-7.583;v<=11.197;v+=.111){
      const q=p(0,v)
      assert.ok(!city.collision(...q,.348) && Number.isFinite(city.stepAt(...q)))
      assert.ok(!city.net.surface(...q,.05))
    }
    for(const [x,z] of [[6616.9,-2749.8],[6736.93,-2524.31],[6685.48,-2561.12],
      [6668.15,-2464.07],[6684.865,-2428.93],[6690.33,-2388.275]])comprobarModelo(city,city.buildingAt(x,z))
    for(const s of [-1,1]){
      for(let v=5.8;v>=-27.341;v-=.132){
        const q=offset([6690.33,-2388.275],s*(v> -6?1.686:1.034),v,-.173)
        assert.ok(!city.collision(...q,.351) && Number.isFinite(city.stepAt(...q)))
      }
    }
  })

  check(plan+' · Levante respeta el paseo del delta y los accesos de la vía ciclista',()=>{
    for(const [x,z] of [[3516.49,2895.045],[3466.245,3076.32],[3288.185,3129.6]]){
      const b=city.buildingAt(x,z)
      assert.ok(b.height<3.4)
      comprobarModelo(city,b)
    }
    for(const e of city.net.grid.scan(3330,2987,3456,3057)){
      if(!e.road.foot)continue
      for(let i=0;i<24;i++){
        const x=e.a[0]+(e.b[0]-e.a[0])*i/24,z=e.a[1]+(e.b[1]-e.a[1])*i/24
        assert.ok(!city.collision(x,z,.354))
        assert.equal(city.stepAt(x,z),null)
      }
    }
  })

  check(plan+' · Levante deja libres los paseos del jardín árabe y la pasarela de la laguna',()=>{
    for(const x of [20.451,-21.732]){
      const origin=arabeOrigen(x,-5.875)
      const p=(u,v)=>offset(origin,u,v,origin[2])
      for(const v of [-9,0,9])assert.ok(city.collision(...p(0,v),.34))
      for(const u of [-3.273,3.273])for(let v=-12;v<=14;v+=.21)assert.ok(!city.collision(...p(u,v),.36))
    }
    const r=v=>offset([6700,-2614],-1.91,v,.143)
    assert.ok(city.collision(...r(0),.34) && city.collision(...r(15.5),.34))
    let y=city.stepAt(...r(16.2))
    for(let v=16.2;v<25.85;v+=.13){
      assert.ok(!city.collision(...r(v),.36))
      const q=city.stepAt(...r(v))
      assert.ok(Number.isFinite(q) && Math.abs(y-q)<.055)
      y=q
    }
    assert.ok(Math.abs(city.land.base(...r(26))-y)<.111)
    const laguna=city.vistasBarrio.get('La Cañada').get('LagunaBoticario')
    const camino=laguna.streetWalk.points
    assert.deepEqual(camino.at(-1),laguna.access)
    // El GPS entra por el extremo bajo de la pasarela y no por un lateral.
    for(let i=1;i<camino.length;i++){
      const a=camino[i-1],b=camino[i],n=Math.ceil(distance(a,b)/.147)
      let anterior=walkLevel(city,...a)
      for(let j=1;j<=n;j++){
        const q=along(a,b,j/n),nivel=walkLevel(city,...q)
        assert.ok(!city.collision(...q,.34))
        assert.ok(Math.abs(nivel-anterior)<.22)
        anterior=nivel
      }
    }
    const centro=arabeOrigen(-53.673,-1.5)
    for(const a of [-.72,0,.72]){
      const t=d=>offset(centro,Math.sin(a)*d,Math.cos(a)*d,centro[2])
      const h=city.stepAt(...t(3))
      for(let j=0;j<12;j++){
        const q=t(5.071+j*.4005)
        // El último peldaño termina junto a la barandilla.
        if(j<11)assert.ok(!city.collision(...q,.346))
        assert.ok(Math.abs(city.stepAt(...q)-h-(j+1)*.171)<.001)
      }
      assert.ok(city.collision(...t(9.68),.346))
    }
  })
}
