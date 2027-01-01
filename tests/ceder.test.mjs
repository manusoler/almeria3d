import test from 'node:test'
import assert from 'node:assert/strict'

const load=()=>import('../src/ceder.js?'+Math.random())

test('Cede con scheduler.yield cuando existe',async()=>{
  const old=globalThis.scheduler
  let calls=0
  globalThis.scheduler={yield(){calls++;return Promise.resolve()}}
  try{
    const {pause}=await load()
    await pause()
    assert.equal(calls,1)
  }finally{globalThis.scheduler=old}
})

test('Sin scheduler.yield cede con un mensaje y no con un temporizador',async()=>{
  const old={scheduler:globalThis.scheduler,document:globalThis.document,MessageChannel:globalThis.MessageChannel,setTimeout:globalThis.setTimeout}
  let channels=0,posted=0,timers=0
  globalThis.scheduler=undefined
  globalThis.document={}
  globalThis.MessageChannel=class{
    constructor(){
      channels++
      const port1={onmessage:null}
      this.port1=port1
      this.port2={postMessage(){posted++;queueMicrotask(()=>port1.onmessage())}}
    }
  }
  globalThis.setTimeout=(...a)=>{timers++;return old.setTimeout(...a)}
  try{
    const {pause}=await load()
    const order=[]
    await Promise.all([pause().then(()=>order.push(1)),pause().then(()=>order.push(2)),pause().then(()=>order.push(3))])
    assert.deepEqual(order,[1,2,3])
    assert.equal(channels,1)
    assert.equal(posted,3)
    assert.equal(timers,0)
  }finally{Object.assign(globalThis,old)}
})

test('En Node, sin documento, usa un temporizador y deja terminar el proceso',async()=>{
  const old=globalThis.scheduler
  globalThis.scheduler=undefined
  try{
    const {pause}=await load()
    await pause()
  }finally{globalThis.scheduler=old}
})
