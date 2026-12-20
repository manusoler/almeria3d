import { mappedBlock, districtView } from './parcelas.js'
import { M, tint } from './mesh.js'
import { pose } from './math.js'
import { panel } from './viviendas.js'
import { letters } from './lettering.js'
import { paving } from './suelo.js'
import { districtRooms } from './rooms.js'
import { museumRoom } from './arqueologia.js'

const marble=0xfff9ed,grey=0xd4d3c9,pine=0x304248,bronze=0x817360,glass=0x294959

// Las juntas y los cambios de aparejo dan escala a los grandes paños
// opacos. Las placas de las esquinas terminan en la arista de la parcela.
function cladding(m,w,h){
  const across=Math.ceil(w/2.63),up=Math.ceil((h+2.6)/1.44)
  const width=w/across
  for(let i=0;i<across;i++)for(let j=0;j<up;j++){
    const light=1-.0078*((19*i+7*j+i*j)%8)
    panel(m,(i+.5-across*.5)*width,h-1.44*(j+1),.027,width-.019,1.426,tint(marble,light),M.marble)
  }
  m.box(0,h,.02,w+.104,.126,.194,grey,M.marble)
}

function glazing(m,x,y,w,h,n){
  panel(m,x,y,.048,w,h,pine)
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    panel(m,u,y+.115,.062,w/n-.101,h-.22,i%3?glass:0x394e56,M.window)
    m.box(u-w/(2*n)+.031,y+h/2,.117,.072,h,.134,bronze,M.metal)
  }
  m.box(x+w/2-.022,y+h/2,.118,.074,h,.134,bronze,M.metal)
}

// Muestra de cerámica junto a la entrada. Perfil de torno y dos asas
// simétricas, con el interior de la boca y un apoyo en el pedestal.
function amphora(m){
  m.box(0,.419,0,1.462,1.131,1.462,0x948b82,M.marble)
  m.box(0,.982,0,1.556,.082,1.556,grey,M.marble)
  m.post(0,1.024,0,.137,.36,bronze,M.metal,16,.22)
  const clay=0xce7e4c
  m.loft([[1.09,.153],[1.28,.306],[1.97,.552],[2.28,.611],[2.38,.58],[2.53,.252],
    [2.91,.198],[2.94,.265],[3.02,.261],[3.04,.186],[2.94,.156]].map(([y,r])=>[y,r,r]),clay,M.plaster,22)
  m.post(0,2.911,0,.058,.154,0x60391f,M.rubber,18)
  for(const [y,r,d] of [[1.94,.552,.018],[2.02,.569,.028],[2.26,.616,.095],[2.398,.554,.018],[2.84,.216,.054]])
    m.post(0,y-d/2,0,d,r,0x773b29,M.plaster,22,y===2.398?r-.04:r+.012)
  for(const s of [-1,1]){
    let a=[s*.573,2.309,0]
    for(const [x,y] of [[.658,2.582],[.636,2.731],[.493,2.807],[.214,2.771]]){
      const b=[s*x,y,0]
      m.tube(a,b,.055,.057,clay,M.plaster,9)
      a=b
    }
  }
}

function forecourt({city,m,w,level,point,tree,base,height,yaw}){
  const y=level(0)
  museumRoom(city,point,base+y,yaw)
  glazing(m,0,y-.48,w-.62,4.27,11)
  for(const s of [-1,1]){
    m.box(3.43*s,y+1.754,.211,.152,3.98,.417,pine,M.metal)
    m.box(s*.145,y+1.319,.193,.041,1.252,.08,grey,M.chrome)
  }
  m.box(0,y+3.078,.164,w-.671,.087,.164,bronze,M.metal)
  m.box(0,y+3.914,1.916,w+.212,.406,3.926,grey,M.marble)
  m.box(0,y+3.98,3.925,w+.242,.225,.194,marble,M.marble)
  for(let j=-4;j<=4;j++)m.box(j*2.35,y+3.696,2.824,1.002,.041,.21,0xffedcd,M.lamp)
  city.addCeiling(...point(0,1.92),w,3.93,yaw,base+y+3.714)
  letters(m,'MUSEO DE ALMERÍA',[0,y+5.36,.083],[1,0],16.8,1.51,pine)
  const top=height-.875
  m.box(-2.51,top+.976,-6.983,16.337,4.083,13.43,marble,M.marble)
  m.box(-2.51,height+.563,-.226,15.913,.833,.13,pine,M.window)
  for(let i=-6;i<=6;i++)m.box(i*1.196-2.51,height+.56,-.114,.061,.9,.119,grey,M.metal)
  m.box(-2.51,height+1.718,-.347,16.486,.829,.612,grey,M.marble)
  // La pendiente de la plaza se conserva en las bandas de mármol.
  const site={m,on:(u,v,h)=>[u,level(u,v)+h,v]}
  for(let i=-2;i<=2;i++){
    const x=i*5.2
    paving(site,[[x-.096,.3],[x+.096,.3],[x+.096,29.3],[x-.096,29.3]],0xa39277,M.marble,-.057,2)
    for(const v of [6.9,14.4,22.4,29.1])paving(site,[[x-2.55,v],[x+2.55,v],[x+2.55,v+.161],[x-2.55,v+.161]],
      0xab997c,M.marble,-.058,2)
  }
  for(const s of [-1,1])for(const v of [7.6,15.2,23.1]){
    const x=s*13.9
    tree(x,v,'tree',6.26)
    tree(x-1.79*s,v,'bench',.84,-Math.PI/2*s)
  }
  if(city.site(...point(-7.8,6),1.6,1.6,yaw,0) && !city.objectAt(...point(-7.8,6),1.3)){
    m.at(pose(-7.8,level(-7.8,6),6,.194),()=>amphora(m))
    city.solid(...point(-7.8,6),1.47,1.47,yaw+.194,3)
  }
}

export function museum(world){
  const ok=mappedBlock(world,745.23,157.76,'Museo de Almería',
    {color:0xafa598,roof:grey,height:16.49,light:.48},site=>{
    const {m,w,yaw,level,height}=site
    cladding(m,w,height)
    if(w>18 && Math.sin(yaw)>.8)forecourt(site)
    else if(w>18 && Math.sin(yaw)<-.8){
      for(let j=0;j<3;j++)for(let i=-3;i<=3;i++)
        glazing(m,i*2.948,j*3.48+6.38,1.221,1.947,1)
      const y=level(0)
      glazing(m,-3.3,y-.129,12.28,3.47,7)
      panel(m,7.26,y-.33,.063,5.483,4.6,pine,M.shutter,[0,0,4,4])
      m.box(0,y+4.61,.417,w+.03,.322,1.76,marble,M.marble)
    }else if(w>20){
      const garden=Math.cos(yaw)<0
      glazing(m,0,level(0)+(garden?.614:1.824),w-3.54,garden?1.67:1.44,15)
      if(!garden)m.box(0,level(0)+3.447,.172,w-.38,.261,.609,marble,M.marble)
      else for(const i of [-1,0,1])glazing(m,i*3.11+5.164,10.158,1.436,2.414,1)
    }
  })
  if(ok)districtView(world.city,'Altamira','Museo de Almería',[708,127],[721,134],-.212,
    {roomId:districtRooms.museum,aliases:'arqueología arqueológico nube de Siret Los Millares El Argar'})
}
