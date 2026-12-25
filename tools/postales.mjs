// Textura del proyector de la plaza Manuel Falces. El material trabaja
// con ocho fotogramas de la galería del propio juego, en dos columnas.
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root=fileURLToPath(new URL('../',import.meta.url))
const galeria=['Estacion','InicioAlcazaba','PlazaEspana','BahiaPadilla','Mercado','Costa','InicioBahia','Noria']
const width=512,height=256
const capas=await Promise.all(galeria.map(async (nombre,i)=>({
  input:await sharp(root+'docs/capturas/gal'+nombre+'.jpg').resize(width,height).png().toBuffer(),
  left:(i%2)*width,top:Math.floor(i/2)*height
})))
const info=await sharp({create:{width:width*2,height:height*4,channels:3,background:'#131718'}})
  .composite(capas).webp({quality:89,effort:5,smartSubsample:true}).toFile(root+'assets/postales.webp')
console.log('Ocho fotografías de la partida · '+Math.round(info.size/1024)+' KiB')
