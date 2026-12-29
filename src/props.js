import { drawStand } from './aparcabicis.js'
import { arbol } from './arbolado.js'
import { planting } from './paseo.js'
import { ficusPaseo } from './ficus-paseo.js'
import { motoAparcada } from './motos-centro.js'
import { bodySpec } from './body-spec.js'
import { passengerCar } from './vehicles.js'
import { cypress } from './nature.js'
import { avenueLight, bench, lantern, marquesinaCentro, streetFinish } from './mobiliario.js'
import { letters,streetLabel } from './lettering.js'
import { M, UP, tint } from './mesh.js'
import { clamp, offset, pick, pose, random, TAU, unit } from './math.js'

const secas=[0xc0885c,0xcf9054,0xa78a60],verdes=[0xbfcf97,0xe6eac0,0xf6eeaf,0xc3ca90,0xaaca9c]
export function palm(m,h,r,detail) {
  const rad=.17+r()*.115, lean=(r()-.5)*.8
  const bottom=[0,-.22,0], top=[lean,h,0]
  m.tube(bottom,top,rad*1.13,rad*.81,0xa78a69,M.palm,detail?11:6,false,h*.284)
  m.tube([lean*.91,h-.82,0],top,rad*1.32,rad*1.62,0x735033,M.palm,8,false,.257)
  if (detail) {
    // The dry bases overlap around the crown. Each hangs away from
    // the trunk, breaking the contour below the green fronds.
    for(let i=0;i<17;i++){
      const a=i*2.39996,dy=.63+.121*Math.sin(i*.47)
      const point=(d,y,t)=>[lean+Math.cos(a+t)*d,h+y,Math.sin(a+t)*d]
      const tip=point(.419+.093*Math.sin(i),-dy-.378-.216*Math.sin(a),.068)
      const c=i%4?0x9a734a:0xbf8f60
      m.tri(point(.261,-.23,-.328),tip,point(.297,-.21,.398),c,M.bark)
    }
  }
  // Mantener la misma secuencia para la copa aunque no se dibujen los frutos.
  for(let i=0;i<5;i++) {
    const t=r()*TAU,y=h-.23-r()*.31
    if(detail)m.ellipsoid(lean+Math.sin(t)*.32,y,Math.cos(t)*.32,.11,.31,.11,0x996028,M.bark,4,3)
  }
  const spread=.88+r()*.35, offset=r()*6
  // De lejos, una de cada dos hojas de las 22 inferiores. Conservar su
  // arranque, el tercer corte y la punta de la malla de cinco tramos.
  const count=26,seg=detail?5:2
  for (let j=0;j<(detail?count:22);j++) {
    const t=j/count,size=.87+.28*r(),drop=1.15+.42*r(),twist=(r()-.5)*.87
    const col=pick(r,t<.115?secas:verdes)
    if(!detail && j%2===0)continue
    const ang=offset+j*2.399963,ca=Math.cos(ang),sa=Math.sin(ang)
    const length=spread*(2.5+.82*Math.sin(t*3.1))*size
    const width=length*(detail?.174:.24),elevation=t*2.1-.62
    const base=m.n
    for (let i=0;i<=seg;i++){
      const u=!detail && i===1?3/5:i/seg, a=elevation+(1-u)*drop*.69
      const d=length*u*Math.cos(a*.81)
      const y=h+length*u*Math.sin(a)-drop*u*u*.42
      const x=lean+d*ca,z=d*sa
      const n=unit([-ca*Math.sin(a)+sa*twist,Math.cos(a),-sa*Math.sin(a)-ca*twist])
      const w=width*(.69+.45*Math.sin(u*3.14))
      for (let s=-1;s<=1;s+=2) m.vertex([x+s*sa*w,y+s*w*twist,z-s*ca*w],n,col,M.frond,u,s===1?1:0,.74+.26*u)
      if (i) {
        const k=base+i*2
        m.index(k-2,k-1,k);m.index(k,k-1,k+1)
      }
    }
  }
}
export const vehiclePaints=[0xf1f0eb,0xdac6a9,0xc8cacb,0x33587b,0x95292d,0xcdd1d3,0x24282d,0xf5f2e3,0x577d80,0xe6e6e2,0x343b47,0x8097ac]
export function simpleVehicle(m,color,style=0,detail=false) {
  if(detail)return passengerCar(m,color,style)
  const spec=bodySpec(style)
  const {y:h,w,n:length,b:deck,c:first,d:end,belt:k,a:start}=spec
  // Tapered cabin and bonnet. Longitudinal axis is -Z in the direction of travel.
  const contour=[
    [-length,.27,.68,w*.93],[-length+.19,.2,.77,w],
    [start,.19,k,w], [.75,.19,k+.028,w], [length-.18,.22,k+.035,w], [length,.32,k-.014,w*.92]
  ]
  for (let i=1;i<contour.length;i++) {
    const [z0,b0,y0,r0]=contour[i-1],[z1,b1,y1,r1]=contour[i]
    m.quad([-r0,y0,z0],[r0,y0,z0],[r1,y1,z1],[-r1,y1,z1],color,M.body)
    for (const s of [-1,1]) {
      m.quad([s*r0*.94,b0,z0],[s*r1*.94,b1,z1],[s*r1,y1,z1],[s*r0,y0,z0],color,M.body,undefined,[s,0,0],[.57,.57,1,1])
    }
  }
  const topW=w*spec.roof
  for (const s of [-1,1]) {
    const z=s*length,r=w*.92,y=s===1?.88:.68
    m.quad([-r,.3,z],[r,.3,z],[r,y,z],[-r,y,z],color,M.body)
    m.quad([-.25,.36,z+s*.02],[.25,.36,z+s*.02],[.25,.47,z+s*.02],[-.25,.47,z+s*.02],0xffffff,M.decal,[.002,.003,.498,.108])
    for(const a of [-1,1]){
      const x=a*(w-.24)
      m.quad([x-.17,y-.155,z+s*.012],[x+.17,y-.155,z+s*.012],[x+.17,y-.025,z+s*.012],[x-.17,y-.025,z+s*.012],
        s===1?0xc22121:0xf0f0d7,s===1?M.brake:M.head)
    }
    const a=[s*(w-.044),k,start],b=[s*(w-.044),k+.042,deck],c=[s*topW,h,end],d=[s*topW,h,first]
    m.quad(a,b,c,d,0x293342,M.glass)
  }
  m.quad([-w+.044,k,start],[w-.044,k,start],[topW,h,first],[-topW,h,first],0x293342,M.glass)
  m.quad([-w+.044,k+.042,deck],[w-.044,k+.042,deck],[topW,h,end],[-topW,h,end],0x222836,M.glass)
  m.floor(0,h,(end+first)*.5,topW*2,end-first,spec.roofColor??color,M.body)
  for(const z of spec.axles) {
    for(const s of [-1,1]){
      m.tube([s*(w-.23),.33,z],[s*(w+.014),.33,z],.325,.325,0x181a1c,M.rubber,7,true)
    }
  }
}

function trafficSignal(m,h,detail,id) {
  const iron=0x3e494c
  m.post(0,-.17,0,h,.067,iron,M.metal,detail?8:4)
  m.box(0,h-.17,0,.37,1.01,.31,0x1b2929)
  for (let i=0;i<3;i++) {
    const mat=[M.red,M.amber,M.green][i],c=[0xff2e1a,0xffac20,0x27fb82][i]
    const y=h+.133-i*.302
    if (detail) m.box(0,y+.142,.169,.33,.045,.18,0x243539)
    m.quad([-.106,y-.105,.161],[.106,y-.105,.161],[.106,y+.105,.161],[-.106,y+.105,.161],
      c,mat,[id%16,0,id%16,1])
  }
}
function roadSign(m,obj){
  const red=0xbe2126
  const stop=obj.sign==='stop',yielding=obj.sign==='yield',v=2.347
  const n=yielding?3:stop?8:18,rad=yielding?.515:stop?.416:.368
  const alpha=yielding?-Math.PI*.5:Math.PI/n
  const pos=(i,r,z)=>[Math.cos(alpha+i*TAU/n)*r,v+Math.sin(alpha+i*TAU/n)*r,z]
  const disc=(r,z,color)=>{
    for(let i=1;i<n-1;i++)m.tri(pos(0,r,z),pos(i,r,z),pos(i+1,r,z),color,M.metal,[0,0,1])
  }
  m.post(0,-.209,0,obj.sign==='name'?3.243:2.713,.046,0x879293,M.metal,6)
  if(obj.sign==='name')return
  disc(rad,-.044,0x81888a)
  disc(rad,.054,0xf9f8ed)
  disc(rad*.941,.061,red)
  if(stop)letters(m,'STOP',[0,v,.078],[1,0],.657,.359,0xfffcf6)
  else{
    disc(rad*(yielding?.679:.761),.069,0xfffdf3)
    if(!yielding)letters(m,String(obj.limit||30),[0,v,.081],[1,0],.461,.387,0x17181c)
  }
}

// El cerco y la rejilla se inclinan con las losas. El árbol conserva
// la vertical aunque suba la acera, como en la Rambla y San Leonardo.
function alcorque(m,city,{x,z,yaw}){
  const cota=(u,v)=>city.land.base(...offset([x,z],u,v,yaw))
  const giro=Math.atan((cota(0,-.71)-cota(0,.71))/1.42)
  const caida=Math.atan((cota(.71,0)-cota(-.71,0))/1.42)
  m.at(pose(0,0,0,0,giro,caida),()=>{
    m.box(0,-.032,0,1.42,.108,1.42,0x948981,M.marble)
    m.floor(0,.029,0,1.214,1.214,0x59483c,M.dirt)
    for(const s of [-1,1]){
      for(let i=0;i<6;i++)m.box(s*(.339+.043*i),.046,0,.025,.023,1.178,0x3f4540,M.metal)
      m.box(0,.046,s*.487,.686,.023,.042,0x454947,M.metal)
    }
  })
}

function paradaTren(m,actual){
  const rojo=0xb6212e,crema=0xfff8df,azul=0x203347,oro=0xfcc054
  m.post(0,-.17,0,.42,.118,azul,M.metal,10)
  m.post(0,.204,0,2.61,.049,rojo,M.paint,10)
  m.post(0,2.768,0,.08,.096,oro,M.metal,10,.055)
  m.box(0,2.136,0,1.076,1.254,.096,azul,M.metal)
  m.box(0,2.565,0,1.093,.392,.11,rojo,M.paint)
  for(const s of [-1,1]){
    const texto=(t,u,y,w,h,c)=>letters(m,t,[s*u,y,s*.067],[s,0],w,h,c,null,M.backlit)
    texto('TREN',0,2.648,.817,.184,crema)
    texto('TURÍSTICO',0,2.464,.923,.143,crema)
    m.box(-s*.433,1.964,s*.055,.019,.548,.008,crema,M.light)
    for(const [i,t] of ['REINA REGENTE','ALCAZABA','ESTACIÓN'].entries()){
      const y=2.212-i*.244,c=i===actual?oro:crema
      m.tube([-s*.433,y,s*.055],[-s*.433,y,s*.064],.047,.047,c,M.light,10)
      texto(t,.068,y,.767,.112,c)
    }
  }
}

export function drawProp(m,shade,city,obj,detail){
  const {x,z,type,variant,seed,yaw,height:h}=obj
  if(type==='moto'){
    m.at(pose(x,obj.y,z,yaw),()=>motoAparcada(m,obj,detail))
    if(detail)shade.at(pose(x,obj.y+.026,z,yaw),()=>shade.floor(0,0,0,1.508,2.865,0x161715,M.shade))
    return
  }
  if (!detail && !['palm','tree','lamp','signal','parked','cypress','bench'].includes(type)) return
  if(type==='bikeStand')return m.at(pose(x,obj.y,z,yaw),()=>drawStand(m,obj))
  const hard=city.net.surface(x,z,4.2,true)
  const ground=hard?city.land.base(x,z):city.land.height(x,z)
  const y=obj.y??(ground+(hard?(type==='parked'&&detail?.017:.086):-.104))
  const r=random(seed)
  m.at(pose(x,y,z,yaw),()=>{
    if(type==='taxiBay'){
      const line=0xffcc37
      const p=(u,v,height)=>[u,city.land.base(...offset([x,z],u,v,yaw))-y+height,v]
      const fill=(u,v,w,d,h,col,mat=M.stripe)=>{
        m.quad(p(u,v,h),p(u,v+d,h),p(u+w,v+d,h),p(u+w,v,h),col,mat,[u/7,v/7,(u+w)/7,(v+d)/7],UP)
      }
      for(let j=0;j<6;j++){
        const d=j*.979-2.937
        for(const u of [-1.325,0])fill(u,d,1.325,.979,.018,0xf5f2ea,M.road)
        for(const u of [-1.291,1.174])fill(u,d,.117,.979,.032,line)
      }
      for(const v of [-2.919,2.805])fill(-1.184,v,2.37,.114,.032,line)
      letters(m,'TAXI',null,null,1.995,.896,line,(u,v)=>p(u,-v,.034))
      if(obj.cabecera){
        for(const u of [-1.291,1.174])fill(u,-6.302,.117,3.378,.031,line)
        fill(-1.184,-6.302,2.37,.114,.032,line)
        letters(m,'TAXI',null,null,2.177,1.071,line,(u,v)=>p(-v,-4.615-u,.036))
      }
    }
    if(type==='taxiStop'){
      const ink=0x172738
      m.post(0,-.22,0,2.381,.052,0xb6b8b2,M.metal,9)
      m.box(0,2.51,0,.746,.748,.064,0x1e5c9b,M.metal)
      m.box(0,2.515,0,.613,.614,.074,0xf7f7f5)
      for(const s of [-1,1]){
        letters(m,'TAXI',[0,2.651,s*.041],[s,0],.565,.236,ink)
        m.box(0,2.368,.042*s,.421,.092,.012,ink)
        m.box(0,2.433,.042*s,.287,.086,.012,ink)
        m.box(0,2.43,.049*s,.223,.053,.012,0xfdfdf5)
        for(const u of [-.143,.143]){
          m.box(u,2.318,.042*s,.08,.096,.014,ink)
          m.box(u,2.375,.049*s,.064,.035,.012,0xfffcf6)
        }
      }
    }
    if(type==='busStop'){
      const steel=0x46525b,red=0xb22737
      m.post(0,-.17,0,3.16,.061,steel,M.metal,7)
      m.box(0,2.547,0,.713,.982,.123,0xd2d4d1,M.metal)
      m.box(0,2.891,0,.698,.272,.139,red,M.metal)
      m.box(0,2.407,0,.698,.684,.139,0x273945,M.metal)
      for(const s of [-1,1]){
        const u=[s,0],a=.075*s
        letters(m,'SURBUS',[0,2.897,a],u,.625,.203)
        letters(m,obj.number?'Nº '+obj.number:'BUS',[0,2.606,a],u,.6,.199,0xf6e9ce)
        const lines=obj.lines||[]
        if(!lines.length)letters(m,'ALMERÍA',[0,2.274,a],u,.621,.151,0xe7dcb6)
        for(let i=0;i<Math.min(lines.length,8);i++){
          const x=s*((i%4)-1.5)*.167,y=2.375-.177*Math.floor(i/4)
          m.box(x,y,a,.154,.147,.014,[0x19669f,0x29855e,red,0x824293][lines[i]%4],M.metal)
          letters(m,String(lines[i]),[x,y,a+.012*s],u,.146,.139)
        }
      }
      m.box(0,1.608,0,.432,.656,.137,0x85969a,M.metal)
      for(const s of [-1,1]){
        m.box(0,1.608,s*.072,.398,.629,.015,0xefe9dc,M.plain)
        letters(m,obj.stopName,[0,1.861,s*.088],[s,0],.389,.081,steel)
        for(let j=0;j<9;j++)m.box(0,1.733-.046*j,.085*s,.318,.009,.009,j%3===0?red:steel,M.plain)
      }
      if(obj.shelter && obj.centro)marquesinaCentro(m,obj)
      else if(obj.shelter) {
        for(const z of [1,3.12])m.post(1.28,0,z,2.5,.073,steel,M.metal,6)
        m.box(1.27,1.45,2.04,.04,1.66,2.07,0x7495a4,M.glass)
        m.box(.94,2.53,2.04,1.428,.127,3.42,red,M.metal)
        m.box(.2,2.41,2.04,.057,.27,3.43,red,M.metal)
        letters(m,obj.stopName,[.16,2.43,2.04],[0,1],3.02,.246)
        m.box(.96,.54,2.04,.56,.117,2.19,steel,M.metal)
        m.box(.91,1.31,3.44,.78,1.96,.14,0x224b62,M.metal)
        letters(m,'MAR',[.91,1.68,3.52],[1,0],.61,.3)
        letters(m,'Y SOL',[.91,1.36,3.52],[1,0],.68,.22)
      }
    }
    if(detail && obj.alcorque)alcorque(m,city,obj)
    if (type==='palm') palm(m,h,r,detail)
    if (type==='tree') {
      if(obj.copa==='centenario')ficusPaseo(m,r,city,obj,detail)
      else arbol(m,obj,r,detail)
      if(detail && obj.bed)planting(m,r,city,obj,y)
    }
    if (type==='cypress')cypress(m,h,r,detail)
    if (type==='parked') {
      const pitch=Math.atan((city.land.base(x+Math.sin(yaw),z-Math.cos(yaw))-city.land.base(x-Math.sin(yaw),z+Math.cos(yaw)))*.5)
      m.at(pose(0,0,0,0,pitch),()=>simpleVehicle(m,vehiclePaints[variant],variant,detail))
    }
    if (type==='lamp') {
      const finish=obj.finish||streetFinish(x,z),c=finish.paint
      m.post(0,-.22,0,h+(h<6?-.04:.25),.091,c,M.metal,detail?7:4,.052)
      if (detail) m.post(0,0,0,.74,.147,0x384549,M.metal,7,.132)
      if(h>=6)avenueLight(m,h,finish,detail)
      else if(detail)lantern(m,h,finish)
      else {
        m.post(0,h-.39,0,.41,.154,0xffebbd,M.lamp,7,.31)
        m.post(0,h,0,.145,.36,c,M.metal,7,.056)
      }
    }
    if (type==='signal') trafficSignal(m,3.52,detail,variant)
    if (type==='sign')roadSign(m,obj)
    if (type==='paradaTren')paradaTren(m,variant)
    if(detail && obj.label){
      const text=streetLabel(obj.label),w=clamp(.12*text.length+.24,1.3,3.04),v=type==='signal'?2.474:2.972
      if(type==='sign' && obj.sign!=='name')m.post(0,2.38,0,.62,.045,0x73797b,M.metal,6)
      m.box(0,v,0,w,.325,.081,0xedece3,M.metal,false)
      m.box(0,v,0,w-.048,.289,.092,0x175986,M.plain,false)
      letters(m,text,[0,v,.049],[1,0],w-.117,.246)
      if(obj.centro)letters(m,text,[0,v,-.049],[-1,0],w-.117,.246)
    }
    if(type==='bench')bench(m,obj.finish||streetFinish(x,z),detail,obj.neighbourhood)
  })
  if (detail && ['tree','palm','parked','bench'].includes(type)) {
    const car=type==='parked',s=type==='tree'?4:type==='palm'?1.91:1.48
    shade.at(pose(x,y+.046,z,yaw),()=>shade.floor(0,0,0,car?3.5:s,car?6.8:s,0x161715,M.shade))
  }
}
