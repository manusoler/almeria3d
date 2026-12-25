import { M, Mesh, tint } from './mesh.js'
import { pose, random, TAU } from './math.js'
import { letters } from './lettering.js'
import { panel } from './viviendas.js'
import { districtRooms, registerRoom } from './rooms.js'
import { archaeology } from './museo-plan.js'

const {depth,galleries,ceiling,level,drawPlan,rise,width}=archaeology

const ivory=0xfffaeb,warm=0xe6d6ba,bronze=0x735640,wood=0xb88153,metal=0x334040
const red=0x923c30,umber=0x625246,blue=0x256b76

// Los soportes se articulan en el techo. Los dibujos son trazos originales
// de vasijas y puntas, con dos caras para verlos también desde las galerías.
function cloud(r){
  const rng=random(885)
  r.mobiles=[]
  for(let i=0;i<21;i++){
    const u=(i%7-3)*1.61,z=2.43+Math.floor(i/7)*2.42
    const [x,v]=r.point(u,z)
    const drop=8.53+1.346*Math.sin(i*.827)+rng()*.818
    const m=new Mesh(128)
    const line=(a,b,c,d,w=.017)=>{
      for(const s of [-1,1])m.tube([a,-drop+b,s*.026],[c,-drop+d,s*.026],w,w,bronze,M.iroko,4,false)
    }
    m.box(0,-drop,0,.961,1.261,.032,i%3?0xffe6be:0xf2ce92,M.plaster)
    m.box(0,.29-drop/2,0,.011,drop-.58,.011,metal,M.metal)
    m.box(0,-drop+.604,0,.326,.071,.065,bronze,M.metal)
    const silhouette=i%3===0?[[0,.472],[.156,.116],[.224,-.124],[.09,-.182],[.12,-.384],[0,-.441]]:
      i%3===1?[[.18,.415],[.09,.247],[.339,.137],[.302,-.161],[.079,-.44],[0,-.44]]:
        [[0,.269],[.356,.269],[.269,.083],[.064,.012],[.064,-.311],[.231,-.366],[0,-.366]]
    for(let j=1;j<silhouette.length;j++)for(const s of [-1,1]){
      const [a,b]=silhouette[j-1],[c,d]=silhouette[j]
      line(a*s,b,c*s,d)
    }
    if(i%3===1)line(-.18,.415,.18,.415)
    for(let k=0;k<4;k++)line(-.391,-.527+k*.038,-.163+k*.014,-.527+k*.038,.006)
    const phase=rng()*TAU,angle=r.yaw+.582*Math.sin(i*3.86)
    const motion=t=>pose(x,r.y+15.03,v,angle+.193*Math.sin(phase+t*.707),.016*Math.sin(t*.981+phase),.021*Math.cos(t+phase))
    r.mobiles.push({mesh:m,motion})
  }
}

function strata(m,r){
  const colors=[0x756b62,0x998267,0xc3a275,0x6a483d,0xbc8664,0xb8805d,0x816956,0xceb08b,
    0x7d5539,0xac6d4c,0xa48259,0x775849,0xdbb796,0xb68558,0xb5a991,0x998676]
  const x=.992,z=-1.882,w=3.156,d=2.569,rng=random(144)
  r.block(x,z,w+.428,d+.417,13.55)
  m.box(x,.217,z,w+.466,.434,d+.467,metal,M.metal)
  m.box(x,13.261,z,w+.258,.188,d+.282,metal,M.metal)
  for(let i=0;i<4;i++){
    const a=TAU*i/4,len=i%2?d:w,b=i%2?w:d
    m.at(pose(x-b/2*Math.sin(a),0,z+b/2*Math.cos(a),a),()=>{
      const p=(j,k)=>[-len/2+len*k/11,.402+.801*j+Math.sin(k*1.52+j)*.068*Math.sin(k*Math.PI/11),.063*Math.sin(k*Math.PI/11)*Math.cos(j*2.881+k)]
      for(let j=0;j<16;j++){
        for(let k=0;k<11;k++)m.quad(p(j,k),p(j,k+1),p(j+1,k+1),p(j+1,k),
          tint(colors[j],.9+rng()*.164),M.plaster,[k*.127,j*.27,k*.127+.127,j*.27+.27])
        for(let k=0;k<9;k++){
          const v=(rng()-.5)*(len-.332),h=.631+j*.801+rng()*.433
          m.ellipsoid(v,h,.061,.071+.079*rng(),.029+.053*rng(),.066,k%2?0xe0c897:0x684d3e,M.stone,5,3)
        }
        if(j%3===2){
          const v=(rng()-.5)*(len-1.42),h=.743+j*.801
          m.at(pose(v,h,.089,0,0,rng()-.5),()=>vessel(m,.42,j,false))
        }
      }
      for(const s of [-1,1])m.box(s*len*.5,6.712,.009,.138,12.989,.147,metal,M.metal)
      m.box(-len*.5+.143,6.712,.101,.038,12.924,.031,0xffdba1,M.light)
      letters(m,'ESTRATIGRAFÍA',[0,.246,d*.056+.113],[1,0],len-.16,.319,ivory)
    })
  }
}

function vessel(m,scale,kind,full=true){
  const profile=kind%3===0?[[0,.199],[.074,.159],[.128,.074],[.469,.053],[.521,.178],[.689,.364],[.82,.407]]:
    kind%3===1?[[0,.124],[.078,.172],[.537,.362],[.686,.344],[.792,.114],[.989,.156]]:
      [[0,.199],[.083,.295],[.286,.501],[.499,.421],[.571,.404],[.627,.466]]
  const [high,lip]=profile.at(-1),c=[0x814e3c,0xb3754c,0x684035,0x836044,0xb99564][kind%5]
  const rings=profile.concat([[high+.024,lip-.021],[high-.033,lip-.065],[high-.213,.064]])
  m.loft(rings.map(([h,w])=>[h*scale,w*scale,w*scale]),c,M.plaster,full?22:9)
  m.post(0,scale*(high-.207),0,.017,scale*.102,0x3e2d22,M.rubber,12)
  if(!full)return
  for(const [h,w] of profile.slice(-3))m.post(0,h*scale,0,.014,(w+.005)*scale,0x593b2b,M.plaster,22)
  if(kind%3===1)for(const s of [-1,1]){
    const pts=[[.12,.969],[.291,.947],[.326,.851],[.255,.717]]
    for(let i=1;i<pts.length;i++){
      const pt=([a,b])=>[a*scale*s,b*scale,0]
      m.tube(pt(pts[i-1]),pt(pts[i]),.028*scale,.029*scale,c,M.plaster,7)
    }
  }
}

function millares(m){
  const circle=(r,h,dx,dz,n,tower=false)=>{
    for(let i=1;i<n;i++){
      const a=i*TAU/n,x=dx+r*Math.sin(a),z=dz+r*Math.cos(a)
      m.at(pose(x,.012,z,-a),()=>m.box(0,h*.5,0,r*TAU/n+.009,h,.082,warm,M.ashlar))
      if(tower && i%5===1)m.post(x,0,z,h+.082,.154,0xc59567,M.stone,9,.137)
    }
  }
  m.box(0,0,0,4.259,.136,3.546,0xc99c6b,M.dirt)
  circle(1.621,.274,0,0,34,true)
  circle(.773,.387,-.433,-.364,19,true)
  for(const [x,z,r] of [[-.336,-.292,.276],[.649,-.651,.27],[.786,.101,.257],
    [1.124,.616,.196],[-.747,.802,.217],[-.24,.963,.176],[.29,.733,.219]]){
    m.post(x,.063,z,.283,r,ivory,M.stone,13)
    m.post(x,.321,z,.216,r+.047,wood,M.iroko,14,.01)
    m.box(x,.149,z+r,.077,.157,.032,umber)
  }
}

function casework(m,r,glass,x,z,a,kind){
  const y=r.storey,wide=kind===1,w=wide?4.7:3.76,d=wide?3.92:1.291
  r.block(x,z,w,d,2.426,a)
  m.at(pose(x,y,z,a),()=>{
    m.box(0,.384,0,w,.768,d,kind===2?metal:umber,M.iroko)
    m.box(0,.819,0,w+.071,.108,d+.071,warm,M.marble)
    if(wide)m.at(pose(0,.928,0),()=>millares(m))
    else for(let j=0;j<3;j++){
      const u=(j-1)*1.218,h=j===1?.107:.194
      m.box(u,.861+h*.5,0,1.01,h,.87,ivory,M.marble)
      m.at(pose(u,.863+h,0,.281),()=>vessel(m,j===1?1.269:.921,kind+j))
      m.at(pose(u,.923,.512,0,.816),()=>{
        m.box(0,0,0,.514,.194,.028,ivory)
        letters(m,'Nº '+(kind*3+j),[0,0,.031],[1,0],.46,.154,metal)
      })
    }
    const h=wide?1.898:2.551
    for(const s of [-1,1])for(const t of [-1,1])
      m.box(s*w/2,(h+.84)/2,t*d/2,.045,h-.84,.04,metal,M.metal)
    m.box(0,h,0,w+.11,.099,d+.11,metal,M.metal)
    m.box(0,h-.061,d*.39,w-.129,.032,.081,0xffefbf,M.light)
    letters(m,wide?'LOS MILLARES':kind===2?'EL ARGAR':'CERÁMICA',[0,.505,d/2+.033],[1,0],w-.39,.492,ivory)
  })
  for(const s of [-1,1])glass.at(pose(x,y,z,a+(s<0?Math.PI:0)),()=>{
    panel(glass,0,.871,d/2,w,wide?.993:1.675,0x82968e,M.autoGlass)
  })
}

function hall(m,r,roof,tiles){
  tiles.floor(0,0,0,width*2,depth*2,0xded7c7,M.porcelain,[0,0,17,29])
  for(const s of [-1,1]){
    roof.box(s*(width+.081),7.58,0,.158,15.277,depth*2,ivory,M.plaster)
    roof.box(0,7.58,s*(depth+.079),width*2+.42,15.28,.157,ivory,M.plaster)
    roof.box(s*8.616,14.797,0,4.246,.761,36.03,warm,M.plaster)
    for(let i=0;i<=2;i++){
      const y=i*rise
      m.box(s*(width-.039),y+1.837,0,.069,3.712,35.916,0xdbcdb9,M.marble)
      m.box(s*(width-.112),y+.129,0,.143,.216,35.869,bronze,M.metal)
      for(let j=-5;j<=5;j++){
        m.box(s*(width-.111),y+1.877,j*3.237,.109,3.662,.046,0x96836c,M.metal)
      }
    }
  }
  roof.box(0,15.076,0,13.211,.154,36.043,0xd2e5e9,M.light)
  for(let i=-6;i<=6;i++){
    const v=i*2.878
    m.box(0,14.71,v,13.482,.55,.211,wood,M.iroko)
    for(const s of [-1,1]){
      m.tube([0,14.934,v],[s*6.66,13.931,v],.121,.122,wood,M.iroko,6)
      m.box(5.617*s,13.938,v,.687,.068,.134,0xffe1b4,M.light)
    }
  }
  for(let i=0;i<3;i++){
    const c=[blue,red,umber][i],y=rise*i
    r.storey=y
    // Hasta el borde de las luces verticales, por delante del tabique.
    r.block(0,-17.67,width*2,.66,3.86)
    m.box(0,y+1.94,-17.714,width*2-.22,3.831,.381,c,M.plaster)
    letters(m,['MUSEO DE ALMERÍA','1    LOS MILLARES','2    EL ARGAR'][i],[0,y+3.281,-17.489],[1,0],15.184,1.075,ivory)
    if(i>0){
      // La repisa y el vuelo de las vasijas cierran el paso por igual.
      r.block(0,17.42,width*2,1.16,3.86)
      m.at(pose(0,y,17.704,Math.PI),()=>{
        m.box(0,1.933,0,width*2-.22,3.829,.38,c,M.plaster)
        letters(m,i===1?'EDAD DEL COBRE':'EDAD DEL BRONCE',[0,3.247,.221],[1,0],12.831,1.026,ivory)
        for(let j=-5;j<=5;j++){
          const x=j*1.72
          m.box(x,1.378,.253,1.45,1.76,.126,warm,M.marble)
          m.at(pose(x,.876,.31),()=>vessel(m,1.171,j+6+i,false))
        }
      })
    }
    for(const s of [-1,1])m.box(8.121*s,y+1.929,-17.361,.137,3.748,.04,0xffdb9e,M.light)
  }
  r.storey=null
  m.at(pose(0,0,17.963,Math.PI),()=>{
    panel(m,0,0,0,13.61,3.83,0x4c6069,M.window)
    for(let i=-4;i<=4;i++)m.box(i*1.661,1.816,.069,.094,3.772,.147,metal,M.metal)
    m.box(0,3.154,.181,3.27,.754,.101,0x256657,M.metal)
    letters(m,'SALIDA',[0,3.177,.256],[1,0],2.753,.658,ivory)
  })
}

function visit(m,r,roof,tiles,glass){
  hall(m,r,roof,tiles)
  galleries(m,r,glass)
  cloud(r)
  strata(m,r)
  for(const [level,x,z,yaw,kind] of [
    [0,-5.64,-15.71,0,3],[0,2.86,-15.71,0,4],[0,-4.41,1.37,Math.PI/2,5],
    [1,0,-14.481,0,1],[1,-5.53,-16.22,0,6],[1,5.53,-16.22,0,3],
    [2,-4.26,-15.861,0,7],[2,.627,-15.861,0,2],[2,5.487,-15.861,0,8],
    [2,3.456,16.217,Math.PI,2],[2,-3.334,16.217,Math.PI,5]]){
    r.storey=level*rise
    casework(m,r,glass,x,z,yaw,kind)
  }
  for(const [floor,u,v,a,style] of [[0,3.31,1.52,-.65,7],[0,-3.56,-13.913,-.77,3],
    [1,3.794,-13.743,-1.426,5],[2,-2.61,14.73,2.6,6]]){
    r.storey=floor*rise
    r.person(u,v,a,style)
  }
  r.storey=null
}

export function museumRoom(city,point,y,yaw){
  const site=[...point(0,-depth),1,yaw]
  registerRoom(city,districtRooms.museum,site,y,{
    name:'Museo de Almería',label:'Museo',title:'Arqueología',w:width,d:depth,h:15.01,stacked:true,polished:true,
    doors:[[-2.176,depth+1.62,4.42]],entry:[-1.27,6.55,.09,-.362],exit:[0,17.91],
    exitAt:(x,z,y)=>y<.08 && z>15.814 && Math.abs(x)<4.419?0:null,exitLabels:['Salir a la plaza'],
    level,ceiling,drawPlan,draw:visit
  })
}
