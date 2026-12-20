import { rosette } from './guitarra.js'
import { letters } from './lettering.js'
import { guitarRoom } from './luteria.js'
import { districtRooms } from './rooms.js'
import { pose } from './math.js'
import { M, tint } from './mesh.js'
import { districtView, mappedBlock } from './parcelas.js'

const name='Museo de la Guitarra',ivory=0xfff3d9,stone=0xe6d7bd,iron=0x393734
const oxide=0x854431,steel=0x69423a,glass=0x304451
function skin({m,w,height,level}){
  const n=Math.max(1,Math.round(w/1.53)),base=Math.min(level(0),level(-w/2),level(w/2))-.59
  const sill=5.17
  for(let i=0;i<n;i++){
    const u=((i+.5)/n-.5)*w
    m.box(u,(sill+base)/2,.049,w/n-.018,sill-base,.071,tint(oxide,.88+Math.sin(u*19)*.062),M.metal)
    for(let j=0;j<4;j++)m.box(u,sill+.719+1.419*j,.012,w/n-.019,1.396,.101,
      tint(stone,.978+.036*Math.cos(u*73+j)),M.plaster)
    for(const y of [sill-.167,base+1.287])
      for(const s of [-1,1])m.box(u+s*(.5*w/n-.087),y,.088,.024,.024,.012,iron,M.metal)
  }
  m.box(0,sill,.053,w,.098,.182,iron,M.metal)
  m.box(0,height-.126,.039,w,.259,.166,ivory,M.plaster)
  if(w>1.5)for(let i=0,j=Math.ceil(w/2.624);i<j;i++){
    const u=w*((i+.5)/j-.5)
    m.box(u,7.994,.087,.427,3.124,.068,iron,M.metal)
    m.box(u,7.994,.128,.303,2.978,.05,glass,M.glass)
    m.box(u,7.106,.151,.406,.087,.061,steel,M.metal)
    m.box(u,6.422,.144,.492,.102,.244,ivory,M.plaster)
  }
}

function door(m,y){
  m.at(pose(0,y,.102),()=>{
    m.box(0,1.508,.009,3.556,3.139,.059,iron,M.metal)
    for(const s of [-1,1]){
      m.box(s*1.759,1.538,.112,.187,3.204,.252,0xa2432c,M.metal)
      m.box(s*.819,1.473,.054,1.553,2.812,.055,glass,M.glass)
      m.box(s*.144,1.363,.173,.045,.926,.06,0xc0ad9c,M.metal)
      for(const h of [.944,1.788])m.box(s*.144,h,.122,.042,.042,.134,iron,M.metal)
    }
    m.box(0,3.163,.251,3.881,.2,.767,0xc96640,M.metal)
    m.box(0,3.047,.465,3.237,.048,.224,0xffcb76,M.lamp)
    m.box(0,1.499,.092,.043,2.921,.03,iron,M.metal)
    for(let i=0;i<6;i++)m.box(0,1.94+i*.038,.087,3.18,.014,.006,0xd4ac73,M.metal)
    letters(m,'ENTRADA',[0,2.498,.097],[1,0],1.412,.327,ivory)
  })
}

function panel(m){
  m.box(0,5.439,.238,2.651,7.12,.111,0x184747,M.metal)
  for(const s of [-1,1])m.box(0,5.44+s*3.554,.223,2.821,.07,.111,iron,M.metal)
  m.at(pose(0,5.164,.314),()=>{
    m.tube([0,0,-.021],[0,0,.001],.826,.826,0x282320,M.plaster,32)
    rosette(m,.821)
  })
  for(let i=0;i<6;i++)m.box((i-2.5)*.177,4.068,.339,.022,4.302,.023,0xffde9d,M.metal)
  letters(m,'SEIS',[0,8.094,.307],[1,0],2.119,.714,ivory)
  letters(m,'CUERDAS',[0,7.358,.307],[1,0],2.366,.47,0xf5c376)
}

export function guitarMuseum(world){
  const {city}=world
  let gate
  const ok=mappedBlock(world,-312.47,285.33,name,{height:11.111,color:0xbbad97,light:.3},site=>{
    const {w,m,yaw,point,level,base}=site
    if(yaw<-2.47){
      skin(site)
      if(w>9.33){
        letters(m,'MUSEO DE LA GUITARRA',[0,3.674,.097],[1,0],8.844,.881,ivory)
        letters(m,'ALMERÍA',[2.351,2.776,.097],[1,0],3.526,.422,0xe7b374)
      }else if(w>8.34 && w<9){
        m.at(pose(-1.02,0,0),()=>panel(m))
      }else if(w>3.9 && w<4.2){
        const y=level(0,.369)-.075
        door(m,y)
        gate={point,yaw,y:y+base}
      }
    }else if(w>2.42){
      m.box(0,10.94,.04,w,.2,.131,ivory,M.plaster)
      for(const y of [2.91,6.1,9.21])m.box(0,y,.042,w*.719,.548,.049,steel,M.metal)
    }
  })
  if(!ok || !gate)return
  const {point}=gate
  guitarRoom(city,gate,name)
  districtView(city,'Casco histórico',name,[-317,263.43],point(0,0),-.267,{
    roomId:districtRooms.guitar,aliases:'guitarra museo musica arte cuerdas taller luteria ronda beato diego ventaja'
  })
}
