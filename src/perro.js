import { M, Mesh, tint } from './mesh.js'
import { clamp, diff, mix, mul, point, pose, smooth, TAU } from './math.js'
import { bone, joint } from './transfer.js'
import { coursePose, paceMix, ramp, rampLevel, stride } from './circuito-canino.js'

const ivory=0xfff2d6,ink=0x20212b,tongue=0xe66a72,bronze=0xad6233
const coats=[
  {fur:0xc57132,ear:0x92421c,saddle:0xb35926,strap:0x148b91},
  {fur:0x44332f,ear:0x302728,saddle:0x28272d,strap:0xe24338},
  {fur:0xede9dc,ear:0x59535a,saddle:0x817978,strap:0x396bce}
]
const front={a:.228,b:.219,c:.113}
const rear={a:.234,b:.23,c:.148}

// Se conservan las mallas por pelaje. Las dos patas de cada par usan
// las mismas piezas, con flexión opuesta en el codo y la rodilla.
export function makeDog(renderer,coat){
  const {fur,ear,saddle,strap}=coats[coat]
  const model={}
  const part=(name,draw)=>{
    const m=new Mesh()
    draw(m)
    model[name]=renderer.upload(m)
  }
  part('body',m=>{
    m.at(pose(0,0,0,0,-Math.PI/2),()=>{
      m.loft([[-.388,.016,.018,0,.008],[-.347,.095,.134],[-.259,.139,.194,0,.022],
        [-.142,.155,.211,0,.038],[.041,.133,.178,0,.021],[.157,.12,.143,0,-.013],
        [.272,.132,.148,0,-.008],[.347,.083,.101,0,-.016],[.372,.015,.013]],fur,M.cloth,16)
    })
    m.ellipsoid(0,.081,.003,.138,.093,.316,saddle,M.cloth,15,7)
    m.ellipsoid(0,-.018,-.268,.131,.208,.124,ivory,M.cloth,14,9)
    m.tube([0,.021,-.233],[0,.253,-.367],.151,.091,ivory,M.cloth,15)
    m.tube([0,.071,-.201],[0,.275,-.357],.125,.088,fur,M.cloth,15)
    m.tube([0,.143,-.301],[0,.198,-.334],.137,.129,strap,M.cloth,18)
    m.tube([0,.101,-.427],[0,.101,-.442],.033,.033,0xf6bf46,M.metal,10)
    m.ellipsoid(0,.109,-.442,.011,.014,.006,0xffed94,M.metal,7,5)
  })
  part('head',m=>{
    m.loft([[-.12,.025,.048,0,-.034],[-.074,.12,.116,0,-.004],[.012,.144,.151],
      [.084,.13,.136,0,.007],[.133,.085,.097,0,.009],[.151,.022,.021]],fur,M.cloth,18)
    m.ellipsoid(0,.043,-.104,.036,.091,.053,ivory,M.cloth,12,8)
    m.ellipsoid(0,-.087,-.134,.093,.037,.119,ink,M.plain)
    m.ellipsoid(0,-.103,-.129,.083,.025,.104,ivory,M.cloth)
    m.tube([0,-.033,-.091],[0,-.038,-.243],.095,.055,ivory,M.cloth,16)
    m.ellipsoid(0,-.015,-.246,.061,.041,.039,0x211d20,M.rubber,13,7)
    for(const s of [-1,1]){
      m.ellipsoid(.046*s,-.057,-.188,.044,.038,.068,ivory,M.cloth)
      m.ellipsoid(.026*s,-.018,-.279,.011,.008,.006,0x0b090d,M.plain,6,4)
      m.at(pose(.081*s,.036,-.119,s*.5),()=>{
        if(coat===2 && s>0)m.ellipsoid(.008,.015,.022,.065,.074,.032,ear,M.cloth)
        m.ellipsoid(0,.038,-.004,.032,.014,.014,coat===1?bronze:0xf8cf8c,M.cloth)
        m.ellipsoid(0,0,0,.025,.024,.016,ink,M.plain)
        m.ellipsoid(0,0,-.009,.018,.018,.011,0x85452b,M.plain)
        m.ellipsoid(0,0,-.015,.013,.014,.007,ink,M.plain)
        m.ellipsoid(-.005,.007,-.021,.005,.005,.003,0xffffff,M.plain,7,4)
      })
    }
  })
  part('ear',m=>{
    if(coat===1){
      m.loft([[-.041,.04,.038],[.024,.071,.044],[.108,.039,.025,0,-.013],[.176,.006,.008,0,-.026]],ear,M.cloth,10)
      m.tri([-.038,.02,-.04],[0,.133,-.039],[.04,.02,-.04],0xad6860,M.cloth)
    }else{
      m.loft([[-.179,.012,.014,0,-.008],[-.149,.043,.045],[-.042,.059,.079],
        [.014,.048,.067],[.052,.014,.033]],ear,M.cloth,11)
    }
  })
  part('tongue',m=>{
    m.ellipsoid(0,0,-.057,.042,.016,.071,tongue,M.plain)
    m.ellipsoid(0,-.029,-.112,.039,.046,.017,tongue,M.plain)
  })
  part('tail',m=>{
    m.tube([0,0,0],[0,0,.266],.043,.05,saddle,M.cloth,10)
    m.ellipsoid(0,0,.266,.051,.056,.055,fur,M.cloth)
  })
  part('tip',m=>{
    m.tube([0,0,0],[0,0,.139],.054,.051,fur,M.cloth,10)
    m.tube([0,0,.137],[0,-.019,.28],.053,.014,ivory,M.cloth,10)
  })
  for(const [name,{a,b,c}] of [['fore',front],['hind',rear]]){
    const thigh=name==='hind'
    part(name,m=>{
      m.loft([[-a-.024,.029,.03],[-a+.019,.049,.048],[-a*.49,.067,thigh?.094:.069],
        [0,.061,thigh?.103:.077],[.066,.041,.064],[.093,.014,.019]],fur,M.cloth,10)
    })
    part(name+'Shin',m=>{
      m.tube([0,0,0],[0,-b,0],.045,.027,fur,M.cloth,9)
      m.ellipsoid(0,-b*.23,0,.048,.081,.044,tint(fur,1.04),M.cloth,9,5)
      m.ellipsoid(0,-b,0,.033,.036,.033,ivory,M.cloth,8,5)
    })
    part(name+'Sock',m=>m.tube([0,0,0],[0,-c,0],.032,.023,ivory,M.cloth,8))
  }
  part('paw',m=>{
    m.ellipsoid(0,.001,-.017,.043,.038,.066,ivory,M.cloth,9,5)
    for(let i=-1;i<=1;i++)m.ellipsoid(i*.024,-.011,-.065,.017,.024,.027,ivory,M.cloth,7,4)
  })
  part('shade',m=>m.shade(0,0,0,.76,1.423,.69))
  return model
}

// En apoyo la huella recorre hacia atrás lo que avanza el cuerpo. En
// vuelo se pliegan las patas delanteras y se recogen las traseras después.
function leg(body,step,frontLeg,s,run,gait,air,ground){
  const spec=frontLeg?front:rear
  const x=s*(frontLeg?.092:.089)
  const origin=point(body,[x,frontLeg?.012:.031,frontLeg?-.243:.222])
  const trot=frontLeg===(s<0)?0:.5
  const gallop=(frontLeg?.443:0)+(s<0?.132:0)
  const phase=(step+mix(trot,gallop,run))%1
  const support=mix(.438,.221,run)
  const swing=clamp((phase-support)/(1-support),0,1)
  const travel=stride(run)*support
  const zMove=gait*travel*(phase<support?phase/support-.5:.5-smooth(0,1,swing))
  const lift=gait*(.086+.052*run)*Math.sin(Math.PI*swing)**2
  const tuck=Math.sin(Math.PI*air)
  const z=mix((frontLeg?-.254:.238)+zMove,(frontLeg?-.033-.408*air:.576-.42*air),tuck)
  const toe=ground(z-.09),heel=ground(z+.044)
  const grade=(toe-heel)/.134,slope=Math.atan(grade)
  const floor=Math.max(ground(z),toe-.09*grade,ground(z-.024)-.024*grade,ground(z+.024)+.024*grade)
  const y=.0395/Math.cos(slope)+floor+lift*(1-tuck)+tuck*(frontLeg?.22:.18)
  const paw=[x,y,z]
  // En la pendiente, la escápula o la cadera acompaña el apoyo. Primero
  // se sitúa el carpo o corvejón, después el codo o la rodilla. Las tres
  // piezas conservan su longitud y la pata se queda en la huella.
  const {a,b,c}=spec,reach=a+b+c-.007
  const d=Math.hypot(...diff(origin,paw))
  if(d>reach)for(let i=0;i<3;i++)origin[i]=mix(paw[i],origin[i],reach/d)
  const tilt=frontLeg?.16+.87*lift/.146:.539+.33*lift/.146
  const pole=[0,Math.cos(tilt),Math.sin(tilt)]
  const preferred=[x,y+c*pole[1],z+c*pole[2]]
  const ankle=Math.hypot(...diff(preferred,origin))<a+b-.002?preferred:
    joint(origin,paw,pole,a+b-.002,c)[0]
  const [knee]=joint(origin,ankle,[0,0,frontLeg?1:-1],a,b)
  return {upper:bone(origin,knee,[1,0,0]),lower:bone(knee,ankle,[1,0,0]),
    wrist:bone(ankle,paw,[1,0,0]),paw:pose(...paw,0,slope)}
}

export function dogPose(course,race,time){
  const s=race?.progress??0,t=time+(course.long?.47:0)
  const p=coursePose(course,s)
  const speed=race?.speed||0,phase=race?.phase||0,gait=smooth(0,1.41,speed)
  const run=race?.run??paceMix(speed)
  const beat=TAU*phase
  const idle=1-gait
  const wag=Math.sin(t*(race?.finish?14.1:8.61))
  const spring=gait*mix(Math.cos(2*beat),Math.cos(beat),run)*(1-smooth(0,.15,p.jump))
  const root=pose(p.x,p.y,p.z,p.yaw+(race?0:Math.PI))
  const body=pose(0,.491-.076*p.tube+.037*spring+.005*idle*Math.cos(t*3),0,0,p.pitch+gait*.086*Math.sin(beat),-p.weave*.23)
  const sniff=idle*smooth(.42,1,Math.cos(.937*t))*smooth(-.2,.7,Math.sin(t*1.874))
  const head=mul(body,pose(0,.233,-.397,.286*idle*Math.sin(1.376*t),
    -.043-.27*p.tube+.064*spring-.42*sniff-.56*p.pitch,.126*idle*Math.sin(2.1*t)))
  const tail=mul(body,pose(0,.064,.305,(.58-.36*gait)*wag,-.273-.133*wag+.224*gait))
  const incline=course.marks.find(m=>m.kind==='rampa' && Math.abs(m.at-s)<ramp.half+1)
  const ground=z=>incline?rampLevel(s-incline.at-z)-rampLevel(s-incline.at):0
  const parts={body,head,tail,tip:mul(tail,pose(0,0,.266,.468*Math.sin(t*8.61-.77),-.312-.064*wag)),
    tongue:mul(head,pose(0,-.088,-.131,0,.076*Math.sin(15*t)))}
  const legs=[]
  for(const side of [-1,1]){
    const flap=.16*spring+.034*Math.sin(t*4.63)
    const ear=mul(head,pose(side*.123,.078,0,side*.18,flap,side*(course.long?-.36:.21+flap)))
    parts[side===1?'right':'left']=ear
    for(const fore of [true,false])legs.push({name:fore?'fore':'hind',...leg(body,phase,fore,side,run,gait,p.air,ground)})
  }
  return {root,parts,legs,shade:pose(p.x,p.y-p.jump+.005,p.z,p.yaw,incline?p.pitch:0)}
}

export function drawDogs(world,items,{eye,time=0,agility}){
  for(const course of world.city.courses||[]){
    const race=agility?.course===course?agility:null
    const [x,z]=race?course.origin:course.access
    if(Math.hypot(eye[0]-x,eye[2]-z)>87)continue
    const dogs=world.dogs??=new Map()
    if(!dogs.has(course))dogs.set(course,makeDog(world.renderer,course.coat))
    const rig=dogs.get(course)
    const {root,parts,legs,shade}=dogPose(course,race,time)
    const draw=(name,m)=>items.push({mesh:rig[name],model:mul(root,m),cast:true})
    for(const [name,m] of Object.entries(parts))draw(name==='right'||name==='left'?'ear':name,m)
    for(const {name,upper,lower,wrist,paw} of legs){
      draw(name,upper)
      draw(name+'Shin',lower)
      draw(name+'Sock',wrist)
      draw('paw',paw)
    }
    items.push({mesh:rig.shade,model:shade,blend:true})
  }
}
