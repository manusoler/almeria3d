import { personal } from './body-spec.js'
import { drawRoadCar,drawCoach,driverArms } from './vehicle-view.js'
import { passengerCell, cluster, gaugeCharacters } from './cockpit.js'
import { wingMirror, wingTransform, warningIcon } from './mirrors.js'
import { letters } from './lettering.js'
import { clamp, cross, diff, dot, mix, mul, pose, TAU, unit } from './math.js'
import { M, Mesh, rgb, tint } from './mesh.js'

export const finishes=[
  ['Coral',0xf34623], ['Océano',0x1273ba], ['Marfil',0xf7f4e8], ['Grafito',0x414953],
  ['Miel',0xfba51d], ['Esmeralda',0x087761]
]
const black=0x141820, dark=0x23252b, silver=0xd4d8d8, trim=0x33373f, rubber=0x11151a
const glass=0x1b2633, paint=0xffffff, tail=0xff2318
export const axle=1.394, wheelRadius=.353
export function carTint(color,braking=false) {
  return [...rgb(color).map(x=>x/255),braking?1:0]
}

export function interp(knots,z,k) {
  let i=0
  while (i<knots.length-2 && z>knots[i+1][0]) i++
  const prev=knots[Math.max(i-1,0)],a=knots[i],b=knots[i+1],next=knots[Math.min(i+2,knots.length-1)]
  const dz=b[0]-a[0],t=clamp((z-a[0])/dz,0,1),t2=t*t,t3=t2*t
  const p=(b[k]-prev[k])/(b[0]-prev[0])*dz, q=(next[k]-a[k])/(next[0]-a[0])*dz
  return (2*t3-3*t2+1)*a[k]+(t3-2*t2+t)*p+(-2*t3+3*t2)*b[k]+(t3-t2)*q
}

// Surface normals are averaged in the two parametric directions. Each seam is an independent patch.
export function patch(mesh,fn,nu,nv,col,mat,flip=false,ao=()=>1) {
  const base=mesh.n, grid=[]
  for(let i=0;i<=nu;i++){
    const row=[]
    for(let j=0;j<=nv;j++) row.push(fn(i/nu,j/nv))
    grid.push(row)
  }
  for(let i=0;i<=nu;i++) for(let j=0;j<=nv;j++) {
    const du=diff(grid[Math.min(i+1,nu)][j],grid[Math.max(0,i-1)][j])
    const dv=diff(grid[i][Math.min(j+1,nv)],grid[i][Math.max(0,j-1)])
    const n=unit(flip?cross(dv,du):cross(du,dv))
    mesh.vertex(grid[i][j],n,col,mat,i/nu,j/nv,ao(i/nu,j/nv))
    if (i && j) {
      const k=base+i*(nv+1)+j,l=k-nv-1
      mesh.index(l-1,k-1,k)
      mesh.index(l-1,k,l)
    }
  }
}

export function curvedLine(m,p,r,c,mat=0,sides=6) {
  for(let i=1;i<p.length;i++) m.tube(p[i-1],p[i],r,r,c,mat,sides,false)
}
export const sample=(fn,n)=>Array.from({length:n+1},(_,i)=>fn(i/n))

// An original rear-wheel-drive coupe. Sections are [z, half-width, bonnet height, shoulder height].
const outline=[
  [-2.276,.762,.668,.522],[-2.223,.86,.696,.623],[-2.065,.932,.753,.729],
  [-1.76,.963,.804,.84],[-1.42,.967,.828,.868],[-1.06,.933,.867,.871],
  [-.54,.916,.876,.879],[.11,.913,.862,.884],[.78,.934,.878,.929],
  [1.32,.99,.946,.994],[1.61,.989,.998,1.005],[1.94,.968,1.017,.979],
  [2.187,.919,.992,.925],[2.242,.845,.933,.857]
]
const w=z=>interp(outline,z,1)
const hood=z=>interp(outline,z,2)
const shoulder=z=>interp(outline,z,3)
function arch(z) {
  const dz=Math.abs(Math.abs(z)-axle)
  if (dz>.414) return .181
  if (dz>.397) return mix(.362,.181,(dz-.397)/.017)
  return .359+.401*Math.sqrt(Math.max(0,1-(dz/.398)**2))
}
function side(z,t,s){
  const high=shoulder(z)-.034
  const y=mix(high,arch(z),t)
  const flare=Math.exp(-((Math.abs(z)-axle)**2)*7)*.035
  const dx=-.009+.014*Math.sin(t*5.2)-.026*t+.024*Math.exp(-((t-.86)**2)*100)+flare*(t-.3)
  return [s*(w(z)+dx),y,z]
}
const hinge=-.902,stile=.764
function shell(m,doors) {
  for(const s of [-1,1]) {
    const door=doors[s]
    for(const [z0,z1] of [[-2.276,-1.052],[1.652,2.242]]){
      const top=(u,v)=>{
        const z=mix(z0,z1,u),a=hood(z),b=shoulder(z)
        const y=mix(a,b,Math.pow(v,2))+.021*Math.sin(Math.PI*v)-.006*Math.exp(-((v-.65)**2)*850)
        return [s*w(z)*.86*v,y,z]
      }
      patch(m,top,Math.ceil((z1-z0)*25),12,paint,M.paint,s<0)
    }
    for(const [z0,z1,mesh] of [[-2.276,hinge,m],[hinge,stile,door],[stile,2.242,m]]){
      patch(mesh,(u,t)=>{
        const z=mix(z0,z1,u)
        return [s*w(z)*(.86+.131*Math.sin(t*Math.PI/2)),shoulder(z)-.034*(1-Math.cos(t*Math.PI/2)),z]
      },Math.ceil((z1-z0)*25),6,paint,M.paint,s<0)
      patch(mesh,(u,t)=>side(mix(z0,z1,u),t,s),Math.ceil((z1-z0)*46),12,paint,M.paint,s<0,(u,t)=>1-.33*t*t)
    }
    for (const zc of [-axle,axle]) {
      const archV=(u,t)=>{
        const a=u*Math.PI
        const z=zc+Math.cos(a)*(.398+t*.025)
        return [s*(w(z)+.014-t*.006),.354+Math.sin(a)*(.406+t*.026),z]
      }
      patch(m,archV,33,3,paint,M.paint,s<0)
      patch(m,(u,t)=>{
        const a=u*Math.PI
        const z=zc+Math.cos(a)*.401
        return [s*(w(z)+.012-t*.255),.356+Math.sin(a)*.404,z]
      },34,1,black,M.rubber)
    }
    m.box(s*.907,.181,0,.082,.084,1.96,black,M.metal)
    m.box(s*.935,.211,0,.045,.059,1.89,paint,M.paint)
    // Inner panel, belt, chrome pull, hinge and recessed side mirror rotate
    // with the outer panel. The jamb is fixed to the chassis.
    door.box(s*.816,.527,-.067,.067,.646,1.644,trim,M.rubber)
    door.box(s*.777,.635,-.062,.032,.252,1.51,black,M.cloth)
    door.box(s*.743,.584,-.112,.101,.069,.785,trim,M.rubber)
    door.box(s*.739,.615,-.259,.075,.017,.23,black,M.metal)
    door.box(s*.75,.716,-.279,.055,.029,.251,silver,M.chrome)
    door.box(s*.935,.702,.55,.047,.049,.223,trim,M.chrome)
    door.box(s*.934,.699,.55,.05,.024,.191,paint,M.paint)
    m.box(s*.838,.214,-.068,.164,.081,1.676,trim,M.rubber)
    m.box(s*.821,.544,.803,.067,.611,.084,black,M.rubber)
    m.box(s*.821,.547,-.933,.074,.636,.062,black,M.rubber)
    // Door gaps and a rising crease in the rear wing.
    for(const z of [hinge,stile]) {
      const pt=t=>{
        const a=side(z,t*.92,s)
        a[0]+=s*.004
        return a
      }
      curvedLine(door,sample(pt,14),.0042,0x331f1e,0,4)
    }
    const vent=[ [s*.934,.503,-.978],[s*.929,.577,-.748],[s*.933,.629,-.731],[s*.945,.663,-.99] ]
    door.quad(...vent,black,M.rubber)
    for(let i=0;i<2;i++) door.box(s*.947,.587+i*.036,-.888,.014,.011,.133,trim,M.chrome)
    wingMirror(door,s,false)
  }
  m.box(0,.202,0,1.61,.119,4.27,black,M.rubber)
  m.box(0,.532,-1.13,1.675,.579,.506,trim,M.rubber)
  m.box(0,.55,1.296,1.695,.62,1.064,black,M.cloth)
  m.box(0,.694,-.706,1.672,.267,.639,dark,M.rubber)
  m.box(0,.387,-.041,.198,.275,1.246,trim,M.rubber)
  m.ellipsoid(-.35,.848,-.596,.32,.115,.22,dark,M.rubber,14,7)
  for(const s of [-1,1]){
    m.ellipsoid(s*.385,.355,.239,.251,.1,.334,dark,M.cloth,12,6)
    m.ellipsoid(s*.385,.712,.598,.239,.378,.121,dark,M.cloth,12,6)
    m.ellipsoid(s*.385,1.068,.647,.144,.143,.078,black,M.cloth,10,5)
  }
}

const roofline=[
  [-1.095,.84,.859,.867],[-.862,.802,1.016,.873],[-.38,.713,1.307,.891],
  [-.19,.67,1.377,.893],[.173,.653,1.405,.897],[.596,.658,1.388,.924],
  [.846,.694,1.335,.939],[1.236,.731,1.186,.967],[1.731,.84,.999,.998]
]
function canopyPos(z,s) {
  const half=interp(roofline,z,1)
  const center=interp(roofline,z,2)
  const t=clamp((center-hood(z))/.28,0,1)
  return [s*half,center-(.012+.043*t)*s*s,z]
}
function cabin(m,doors,panes){
  for(const [z0,z1,col,mat] of [
    [-1.095,-1.03,black,M.rubber],[-1.03,-.31,glass,M.glass],[-.31,-.27,black,M.rubber],
    [-.27,.766,paint,M.paint],[.766,.819,black,M.rubber],[.819,1.649,glass,M.glass],[1.649,1.731,black,M.rubber]
  ]){
    const window=mat===M.glass && panes
    patch(window?panes.body:m,(u,v)=>canopyPos(mix(z0,z1,u),v*2-1),16,16,
      window?0x354f60:col,window?M.autoGlass:mat)
  }
  for(const s of [-1,1]) {
    for(const [z0,z1,col,mat] of [
      [-1.08,-.847,paint,M.paint],[-.847,.327,glass,M.glass],[.327,.415,black,M.metal],
      [.415,.963,glass,M.glass],[.963,1.735,paint,M.paint]
    ]){
      const swing=z0>=-.847 && z1<=.415
      const pane=mat===M.glass && panes
      patch(pane?(swing?panes[s]:panes.body):swing?doors[s]:m,(u,t)=>{
        const z=mix(z0,z1,u),p=canopyPos(z,s)
        const height=interp(roofline,z,3)
        return [mix(p[0],s*(w(z)*.913+.015*Math.sin(t*Math.PI)),t),mix(p[1],height-.014,t),z]
      },20,7,pane?0x284456:col,pane?M.autoGlass:mat,s<0)
    }
    curvedLine(m,sample(t=>canopyPos(mix(-1.06,1.734,t),s),34),.032,paint,M.paint,9)
    for(const [a,b,mesh] of [[-.982,hinge,m],[hinge,stile,doors[s]],[stile,1.529,m]]){
      curvedLine(mesh,sample(t=>{
        const z=mix(a,b,t)
        return [s*w(z)*.919,interp(roofline,z,3)-.009,z]
      },14),.018,black,M.rubber)
    }
    m.tube(canopyPos(-.847,s),[s*w(-.847)*.91,.854,-.847],.025,.023,trim,M.rubber,7)
    m.tube(canopyPos(.415,s),[s*w(.415)*.913,.891,.415],.032,.04,black,M.rubber,7)
    const edge=t=>{
      let p=canopyPos(mix(.836,1.67,t),s*.957)
      p[1]+=.008
      return p
    }
    curvedLine(m,sample(edge,20),.015,black,M.rubber)
  }
  m.ellipsoid(0,1.412,.61,.039,.056,.104,trim,M.metal,12,6)
  m.box(0,1.302,.827,.392,.023,.052,0xb01112,M.brake)
}

const panelZ=(x,y)=>2.258-.104*Math.pow(Math.abs(x)/.95,4)-.046*((y-.615)/.38)**2
function rear(m) {
  const body=(x,y,t=0)=>[x,y,panelZ(x,y)+t]
  patch(m,(u,t)=>{
    const x=(u*2-1)*.934, y=.215+t*(.750-.053*x*x)
    return body(x,y)
  },44,24,paint,M.paint,false,(u,t)=>.51+.49*t)
  const band=(l,r,b,t,c,mat=0,depth=.009,curve=0)=>{
    patch(m,(u,v)=>{
      const x=mix(l,r,u),y=mix(b,t,v)+curve*x*x
      return body(x,y,depth)
    },Math.max(4,Math.round((r-l)*22)),2,c,mat)
  }
  band(-.917,.917,.645,.846,0x191920,M.metal,.015,.029)
  band(-.87,.87,.737,.754,0x93151b,M.brake,.024,.029)
  band(-.881,.881,.83,.844,trim,M.chrome,.017,.024)
  for(const s of [-1,1]) {
    const L=s===1?.342:-.886,R=s===1?.886:-.342
    band(L,R,.673,.799,0x82151b,M.body,.024,.032)
    for(let j=0;j<2;j++) {
      const t=j*.069+.68
      band(L,R,t,t+.033,tail,M.brake,.032,.032)
      band(L,R,t+.019,t+.03,0xff7960,M.brake,.037,.032)
    }
    for(let j=0;j<9;j++){
      const x=s*(.448+j*.048)
      band(x-.005,x+.005,.675,.796,0x881111,M.metal,.038,.032)
    }
    m.box(s*.872,.773,2.113,.092,.120,.198,0xbe1317,M.brake)
    band(s>0?.355:-.513,s>0?.513:-.355,.711,.746,0xf5f6ef,M.reverse,.047,.032)
    band(s>0?.639:-.849,s>0?.849:-.639,.385,.414,0xad1114,M.brake,.035)
    for(const x of [.576,.754]) {
      const a=s*x
      m.tube([a,.264,2.085],[a,.264,2.324],.075,.084,silver,M.chrome,19)
      m.tube([a,.264,2.325],[a,.264,2.33],.069,.069,0x080910,M.rubber,19)
    }
  }
  band(-.437,.437,.39,.61,trim,M.metal,.022,.13)
  m.box(0,.493,2.282,.559,.133,.035,0x1c1e23)
  m.quad([-.26,.442,2.302],[.26,.442,2.302],[.26,.552,2.302],[-.26,.552,2.302],0xffffff,M.decal,[.001,.002,.499,.108])
  m.quad([-.141,.705,2.307],[.141,.705,2.307],[.141,.776,2.307],[-.141,.776,2.307],0xffffff,M.decal,[.511,.003,.997,.108])
  band(-.893,.893,.161,.313,0x121518,M.rubber,.024,.022)
  for(const x of [-.41,-.25,-.11,.11,.25,.41]) m.box(x,.217,2.212,.035,.16,.209,black,M.metal)
  // Ducktail and high stop light.
  patch(m,(u,v)=>{
    const x=mix(-.914,.914,u)
    return [x,1.012+.031*v-.036*x*x,2.07+.15*v-.09*x*x]
  },26,2,paint,M.paint,true)
  curvedLine(m,sample(t=>{const x=mix(-.895,.895,t);return [x,1.035-.036*x*x,2.215-.09*x*x]},28),.018,0x141a20,M.metal)
}
function front(m) {
  patch(m,(u,t)=>{
    const x=mix(-.902,.902,u)
    return [x,.19+t*(.495-.027*x*x),-2.283+.092*x*x+.034*(t-.5)**2]
  },38,14,paint,M.paint,true,(u,t)=>.64+.35*t)
  m.box(0,.388,-2.272,1.031,.252,.069,black,M.rubber)
  m.box(0,.185,-2.212,1.82,.076,.187,black,M.metal)
  for (let i=0;i<5;i++) m.box(0,.299+i*.047,-2.308,.983,.012,.014,trim,M.metal)
  for(const s of [-1,1]){
    m.box(s*.714,.349,-2.231,.249,.157,.056,black,M.metal)
    const lamp=(u,v,offset=0)=>{
      const t=mix(.408,.881,u)
      return [s*t,.537+.048*u+v*.112,-2.304+.11*u*u-offset]
    }
    patch(m,lamp,16,2,0x253642,M.glass)
    patch(m,(u,v)=>lamp(u,.8+v*.181,.008),12,2,0xfffff5,M.head)
    for (const u of [.31,.66]) {
      const p=lamp(u,.414,.022)
      m.ellipsoid(...p,.068,.038,.022,0xd4e7ef,M.head,12,5)
    }
    curvedLine(m,sample(u=>[s*(.44+.162*u),hood(-2.12+u*1.002)+.022,-2.12+u*1.002],18),.005,tint(silver,.5),M.metal)
  }
  m.box(0,.42,-2.319,.514,.116,.018,black,M.metal)
  m.quad([.251,.37,-2.331],[-.251,.37,-2.331],[-.251,.47,-2.331],[.251,.47,-2.331],0xffffff,M.decal,[.001,.002,.499,.109])
}
export function coupeBody(doors,panes=null) {
  const m=new Mesh(24000)
  doors??={[-1]:m,1:m}
  shell(m,doors);cabin(m,doors,panes);rear(m);front(m);detailing(m)
  return m
}

export function wheelMesh(){
  const m=new Mesh(3900)
  const circle=(r,a,x)=>[x,r*Math.sin(a),r*Math.cos(a)]
  for (const [x0,r0,x1,r1,col,mat] of [
    [-.135,.24,-.133,.325,rubber,M.rubber],[-.133,.325,-.111,.353,rubber,M.rubber],
    [-.111,.353,.111,.353,rubber,M.rubber],[.111,.353,.133,.325,rubber,M.rubber],
    [.133,.325,.135,.262,0x1b1b1e,M.rubber],[.135,.262,.111,.226,0x242528,M.metal],
    [.136,.256,.14,.245,0xb7bdc2,M.chrome],[.137,.243,.113,.234,dark,M.metal],
    [.115,.23,.04,.234,0x1d1f24,M.metal]
  ]) patch(m,(u,t)=>circle(mix(r0,r1,t),u*TAU,mix(x0,x1,t)),40,1,col,mat)
  m.tube([.071,0,0],[.078,0,0],.184,.184,0x818082,M.metal,32,true)
  m.tube([.083,0,0],[.16,0,0],.064,.051,0x4b4945,M.chrome,18,true)
  m.tube([.16,0,0],[.166,0,0],.035,.035,0x23252a,M.metal,15,true)
  // Drilled rotor and hub rotate with the rim. The caliper follows the
  // steering knuckle, independently of the wheel's spin.
  for(let i=0;i<32;i++){
    const a=TAU*i/32
    for(const rad of [.125,.152]){
      const t=a+rad*2.7
      m.tube(circle(rad,t,.078),circle(rad,t,.079),.006,.006,0x353639,M.rubber,6)
    }
  }
  for(const s of [-1,1]){
    for(const r of [.273,.313,.32])curvedLine(m,sample(t=>circle(r,t*TAU,.136*s),48),.0019,0x333333,M.rubber,4)
    for(const x of [.028,.082])curvedLine(m,sample(t=>circle(.353,t*TAU,x*s),46),.0051,0x090b0f,M.rubber,5)
  }
  for(let j=0;j<54;j++){
    const t=j*TAU/54
    for(const s of [-1,1])m.tube(circle(.353,t,.096*s),circle(.353,t+.064,.03*s),.0025,.0029,black,M.rubber,4,false)
  }
  for(let i=0;i<5;i++){
    const a=TAU*i/5
    for(const s of [-1,1]) {
      const t=a+s*.223
      const a1=circle(.046,a+s*.453,.13),a2=circle(.052,a+s*.018,.14)
      const b1=circle(.244,t+s*.074,.126),b2=circle(.247,t-s*.064,.14)
      m.quad(a1,a2,b2,b1,0x9ca5ae,M.chrome)
      m.quad(a1,b1,[.102,b1[1],b1[2]],[.107,a1[1],a1[2]],trim,M.metal)
      m.tube(circle(.042,a,.16),circle(.042,a,.168),.006,.006,silver,M.chrome,5)
    }
  }
  return m
}
function interiorMesh(){
  const m=new Mesh()
  passengerCell(m)
  // The driver camera looks past a dashboard and the two A-pillars, with a clear windscreen.
  m.box(0,.747,-.746,1.79,.258,.67,0x242630,M.rubber)
  m.box(0,.888,-.721,1.72,.026,.562,0x34333a,M.rubber)
  m.box(0,.765,-.4,1.74,.026,.039,0xaaaeb0,M.chrome)
  m.box(-.366,.866,-.444,.606,.158,.061,0x11151d)
  m.ellipsoid(-.362,.873,-.557,.331,.117,.202,0x23272e,M.rubber,24,8)
  m.box(-.365,.877,-.391,.523,.147,.025,0x0d0f18)
  for(const x of [-.501,-.229]){
    m.tube([x,.882,-.381],[x,.882,-.366],.069,.069,0x9da1a1,M.chrome,26)
    m.tube([x,.882,-.366],[x,.882,-.361],.064,.064,0x12141e,M.rubber,26)
    for (let i=0;i<16;i++){
      const a=3.91-TAU*i/20
      m.box(x+Math.cos(a)*.053,.882+Math.sin(a)*.053,-.357,.004,.006,.003,i>12?0xfb3d25:0xe9f0e9,M.light)
    }
    for(let i=0;i<8;i++){
      const a=3.91-TAU*i/10
      const val=String(x<-.36?i:i*25)
      letters(m,val,[x+Math.cos(a)*.042,.882+Math.sin(a)*.043,-.354],[1,0],.017,.01,i===7?0xff5944:0xf2f9f9)
    }
    letters(m,x<-.36?'RPM':'KM/H',[x,.858,-.353],[1,0],.034,.009,0xe2d9be)
    m.tube([x,.882,-.36],[x,.882,-.347],.008,.008,0xbab9b8,M.metal,10)
  }
  // Separate surrounds, control knobs and dash vents in the cockpit.
  m.box(-.366,.882,-.372,.102,.107,.026,black,M.rubber)
  m.box(-.366,.882,-.356,.091,.092,.008,0x0b1417,M.glass)
  m.box(-.383,.903,-.35,.001,.025,.001,0x93bacb,M.light)
  for(const s of [-1,1]){
    m.box(-.366+s*.019,.872,-.349,.022,.005,.003,s<0?0xf38131:0x96edc8,M.light)
    m.box(.618*s,.824,-.403,.193,.103,.051,silver,M.chrome)
    m.box(.618*s,.824,-.375,.182,.091,.018,black,M.rubber)
    for(let i=0;i<4;i++)m.box(.618*s,.792+.021*i,-.364,.177,.004,.015,0x454954,M.metal)
    m.box(.618*s,.826,-.356,.018,.072,.013,trim,M.metal)
    for(let i=0;i<3;i++){
      m.box(.413*s,.905,-.742-.047*i,.415,.013,.022,0x141519,M.rubber)
    }
  }
  for(let i=0;i<112;i++)m.box(-.837+.015*i,.895,-.426,.009,.0023,.003,0xe3b990,M.metal)
  m.box(0,.728,-.398,1.58,.007,.012,0xf2b36b,M.light)
  m.box(.099,.754,-.398,.318,.08,.048,black,M.rubber)
  for(const s of [-1,1]){
    const x=.094+.102*s
    m.tube([x,.752,-.37],[x,.752,-.359],.025,.024,silver,M.chrome,18)
    m.tube([x,.752,-.359],[x,.752,-.351],.022,.022,trim,M.rubber,18)
    m.box(x,.769,-.35,.005,.008,.003,0xeff4ee,M.light)
  }
  letters(m,'AUTO   21º',[.099,.752,-.367],[1,0],.126,.028,0xddf4ff)
  m.box(.099,.884,-.422,.303,.167,.046,black)
  m.quad([-.04,.817,-.397],[.238,.817,-.397],[.238,.952,-.397],[-.04,.952,-.397],0xffffff,M.dashboard)
  for(const x of [-.062,.26]){
    m.tube([x,.808,-.421],[x,.808,-.387],.015,.014,0x787777,M.metal,12)
  }
  for(const s of [-1,1]) {
    m.tube([s*.854,.804,-1.03],[s*.653,1.4,-.23],.058,.056,0x282832,M.rubber,8)
    m.tube([s*.653,1.4,-.23],[s*.634,1.412,.78],.065,.071,0x252731,M.cloth,8)
    m.tube([s*.636,1.376,.694],[s*.836,.767,1.22],.11,.146,0x21242a,M.cloth,8)
    m.box(s*.879,.731,.08,.105,.348,1.38,dark)
    m.ellipsoid(s*.385,.713,.615,.235,.382,.143,dark,M.cloth,16,10)
    m.ellipsoid(s*.385,1.078,.636,.166,.155,.091,black,M.cloth,16,10)
    wingMirror(m,s)
  }
  m.box(0,1.49,.18,1.32,.081,1.149,0x252931,M.cloth)
  m.box(0,1.462,-.353,1.46,.079,.157,0x22242d,M.rubber)
  m.tube([.01,1.296,-.465],[.01,1.456,-.392],.014,.016,black,M.rubber,9)
  m.box(.01,1.289,-.462,.264,.063,.051,black)
  m.quad([-.109,1.265,-.431],[.129,1.265,-.431],[.129,1.314,-.431],[-.109,1.314,-.431],
    0x82909a,M.mirror,[.004,.492,.996,.008])
  patch(m,(u,v)=>[u*1.8-.9,hood(mix(-2.245,-.997,v))+.013,-2.245+1.248*v],5,12,paint,M.paint)
  return m
}
function steeringWheel(grip=true) {
  const m=new Mesh()
  patch(m,(u,v)=>{
    const a=u*TAU,b=v*TAU, r=.173+.017*Math.sin(b)
    return [Math.sin(a)*r,Math.cos(a)*r,.017*Math.cos(b)]
  },36,9,dark,M.rubber)
  m.ellipsoid(0,0,0,.074,.071,.032,0x1d2027,M.rubber)
  for(let i=0;i<3;i++) {
    const a=i===2?Math.PI/2:i*Math.PI
    m.tube([0,0,0],[Math.cos(a)*.171,-Math.sin(a)*.171,0],.038,.017,trim,M.metal,7)
  }
  m.box(0,.008,.032,.04,.01,.004,0xbbbdba,M.chrome)
  m.box(0,.026,.031,.011,.019,.005,0xecc966,M.metal)
  for(const s of [-1,1]){
    m.box(s*.103,.001,.025,.048,.034,.014,black,M.metal)
    for(const j of [-1,0,1])m.box(s*(.103+j*.013),.003,.033,.007,.012,.002,s>0?0xb5cbd6:0xf9eccc,M.metal)
    m.box(s*.126,.043,-.043,.022,.091,.012,silver,M.chrome)
  }
  if(!grip)return m
  for(const s of [-1,1]){
    // Knuckles and curled fingers grip the leather rim at ten and two.
    const skin=0xc88963
    m.ellipsoid(.162*s,.073,.017,.041,.046,.026,skin,M.cloth,12,8)
    for(let i=0;i<4;i++){
      const a=.978+i*.111,x=Math.sin(a)*s*.174,y=Math.cos(a)*.174
      const r=.0098-i*.0005
      const root=[x+s*.021,y+.008,.022],middle=[x+s*.023,y+.006,-.009]
      const tip=[x-s*.007,y-.004,-.027]
      m.tube(root,middle,r,r,skin,M.cloth,7)
      m.tube(middle,tip,r,r*.88,skin,M.cloth,7)
      m.ellipsoid(...root,r,r,r,skin,M.cloth,7,5)
      m.ellipsoid(...middle,r,r,r,skin,M.cloth,7,5)
    }
    m.tube([s*.147,.062,.025],[s*.128,.089,.009],.016,.012,skin,M.cloth,9)
    m.ellipsoid(s*.127,.09,.009,.0125,.0134,.013,skin,M.cloth,9,5)
    m.ellipsoid(s*.174,.053,.041,.028,.031,.028,skin,M.cloth,10,7)
    if(s<0){
      m.tube([-.173,.052,.059],[-.178,.045,.079],.032,.034,0x1b2128,M.rubber,14)
      m.ellipsoid(-.175,.07,.079,.023,.013,.022,0x161b23,M.metal,10,7)
    }
  }
  return m
}
export class PlayerCar {
  constructor(r) {
    this.renderer=r
    const doors={[-1]:new Mesh(3100),1:new Mesh(3100)}
    const panes={body:new Mesh(2112),[-1]:new Mesh(780),1:new Mesh(780)}
    this.body=r.upload(coupeBody(doors,panes))
    this.windows={body:r.upload(panes.body),[-1]:r.upload(panes[-1]),1:r.upload(panes[1])}
    this.indicators=r.upload(turnSignals())
    const dash=new Mesh()
    dash.tri([.009,0,0],[-.007,-.009,0],[-.007,.009,0],0x57f998,M.light)
    this.arrows=r.upload(dash)
    this.warning=r.upload(warningIcon())
    this.characters=gaugeCharacters(r)
    this.caliper=r.upload(fixedBrake())
    this.outline=r.upload(steeringWheel(false))
    this.doors={[-1]:r.upload(doors[-1]),1:r.upload(doors[1])}
    this.wheel=r.upload(wheelMesh())
    this.cabin=r.upload(interiorMesh())
    this.steering=r.upload(steeringWheel())
    const needle=new Mesh(),arm=new Mesh()
    needle.tri([-.009,-.003,0],[-.009,.003,0],[.048,0,0],0xff4526,M.light)
    this.needle=r.upload(needle)
    arm.tube([0,0,0],[0,0,-1],.049,.028,0xc88963,M.cloth,11,false)
    this.arm=r.upload(arm)
    const ao=new Mesh()
    ao.floor(0,.03,0,3.8,7.44,0x09090d,M.shade)
    ao.floor(0,.032,0,2.88,5.86,0x050809,M.shade)
    this.shadow=r.upload(ao)
  }
  draw(items,car,inside=false,hide=false,transfer=null) {
    if(car.bus)return drawCoach(this,items,car,inside,hide)
    const type=personal(car)
    if(type || car.work?.kind==='taxi')return drawRoadCar(this,items,car,inside,hide,transfer,
      type,type?finishes[car.color||0][1]:undefined)
    const first=items.length
    const {x,y,z,yaw,roll=0,pitch=0,spin=0,steer=0,lean=0,dive=0}=car
    const base=pose(x,y,z,yaw,pitch,roll)
    const model=mul(base,pose(0,.003,0,0,dive,lean))
    const color=carTint(finishes[car.color||0][1],car.brake)
    items.push({mesh:this.body,model,tint:color,cast:true,hidden:inside||hide})
    const wheel=pose(-.365,.833,-.195,0,-.224,clamp(-steer*3.3,-1.23,1.23))
    if(!inside && !hide){
      items.push({mesh:this.indicators,model,tint:[car.signal<0||car.hazards?2:1,car.signal>0||car.hazards?2:1,1,1]})
      items.push({mesh:this.windows.body,model,blend:true})
      items.push({mesh:this.outline,model:mul(model,wheel)})
    }
    for(const s of [-1,1]){
      const angle=transfer?.side===s?transfer.door:0
      const panel=angle?mul(model,mul(pose(s*.915,0,hinge,-s*angle),pose(-s*.915,0,-hinge))):model
      items.push({mesh:this.doors[s],model:panel,tint:color,cast:true,hidden:inside||hide})
      if(!inside&&!hide)items.push({mesh:this.windows[s],model:panel,blend:true})
    }
    items.push({mesh:this.shadow,model:base,blend:true})
    if (inside) {
      if(car.flashing)for(const s of [-1,1])if(car.hazards || car.signal===s){
        const local=pose(-.366+s*.022,.849,-.345,0,0,s===1?0:Math.PI)
        items.push({mesh:this.arrows,model:mul(model,local)})
      }
      items.push({mesh:this.cabin,model,tint:color})
      cluster(items,car,model,this.characters)
      items.push({mesh:this.steering,model:mul(model,wheel)})
      for(const s of [-1,1]){
        if(s<0?car.blindLeft:car.blindRight){
          const lamp=mul(wingTransform(s),pose(s*.065,.023,.004))
          items.push({mesh:this.warning,model:mul(model,lamp)})
        }
        const ratio=s<0?car.rev||0:Math.min(1,Math.abs(car.speed)*.02)
        const needle=pose(-.365+s*.136,.882,-.351,0,0,3.91-ratio*4.71)
        items.push({mesh:this.needle,model:mul(model,needle)})
      }
      driverArms(this,items,model,wheel,-.365,.712,.112)
    }
    for (const s of [-1,1]) for(const end of [-1,1]) {
      const hub=mul(base,pose(s*(end>0?.849:.832),wheelRadius,axle*end,(s<0?Math.PI:0)+(end<0?steer:0)))
      const rotation=mul(hub,pose(0,0,0,0,-spin*s))
      items.push({mesh:this.wheel,model:rotation,cast:true,hidden:inside||hide})
      if(!inside&&!hide)items.push({mesh:this.caliper,model:mul(hub,pose(0,0,0,0,-s*end*1.214))})
    }
    for(let i=first;i<items.length;i++)items[i].ownCar=true
  }
}

// Small trim shares the shape functions of the painted shells so seams
// follow the bodywork even on the two curved quarter panels.
function detailing(m){
  for(const s of [-1,1]){
    const blade=t=>{
      const p=canopyPos(-1.002+t*.114,s*(.879-t*.998))
      p[1]+=.011
      return p
    }
    curvedLine(m,sample(blade,17),.009,black,M.rubber)
    curvedLine(m,[[s*.543,.903,-1.052],blade(.248),blade(.553)],.007,trim,M.metal)
    if(s===1)for(let i=0;i<8;i++){
      const z=1.006+i*.076
      const line=sample(u=>{const p=canopyPos(z,.878*(2*u-1));p[1]-=.003;return p},16)
      curvedLine(m,line,.00145,0x684d3c,M.metal,4)
    }
    const trunk=t=>{
      const z=1.716+t*.526,x=w(z)*.746
      const p=hood(z)+(shoulder(z)-hood(z))*.754+.009
      return [s*x,p,z]
    }
    curvedLine(m,sample(trunk,16),.0042,0x41292a,M.rubber)
    for(const zc of [-axle,axle])for(const v of [-1,1]){
      const z=zc+v*.405
      const x=s*(w(z)+.014)
      curvedLine(m,[[x,.365,z],[x-s*.018,.281,z+v*.012],[x-s*.04,.189,z+v*.025]],.009,black,M.rubber)
    }
    // Rounded projector optics, a segmented daytime light and cooling fins.
    const head=(u,y,r=0)=>[s*(.408+u*.473),.537+u*.048+y,-2.337+u*u*.104-r]
    const strip=(lo,hi,b,t,col,mat,z)=>{
      patch(m,(u,v)=>head(mix(lo,hi,u),mix(b,t,v),z),16,2,col,mat)
    }
    strip(-.023,1.017,-.024,.119,black,M.rubber,-.014)
    strip(-.005,1.003,-.017,.113,0x253642,M.glass,-.011)
    for(const u of [.248,.57]){
      const p=head(u,.038)
      m.tube([p[0],p[1],p[2]+.023],p,.053,.052,silver,M.chrome,18)
      m.tube(p,[p[0],p[1],p[2]-.004],.044,.044,black,M.rubber,18)
      m.ellipsoid(p[0],p[1],p[2]-.007,.034,.035,.01,0xbde2ff,M.head,18,8)
      m.ellipsoid(p[0],p[1]+.009,p[2]-.014,.019,.011,.005,0xe9f9ff,M.light,14,6)
    }
    strip(.054,.993,.089,.104,0xe9f9ff,M.head,.004)
    strip(.023,.055,.006,.105,0xe9f9ff,M.head,.006)
    for(const [u,v] of [[.23,.16],[.73,.66]])strip(v,u,-.008,.004,0xaecde5,M.head,.006)
    m.box(s*.713,.351,-2.255,.268,.181,.074,trim,M.metal)
    m.box(s*.713,.347,-2.296,.235,.151,.021,black,M.rubber)
    for(let i=0;i<3;i++)m.box(s*.717,.301+.048*i,-2.311,.214,.012,.029,0x49525c,M.metal)
    m.box(s*.831,.49,-2.212,.079,.053,.022,0xdedbc8,M.head)
    for(let i=0;i<4;i++){
      const z=i*.025
      const x=.87-s*.012
      m.box(s*(x-z*.47),.215+.218*z,-2.225-z,.117,.037,.122,0x1f2226,M.metal)
    }
    for(const x of [.3,.786]){
      const z=panelZ(x,.557)
      m.tube([s*x,.557,z],[s*x,.557,z+.031],.016,.016,0x16171b,M.metal,12)
      m.tube([s*x,.557,z+.031],[s*x,.557,z+.032],.011,.011,silver,M.chrome,12)
    }
    for(const x of [.576,.754]){
      m.tube([x*s,.264,2.322],[x*s,.264,2.334],.084,.083,0x757983,M.metal,24)
      m.tube([x*s,.264,2.335],[x*s,.264,2.339],.07,.07,0x141519,M.rubber,24)
    }
    m.box(.226*s,.581,2.3,.072,.009,.012,0xf2eee3,M.lamp)
  }
  // Passenger-side fuel filler flap and a tiny pull notch.
  const fuel=t=>{
    const z=1.047+.089*Math.cos(t*TAU),y=.786+.089*Math.sin(t*TAU)
    const p=side(z,(shoulder(z)-.034-y)/(shoulder(z)-.034-arch(z)),1)
    p[0]+=.003
    return p
  }
  curvedLine(m,sample(fuel,38),.0035,0x58241d,M.rubber,5)
  m.ellipsoid(...fuel(.503),.005,.014,.006,trim,M.metal,9,6)
  // Emblem of the fictional Costa, a sunrise over the Mediterranean.
  m.ellipsoid(0,.719,-2.166,.066,.012,.061,0x24262b,M.metal,18,7)
  curvedLine(m,sample(t=>[.042*Math.cos(t*Math.PI),.736+.003*Math.sin(t*Math.PI),-2.169+.036*Math.sin(t*Math.PI)],15),.005,0xf1ba4a,M.chrome)
  for(const z of [-2.174,-2.187])m.box(0,.732,z,.092,.008,.006,silver,M.chrome)
  letters(m,'2.0 T',[.643,.573,panelZ(.668,.57)+.065],[1,0],.195,.068,0xe1e5e3)
  m.tube([0,.626,2.242],[0,.626,2.3],.019,.021,black,M.rubber,12)
  m.tube([0,.626,2.302],[0,.626,2.304],.012,.012,0x244660,M.glass,12)
}
function turnSignals(){
  const m=new Mesh(160)
  for(const s of [-1,1]){
    const dir=s<0?M.blinkerL:M.blinkerR
    const stripe=(u,t)=>{
      const x=s*(.518+.359*u),y=.653+.016*t+.027*x*x
      return [x,y,panelZ(x,y)+.043]
    }
    patch(m,stripe,16,2,0xef7917,dir)
    patch(m,(u,t)=>{
      const v=.747+.24*u
      return [s*(.408+v*.473),.568+.048*v+.032*t,-2.349+.104*v*v]
    },9,2,0xf38b25,dir)
    curvedLine(m,sample(t=>[s*(1.027+.131*t),1.023,-.716+.091*t*t],12),.007,0xf79735,dir)
  }
  return m
}
function fixedBrake(){
  const m=new Mesh(384)
  m.box(.085,.136,0,.033,.071,.172,0xa5121f,M.metal)
  m.box(.089,.146,0,.034,.042,.131,0xec1714,M.metal)
  m.box(.092,.183,0,.031,.023,.104,0xb51b15,M.metal)
  m.box(.103,.14,0,.008,.013,.081,0xefe8d9,M.chrome)
  for(const s of [-1,1]){
    m.tube([.071,.133,.067*s],[.102,.133,.067*s],.021,.021,0xd72821,M.metal,12)
    m.tube([.102,.133,.067*s],[.106,.133,.067*s],.009,.009,0x515359,M.chrome,8)
  }
  return m
}
