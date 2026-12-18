import { M } from './mesh.js'
import { pose } from './math.js'

// The long east and west elevations are straight. The small bow crosses
// the short span. Daylight enters through both side strips and the ridge.
const chalk=0xe6e5dc,metal=0xa9b8bf,silver=0xd6d9d4,grey=0x788589
const frame=0x344653,cream=0xd6d3c7,liner=0xb0aba2
const crown=x=>19.962-2.226*(x/35.22)**2
const gable=53.53,edge=35.286

function vent(m,x,y,z,n){
  const pitch=1.046,w=pitch*n
  m.box(x,y,z,w,.937,.106,0x353c3e,M.metal)
  for(let i=0;i<=n;i++)m.box(x-w*.5+pitch*i,y,z+.065,.081,.96,.08,cream,M.metal)
  for(let j=0;j<4;j++)m.box(x,y-.446+j*.29,z+.102,w+.134,.051,.157,silver,M.metal)
}
function longSide(m,west,w,d){
  const pitch=d*2/17,base=13.671
  m.box(0,6.369,w-.465,d*2,14.45,.827,liner,M.plaster)
  for(let i=0;i<17;i++){
    const l=-d+pitch*i,r=l+pitch,center=(r+l)/2
    const front=west?Math.abs(center)<20.46:Math.abs(center)<7
    const bottom=front?3.735:-.861
    m.quad([l,bottom,w],[r,bottom,w],[r,base,w],[l,base,w],cream,M.siding,[l,0,r,(base-bottom)/.172])
    m.box(l,6.601,w+.017,.044,14.011,.088,0x8e8f86,M.metal)
    if(front){
      m.box(center,1.774,w-.017,pitch,3.911,.083,west?0x80b6ad:0x346071,M.glass)
      m.box(center,3.694,w+.136,pitch,.185,.446,silver,M.metal)
      m.box(center,.188,w+.051,pitch,.11,.14,grey,M.metal)
      for(let j=0;j<4;j++)m.box(l+j*pitch/4,1.832,w+.068,.073,3.731,.151,chalk,M.metal)
      if(!west || Math.abs(center)<2){
        m.box(center,1.01,w+.164,pitch,.063,.17,chalk,M.metal)
        m.box(center,3.094,w+.14,pitch,.127,.106,grey,M.metal)
      }
    }
    if(!west)continue
    if(Math.abs(center)>21 && Math.abs(center)<48)vent(m,center,1.031,w+.064,6)
    if([1,4,7,9,12,15].includes(i))for(const y of [6.628,11.233])vent(m,center,y,w+.064,6)
    if([5,6,10,11].includes(i))vent(m,center,6.626,w+.062,6)
  }
  m.box(0,base,w-1.397,d*2,.183,3.164,cream,M.metal)
  m.box(0,base-.157,w+.068,d*2,.277,.146,silver,M.metal)
  const glass=edge-.501
  m.box(0,15.731,glass,gable*2,4.087,.097,0x7eaaad,M.glass)
  m.box(0,15.731,glass-.117,gable*2,4.08,.054,0xb0cbcd,M.light)
  for(let i=-26;i<=26;i++){
    const u=i*gable/26
    m.box(u,15.723,glass-.021,.1,4.109,.384,chalk,M.metal)
  }
  for(const s of [-1,1]){
    m.box(s*(d+gable-.66)*.5,15.67,w-1.578,d-gable+1.24,4.292,3.061,silver,M.metal)
    m.box(s*(d+gable-.66)*.5,15.724,w-.005,d-gable+1.23,4.144,.097,liner,M.metal)
    m.box(0,15.7+s*1.126,glass-.246,2*gable,.115,.134,metal,M.metal)
  }
}
function plantDeck(m,d){
  const v=(gable+d)*.5
  m.box(0,17.355,v,69.8,.294,d-gable,grey,M.metal)
  m.box(0,17.521,v,69.66,.116,d-gable-.037,0x656767,M.metal)
  for(const s of [-1,1]){
    m.box(s*22.38,17.81,v,26.761,.28,2.127,0x626664,M.metal)
    for(let i=0;i<8;i++){
      const u=s*(10.23+i*3.296)
      m.box(u,18.066,v,3.034,.718,2.722,0xb7b9b2,M.metal)
      m.box(u,18.232,v-1.305,2.673,.268,.203,frame,M.metal)
      for(const q of [-1,1]){
        m.post(u+.76*q,18.421,v,.08,.644,0x596062,M.metal,10)
        m.post(u+.76*q,18.494,v,.038,.538,0x333e42,M.metal,10)
        m.post(u+.76*q,18.525,v,.058,.125,grey,M.metal,7)
      }
    }
    for(const t of [-1,1])m.box(s*17.54,17.894,v+t*1.908,34.8,.098,.101,silver,M.metal)
    m.box(s*34.965,17.616,v,.261,.821,d-gable,silver,M.metal)
    m.box(s*7.298,17.994,v,3.453,.858,3.932,silver,M.metal)
  }
  m.box(0,17.859,v,4.463,.672,4.942,cream,M.metal)
}
export function palaceRoof(m,w,d){
  const pitch=edge/16
  for(const s of [-1,1]){
    m.at(pose(0,0,0,-s*Math.PI/2),()=>longSide(m,s<0,w,d))
    m.at(pose(0,0,0,s===1?0:Math.PI),()=>plantDeck(m,d))
    // Gable walls close up to the arch without projecting over the strip
    // of ventilation equipment which separates the roof and the façade.
    const z=s*(gable-.18)
    for(let j=0;j<16;j++){
      const l=pitch*j,r=l+pitch
      for(const f of [-1,1]){
        m.quad([l*f,15.91,z],[r*f,15.91,z],[r*f,crown(r),z],[l*f,crown(l),z],silver,M.metal)
      }
    }
    m.box(s*edge,17.812,0,.24,.461,gable*2+.199,grey,M.metal)
    m.box(s*(edge+.066),18.073,0,.557,.144,gable*2+.285,chalk,M.metal)
  }
  const p=(u,v,dy=0)=>[u,crown(u)+dy,v]
  for(let i=-16;i<16;i++){
    const l=i*pitch,r=l+pitch,glass=i===-1 || i===0
    const paint=glass?0xb7cfcb:i%4?0xdbd9d0:0xd9d8d1
    m.quad(p(l,gable,.261),p(r,gable,.261),p(r,-gable,.261),p(l,-gable,.261),paint,glass?M.glass:M.metal)
    m.quad(p(l,-gable),p(r,-gable),p(r,gable),p(l,gable),glass?0xe8faff:0xb8b8b2,glass?M.light:M.metal)
    if(i!==-16){
      m.box(l,crown(l)+.286,0,.066,.103,gable*2,Math.abs(i)<=1?metal:0xc2c3bd,M.metal)
      m.box(l,crown(l)-.029,0,.084,.093,gable*2,0x869295,M.metal)
    }
    for(const s of [-1,1])m.quad(p(l,s*gable),p(r,s*gable),p(r,s*gable,.261),p(l,s*gable,.261),grey,M.metal)
  }
  for(let i=-24;i<=24;i++){
    const v=i*gable/24
    m.box(0,20.233,v,pitch*2,.098,.067,silver,M.metal)
    m.box(0,19.92,v,pitch*2,.083,.086,grey,M.metal)
  }
}

// Square-on-square, offset space frame. Opposing diagonals meet at
// the centres of the upper squares and support a lower grid of ties.
export function spaceFrame(m){
  const grid=(i,j,low=0)=>{
    const x=(i+low*.5)*edge/8
    return [x,crown(x)-.306-low*2.559,(j+low*.5)*gable/12]
  }
  const beam=(a,b,r=.062,c=metal)=>m.tube(a,b,r,r,c,M.metal,5,false)
  for(let i=-8;i<=8;i++)for(let j=-12;j<=12;j++){
    const p=grid(i,j)
    if(i<8)beam(p,grid(i+1,j),.081,silver)
    if(j<12)beam(p,grid(i,j+1),.093,metal)
    if(i===8 || j===12)continue
    const v=grid(i,j,1)
    if(i<7)beam(v,grid(i+1,j,1),.096,silver)
    if(j<11)beam(v,grid(i,j+1,1),.082,silver)
    for(const a of [0,1])for(const b of [0,1])beam(v,grid(i+a,j+b),.048,metal)
    if(Math.abs(i+.5)===7.5 && !(j%2))beam(v,[Math.sign(i)*34.31,13.07,v[2]],.165,grey)
  }
  for(const s of [-1,1]){
    for(const i of [1,4,6]){
      const x=s*edge/8*(i+.5),y=crown(x)-3.157
      for(const f of [-1,1])m.box(x+.298*f,y,0,.088,.137,2*gable-4,grey,M.metal)
      for(let j=-10;j<=9;j++){
        const v=(j+.5)*gable/12
        if(!((j+10)%4))m.box(x,y-.162,v,.902,.273,.674,0x596069,M.metal)
        m.box(x,y-.317,v,.447,.174,2.093,frame,M.metal)
        for(const f of [-1,1])m.box(x+.125*f,y-.412,v,.128,.088,1.992,0xf7fbf9,M.light)
      }
    }
    const v=s*48.921
    m.box(0,10.775,v+.32*s,8.447,4.421,.289,frame,M.metal)
    for(const x of [-4.071,4.071]){
      beam([x,12.729,v],[x,17.119,v],.071,grey)
      m.box(x,10.87,v,.478,3.966,.242,frame,M.metal)
    }
  }
}
