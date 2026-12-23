import { chair } from './butacas.js'
import { conducting } from './batuta.js'
import { players, podium, score, stage, title } from './cuarteto.js'
import { letters } from './lettering.js'
import { clamp, offset, pose, TAU } from './math.js'
import { M, tint } from './mesh.js'
import { registerRoom } from './rooms.js'

const ivory=0xf5ebd7,teal=0x143a42,brass=0xe7b864,wood=0xb36a37,oak=0xd49b5b
const red=0x982e36,black=0x181a24,iron=0x31343c,warm=0xffe6af
const width=6.75,depth=10.12,h=6.86
const lip=-1.42,tread=.329
const top=(u,v)=>stage/3*clamp(Math.ceil((lip-v)/tread),0,3)

// La partitura del atril y el motivo de la pared usan las mismas alturas
// que tocan los instrumentos. Cada página muestra el arranque de la obra.
function staff(m,x,y,z,w,v,part,bar,color){
  for(let i=-2;i<=2;i++)m.box(x,y+i*v,z,w,v*.086,v*.086,color)
  const base=[71,64,57,43][part]
  for(let i=0;i<6;i++){
    const at=6*bar+i,n=score[part][at]
    if(n===score[part][at-1])continue
    const a=x+w*(i*.154-.36),b=y+(n.pitch-base)*v*.302
    m.ellipsoid(a,b,z+v*.083,v*.644,v*.444,v*.111,color,M.plain,9,4)
    if(n.length<3)m.box(a+.573*v,b+1.037*v,z+v*.12,v*.134,2.14*v,.167*v,color)
  }
}

function stand(m,x,z,a,part){
  const high=part<0,y=high?1.115:.864
  m.at(pose(x,stage,z,a),()=>{
    for(let i=0;i<3;i++){
      const b=i*TAU/3
      m.tube([0,.164,0],[.232*Math.sin(b),.016,.232*Math.cos(b)],.016,.012,black,M.metal,6)
    }
    m.post(0,.068,0,y-.107,.016,iron,M.metal)
    m.post(0,y-.353,0,.079,.026,black,M.rubber)
    m.at(pose(0,y,0,0,.61),()=>{
      m.box(0,0,0,.554,.302,.017,black,M.metal)
      m.box(0,-.159,.022,.576,.018,.064,iron,M.metal)
      for(const s of [-1,1]){
        const u=.111*s
        m.box(u,-.004,.012,.217,.279,.007,ivory,M.plaster)
        m.box(u,.108,.017,.106,.007,.002,black)
        for(let i=0;i<4;i++)staff(m,u,.063-i*.057,.018,.193,.0067,high?i:part,(s+1)*2+(high?0:i),iron)
      }
    })
  })
}

function orchestra(m,r){
  for(const [i,{x,z,a}] of players.entries()){
    m.at(pose(x,stage,z,a),()=>{
      for(const k of [-1,1]){
        for(const s of [-1,1])m.tube([k*.209,0,s*.207],[k*.186,.423,s*.164],.014,.016,iron,M.metal,7)
        m.tube([k*.198,.41,.178],[k*.198,.873,.252],.015,.014,iron,M.metal,7)
      }
      m.box(0,.413,-.019,.442,.075,.414,black,M.cloth)
      m.box(0,.791,.234,.457,.21,.057,black,M.cloth)
    })
    r.block(x,z,1.26,1.081,1.62,a)
    const [u,v]=offset([x,z],i===3?.474:-.174,-.951,a)
    stand(m,u,v,a,i)
    r.block(u,v,.571,.377,1.046,a)
  }
  m.box(0,stage+.046,podium,1.234,.092,1.125,wood,M.iroko)
  m.floor(0,stage+.094,podium,1.174,1.067,teal,M.cloth)
  for(const side of [-1,1])m.box(.603*side,stage+.091,podium,.024,.013,1.141,brass,M.metal)
  stand(m,0,podium-.691,0,-1)
  r.block(0,podium-.691,.58,.421,1.315)
}

function auditorium(m,r){
  m.floor(0,0,0,width*2,depth*2,0x44404a,M.cloth,[0,0,8,11])
  for(let i=0;i<3;i++){
    const edge=lip-tread*i
    m.box(0,stage*(i+.98)/3/2-.003,(edge-depth)*.5,width*2,stage*(i+1.02)/3+.006,depth+edge,wood,M.iroko)
    m.box(0,stage*(i+1)/3-.013,edge,width*2,.021,.029,brass,M.metal)
    for(const k of [-1,1])for(const x of [1.01,5.851])
      m.box(k*x,(i+.411)*stage/3,edge+.024,.21,.037,.021,warm,M.lamp)
  }
  const front=lip-2*tread
  m.floor(0,stage+.001,(front-depth)/2,2*width,front+depth,oak,M.iroko,[0,0,6,11])
  for(const k of [-1,1]){
    for(const x of [1.053,5.562])m.floor(k*x,.002,4.35,.043,11.347,brass,M.cloth)
    for(let row=0;row<8;row++){
      const z=.469+row*1.022
      for(let j=0;j<7;j++){
        const x=k*(1.546+j*.579)
        chair(m,x,0,z,0,tint(red,1+(j%3)*.035))
      }
      r.block(k*3.283,z,4.125,.725,1.016)
    }
  }
  const [seat]=r.arrivals.Ensayo
  // Placa a los pies de la butaca desde la que se escucha el ensayo.
  m.floor(seat,.003,-.288,1.425,.346,teal)
  letters(m,'ENSAYO',null,[1,0],1.22,.232,brass,(u,v)=>[seat+u,.005,-.288-v])
  m.at(pose(0,0,depth-.077,Math.PI),()=>{
    m.box(0,1.356,0,3.664,2.712,.082,iron,M.metal)
    for(const s of [-1,1]){
      m.box(s*.873,1.289,.063,1.703,2.528,.075,wood,M.iroko)
      m.box(s*.88,1.091,.131,1.58,.054,.096,brass,M.metal)
      m.box(3.721*s,1.597,.076,1.21,1.73,.085,teal)
      letters(m,'CUARTETO',[3.721*s,2.141,.135],[1,0],.983,.173,ivory)
      staff(m,s*3.721,1.637,.133,1.047,.082,0,0,brass)
      letters(m,'SAN ISIDRO',[3.721*s,1.136,.135],[1,0],1.076,.14,ivory)
    }
    m.box(0,2.96,0,1.11,.34,.134,0x237357,M.light)
    letters(m,'SALIDA',[0,2.96,.071],[1,0],1,.289,ivory)
  })
}

function panels(m,r){
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2,w=i%2?depth:width
    m.at(pose(...(i%2?[Math.sin(a)*width,0,0]:[0,0,-Math.cos(a)*depth]),a),()=>{
      m.box(0,h/2,-.083,2*w,h,.166,i===0?teal:0x49332c,M.plaster)
      for(const y of [.109,3.745,6.43])m.box(0,y,.024,2*w,.116,.119,wood,M.iroko)
      if(i%2)for(let j=-5;j<=5;j++){
        const u=j*1.819
        m.box(u,1.825,.024,1.748,3.56,.078,wood,M.iroko)
        for(let k=-4;k<=4;k++){
          const d=.094+.056*Math.cos(k*.746)
          m.box(u+k*.187,4.964,.074,.134,2.236,d,oak,M.iroko)
        }
        if(j%2===0){
          m.box(u,2.54,.11,.271,1.066,.148,iron,M.metal)
          m.box(u,2.536,.186,.134,.94,.068,warm,M.lamp)
        }
      }
    })
  }
  for(const k of [-1,1]){
    const a=k*.574
    m.at(pose(k*5.19,stage,-8.984,a),()=>{
      for(let i=-7;i<=7;i++){
        const x=i*.225,height=4.624+.446*Math.cos(x*1.346)
        m.box(x,height*.5,0,.213,height,.15,i%3?wood:oak,M.iroko)
        m.box(x,height-.033,.087,.209,.066,.044,brass,M.metal)
      }
    })
    r.block(k*5.19,-8.984,3.375,.19,5.152,a)
    for(let i=0;i<7;i++){
      const x=k*(2.494+.195*i),height=4.894-.19*i
      m.box(x,stage+height*.5,-depth+.098,.134,height,.194,oak,M.iroko)
    }
  }
  const z=-depth+.111
  letters(m,'JULIÁN ARCAS',[0,3.962,z],[1,0],4.251,.606,ivory)
  letters(m,'SALA DE AUDICIONES',[0,3.372,z],[1,0],3.76,.296,brass)
  staff(m,0,4.786,z,2.634,.119,0,0,brass)
}

function reflectors(m){
  m.box(0,h+.062,0,2*width,.124,2*depth,0x382a29,M.plaster)
  for(let row=0;row<8;row++){
    const z=8.752-row*2.444
    for(const i of [-1,0,1]){
      m.at(pose(i*4.102,h-.753,z,0,row>=5?-.262:.092,-i*.166),()=>{
        m.box(0,0,0,3.836,.202,1.754,ivory,M.plaster)
        m.box(0,.077,.882,3.91,.121,.037,oak,M.iroko)
        for(const k of [-1,1]){
          m.post(1.122*k,-.143,0,.061,.17,iron,M.metal,12)
          m.post(1.122*k,-.148,0,.011,.136,warm,M.lamp,12)
          m.post(1.27*k,.099,0,1.092,.014,black,M.metal,5)
        }
      })
    }
  }
}

const hall={
  ...conducting,front:Math.PI,rotate:Math.PI,
  w:width-.175,d:depth-.18,h,aim:1.524,reach:.594,
  title:'Sala de audiciones',label:'Julián Arcas',
  entry:[0,8.739,0,.145],exit:[0,depth-.264],
  level(x,z){return top(x,z)+(Math.abs(x)<.617 && Math.abs(z-podium)<.562?.094:0)},
  draw(m,r,roof){
    auditorium(m,r)
    panels(m,r)
    orchestra(m,r)
    reflectors(roof)
  },
  drawPlan(g){
    g.fillStyle='#ffcb56'
    g.fillRect(-.693,podium-.628,1.386,1.256)
    g.fillRect(this.arrivals.Ensayo[0]-.467,-.389,.934,.765)
  }
}

// En el plano local el camino público cruza la marquesina y sigue hasta
// el patio. La sala se abre al fondo, junto al ala de las aulas.
export function concertEntrance(site){
  const {m,city,y,s,a,point,block,survey}=site
  const x=survey?-4.713:-9.963,z=survey?-39.705:-5.127,w=survey?5.948:6.492
  if(!survey){
    m.box(x,4.118,z+.784,w+.453,.234,4.942,ivory,M.plaster)
    m.box(x,2.025,z+2.641,w,4.114,.487,wood,M.iroko)
    m.box(x,4.256,z-1.687,w+.472,.153,.094,brass,M.metal)
  }
  m.at(pose(x,0,z,Math.PI),()=>{
    m.box(0,1.971,-1.42,w,4.14,2.822,0xb99772,M.plaster)
    m.box(0,2.922,.039,w-.046,.841,.153,teal,M.metal)
    letters(m,'SALA DE AUDICIONES',[0,2.933,.133],[1,0],w-.378,.535,ivory)
    m.box(0,1.243,.031,3.346,2.486,.147,iron,M.metal)
    for(const k of [-1,1]){
      const u=.811*k
      m.box(u,1.216,.099,1.572,2.391,.058,0x243b4c,M.glass)
      m.box(u,.266,.144,1.573,.454,.047,wood,M.iroko)
      for(const i of [-1,1])m.box(u+i*.756,1.214,.157,.056,2.419,.066,wood,M.iroko)
      m.box(k*.207,1.088,.239,.045,.58,.062,brass,M.chrome)
      m.box(2.293*k,1.513,.068,.994,1.465,.139,teal,M.metal)
      m.box(2.293*k,1.513,.146,.891,1.37,.024,k>0?red:ivory,M.plaster)
      const ink=k>0?ivory:teal
      letters(m,'CUARTETO',[2.293*k,1.993,.163],[1,0],.821,.149,ink)
      staff(m,2.293*k,1.682,.165,.799,.062,0,0,k>0?brass:red)
      for(const [i,t] of title.split(' de ').entries())
        letters(m,t,[2.293*k,1.251-i*.18,.164],[1,0],.816,.138,ink)
    }
  })
  block(x,z+1.316,w,3.198,4.094)
  registerRoom(city,49,[...point(x,z+depth),s,a],y,{...hall,doors:[[0,-depth-2.116,2.921]]})
}
