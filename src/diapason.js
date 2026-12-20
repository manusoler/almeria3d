import { chords, instrument } from './cuerdas.js'
import { bridge, fretY, nut, stringX, stringsZ } from './guitarra.js'
import { mul, pose } from './math.js'
import { M, Mesh } from './mesh.js'

// La oscilación se ve a cámara lenta para poder seguirla en pantalla.
// Los nodos son el puente y el traste pisado, o la cejuela al aire.
export function vibration(string,fret,age){
  const end=fretY(Math.max(0,fret)),active=age>=0 && age<1.46 && fret>=0
  const at=y=>[stringX(string,y),y,stringsZ]
  const points=[at(bridge)]
  if(active){
    const phase=age*(53+string*3.2+fret*1.16)
    const power=.00421*Math.exp(-age*2.881)
    for(let i=1;i<8;i++){
      const t=i/8,p=at(bridge+t*(end-bridge)),a=power*Math.sin(t*Math.PI)
      p[0]+=a*(Math.cos(phase)+.17*Math.sin(phase*2)*Math.cos(t*Math.PI))
      p[2]+=a*.55*Math.sin(phase)
      points.push(p)
    }
  }
  if(fret>0)points.push(at(end))
  points.push(at(nut))
  return points
}

export function addStrings(r){
  const local=pose(instrument.x,instrument.y,instrument.z,0,0,Math.PI/2)
  const world=mul(pose(r.x,r.y,r.z,r.yaw),local)
  const frame=(x,y,z)=>mul(world,pose(x,y,z))
  for(const first of [0,3]){
    const mesh=new Mesh(16)
    mesh.tube([0,0,0],[0,1,0],.00108,.00108,first?0xffedc7:0xaa763e,M.metal,6,false)
    r.mobiles.push({mesh,copies(time,state){
      const parts=[],active=state?.playing
      for(let i=first;i<first+3;i++){
        const fret=active?chords[state.chord].frets[i]:0
        const points=vibration(i,fret,active?time-state.struck[i]:Infinity)
        for(let j=1;j<points.length;j++){
          const a=points[j-1],b=points[j]
          const part=pose(...a)
          for(let k=0;k<3;k++)part[4+k]=b[k]-a[k]
          parts.push(mul(world,part))
        }
      }
      return parts
    }})
  }
  // Pequeñas marcas de color en el diapasón para leer cada posición.
  const mesh=new Mesh(64)
  mesh.ellipsoid(0,0,0,.00371,.00508,.0023,0x55e6c6,M.light,8,4)
  r.mobiles.push({mesh,copies(time,state){
    const marks=[]
    if(state?.playing)chords[state.chord].frets.forEach((fret,i)=>{
      if(fret<=0)return
      const y=fretY(fret)+.009
      marks.push(frame(stringX(i,y),y,stringsZ+.0013))
    })
    return marks
  }})
}
