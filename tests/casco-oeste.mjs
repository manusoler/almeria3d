import assert from 'node:assert/strict'
import { along, distance, offset } from '../src/math.js'
import { walkLevel } from '../src/suelo.js'
import { huellasJayran } from '../src/casco-oeste-jayran.js'
import { accessWalk } from '../src/acceso-pie.js'
import { footAccess } from '../src/enlaces-pie.js'
import { addressEntry } from '../src/map-fronts.js'
import { contorno, frente } from '../src/levante-arquitectura.js'
import { checkAlcazaba } from './alcazaba.mjs'
import { checkAlmedina } from './almedina.mjs'

function paseo(city,a,b,max=.218){
  const n=Math.ceil(distance(a,b)/.073)
  let y=walkLevel(city,...a)
  for(let i=0;i<=n;i++){
    const p=along(a,b,i/n),h=walkLevel(city,...p)
    assert.equal(city.collision(...p,.355),null,p.join())
    assert.ok(Math.abs(h-y)<=max,p+' · '+y+' → '+h)
    y=h
  }
}

export function checkCascoOeste(check,city,world,plan){
  checkAlcazaba(check,city,plan,paseo)
  checkAlmedina(check,city,plan,paseo)
  const real=city.survey
  const zona=plan+' · Casco occidental · '
  check(zona+'las nuevas fachadas del Parque y de la Almedina se visitan desde la acera',()=>{
    const lugares=['Murec','PuertaAlmeria','CruzRoja','Jardinero','Defensa']
    if(real)lugares.push('PatioHospital','Hospicio')
    for(const key of lugares){
      const v=city.vistasBarrio.get('Casco histórico')?.get(key)
      assert.ok(v,key)
      assert.ok(!city.net.surface(...v.access,.09,true),key)
      const tramo=footAccess(city,v)||accessWalk(city,v)
      assert.deepEqual(tramo?.points.at(-1),v.access,key)
      for(let i=1;i<tramo.points.length;i++)paseo(city,tramo.points[i-1],tramo.points[i])
    }
  })
  if(real)check(zona+'el arco del MUREC abre a un patio porticado y se conserva la calle del extremo oriental',()=>{
    const b=city.buildings.find(b=>b.name==='Hospital de Santa María Magdalena')
    assert.ok(b.modelo && b.holes?.length===1 && b.passages?.length===2)
    const paso=b.passages.find(p=>distance(p.a,[-367.76,328.58])<.05)
    for(let i=0;i<=80;i++){
      const q=along(paso.a,paso.b,i/80)
      assert.equal(city.stepAt(...q),null)
      assert.equal(city.collision(...q,1.04),null)
    }
    const p=(u,v)=>offset([-389.48,318.72],u,v,.245)
    const centro=p(0,0),h=walkLevel(city,...centro)
    assert.equal(city.buildingAt(...centro,.36,7),null)
    for(const lado of [-1,1]){
      paseo(city,p(-9.57,lado*9.163),p(9.57,lado*9.163))
      paseo(city,p(lado*9.57,-9.163),p(lado*9.57,9.163))
      assert.equal(city.collision(...p(lado*1.619,7.58),.31),'wall')
      assert.ok(city.belowCeiling(...p(0,lado*9.164),h+7,h)<h+4.5)
    }
    const vano=b.passages.find(p=>p!==paso)
    paseo(city,vano.a,vano.b)
    assert.ok(distance(vano.a,vano.b)>11)
    assert.ok(city.buildingAt(...along(vano.a,vano.b,.5),.331,4.6))
  })
  if(real)check(zona+'la escalera de la Reina se recorre sin cortar la acera de la Casa del Jardinero',()=>{
    const pisos=city.buildings.filter(b=>b.name==='Casa del Jardinero')
    assert.equal(pisos.length,2)
    assert.ok(pisos.every(b=>b.modelo))
    const tramo=city.net.edges.find(e=>e.road.hw==='steps' && distance(e.a,[-465.16,353.36])<.1)
    paseo(city,tramo.a,tramo.b)
    assert.ok(walkLevel(city,...tramo.a)>walkLevel(city,...tramo.b)+2.64)
    const {x,z,yaw}=frente(contorno(pisos.find(b=>!b.minHeight)),2)
    const p=(u,v)=>offset([x,z],u,v,yaw)
    for(const u of [-17.16,-14.12,-12.47,-10.07])paseo(city,p(u,-10),p(u,4.821))
    for(const v of [1.579,3.892])paseo(city,p(-21.776,v),p(9.114,v))
  })
  if(real)check(zona+'el portal 62 se alcanza por los peldaños de Puerta de Almería',()=>{
    const puerta=addressEntry(city,'Parque Nicolás Salmerón 62',[-353,353])
    assert.ok(distance(puerta.premise.wall,[-520.43,336.86])<.09)
    const tramo=accessWalk(city,puerta)
    assert.deepEqual(tramo.points.at(-1),puerta.access)
    for(let i=1;i<tramo.points.length;i++)paseo(city,tramo.points[i-1],tramo.points[i])
    const b=city.buildings.find(b=>b.name==='Enclave Arqueológico Puerta de Almería')
    const {x,z,yaw}=frente(contorno(b),4),p=(u,v)=>offset([x,z],u,v,yaw)
    for(const u of [1.029,3.193,5.531])paseo(city,p(u,7.416),p(u,.46))
    assert.ok(walkLevel(city,...p(3.193,.46))>walkLevel(city,...p(3.193,7.416))+1.9)
  })
  check(zona+'el GPS llega a los jardines, al mirador y a los dos recintos altos de la Alcazaba',()=>{
    const castillo=['Homenaje','Ermita','Alberca','CasasArabes','Odalisca']
    const hoya=['AlbercaAlta','Partidor','MiradorCerro']
    for(const [barrio,key] of [...castillo.map(k=>['Casco histórico',k]),...hoya.map(k=>['La Hoya',k])]){
      const v=city.vistasBarrio.get(barrio)?.get(key)
      assert.ok(v,key)
      const tramo=footAccess(city,v)||accessWalk(city,v)
      assert.deepEqual(tramo.points.at(-1),v.access)
      const inicio=tramo.points[0]
      const calle=city.net.nearest(...inicio,{walk:true,radius:.1})
      assert.ok(calle && (!real || city.net.mainComponent(false)[calle.e.id]))
      for(let i=1;i<tramo.points.length;i++)paseo(city,tramo.points[i-1],tramo.points[i])
    }
  })
  check(zona+'las dos albercas altas contienen el agua sin bloquear los senderos a sus pies',()=>{
    const [x,z,a]=real?[-596.66,-220.01,.726]:[-544.57,-210.36,.584]
    const alta=offset([x,z],...(real?[13.114,-104.476]:[31.311,-42.266]),a)
    const mesa=offset([x,z],...(real?[59.226,-84.216]:[56.238,-39.421]),a)
    for(const p of [alta,offset(alta,0,5.171,a),offset(mesa,0,1.755,a)])
      assert.equal(city.collision(...p,.334),'wall')
    paseo(city,offset(alta,-2.116,7.861,a),offset(alta,5.141,7.861,a))
    paseo(city,offset(mesa,-9.873,4.533,a),offset(mesa,9.847,4.533,a))
  })
  check(zona+'los dos andenes de la alberca llevan a la Casa del Alcaide y al surtidor opuesto',()=>{
    const [x,z,a]=real?[-688.205,-133.684,.358]:[-657.476,-100.856,.35]
    const p=(u,v)=>offset([x,z],u,v,a)
    for(const v of [-7.414,0,7.414])assert.equal(city.collision(...p(0,v),.314),'wall')
    for(const s of [-1,1]){
      paseo(city,p(s*3.294,9.221),p(s*3.294,-9.421))
      for(const q of [-1,1])paseo(city,p(s*3.294,q*9.221),p(0,q*9.221))
    }
    paseo(city,p(0,-9.221),p(0,-21.479))
    const altura=walkLevel(city,...p(0,-9.221))
    assert.ok(walkLevel(city,...p(0,-19.147))>altura+1.24)
  })
  check(zona+'el zaguán de las dos casas abre en recodo y el crucero de palacio es transitable',()=>{
    const [x,z,a]=real?[-685.47,-112.38,.358]:[-641,-76,.35]
    const p=(u,v)=>offset([x,z],u,v,a)
    const centro=real?p(-38.42,-14.403):p(-42.29,-10.511)
    const casa=(u,v)=>offset(centro,u,v,a-Math.PI/2)
    for(const sign of [-1,1]){
      const c=(real?7.762:5.809)*.5*sign,i=c+sign*1.284,j=c-sign*.811
      paseo(city,casa(i,6.141),casa(i,3.524))
      paseo(city,casa(i,3.524),casa(j,3.524))
      paseo(city,casa(j,3.524),casa(j,-.612))
      assert.equal(city.collision(...casa(i,2.581),.324),'wall')
    }
    const torre=real?p(-94.843,-35.632):p(-94.11,-53.871)
    const patio=(u,v)=>offset(torre,u,v,a)
    paseo(city,patio(0,23.583),patio(0,8.119))
    paseo(city,patio(-7.926,14.964),patio(7.926,14.964))
    assert.equal(city.collision(...patio(0,-1.036),.345),'wall')
  })
  check(zona+'las escaleras del cerro conducen al mirador sin invadir el camino',()=>{
    const [x,z,a]=real?[-410.99,-273.62,-.7325]:[-404.67,-270.31,-.052]
    const p=(u,v)=>offset([x,z],u,v,a)
    assert.equal(city.collision(x,z,.35),'wall')
    const anillo=real?7.53:5.127
    const n=real?34:7,fin=real?25.886:10.278,inicio=real?9.749:6.162
    for(const s of [-1,1]){
      paseo(city,p(anillo*s,anillo),p(anillo*s,-anillo))
      paseo(city,p(anillo,anillo*s),p(-anillo,anillo*s))
      const x=s*1.416
      paseo(city,p(x,fin+2),p(x,3.682))
      const peldaños=new Set()
      for(let j=0;j<n;j++)peldaños.add(city.stepAt(...p(x,inicio+(fin-inicio)*(j+.5)/n)))
      assert.equal(peldaños.size,n)
      assert.ok(!peldaños.has(null))
    }
    const e=city.net.edges.find(e=>e.road.name==='Camino de San Cristóbal' && Math.min(distance(e.a,[x,z]),distance(e.b,[x,z]))<45)
    assert.ok(e)
    for(let i=0;i<=64;i++){
      const q=along(e.a,e.b,i/64)
      assert.equal(city.stepAt(...q),null)
      assert.equal(city.collision(...q,.92),null)
    }
  })
  if(real)check(zona+'se puede recorrer el adarve de Jayrán y cruzar sus tres puertas por carretera',()=>{
    const partes=huellasJayran(city)
    assert.equal(partes.length,3)
    const edges=new Map([...city.net.grid.scan(-670,-361,-268,-153)].map(e=>[e.a,e]))
    const vias=new Set()
    let longitud=0
    for(const tramo of partes){
      assert.ok(tramo.modelled)
      for(const {a,b} of tramo.passages){
        const e=edges.get(a)
        if(e?.b!==b || vias.has(e))continue
        vias.add(e)
        if(e.road.foot){
          paseo(city,a,b)
          longitud+=e.len
        }else for(let i=0;i<=12;i++){
          const p=along(a,b,i/12)
          assert.equal(city.stepAt(...p),null)
          assert.equal(city.collision(...p,1.04),null)
        }
      }
    }
    assert.ok(longitud>420)
    for(const [x,z] of [[-596.66,-220.01],[-417.71,-335.61],[-332.096,-314.043]]){
      const h=city.land.base(x,z)
      assert.ok(city.belowCeiling(x,z,h+8,h)>h+3.4)
      assert.ok(city.belowCeiling(x,z,h+8,h)<h+7)
    }
    const vista=city.vistasBarrio.get('La Hoya').get('Adarve')
    assert.ok(walkLevel(city,...vista.access)>city.land.base(...vista.access)+4)
    assert.ok(city.buildingAt(...offset([-332.096,-314.043],-6.799,-2.576,.288),.176,2.111))
  })
}
