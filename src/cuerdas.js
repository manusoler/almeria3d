// De la sexta cuerda (grave, arriba) a la primera (aguda, abajo).
// El traste -1 indica que la cuerda queda apagada en ese acorde.
const tuning=[40,45,50,55,59,64]
export const noteNames=['Do','Do♯','Re','Mi♭','Mi','Fa','Fa♯','Sol','Sol♯','La','Si♭','Si']
export const chords=[
  ['Al aire',  [ 0, 0, 0,0,0,0]],
  ['La menor', [-1, 0, 2,2,1,0]],
  ['Sol',      [ 3, 2, 0,0,0,3]],
  ['Fa',       [ 1, 3, 3,2,1,1]],
  ['Mi',       [ 0, 2, 2,1,0,0]],
  ['Do',       [-1, 3, 2,0,1,0]],
  ['Re',       [-1,-1, 0,2,3,2]],
  ['Re menor', [-1,-1, 0,2,3,1]],
  ['Mi menor', [ 0, 2, 2,0,0,0]],
  ['La',       [-1, 0, 2,2,2,0]],
  ['Si 7',     [-1, 2, 1,2,0,2]]
].map(([name,frets])=>{
  const notes=frets.map((n,i)=>n<0?null:tuning[i]+n)
  return {name,frets,notes,labels:notes.map(n=>n==null?'×':noteNames[n%12])}
})
export const tuningHz=note=>440*2**((note-69)/12)
export const instrument={x:.49,y:1.563,z:-2.134,stand:-2.36}
export const musicFov=.91
export const musicDistance=aspect=>Math.max(.417,.607/aspect)/Math.tan(musicFov/2)
const quiet=()=>tuning.map(()=>-Infinity)
const cycle=(i,n)=>(i+n)%n

export const musicStand={
  actionIcon:'guitar',
  start(){return {playing:false,chord:0,cursor:0,struck:quiet()}},
  action(s,x,z,y){
    if(s.playing)return 'Dejar de tocar'
    if(y<.08 && z>instrument.stand+.5 && z<.197 && Math.abs(x)<1.487)return 'Tocar la guitarra'
    return null
  },
  operate(s,sim){
    s.playing=!s.playing
    s.struck=quiet()
    if(!s.playing)sim.event('dampStrings')
  },
  playView(hour,aspect){
    // Encuadre frontal con el mismo margen a los lados en vertical.
    const fov=musicFov,distance=musicDistance(aspect)
    const eye=z=>{
      const [x,w]=this.point(0,instrument.z+z)
      return [x,this.y+instrument.y,w]
    }
    return {hour,eye:eye(distance),target:eye(0),fov,inside:true,hideActor:true,yaw:this.yaw}
  }
}

export function playGuitar(sim,command){
  const s=sim.roomState
  if(!s?.playing || s.piano || s.conductor)return false
  const {notes}=chords[s.chord]
  if(command==='chordNext' || command==='chordPrev' || command==='silence'){
    const dir=command==='silence'?0:command==='chordNext'?1:-1
    s.chord=cycle(s.chord+dir,chords.length)
    const frets=chords[s.chord].frets
    if(frets[s.cursor]<0)s.cursor=frets.findIndex(n=>n>=0)
    s.struck=quiet()
    sim.event('dampStrings')
    return true
  }
  if(command==='cursorUp' || command==='cursorDown'){
    const step=command==='cursorUp'?-1:1
    do {s.cursor=cycle(s.cursor+step,6)}while(notes[s.cursor]==null)
    return true
  }
  const arpeggio=command==='arpeggio',strum=command==='strum' || command==='strumUp'
  if(!arpeggio && !strum){
    const i=command==='pluck'?s.cursor:/^string[1-6]$/.test(command)?6-Number(command[6]):-1
    if(i<0)return false
    if(notes[i]==null)return true
    s.cursor=i
  }
  // La cámara guarda la tabla anterior hasta terminar sus pasadas.
  const times=s.struck.slice()
  let index=0
  for(let k=0;k<6;k++){
    const string=command==='strumUp'?5-k:k
    if(notes[string]==null || (!strum && !arpeggio && string!==s.cursor))continue
    const delay=index++*(arpeggio?.117:.021)
    times[string]=sim.time+delay
    sim.event('pluck',{string,note:notes[string],delay,level:strum?.64:1})
  }
  s.struck=times
  return true
}
