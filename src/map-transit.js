import { boardingPlaces, lineTrace, ridingLine } from './platforms.js'
import { destinationSign } from './passenger.js'
import { distance } from './math.js'

// Draw line geometry separately from the amber route the player follows
// to the platform. Keep both stops and line labels usable on the ortho.
export function paintBusLine(g,scale,departure,mini,alight){
  const service=lineTrace(departure)
  if(!service || !service.points.length)return
  const {points,stops}=service
  g.beginPath()
  g.moveTo(...points[0])
  for(const p of points)g.lineTo(...p)
  g.strokeStyle='#122638';g.lineWidth=(mini?5:6.5)/scale;g.stroke()
  g.strokeStyle='#54d8e9';g.lineWidth=(mini?2.45:3.75)/scale;g.stroke()
  for(const stop of stops){
    const wanted=stop===alight
    const radius=(wanted?7.41:mini?3:4.54)/scale
    g.fillStyle=wanted?'#ffcd57':'#dcfcff'
    g.strokeStyle='#123045';g.lineWidth=1.96/scale
    g.beginPath()
    g.arc(...stop.p,radius,0,Math.PI*2)
    g.fill();g.stroke()
  }
}

export function upcoming(p){
  const line=lineTrace(ridingLine(p))
  if(!line)return []
  return line.stops.map((s,i)=>({name:s.name||s.e.road.name||'Surbus',p:s.p,icon:'bus',
    reach:s,index:i+1,search:[s.ref,s.name].join(' ').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()}))
}
export function lineMatches(city,term,here){
  return boardingPlaces(city).filter(p=>term.every(t=>/^l\d+$/.test(t)?
    p.lineNames.includes(t.toUpperCase()):p.search.includes(t)))
    .sort((a,b)=>distance(a.p,here)-distance(b.p,here))
    .map(item=>{
      const departure=item.platform.departures.find(d=>term.includes('l'+d.line))
      return departure?{...item,departure}:item
    })
}
export function stopMarkers(sim,xy,w,h,scale,selected,busLayer){
  const trip=upcoming(sim.passenger)
  const trace=lineTrace(selected?.departure)
  if(!trip.length && !busLayer && !trace && scale<1.46)return []
  const list=trip.length?trip:boardingPlaces(sim.city)
  const result=[]
  for(const item of list){
    const [u,v]=xy(item.p)
    if(u<0 || v<0 || u>w || v>h)continue
    const active=item.reach || trace?.stops.includes(item.platform) || item.platform===selected?.platform
    if(!active && (!busLayer && scale<1.46 || result.some(q=>(q.u-u)**2+(q.v-v)**2<18**2)))continue
    const text=active || busLayer && scale>.42 || scale>2.65?item.name:''
    result.push({item,u,v,text})
  }
  return result
}
export function busSymbol(g,x,y,wanted){
  g.save();g.translate(Math.round(x),Math.round(y))
  g.fillStyle='#132839'
  g.beginPath();g.arc(0,0,9,0,Math.PI*2);g.fill()
  g.fillStyle=wanted?'#ffcc61':'#7ee2f2';g.fillRect(-4,-5,8,9)
  g.fillRect(-3.5,4,1.9,1.1);g.fillRect(1.6,4,1.9,1.1)
  g.fillStyle='#162d39'
  g.fillRect(-3,-3.5,6,3.8);g.fillRect(-3,1.47,1.47,1.47);g.fillRect(1.53,1.47,1.47,1.47)
  g.restore()
}
export function setServiceMenu(item){
  const select=document.getElementById('serviceLine')
  document.getElementById('servicePlan').hidden=!item?.platform
  if(!item?.platform)return
  select.replaceChildren()
  const options=item.platform.departures
  const current=item.departure||options[0]
  for(let i=0;i<options.length;i++){
    const d=options[i],row=document.createElement('option')
    const suffix=destinationSign(d).toLocaleLowerCase('es').replace(/(^|\s)\p{L}/gu,x=>x.toLocaleUpperCase('es'))
    row.textContent='L'+d.line+' · '+suffix+' → '+d.next.name
    row.value=String(i)
    row.selected=d===current
    select.append(row)
  }
}
