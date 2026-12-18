import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { pose, offset } from './math.js'
import { fitMesh } from './architecture.js'
import { fitPlot, entrance } from './plots.js'
import { roofStructure, sportsFloor } from './courts.js'
import { palaceRoof, spaceFrame } from './palacio-cubierta.js'
import { palaceCourt } from './palacio-grada.js'
import { arena } from './sports-plan.js'

const cement=0xcebfb1,metal=0xa9b8bf,silver=0xd6d9d4,grey=0x788589
const frame=0x39464d,window=0x285264,red=0xc51f25,ivory=0xfff9eb,marine=0x105578
const w=55.5,d=38.5,eave=16.48,rise=4.18
function panel(m,a,b,base,top,colour,kind=M.metal){
  m.quad([a[0],base,a[1]],[b[0],base,b[1]],[b[0],top,b[1]],[a[0],top,a[1]],colour,kind)
}
function front(m,main,w=55.5,d=38.5){
  if(w<40)return palaceFront(m,main,w,d)
  // The concrete plinth recedes under a band of curved, horizontal louvres.
  const bow=x=>d+.64+2.18*(1-(x/w)**2)
  const count=26
  for(let i=0;i<count;i++){
    const l=w*(i*2/count-1),r=l+2*w/count
    const a=bow(l),b=bow(r)
    panel(m,[l,a],[r,b],5.97,eave,0x899190)
    for(let j=0;j<25;j++){
      const y=6.105+j*.412
      const al=j%2?0xd4d8d1:0xc2c9c6
      panel(m,[l,a+.187],[r,b+.187],y,y+.304,al)
      m.quad([l,y,a+.187],[r,y,b+.187],[r,y-.087,b],[l,y-.087,a],0x707b7f,M.metal)
    }
    m.quad([l,5.974,d-.261],[r,5.974,d-.261],[r,5.974,b],[l,5.974,a],0x635f59,M.metal)
    m.quad([l,eave,d-.19],[l,eave,a+.21],[r,eave,b+.21],[r,eave,d-.19],silver,M.metal)
    if(i>0)m.box(l,11.31,a+.2,.052,10.48,.101,grey,M.metal)
  }
  for(const s of [-1,1]) {
    const n=8
    for(let i=0;i<n;i++){
      const x=s*(23.5+i*4.249)
      m.box(x,2.52,d-.621,4.27,7.35,1.02,i%2?0xd7d0c4:0xd9d4c7,M.plaster)
      m.box(x+2.03*s,2.652,d-.082,.04,6.17,.085,0x968a82,M.metal)
      m.box(x,4.393,d-.042,3.825,1.176,.192,window,M.glass)
      m.box(x,4.921,d+.166,4.19,.084,.625,silver,M.metal)
    }
    for(const i of [25.64,42.57]){
      m.box(i*s,1.576,d-.074,3.7,3.32,.21,frame,M.metal)
      for(const j of [-1,1])m.box(i*s+j*.856,1.5,d+.077,1.622,2.96,.21,0x5d6b73,M.metal)
      m.box(i*s,3.419,d+.289,4.138,.234,1.13,silver,M.metal)
    }
    const l=2.486,r=21.605
    m.box((l+r)*s*.5,1.627,d-.42,r-l,3.477,.17,0x1e3640,M.glass)
    for(let i=0;i<13;i++){
      const u=(l+(i+.5)*(r-l)/13)*s
      m.box(u,1.563,d-.294,1.34,2.976,.105,i<6?0x345962:window,M.glass)
      if(i<6){
        m.box(u,.974,d-.207,1.387,.074,.098,silver,M.metal)
        m.box(u+s*(i%2?.546:-.546),1.33,d-.126,.039,.423,.038,ivory,M.metal)
        m.box(u,1.488,d-.209,1.387,.095,.053,ivory)
      }
    }
    m.box(11.994*s,3.378,d-.261,19.24,.235,.284,frame,M.metal)
    m.box(13.811*s,3.167,d+.154,.631,6.315,.736,cement,M.plaster)
    m.box(2.47*s,3.165,d+.073,.467,6.37,.664,metal,M.metal)
    m.box(8.13*s,3.454,d+.073,10.18,.582,.354,marine,M.metal)
    letters(m,s>0?'SECTORES  C · D':'SECTORES  A · B',[8.13*s,3.443,d+.269],[1,0],9.04,.654)
    m.box(s*20.611,3.036,d+.18,1.441,6.22,.701,cement,M.plaster)
    m.box(s*20.611,2.328,d+.556,1.3,3.778,.146,marine,M.metal)
    letters(m,s>0?'03':'01',[20.611*s,3.299,d+.652],[1,0],1.241,1.258)
  }
  m.box(0,4.893,d-.357,43.13,3.115,.191,window,M.glass)
  for(let i=-13;i<=13;i++)m.box(i*1.613,4.856,d-.248,.066,2.882,.134,metal,M.metal)
  m.box(0,4.005,d+1.611,39.722,.2,4.41,frame,M.metal)
  m.box(0,4.012,d+3.831,39.74,.307,.277,metal,M.metal)
  for(const s of [-1,1])for(let i=1;i<=5;i++){
    m.box(s*i*3.283,3.889,d+2.51,2.17,.036,.306,ivory,M.light)
    m.tube([s*i*3.283,6,d+1.44],[s*i*3.283,4.132,d+3.58],.031,.031,metal,M.metal,6,false)
  }
  m.box(0,3.38,d+.042,4.519,.778,.452,red,M.metal)
  letters(m,'PALACIO',[0,3.37,d+.284],[1,0],4.24,.816)
  if(main){
    // Separate mounted glyphs follow the bow of the metal façade.
    const name='PALACIO DE LOS JUEGOS MEDITERRÁNEOS'
    for(let i=0;i<name.length;i++){
      const x=(i-(name.length-1)/2)*1.653
      const y=11.36,z=bow(x)+.428
      letters(m,name[i],[x+.047,y-.063,z-.072],[1,0],1.87,3.13,0x612c2a)
      letters(m,name[i],[x,y,z],[1,0],1.87,3.13,red)
    }
  }else letters(m,'ALMERÍA',[0,11.83,bow(0)+.322],[1,0],21.5,4.624,red)
}

function cover(m,w=55.5,d=38.5){
  if(w<40){
    palaceRoof(m,w,d)
    palaceFront(m,true,w,d)
    m.at(pose(0,0,0,Math.PI),()=>palaceFront(m,false,w,d))
    return
  }
  for(const s of [-1,1]){
    m.at(pose(0,0,0,s===1?0:Math.PI),()=>front(m,s===1,w,d))
    m.box(s*(w-.384),3.315,0,.853,8.36,2*d,0xdedbd2,M.plaster)
    m.box(s*(w-.046),10.933,0,.44,8.532,d*2,0x829598,M.metal)
    const n=Math.round(d*2/5.49)
    for(let i=0;i<n;i++){
      const z=((i+.5)*2/n-1)*d
      m.box(s*(w+.203),4.827,z,.147,1.816,5.276,window,M.glass)
      m.box(s*(w+.278),10.373,z,.187,6.072,5.33,0x376073,M.glass)
      m.box(s*(w+.384),9.364,z-2.723,.473,13.43,.321,grey,M.metal)
    }
    for(let k=0;k<19;k++)m.box(s*(w+.473),7.51+k*.432,0,.449,.122,2*d+.35,0xc0c6c1,M.metal)
    m.box(s*(w+.011),14.889,0,.146,3.411,d*2+1.653,0xd2d4d1,M.plaster)
    for(const q of [-1,1]){
      m.box(s*(w-1.6),7.635,q*(d-.9),3.33,17.87,2.4,silver,M.plaster)
    }
  }
  const edge=w+.595
  const p=(j,s,dy=0)=>[s*edge,eave+rise*(1-(j/19)**2)+dy,d*j/19]
  for(let j=-19;j<19;j++){
    m.quad(p(j,-1),p(j+1,-1),p(j+1,1),p(j,1),j%9===4?0xd5e6e7:silver,j%9===4?M.light:M.metal)
    m.quad(p(j,-1,.159),p(j+1,-1,.159),p(j+1,1,.159),p(j,1,.159),0xf0f0ec,M.metal)
    for(let s of [-1,1]){
      const a=p(j,s),b=p(j+1,s)
      m.quad([edge*s,eave-.738,a[2]],[edge*s,eave-.738,b[2]],b,a,metal,M.metal)
      m.tube(a,b,.277,.277,grey,M.metal,6,false)
    }
  }
}
function ring(m){
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      m.box(t*28.277,10.03,s*(d-.512),54.23,11.96,.632,0xd8d6cb,M.plaster)
      m.box(t*27.71,7.647,s*(d-1.233),55.41,.303,2.493,grey,M.metal)
      m.box(t*30.736,3.214,s*(d-5.984),46.67,6.71,.395,0xdeddd5,M.plaster)
      for(let j=0;j<6;j++){
        m.box(t*(11+j*7),1.82,s*(d-5.72),4,3.844,.225,0x607583,M.metal)
      }
    }
    m.box(0,5.79,s*(d-5.974),14.89,3.16,.41,0x7d8f97,M.metal)
    m.box(0,7.66,s*(d-3.68),108,.24,7.33,0xd6d5ca,M.plaster)
    for(let i=-7;i<=7;i++)m.box(6.46*i,6.417,s*(d-3.524),3.73,.14,.395,ivory,M.light)
    m.box(0,9.44,s*(d-1.263),102,2.04,.158,marine,M.metal)
    letters(m,'PALACIO DE LOS JUEGOS MEDITERRÁNEOS',[0,9.472,s*(d-1.171)-s*.244],[-s,0],55,2.25)
  }
}
export function palace(world) {
  if(world.city.survey)return palaceSite(world)
  const {city}=world,site=fitPlot(city,arena[0],arena[1],w*2,d*2,arena[2],/palacio|pabell.n|juegos mediterr/i)
  if(!site)return
  entrance(city,37,arena,site)
  const [x,z,s,a]=site, y=city.land.platform(x,z,w*s+1,d*s+1,a,13)
  const outer=new LandmarkMesh(),inside=new LandmarkMesh()
  city.courts.push({id:37,kind:'volley',x,z,yaw:a,s,w:25.5,d:17})
  city.halls.push({name:'Palacio de los Juegos Mediterráneos',x,z,y,w:w*s,d:d*s,h:(rise+eave)*s,cos:Math.cos(a),sin:Math.sin(a),floor:.014,arena:true})
  const wall=(u,v,W,D,h)=>{
    const p=offset([x,z],u*s,v*s,a)
    city.solid(...p,W*s,D*s,a,h*s)
  }
  const body=pose(x,y,z,a)
  outer.at(body,()=>cover(outer))
  inside.at(body,()=>{
    roofStructure(inside,w,d,eave,rise)
    ring(inside)
    sportsFloor(inside,wall)
  })
  for(const dir of [-1,1]){
    wall(dir*(w-.324),0,1.35,d*2,17)
    for(const side of [-1,1]){
      wall(dir*(w*.5+1.097),side*(d-.411),w-2.258,1.345,eave)
      wall(dir*30.736,side*(d-5.984),46.67,.43,6.71)
    }
  }
  fitMesh(outer,x,y,z,s)
  fitMesh(inside,x,y,z,s)
  world.attachLandmark(x,z,outer,74,1140,.563)
  world.attachLandmark(x,z,inside,69,75,0,false)
}

// The entrance faces the south-east forecourt. The measured long axis
// runs through its centre towards the AL-12. The internal playing surface
// keeps its regulation size and rotates with the grandstands.
function palaceSite(world){
  const city=world.city,x=2272.14,z=168.69,a=-.3683
  const w=37.95,d=58.6
  const y=city.land.platform(x,z,w+.45,d+2.01,a,11.1)
  const p=(u,v)=>offset([x,z],u,v,a)
  const wall=(u,v,W,D,h)=>city.solid(...p(u,v),W,D,a,h)
  entrance(city,37,arena,[x,z,1,a])
  const entry=city.entrances.get(37)
  Object.assign(entry,{access:p(0,89.07),face:p(0,d),carAccess:p(.45,123.4),pitch:-.132,
    roadside:[...p(0,d+1.23),-.092]})
  city.courts.push({id:37,kind:'volley',x,z,yaw:a+Math.PI*.5,s:1,w:25.5,d:17})
  city.halls.push({name:entry.name,x,z,y,w,d,skylight:true,h:rise+eave,cos:Math.cos(a),sin:Math.sin(a),floor:.014,arena:true})
  const shell=new LandmarkMesh(),stands=new LandmarkMesh()
  shell.at(pose(x,y,z,a),()=>cover(shell,w,d))
  stands.at(pose(x,y,z,a),()=>{
    spaceFrame(stands)
    palaceCourt({m:stands,city,p,y,a,wall})
    for(const s of [-1,1]){
      wall(s*(w-.315),0,1.08,d*2,16.9)
      stands.box(s*(w-.91),6.133,0,.21,14.611,d*2,0xd8d8d1,M.plaster)
      for(const t of [-1,1]){
        wall(t*(w+2.213)*.5,s*(d-.49),w-2.213,1.235,16.5)
        wall(t*21.51,s*(d-7.632),30.25,.284,8.29)
        stands.box(t*21.51,4.031,s*(d-7.632),30.25,8.34,.283,0xccc6b8,M.plaster)
        for(let i=0;i<5;i++){
          const u=t*(9.6+i*5.31)
          stands.box(u,1.652,s*(d-7.79),3.466,3.37,.244,0x586c77,M.metal)
          stands.box(u,3.661,s*(d-7.78),1.2,.39,.273,0x80e1ad,M.lamp)
        }
      }
      stands.box(0,8.115,s*(d-4.1),w*2,.21,8.2,0xd7d5ce,M.plaster)
      stands.box(0,12.049,s*(d-1.024),w*2,8.927,.461,0xd0cec1,M.plaster)
      stands.box(0,5.989,s*(d-7.678),13.11,4.15,.269,marine,M.metal)
      letters(stands,'ALMERÍA',[0,5.98,s*(d-7.829)],[-s,0],9.3,1.716)
      for(let j=-5;j<=5;j++)stands.box(5.89*j,7.88,s*(d-4.143),3.53,.152,.589,ivory,M.light)
    }
  })
  world.attachLandmark(x,z,shell,76,1140,.563)
  world.attachLandmark(x,z,stands,73,81,0,false)
}

function palaceFront(m,main,w,d){
  // Closely spaced aluminium blades sit just in front of recessed dark
  // strips. Keep the concrete jambs and the upper parapet as separate solids.
  const ivory=0xe6e4db,louvre=0xd6d3c7
  const bow=x=>d+.37+1.32*(1-(x/w)**2)
  const slots=[1.11,3.31,7.69,11.94,15.92,20.02,24.09,28.27,32.62,36.57]
  for(const s of [-1,1]){
    for(let i=0;i<9;i++){
      const l=slots[i],r=slots[i+1],u=s*(l+r)/2
      if(i<4){
        m.box(u,2.218,d-.602,r-l-.075,4.594,.196,window,M.glass)
        m.box(u,4.171,d-.452,r-l,.348,.144,frame,M.metal)
        for(let j=0;j<4;j++)m.box((l+(j+.5)*(r-l)/4)*s,1.988,d-.473,.063,4.021,.312,silver,M.metal)
        m.box(u,1.035,d-.366,r-l,.077,.089,silver,M.metal)
      }else{
        m.box(u,2.21,d-.56,r-l+.064,4.91,.934,louvre,M.plaster)
        const a=u-(r-l)/2,b=u+(r-l)/2
        m.quad([a,-.54,d],[b,-.54,d],[b,4.709,d],[a,4.709,d],louvre,M.siding,[a,0,b,30.52])
        if(i===6 || i===8){
          m.box(u,3.896,d+.039,r-l-.066,.667,.128,window,M.glass)
          for(let k=0;k<3;k++)m.box(u,3.66+k*.22,d+.112,r-l,.042,.148,silver,M.metal)
        }
      }
    }
    for(const u of [2.251,7.712,15.806,36.85]){
      m.box(s*u,2.369,d-.236,.717,4.882,1.065,ivory,M.plaster)
      m.box(s*u,4.42,d+.079,1.08,.219,.973,silver,M.metal)
    }
    m.box(s*21.557,4.904,d+1.142,8.6,.416,.893,louvre,M.metal)
    m.box(s*19.916,9.247,d+1.368,4.588,.925,.096,0x897864,M.metal)
    for(let i=0;i<3;i++)m.box(s*19.916,8.965+i*.25,d+1.429,4.673,.034,.15,ivory,M.metal)
  }
  m.box(0,4.583,d+.551,32.81,.178,2.975,0x555a59,M.metal)
  m.box(0,4.591,d+2.019,32.91,.248,.197,ivory,M.metal)
  m.box(0,3.961,d+.183,4.41,1.18,.676,frame,M.metal)
  for(let i=-5;i<=5;i++)m.box(i*2.821,4.466,d+1.124,1.39,.039,.334,0xfff2d5,M.lamp)
  for(let i=0;i<24;i++){
    const l=w*(i/12-1),r=l+w/12,u=(l+r)*.5
    const a=bow(l),b=bow(r)
    m.quad([l,4.674,a+.088],[r,4.674,b+.088],[r,eave,b+.088],[l,eave,a+.088],louvre,M.siding,[l,0,r,(eave-4.674)/.172])
    const h=eave+1.285+(1-(u/w)**2)*1.945
    m.quad([l,eave-.047,d-.082],[r,eave-.047,d-.082],[r,h,d-.082],[l,h,d-.082],0xb2b9ba,M.siding,[l,-h/.157,r,-(eave-.047)/.157])
    m.quad([l,4.682,d-.427],[r,4.682,d-.427],[r,4.682,b+.098],[l,4.682,a+.098],0x575955,M.metal)
    m.quad([l,eave,d-.24],[l,eave,a+.184],[r,eave,b+.184],[r,eave,d-.24],ivory,M.metal)
    m.quad([l,h,d-.067],[r,h,d-.067],[r,h,d-.653],[l,h,d-.653],silver,M.metal)
    for(const j of [7.03,11.38])if(i===2 || i===3 || i===20 || i===21){
      panel(m,[l,a+.167],[r,b+.167],j,j+.793,0x454947)
      for(let k=0;k<3;k++){
        panel(m,[l,a+.211],[r,b+.211],j+.233+ k*.224,j+.298+k*.224,ivory)
        const t=k/3
        m.box(l+(r-l)*t,j+.369,a+(b-a)*t+.18,.115,.85,.138,louvre,M.metal)
      }
    }
    if(i>0)m.box(l,10.504,a+.121,.046,11.614,.108,0x858681,M.metal)
  }
  for(const s of [-1,1]){
    m.box(4.187*s,18.026,d+.08,1.633,1.763,.331,ivory,M.metal)
    m.ellipsoid(4.187*s,18.02,d+.268,.657,.67,.092,s<0?0xdb772b:0xc72861,M.metal,10,5)
    m.box(4.187*s,18.009,d+.364,1.232,.196,.053,ivory,M.plaster)
  }
  const name=main?'PALACIO DE LOS JUEGOS MEDITERRÁNEOS':'ALMERÍA'
  for(let i=0;i<name.length;i++){
    const x=(i-(name.length-1)/2)*(main?.98:1.55)
    const y=6.131,z=bow(x)+.377
    letters(m,name[i],[x+.069,y-.056,z-.139],[1,0],main?1.14:1.88,1.84,0x632d21)
    letters(m,name[i],[x,y,z],[1,0],main?1.14:1.88,1.84,0xc3572f)
  }
  m.box(0,4.942,d+1.854,10.532,.769,.243,0x16568c,M.metal)
  letters(m,main?'ACCESO PRINCIPAL':'ACCESO NORTE',[0,4.958,d+2.002],[1,0],9.57,.807,ivory)
}
