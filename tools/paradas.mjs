// Input for tools/avisos.py. Use the same names that light up in the bus.
import { readFile } from 'node:fs/promises'
import { readData } from '../src/data.js'
import { City } from '../src/city.js'

const map=await readData(await readFile(new URL('../assets/almeria.json.gz',import.meta.url)))
const city=new City(map)
const labels={}
for(const stop of city.transit){
  if(stop.ref && stop.lines.length)labels[stop.ref]=stop.name
}
process.stdout.write(JSON.stringify(labels))
