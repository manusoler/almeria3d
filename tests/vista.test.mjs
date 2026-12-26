import test from 'node:test'
import assert from 'node:assert/strict'
import { outOfView } from '../src/math.js'
import { MapTiles } from '../src/map-base.js'

test('Un círculo solo se descarta si queda entero fuera del ángulo de visión',()=>{
  for(const half of [.3,.9,1.5,2.2])for(let k=0;k<72;k++)for(const [dist,r] of [[20,30],[70,60],[300,84],[2500,84]]){
    const a=k*Math.PI/36,x=dist*Math.sin(a),y=dist*Math.cos(a)
    if(!outOfView(y,dist,Math.cos(half),r))continue
    for(let i=0;i<360;i++){
      const u=x+r*Math.sin(i*Math.PI/180),v=y+r*Math.cos(i*Math.PI/180)
      assert.ok(Math.abs(Math.atan2(u,v))>half-1e-9,[half,a,dist,r].join())
    }
  }
  assert.ok(outOfView(-300,300,Math.cos(.5),84))
  assert.ok(!outOfView(10,60,Math.cos(.5),84),'El suelo bajo la cámara se dibuja siempre')
})

test('Arrastrar el mapa reutiliza sus teselas y ampliar las renueva al detenerse',t=>{
  const saved={document:globalThis.document,requestAnimationFrame:globalThis.requestAnimationFrame,cancelAnimationFrame:globalThis.cancelAnimationFrame}
  const frames=[]
  let now=1000,painted=0,pending=0
  t.mock.method(performance,'now',()=>now)
  t.mock.timers.enable({apis:['setTimeout']})
  Object.assign(globalThis,{
    document:{createElement:()=>({getContext:()=>({setTransform(){}})})},
    requestAnimationFrame:fn=>frames.push(fn),cancelAnimationFrame(){}
  })
  try{
    const g={getTransform:()=>({a:1}),drawImage(){}}
    const tiles=new MapTiles(()=>painted++,()=>pending++)
    const draw=(x,scale)=>{
      do{while(frames.length)frames.shift()();tiles.draw(g,800,600,[x,0],scale,'d')}while(frames.length)
    }
    draw(0,.5)
    const first=painted
    assert.ok(first>=6 && first<=12)
    draw(6,.5)
    assert.equal(painted,first)
    draw(6,.6)
    assert.equal(painted,first,'Durante el gesto se estira lo que ya hay')
    now+=200
    t.mock.timers.tick(200)
    draw(6,.6)
    assert.ok(pending && painted>first)
    for(let i=0;i<40;i++){now+=16;draw(i*500,.6)}
    assert.ok(tiles.tiles.size<30,'La memoria queda acotada')
    tiles.clear()
    assert.equal(tiles.tiles.size,0)
  }finally{Object.assign(globalThis,saved)}
})
