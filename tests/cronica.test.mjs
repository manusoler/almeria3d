import test from 'node:test'
import assert from 'node:assert/strict'
import { Cronica, claveCronica, titulares } from '../src/cronica.js'
import { readSetting, saveSetting, settingsKey } from '../src/data.js'
import { albumKey, gente, guardarFicha, leerAlbum } from '../src/gente.js'

const almacen=()=>({getItem(k){return this[k]??null},setItem(k,v){this[k]=v}})

test('Crónica · los datos dañados no activan el GPS ni dan un recorte',()=>{
  const localStorage=almacen()
  for(const texto of ['{','null','[]',JSON.stringify({paso:3,activa:true,mejor:-1,titular:titulares[1],revision:'2'})]){
    localStorage[claveCronica]=texto
    const c=new Cronica({},undefined,{localStorage})
    assert.deepEqual(c.datos,{paso:0,activa:false,mejor:null,titular:null,revision:0})
    assert.ok(!c.recortar(titulares[0]))
    assert.equal(localStorage[claveCronica],texto)
  }
  localStorage[claveCronica]=JSON.stringify({paso:1,activa:true,titular:'otro',mejor:119,revision:2})
  const c=new Cronica({},undefined,{localStorage})
  assert.ok(c.datos.activa && !c.datos.titular)
  assert.equal(c.datos.mejor,119)
  assert.ok(!c.recortar('otro'))
  assert.ok(c.recortar(titulares[1]))
  assert.equal(c.datos.paso,1)
  assert.ok(!c.recortar(titulares[0]))
})

test('Crónica · el recorte sigue disponible en memoria si el navegador bloquea las escrituras',()=>{
  const denegado=()=>{throw new Error('Sin almacenamiento')}
  const env={location:{protocol:'file:'},localStorage:{getItem:denegado,setItem:denegado},sessionStorage:almacen()}
  const c=new Cronica({},undefined,env)
  assert.ok(c.guardar({mejor:114}))
  assert.ok(c.recortar(titulares[1]))
  assert.ok(c.sinGuardar && !c.recortar(titulares[0]))
  assert.deepEqual(new Cronica({},undefined,env).datos,c.datos)
  env.sessionStorage={getItem:denegado,setItem:denegado}
  assert.ok(!c.recortar(titulares[1]))
  assert.equal(c.datos.titular,titulares[1])
})

test('HTML portátil · se conservan los lugares y las fichas anteriores sin volver a descubrirlos',()=>{
  const env={localStorage:almacen(),sessionStorage:almacen(),location:{protocol:'file:'}}
  const anteriores=Object.getOwnPropertyDescriptors(globalThis)
  try{
    for(const [key,value] of Object.entries(env))Object.defineProperty(globalThis,key,{value,configurable:true})
    const previos={found:[30],tours:[1,3],traffic:false}
    env.localStorage[settingsKey]=JSON.stringify(previos)
    env.localStorage[albumKey]='["Salmeron"]'
    assert.deepEqual(readSetting(settingsKey,{}),previos)
    assert.deepEqual([...leerAlbum(new Set())],['Salmeron'])
    delete env.localStorage[settingsKey]
    delete env.localStorage[albumKey]
    assert.deepEqual(readSetting(settingsKey,{}),previos)
    const ajustes={...previos,found:[30,4]}
    assert.ok(saveSetting(settingsKey,ajustes))
    assert.ok(guardarFicha(new Set(),gente.find(p=>p.key==='Colombine')))
    delete env.localStorage[settingsKey]
    delete env.localStorage[albumKey]
    assert.deepEqual(readSetting(settingsKey,{}),ajustes)
    assert.deepEqual([...leerAlbum(new Set())],['Salmeron','Colombine'])
  }finally{
    for(const key of Object.keys(env)){
      if(anteriores[key])Object.defineProperty(globalThis,key,anteriores[key])
      else delete globalThis[key]
    }
  }
})
