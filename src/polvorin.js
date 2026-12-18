import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { offset, pose, random, TAU } from './math.js'
import { places } from './almeria.js'
import { letters } from './lettering.js'
import { masonry } from './architecture.js'
import { sheet } from './precinct.js'
import { plant } from './landscape.js'
import { agave } from './nature.js'

const brick=0xc59374,orange=0xe6b68d,stone=0xc39875,dark=0x5a4136,ochre=0xb77951
const a=-.75164,x=1649.715,z=-528.365
const point=(u,v)=>offset([x,z],u,v,a)

function garita(m,r){
  // Corbel below a circular sentry box. The roofs are flattened cones,
  // with the pronounced rim visible at the end of the long wall.
  for(const [h,k,w,d,c] of [[-.786,2.351,1.402,1.126,stone],[1.566,1.885,1.124,1.134,brick],[3.418,.374,1.14,1.351,ochre],[3.77,.164,1.384,1.385,orange],[3.922,2.611,1.335,1.274,brick],[6.523,.174,1.418,1.467,ochre],[6.681,.858,1.448,.762,stone],[7.512,.148,.773,.734,ochre]]){
    m.post(0,h,0,k,w,c,h<1.6?M.stone:M.plaster,24,d)
  }
  for(const j of [0,2,4,6]){
    m.at(pose(0,0,0,j*TAU/8),()=>{
      sheet(m,0,4.676,1.314,.181,.511,dark,M.plaster)
      m.box(0,4.685,1.319,.297,.072,.077,ochre,M.plaster)
    })
  }
  for(let i=0;i<34;i++){
    const t=i*TAU/34
    m.at(pose(0,0,0,t),()=>m.box(0,6.661,1.432,.193,.112+r()*.061,.081,i%3?brick:orange,M.plaster))
  }
}

function fragment(m,r,w,sockets){
  const n=Math.max(1,Math.round(w/3.393))
  for(let j=0;j<n;j++){
    const width=w/n,u=(j+.5-n*.5)*width
    const h=3.588+(r()-.423)*.179
    masonry(m,u,-.984,0,width+.008,h+.984,.757,0xedc4a4,M.stone,5.25)
    masonry(m,u,.844,.092,width+.011,h-.899,.611,r()>.63?0xc28967:brick,M.plaster)
    m.box(u,h-.029,.066,width+.011,.133,.915,ochre,M.marble)
    m.box(u,h+.063,.058,width+.011,.061,.814,orange,M.marble)
    if(sockets){
      m.box(u,2.883,.402,.132,.344,.094,dark,M.plaster)
      m.box(u,3.073,.414,.326,.065,.131,ochre,M.marble)
    }
    const shade=[0xd5a178,0xbb815c,0xcf9571,0xc08661]
    for(let i=0;i<9;i++){
      const v=u+(r()-.5)*width*.9,k=.124+r()*.507
      m.ellipsoid(v,.896+r()*.25,.407,k*.926,k*.78,.026,shade[i%4],M.plaster,6,3)
    }
  }
}

export function powderMagazine(world){
  const {city}=world,m=new LandmarkMesh(),r=random(774715)
  const position=(u,v)=>{
    const [x,z]=point(u,v)
    return [x,city.land.base(x,z),z]
  }
  function wall(u,v,w,angle,sockets=false){
    const c=position(u,v)
    city.solid(c[0],c[2],w,.811,a+angle,3.815)
    const n=Math.ceil(w/10)
    for(let i=0;i<n;i++){
      const [x,z]=offset([c[0],c[2]],w*((i+.5)/n-.5),0,a+angle)
      m.at(pose(x,city.land.base(x,z),z,a+angle),()=>fragment(m,r,w/n+.021,sockets))
    }
  }
  // Two breaks on the south-east side lead into the occupied courtyard.
  // Leave the entire public right of way clear through Plaza del Diezmo.
  const west=-30.193,east=30.443,north=-24.34,south=24.541
  wall(.207,north,60.737,Math.PI,true)
  wall(east,.07,49.025,-Math.PI/2,true)
  wall(west,-22.864,2.833,Math.PI/2)
  wall(west,5.037,37.886,Math.PI/2)
  wall(-23.813,south,9.341,0)
  wall(5.346,south,19.716,0)
  wall(27.909,south,4.92,0)
  for(const [u,v] of [[west,north],[east,north],[east,south],[-28.72,23.768]]){
    const p=position(u,v)
    city.prop('wall',p[0],p[2],0,1.376,7.63)
    m.at(pose(...p,a),()=>garita(m,r))
  }
  for(let i=0;i<141;i++){
    const u=i<83?(r()-.5)*72:33.116+r()*15.367
    const v=i<83?-27.198-r()*14.71:(r()-.5)*50.909
    const [x,y,z]=position(u,v)
    if(city.net.surface(x,z,1.268)||city.collision(x,z,.81))continue
    if(i%8===0)agave(m,x,y-.083,z,.414+r()*.468,r,true)
    else m.ellipsoid(x,y-.05,z,.211+r()*.403,.177+r()*.297,.227+r()*.358,i%5?0x9e8c48:0x736d37,M.grass,5,3)
  }
  // A small interpretation panel beside the path in the game.
  const post=position(39.793,-15.052)
  city.prop('wall',post[0],post[2],0,.446,1.561)
  m.at(pose(...post,a-Math.PI/2),()=>{
    for(const s of [-1,1])m.box(.452*s,.62,0,.063,1.334,.061,dark,M.metal)
    m.box(0,1.255,0,1.528,.833,.063,dark,M.metal)
    sheet(m,0,.91,.041,1.41,.701,0x64654d)
    letters(m,'CASTILLO DEL DIEZMO',[0,1.418,.061],[1,0],1.272,.151,0xfff8ec)
    letters(m,'ANTIGUO POLVORÍN',[0,1.16,.061],[1,0],1.177,.128,0xf2daac)
  })
  for(const [u,v] of [[2.771,-7.2],[11.223,-9.821],[-2.045,10.448]])plant(city,...point(u,v),'palm',11.922+r()*4.076)
  city.entrances.set(59,{...places[59],p:point(30,-23),access:point(47.517,-37.663),face:point(22.903,-21.95),
    pitch:-.096,carAccess:point(21.026,32.507),roadside:[...point(28.91,23.4),-.14]})
  world.attachLandmark(x,z,m,63,685,.321)
}
