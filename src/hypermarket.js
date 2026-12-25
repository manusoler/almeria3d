import { M, tint } from './mesh.js'
import { pose, random } from './math.js'
import { letters } from './lettering.js'

const white=0xf5f2e7,red=0xd52435,blue=0x155090,navy=0x173058,silver=0x979fa1,yellow=0xffdb39
const wood=0xb88b57,charcoal=0x2a3233
const sign=(m,name,u,h,v,w,d,c=navy,ink=white)=>{
  m.box(u,h,v,w,d,.076,c,M.metal)
  for(const s of [-1,1])letters(m,name,[u,h,v+.045*s],[s,0],w-.22,d,ink)
}
function rack(m,r,x,z,n,index){
  const half=n*1.14,top=2.16
  const sideColor=index%3?blue:red
  r.block(x,z,1.31,half*2+1.18,top)
  m.at(pose(x,0,z),()=>{
    m.floor(0,.004,0,1.55,half*2+1.31,0xb7b2a7)
    m.box(0,1,0,1.121,2,half*2,0x64676a,M.metal)
    for(const s of [-1,1]){
      const u=.604*s
      const start=.503*(index%2),repeats=n+start
      m.quad([u,.094,half*s],[u,.094,-half*s],[u,top,-half*s],[u,top,half*s],white,M.goods,[start,0,repeats,1],[s,0,0],[.78,.78,1,1])
      for(const row of [0,.202,.355,.505,.696,.837,1]){
        m.box(s*.599,.094+row*(top-.094),0,.14,.026,half*2,white,M.metal,false)
      }
      for(let j=0;j<=n;j++){
        m.box(u,1.081,-half+j*2.28,.071,2.162,.036,silver,M.metal,false)
      }
      // Narrow displays face the cross aisles, with suspended numbered panels.
      m.at(pose(0,0,(half+.296)*s,s===1?0:Math.PI),()=>{
        m.box(0,1.02,0,1.27,2.04,.592,white,M.metal)
        const left=(index%2)*.49
        m.quad([-.618,.115,.306],[.618,.115,.306],[.618,1.994,.306],[-.618,1.994,.306],white,M.goods,[left,.011,left+.5,.98])
        m.box(0,.144,.358,1.288,.085,.19,sideColor,M.metal)
        sign(m,index%3?'OFERTA':'3x2',0,2.19,.25,1.27,.383,sideColor,index%3?white:yellow)
        for(const t of [-1,1])m.box(.292*t,4.63,.127,.013,2.42,.013,charcoal)
        sign(m,String(index).padStart(2,'0'),0,3.291,.126,.762,.76,blue)
      })
    }
    m.box(0,top-.026,0,1.264,.078,half*2,white,M.metal)
  })
}
function checkout(m,r,x,z,n) {
  r.block(x,z,1.16,4.64,1.42)
  m.at(pose(x,0,z),()=>{
    m.floor(0,.009,0,1.45,4.78,0xbdb6a8)
    m.box(0,.464,0,1.123,.928,4.606,blue,M.metal)
    m.box(0,.923,0,1.192,.108,4.68,silver,M.metal)
    m.box(0,.985,-1.167,.886,.036,2.134,charcoal,M.rubber)
    m.box(0,1.01,.161,.772,.049,.66,0x161b22,M.glass)
    for(const s of [-1,1]){
      m.box(.556*s,1.056,0,.068,.216,4.604,white,M.metal)
      m.box(.548*s,1.124,0,.099,.063,4.629,blue,M.metal)
    }
    m.box(.214,1.201,.678,.092,.45,.08,0x1a232b,M.metal)
    m.box(.214,1.46,.678,.572,.387,.096,charcoal,M.metal)
    m.box(.214,1.46,.622,.505,.312,.024,0x658db8,M.light)
    m.box(-.463,1.22,.244,.262,.275,.21,0x283241,M.metal)
    m.post(.482,.971,-.3,1.96,.039,silver,M.metal,6)
    sign(m,String(n),.482,3.013,-.3,.809,.722,blue)
    m.box(.482,2.61,-.3,.796,.064,.209,n%4?0x8bef92:0xe54646,M.light)
    m.quad([-.416,.315,2.309], [.416,.315,2.309], [.416,.453,2.309],[-.416,.453,2.309],0xffffff,M.decal,[282/1024,760/1024,1021/1024,881/1024])
  })
}

// The trays use low-poly fruit, with larger foreground silhouettes in front
// of the green steps. This stays inexpensive in the software renderer.
function fruit(m,room,x,z,side,rng){
  room.block(x,z,3.54,4.52,1.3)
  m.at(pose(x,0,z),()=>{
    m.floor(0,.01,0,3.91,4.96,0x948a72)
    m.box(0,.426,0,3.5,.85,4.51,0x70412a,M.iroko)
    for(let i=0;i<5;i++)m.box(0,.124+.146*i,0,3.53,.129,4.56,0xaa7744,M.iroko)
    for(const s of [-1,1]){
      const colors=[0xb92116,0xed9e13,0x6d9630,0x931c12,0xe83217,0xef5b0d,0x629335,0xd4bf13]
      for(let j=0;j<4;j++)for(let row=0;row<2;row++){
        const color=colors[(j*3+row+(s<0?2:0)+(side<0?0:3))%8],u=s*(1.281-.828*row),v=(j-1.5)*1.088,y=.855+.25*row
        m.box(u,y-.104,v,.831,.39,1.048,0x254334,M.plaster)
        m.box(u,y+.076,v,.733,.129,.962,color,M.plaster)
        if(!row)m.box(u+.424*s,y-.04,v,.066,.131,.4,yellow,M.plaster)
        for(let l=-1;l<=1;l++)for(let i=-2;i<=2;i++){
          const a=u+l*.212+rng()*.048,b=v+i*.192+rng()*.031
          m.ellipsoid(a,y+.145+rng()*.076,b,.112,.103,.105,tint(color,.76+rng()*.48),M.plaster,5,3)
        }
      }
      m.box(0,2.911,1.795*s,.037,5.712,.035,silver,M.metal)
      m.box(0,1.056,2.173*s,3.33,.491,.181,0x204835,M.plaster)
      letters(m,side<0?'DE LA VEGA':'PRODUCTO LOCAL',[0,1.05,2.284*s],[s,0],3.17,.38,white)
      for(const u of [-1.19,1.19]){
        m.post(u,1.45,0,1.08,.017,charcoal,M.metal,6)
        sign(m,side<0?'TOMATE':'NARANJA',u,2.253,0,.933,.302,charcoal)
        sign(m,side<0?'1,79':'1,25',u,1.998,0,.719,.253,yellow,charcoal)
      }
    }
    sign(m,'SABORES ALMERÍA',0,3.746,1.835,5.38,.896,0x27483a)
    m.box(0,3.231,1.836,5.5,.097,.194,wood,M.iroko)
    m.box(0,4.219,1.836,5.51,.112,.191,wood,M.iroko)
  })
}

function canopy(m,w,d) {
  m.box(0,6.949,0,w*2,.24,d*2,0xd9d8d1,M.plaster)
  for(let i=-8;i<=8;i++){
    const v=i*4
    m.box(0,6.53,v,w*2,.49,.204,white,M.metal)
    for(const s of [-1,1])m.box(0,6.51+.249*s,v,w*2,.05,.472,silver,M.metal,false)
    if(i%2===0)m.tube([-w,6.12,v],[w,6.12,v],.063,.063,red,M.metal,6)
    if(i>=4)m.box(0,5.931,v-.72,w*2,.31,.34,wood,M.iroko)
  }
  for(let i=-10;i<=10;i++){
    const u=i*4
    m.box(u,6.497,0,.164,.183,d*2,0x747a7c,M.metal)
    for(let j=-6;j<=6;j++){
      const v=j*5.6
      m.box(u,5.882,v,.302,.113,4.49,white,M.metal)
      m.box(u,5.8,v,.218,.064,4.317,0xfffcf4,M.light)
      for(const s of [-1,1])m.box(u,6.133,v+s*1.871,.016,.563,.015,0x8c9393,M.metal,false)
    }
  }
}
function counters(m,r,w,d){
  m.box(0,2.03,-d+.208,w*2,4.05,.435,0x8d6743,M.iroko)
  r.block(0,-d+.208,w*2,.435,4.05)
  for(let j=0;j<4;j++){
    const u=(j-1.5)*20,c=[0x347989,0x9e4541,0x8a603e,0x607352][j]
    sign(m,['PESCADERÍA','CARNICERÍA','PANADERÍA','CHARCUTERÍA'][j],u,3.858,-d+.57,19.86,1.47,c)
    m.box(u,1.214,-d+.696,19.96,2.37,1.13,silver,M.metal)
    m.quad([u-9.85,.29,-d+1.281],[u+9.85,.29,-d+1.281],[u+9.85,2.286,-d+1.281],[u-9.85,2.286,-d+1.281],0xffffff,M.goods,[0,0,8,1])
    r.block(u,-d+1,19.91,1.8,2.43)
    m.box(u,.557,-d+5.25,18.76,1.089,1.83,c,M.metal)
    r.block(u,-d+5.25,18.76,1.85,1.53)
    for(const s of [-1,1]){
      m.box(u,s*.446+1.045,-d+6.169,18.91,.068,.064,white,M.metal)
      m.box(u,1.127,-d+5.25+s*.836,18.73,.254,.114,silver,M.metal)
    }
    for(let i=-5;i<=5;i++){
      const x=u+1.625*i
      m.box(x,1.098,-d+5.25,1.61,.14,1.316,white,M.metal)
      m.box(x,1.217,-d+5.25,1.518,.149,1.214,[0x9fadb0,0xc96a62,0xd8a465,0xaa6c5a][j],M.plaster)
      m.box(x+.811,1.315,-d+6.11,.037,.478,.049,silver,M.metal)
      m.box(x,1.563,-d+5.85,1.621,.039,.517,0x9baeb7,M.glass)
    }
  }
}

export function hypermarket(storeSign,trolleys) {
  return {
    title:'Hipermercado',label:'Carrefour',doors:[[0,50.7,5.3],[-32,50.7,6.1],[32,50.7,6.1]],
    exit:[0,36],entry:[-.49,29.046,.003,.055],w:44,d:36,h:6.8,
    draw(m,room,roof){
      const {w,d}=room,rng=random(1465)
      m.floor(0,0,0,w*2,d*2,0xd7d3c8,M.porcelain,[0,0,157,129])
      canopy(roof,w,d)
      counters(m,room,w,d)
      for(const s of [-1,1]){
        m.box(s*(w+.15),3.431,0,.33,6.96,d*2,0xeaecea,M.plaster)
        m.box(0,3.431,s*(d+.15),w*2,6.96,.331,white,M.plaster)
        m.box(s*(w-.038),4.19,0,.147,1.764,2*d,blue,M.metal)
        m.at(pose(s*(w-.155),0,0,s*Math.PI/2),()=>{
          for(let i=-1;i<=1;i++)storeSign(m,i*22,4.24,.15,9.661)
        })
        for(let i=1;i<=10;i++)for(const [v,n] of [[-13,7],[8,6]]){
          const x=s*(i*4-1.48)
          if(v<0 || i>=3)rack(m,room,x,v,n,(s<0?11-i:i+10))
        }
        for(const z of [-23.26,-2.36,18.42])for(const x of [10.5,26.5,39.46]){
          const u=x*s
          room.block(u,z,.534,.534,6.89)
          m.box(u,3.27,z,.462,6.92,.462,0xe4e1d6,M.plaster)
          m.box(u,1.298,z,.483,2.597,.483,blue,M.metal)
          m.box(u,.136,z,.626,.272,.614,silver,M.metal)
        }
        fruit(m,room,s*5.04,13.4,s,rng)
        fruit(m,room,s*5.04,4.63,-s,rng)
        for(let i=0;i<11;i++){
          const x=s*(9.6+i*3.052)
          checkout(m,room,x,24.3,s<0?11-i:12+i)
          if(i%3===0)room.person(x+1.033,24.579,-1.69,1+((i+(s>0?1:0))%6))
        }
        for(const u of [2.28,3.08]){
          const x=u*s
          room.block(x,24.57,.239,2.18,1.237)
          m.box(x,.123,24.57,.236,.245,2.246,navy,M.metal)
          for(const d of [-1,1]){
            m.box(x,.736,24.57+d*.973,.136,1.232,.119,silver,M.metal)
            m.box(x,1.36,24.57+d*.973,.141,.064,.148,0x73ffaa,M.light)
          }
          m.box(x,1.306,24.57,.116,.122,2.06,navy,M.metal)
          m.box(x,.813,24.57,.092,.56,1.726,blue,M.plaster)
        }
        for(let j=0;j<4;j++)trolleys(m,s*(4.59+j*.83),0,29.61)
        room.block(s*5.78,30.265,3.419,2.52,1.15)
        for(const x of [14.5,28])for(const v of [13,28]){
          m.box(s*x,5.22,v,.047,1.8,.047,charcoal,M.metal)
          sign(m,'3x2',s*x,4.026,v,2.416,1.867,red,yellow)
        }
        sign(m,'CAJAS',s*21.78,4.457,22.189,9.8,1.326,blue)
        m.box(s*24.913,1.595,d-.06,37.83,3.19,.137,navy,M.metal)
        sign(m,'GRACIAS POR TU VISITA',s*25.693,4.228,d-.292,29,1.286,blue)
      }
      room.block(0,d-.16,6.48,.32,3.45)
      for(const s of [-1,1]){
        m.at(pose(s*1.623,0,d-.132,Math.PI),()=>{
          m.box(0,1.706,0,3.228,3.419,.202,0x849fb2,M.glass)
          for(const x of [-1.579,1.579])m.box(x,1.74,.117,.127,3.475,.146,white,M.metal)
          m.box(0,1.216,.143,3.185,.247,.043,blue,M.metal)
        })
      }
      sign(m,'SALIDA',0,3.711,d-.21,5.816,.617,0x1c805a)
      storeSign(m,0,4.434,22.192,11.754)
      for(const u of [-4.56,4.56])m.box(u,5.652,21.714,.026,1.521,.024,0x434a4f)
      m.box(0,4.422,21.87,12.049,2.2,.301,white,M.metal)
      m.at(pose(0,0,21.584,Math.PI),()=>storeSign(m,0,4.434,.177,11.75))
      for(const [u,v,a,id] of [[-2.66,13.37,-1.46,2],[6.88,10.36,3.17,4],[2.43,4.12,1.47,5],
        [-8.22,5.01,1.46,3],[8.614,-10,-1.46,7],[-13.53,-16,1.428,6],[-5.46,-6.47,1.25,4],[15.34,-24.86,.16,3],
        [30.61,18.82,.33,2],[-14.768,23.54,1.21,5],[1.53,-17.21,1.46,6],[12.72,12.43,1.62,5]]){
        room.person(u,v,a,id)
      }
    }
  }
}
