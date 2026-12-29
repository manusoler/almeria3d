import { cafetera, servirCafe } from './cafe-aguja.js'
import { merienda, vitrinas } from './confiteria.js'
import { paño } from './levante-arquitectura.js'
import { letters } from './lettering.js'
import { distance, offset, pose } from './math.js'
import { M } from './mesh.js'
import { districtRooms, registerRoom } from './rooms.js'
import { aparador, araña, piano, retrato } from './salon-cupula.js'

const ancho=3.639,fondo=4.62,alto=4.092
const marfil=0xffeed9,rosa=0xe6b8ad,azul=0x203f72,nogal=0x482d27,oro=0xe7b458

function mesa(m,r,x,z){
  m.post(x,0,z,.039,.249,nogal,M.metal,14)
  m.post(x,.039,z,.712,.051,nogal,M.iroko,10)
  m.post(x,.751,z,.061,.477,oro,M.metal,20)
  m.post(x,.81,z,.011,.464,marfil,M.marble,20)
  r.block(x,z,.949,.949,.83)
  merienda(m,x,.822,z)
  for(const s of [-1,1]){
    const a=z+s*.673
    m.box(x,.467,a,.444,.087,.423,0xb96946,M.cloth)
    m.box(x,.429,a,.446,.048,.431,nogal,M.iroko)
    for(const i of [-1,1])for(const k of [-1,1]){
      const v=x+i*.201,b=a+k*.188
      m.post(v,0,b,k===s?1.056:.421,.023,nogal,M.iroko,7)
      if(k===s)m.ellipsoid(v,1.08,b,.034,.051,.034,oro,M.metal,7,5)
    }
    m.box(x,.994,a+s*.188,.453,.119,.047,nogal,M.iroko)
    for(let i=-1;i<=1;i++)m.box(x+.08*i,.725,a+s*.188,.044,.427,.037,oro,M.metal)
    r.block(x,a,.466,.444,1.119)
  }
}

function barra(m,r,cristal){
  const u=1.664
  m.box(u,.492,-.863,3.951,.987,.967,nogal,M.iroko)
  for(let i=0;i<83;i++)
    m.box(-.282+i*.0475,.518,-.367,.041,.901,.047,i%3?0xe7b47a:0xd9a067,M.iroko)
  m.box(u,.99,-.863,3.951,.044,1.022,oro,M.metal)
  m.box(u,1.038,-.863,3.951,.052,1.022,marfil,M.marble)
  m.box(1.194,.671,-.317,1.177,.32,.034,azul,M.porcelain)
  letters(m,'CAFÉ',[1.194,.664,-.293],[1,0],.78,.233,marfil)
  for(let i=0;i<3;i++){
    const x=2.238+i*.397
    m.box(x,1.121,-.851,.378,.113,.615,0xffe6ca)
    for(let j=0;j<5;j++)m.post(x,1.178,-1.082+j*.107,.037,.053,j%2?0xa35a2a:0xd89146,M.plaster,8)
    m.box(x,1.277,-1.151,.378,.198,.023,marfil)
    letters(m,['PASTAS','ANÍS','CANELA'][i],[x,1.282,-1.136],[1,0],.291,.067,nogal)
  }
  r.block(0,(-fondo-.292)/2,ancho*2,fondo-.292,1.187)
  r.block(-3.151,-.885,.974,.989,2.033)
  aparador(m,fondo)
  vitrinas(m,cristal)
  cafetera(m,r)
  r.person(-.638,-2.116,Math.PI-.109,7)
  r.person(2.566,-2.724,-2.827,3)
}

function salida(m){
  m.at(pose(0,0,fondo,Math.PI),()=>{
    for(const s of [-1,1]){
      m.box(s*.466,1.313,.064,.927,2.635,.118,azul,M.iroko)
      paño(m,s*.467,1.535,.125,.758,1.895,0x89b6ce,M.window)
      m.box(s*.131,1.177,.16,.044,.612,.092,oro,M.metal)
      m.box(s*2.236,1.506,.077,1.875,2.324,.114,azul,M.iroko)
      paño(m,s*2.236,1.507,.136,1.724,2.162,0xafcad9,M.window)
      for(const a of [-1,1])m.box(s*2.236+a*.876,1.637,.211,.339,2.711,.205,0x924451,M.cloth)
      m.box(s*2.236,2.876,.211,2.171,.278,.219,0xaa5365,M.cloth)
      m.box(s*2.236,2.737,.333,2.171,.022,.032,oro,M.cloth)
    }
    m.box(0,2.88,.059,1.232,.302,.084,azul)
    letters(m,'SALIDA',[0,2.878,.104],[1,0],.871,.219,marfil)
  })
}

function salon(m,r,techo,suelo,cristal){
  m.floor(0,0,0,ancho*2,fondo*2,0xd1a892,M.marble,[0,0,5,6])
  techo.box(0,alto+.082,0,ancho*2+.218,.164,fondo*2+.217,marfil,M.plaster)
  for(const s of [-1,1]){
    techo.box(0,alto/2,s*(fondo+.054),ancho*2,alto+.108,.108,s===-1?marfil:rosa,M.plaster)
    techo.box(s*(ancho+.054),alto/2,0,.108,alto+.108,fondo*2,rosa,M.plaster)
    m.box(s*(ancho-.041),.493,0,.082,.986,2*fondo,0x734131,M.iroko)
    m.box(s*(ancho-.067),.991,0,.128,.045,2*fondo,oro,M.metal)
    m.box(s*(ancho-.034),3.782,0,.083,.086,2*fondo,oro,M.metal)
    m.box(0,3.782,s*(fondo-.034),2*ancho,.086,.083,oro,M.metal)
    for(let i=0;i<5;i++){
      const z=3.702-i*1.711
      m.at(pose(s*(ancho-.027),0,z,s*Math.PI/2),()=>retrato(m,0,2.349,0,7+i+s))
    }
    const z=s*1.812
    m.box(0,3.875,z,ancho*2,.326,.124,azul,M.metal)
    for(const h of [3.692,4.049])m.box(0,h,z,ancho*2,.067,.328,azul,M.metal)
    araña(m,0,z,alto)
  }
  salida(m)
  r.block(0,fondo-.117,ancho*2,.234)
  mesa(m,r,-2.594,1.106)
  mesa(m,r,-2.594,3.224)
  mesa(m,r,2.565,3.176)
  piano(m,r,ancho)
  barra(m,r,cristal)
}

export function laCupula(city,{yaw,pared},vista){
  const origen=offset(pared,0,-fondo,yaw)
  const {access,carAccess,streetWalk,continueOnFoot}=vista
  vista.roomId=districtRooms.cupula
  registerRoom(city,vista.roomId,[...origen,1,yaw],city.land.base(...pared)+.106,{
    name:'La Cúpula',label:'La Cúpula',title:'La Cúpula · Granada, 41',
    aliases:'Centro cafetería confitería pastelería café palmeritas milhojas',
    carAccess,streetWalk,continueOnFoot,
    doors:[[0,fondo+distance(pared,access),2.412]],w:ancho,d:fondo,h:alto,
    entry:[0,fondo-1.071,-.183,.017],exit:[0,fondo-.283],exitDistance:0,
    exitAt:(x,z)=>Math.abs(x)<.969 && z>fondo-1.51?0:null,
    exitLabels:['Salir a la calle Granada'],glazed:true,draw:salon,
    arrivals:{CafeAguja:[1.193,.618,.003,.145]},
    hint:'Pasa la vitrina de pasteles y prueba la cafetera a la derecha.',
    ...servirCafe
  })
}
