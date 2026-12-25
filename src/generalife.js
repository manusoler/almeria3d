import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { pose, random, seedAt } from './math.js'
import { forecourt } from './forecourt.js'
import { prism, frontage } from './facade.js'
import { letters } from './lettering.js'
import { shop, portal } from './tiendas.js'
import { compressor, coolingShade, diamondRail, panel, windowFrame } from './viviendas.js'
import { generalifeOrigin, passage } from './generalife-plan.js'
import { places } from './almeria.js'
import { promenade } from './paseantes.js'

const brick=0xac6454, buff=0xeedebe, white=0xf5eddf, iron=0x5c514b, red=0x993030
const baseHeight=3.593,step=3.023
const depth=27.397
const label=(m,t,u,y,v,w,h,c=white)=>letters(m,t,[u,y,v],[1,0],w,h,c)
function panelBrick(m,u,y,v,w,h,paint=brick){
  panel(m,u,y,v,w,h,paint,M.buffBrick,[0,0,w/3.771,h/3.771],[.846,.846,.924,.924])
}

// A protruding column of windows with cream limestone bands, in pairs
// between the living rooms. The lintels and ledges continue over the brick.
function bay(m,fine,u,bottom,width,count,seed){
  const high=bottom+count*step,stud=.23
  m.box(u,(bottom+high)/2,-.323,width,high-bottom,1.083,brick,M.buffBrick)
  panelBrick(m,u,bottom,.224,width,high-bottom)
  for(const s of [-1,1]){
    const x=u+s*(width*.5-.146)
    m.box(x,(bottom+high)/2,.242,stud,high-bottom,.145,buff,M.marble)
    for(const y of [bottom+.41,high-.35]){
      panel(m,x,y-.107,.318,.568,.22,buff,M.marble)
    }
  }
  for(const y of [bottom+.183,high-.126])m.box(u,y,.275,width,.291,.19,buff,M.marble)
  m.box(u,high+.075,.084,width+.146,.172,.661,white,M.marble)
  for(let i=0;i<count;i++){
    const y=bottom+.863+i*step
    windowFrame(m,u,y,.239,Math.min(width*.51,1.418),1.378,seed+i*17)
    if(i===count-1 || seed%4===i){
      panel(fine,u,y-.201,.263,width*.63,.164,buff,M.marble)
    }
  }
}

// Glazed corner of a loggia. Vary roller shutters, railings and
// air-conditioners independently of the vertical stack.
function flat(m,fine,r,u,y,width,mirror,level){
  const large=u-mirror*width*.098,small=u+mirror*(width*.5-.738)
  const span=width*.428,seed=Math.floor(r()*672518)
  windowFrame(m,large,y+.905,-.475,span,1.289,seed)
  m.box(large,y+.618,-.434,span*.812,.314,.087,buff,M.marble)
  const porch=width>5.749
  if(porch){
    windowFrame(m,small,y+.138,-.471,1.126,2.117,seed+21)
    m.box(small,y+.085,-.219,1.558,.157,.948,buff,M.marble)
    diamondRail(fine,small,y+.164,.244,1.473,.827)
    for(const s of [-1,1]){
      const x=small+s*.725
      m.box(x,y+.614,-.143,.047,.048,.813,white,M.metal)
      m.box(x,y+.984,-.143,.047,.051,.813,white,M.metal)
    }
    if(seed%8===0){
      windowFrame(m,small,y+.994,.196,1.296,1.808,seed+17,false)
      for(const s of [-1,1])m.box(small+.69*s,y+1.952,-.075,.062,1.909,.765,white,M.metal)
    }
  }else windowFrame(m,small,y+.877,-.478,.837,1.288,seed+31)
  if(seed%4===0)compressor(fine,large+mirror*(span/2+.577),y+1.305,-.478,seed)
  if(seed%13===0 || level===5 && seed%8===0)
    coolingShade(fine,large,y+2.357,-.309,span+.324,seed%2?0xd4bf94:0xdcdbca,.926)
}

function flats(m,g,start,end,bottom,seed,count=6){
  const w=end-start,mid=(start+end)/2,high=step*count,r=random(seed)
  panelBrick(m,mid,bottom,-.539,w,high)
  const side=Math.min(2.94,w*.1518),unit=(w-2*side)/2
  for(const s of [-1,1]){
    bay(m,g,mid+s*(w-side)/2,bottom,side,count,seed+(s+1)*81)
    const u=mid+s*unit/2
    for(let i=0;i<count;i++)flat(m,g,r,u,bottom+step*i,unit,-s,i)
    m.box(u,bottom+.062,-.201,unit,.153,.844,brick,M.buffBrick)
    m.box(u,bottom+high-.041,-.207,unit,.185,.891,buff,M.marble)
    if(seed%3===0)m.box(u,bottom+high+.137,-.277,unit,.191,.574,0x765844,M.metal)
  }
  m.box(mid,bottom+high*.5,-.288,.362,high,.613,brick,M.buffBrick)
  panel(m,mid,bottom,.03,.184,high,buff,M.plaster)
}

// Rear elevations frame the park. Keep the bands of bay windows visible
// from the colonnade below even when the street side is occluded.
function back(m,w,y,seed,levels=6){
  const n=Math.max(2,Math.round(w/3.661)),pitch=w/n
  for(let k=0;k<n;k++){
    const u=pitch*(k+.5)-w*.5
    for(let j=0;j<levels;j++){
      const d=j*step+y+.88,h=1.327
      windowFrame(m,u,d,.025,Math.min(2.41,pitch*.583),h,seed+317*j+59*k)
      if(k%3===1 && j%2===1){
        panel(m,u,d-.28,.057,pitch*.528,.191,buff,M.marble)
      }
    }
    if(k%3===2)m.box(u-pitch/2,y+step*levels/2,.016,.196,levels*step,.191,buff,M.plaster)
  }
}
// The central row alternates open light wells and stair enclosures.
// Three of the patios straddle the join between adjoining levels.
const wells=[15.416,33.846,52.331,70.785,89.306,107.694,126.234,145.875]
const courtRear=-16.798,courtFront=-10.264
function rim(m,x,z,w,d,y){
  m.box(x,y+.338,z,w,.662,d,buff,M.plaster,false)
  m.box(x,y+.693,z,w+.036,.074,d+.041,white,M.marble,false)
}
function lightwell(m,u,y,bottom){
  const half=3.63,span=courtFront-courtRear
  m.floor(u,bottom+.379,(courtFront+courtRear)/2,half*2,span,0x423e37,M.stone)
  for(const s of [-1,1]){
    const v=s>0?courtFront:courtRear
    m.at(pose(u,0,v,s>0?Math.PI:0),()=>{
      panel(m,0,bottom,.01,half*2+.002,y-bottom,0xba9c81,M.plaster,[0,0,1.714,5.044])
      for(let j=0;j<7;j++){
        for(const x of [-1.731,1.831]){
          panel(m,x,bottom+1.178+step*j,.023,1.282,1.345,0x3f5154,M.window)
          m.box(x,bottom+1.144+step*j,.026,1.476,.127,.234,buff,M.plaster)
        }
      }
    })
    m.box(u+s*half,(y+bottom)/2,(courtRear+courtFront)/2,.083,y-bottom,span,0xc0ad95,M.plaster,false)
    rim(m,u+s*half,(courtRear+courtFront)/2,.176,span,y)
    rim(m,u,v,half*2+.165,.179,y)
  }
}
function roof(m,l,r,bottom,i,profile){
  const hi=bottom+step*6,w=r-l,u=(l+r)/2,end=hi+3.118
  const rear=i===0?-30.806:-24.416
  const last=i===3?r-3.441:r
  const outline=[[l,-2.974],[last,-2.974]]
  if(i<3)outline.push([last,courtFront],[last-3.63,courtFront],[last-3.63,courtRear],[last,courtRear])
  if(i===0)outline.push([last,-24.416],[21.553,-24.416])
  outline.push([i===0?21.553:last,rear],[l,rear])
  if(i>0)outline.push([l,courtRear],[l+3.63,courtRear],[l+3.63,courtFront],[l,courtFront])
  const holes=[]
  for(const x of wells){
    if(x-3.62>r || x+3.62<l)continue
    if(x>=l && x<r)lightwell(m,x,end,bottom)
    const a=Math.max(x-3.63,l),b=Math.min(x+3.63,r)
    holes.push([[a,courtRear],[b,courtRear],[b,courtFront],[a,courtFront]])
  }
  m.polygon(profile,hi+.008,0xb87a63,M.rooftop,3.21,holes)
  prism(m,outline,hi,hi+3.118,brick,M.buffBrick,0)
  const inner=holes.filter(h=>h[0][0]>l && h[1][0]<r)
  m.polygon(outline,end+.008,0xc28172,M.rooftop,3.21,inner)
  rim(m,(l+last)/2,-2.968,last-l,.179,end)
  if(i===0){
    rim(m,10.775,rear,21.551,.182,end)
    rim(m,(21.551+last)/2,-24.416,last-21.551,.182,end)
    rim(m,21.551,-27.607,.186,6.51,end)
  }else rim(m,(l+last)/2,rear,last-l,.182,end)
  for(const x of [l,last]){
    const deep=x===last?-24.416:rear
    rim(m,x,(courtRear+deep)/2,.166,courtRear-deep,end)
    rim(m,x,(courtFront-2.974)/2,.166,-2.974-courtFront,end)
    if((i===0 && x===l)||(i===3 && x===last))rim(m,x,-13.528,.177,6.534,end)
  }
  for(const x of [7.516,24.974,43.04,61.398,79.688,98.368,116.892,136.012]){
    if(x<=l || x>r)continue
    m.box(x,end+1.264,-13.741,5.992,2.526,3.628,0xdfd7bd,M.plaster)
    m.box(x,end+2.555,-13.741,6.32,.172,3.991,0x97928a,M.plaster)
    panel(m,x,end+.035,-11.915,.911,2.057,0x565c62,M.metal)
    for(const v of [-7.47,-19.83])for(const dx of [-5.47,-2.576,2.659,5.325]){
      const t=x+dx
      if(t<l+.72 || t>last-.72)continue
      m.box(t,end+.703,v+.219*dx,.548,1.403,.539,brick,M.buffBrick)
      m.box(t,end+1.421,v+.219*dx,.474,.154,.459,iron,M.metal)
      m.box(t,end+1.531,v+.219*dx,.696,.119,.659,buff,M.plaster)
    }
  }
  m.box(u,hi+.094,-1.436,w,.194,2.873,0xc88456,M.tile)
  m.box(u,hi+.45,-.099,w,.711,.191,brick,M.buffBrick)
  m.box(u,hi+.831,-.094,w+.044,.098,.253,buff,M.marble)
  m.box((l+last)/2,hi+3.162,-2.938,last-l,.134,.236,buff,M.marble)
  const n=Math.round((last-l)/4.49)
  for(let j=0;j<n;++j){
    const x=l+(last-l)*(j+.5)/n
    windowFrame(m,x,hi+.315,-2.96,2.15,2.13,249+j*23)
    if(j%3===0){
      m.box(x,hi+2.654,-1.469,3.763,.115,2.965,white,M.metal)
      for(const s of [-1,1])m.box(x+s*1.781,hi+1.633,-.23,.055,1.972,.055,white,M.metal)
    }
  }
}

function garage(m,name,sub,height){
  // Paired recessed red and cream roller doors behind striped columns.
  m.box(0,1.396,-1.895,6.74,4.676,.252,0xccc6b0,M.plaster)
  m.box(0,.369,-1.748,6.74,.876,.061,0x55595a,M.plaster)
  for(const s of [-1,1]){
    const x=1.617*s
    panel(m,x,-.195,-1.692,2.967,2.718,0x393435,M.metal)
    for(let i=0;i<5;i++){
      panel(m,x+(i-2)*.556,-.204,-1.673,.56,2.587,i%2?white:red,M.shutter,[0,0,.561,2.593])
    }
    label(m,'GARAJE '+(s<0?name:sub),x,2.783,-1.699,2.667,.378,0x492c29)
    m.box(s*3.14,height*.449,-.903,.395,height+.641,1.828,white,M.plaster)
    m.box(s*2.927,1.079,-.919,.028,.147,1.831,red,M.plaster)
    m.box(s*2.926,.182,-.931,.029,.709,1.831,0x575958,M.plaster)
    m.box(s*3.135,height*.542,.056,.627,height*.957,.353,white,M.plaster)
    for(let i=0;i<5;i++)m.box(s*3.134,.63+i*.671,.241,.636,.30,.029,red,M.plaster)
    m.box(s*3.134,.106,.227,.645,.732,.107,0x535555,M.plaster)
    m.box(s*3.134,1.882,.281,.415,.619,.047,0xedc562,M.metal)
    m.box(s*3.134,1.964,.318,.384,.396,.033,white,M.metal)
    label(m,'VADO',s*3.134,1.791,.342,.342,.112,0x1d1b19)
    for(let j=0;j<20;j++){
      const at=(k,r)=>[s*3.134+r*Math.cos(k*Math.PI/10),2+r*Math.sin(k*Math.PI/10),.345]
      m.tri(at(j,.145),at(j+1,.145),at(j,0),0xab3430)
      m.tri(at(j,.101),at(j+1,.101),[s*3.134,2,.351],0x293f78)
    }
  }
  m.box(0,height*.435,-.409,.424,height+.783,.571,white,M.plaster)
  for(let i=0;i<5;i++)m.box(0,.63+i*.671,-.118,.43,.30,.031,red,M.plaster)
  m.box(0,height-.15,-.902,6.798,.302,2.276,0xcac1ae,M.plaster)
}

function socialSecurity(site,l,r,top){
  const {m,at,p,h,a,city}=site,u=(l+r)/2,w=r-l,b=top-h(u,0)
  const wall=p(u,0)
  const [x,z]=wall,number='14',street='Calle Manuel Azaña'
  const offices=city.customFronts??=[]
  offices.push({x,z,wall,face:p(u,.16),dx:Math.cos(a),dz:Math.sin(a),kind:'office',l,r,
    title:'Instituto Nacional de la Seguridad Social',aliases:'INSS CAISS',street,number,seed:seedAt(...wall)})
  at(u,0,0,()=>{
    const cobalt=0x284b73,stone=0xc9cbc5
    m.box(0,(b-.6)/2,-.12,w,b+.6,.231,stone,M.marble)
    const n=10,pitch=(w-.499)/n
    for(let i=0;i<n;++i){
      const x=pitch*(i+.5-n*.5)
      const door=i===4||i===5,low=door?.049:.322
      panel(m,x,-.155,.026,pitch-.067,b-.534,0x39506a,M.metal)
      panel(m,x,low,.057,pitch-.204,b-.932-low,0x546a76,M.window)
      panel(m,x,1.09,.069,pitch-.17,.363,0x92adbc,M.glass)
      panel(m,x,1.062,.081,pitch-.187,.051,cobalt,M.metal)
      label(m,'SEGURIDAD SOCIAL',x,1.29,.085,pitch-.306,.169)
      if(door){
        m.box(x*.198,1.173,.138,.047,.652,.139,0xbec5cb,M.chrome)
      }else{
        m.box(x,.112,.04,pitch-.044,.385,.146,stone,M.marble)
      }
    }
    m.box(0,b-.427,.074,w-.192,.742,.229,cobalt,M.metal)
    label(m,'INSTITUTO NACIONAL DE LA SEGURIDAD SOCIAL',0,b-.419,.199,w*.725,.588)
    label(m,'14',w*.45,b-.419,.201,.694,.51)
    m.box(0,b-.852,.342,5.63,.151,.954,0xc1c5cb,M.metal)
    for(const s of [-1,1])m.box(s*2.367,b-.941,.433,.716,.03,.225,0xffedc4,M.lamp)
    panel(m,-4.182,.907,.089,.836,1.011,0xf5f2e7,M.plaster)
    label(m,'INSS',-4.182,1.649,.111,.754,.272,cobalt)
    for(let i=0;i<5;i++)panel(m,-4.182,1.122+i*.061,.108,.592,.023,cobalt)
    m.box(0,.067,.117,pitch*2,.128,.281,0x696b66,M.marble)
  })
}

function tunnel(site,bottom){
  const {m,h,patch,soffit}=site
  const w=5.822,z=-depth/2
  m.box(passage,bottom-.099,z,w+.148,.26,depth+.246,0xd3cdbf,M.plaster)
  soffit(passage,z,w,depth,bottom-.243)
  patch(passage,z,w-.051,depth,0xbaa693,M.tile,-.012,3.126)
  for(let i=0;i<7;i++){
    const v=-1.108-4.158*i
    m.box(passage,bottom-.247,v,1.43,.07,.224,iron,M.metal)
    m.box(passage,bottom-.296,v,1.299,.047,.212,0xffedc1,M.lamp)
    for(const s of [-1,1]){
      const x=passage+s*(w/2-.157)
      m.box(x,bottom-2.614,v,.301,4.883,.439,white,M.marble)
      m.box(x,h(x,v)+.441,v,.321,1.136,.473,0x847361,M.marble)
    }
  }
  for(const s of [-1,1]){
    m.box(passage+s*(w/2-.186),bottom-2.499,z,.144,4.949,depth-.631,0x9f907c,M.marble)
    m.box(passage+s*(w/2-.317),bottom-1.947,z,.115,.213,depth-.692,0x956352,M.marble)
  }
  m.box(passage,bottom-.076,.051,w+.313,.414,.329,buff,M.plaster)
  label(m,'PZA. PARQUE DEL GENERALIFE',passage,bottom-.08,.225,w-.36,.36,0x51382b)
}

function street(site,base){
  const {m,h,at,rect}=site
  // Retain a clear route both through the block and past the recessed
  // garage mouths. Shops and portals follow the slope of the street.
  const spaces=[
    [0,27.15],[34.14,passage-2.91],[passage+2.91,154.702]
  ]
  for(const [l,r] of spaces){
    const w=r-l,u=(l+r)/2
    const cap=Math.max(...base)
    const profile=[[l,0],[r,0],[r,-depth],[l,-depth]]
    prism(m,profile,-4.247,Math.min(...base)-.1,0xc1b3a5,M.plaster,0)
    rect(u,-depth/2,w,depth,cap+step*7)
  }
  rect(30.645,-(depth+1.79)/2,6.99,depth-1.79,25)
  rect(30.645,-1.126,.434,1.271,3.8)
  for(const s of [-1,1])rect(30.645+s*3.14,-.793,.578,2.067,3.8)
  at(30.645,0,0,()=>garage(m,'E','D',base[0]-h(30.645,0)))
  const door=(x,w,n,k)=>{
    const y=h(x,0)
    at(x,0,0,()=>portal(m,{number:n,seed:k+7},w,base[k]-y-.063,true))
  }
  const store=(l,r,title,kind,k,seed)=>{
    const u=(l+r)/2
    at(u,0,0,()=>shop(m,{title,kind,seed},r-l,base[k]-h(u,0)-.048,true))
  }
  const shutter=(l,r,k,n)=>{
    const w=(r-l)/n
    for(let i=0;i<n;++i){
      const x=l+w*(i+.5),high=base[k]-h(x,0)
      at(x,0,0,()=>{
        panel(m,0,-.191,.061,w-.116,high+.121,iron,M.metal)
        panel(m,0,-.189,.079,w-.246,high-.139,0xb5b3ab,M.shutter,[0,0,w,high])
        m.box(0,high-.06,.108,w,.175,.183,0xe3dbce,M.marble)
        m.box(0,.116,.107,w-.243,.063,.071,0x73706c,M.metal)
      })
    }
  }
  store(.153,8.826,'MUEBLES','decor',0,3)
  store(8.887,16.367,'DECORACIÓN','decor',0,3)
  door(17.968,3.032,'E',0)
  store(19.602,27.036,'PAPELERÍA','store',0,1)
  shutter(34.314,39.184,1,1)
  socialSecurity(site,39.287,64.496,base[1])
  door(66.16,2.98,'D',1)
  shutter(67.774,70.612,1,1)
  store(70.942,78.926,'ÓPTICA','optics',2,14)
  shutter(79.047,83.713,2,1)
  door(85.426,3.16,'C',2)
  store(93.264,99.583,'CAFETERÍA','cafe',2,8)
  shutter(99.656,107.519,2,2)
  shutter(107.831,115.921,3,2)
  store(116.101,124.333,'CENTRO DENTAL','clinic',3,29)
  door(126.229,3.372,'B',3)
  store(128.003,134.857,'ESTILISTAS','studio',3,22)
  shutter(135.088,141.078,3,1)
  door(142.784,3.09,'A',3)
  shutter(144.461,154.564,3,2)
  tunnel(site,base[2])
}

const limits=[0,33.846,70.785,107.694,154.702]
function residences(site){
  const {m,world,h,p,city,x,z,y,a}=site
  const g=new LandmarkMesh()
  const base=limits.slice(1).map((right,i)=>baseHeight+h((right+limits[i])/2,0))
  const width=limits.at(-1),center=p(width/2,-depth/2)
  g.at(pose(x,y,z,a),()=>{
    for(let i=0;i<4;i++){
      const l=limits[i],r=limits[i+1],w=r-l,u=(l+r)/2,bottom=base[i],high=bottom+step*6
      const rear=i===0?-31.829:-depth
      const profile=[[l,-.622],[r,-.622],[r,-depth]]
      if(i===0)profile.push([21.551,-depth],[21.551,rear])
      profile.push([l,rear])
      prism(m,profile,bottom-.083,high,brick,M.buffBrick,0,true)
      // En los extremos vuela sobre el testero para no compartir su plano.
      const start=i?l:l-.045,end=i<3?r:r+.045
      m.box((start+end)/2,bottom-.083,-.288,end-start,.245,.925,buff,M.marble)
      const n=i===3?3:2
      for(let j=0;j<n;j++){
        const start=l+w*j/n,end=l+w*(j+1)/n
        flats(m,g,start,end,bottom,i*73597+j*5217+8447)
      }
      roof(m,l,r,bottom,i,profile)
      if(i===0){
        prism(m,[[0,-depth],[21.55,-depth],[21.55,rear],[0,rear]],-3.85,bottom,brick,M.buffBrick,0)
        site.rect(10.773,(rear-depth)*.5,21.547,-rear-depth,24.876)
        frontage(m,[21.55,rear],[0,rear],w=>back(m,w,bottom,84))
        frontage(m,[r,-depth],[21.55,-depth],w=>back(m,w,bottom,17))
      }else frontage(m,[r,-depth],[l,-depth],w=>back(m,w,bottom,53*i))
      if(i===0)frontage(m,[0,rear],[0,0],w=>back(m,w,bottom,95))
      if(i===3)frontage(m,[r,0],[r,rear],w=>back(m,w,bottom,61))
      const add=(l,r)=>{
        const rear=i===0 && r<=21.554?-31.829:-depth
        const x=(l+r)/2
        m.box(x,bottom-.684,rear+.061,r-l,1.462,.191,brick,M.buffBrick)
        m.at(pose(x,0,rear-.056,Math.PI),()=>{
          const count=Math.floor((r-l)/3.574)
          for(let j=0;j<count;j++){
            const t=(r-l)*((j+.5)/count-.5),y=h(x-t,rear)
            windowFrame(m,t,y+.728,.034,1.946,1.491,457+i*27+j*134)
            for(let k=-5;k<=5;k++)panel(m,t+k*.177,y+.698,.137,.03,1.596,iron,M.metal)
          }
        })
      }
      if(i===2){ add(l,passage-2.932); add(passage+2.932,r) }
      else if(i===0){add(l,21.552);add(21.552,r)}
      else add(l,r)
    }
  })
  street(site,base)
  world.attachLandmark(...center,g,81,315,.164,false)
  const [px,pz]=p(passage,-depth*.5)
  promenade(city,px,(x,z)=>city.land.base(x,z),pz,a+Math.PI*.5,depth+1.317,1.263,[[3.48,5,1.203],[14.12,3,1.272],[21.56,6,1.274],[39.74,2,1.145],[53.08,4,1.088]])
}

export function generalifeResidences(world){
  forecourt(world,generalifeOrigin,residences,163,714)
  world.city.entrances.set(43,{...places[43],access:[1520.674,-384.044],face:[1570.351,-382.181],pitch:-.184})
}
