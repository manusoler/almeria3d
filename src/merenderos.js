import { M, tint } from './mesh.js'
import { letters } from './lettering.js'
import { offset, pose, TAU } from './math.js'
import { seated } from './seated.js'
import { cafeTable } from './mobiliario.js'
import { promenadeV } from './carmen-plan.js'
import { beachBlock } from './paseo-mar.js'

const ivory=0xf5ebd8,pale=0xfffbef,peach=0xfedeb8,ink=0x1e2b2e,wood=0x855536,pine=0xd4a374
const glass=0x729ba0,gold=0xe7be79

export function parasol(m,x,y,z,r,h,cloth,straw=false){
  const n=straw?20:12
  m.post(x,y-.332,z,h+.381,r*.026,straw?wood:ivory,M.plaster,8)
  const pt=(i,d,k)=>[x+r*d*Math.cos(i*TAU/n),y+h+k*r,z+r*d*Math.sin(i*TAU/n)]
  for(let i=0;i<n;++i){
    const c=straw?i%2?pine:gold:(i%4===0?ivory:cloth)
    const a=pt(i,.49,-.067),b=pt(i+1,.49,-.067),v=pt(i,1,-.314),u=pt(i+1,1,-.314),q=pt(i+.5,1.02,-.277)
    m.tri([x,y+h,z],a,b,c,straw?M.iroko:M.cloth)
    m.tri(a,b,q,c,M.cloth)
    m.tri(v,q,a,c,M.cloth)
    m.tri(u,b,q,c,M.cloth)
    m.tube(pt(i,0,-.071),v,.012,.008,ivory,M.plaster,4,false)
    if(!straw){
      m.quad(u,q,pt(i+.5,1.02,-.389),pt(i+1,1,-.416),c,M.cloth)
      m.quad(q,v,pt(i,1,-.416),pt(i+.5,1.02,-.389),c,M.cloth)
    }else{
      for(let j=0;j<5;j++){
        m.tri(pt(i+j/5,.98,-.289),pt(i+(j+1)/5,1,-.299),
          pt(i+(j+.53)/5,1.04,-.398-.1*Math.sin(i+j*3)),j%2?pine:gold,M.cloth)
      }
    }
  }
  m.ellipsoid(x,y+h+.031,z,.056,.055,.056,wood,M.plaster,7,4)
}

function service(m,name,accent,w,rng,index){
  const paint=index%2?0xd4c19e:0xf9f1e0
  m.box(0,1.38,0,w,3.719,.243,paint,M.plaster)
  m.box(0,.348,0,w,1.452,.182,wood,M.iroko)
  for(const s of [-1,1]){
    for(let i=0;i<38;i++)m.box((i+.5-19)*w/38,.413,s*1.737,w/38-.015,1.342,.078,tint(pine,.618+rng()*.319),M.iroko)
    m.box(0,1.113,1.69*s,w+.199,.117,.703,ivory,M.marble)
    m.box(0,2.966,1.856*s,w+.689,.551,.181,accent,M.plaster)
    letters(m,name,[0,2.958,s*1.958],[s,0],w+.164,.562,pale,null,M.backlit)
    for(const f of [-1,1]){
      m.box(f*w*.478,1.965,1.43*s,.155,1.914,.167,wood,M.iroko)
      m.box(f*w*.411,1.376,1.56*s,.872,.423,.542,0xb7ae9e,M.metal)
      m.box(f*w*.411,1.825,1.556*s,.836,.491,.492,glass,M.window)
    }
    for(let j=0;j<3;j++){
      const y=1.169+j*.421
      m.box(0,y,.263*s,w-.241,.057,.342,ink,M.metal)
      for(let i=0;i<13;i++){
        const x=(i-6)*.398
        const c=[0x4d7139,0xc45c26,0xccb369,0x3f6977][(i+j)%4]
        m.post(x,y,.294*s,.212,.049,c,M.metal,6,.056)
        m.post(x,y+.211,.294*s,.109,.029,c,M.metal,6)
        m.post(x,y+.075,.294*s,.082,.061,ivory,M.plaster,6)
      }
    }
  }
  for(const s of [-1,1])m.box(.5*s*w,1.387,0,.159,3.211,3.435,accent,M.plaster)
  m.box(0,3.304,0,w+.981,.198,4.573,paint,M.iroko)
}

export function table(m,accent,id,style,armazon,nogal){
  m.post(0,0,0,.066,.288,ink,M.metal,10)
  m.post(0,.057,0,.632,.047,ink,M.metal,7)
  const woodwork=style%2===0 && !nogal
  const {surface,thickness,width,depth}=cafeTable
  m.box(0,surface-thickness/2,0,width,thickness,depth,nogal||pale,nogal?M.iroko:M.plaster)
  if(nogal){
    // Manteles individuales y respaldo negro en la terraza del Vicario.
    for(const s of [-1,1])m.box(0,surface+.004,s*.208,width-.057,.008,.342,accent,M.cloth)
  }else if(woodwork)for(let i=-2;i<=2;++i)m.box(i*.157,.772,0,.148,.019,.813,pine,M.iroko)
  for(const s of [-1,1]){
    const z=s*cafeTable.chair
    m.at(pose(0,0,z,s<0?Math.PI:0),()=>{
      const c=armazon??(style%2?ivory:ink)
      for(const x of [-.187,.187]){
        m.box(x,.237,-.153,.038,.481,.041,c,M.metal)
        m.box(x,.432,.188,.041,.866,.043,c,M.metal)
      }
      m.box(0,.441,0,.442,.057,.443,c,M.plaster)
      for(let k=0;k<3;k++)m.box(0,.654+k*.084,.188,.446,.076,.056,woodwork?pine:accent,M.plaster)
      if(id>0&&(s===1 || id%3))seated(m,0,.462,0,(id+(s<0?1:0))%7)
    })
    m.post(s*cafeTable.x,woodwork?.782:surface,s*cafeTable.z,cafeTable.plate,.154,nogal?0x34565d:ivory,M.marble,11)
    if(id){
      m.post(s*.153,.799,s*.192,.059,.093,s>0?0xc8804b:0x9cad34,M.plaster,7)
      m.post(-s*.225,.781,s*.179,.164,.063,0x88aaae,M.window,8)
    }
  }
}

// Pareja de la terraza con las tazas animadas. Las sillas se dibujan en
// la malla de la mesa y sus ocupantes siguen el nivel del tablero.
// Los estilos van del 1 al 9. El 0 es el jugador y su ropa no se comparte.
export function cafePair(city,[x,z],y,yaw,style,delay,charla=false){
  const residents=[-1,1].map(dir=>{
    const [u,v]=offset([x,z],0,dir*cafeTable.chair,yaw)
    const seat={side:0,feet:[0,0],cafe:true,delay:delay+(dir+1)*1.631}
    if(charla)seat.turno=dir
    return {x:u,z:v,y,yaw:yaw+(dir<0?Math.PI:0),style:(style+dir+8)%9+1,seat}
  })
  ;(city.tables??=[]).push({x,z,residents})
}

function bar(site,u,v,a,w,name,accent,index){
  const {m,p,city,rng,ground}=site,pt=(x,z)=>offset([u,v],x,z,a)
  const y=ground(u,v)+.159
  city.land.beachDeck(...p(u,v),w+.137,8.448,.66+a,y+.004,4.837)
  const shade=index===0||index===2||index===4
  const woodwork=index%2,canvas=woodwork?0xe8c892:pale
  const beam=woodwork?wood:ivory,h=3.884
  m.at(pose(u,y,v,a),()=>{
    const width=w*.422
    service(m,name,accent,width,rng,index)
    site.rect(u,v,width,3.59,3.429,a)
    for(const s of [-1,1]){
      const [x,z]=p(...pt(.784*s,1.047*s))
      city.vendors.push({x,y:y+.027,z,yaw:a+.66+(s>0?Math.PI:0),style:2+(index*2+(s>0?2:0))%6,phase:u*.19,gait:0,speed:0})
    }
    m.box(0,-.452,0,w,.899,8.35,0x98633e,M.iroko)
    m.floor(0,-.009,0,w,8.36,0xc19a75,M.iroko,[0,0,w/3.3,7])
    const entryWidth=w*.489
    for(const f of [-1,1]){
      const x=entryWidth*f
      for(const s of [-1,1]){
        m.box(x,h*.5,s*3.93,.156,h,.173,beam,M.iroko)
        m.tube([x,2.817,s*3.911],[x-f*1.155,h,s*3.97],.061,.071,beam,M.iroko,5)
        site.prop(...pt(x,s*3.93),.123,3.841)
        m.box(f*w*.25,h,s*3.938,w*.51,.216,.184,beam,M.iroko)
      }
      for(let j=0;j<3;++j)for(const d of [1,-1]){
        if(w<17&&d<0)continue
        const u=f*(w*.354+d*1.213),v=(j-1)*2.71
        const id=rng()>.57?1+Math.floor(rng()*6):0
        m.at(pose(u,0,v,0),()=>table(m,accent,id,index))
        site.rect(...pt(u,v),.693,1.997,id?1.286:.863,a)
      }
    }
    for(let i=-6;i<=6;i++){
      const u=i*w/12,z=3.751
      m.box(u,h-.189,0,.114,.243,8.15,beam,M.iroko)
      if(i<6){
        const c=shade?canvas:i%2?accent:canvas
        m.quad([u,h,z+.368],[u+w/12,h,z+.368],[u+w/12,h+.362,-.053],[u,h+.362,-.053],c,M.cloth)
        m.quad([u,h+.362,-.053],[u+w/12,h+.362,-.053],[u+w/12,h,-z-.368],[u,h,-z-.368],c,M.cloth)
      }
      for(const s of [-1,1]){
        const v=3.297+.132*Math.cos(i)
        m.post(u,v,s*z,h-v,.012,ink,M.metal,5)
        m.ellipsoid(u,v,s*z,.064,.096,.064,peach,M.lamp,7,4)
      }
    }
    for(const s of [-1,1]){
      m.box(0,3.493,s*4.043,width+.523,.601,.115,accent,M.iroko)
      letters(m,name,[0,3.487,s*4.112],[s,0],width+.231,.598,pale,null,M.backlit)
    }
  })
  city.addStep(...p(u,v),w,8.403,.66+a,y+.001)
  city.addCeiling(...p(u,v),w,8.471,.66+a,y+3.474)
  // Outlying beach tables rest on the sand at their own ground height.
  const row=index===0?5.828:7.263
  for(const k of [-1,1]){
    const q=pt(4.693*k,row)
    if(!site.clear(...q,.993) || ground(...q)<.491 || site.land.water(...p(...q)))continue
    site.at(...q,a,()=>{
      parasol(m,1.101,0,-.449,1.376,2.74,index===1?0xe2443e:accent,shade)
      table(m,accent,index+1,index)
    })
    site.rect(...q,.656,1.957,1.218,a)
    site.prop(...offset(q,1.101,-.449,a),.064,2.451)
  }
}

export function refreshments(world){
  const bars=[
    [390.41,18.069,.074,18.422,'EL PALMERAL',0x1c696d],
    [606.771,56.35,-.546,16.158,'IPANEMA',0x942e29],
    [849.057,45.924,.068,21.017,'EL SEVILLANO',0x76513f],
    [961.292,49.686,.057,14.276,'TERRAZA DEL MAR',0x2e637c],
    [1123.731,61.87,.061,20.913,'TÍO PEPE',0xa83523]
  ]
  bars.forEach(([u,...parameters],i)=>{
    beachBlock(world,u-23,u+23,zone=>bar(zone,u,...parameters,i),Math.max(31,parameters[0]-promenadeV(u)+21),365,.22)
  })
}
