// Texturas ya comprimidas para la gráfica. Cada fichero lleva una cabecera
// de 16 bytes y los niveles de mayor a menor, tal como los escribe
// tools/astc.mjs. Solo existen para el tamaño ligero de 512 píxeles: a
// 1024 ocuparían más del doble que las imágenes WebP al descargarlas.
export const ASTC_HEADER=16
export const astcBytes=(size,block)=>Math.ceil(size/block)**2*16
// COMPRESSED_RGBA_ASTC_4x4_KHR … 8x8_KHR. Solo bloques cuadrados.
export const astcFormat=block=>({4:0x93B0,5:0x93B2,6:0x93B4,8:0x93B7})[block]

export function readAstc(bytes){
  if(bytes.length<ASTC_HEADER || String.fromCharCode(...bytes.subarray(0,4))!=='ATC1')throw new Error('Textura comprimida no reconocida.')
  const block=bytes[4],top=1<<bytes[5],count=bytes[6]
  const levels=[]
  let offset=ASTC_HEADER
  for(let i=0,size=top;i<count;i++,size=Math.max(1,size>>1)){
    const length=astcBytes(size,block)
    levels.push({size,data:bytes.subarray(offset,offset+length)})
    offset+=length
  }
  if(offset!==bytes.length || !astcFormat(block))throw new Error('Textura comprimida incompleta.')
  return {block,top,alpha:!!(bytes[7]&1),source:bytes.subarray(8,16),levels}
}
