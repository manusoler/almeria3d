import { mappedBlock, districtView } from './parcelas.js'
import { M, tint } from './mesh.js'
import { pose } from './math.js'
import { panel } from './viviendas.js'
import { letters } from './lettering.js'
import { marketName, marketPlot } from './quemadero-plan.js'
import { fruitStall } from './fruteria.js'

const cream=0xfff6df,wood=0xb18150,pine=0x284f41,iron=0x3a4141,blue=0x205369

function boxOfFish(m,x,y,z){
  m.box(x,y+.084,z,.816,.168,.52,0x538db2,M.metal)
  m.box(x,y+.16,z,.769,.064,.466,0xf5f8ee,M.plaster)
  for(let i=0;i<4;i++){
    const u=x-.264+i*.177
    m.ellipsoid(u,y+.216,z,.076,.044,.171,i%2?0xa9bbc0:0xc2ced0,M.metal,6,3)
    m.tri([u,y+.223,z+.082],[u-.068,y+.225,z+.224],[u+.069,y+.225,z+.224],0x526d7a,M.metal)
    m.ellipsoid(u,y+.251,z-.108,.014,.011,.014,iron,M.rubber,4,2)
  }
}

function produce(m,x,c){
  m.box(x,.804,.485,.82,.168,.504,wood,M.iroko)
  m.box(x,.896,.485,.759,.078,.469,tint(c,.6),M.plaster)
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){
    const u=x+(i-1.5)*.177,z=.491+(j-.5)*.21
    m.ellipsoid(u,.97,z,.091,.092,.096,tint(c,.82+((i*3+j)%5)*.066),M.plaster,6,3)
    if((i+j)%3===1)m.tri([u,1.055,z],[u+.068,1.091,z+.019],[u+.093,1.077,z-.04],0x598632)
  }
  m.box(x,.838,.756,.826,.07,.045,0xd4a573,M.iroko)
}

// Los toldos vuelan sobre la acera, los mostradores solo ocupan tramos
// libres de la plaza. Cada barraca apoya a la altura de su propio umbral.
function counter(site,x,w,index,plaza,[title,paint,goods,build]){
  const {city,m,point,level,yaw,base}=site
  const row=plaza||index%3?goods:-1
  const y=level(x,.48),dry=row===-1
  const left=level(x-w*.5),right=level(x+w*.5)
  const depth=plaza?1.713:.896
  const over=Math.max(y+2.626,Math.max(left,right)+2.46)
  const width=w-.118
  panel(m,x,y-.54,.024,w-.022,over-y+.82,paint,M.metal)
  if(dry){
    panel(m,x,y-.39,.066,width,over-y+.391,0xcac8b9,M.shutter,[0,0,width,2.4])
    panel(m,x,y+.113,.076,width,.071,iron)
  }else{
    const u=.027+(index%3)*.125
    panel(m,x,y-.46,.046,width,over-y+.46,cream,M.grocers,[u,row*.25+.007,u+.713,row*.25+.242])
    for(let i=-1;i<=1;i++)m.box(x+i*.492*width,(over+y-.47)/2,.098,.089,over-y+.48,.19,paint,M.metal)
  }
  m.box(x,over+.515,.164,w-.036,.825,.32,paint,M.metal)
  letters(m,title,[x,over+.558,.35],[1,0],width-.418,.727,cream)
  if(over+1.5<5.229){
    panel(m,x,over+1.118,.041,width-.48,.496,iron,M.window)
    for(let i=0;i<5;i++)panel(m,x,over+1.126+i*.105,.081,width-.52,.044,cream,M.metal)
  }
  const stripe=width/13
  if(!dry)for(let k=0;k<13;k++){
    const u=x-width/2+k*stripe,v=u+stripe,c=k%2?cream:tint(paint,1.24)
    m.quad([u,over,depth],[v,over,depth],[v,over+.311,.177],[u,over+.311,.177],c,M.cloth)
    panel(m,(u+v)/2,over-.118,depth,stripe,.119,c,M.cloth)
    m.tri([u,over-.113,depth],[v,over-.113,depth],[(u+v)/2,over-.211,depth],c,M.cloth)
  }
  if(!dry){
    city.addCeiling(...point(x,depth*.5),w,depth,yaw,base+over-.14)
    for(const s of [-1,1]){
      const u=x+s*(width*.5-.087)
      m.tube([u,over-.285,.145],[u,over,depth],.032,.032,iron,M.metal,5)
    }
    m.box(x,over+.014,.466,width*.75,.06,.122,0xffedc4,M.lamp)
  }
  if(build)return build(site,x)
  if(!plaza || dry || Math.abs(left-right)>.702 || city.net.surface(...point(x,.641),.89))return
  const mid=x+(index%2?.448:-.448)
  if(city.objectAt(...point(mid,.514),1.6))return
  m.at(pose(mid,y,0),()=>{
    m.box(0,.202,.374,2.75,1.084,.755,paint,M.plaster)
    m.box(0,.73,.407,2.865,.109,.822,cream,M.marble)
    for(let j=0;j<3;j++){
      const u=(j-1)*.924
      if(row===1)boxOfFish(m,u,.784,.488)
      else produce(m,u,[0xdf4330,0xffaa23,0xaac53b,0xffd450,0x76a658][(index+j)%5])
    }
    m.box(.96,1.153,.733,.52,.267,.083,iron)
    letters(m,row===1?'FRESCO':'HUERTA',[.96,1.153,.783],[1,0],.46,.136,cream)
  })
  city.solid(...point(mid,.415),2.82,.794,yaw,1.06)
}

const stands=[
  ['FRUTAS',0x773b5d,2],['ENCURTIDOS',0x337044,-1],['PESCADOS',0x286687,1],
  ['VERDURAS',0x385c41,2],['ULTRAMARINOS',0x9b4835,-1],['LA VEGA',0x98812c,2],['ACEITUNAS',0x3e5946,2]
]
const scales=['EL PESO JUSTO',0x973728,2,fruitStall]
export function quemadero(world){
  const local=world.city.map.source==='local'
  const [x,z]=local?marketPlot:[-287.09,-676.43]
  const ok=mappedBlock(world,x,z,marketName,
    {height:6.227,color:0xffe6bc,roof:0xce8965},site=>{
    const {w,m,yaw,height,level}=site
    m.box(0,height-.079,.078,w+.181,.236,.297,cream,M.plaster)
    if(w<12){
      const y=level(0)
      if(w>3.32){
        panel(m,0,y-.44,.035,w*.67,3.027,pine,M.shutter,[0,0,w,3])
        m.box(0,y+2.611,.142,w*.777,.338,.295,cream,M.marble)
      }
      return
    }
    const plaza=Math.sin(yaw)<0
    const span=w/stands.length
    for(let i=0;i<stands.length;i++){
      const x=(i-3)*span
      const stand=plaza && i===4?scales:stands[plaza?i:stands.length-1-i]
      counter(site,x,span,i,plaza,stand)
      const y=level(x)-.378
      m.box(x-span*.5,(height+y)/2,.006,.15,height-y,.2,cream,M.plaster)
    }
    if(!plaza)return
    for(let i=-3;i<=3;i++){
      const x=i*span
      m.box(x,height+.344,-5.612,span-.062,.866,5.08,pine,M.window)
      for(let j=-1;j<=1;j++)m.box(x+j*1.41,height+.332,-3.04,.093,.818,.092,cream,M.metal)
    }
    m.box(0,height+.839,-5.516,w+.083,.248,5.73,0xbd693d,M.tile)
    m.box(0,height-.083,.138,18.614,1.467,.461,cream,M.marble)
    m.box(0,height+.574,.227,18.888,.127,.533,pine,M.metal)
    letters(m,'MERCADO DEL QUEMADERO',[0,height-.082,.399],[1,0],17.832,1.213,pine)
  })
  if(!ok)return
  const {city}=world,{scale}=city.quemadero
  const angles=scale?[{key:'Balanza',description:'El peso justo',access:scale.access,face:scale.face,scale,
    activityInfo:{group:'games',title:'Pesar fruta en la balanza',icon:'scale',venue:'Mercado de El Quemadero',
      hint:'Combina mandarinas, peras y manzanas hasta dar con el peso exacto de tres pedidos.',
      aliases:'El peso justo frutería plaza de abastos'}}]:[]
  districtView(city,'El Quemadero','Plaza de Abastos',
    city.quemadero.access,local?[-287.8,-704.2]:[-280.4,-675.65],-.173,
    {aliases:'mercado puestos calle Restoy',angles})
}

function loadingBay({city,m,w,level,point,base,yaw},harbour){
  const gap=(w-.82)/7
  for(let i=-3;i<=3;i++){
    const x=i*gap,y=level(x),open=harbour?i!==-1:i===0 || i===2
    m.box(x,y+1.89,.089,5.888,4.413,.152,blue,M.metal)
    panel(m,x,y-.321,.18,5.526,4.193,open?0x4a5054:0xa8bec5,open?M.plaster:M.shutter,[0,0,5,4])
    if(open){
      panel(m,x,y-.25,.197,5.483,2.117,0x829799,M.porcelain,[0,0,15,6])
      panel(m,x,y+2.754,.244,5.512,1.108,0xe0e5e3,M.shutter,[0,0,4,.85])
      panel(m,x,y+2.714,.255,5.523,.092,iron)
      m.box(x,y+2.564,.243,2.812,.072,.264,0xd7ffff,M.lamp)
    }
    if(open && !harbour){
      for(const s of [-1,1]){
        const u=x+s*1.912
        if(city.net.surface(...point(u,1.018),1.2) || city.objectAt(...point(u,1.018),1))continue
        m.box(u,y+.041,.922,1.496,.165,1.24,wood,M.iroko)
        const count=i===2?3:2
        for(let k=0;k<count;k++)m.box(u,y+.232+.205*k,.94,1.197,.192,1.028,k%2?0x287f82:0xf9c94e,M.metal)
        boxOfFish(m,u,y+.139+count*.205,.97)
        city.solid(...point(u,.922),1.496,1.24,yaw,1.1)
      }
    }
    if(!harbour && i!==0)letters(m,'0'+(i+4),[x+3.379,3.126,.074],[1,0],.763,.681,blue)
    for(const s of [-1,1]){
      m.box(x+s*3.017,2.32,.155,.187,5.36,.342,0x99a6a9,M.metal)
      m.tube([x+s*3.017,3.957,.27],[x+s*3.017,4.771,2.702],.088,.09,blue,M.metal,5)
    }
  }
  m.box(0,4.92,1.419,w+.182,.255,3.14,cream,M.metal)
  m.box(0,4.897,2.947,w+.211,.394,.156,blue,M.metal)
  city.addCeiling(...point(0,1.48),w,2.97,yaw,base+4.753)
  for(let j=-15;j<=15;j++)m.box(j*w/31,5.82,.095,w/31-.075,.93,.124,0x395c69,M.window)
  m.box(0,6.527,.179,w+.35,.255,.564,cream,M.metal)
  m.box(0,5.773,2.934,28.981,2.091,.318,blue,M.metal)
  letters(m,harbour?'LONJA DE ALMERÍA':'LONJA DE PESCADO',[0,5.78,3.119],[1,0],26.228,2.08,cream)
  if(harbour)return
  // Cámara de hielo al extremo de la nave y condensadores de cubierta.
  m.box(-24.68,8.805,-13.21,12.115,4.689,14.428,0xd5e1df,M.siding)
  m.box(-24.68,11.186,-13.21,12.589,.231,14.932,blue,M.metal)
  letters(m,'HIELO',[-24.68,9.332,-5.95],[1,0],9,1.866,blue)
  for(let i=0;i<3;i++){
    const x=-14+i*5.106
    m.box(x,7.357,-5.213,4.077,1.472,4.18,cream,M.metal)
    for(let j=0;j<7;j++)panel(m,x,6.78+j*.156,-3.102,3.75,.071,iron,M.metal)
    m.post(x,8.051,-5.213,.167,1.543,iron,M.metal,14)
    m.tube([x,7.404,-7.111],[x,7.404,-11.12],.21,.21,0x98a6a6,M.metal)
  }
  m.tube([-18.931,7.415,-11.067],[-3.728,7.415,-11.067],.235,.235,0xb6bfc0,M.metal)
}

export function fishMarket(world){
  const ok=mappedBlock(world,-1713.89,539.25,'Lonja de pescado de Almería y fábrica de hielo',
    {height:6.62,color:0xe9f1ef,material:M.siding,roof:0xafbdbd},site=>{
    const {w,m,yaw}=site
    panel(m,0,-.846,.025,w,1.613,blue,M.porcelain,[0,0,w*3,4])
    m.box(0,6.486,.046,w+.035,.276,.19,blue,M.metal)
    if(w>51)loadingBay(site,Math.cos(yaw)>0)
    else if(w>6)for(let i=1,n=Math.floor(w/2);i<n;i++){
      panel(m,(i/n-.5)*w,3.521,.045,1.583,1.632,0x4b6979,M.window)
    }
  })
  if(ok)districtView(world.city,'Pescadería','Lonja y fábrica de hielo',[-1714.86,507.24],[-1721.44,527.63],-.113,
    {aliases:'puerto pesquero',angles:[{key:'Flota',description:'Dársena pesquera',access:[-1748,641],face:[-1742,571],pitch:.023}]})
}
