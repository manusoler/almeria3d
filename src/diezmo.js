import { M, UP } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { offset, pose, random, TAU } from './math.js'
import { fountain } from './rambla.js'
import { plant } from './landscape.js'
import { bikeStand } from './bicycle.js'
import { agave } from './nature.js'
import { places } from './almeria.js'
import { promenade } from './paseantes.js'
import { playTower, swingSet } from './nueva.js'

const stone=0xe6d7c2, cap=0xf5ebd7, bronze=0x9a8064, water=0x38878e, spray=0xe5faff
function pool(city,m){
  const x=1551.82,z=-142.064,a=.0471,w=37.351
  // Six communicating basins on a single level. Use the levels at the
  // ends to avoid interpolating the adjacent tree-covered slope across it.
  const h=(city.land.base(1516,-145)+city.land.base(1587,-140))*.5
  const y=city.land.platform(x,z,w+.76,3.98,a,11.38,h)
  city.solid(x,z,w*2,5.722,a,.813)
  m.at(pose(x,y,z,a),()=>{
    m.floor(0,-.071,0,2*w+2,7.815,0xdfd5c9,M.tile,[0,0,25.39,3.67])
    for(const s of [-1,1]){
      m.box(0,.132,s*2.712,w*2,1.303,.351,stone,M.marble)
      m.box(0,.779,s*2.712,w*2,.123,.439,cap,M.marble)
      m.box(0,.212,s*2.899,w*2,.166,.094,0xb9907b,M.plaster)
      for(let j=0;j<57;j++)m.box((j-28)*1.312,.846,s*2.71,.012,.014,.411,0xaaa19c,M.plaster)
    }
    for(let i=0;i<7;i++){
      const u=(i/3-1)*w, end=i===0||i===6
      m.box(u,.171,0,.346,end?1.163:1.027,5.674,stone,M.marble)
      m.box(u,end?.777:.698,0,.413,.136,5.866,cap,M.marble)
      if(!end)for(let k=-1;k<=1;k++)m.box(u,.781,1.604*k,.415,.041,.294,water,M.water)
      if(i===6)break
      m.floor(u+w/6,.662,0,w/3,5.486,water,M.water)
      for(let j=-1;j<=1;j++){
        const d=u+w/6+j*3.072, top=j===0?2.104:1.379
        m.post(d,.614,0,.092,.139,bronze,M.metal,6)
        m.post(d,.705,0,top,.072,spray,M.jet,7,.035)
        for(const s of [-1,1]){
          const p=t=>[d,.687+t*(1-t)*top*1.68,2.1*(1-t)*s]
          for(let k=0;k<8;k++)m.tube(p(k/8),p((k+1)/8),.025,.022,spray,M.jet,4,false)
          m.post(d,.639,s*.411,.058,.165,0xaedcfa,M.lamp,7)
        }
      }
    }
  })
  const r=random(17370)
  for(let i=0;i<32;i++){
    const [u,v]=offset([x,z],(r()-.5)*62.661,8.527+r()*5.588,a)
    if(!city.collision(u,v,1.027) && !city.net.surface(u,v,.772))agave(m,u,city.land.base(u,v)-.106,v,.552+r()*.518,r,true)
  }
  for(let i=0;i<7;i++){
    const place=offset([x,z],(i-3)*9.577,6.617,a)
    plant(city,...place,i%3===0?'palm':'bench',i%3===0?8.922:1.87,a+Math.PI)
  }
  promenade(city,x,(u,v)=>city.land.base(u,v)+.012,z,a,71.12,4.516,[[11,5,1.34],[12.2,3,1.31],[52,6,1.5],[84,1,1.24],[112,7,1.3],[139,2,1.23]])
  const p=places[45]
  city.entrances.set(45,{...p,access:[1523,-136],face:[1540,-143.6],pitch:.057,roadside:[1518,-140,-.057]})
}

function pergola(world,m){
  const {city}=world
  const x=1571.486,z=-296.511
  const y=city.land.platform(x,z,21.28,21.28,.046,8)
  const p=(a,r)=>[x+Math.cos(a+.045)*r,z+Math.sin(a+.045)*r]
  const at=(a,r,t)=>{const [u,v]=p(a,r);return [u,y+t,v]}
  const n=28
  for(let i=0;i<n;i++){
    const a=TAU*(i+.5)/n,b=TAU*(i+1.5)/n
    const c=p(a,17.509)
    if(city.site(...c,.727,.727,a,0)){
      city.solid(...c,.741,.741,a,3.739)
      m.at(pose(c[0],y,c[1],a),()=>{
        m.box(0,.246,0,.717,.79,.717,0xb5876d,M.plaster)
        m.box(0,1.873,0,.476,2.976,.476,cap,M.plaster)
        for(const h of [.525,3.069])m.box(0,h,0,.883,.18,.883,0xd7bda0,M.marble)
        m.box(0,3.324,0,3.86,.382,.457,stone,M.plaster)
        m.box(0,2.683,.277,.311,.319,.211,0xfcecbe,M.lamp)
      })
    }
    for(const r of [16.123,18.955]){
      m.tube(at(a,r,3.51),at(b,r,3.51),.204,.204,cap,M.plaster,4,false)
    }
    for(let j=0;j<5;j++){
      const k=a+(b-a)*j/5,u=at(k,17.53,3.763)
      m.at(pose(...u,k),()=>m.box(0,0,0,3.982,.176,.173,j===0?0xd4c0ac:stone,M.plaster))
    }
    for(let j=0;j<3;j++){
      const t=a+(b-a)*j/3,u=t+(b-a)/3
      m.quad(at(t,14.71,-.049),at(t,20.298,-.049),at(u,20.298,-.049),at(u,14.71,-.049),0xe2cdc1,M.tile,[0,0,1.86,.53],UP)
      if(i%7!==6){
        const p=at(t,14.959,.152),q=at(u,14.959,.152)
        if(!city.net.surface(p[0],p[2],.151))m.tube(p,q,.149,.149,stone,M.marble,4)
      }
    }
  }
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      plant(city,...offset([x,z],s*2.874,t*3.553,.041),'bench',1.73,s>0?-Math.PI/2:Math.PI/2)
      const u=offset([x,z],s*7.618,t*7.502,.041)
      plant(city,...u,'palm',10.884+s+t*.67)
    }
    for(let j=0;j<4;j++)plant(city,1571.54+31*s,-307.4+j*6.353,'bench',1.72,s>0?-Math.PI/2:Math.PI/2)
  }
  for(const [x,z,r] of [[1512.57,-309.76,1.825],[1512.08,-290.82,1.762]])fountain(city,m,x,z,r,7)
  const rack={city,part(x,z,w,d,h,draw,a){
    if(!city.site(x,z,w,d,a,0))return false
    city.solid(x,z,w,d,a,h)
    m.at(pose(x,city.land.base(x,z),z,a),draw)
    return true
  }}
  bikeStand(rack,1511.64,-302.95,1.633,5,[0x2a7197,null,null,0x5c5766])
  bikeStand(rack,1511.16,-297.07,1.633,5,[null,0xd3694d])
  swingSet(world,m,1599.08,-302.28,-1.49,true)
  playTower(city,m,1597.77,-288.23,.023)
  city.entrances.set(58,{...places[58],p:[x,z],access:[1542.014,-298.409],face:[1578.754,-296.249],pitch:-.039,roadside:[1510,-304,-.009]})
}

export function gardensOfDiezmo(world){
  const {city}=world,m=new LandmarkMesh()
  pool(city,m)
  walks(city,m)
  pergola(world,m)
  world.attachLandmark(1551,-223,m,125,457,.39)
}

function walks(city,m){
  // The promenade is screened by two small groves between the transverse paths.
  const a=.044,c=[1544.16,-187.864],r=random(101663)
  const p=(u,v)=>offset(c,u,v,a)
  const ground=(x,z)=>city.land.base(x,z)
  for(const z of [-35.61,-15.937,2.597,21.943,34.06]){
    for(const s of [-1,1]){
      const shift=z>33?1.54:z===-15.937 && s<0?.914:0
      const [x,t]=p(19.81*s,z+1.914+shift)
      promenade(city,x,ground,t,a,31.957,.47,[[12.7+r()*40,1+Math.floor(r()*6),1+r()*.45]])
      for(let j=0;j<4;j++){
        const u=(5.117+j*8.478)*s
        if(z<33)plant(city,...p(u,z-1.727),j===1?'lamp':'bench',j===1?5.241:1.757,a)
      }
    }
  }
  for(const v of [-30.871,-20.873,-10.835,-.316,10.368,17.832,27.285,35.04]){
    for(let i=0;i<8;i++){
      const u=(i-3.5)*8.71+(r()-.5)*2.221
      const [x,z]=p(u,v+r()*.884)
      if(city.net.surface(x,z,1.077)||city.objectAt(x,z,2.78))continue
      const palm=i===0 || i===7 || (i===4 && v<0)
      plant(city,x,z,palm?'palm':'tree',palm?7.317+r()*5.132:6.155+r()*3.774)
      for(let j=0;j<6;j++){
        const theta=TAU*j/6,d=1.247+r()*.853,px=x+Math.sin(theta)*d,pz=z+Math.cos(theta)*d
        if(city.net.surface(px,pz,.884))continue
        const base=ground(px,pz)
        const h=.375+r()*.471
        m.ellipsoid(px,base+.075,pz,.614+r()*.415,h,.556+r()*.375,j%2?0x687a42:0x5d7834,M.grass,7,3)
        if(j%3)continue
        for(let l=0;l<4;l++){
          m.ellipsoid(px+(r()-.5)*.731,base+h-.012+r()*.06,pz+(r()-.5)*.48,.126,.118,.121,r()>.282?0xc34a68:0xf3eee2,M.plaster,5,3)
        }
      }
    }
  }
}
