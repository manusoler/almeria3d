import { readFileSync } from 'node:fs'
import { readData } from '../src/data.js'
import { City } from '../src/city.js'
import { World } from '../src/world.js'
import { area } from '../src/math.js'

const data=await readData(readFileSync(process.argv[2]||new URL('../assets/almeria.json.gz',import.meta.url)))
const city=new City(data)
if(!city.survey)throw Error('Se necesita el mapa de la ciudad')
new World(city,{upload:()=>0,free(){}})
for(const b of city.buildings){
  if(b.type==='greenhouse' || b.rise || Math.abs(area(b.points))<17)continue
  process.stdout.write(JSON.stringify([b.cx,b.cz,b.points,b.holes||[]])+'\n')
}
