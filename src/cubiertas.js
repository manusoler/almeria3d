import { swatches } from './cubiertas-plan.js'

// Four groups ordered by luminance. These are dry, unlit game colours,
// not pixels from the orthoimage, which already carries daylight.
const finishes=[
  0x9b9793,0xbcb9b3,0xd4d3ce,0xe6e5df,
  0xa59582,0xbeb099,0xd0c3ad,0xe8dbc4,
  0xa47360,0xc08d7e,0xd9a38f,0xe5bca4,
  0x994e39,0xb36650,0xcb7f65,0xd79781
]
let lookup
function unpack(){
  const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
  const out=new Map()
  let pos=0,n=0,base=1
  for(const digit of swatches){
    const value=alphabet.indexOf(digit)
    n+=(value&31)*base
    if(value>=32){base*=32;continue}
    pos+=Math.floor(n/16)
    out.set(pos,finishes[n&15])
    n=0;base=1
  }
  return out
}
export function roofPaint(x,z){
  lookup??=unpack()
  return lookup.get(Math.round((z+4850)*2)*22500+Math.round((x+3500)*2))
}
