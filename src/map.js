import { channelOutline } from './travesia.js'
import { activities,activityMatches,activityMarkers,atEntrance,beginActivity,categories } from './actividades.js'
import { addLocalMatches, localMarkers, localMatches, shopAccess } from './map-fronts.js'
import { lineTrace, requestLater, ridingLine } from './platforms.js'
import { paintBusLine, upcoming, lineMatches, stopMarkers, busSymbol, setServiceMenu } from './map-transit.js'
import { shore as lake,island,bridge } from './lago-plan.js'
import { paintSports, venueAt } from './map-sports.js'
import { otherViews } from './arrivals.js'
import { districtMarkers, markerAt, orderedPlaces, visiblePlaces } from './map-places.js'
import { focusNav } from './pad-menu.js'
import { tours, stopName, itinerary, stopsFor } from './tours.js'
import { clamp, distance, heading, len2, mix } from './math.js'
import { EXTENT } from './geo.js'
import { drawAerial } from './aerial.js'
import { resizeCanvas } from './calidad.js'
import { MapTiles } from './map-base.js'
import { cornerMatches, terms, landmarksFor, lugarPrincipal, tip } from './search.js'
import { cablePath, districts, places, quays, destination } from './almeria.js'
import { asDistance, at } from './simulation.js'

export const icon=(name,size=21)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="#i-'+name+'"></use></svg>'
const accent='#ffca55', main='#f2ebd6', sea='#23647a'
const palette={park:'#3a6154',sand:'#aa966d',plaza:'#605e56',water:sea,pitch:'#477860',rock:'#454139',parking:'#43484d',fields:'#454c3e',river:'#695f4a'}

function setup(canvas,w,h){
  const scale=Math.min(2,window.devicePixelRatio || 1)
  resizeCanvas(canvas,Math.round(w*scale),Math.round(h*scale))
  const g=canvas.getContext('2d')
  g.setTransform(scale,0,0,scale,0,0)
  g.clearRect(0,0,w,h)
  return g
}
function line(g,points){
  if (!points.length) return
  g.moveTo(points[0][0],points[0][1])
  for(let i=1;i<points.length;i++)g.lineTo(points[i][0],points[i][1])
}
function polygon(g,p,fill) {
  g.fillStyle=fill;g.beginPath();line(g,p);g.closePath();g.fill()
}
function circle(g,x,y,r,c) {
  g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
}
function paintVoyage(g,{gates,index},scale){
  g.save()
  polygon(g,channelOutline,'#22cbd12e')
  g.setLineDash([6/scale,5/scale])
  g.lineWidth=1.41/scale
  g.strokeStyle='#c7f7ff75'
  g.stroke()
  g.setLineDash([])
  for(let i=1;i<gates.length;i++){
    const current=i===index
    const paint=current?accent:i<index?'#83ecc0':'#e5f4fb93'
    g.strokeStyle=paint
    g.lineWidth=(current?2.36:1.55)/scale
    g.beginPath()
    g.moveTo(...gates[i-1].p)
    g.lineTo(...gates[i].p)
    g.stroke()
    for(const [x,z] of gates[i].buoys){
      if(current)circle(g,x,z,5.22/scale,'#172436')
      circle(g,x,z,(current?3.922:2.442)/scale,paint)
    }
  }
  g.restore()
}
function arrow(g,x,y,angle,size) {
  g.save();g.translate(x,y);g.rotate(angle);g.scale(size,size)
  g.shadowColor='#08171c';g.shadowBlur=6
  g.beginPath();g.moveTo(0,-1.06);g.lineTo(.71,.81);g.lineTo(0,.52);g.lineTo(-.71,.81);g.closePath()
  g.lineJoin='round';g.lineWidth=.2;g.strokeStyle='#111f24';g.stroke()
  g.fillStyle=accent;g.fill()
  g.restore()
}
function star(g,x,y,size){
  g.beginPath()
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,r=i%2?size*.42:size
    g.lineTo(x+Math.sin(a)*r,y-Math.cos(a)*r)
  }
  g.fillStyle='#192630';g.fill()
}
function pin(g,x,y,selected,activity=false){
  g.save();g.translate(x,y);g.fillStyle=selected?accent:'#fc805c'
  g.beginPath();g.moveTo(0,1);g.bezierCurveTo(0,1,-10,-10,-10,-16)
  g.arc(0,-16,10,Math.PI,0);g.bezierCurveTo(10,-10,0,1,0,1);g.fill()
  if(activity){
    g.strokeStyle='#16262d';g.lineWidth=1.8;g.stroke()
    star(g,0,-16,7.2)
  }else circle(g,0,-16,4,'#10232e')
  g.restore()
}
function label(g,s,x,y,font,color='#fff') {
  g.font=font;g.textAlign='center';g.textBaseline='middle'
  g.lineWidth=3.5;g.strokeStyle='#152228bd';g.lineJoin='round';g.strokeText(s,x,y)
  g.fillStyle=color;g.fillText(s,x,y)
}

// The old quarter fits into a few pixels at city scale. Offset only the
// labels that would hide the position arrow or another numbered stop.
export function routeBadges(labels,xy,player,w,h){
  const marks=[]
  for(const {p,n} of labels){
    const [x,y]=xy(p)
    if(x<-35||y<-35||x>w+35||y>h+35)continue
    let best=Infinity,chosen
    for(const r of [0,32,49,66])for(let i=0;i<(r?16:1);i++){
      const u=x+r*Math.cos(i*Math.PI/8),v=y+r*Math.sin(i*Math.PI/8)
      let cost=r
      if(Math.min(u,v,w-u,h-v)<15)cost+=250
      if(len2(u-player[0],v-player[1])<31)cost+=300
      if(u>w-72 && Math.abs(v-h*(w<=750?.43:.5))<109)cost+=175
      for(const mark of marks)if(len2(mark.u-u,mark.v-v)<28)cost+=390
      for(const other of labels)if(other.n!==n){
        const q=xy(other.p)
        const d=len2(q[0]-u,q[1]-v)
        if(r && d<20)cost+=31
      }
      if(cost<best){best=cost;chosen={u,v,x,y,n}}
      if(!cost)break
    }
    marks.push(chosen)
  }
  return marks
}

// Coste de rehacer la lista, en ms, a partir del cual el buscador agrupa las pulsaciones.
const SEARCH_SLOW=40
export class Atlas {
  constructor(city) {
    this.city=city
    this.paths={main:new Path2D(),normal:new Path2D(),foot:new Path2D()}
    this.shore=new Path2D()
    line(this.shore,city.land.coast.points);this.shore.closePath()
    this.areas=Object.create(null)
    for(const a of city.map.areas){
      if(a.kind==='pitch' && city.map.source==='local' && city.pitches.some(f=>f.track &&
        a.points.every(([x,z])=>Math.abs(x-f.x)<78 && Math.abs(z-f.z)<106)))continue
      const kind=city.land.ramblasGredos?.includes(a)?'river':a.kind
      const path=(this.areas[kind]??=new Path2D())
      line(path,a.points);path.closePath()
    }
    for(const points of city.land.channel.outlines){
      const path=(this.areas.river??=new Path2D())
      line(path,points);path.closePath()
    }
    this.trails=new Path2D()
    line(this.trails,cablePath)
    for(const trail of city.litoral?.trails||[])line(this.trails,trail.points)
    this.paths.foot.addPath(this.trails)
    this.tiles=new MapTiles((g,side,x,z,scale)=>this.tile(g,side,x,z,scale),()=>this.refresh?.())
    for (const e of city.net.edges) {
      const path=this.paths[e.road.foot?'foot':e.road.major?'main':'normal']
      path.moveTo(...e.a);path.lineTo(...e.b)
    }
    this.names=city.net.streets
  }
  // Solo las vías de alrededor: trazar la red entera cuesta lo mismo en cada tesela.
  roads(x,z,half){
    const paths={main:new Path2D(),normal:new Path2D(),foot:new Path2D(this.trails)}
    for(const e of this.city.net.grid.near(x,z,half)){
      const path=paths[e.road.foot?'foot':e.road.major?'main':'normal']
      path.moveTo(...e.a);path.lineTo(...e.b)
    }
    return paths
  }
  tile(g,side,x,z,scale){
    const half=side*.5/scale
    g.fillStyle='#242e36';g.fillRect(0,0,side,side)
    g.translate(side*.5,side*.5);g.scale(scale,scale);g.translate(-x,-z)
    const {variant}=this.tiles
    this.ground(g,x,z,half*Math.SQRT2,half,scale,false,variant.includes('a'),variant.includes('d'))
  }
  // El minimapa y el navegador del coche usan escalas distintas. Cada
  // uno necesita solo la última consulta de calles y manzanas. La ciudad
  // ya está construida y las celdas no cambian al girar la cámara.
  miniLayout(g,x,z,r){
    const key=g.canvas===this.display?'dashboardLayout':'miniLayoutData'
    const {blocks,net:{grid}}=this.city
    const a=blocks.key(x-r,z-r),b=blocks.key(x+r,z+r)
    const c=grid.key(x-r,z-r),d=grid.key(x+r,z+r)
    const old=this[key]
    if(old && old.a===a && old.b===b && old.c===c && old.d===d)return old
    const lots=[]
    let batch=0,path
    for(const building of blocks.rect(x-r,z-r,x+r,z+r)){
      if(batch++%24===0){
        path=new Path2D()
        lots.push(path)
      }
      line(path,building.points)
      if(building.holes)for(const ring of building.holes)line(path,ring)
    }
    const roads=[new Path2D(),new Path2D(),new Path2D()]
    for(const e of grid.near(x,z,r)){
      const path=roads[e.road.foot?0:e.road.major?2:1]
      path.moveTo(e.a[0],e.a[1]);path.lineTo(e.b[0],e.b[1])
    }
    return this[key]={a,b,c,d,lots,roads}
  }
  // El fondo del minimapa no cambia al girar la cámara ni al dar unos
  // pasos. Se guarda con el norte arriba en un lienzo auxiliar que cubre
  // el círculo visible y medio radio más, y cada repintado lo copia
  // girado. Solo se rehace cuando el jugador agota ese margen, cuando el
  // zoom se aparta un 8 % (los grosores se fijan en píxeles) o cuando
  // cambian el tamaño o la densidad. Con densidad 1 se guarda a 1,5×
  // para que el giro no emborrone las líneas finas. El lado no pasa de
  // 1,5 × 220 px × 2: 435.600 píxeles, 1,66 MiB.
  backdrop(g,size,x,z,scale,yaw){
    const dpr=g.canvas.width/size
    const density=Math.max(dpr,Math.min(2,dpr*1.5))
    const side=Math.ceil(size*density*1.5)
    let c=this.base
    if(!c || c.side!==side || c.density!==density || Math.abs(Math.log(scale/c.scale))>.077 ||
       Math.max(Math.abs(x-c.x),Math.abs(z-c.z))+(size*.5+1)/scale>c.half){
      const canvas=c?.canvas||document.createElement('canvas')
      resizeCanvas(canvas,side,side)
      const b=canvas.getContext('2d',{alpha:false})
      // Sin memoria para el lienzo se dibuja como antes, en vectorial.
      if(!b){this.releaseMini();return false}
      const k=scale*density,half=side*.5/k
      b.setTransform(1,0,0,1,0,0)
      b.fillStyle='#293440';b.fillRect(0,0,side,side)
      b.setTransform(k,0,0,k,side*.5-x*k,side*.5-z*k)
      this.ground(b,x,z,half,half,scale,true,false,half<2500)
      c=this.base={canvas,side,density,scale,k,x,z,half}
    }
    // Las esquinas quedan fuera del círculo del radar y pueden no estar
    // cubiertas por la copia.
    g.fillStyle='#293440';g.fillRect(0,0,size,size)
    const q=scale/c.k
    g.save()
    g.translate(size*.5,size*.5);g.rotate(-yaw);g.scale(q,q)
    g.drawImage(c.canvas,(c.x-x)*c.k-side*.5,(c.z-z)*c.k-side*.5)
    g.restore()
    return true
  }
  // Al cambiar de plano, entrar en una sala u ocultar la página. El
  // siguiente repintado de la calle lo reconstruye.
  releaseMini(){
    if(!this.base)return
    resizeCanvas(this.base.canvas,1,1)
    this.base=null
  }
  // Las fotos se sueltan al cerrar el mapa. Mientras se decodifican de
  // nuevo se pinta el callejero.
  get ortho(){return !!(this.showAerial && this.aerial?.length)}
  // Mar, zonas, edificios y vías, en metros. `half` es medio lado visible.
  ground(g,x,z,range,half,scale,mini,ortho,detail){
    g.fillStyle=sea;g.fill(this.shore)
    if(this.city.land.coast.coarse)for(const p of quays)polygon(g,p,'#47535b')
    for(const [kind,path] of Object.entries(this.areas)) {g.fillStyle=palette[kind]||'#585553';g.fill(path)}
    if(this.city.land.lagoon && Math.abs(x-3016)<range+110 && Math.abs(z-1490)<range+110){
      polygon(g,lake,sea)
      polygon(g,island,palette.plaza)
      g.save();g.translate(bridge.x,bridge.z);g.rotate(bridge.a)
      g.fillStyle='#be966a';g.fillRect(-11,-1.62,22,3.24);g.restore()
    }
    if (!mini) {
      g.strokeStyle='#c3f6ff0b'
      g.lineWidth=1/scale
      const step=scale>.39?100:500
      g.beginPath()
      for(let xx=Math.floor((x-range)/step)*step;xx<x+range;xx+=step){ g.moveTo(xx,z-range);g.lineTo(xx,z+range) }
      for(let zz=Math.floor((z-range)/step)*step;zz<z+range;zz+=step){g.moveTo(x-range,zz);g.lineTo(x+range,zz)}
      g.stroke()
    }
    if(ortho)drawAerial(g,this.aerial,x,z,range)
    const layout=mini?this.miniLayout(g,x,z,range):null
    if (!ortho && detail) {
      g.fillStyle=mini?'#53606c':'#42515c'
      // fill() closes every subpath, including reversed courtyards. On a
      // large current path, explicitly calling closePath for each plot made
      // Chromium rescan all preceding polygons on every call. Short batches
      // are also much cheaper to rasterise than one path for the whole view.
      if(layout){
        for(const path of layout.lots)g.fill(path)
      }else{
        let batch=0
        g.beginPath()
        for(const b of this.city.blocks.rect(x-half,z-half,x+half,z+half)){
          line(g,b.points)
          if(b.holes)for(const ring of b.holes)line(g,ring)
          if(++batch%24===0){g.fill();g.beginPath()}
        }
        g.fill()
      }
    }
    g.lineJoin='round';g.lineCap='round'
    if(!ortho)paintSports(g,this.city,x,z,range,scale)
    if (mini) {
      const groups=layout.roads
      for(let i=0;i<groups.length;i++){
        g.lineWidth=[1.6,4.7,7.7][i]/scale;g.strokeStyle=['#a3b1b886','#c6cecb','#f1e8ce'][i]
        g.stroke(groups[i])
      }
    } else if(!ortho || this.city.map.source!=='local') {
      if(ortho)g.globalAlpha=.31
      const roads=half<1300?this.roads(x,z,half+12):null
      for(const k of ['foot','normal','main']) {
        if (k==='foot' && scale<.22)continue
        g.lineWidth=k==='main'?Math.max(1.38/scale,8):k==='normal'?Math.max(.69/scale,4.15):Math.max(.55/scale,1.56)
        g.strokeStyle=k==='main'?main:k==='foot'?'#667480':scale>.19?'#aab5bc':'#708189'
        g.stroke(roads?roads[k]:this.paths[k])
      }
      g.globalAlpha=1
    }
  }
  paint(g,w,h,center,scale,yaw,sim,mini=false,selected=null,preview=null,visited=false,busLayer=false,localLayer=null) {
    const [x,z]=center, css=Math.cos(yaw), sn=Math.sin(yaw)
    const xy=p=>[(p[0]-x)*scale*css+(p[1]-z)*scale*sn+w*.5,(p[1]-z)*scale*css-(p[0]-x)*scale*sn+h*.5]
    const range=Math.hypot(w,h)/scale*.5
    // El navegador del coche estira su lienzo y sigue en vectorial.
    const cached=mini && g.canvas!==this.display && this.backdrop(g,w,x,z,scale,yaw)
    if(mini){
      if(!cached){g.fillStyle='#293440';g.fillRect(0,0,w,h)}
    }else{
      g.fillStyle='#242e36';g.fillRect(0,0,w,h)
      const ortho=this.ortho,detail=scale>.38 && range<2500
      this.tiles.draw(g,w,h,center,scale,(ortho?'a':'')+(detail?'d':''))
    }
    g.save()
    g.translate(w*.5,h*.5);g.scale(scale,scale);g.rotate(-yaw);g.translate(-x,-z)
    if(mini && !cached)this.ground(g,x,z,range,range,scale,true,false,range<2500)
    const paintStreet=(entries,color,width)=>{
      g.beginPath()
      for (const name of entries){
        const street=this.city.net.names.get(name)
        if(!street)continue
        for(const e of street.edges){g.moveTo(...e.a);g.lineTo(...e.b)}
      }
      g.strokeStyle=color;g.lineWidth=width/scale;g.stroke()
    }
    if(visited && !mini)paintStreet(sim.visited,'#40d7b7',4)
    if(selected?.edges)paintStreet([selected.name],'#fff4bf',8.4)
    if(sim.voyage)paintVoyage(g,sim.voyage,scale)
    const transit=selected?.departure||ridingLine(sim.passenger)
    if(transit)paintBusLine(g,scale,transit,mini,sim.passenger?.alight)
    const route=selected && !selected.reach?preview:sim.walkPreview||sim.route
    const drive=sim.drive && !route?.parkedAt
    if (route) {
      const legs=route.legs||[route]
      g.beginPath()
      for(const leg of legs){
        if(!route.legs)g.moveTo(sim.player.x,sim.player.z)
        else g.moveTo(...leg.points[0])
        for(let i=Math.min(leg.cursor+1,leg.points.length-1);i<leg.points.length;i++)g.lineTo(...leg.points[i])
      }
      g.strokeStyle='#573f24';g.lineWidth=(mini?7:8)/scale;g.stroke()
      g.strokeStyle=accent;g.lineWidth=(mini?4.7:5.1)/scale;g.stroke()
    }
    g.restore()
    let hits
    if (!mini) {
      const boxes=localLayer?.panels?.slice()||[]
      const player=xy(at(sim.voyage||sim.player))
      boxes.push([...player,33,33])
      const end=selected||sim.goal
      if(end){
        const [u,v]=xy(destination(end,drive))
        boxes.push(end.activity?[u,v-12,24,30]:[u,v,23,38])
      }
      if(route?.labels)for(const m of routeBadges(route.labels,xy,player,w,h))boxes.push([m.u,m.v,26,26])
      const free=(x0,y0,ww,hh)=>{
        if(boxes.some(([u,v,a,b])=>Math.abs(x0-u)<(a+ww)*.5+7 && Math.abs(y0-v)<(b+hh)*.5+4))return false
        boxes.push([x0,y0,ww,hh]);return true
      }
      const plans=localLayer?.plans,byDistrict=localLayer==='districts'||localLayer?.corners
      if(plans)hits=activityMarkers(plans,xy,w,h,selected,localLayer.panels,destination(selected,drive))
      else if(byDistrict)hits=districtMarkers(sim,xy,w,h,selected,localLayer.corners)
      else{
        const marks=stopMarkers(sim,xy,w,h,scale,selected,busLayer)
        const other=visiblePlaces(sim,xy,w,h,scale,selected)
        hits=marks.concat(other.filter(q=>!marks.some(s=>len2(q.u-s.u,q.v-s.v)<17)))
      }
      if(!plans && !byDistrict)localMarkers(this.city,xy,hits,w,h,scale,localLayer,selected)
      for(const {item,u,v,pin} of hits){
        if(pin)continue
        if(item.activity){
          boxes.push([u,v,13,13])
          circle(g,u,v,8.6,'#16262d')
          circle(g,u,v,6.8,accent)
          star(g,u,v,5.12)
          continue
        }
        if(item.premise || item.bikeId!=null || item.dock!=null){
          boxes.push([u,v,10,10])
          circle(g,u,v,5.1,'#15222d')
          circle(g,u,v,3.4,item.bikeId!=null?'#72d5ff':item.dock!=null?'#ff8e69':item.door?'#c6c7f7':'#6be4bd')
          continue
        }
        if(item.platform || item.reach){
          boxes.push([u,v,19,19])
          busSymbol(g,u,v,(item.reach && item.reach===sim.passenger?.alight) ||
            item.platform && item.platform===selected?.platform)
          continue
        }
        boxes.push([u,v,11,10])
        circle(g,u,v,6.6,'#16262d')
        circle(g,u,v,4.45,sim.found.has(item.id)?'#60dbc0':accent)
      }
      const names=new Set()
      for(const hit of hits){
        const {u,v,text}=hit
        if(!text)continue
        const font='bold 12px Arial'
        g.font=font
        const width=g.measureText(text).width+2
        const dy=hit.pin?31:20,dx=width/2+(hit.pin?22:15)
        for(const [a,b] of [[u,v-dy],[u,v+dy],[u+dx,v],[u-dx,v]]){
          if(a<width*.5+4 || a>w-width*.5-4 || b<9 || b>h-9)continue
          if(!free(a,b,width,18))continue
          label(g,text,a,b,font,hit.pin?accent:undefined)
          names.add(text.toUpperCase())
          hit.box=[a,b,width,18]
          break
        }
      }
      if(scale<.7 && !byDistrict)for(const [name,X,Z] of districts){
        const [u,v]=xy([X,Z])
        if(u<0||v<0||u>w||v>h || names.has(name.toUpperCase()))continue
        if(free(u,v,name.length*8,18)) label(g,name.toUpperCase(),u,v,'bold 12px Arial','#c8d8e6')
      }
      if (scale>.24) {
        const font=scale>1.3?'bold 13px Arial':'bold 11px Arial'
        for(const item of this.names){
          if (item.len*scale<96 || names.has(item.name.toUpperCase())) continue
          const [u,v]=xy(item.p)
          if (u<0 || v<0 || u>w || v>h) continue
          let a=Math.atan2(item.edge.dz,item.edge.dx)
          if (Math.cos(a)<0) a+=Math.PI
          const fw=item.name.length*6.3
          if (!free(u,v,fw*Math.abs(Math.cos(a))+16,fw*Math.abs(Math.sin(a))+14))continue
          g.save();g.translate(u,v);g.rotate(a)
          label(g,item.name,0,0,font)
          g.restore()
        }
      }
    } else {
      for (const p of places) {
        const [u,v]=xy(sim.resolve(p).p)
        if (len2(u-w*.5,v-h*.5)>w*.45)continue
        circle(g,u,v,4,'#19252e')
        circle(g,u,v,2.7,sim.found.has(p.id)?'#67e1be':accent)
      }
    }
    if(!sim.drive){
      const [u,v]=xy(at(sim.car))
      g.save();g.translate(u,v);g.rotate(sim.car.yaw-yaw)
      g.strokeStyle='#142329';g.lineWidth=4
      g.fillStyle='#fbfcfb';g.strokeRect(-4,-7,8,14);g.fillRect(-4,-7,8,14)
      g.fillStyle='#536571';g.fillRect(-3,-4,6,6)
      g.restore()
    }
    if(sim.goal && !selected) pin(g,...xy(destination(sim.goal,drive)),false)
    if(route?.labels){
      const marks=routeBadges(route.labels,xy,xy(at(sim.voyage||sim.player)),w,h)
      for(const {u,v,x,y} of marks)if(u!==x || v!==y){
        g.beginPath();g.moveTo(x,y);g.lineTo(u,v)
        g.strokeStyle='#10232e';g.lineWidth=5;g.stroke()
        g.strokeStyle=accent;g.lineWidth=2;g.stroke()
      }
      for(const {u,v,n} of marks){
        circle(g,u,v,13,'#10232e')
        circle(g,u,v,10.5,accent)
        g.font='bold 13px Arial';g.textAlign='center';g.textBaseline='middle'
        g.fillStyle='#192532';g.fillText(String(n),u,v+.5)
      }
    }else if(selected) pin(g,...xy(destination(selected,drive)),true,selected.activity)
    const [ax,ay]=xy(at(sim.voyage||sim.player))
    if(!mini) circle(g,ax,ay,23,'#ffc55449')
    arrow(g,ax,ay,(sim.voyage?.yaw??(sim.drive||sim.passenger||sim.rider?sim.player.yaw:sim.camera.yaw))-yaw,mini?12.4:15.7)
    if (mini) {
      const x0=w/2-Math.sin(yaw)*(w/2-12),y0=h/2-Math.cos(yaw)*(h/2-12)
      circle(g,x0,y0,9,'#101c22ed')
      label(g,'N',x0,y0+.3,'bold 11px Arial')
    }
    return hits
  }
  mini(canvas,sim) {
    const size=canvas.clientWidth
    if(!size) return
    if(sim.room){
      this.releaseMini()
      return sim.room.drawMap(setup(canvas,size,size),size,sim)
    }
    if(sim.voyage)return this.paint(setup(canvas,size,size),size,size,at(sim.voyage),size/319,sim.voyage.yaw,sim,true)
    const scale=size/(sim.drive?311+Math.abs(sim.car.speed)*4.5:171)
    this.paint(setup(canvas,size,size),size,size,at(sim.player),scale,sim.camera.yaw,sim,true)
  }
  // El dibujo por software lee los píxeles. Con WebGL la opción solo
  // encarece la subida del lienzo a la gráfica.
  dashboard(sim,readable=true){
    if(!this.display){
      this.display=document.createElement('canvas')
      this.display.width=this.display.height=256
    }
    const g=this.display.getContext('2d',{willReadFrequently:readable})
    g.setTransform(1,0,0,2,0,0)
    const speed=Math.abs(sim.car.speed)
    this.paint(g,256,128,at(sim.car),256/(250+speed*3.1),sim.car.yaw,sim,true)
    g.fillStyle='#0c1525e6'
    g.fillRect(0,104,256,24)
    g.font='bold 14px sans-serif';g.textAlign='left';g.textBaseline='middle'
    g.fillStyle='#fff'
    let label=sim.goal?.name||sim.location.name
    if(g.measureText(label).width>169)g.font='bold 12px sans-serif'
    if(g.measureText(label).width>169){
      while(label.length>4 && g.measureText(label+'…').width>169)label=label.slice(0,-1).trimEnd()
      label+='…'
    }
    g.fillText(label,7,116,169)
    g.font='bold 14px sans-serif'
    g.textAlign='right';g.fillStyle=accent
    g.fillText(sim.goal?asDistance(sim.walkPreview?.total??sim.remaining):Math.round(speed*3.6)+' km/h',249,116)
    return this.display
  }
}

// El callejero trae algunos nombres en minúscula («acceso al Aeropuerto»).
const capital=text=>text?text[0].toLocaleUpperCase('es')+text.slice(1):text
// «Aparecer» avisa de que el botón traslada al instante, sin recorrer la
// ruta que se ve al lado. La descripción acompaña solo a ese rótulo.
const jumpHints={goFoot:'Viaje instantáneo: apareces a pie en el destino',goCar:'Viaje instantáneo: apareces en el destino con el coche'}
export function jumpLabel(id,text,doc=document){
  const button=doc.getElementById(id)
  button.lastChild.textContent=text
  if(text.startsWith('Aparecer'))button.title=jumpHints[id]
  else button.removeAttribute('title')
}

export class BigMap {
  constructor(canvas,atlas,sim,handlers){
    this.canvas=canvas; this.atlas=atlas;this.sim=sim;this.handlers=handlers
    this.scale=.35; this.focus=at(sim.player); this.selected=null
    this.input=document.getElementById('search')
    this.list=document.getElementById('matches')
    this.selection=document.getElementById('selection')
    this.alt=document.getElementById('otherView')
    this.options=document.getElementById('viewOptions')
    this.entry=document.getElementById('entryOptions')
    // La cruceta emite cambios consecutivos y necesita conservar el foco.
    const finishChange=e=>{if(e.isTrusted && !focusNav())e.target.blur()}
    this.shared=document.getElementById('otherPlans')
    this.shared.onchange=e=>{
      const other=this.plans?.find(item=>item.activity===this.shared.value)
      if(other)this.select(other)
      finishChange(e)
    }
    this.entry.onchange=finishChange
    this.alt.onclick=()=>{
      const view=this.views?.[this.entry.selectedIndex]
      if(view && this.sim.visit(view.place,false)){
        this.handlers.close()
        if(!this.sim.room && !this.sim.ride && !this.sim.passenger && !this.sim.training)this.sim.announce(view.place.name)
      }
    }
    this.held=new Map()
    this.tab='places'
    this.order=document.getElementById('placeOrder')
    this.filter=document.getElementById('activityFilter')
    for(const [key,name] of Object.entries(categories))this.filter.add(new Option(name,key))
    this.filter.onchange=e=>{this.results();this.select(null);finishChange(e)}
    document.getElementById('serviceLine').onchange=e=>{
      const item=this.selected
      if(item?.platform)this.select({...item,departure:item.platform.departures[+e.target.value]})
      finishChange(e)
    }
    document.getElementById('wholeLine').onclick=()=>{
      const route=lineTrace(this.selected?.departure)
      if(route)this.overview(route)
    }
    this.order.onchange=e=>{this.results();this.select(null);finishChange(e)}
    this.hits=[]
    this.tabs=document.querySelectorAll('#mapTabs button')
    for (const btn of this.tabs)btn.onclick=()=>{
      this.tab=btn.dataset.tab
      if(this.tab==='activities')this.filter.value='all'
      for(const b of this.tabs)b.setAttribute('aria-pressed',String(b===btn))
      this.input.value=''
      this.results();this.select(null)
    }
    this.input.addEventListener('input',()=>{
      // Donde rehacer la lista es rápido se responde a cada tecla. Donde
      // cuesta, como en un móvil modesto, el teclado iba un paso por detrás:
      // allí se espera a que la escritura haga una pausa.
      const wait=this.searchCost>SEARCH_SLOW?Math.min(180,this.searchCost*1.5):0
      clearTimeout(this.searchTimer)
      this.searchTimer=wait?setTimeout(()=>this.applySearch(),wait):0
      if(!wait)this.applySearch()
      if(this.selected)this.select(null)
      else if(this.tab==='activities' || this.localMode==='corners' || this.localMode==='districts'){
        clearTimeout(this.mapTimer)
        this.mapTimer=setTimeout(()=>this.redraw(),85+wait)
      }
    })
    this.input.addEventListener('focus',()=>{if(!this.quiet && this.selected && canvas.clientWidth<=750)this.select(null)})
    this.input.addEventListener('keydown',e=>{
      if(e.key!=='Enter' || e.isComposing)return
      // El foco pasa a la ficha: la misma pulsación no debe activar su botón.
      e.preventDefault()
      // Intro con pulsaciones aún agrupadas debe abrir el resultado de lo escrito.
      if(this.searchTimer)this.applySearch()
      if(!e.repeat)this.list.querySelector('button')?.click()
    })
    canvas.addEventListener('wheel',e=>{
      e.preventDefault();this.zoom(Math.exp(-e.deltaY*.0019),e.offsetX,e.offsetY)
    },{passive:false})
    canvas.addEventListener('pointerdown',e=>{
      canvas.setPointerCapture(e.pointerId)
      this.held.set(e.pointerId,[e.offsetX,e.offsetY]);this.moved=this.held.size>1?10:0
    })
    canvas.addEventListener('pointermove',e=>{
      const a=this.held.get(e.pointerId)
      if(!a)return
      const b=[e.offsetX,e.offsetY]
      this.held.set(e.pointerId,b)
      this.moved+=distance(a,b)
      if(this.held.size===2) {
        const other=[...this.held.values()].find(p=>p!==b)
        this.zoom(distance(other,b)/Math.max(1,distance(other,a)),(other[0]+b[0])/2,(other[1]+b[1])/2)
      } else {
        this.focus=[this.focus[0]+(a[0]-b[0])/this.scale,this.focus[1]+(a[1]-b[1])/this.scale]
        this.redrawSoon()
      }
    })
    canvas.addEventListener('pointerup',e=>{
      this.held.delete(e.pointerId)
      if(this.moved<6) this.pick(e.offsetX,e.offsetY)
    })
    canvas.addEventListener('pointercancel',e=>this.held.delete(e.pointerId))
    document.getElementById('plus').onclick=()=>this.zoom(1.48)
    document.getElementById('minus').onclick=()=>this.zoom(1/1.48)
    document.getElementById('locate').onclick=()=>{this.focus=at(this.sim.voyage||this.sim.player);this.scale=1.19;this.redraw()}
    document.getElementById('planRoute').onclick=()=>{
      if(this.selected?.reach){
        if(requestLater(this.sim,this.selected.reach))handlers.close()
        return
      }
      if(this.sim.taxiRank){
        if(this.selected && this.sim.bookTaxi(this.selected))handlers.close()
        return
      }
      if(this.choice)this.sim.startTour(this.choice.id,this.choice.index)
      else if(this.selected && !this.guided)this.sim.target(this.selected)
      handlers.close()
    }
    document.getElementById('stopRoute').onclick=()=>{this.sim.target(null);handlers.close()}
    document.getElementById('clearPick').onclick=()=>{
      this.select(null)
      if(!focusNav())return
      const row=this.origin?.isConnected && !this.origin.hidden?this.origin:this.list.querySelector('button')
      ;(row||this.input).focus()
    }
    document.getElementById('goCar').onclick=()=>this.goto(true)
    document.getElementById('goFoot').onclick=()=>this.goto(false)
    document.getElementById('resetSearch').onclick=()=>{
      this.input.value=''
      this.results()
      this.select(null)
      this.input.focus()
    }
    document.getElementById('seeCar').onclick=e=>this.choose(e.currentTarget,{name:'Mi coche',p:at(this.sim.car),icon:'car',parked:true})
    document.getElementById('fitRoute').onclick=()=>this.overview()
  }
  // Al abrir el mapa el cursor queda en el buscador sin cerrar la ficha
  // del destino en curso, que en ventanas estrechas cede su sitio al
  // tocar el campo.
  focusSearch(){
    this.quiet=true
    this.input.focus({preventScroll:true})
    this.quiet=false
  }
  choose(row,item){
    this.input.blur()
    this.select(item,true)
    this.enterCard(row)
  }
  // Con teclado o mando, seguir en la acción principal de la ficha. Al
  // cerrarla se vuelve a la fila de la que se venía.
  enterCard(row){
    this.origin=row
    if(!focusNav() || this.selection.hidden || this.selection.contains(document.activeElement))return
    for(const wanted of ['.go .primary','.go button','#clearPick']){
      const button=[...this.selection.querySelectorAll(wanted)].find(b=>!b.disabled && b.getClientRects().length)
      if(button){button.focus({preventScroll:true});return}
    }
  }
  update(atlas,sim){
    // La lista se completa al desplazarla. Sus botones y los cierres de
    // fill pueden conservar el mundo anterior aunque el mapa esté oculto.
    // Vaciarla solo al cambiar de plano. Al volver del álbum o de Hoy se
    // sigue necesitando la búsqueda, la escala y el elemento con el foco.
    this.release()
    clearTimeout(this.statusTimer)
    this.list.onscroll=null
    this.list.replaceChildren()
    this.reveal=this.origin=this.plans=this.filtered=this.districtList=null
    this.preview=this.selected=this.choice=null
    this.views=[]
    this.hits=[]
    this.held.clear()
    this.found=0
    this.atlas=atlas
    this.sim=sim
  }
  get guided(){
    const {goal,route,taxiRank}=this.sim
    return !taxiRank && goal===this.selected && !!(this.sim.walkPreview || route?.cycleTrip || route?.guidedWalk)
  }
  open(showPlans=false,activity){
    this.plans=null
    const booking=!!this.sim.taxiRank
    const trip=ridingLine(this.sim.passenger)
    this.filter.querySelector('[value="people"]').hidden=!this.sim.city.encuentros?.length
    if(this.filter.selectedOptions[0]?.hidden)this.filter.value='all'
    this.order.querySelector('[value="bikes"]').hidden=!this.sim.city.bicycles?.length
    this.order.querySelector('[value="scooters"]').hidden=!this.sim.city.docks?.length
    for(const mode of ['shops','doors'])this.order.querySelector('[value="'+mode+'"]').hidden=!this.sim.city.frontage?.some(t=>(t.kind==='door')===(mode==='doors'))
    this.order.querySelector('[value="platforms"]').hidden=!this.sim.city.services?.length
    this.order.querySelector('[value="trip"]').hidden=!trip
    if(!trip && this.order.value==='trip' || this.order.selectedOptions[0]?.hidden)this.order.value='all'
    document.querySelector('#map header h2').textContent=booking?'Destino del taxi':trip?'Surbus · L'+trip.line:'Mapa'
    document.getElementById('map').classList.toggle('booking',booking)
    document.getElementById('planRoute').disabled=false
    document.getElementById('planRoute').firstElementChild.innerHTML=icon(booking?'car':'nav')
    document.querySelector('#mapTabs [data-tab="tours"]').hidden=booking
    document.querySelector('#mapTabs [data-tab="activities"]').hidden=booking
    if(showPlans || booking || trip){
      this.tab=showPlans && !booking?'activities':'places'
      this.filter.value='all'
      for(const b of this.tabs)b.setAttribute('aria-pressed',String(b.dataset.tab===this.tab))
      this.order.value=trip?'trip':'all'
    }
    this.input.value=''
    this.focus=at(this.sim.voyage||this.sim.player);this.scale=.46
    this.held.clear()
    this.results()
    if(showPlans && !booking){
      if(activity)this.reveal(this.filtered.findIndex(item=>item.activity===activity))
      const row=activity && [...this.list.querySelectorAll('.planRow')].find(el=>el.dataset.activity===activity)
      if(row){
        row.scrollIntoView({block:'nearest'})
        this.choose(row,this.plans.find(item=>item.activity===activity))
      }else{
        this.select(null)
        if(document.body.classList.contains('padNav'))this.list.querySelector('button')?.focus({preventScroll:true})
      }
    }else if(booking)this.select(this.sim.goal||places[30],true)
    else if(trip){this.select(null);this.overview(lineTrace(trip))}
    else if(this.sim.tour)this.selectTour(this.sim.tour)
    else this.select(this.sim.goal,false)
    document.getElementById('stopRoute').hidden=booking||!this.sim.goal||!!this.sim.passenger
    document.getElementById('seeCar').hidden=this.sim.drive
  }
  get offset(){
    const width=this.canvas.clientWidth
    const h=this.canvas.clientHeight
    // El alto de la ficha varía según el nombre, las indicaciones y los
    // planes de la misma entrada. Centrar el pin en el hueco visible.
    if(this.selected?.activity || this.tab==='activities'){
      const panel=this.list.parentElement
      const side=panel.offsetWidth<width*.55
      const left=side?panel.offsetLeft+panel.offsetWidth:0
      const top=side?0:panel.offsetTop+panel.offsetHeight
      const bottom=this.selection.hidden?h-22:this.selection.offsetTop
      return [(left+width)*.5,(top+bottom)*.5+(this.selection.hidden?0:9)]
    }
    if(h<=550 && width>580)return [width*.5+134,this.selected?Math.max(83,(h-155)*.5):h*.5]
    return width>750?[width*.5+(width>1230?171:134),this.selected?(h-130)*.5:h*.5]:[width*.5-(this.choice?19:0),h*(this.selected?.46:h<630?.73:.68)]
  }
  toWorld(x,y){
    const [u,v]=this.offset
    return [this.focus[0]+(x-u)/this.scale,this.focus[1]+(y-v)/this.scale]
  }
  get localMode(){
    const mode=this.order.value
    if(this.tab==='activities'){
      // Reservar el espacio de las fichas para que los nombres de los
      // planes se puedan leer y tocar, también al girar el móvil.
      const panels=[],origin=this.canvas.getBoundingClientRect()
      for(const el of this.canvas.parentElement.children){
        if(el===this.canvas || el.hidden)continue
        const {x,y,width,height}=el.getBoundingClientRect()
        if(width && height)panels.push([x-origin.x+width*.5,y-origin.y+height*.5,width,height])
      }
      return {plans:this.filtered||[],panels}
    }
    return this.tab==='places' && ['districts','corners','shops','doors','scooters','bikes'].includes(mode)?mode:null
  }
  // Soltar también el lienzo grande y los repintados pendientes.
  // El centro, el zoom y la selección se conservan al volver.
  release(){
    clearTimeout(this.mapTimer)
    clearTimeout(this.searchTimer)
    cancelAnimationFrame(this.drawing);this.drawing=0
    this.atlas.refresh=null
    this.atlas.tiles.clear()
    resizeCanvas(this.canvas,1,1)
  }
  // El ratón y los dedos envían varios avisos por fotograma.
  redrawSoon(){
    this.drawing||=requestAnimationFrame(()=>this.redraw())
  }
  redraw(){
    clearTimeout(this.mapTimer)
    clearTimeout(this.searchTimer)
    cancelAnimationFrame(this.drawing);this.drawing=0
    this.atlas.refresh=()=>this.redraw()
    const w=this.canvas.clientWidth,h=this.canvas.clientHeight
    if(!w||!h) return
    for(let i=0;i<2;i++)this.focus[i]=clamp(this.focus[i],EXTENT[i],EXTENT[i+2])
    const g=setup(this.canvas,w,h)
    const mode=this.localMode
    const layer=mode==='districts'||mode==='corners'?{corners:this.districtList||[]}:mode
    this.hits=this.atlas.paint(g,w,h,this.toWorld(w*.5,h*.5),this.scale,0,this.sim,false,this.selected,this.preview,this.tab==='roads'||this.tab==='new',this.tab==='places' && this.order.value==='platforms',layer)
    const len=2**Math.floor(Math.log2(142/this.scale))
    const units=len>=1000?1000:len>=500?500:len>=200?200:len>=100?100:len>=50?50:20
    const el=document.getElementById('scale')
    el.textContent=asDistance(units);el.style.width=(this.scale*units)+'px'
  }
  zoom(f,x=this.offset[0],y=this.offset[1]){
    const p=this.toWorld(x,y)
    this.scale=clamp(this.scale*f,.072,3.8)
    const q=this.toWorld(x,y)
    this.focus=[this.focus[0]+p[0]-q[0],this.focus[1]+p[1]-q[1]]
    this.redrawSoon()
  }
  // Una sola lectura al dejar de escribir, no una por letra.
  announceResults(){
    const status=document.getElementById('matchesStatus')
    clearTimeout(this.statusTimer)
    this.statusTimer=setTimeout(()=>{
      const n=this.found
      status.textContent=!this.input.value.trim()?'':n?n+(n===1?' resultado':' resultados'):'Sin resultados'
    },600)
  }
  activityResults(term){
    const here=at(this.sim.player)
    const plans=this.plans??=activities(this.sim)
    this.filtered=activityMatches(plans,term,this.filter.value,here)
    document.getElementById('placesCount').textContent=this.found=this.filtered.length
    this.list.replaceChildren()
    if(!this.filtered.length){
      const empty=document.createElement('p')
      empty.className='empty'
      empty.textContent='No hay planes con ese filtro. Prueba otra categoría o busca por barrio.'
      this.list.append(empty)
    }
    if(!term.length && this.filter.value==='all' && this.handlers.hoy)
      this.list.append(this.handlers.hoy.enMapa())
    const album=this.handlers.album
    if(album && this.filter.value==='people' && this.sim.city.encuentros?.length){
      const albumButton=document.createElement('button')
      albumButton.className='openAlbum'
      albumButton.dataset.padColumn='plan'
      albumButton.innerHTML=icon('album',19)+'Ver álbum <span></span>'
      albumButton.querySelector('span').textContent=album.progress(this.sim.city.encuentros)
      albumButton.onclick=this.handlers.openAlbum
      this.list.append(albumButton)
    }
    const add=item=>{
      const row=document.createElement('button'),go=document.createElement('button')
      row.className='place tourRow planRow'
      row.dataset.padColumn='plan'
      row.dataset.activity=item.activity
      row.innerHTML=icon(item.icon,20)+'<div><span></span><small></small></div>'
      const visto=item.start.person && album?.seen.has(item.activity)
      row.querySelector('span').textContent=item.name+(visto?' ✓':'')
      if(visto)row.classList.add('found')
      row.querySelector('small').textContent=asDistance(distance(here,item.p))+' · '+item.description
      row.title=item.hint
      row.onclick=()=>this.choose(row,item)
      go.className='goNow'
      go.dataset.padColumn='go'
      go.textContent='Ir'
      go.setAttribute('aria-label','Ir · '+item.name+' · '+item.description)
      go.onclick=()=>this.launch(item)
      this.list.append(row,go)
    }
    this.fill(this.filtered,add,40)
  }
  // Cargar la lista por tramos al desplazarla. `reveal` la completa hasta
  // la fila pedida.
  fill(items,add,size){
    let offset=0
    const more=()=>{
      const end=Math.min(items.length,offset+size)
      for(;offset<end;offset++)add(items[offset])
    }
    more()
    this.reveal=index=>{while(offset<=index && offset<items.length)more()}
    this.list.onscroll=()=>{
      if(offset<items.length && this.list.scrollTop+this.list.clientHeight>this.list.scrollHeight-214)more()
    }
    this.list.scrollTop=0
  }
  launch(item){
    if(beginActivity(this.sim,item))this.handlers.close()
  }
  applySearch(){
    clearTimeout(this.searchTimer)
    this.searchTimer=0
    const start=performance.now()
    this.results()
    this.announceResults()
    this.searchCost=performance.now()-start
  }
  results(){
    // Cualquier otra vía que rehaga la lista deja sin efecto la espera.
    clearTimeout(this.searchTimer)
    this.searchTimer=0
    const term=terms(this.input.value)
    const match=s=>term.every(t=>s.includes(t))
    const showTours=this.tab==='tours',roads=this.tab==='roads'||this.tab==='new',unseen=this.tab==='new'
    this.list.onscroll=null
    const showActivities=this.tab==='activities'
    this.filter.hidden=!showActivities
    this.input.placeholder=showActivities?'Busca un plan o un sitio':'Calle, lugar o comercio'
    this.order.hidden=!!(showActivities || showTours || roads || term.length)
    document.getElementById('matchesTitle').hidden=showActivities || !this.order.hidden
    this.list.classList.toggle('activities',showActivities)
    if(showActivities){
      this.activityResults(term)
      return
    }
    if(showTours && !term.length){
      this.list.replaceChildren()
      document.getElementById('matchesTitle').textContent='Recorridos con GPS'
      const done=this.sim.toursDone
      document.getElementById('placesCount').textContent=done?.size?done.size+' / '+tours.length:tours.length
      for(const {name,id} of tours){
        const active=this.sim.tour?.id===id
        const choice=active?this.sim.tour:{id,index:0}
        const stops=stopsFor(choice,this.sim)
        const button=document.createElement('button')
        button.className='place tourRow'
        button.innerHTML=icon('nav',19)+'<div><span></span><small></small></div>'
        button.querySelector('span').textContent=name
        button.querySelector('small').textContent=active?'En curso · '+(choice.index+1)+' de '+stops.length:
          (done?.has(id)?'Completada · ':'')+stops.length+' paradas · '+stopName(stops[0].id)+' a '+stopName(stops.at(-1).id)
        button.classList.toggle('found',active)
        button.onclick=()=>{this.selectTour(choice);this.input.blur();this.enterCard(button)}
        this.list.append(button)
      }
      this.list.scrollTop=0
      return
    }
    const here=at(this.sim.player)
    const platforms=this.tab==='places' && this.order.value==='platforms'
    const trip=this.tab==='places' && this.order.value==='trip'
    const locals=this.localMode
    const candidates=locals==='corners'?(term.length?cornerMatches(term,this.sim.city).map(r=>r.item):orderedPlaces(locals,this.sim)):
      locals==='districts'?orderedPlaces(locals,this.sim).filter(p=>match(terms(p.name+' '+p.description+' '+(p.aliases||'')).join(' '))):
      locals?localMatches(this.sim.city,term,here,locals):trip?upcoming(this.sim.passenger).filter(p=>match(p.search)):
      platforms?lineMatches(this.sim.city,term,here):roads?[]:
      term.length?landmarksFor(term,this.sim.city).map(item=>this.sim.resolve(item)):orderedPlaces(this.order.value,this.sim)
    if(locals==='districts' && term.length)candidates.push(...cornerMatches(term,this.sim.city).map(r=>r.item))
    if(locals==='districts' || locals==='corners')this.districtList=candidates
    if(!locals && !trip && !platforms && (roads || term.length)) {
      if(this.tab==='places' && !this.sim.taxiRank && term.join('').length>=3){
        const plans=activityMatches(this.plans??=activities(this.sim),term,'all',here)
        const named=plans.filter(item=>{
          const title=terms(item.name).join(' ')
          return term.every(t=>title.includes(t))
        })
        // Al escribir el nombre del edificio, o su comienzo, Intro debe
        // abrir su ficha antes que un paseo que pasa por su puerta.
        const query=term.join(' ')
        let first=0
        candidates.forEach((item,i)=>{if(lugarPrincipal(item,query))first=i+1})
        if(named.length<=6)candidates.splice(first,0,...named)
        if(!named.length && plans.length<=6)candidates.push(...plans)
      }
      if(!roads && term.some(t=>/^l\d+$|^(bus|surbus|parada)$/.test(t)))candidates.push(...lineMatches(this.sim.city,term,here))
      const streets=this.atlas.names.filter(i=>match(i.search) && (!unseen || !this.sim.visited.has(i.name)))
      if(unseen)streets.sort((a,b)=>distance(here,a.p)-distance(here,b.p))
      else if(roads) {
        const collator=new Intl.Collator('es',{sensitivity:'base',numeric:true})
        streets.sort((a,b)=>collator.compare(a.name,b.name))
      }
      if(!roads && term.length){
        // La calle escrita tal cual va antes que lo hallado por parecido.
        const query=term.join(' '),same=item=>terms(item.name).join(' ')===query
        const exact=streets.filter(same)
        if(exact.length){
          let k=candidates.findIndex(item=>!item.activity && !same(item))
          if(k<0)k=candidates.length
          candidates.splice(k,0,...exact)
          candidates.push(...streets.filter(item=>!exact.includes(item)))
        }else candidates.push(...streets)
      }else candidates.push(...streets)
      if(!roads && term.length)addLocalMatches(this.sim.city,term,here,candidates)
    }
    this.found=candidates.length
    this.list.replaceChildren()
    const heading=document.getElementById('matchesTitle')
    const count=document.getElementById('placesCount')
    heading.textContent=locals?(locals==='shops'?'Comercios y servicios':locals==='bikes'?'Bicicletas':locals==='scooters'?'Patinetes':'Portales'):trip?'Próximas paradas':platforms?'Paradas de Surbus':term.length?'Resultados':unseen?'Más cercanas':roads?'Calles':'Lugares de interés'
    count.textContent=term.length?candidates.length:unseen?candidates.length+' pendientes':roads?this.sim.visited.size+' visitadas de '+this.atlas.names.length:this.sim.found.size+' / '+places.length
    if(!this.order.hidden)count.textContent=locals||platforms||trip||this.order.value==='pending'?String(candidates.length):
      candidates.filter(p=>this.sim.found.has(p.id)).length+' / '+candidates.length
    if(locals==='districts')heading.textContent='Barrios'
    if(locals==='corners')heading.textContent='Rincones de barrio'
    if(!candidates.length) {
      const line=document.createElement('p');line.className='empty'
      line.textContent=unseen && !term.length?'Ya has visitado todas las vías con nombre de este plano.':'Sin resultados en este mapa. Prueba otro nombre o elige un punto en el plano.'
      if(!this.order.hidden && this.order.value==='pending')line.textContent='¡Ya has descubierto todos los lugares de este plano!'
      this.list.append(line)
    }
    const add=(item)=>{
      const button=document.createElement('button')
      button.type='button';button.className='place'
      if(item.activity || item.district || item.premise || item.bikeId!=null || item.dock!=null){
        button.classList.add('tourRow','frontRow')
        button.innerHTML=icon(item.activity?item.icon:item.district?'pin':item.bikeId!=null?'bike':item.dock!=null?'scooter':item.door?'portal':'store',19)+'<div><span></span><small></small></div>'
        button.querySelector('span').textContent=item.rincon?item.description:item.name
        button.querySelector('small').textContent=asDistance(distance(here,item.p))+' · '+(item.rincon?item.name:item.description)
        button.onclick=()=>this.choose(button,item)
        this.list.append(button)
        return
      }
      if(item.platform || item.reach){
        button.classList.add('tourRow','stopRow')
        button.innerHTML=icon('bus',19)+'<div><span></span><small></small></div>'
        button.querySelector('span').textContent=(item.reach?item.index+'. ':'')+item.name
        const ride=item.reach && this.sim.passenger?.alight===item.reach
        button.querySelector('small').textContent=item.platform?
          asDistance(distance(here,item.p))+' · Nº '+item.platform.ref+' · '+item.lineNames.join('  ')+(item.platform.estimated?' · Aprox.':''):
          ride?'Bajada programada':item.index===1?'Próxima parada':'Nº '+item.reach.ref
        button.classList.toggle('found',!!ride)
        button.onclick=()=>this.choose(button,item)
        this.list.append(button)
        return
      }
      const visited=item.icon?this.sim.found.has(item.id):this.sim.visited.has(item.name)
      button.innerHTML=icon(visited?'check':item.icon||'road',19)+'<span></span><small></small>'
      button.querySelector('span').textContent=capital(item.name)
      button.querySelector('small').textContent=asDistance(distance(at(this.sim.player),destination(item,this.sim.drive)))
      button.classList.toggle('found',!!visited)
      button.onclick=()=>this.choose(button,item)
      this.list.append(button)
    }
    this.fill(candidates,add,80)
  }
  pick(u,v){
    let p=this.toWorld(u,v)
    const known=markerAt(this.hits,u,v)
    if(known) return this.select(known,!!known.activity)
    const active=this.scale>=.16 && !this.atlas.ortho
    const venue=active?venueAt(this.sim.city,...p):null
    if(venue!=null)return this.select(places[venue])
    const a=this.sim.city.net.nearest(...p,{radius:clamp(23/this.scale,8,85)})
    if(a)p=[a.x,a.z]
    const street=a?.e.road.name
    this.select({name:street||'Punto del mapa',p,edges:street?this.sim.city.net.names.get(street)?.edges:null})
  }
  overview(line){
    if(!line && (!this.preview || !this.selected))return
    const drive=this.sim.drive && !this.preview?.parkedAt
    const pts=line?.points||[at(this.sim.player),...this.preview.points.slice(this.preview.cursor||0),destination(this.selected,drive)]
    const X=pts.map(p=>p[0]),Z=pts.map(p=>p[1])
    const minX=Math.min(...X),maxX=Math.max(...X),minZ=Math.min(...Z),maxZ=Math.max(...Z)
    const w=this.canvas.clientWidth,h=this.canvas.clientHeight
    const availX=w-(w>750?485:110),availZ=h-(h<=550?243:w>750?264:401)-(this.choice?41:0)
    this.focus=[(minX+maxX)/2,(minZ+maxZ)/2]
    this.scale=clamp(Math.min(Math.max(148,availX)/(maxX-minX+60),Math.max(124,availZ)/(maxZ-minZ+60)),.044,1.4)
    this.redraw()
  }
  selectTour(choice){
    this.activityDetails(null)
    const tour=tours[choice.id],sim=this.sim
    const plan=itinerary(choice,sim)
    const active=choice.id===sim.tour?.id && choice.index===sim.tour.index
    this.options.hidden=true
    setServiceMenu(null)
    document.getElementById('goCar').hidden=false
    this.choice=choice
    this.selected=plan.stops[choice.index]
    this.selection.hidden=false
    document.getElementById('map').classList.add('chosen')
    this.preview=plan
    const info=document.getElementById('tourStops')
    info.hidden=false
    info.textContent=plan.stops.slice(choice.index).map((p,i)=>(choice.index+i+1)+' '+stopName(p.id)).join('  ·  ')
    document.getElementById('selectedName').textContent=tour.name
    document.getElementById('selectedDistance').textContent=(plan.missing?'Ruta parcial':asDistance(plan.total)+(sim.drive?' en coche':sim.bike?' en bici':sim.scooter?' en patinete':' a pie'))+
      (active?' · Parada '+(choice.index+1)+' de ':' · ')+plan.stops.length+(active?'':' paradas')
    document.getElementById('fitRoute').hidden=true
    document.getElementById('planRoute').lastChild.textContent=active?'Continuar':'Iniciar GPS'
    jumpLabel('goCar','Ver en coche')
    jumpLabel('goFoot','Ver a pie')
    document.getElementById('goFoot').hidden=false
    this.overview()
  }
  activityDetails(item){
    const active=!!item?.activity
    const here=active?atEntrance(this.plans??=activities(this.sim),item):[]
    const shared=this.shared.parentElement
    shared.hidden=here.length<2
    if(!shared.hidden){
      shared.firstElementChild.textContent=here.length+' planes aquí'
      this.shared.replaceChildren(...here.map(a=>new Option(a.name,a.activity)))
      this.shared.value=item.activity
    }
    const hint=document.getElementById('activityHint')
    hint.hidden=!active
    hint.textContent=active?item.hint:''
    this.selection.classList.toggle('activity',active)
    document.getElementById('goFoot').classList.toggle('primary',active)
    document.getElementById('goFoot').firstElementChild.innerHTML=icon(active?'play':'walk')
    document.getElementById('planRoute').classList.toggle('primary',!active)
    for(const row of this.list.querySelectorAll('.planRow')){
      const current=active && row.dataset.activity===item.activity
      row.setAttribute('aria-pressed',String(current))
    }
  }
  select(item,center=false) {
    this.choice=null
    if(item?.premise)item=shopAccess(this.sim.city,item)
    if(item?.platform && !item.departure)item={...item,departure:item.platform.departures[0]}
    setServiceMenu(item)
    this.activityDetails(item)
    document.getElementById('goCar').hidden=!!(item?.reach || item?.activity)
    document.getElementById('tourStops').hidden=true
    const booking=!!this.sim.taxiRank
    const plan=document.getElementById('planRoute')
    plan.lastChild.textContent=booking?'Ir en taxi':'Ruta GPS'
    plan.disabled=false
    const go=document.getElementById('goFoot')
    jumpLabel('goFoot',item?.activity?'Empezar':item?.id===76?'En patinete':'Aparecer a pie')
    this.selected=item=this.sim.resolve(item)
    this.views=booking || item?.reach || item?.activity?[]:otherViews(item,this.sim.city,this.sim.traffic)
    this.options.hidden=!this.views.length
    document.getElementById('airMap').hidden=!!item?.reach || booking
    this.entry.replaceChildren(...this.views.map(({name},i)=>new Option(name,String(i))))
    if(item?.corner){
      const index=this.views.findIndex(v=>v.place.corner===item.corner)
      if(index>=0)this.entry.selectedIndex=index
    }
    this.entry.hidden=this.views.length<2
    if(this.views.length)this.alt.lastElementChild.textContent=this.entry.hidden?this.views[0].name:'Ir'
    this.preview=null
    this.selection.hidden=!item
    document.getElementById('map').classList.toggle('chosen',!!item)
    if(center && item?.district && this.views.length && document.body.classList.contains('padNav')){
      const control=this.entry.hidden?this.alt:this.entry
      control.focus({preventScroll:true})
    }
    if(item) {
      if(center) {
        this.focus=destination(item,this.sim.drive).slice()
        this.scale=Math.max(item.activity||item.premise||item.bikeId!=null||item.dock!=null?1.688:.82,this.scale)
      }
      document.getElementById('selectedName').textContent=item.rincon?item.description:capital(item.name)
      if(item.reach){
        const cancel=item.reach===this.sim.passenger?.alight
        document.getElementById('fitRoute').hidden=true
        document.getElementById('selectedDistance').textContent='L'+this.sim.passenger.vehicle.line+
          ' · '+(item.index===1?'Próxima parada':'Dentro de '+item.index+' paradas')
        document.getElementById('goFoot').hidden=true
        plan.lastChild.textContent=cancel?'Cancelar bajada':'Bajar en esta parada'
        this.redraw()
        return
      }
      const guided=this.guided
      const via=guided?this.sim.route:this.sim.routeTo(item)
      const walk=guided?this.sim.walkPreview:this.sim.parkingPreview(item,via)
      const route=this.preview=walk || via
      if(center && walk)this.focus=destination(item,false).slice()
      if(booking)plan.disabled=!route
      if(guided)plan.lastChild.textContent='Continuar'
      const mode=booking?'en taxi':this.sim.drive && !walk?'en coche':this.sim.bike?'en bici':this.sim.scooter?'en patinete':'a pie'
      const left=guided && !walk?this.sim.remaining:route?.total
      const desc=route?asDistance(left)+' '+mode+(route.approach?' · acceso cercano':''):
        booking?'Elige otro destino para el taxi':'Sin ruta continua'
      document.getElementById('selectedDistance').textContent=desc+(item.platform?.estimated?' · Ubicación aproximada':item.activity || item.district || item.premise && !item.door || item.bikeId!=null || item.dock!=null?' · '+(item.rincon?item.name:item.description):'')
      document.getElementById('fitRoute').hidden=!route
      jumpLabel('goCar',item.parked?'Subir al coche':'Aparecer en coche')
      document.getElementById('goFoot').hidden=!!item.parked
      if(item.activity){
        plan.disabled=!route
        if(center && document.body.classList.contains('padNav'))go.focus({preventScroll:true})
      }
    }
    this.redraw()
  }
  goto(drive){
    if (!this.selected) return
    if(this.selected.reach)return
    if(this.selected.activity)return this.launch(this.selected)
    if(this.selected.parked){
      this.sim.returnToCar()
      this.handlers.close()
      return
    }
    if(this.sim.visit(this.selected,drive)) {
      this.handlers.close()
      if(this.choice){
        const {id,index}=this.choice
        this.sim.startTour(id,index)
        this.sim.nextStop()
      }else if(!this.sim.route?.cycleTrip)this.sim.announce(this.selected.platform?'Surbus · '+this.selected.name:drive?this.selected.name:tip(this.selected))
    }
  }
}
