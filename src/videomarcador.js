import { letters } from './lettering.js'
import { M, Mesh } from './mesh.js'
import { mul, pose, smooth } from './math.js'
import { attempts, finalMessage, resultNames } from './penaltis.js'
import { endBoards, goal, screens } from './porteria.js'

const red=0xc71626,white=0xfff8ea,gold=0xffcb43,blue=0x0b1629
const base=screens[1]

function panel(m,x,y,z,w,h,color){
  const u=w/2,v=h/2
  m.quad([x-u,y-v,z],[x+u,y-v,z],[x+u,y+v,z],[x-u,y+v,z],color,M.light)
}

function headline(m,text,y,height){
  // La fuente de los rótulos no tiene signos de exclamación.
  const bang=text.startsWith('¡'),name=text.replace(/[¡!]/g,'')
  const span=bang?9.651:10.752
  letters(m,name,[2.451,y,.46],[1,0],span,height,white,null,M.signLED)
  if(!bang)return
  const gap=Math.min(span/2,height*.281*name.length)+.296
  for(const s of [-1,1]){
    const x=2.451+s*gap
    panel(m,x,y+s*height*.062,.465,.277,height*.347,white)
    panel(m,x,y-s*height*.176,.465,.277,height*.089,white)
  }
}

function attemptsRow(m,s,y){
  for(let i=0;i<attempts;i++){
    const x=2.451+(i-2)*1.944
    const result=s.results[i],current=i===s.results.length
    const scored=result==='goal'
    panel(m,x,y,.458,1.66,.983,result?scored?gold:red:current?white:0x435570)
    if(!result){
      panel(m,x,y,.489,1.446,.798,blue)
      panel(m,x,y,.508,.486,.103,current?white:0x435570)
    }else{
      const stroke=(u,v,w,a)=>m.at(pose(x+u,y+v,.498,0,0,a),()=>panel(m,0,0,0,w,.162,scored?blue:white))
      if(scored){
        stroke(-.229,-.093,.439,-.724)
        stroke(.144,.041,.799,.753)
      }else for(const k of [-1,1])stroke(0,0,.795,k*.744)
    }
  }
}

function scoreFace(s){
  const m=new Mesh(),done=s.phase==='finished',goal=s.result==='goal' && !done
  panel(m,0,0,.354,base.w,base.h,blue)
  for(const k of [-1,1]){
    panel(m,0,k*2.129,.373,base.w,.133,goal?gold:red)
    for(let i=0;i<3;i++)panel(m,8.068+i*.186,k*.952,.399,.108,1.761,goal?gold:red)
  }
  panel(m,-6.046,0,.384,4.876,3.892,red)
  panel(m,-3.563,0,.401,.086,3.896,white)
  letters(m,'ALMERÍA',[-6.046,1.236,.461],[1,0],4.353,1.21,white,null,M.signLED)
  letters(m,s.points+' / '+attempts,[-6.046,-.359,.461],[1,0],4.331,2.573,white,null,M.signLED)
  letters(m,'PENALTIS',[-6.046,-1.455,.461],[1,0],3.7,.806,white,null,M.backlit)
  const title=done?s.points?finalMessage(s):'¡Ánimo!':s.result?resultNames[s.result]:'Tiro '+(s.round+1)
  headline(m,title,done?.963:.632,done?2.116:2.993)
  if(done){
    const text=s.points?'JUEGOS MEDITERRÁNEOS':'QUE EL SIGUIENTE ES EL BUENO'
    letters(m,text,[2.451,-.129,.459],[1,0],10.613,.836,gold,null,M.signLED)
  }
  attemptsRow(m,s,done?-1.198:-1.021)
  return m
}

function scoreMesh(renderer,cache,s){
  // Sólo cambia al anotar un resultado, al sacar otro balón o al acabar.
  // Una misma malla actualizable sirve para los tres videomarcadores.
  const key=[s.phase==='finished',s.result,s.record,...s.results].join('/')
  if(cache.key!==key){
    const mesh=scoreFace(s)
    if(cache.screen && renderer.update)renderer.update(cache.screen,mesh)
    else cache.screen=renderer.upload(mesh,true)
    cache.key=key
  }
  return cache.screen
}

function scoreLights(renderer){
  // Dos hileras de bombillas recorren el marco desde el centro al
  // anotar un gol. La misma pieza sirve para los dos sentidos.
  const m=new Mesh()
  for(let i=0;i<5;i++)for(const k of [-1,1])
    panel(m,-i*.367,k*2.114,.482,.284,.214,i%2?gold:white)
  return renderer.upload(m)
}

function billboard(renderer){
  const m=new Mesh()
  m.box(0,0,0,base.w+.57,base.h+.536,.45,0x293345,M.metal)
  for(const k of [-1,1])m.box(k*6,-3.393,-.316,.176,10.736,.214,0x394550,M.metal)
  return renderer.upload(m)
}

function waveStrip(renderer){
  const m=new Mesh()
  panel(m,0,.515,.209,endBoards.w,.838,red)
  for(let i=-1;i<=1;i++)
    letters(m,'GOOOL',[(endBoards.w/3)*i,.508,.227],[1,0],7.361,1.323,white,null,M.backlit)
  return renderer.upload(m)
}

function pulse(renderer){
  const m=new Mesh()
  panel(m,0,.515,.25,5.357,.839,white)
  for(const k of [-1,1]){
    panel(m,2.067*k,.515,.269,.306,.836,red)
    panel(m,3.076*k,.515,.269,.288,.836,gold)
  }
  return renderer.upload(m)
}

export function showScore(items,renderer,cache,sim){
  const s=sim.penalties,{x,y,z,yaw,s:scale}=s.spot.field
  const root=pose(x,y-goal.turf*scale,z,yaw)
  for(let i=0;i<12;i++)root[i]*=scale
  const mesh=scoreMesh(renderer,cache,s)
  for(const b of s.spot.boards){
    const model=mul(root,pose(b.x,b.y,b.z,b.yaw))
    for(let i=0;i<3;i++){
      model[i]*=b.w/base.w
      model[4+i]*=b.h/base.h
    }
    if(s.spot.boards!==screens)items.push({mesh:cache.frame??=billboard(renderer),model})
    items.push({mesh,model})
    if(s.phase==='result' && s.result==='goal'){
      const d=sim.calm?8.23:1.571+6.659*smooth(0,1.658,s.age)
      const bulbs=cache.bulbs??=scoreLights(renderer)
      for(const k of [-1,1]){
        const turn=pose(k*d,0,0,0,0,k<0?Math.PI:0)
        items.push({mesh:bulbs,model:mul(model,turn)})
      }
    }
  }
  if(s.phase!=='result' || s.result!=='goal')return
  // La ola sale de los dos túneles, sin parpadeos. Con movimiento
  // reducido quedan fijas las bandas rojiblancas junto a los postes.
  const progress=sim.calm?.071:smooth(0,1.949,s.age)
  const offset=(progress-.5)*(endBoards.w-6.57)
  for(const dir of [-1,1])for(const side of [-1,1]){
    const model=mul(root,pose(side*endBoards.x,0,dir*endBoards.z,dir>0?Math.PI:0))
    items.push({mesh:cache.wave??=waveStrip(renderer),model})
    items.push({mesh:cache.pulse??=pulse(renderer),model:mul(model,pose(-dir*side*offset,0,0))})
  }
}
