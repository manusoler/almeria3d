import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { offset, pose, TAU } from './math.js'

const iron=0x744b3f,stone=0xbcb099,grey=0x979994
function lattice(m,w,y,h,z,n,r,paint,double=false){
  for(const height of [y,y+h])m.box(0,height,z,w,.066,.059,paint,M.metal)
  for(let i=0;i<n;i++){
    const u=w*(i/n-.5),v=w*((i+1)/n-.5)
    m.tube([u,y,z],[v,y+h,z],r,r,paint,M.metal,4,false)
    m.tube([u,y+h,z],[v,y,z],r,r,paint,M.metal,4,false)
    if(double)m.post(u,y,z,h,.028,paint,M.metal,5)
  }
}
function shade(city,m,x,z,y,i){
  const a=-1.477+i*.275,depth=16.78,w=4.656
  m.at(pose(x,y,z,a),()=>{
    for(const v of [15.614,18.42]){
      m.box(0,.132,v,w+.15,.245,.21,stone,M.ashlar)
      m.box(0,3.126,v,w+.16,.162,.188,iron,M.metal)
      m.box(-w/2,1.52,v,.136,3.124,.142,iron,M.metal)
      if(i===15 || i===22)m.box(w/2,1.52,v,.136,3.124,.142,iron,M.metal)
    }
    for(let k=0;k<14;k++)m.box((k-6.5)*.331,3.29,17.04,.146,.152,3.55,0x966b4b,M.iroko)
  })
  for(const v of [15.614,18.42])city.solid(...offset([x,z],0,v,a),w,.204,a,.252)
  if(i%2===0)city.prop('bench',...offset([x,z],0,depth,a),a,.549)
}
export function bandstand(world){
  const {city}=world,m=new LandmarkMesh(),x=3021.63,z=1659.76,y=city.land.base(x,z),r=6.159
  const side=r*Math.sqrt(3)/2,step=TAU/6,deck=1.31
  const point=(i,h)=>[Math.sin(i*step)*r,h,Math.cos(i*step)*r]
  const stoneFoot=[]
  m.at(pose(x,y,z),()=>{
    m.post(0,-.238,0,.259,18.79,0xbcafa2,M.paving,52)
    for(let i=0;i<6;i++){
      const a=-(i+.5)*step
      const u=point(i,deck),v=point(i+1,deck)
      stoneFoot.push([u[0],u[2]])
      m.tri(u,v,[0,deck,0],0xd4c9b9,M.ashlar)
      m.tri(point(i,6.854),point(i+1,6.854),[0,8.48,0],0xab694b,M.iroko)
      m.tri(point(i+1,6.72),point(i,6.72),[0,8.26,0],0x8e6248,M.iroko)
      m.tube(point(i,6.68),[0,8.08,0],.092,.092,iron,M.metal,6)
      const [px,pz]=offset([x,z],r/2,side,a)
      city.solid(px,pz,.213,.213,a,6.91)
      m.at(pose(0,0,0,a),()=>{
        m.box(0,.534,side-.256,r,.649*2,.546,stone,M.ashlar)
        m.box(0,1.254,side-.16,r+.183,.128,.537,0xc9beae,M.plaster)
        m.box(r/2,3.966,side,.127,5.75,.129,iron,M.metal)
        m.box(0,6.778,side,r,.098,.141,iron,M.metal)
        lattice(m,r,6.273,.462,side,14,.026,iron)
        const guard=(center,w)=>{
          m.at(pose(center,0,0),()=>{
            for(const h of [1.341,1.925])lattice(m,w,h,.585,side,Math.round(w/.612),.023,grey,true)
          })
          city.solid(...offset([x,z],center,side,a),w,.117,a,2.52)
        }
        if(i!==0){guard(0,r);return}
        for(const s of [-1,1]){
          guard(s*(r*.25+.676),r*.5-1.355)
          m.tube([s*1.295,2.514,side],[s*1.295,1.168,side+2.768],.043,.043,grey,M.metal)
          for(let k=0;k<5;k++)m.post(s*1.295,deck*(1-k/4),side+k*.682,1.213,.041,grey,M.metal)
          city.solid(...offset([x,z],s*1.295,side+1.32,a),.127,2.768,a,2.41)
        }
        for(let k=0;k<8;k++){
          const v=side+.17+k*.342,h=(8-k)*deck/8
          m.box(0,h/2,v,2.576,h,.345,stone,M.ashlar)
          m.box(0,h-.021,v,2.62,.056,.346,0xe9dfd0,M.plaster)
          city.addStep(...offset([x,z],0,v,a),2.581,.354,a,y+h)
        }
      })
    }
    m.polygon(stoneFoot,deck-.005,stone,M.plaster)
    m.post(0,7.33,0,.84,.036,iron,M.metal)
    m.ellipsoid(0,7.21,0,.392,.182,.392,0xffefc6,M.lamp)
  })
  const within=(u,v)=>Math.max(Math.abs(u),.5*Math.abs(u)+.866025*Math.abs(v))<=side+.047
  city.addStep(x,z,11,12.746,0,y+deck,(u,v)=>within(u,v)?0:null)
  for(let i=0;i<6;i++)if(i!==0){
    const a=-(i+.5)*step
    city.solid(...offset([x,z],0,side-.1,a),r+.052,.273,a,deck)
  }
  for(const i of [14,15,19,20,21,22])shade(city,m,x,z,y,i)
  for(const [u,v] of [[-.83,10.36],[5.41,12.18],[9.32,9.7],[13.46,6.02],[-9.57,9.74],[-13.06,5.12]]){
    const pos=[x+u,z+v]
    if(!city.collision(...pos,.79)&&!city.net.surface(...pos,.874))city.prop('bench',...pos,Math.atan2(-u,v),.52)
  }
  world.attachLandmark(x,z,m,26,504,.11)
}
