import { M } from './mesh.js'
import { letters } from './lettering.js'
import { panel } from './viviendas.js'
import { bars } from './precinct.js'
import { mappedBlock, districtView } from './parcelas.js'
import { districtRooms } from './rooms.js'
import { cisternRoom } from './aljibe.js'

const white=0xfffaeb,stone=0xc4a480,green=0x245349,iron=0x253635

function gate({city,m,w,level,point,tree,yaw,base,height}){
  const y=level(0)
  panel(m,0,y-.314,.059,3.717,3.578,iron)
  m.box(0,y+1.027,.096,3.491,2.589,.12,green,M.iroko)
  bars(m,3.584,.13,y+1.974,1.261,green)
  for(const s of [-1,1]){
    const u=s*2.091
    for(let i=0;i<8;i++){
      const start=y+i*.466-.25
      m.box(u,start+.228,.137,.648,.454,.676,i%2?stone:0xddbc93,M.marble)
    }
    m.box(u,y+3.551,.123,.942,.23,.973,white,M.plaster)
    m.box(u,y+3.741,.121,.738,.171,.712,stone,M.marble)
    m.box(u,y+2.123,.51,.283,.62,.203,iron,M.metal)
    m.box(u,y+2.152,.627,.172,.51,.116,0xffdba1,M.lamp)
    m.post(u,y+3.715,.119,.351,.119,green,M.metal,8)
    m.ellipsoid(u,y+4.177,.124,.184,.236,.184,0xffe6bd,M.lamp,10,6)
    for(const k of [.353,.737])panel(m,s*.881,y+k,.18,1.579,.098,iron)
    for(const v of [3.7,10.36]){
      tree(s*7.521,v,'palm',8.364)
      tree(s*12.628,v,'tree',6.243)
    }
    tree(s*7.11,7.17,'bench',.84,-s*Math.PI/2)
    m.box(s*6.176,y+1.594,.097,6.212,1.082,.159,white,M.marble)
    panel(m,s*6.176,y+1.154,.187,6.04,.89,green,M.porcelain,[0,0,20,3])
    letters(m,s<0?'DEPÓSITOS DE AGUA':'SANTA ISABEL',[s*6.176,y+1.609,.213],[1,0],5.824,.703,white)
  }
  m.box(0,y+3.307,.136,4.323,.457,.699,stone,M.marble)
  m.box(0,y+3.671,.081,2.924,.673,.711,white,M.plaster)
  m.box(0,y+4.016,.12,3.227,.154,.862,stone,M.marble)
  letters(m,'1888',[0,y+3.658,.469],[1,0],1.872,.69,green)
  for(let i=-4;i<=4;i++)for(let j=0;j<6;j++){
    const u=5.2*i,v=-2.871-5.06*j
    m.post(u,height,v,.352,.433,white,M.plaster,8)
    m.post(u,height+.35,v,.261,.409,iron,M.metal,8)
    m.post(u,height+.594,v,.118,.537,stone,M.marble,8,.456)
  }
  cisternRoom(city,point,base+y,yaw)
}

export function santaIsabel(world){
  const ok=mappedBlock(world,733.11,-729.49,'Depósitos de Santa Isabel',
    {height:2.367,color:white,roof:0xbba389,light:.185},site=>{
    const {w,m,yaw,level,height}=site
    const entrance=Math.sin(yaw)<-.83 && w>40
    const n=Math.max(1,Math.round(w/5))
    for(let j=0;j<n;j++){
      const x=w*(j/n-.5),u=x+w/(2*n)
      if(!entrance || Math.abs(x)>2.622){
        const low=level(x)-.638
        m.box(x,(height+low)*.5,.018,.373,height-low,.311,0xe9daca,M.plaster)
        m.box(x,height+.141,.029,.485,.221,.473,stone,M.marble)
      }
      const a=level(x),b=level(x+w/n)
      m.quad([x,a-.739,.03],[x+w/n,b-.739,.03],[x+w/n,b+.542,.03],[x,a+.542,.03],
        stone,M.ashlar,[0,0,w/n/3,.52])
      if(entrance && Math.abs(u)>10){
        panel(m,u,height-.774,.09,1.138,.356,iron)
        for(let i=0;i<3;i++)panel(m,u,height-.754+i*.106,.108,1.159,.062,green,M.metal)
      }
    }
    m.box(0,height+.029,0,w+.123,.159,.411,stone,M.marble)
    if(entrance)gate(site)
  })
  if(ok)districtView(world.city,'Barrio Alto','Depósitos de Santa Isabel',[764.03,-729.7],[748.64,-725.34],-.035,
    {roomId:districtRooms.cistern,aliases:'aljibe aljibes agua'})
}
