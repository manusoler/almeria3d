import { M, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { pose, random, TAU } from './math.js'
import { letters } from './lettering.js'

const pearl=0xf7f4e9, silver=0x9ca6a6, metal=0x4e5e62, glass=0x305161
function sign(m,word,x,y,z,w,h,bg,fg=0xffffff){
  m.box(x,y,z,w,h,.14,bg,M.metal)
  letters(m,word,[x,y,z+.119],[1,0],w*.946,h*.88,fg)
}
function pane(m,x,y,z,w,h,n){
  m.box(x,y,z,w,h,.114,glass,M.glass)
  const rows=Math.max(1,Math.round(h/2.5))
  for(let i=0;i<=n;i++)m.box(x+w*(i/n-.5),y,z+.111,.072,h,.104,silver,M.metal)
  for(let i=0;i<=rows;i++)m.box(x,y+h*(i/rows-.5),z+.111,w,.093,.122,metal,M.metal)
}
function hospital(world){
  const city=world.city,x=2048,z=-2490,m=new LandmarkMesh()
  const y=city.land.base(x,z+30)
  const rng=random(9147)
  const wing=(u,v,w,h,d,floors,c)=>{
    city.solid(x+u,z+v,w,d,0,h)
    m.box(u,h/2-3,v,w,h+6,d,c,M.plaster)
    m.box(u,h-.4,v,w+.8,.8,d+.8,pearl,M.plaster)
    for(let i=0;i<4;i++)m.at(pose(u,0,v,i*TAU/4),()=>{
      const width=i%2?d:w,b=(i%2?w:d)*.5
      const bays=Math.floor((width-1)/3.7)
      const spacing=(width-.9)/bays
      for(let f=0;f<floors;f++){
        const level=h-2.28-f*3.48
        m.box(0,level,b,width-.5,1.96,.14,metal,M.metal,false)
        for(let j=0;j<bays;j++){
          const a=spacing*(j+.5-bays*.5)
          const light=rng()
          const windowColor=tint(0x7394a6,.54+light*.43)
          m.quad([a-spacing*.43,level-.86,b+.086],[a+spacing*.43,level-.86,b+.086],
            [a+spacing*.43,level+.89,b+.086],[a-spacing*.43,level+.89,b+.086],windowColor,M.window)
          m.box(a,level,b+.156,.09,1.87,.057,silver,M.metal,false)
          if(light<.31)m.box(a,level+.603,b+.17,spacing*.85,.6,.11,0xd3cdbd,M.metal,false)
        }
        m.box(0,level-1.11,b,width+.15,.145,.49,pearl,M.plaster)
        m.box(0,level+1.12,b,width+.15,.42,.71,pearl,M.plaster)
      }
    })
    for(let i=-1;i<=1;i++)m.box(u+i*w/4,h+.65,v-1,4,1.43,3.8,0x939d98,M.metal)
  }
  m.at(pose(x,y,z,0),()=>{
    wing(0,-11,94,34,19,8,0xdcaf8c)
    wing(0,11,101,12.5,26,2,0xe6d2b9)
    wing(-63,1,25,19,53,4,0xe5c7ac)
    wing(63,1,25,19,53,4,0xe5c7ac)
    for(const s of [-1,1]){
      m.box(s*24,23,-2,7.3,25.9,5.25,0xe4cfb3,M.plaster)
      m.box(s*24,22.55,.65,2.1,22.89,.2,glass,M.glass)
      m.box(s*24,35.86,-2,7.89,.44,5.87,pearl,M.metal)
      m.box(s*56,6.6,27.81,10.3,13.95,1.01,0xd9bfa5,M.plaster)
      pane(m,41*s,4.35,24.38,12.2,9.3,7)
      sign(m,s<0?'MATERNO INFANTIL':'URGENCIAS',s*41,6.83,24.77,11.9,1.62,s<0?0x316963:0xac3637)
    }
    pane(m,0,4.82,24.5,51.3,12,31)
    m.box(0,9.8,30,57,1.26,14.4,pearl,M.plaster)
    for(let i=-3;i<=3;i++){
      const u=4.2*(2*i+(i<0?-.3:.3))
      m.post(u,-3.6,35,13.07,.59,pearl,M.plaster,14,.41)
      m.post(u,-.28,35,.93,.67,0x93999a,M.metal,14)
      city.prop('wall',x+u,z+35,0,.57,9.45)
    }
    for(const u of [-12,0,12]){
      pane(m,u,1.74,24.9,6.4,4.64,4)
      m.box(u,1.52,25.146,6.38,.18,.012,0xc0cfcb,M.glass)
      sign(m,'ENTRADA',u,4.54,25.4,6.32,.81,0x276450)
    }
    sign(m,'HOSPITAL UNIVERSITARIO TORRECÁRDENAS',0,10.46,37.22,54,2.74,0x22694e)
    for(const s of [-1,1]){
      m.box(s*26,10.48,37.32,.43,1.44,.1,pearl)
      m.box(s*26,10.48,37.33,1.47,.43,.1,pearl)
    }
    for(let i=0;i<3;i++){
      const u=-37+4*i,v=48+i*.76
      m.post(u,-4,v,16,.077,silver,M.chrome,8,.046)
      city.prop('wall',x+u,z+v,0,.092,12)
      const colors=[[0x308b5f,pearl,0x308b5f],[0xc6342f,0xe7bc3a,0xc6342f],[0x2d5893,0x2d5893,0x2d5893]][i]
      const f=(t,b)=>[u+t*.46,11.8-b*.57-Math.sin(t*.21)*.17,v+Math.sin(i+t*1.1)*.21]
      for(let j=0;j<6;j++)for(let k=0;k<3;k++)m.quad(f(j,k+1),f(j+1,k+1),f(j+1,k),f(j,k),colors[k],M.cloth)
    }
  })
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const u=x+s*(12+i*11),v=z+56+i*1.1
    if(city.site(u,v,1.6,1.6,0,0))city.prop('palm',u,v,0,.32,9+rng()*4)
  }
  world.attachLandmark(x,z,m,112,1540,.31)
}

function shoppingCenter(world){
  const city=world.city,x=2601,z=-2519,y=city.land.base(x,z+43),m=new LandmarkMesh()
  city.solid(x,z,143,82,0,15.2)
  m.at(pose(x,y,z,0),()=>{
    m.box(0,4.2,0,143,21.6,82,0x67696b,M.plaster)
    m.box(0,15.1,0,144,.36,83,pearl,M.metal)
    for(const s of [-1,1]){
      const color=[pearl,0x97a0a4,0x555f66,0xe6e1d8,0x858787,0xe9ece7]
      for(let i=0;i<14;i++){
        const u=(21+i*3.71)*s
        for(let j=0;j<3;j++)
          m.box(u,-3+j*7.28,41.25,3.67,7.23,.99,color[(i*3+j*13+Math.floor(i/2))%6],M.metal)
      }
      for(let i=0;i<21;i++)m.box(71.64*s,4.38,(i-10)*3.9,.4,21.23,3.84,color[i%6],M.metal)
      for(let i=0;i<10;i++)m.box((31+i*3.7)*s,4.31,41.86,3.3,1.56,.54,0x4c5a5f,M.glass)
      m.box(49*s,8.65,41.99,13.3,10.64,.52,0x212a32,M.metal)
      for(let i=0;i<5;i++){
        const cx=49*s-5.3+i*2.65
        m.box(cx,9.3,42.28,2.44,7.7,.1,[0xb73644,0xd66e39,0xdcae4e,0x398684,0x30506b][i],M.plaster)
      }
      sign(m,s<0?'CINES':'RESTAURANTES',49*s,5.08,42.36,12.27,2.44,0x27323b)
      // Broad cantilever with folded metal fascia and splayed supports.
      const a=[0,12.18,62],b=[35*s,17.1,60],c=[32*s,14.01,40],d=[0,11.31,40]
      m.quad(a,b,c,d,pearl,M.metal)
      const lower=p=>[p[0],p[1]-1.02,p[2]]
      m.quad(lower(d),lower(c),lower(b),lower(a),0x8c7967,M.metal)
      m.quad(lower(a),lower(b),b,a,pearl,M.metal)
      m.quad(lower(b),lower(c),c,b,pearl,M.metal)
      for(let i=0;i<7;i++){
        const u=s*(2+i*4.8)
        m.tube([u,11.16+i*.682,61],[u,10.11+i*.380,42],.105,.105,0xf4ddaf,M.lamp,5,false)
      }
      for(const delta of [-7,6])m.tube([s*20,-4,54],[s*(20+delta),14+delta*.14,56],.55,.29,pearl,M.metal,12)
      city.solid(x+20*s,z+54,1.6,1.28,0,13)
      // Film-reel motifs and illuminated vertical trim.
      for(let i=0;i<5;i++)m.box((22.2+i*.64)*s,6.12,42.21,.15,12.2,.27,0xdab678,M.metal)
    }
    pane(m,0,4.47,41.33,38,14,19)
    for(const u of [-12,0,12]){
      m.box(u,2.2,41.81,10.1,6.81,.38,0x242e31,M.metal)
      pane(m,u,1.65,42.08,9.04,5.8,6)
      sign(m,'BIENVENIDO',u,5.04,42.26,9.16,1.05,0x4a4b4b)
    }
    m.box(0,13.39,42,38.93,3.6,.6,0x313d41,M.metal)
    letters(m,'TORRECÁRDENAS',[0,13.44,42.35],[1,0],34,3.28,pearl)
    sign(m,'TORRECÁRDENAS',0,10.9,62.12,26,2,0x242d34)
  })
  for(const s of [-1,1]){
    for(const d of [14,34,52]){
      const p=x+s*d,q=z+(d===14?69:75),y=city.land.base(p,q)
      m.post(p,y-1.42,q,1.95,2.75,pearl,M.plaster,18,3.1)
      m.post(p,y+.54,q,.053,2.88,0x607a42,M.grass,18)
      city.prop('palm',p,q,0,3.01,d===14?12.3:9.75)
    }
  }
  world.attachLandmark(x,z,m,129,1170,.47)
}
function rugby(world){
  const city=world.city,x=1657,z=-2451,m=new LandmarkMesh()
  city.courts.push({id:26,kind:'rugby',x,z,w:34,d:59.5,s:1,yaw:0})
  const y=(u,v)=>city.land.base(x+u,z+v)
  const pos=(u,v,h=0)=>[x+u,y(u,v)+h,z+v]
  const line=(u,v,r,t)=>{
    const n=Math.max(1,Math.ceil(Math.abs(r-u+t-v)*.18))
    const dx=(r-u)/n,dz=(t-v)/n
    const a=dx===0?.08:0,b=dz===0?.08:0
    for(let i=0;i<n;i++,u+=dx,v+=dz)
      m.quad(pos(u-a,v+b,-.064),pos(u+a,v-b,-.064),pos(u+dx+a,v+dz-b,-.064),pos(u+dx-a,v+dz+b,-.064),pearl,M.stripe,undefined,[0,1,0])
  }
  line(-34,0,34,0)
  for(const s of [-1,1]){
    line(34*s,-59.5,34*s,59.5)
    for(const b of [59.5,50,28])line(-34,s*b,34,s*b)
    for(let i=-5;i<6;i++)line(i*6-1.3,s*10,i*6+1.3,s*10)
    for(const a of [-1,1]){
      const u=2.8*a,v=50*s
      m.post(x+u,y(u,v)-.35,z+v,11.43,.087,pearl,M.metal,8,.069)
      m.post(x+u,y(u,v)-.12,z+v,1.92,.259,0xb12b32,M.cloth,9)
      city.prop('wall',x+u,z+v,0,.26,11.1)
      const f=43*a,w=62*s
      m.post(x+f,y(f,w)-.64,z+w,23.5,.409,silver,M.metal,8,.203)
      m.box(...pos(f,w,22.58),6.3,3.1,.42,metal,M.metal)
      for(let i=-3;i<=3;i++)m.box(...pos(f+.84*i,w-.26*s,22.65),.74,2.66,.35,pearl,M.lamp)
      city.prop('wall',x+f,z+w,0,.45,23)
    }
    m.tube(pos(-2.8,50*s,3),pos(2.8,50*s,3),.096,.096,pearl,M.metal)
    for(let i=0;i<12;i++){
      const v=-44+i*8
      const u=s*43.8,h=y(u,v)
      m.box(x+u,h+1.6,z+v,9,3.6,7.99,0xbcbeb6,M.plaster)
      for(let j=0;j<8;j++){
        m.box(x+(39.84+j*1.03)*s,h+3.68+j*.46,z+v,1.12,.5,8,0xcacbc1,M.plaster)
        if(i%4!==0)m.box(x+(40+j*1.03)*s,h+4.05+j*.46,z+v,.53,.45,7.65,j%3?0xb62937:pearl,M.plaster)
      }
      city.solid(x+u,z+v,9.12,8.1,0,8)
      if(s>0 || i<2 || i>=10)continue
      m.post(x-47,h+5,z+v,6.3,.19,metal,M.metal)
      m.box(x-42,h+11.32,z+v,13.4,.51,8.1,pearl,M.metal)
      m.box(x-42,h+11.64,z+v,11,.16,7.79,glass,M.glass)
    }
  }
  const h=y(0,73)
  sign(m,'ESTADIO JUAN ROJAS',x,h+5.1,z+73,24,1.87,0x8a2530)
  for(const s of [-1,1]){
    m.post(x+11*s,h-2,z+73,7.3,.17,metal,M.metal)
    city.prop('wall',x+11*s,z+73,0,.2,5.5)
  }
  world.attachLandmark(x,z,m,106,1080,.23)
}
function mediterraneo(world){
  const city=world.city,x=1482,z=-1521,y=city.land.base(x+70,z),m=new LandmarkMesh(),rng=random(6511)
  const terracotta=0x9f4d36, fascia=0x3e4345
  city.solid(x,z,146,194,0,15.2)
  city.solid(x+74,z+4,2,39,0,17)
  m.at(pose(x,y,z,-Math.PI/2),()=>{
    m.box(0,4.52,0,194,20.36,146,0xdbbc8f,M.plaster)
    m.box(0,14.61,0,194.64,1.21,146.42,terracotta,M.metal)
    for(let i=0;i<36;i++){
      const u=(i-17.5)*5.33
      m.box(u,15.66,-13+Math.sin(i*3)*31,3.83,1.2,3.74,0x939184,M.metal)
      for(const s of [-1,1]) {
        m.box(u,4.81,s*73,5.25,18.42,.59,i%2?0xe6c6a9:0xe9ceb0,M.plaster)
        m.box(u,9.33,s*73.42,5.34,2.38,.33,terracotta,M.plaster)
        if(u<-24 || u>16)m.box(u,3.45,s*73.56,4.91,5.46,.26,0x46514f,M.window)
      }
    }
    for(const s of [-1,1]){
      for(let i=-9;i<=9;i++){
        m.box(97.13*s,4.73,i*7.42,.52,18.54,.56,0xefdfca,M.plaster)
        m.box(97.21*s,10,i*7.42,.61,.8,7.42,terracotta,M.plaster)
        m.box(97.21*s,4.1,i*7.42,.61,2.84,5.78,glass,M.window)
      }
      const u=s*55-4
      sign(m,'ALCAMPO',u,11.06,73.91,26,4.37,0xf6f2e7,0xcb252e)
      for(let j=0;j<4;j++)m.box(u+16*s,11.08,73.72,4.24-j*1.07,5+j*.23,.16,0xba242c,M.metal)
    }
    // Glazed lobby and the dark sign span the two front doors.
    m.box(-4,6.45,73.62,38.94,18.28,1.37,fascia,M.metal)
    pane(m,-4,5.82,74.55,36.69,16.3,18)
    for(const s of [-1,1]){
      const u=-4+6.32*s
      m.box(u,2.31,74.96,9.63,6.65,.4,0x222e35,M.metal)
      pane(m,u,1.68,75.2,8.7,5.42,4)
      m.box(u,1.41,75.39,8.7,.16,.02,0xc3d0c8,M.glass)
      sign(m,'ENTRADA',u,5.01,75.25,8.8,.87,fascia)
      m.box(-4+s*17.98,7.27,75.98,2.29,18.85,4.74,0xb47c5b,M.brick)
      city.solid(x+76,z+4-s*17.98,4.74,2.29,0,17)
    }
    m.box(-4,10.05,75.01,32.42,5.57,.58,fascia,M.metal)
    letters(m,'MEDITERRÁNEO',[-4,10.89,75.341],[1,0],25.3,3.67,0xeeeeea)
    letters(m,'CENTRO COMERCIAL',[-4,8.61,75.344],[1,0],18.8,1.5,0xeedcad)
    m.box(-4,6.35,77.03,34,.5,6.4,fascia,M.metal)
    m.box(-4,6.42,80.25,33.69,.13,.091,0xf2d098,M.lamp)
    m.box(-4,14.45,75.46,42,1.26,9.23,terracotta,M.metal)
    m.box(-4,15.17,75.48,42.71,.23,9.76,0xb46146,M.metal)
    for(let i=-4;i<=4;i++)m.box(-4+i*4.12,6.102,78.96,2.56,.05,.22,0xffddb4,M.lamp)
  })
  for(const s of [-1,1])for(let i=0;i<6;i++){
    const u=x+82.79,v=z+4+s*(15.7+14.28*i)
    if(city.net.surface(u,v,.73) || city.objectAt(u,v,1.2))continue
    city.prop('palm',u,v,0,.32,9.3+rng()*1.7)
    const b=city.land.base(u,v)
    m.box(u,b-.11,v,2.42,.95,2.47,0xd3c6b5,M.plaster)
    m.box(u,b+.39,v,2.23,.14,2.29,0x627045,M.grass)
  }
  const point=(u,v)=>[u,city.land.base(u,v)-.087,v]
  for(let i=0;i<3;i++){
    const v=-1399.5+21*i
    for(let j=0;j<48;j++){
      const u=1420+3*j
      m.quad(point(u,v-8.32),point(u,v+8.32),point(u+.12,v+8.32),point(u+.12,v-8.32),0xf3edda,M.stripe)
      if(j%11===1)city.prop(j%2?'lamp':'tree',u+1.5,v,0,.13,6.82)
      for(const s of [-1,1]){
        if(rng()<.36 && !city.net.surface(u+1.5,v+4.43*s,2.34))
          city.prop('parked',u+1.5,v+4.43*s,rng()>.5?0:Math.PI,1.26,1.53,Math.floor(rng()*12))
      }
    }
  }
  world.attachLandmark(x,z,m,187,949,.34)
}

export function northDistrict(world){
  mediterraneo(world)
  hospital(world)
  shoppingCenter(world)
  rugby(world)
  for(const [x,z] of [[2048,-2490],[2601,-2519]]){
    for(const s of [-1,1])for(const u of [9,29,44]){
      const px=x+s*u,pz=z+(x>2100?81:44)
      if(!world.city.net.surface(px,pz,1.1) && !world.city.objectAt(px,pz,1))world.city.prop('lamp',px,pz,0,.119,6.3)
    }
  }
}
