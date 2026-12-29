// Láminas de «Hoy en Almería». Se cargan al abrir el álbum, fuera de las
// texturas 3D. Regenerar solo si cambian las capturas o el orden de las fichas.
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { columnas,laminas,misiones,porLamina } from '../src/misiones.js'

const root=fileURLToPath(new URL('../',import.meta.url))
const w=480,h=270
if(process.argv[2] && !laminas.includes(process.argv[2]))throw Error('Lámina desconocida')
if(misiones.length>porLamina*laminas.length)throw Error('Falta una lámina para las últimas postales')
for(const [n,nombre] of laminas.entries()){
  if(process.argv[2] && nombre!==process.argv[2])continue
  const capas=[]
  for(const [i,{imagen}] of misiones.slice(n*porLamina,(n+1)*porLamina).entries()){
    const input=await sharp(root+'docs/capturas/gal'+imagen+'.jpg').resize(w,h).png().toBuffer()
    capas.push({input,left:i%columnas*w,top:Math.floor(i/columnas)*h})
  }
  const info=await sharp({create:{width:w*columnas,height:h*Math.ceil(porLamina/columnas),
    channels:3,background:'#142833'}}).composite(capas)
    .webp({quality:82,effort:5,smartSubsample:true}).toFile(root+'assets/'+nombre+'.webp')
  console.log(nombre+' · '+capas.length+' postales · '+Math.round(info.size/1024)+' KiB')
}
