import assert from 'node:assert/strict'
import test from 'node:test'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { casaBaja } from '../src/popular.js'

const alto=[760,-570],chanca=[-1100,96],regiones=[1200,-446],canada=[5068,110],costa=[7050,1000]
const barrios=[alto,chanca,regiones,canada,costa]
const materiales=m=>new Set(Array.from({length:m.n},(_,i)=>m.bytes[i*STRIDE+15]))

// Alzado centrado en el origen. Una calzada recta, paralela a la casa,
// permite variar la distancia de la acera y la pendiente por separado.
function frente([cx,cz],{
  seed=19,w=6.5,n=2,h=3.423,desnivel=0,via='residential',acera=1.935,
  detalle=true,obstaculo=()=>null,suelo=()=>0,finca={},hilera=false
}={}){
  const b={cx,cz,seed,type:'house',...finca}
  const city={land:{base:suelo},buildingAt:obstaculo,net:{
    surface(x,z,margen,drive=false){
      const foot=via==='footway'
      if(!via || drive && foot || z+margen<=acera)return null
      return {delta:acera-z,e:{dx:1,dz:0,road:{hw:via,foot}}}
    }
  }}
  const m=new Mesh(),pos=(u,y,v)=>[u-w*.5,y,v]
  const opta=casaBaja(m,city,b,0,w,pos,0,desnivel,n*h,n,hilera,detalle)
  let fondo=0
  for(let i=0;i<m.n;i++){
    const [x,y,z,,,u,v]=m.floats.subarray(i*7,i*7+7)
    assert.ok(Number.isFinite(x+y+z+u+v))
    assert.ok(Math.abs(x)<w*.5+.001)
    assert.ok(y<n*h+.413 && y>Math.min(0,desnivel)-.7)
    assert.ok(z>=-.191 && z<.83)
    if(z>.257)assert.ok(y>2.56 && z<acera)
    fondo=Math.max(fondo,z)
  }
  assert.equal(!!m.count,opta)
  assert.equal(m.transform,null)
  return {m,fondo}
}

test('Las casas bajas reservan las fachadas singulares, los portales, los pasos y las medianeras',()=>{
  for(const finca of [{modelo(){}},{datum:[2,3]},{name:'Casa catalogada'},{facades:new Map([[2,[]]])},
    {plinth:true},{type:'public'},{type:'warehouse'},{type:'greenhouse'},{rise:1},{passages:[]}])
    assert.equal(frente(regiones,{finca}).m.n,0)
  for(const opts of [{via:null},{w:2.79},{desnivel:1.955},{h:2.37},{n:3},{obstaculo:()=>({})}])
    assert.equal(frente(alto,opts).m.n,0)
})

test('Las cocheras dan a una calzada y se adaptan al ancho de las parcelas',()=>{
  const cocheras=(barrio,opts)=>Array.from({length:34},(_,seed)=>{
    const {m}=frente(barrio,{seed,detalle:false,...opts})
    return materiales(m).has(M.shutter)
  }).filter(Boolean).length
  assert.ok(cocheras(canada,{})>cocheras(alto,{}))
  assert.ok(cocheras(canada,{})<34)
  for(const opts of [{via:'footway'},{via:'motorway'},{via:'trunk'},{w:4.7},
    {desnivel:.92},{obstaculo:(_x,z)=>z>1},{suelo:(_x,z)=>z*.56}])
    assert.equal(cocheras(canada,opts),0)
})

test('La terraza deja libres la acera en cuesta, la vía y las casas vecinas',()=>{
  const balcones=opts=>Array.from({length:9},(_,seed)=>frente(costa,{seed,...opts}).fondo)
  assert.ok(Math.max(...balcones({}))>.71)
  assert.ok(Math.max(...balcones({acera:.08}))<.00001)
  for(const opts of [{acera:.442},{n:1},{suelo:(_x,z)=>z*2.7},
    {obstaculo:(_x,_z,_r,h)=>h>2?{}:null}])
    assert.ok(Math.max(...balcones(opts))<.25)
})

test('Cada barrio conserva su repertorio y ambas distancias de dibujo quedan acotadas',()=>{
  const distintas=new Set()
  for(const nombre of barrios){
    const optar=()=>frente(nombre,{w:8.7,seed:324})
    const datos=optar().m.data()
    assert.deepEqual(optar().m.data(),datos)
    distintas.add(Buffer.from(datos.vertices).toString('base64'))
    for(const n of [1,2,3])for(const w of [3.39,4.52,6.17,8,11.38,16.75,22.17,34.38]){
      const opts={w,n,seed:Math.round(w*431),desnivel:.392,hilera:n===3}
      const cerca=frente(nombre,opts).m,lejos=frente(nombre,{...opts,detalle:false}).m
      assert.ok(lejos.n && lejos.n<cerca.n)
      assert.ok(materiales(lejos).has(M.barrio))
      assert.ok(lejos.count/3<=Math.ceil(w/2)*5)
      assert.ok(cerca.count/3<Math.ceil(w/3)*173)
    }
  }
  assert.equal(distintas.size,barrios.length)
})
