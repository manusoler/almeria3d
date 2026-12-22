// Frases originales. Al contestar solo importa el orden de las notas.
// El último eco reúne los tres motivos del instrumento en un solo paseo.
export const solfa=['Do','Re','Mi','Fa','Sol','La','Si','Do']
export const colors=[0xc82e42,0xf9852f,0xfbc62c,0x228455,0x4ccdcd,0x335db4,0x7041a5,0xc43876]
const intervals=[0,2,4,5,7,9,11,12]
const tones={
  metal:[['Mirlo',[0,2,4]],['Alondra',[5,7,6,4]],['Jilguero',[2,1,3,1,0]]],
  wood:[['Perdiz',[4,2,2]],['Tucán',[3,1,3,5]],['Gaviota',[7,4,6,4,0]]]
}

export function startMusic(tone){
  return {tone,time:0,close:true,mode:'free',cursor:0,select:false,round:0,count:0,miss:false,
    struck:Array(8).fill(-Infinity),last:[null,null],queue:[],until:0}
}

export const phrase=s=>tones[s.tone][s.round]
export const pitch=(tone,key)=>(tone==='metal'?523.251:261.626)*2**(intervals[key]/12)
const hand=key=>key<4?0:1

// Las dos baquetas se mueven independientemente. En un glissando muy
// rápido cada mano aún tiene tiempo para levantar la cabeza y volver.
function schedule(s,key,when){
  const side=hand(key)
  const prior=s.queue.findLast(note=>note.side===side)||s.last[side]
  const at=Math.max(when,(prior?.at??-1)+.109,s.queue.at(-1)?.at??0)
  s.queue.push({key,side,at})
}

function listen(s,finale=false,start=s.time){
  s.mode=finale?'finale':'listen'
  s.queue.length=0
  s.count=0
  s.miss=false
  const notes=finale?tones[s.tone].flatMap(t=>t[1]):phrase(s)[1]
  let at=start+(finale?.537:.311)
  for(const [i,key] of notes.entries()){
    schedule(s,key,at)
    const breath=i===2 || i===6
    at+=finale?(breath?.47:.254):.493
  }
  s.until=at+.106
}

export function playBars(sim,command){
  const s=sim.music
  if(!s)return false
  if(command==='echo'){
    if(s.mode==='done' || s.mode==='finale')s.round=0
    listen(s)
  }else if(command==='freePlay'){
    s.mode='free'
    s.queue.length=s.round=s.count=0
    s.miss=false
  }else if(command==='barLeft' || command==='barRight'){
    s.select=true
    s.cursor=(s.cursor+(command==='barLeft'?7:1))%8
  }else if(command==='view'){
    s.close=!s.close
  }else if(command==='strike' || /^bar[1-8]$/.test(command)){
    if(s.mode==='free' || s.mode==='answer' || s.mode==='done'){
      if(command!=='strike'){
        s.cursor=Number(command[3])-1
        s.select=false
      }
      if(s.queue.length<12)schedule(s,s.cursor,s.time+.086)
    }
  }else return false
  return true
}

export function musicStep(s,dt,event){
  s.time+=dt
  while(s.queue.length && s.queue[0].at<=s.time+1e-8){
    const hit=s.queue.shift()
    const {key,at,side}=hit
    s.struck[key]=at
    s.last[side]=hit
    event('bar',{tone:s.tone,hz:pitch(s.tone,key)})
    if(s.mode==='answer'){
      const notes=phrase(s)[1]
      s.miss=key!==notes[s.count]
      if(!s.miss && ++s.count===notes.length){
        s.queue.length=0
        s.mode='won'
        s.until=at+.792
      }
    }else if(s.mode==='listen')s.count++
  }
  if(s.time+1e-8>=s.until){
    if(s.mode==='listen'){
      s.mode='answer'
      s.count=0
    }else if(s.mode==='won'){
      const last=s.round===tones[s.tone].length-1
      if(!last)s.round++
      listen(s,last,s.until)
    }else if(s.mode==='finale')s.mode='done'
  }
}
