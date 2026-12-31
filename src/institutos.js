import { M, UP } from './mesh.js'
import { azconaApproach } from './acceso-azcona.js'
import { padreMendez } from './padre-mendez.js'
import { colegioCiudad } from './colegio-ciudad.js'
import { clamp, offset, pose, random, TAU } from './math.js'
import { arcadeTop, masonry } from './architecture.js'
import { bars, fence, precinct, sheet } from './precinct.js'
import { letters } from './lettering.js'
import { playground, schoolBasket, schoolGoals } from './courts.js'
import { azcona, padremendez, adela } from './nueva-plan.js'
import { bahia } from './east-plan.js'

const pine=0x1e5949,white=0xfbf5e9,clay=0xad6446,iron=0x35604f,grey=0x919793
const ink=0x303f40,blue=0x146897,peach=0xe6a57c,glass=0x3c5960,carmine=0xaf3c32

function ac(m,x,y){
  m.box(x,y,.364,.868,.593,.476,0xe2e1cf,M.metal)
  m.ellipsoid(x-.113,y,.608,.244,.24,.036,0x444d49,M.metal,9,4)
  for(let i=0;i<8;i++)sheet(m,x-.113,y-.199+.055*i,.651,.406,.013,0xbfbeb6)
  sheet(m,x+.27,y+.133,.611,.156,.056,blue)
}
function windowBand(m,w,floors,trim,r,barsOnly){
  const n=Math.max(2,Math.round((w-1.6)/4.21)),gap=(w-1.444)/n
  for(let k=0;k<floors;k++){
    const y=k*3.481+1.079
    sheet(m,0,y,.031,w-1.447,1.923,ink)
    for(let i=0;i<n;i++){
      const x=gap*(i+.5-n*.5)
      const blind=r()
      sheet(m,x,y+.095,.049,gap-.166,1.716,blind>.45?glass:0x738780,M.glass)
      if(blind<.54){
        const h=.29+1.16*r()
        sheet(m,x,y+1.839-h,.063,gap-.17,h,0xcac9b8)
        for(let l=.052;l<h;l+=.116)sheet(m,x,y+1.84-l,.077,gap-.136,.016,grey)
      }
      for(let j=0;j<4;j++)sheet(m,x+(j/4-.5)*gap,y,.081,j===0?.112:.042,1.91,j===0?white:grey)
      if(i%3===0 && k>0 && !barsOnly) ac(m,x-gap*.36,y-.67)
    }
    for(let i=0;i<7;i++)sheet(m,0,y+.151+i*.276,.112,w-1.43,.037,trim)
    m.box(0,y+1.91,.121,w-1.239,.119,.431,trim,M.metal)
    m.box(0,y,.095,w-1.29,.108,.32,white,M.plaster)
  }
}

export function classroomBlock(site,x,z,w,d,floors,c=peach,trim=pine,{brick=false,angle=0,main=false,roof=false}={}){
  const h=floors*3.481+.461
  return site.part(x,z,w,d,h,m=>{
    if(brick)masonry(m,0,-.7,0,w,h+.7,d,brick===M.buffBrick?c:white,brick===true?M.brick:brick,5)
    else m.box(0,(h-.8)*.5,0,w,h+.8,d,c,M.plaster)
    m.box(0,.271,0,w+.059,1.041,d+.055,brick?0x834f40:clay,M.plaster)
    const r=random(Math.round(92337+w*125.1+d))
    for(const s of [-1,1]) {
      m.at(pose(0,0,s*d/2,s>0?0:Math.PI),()=>windowBand(m,w,floors,trim,r,false))
      m.at(pose(s*w/2,0,0,-Math.PI/2*s),()=>{
        for(const t of [-1,1])m.at(pose(t*d*.282,0,0,0),()=>windowBand(m,d*.42,floors,trim,r,true))
        for(let i=0;i<2;i++){
          const u=(i-.5)*.417
          m.post(u,-.142,.075,h+.196,.069,grey,M.metal,5)
          for(let k=0;k<floors;k++)m.post(u,k*3.481+.96,.075,.09,.092,0xd1d1b9,M.metal,5)
        }
      })
    }
    m.box(0,h,0,w+.42,.252,d+.42,0xe8dbc4,M.plaster)
    m.floor(0,h+.131,0,w-.333,d-.378,roof?carmine:grey,M.metal)
    if(main)for(let i=-2;i<=2;i++){
      m.box(i*w*.157,h+.472,0,3.8,.73,1.82,0xd4cabc,M.plaster)
      m.box(i*w*.157,h+.841,0,3.637,.13,1.673,0x7d939a,M.glass)
    }
  },angle,main)
}

function emblem(m,x,y,z,r){
  const p=(a,d)=>[x+Math.sin(a)*r*d,y+Math.cos(a)*r*d,z]
  for(let i=0;i<17;i++){
    const a=TAU*i/17
    m.tri(p(a-.116,1),p(a+.116,1),p(a+.069,1.39+i%3*.14),0xde452e,M.plain)
  }
  m.ellipsoid(x,y,z,r,r,.025,0xe93f30,M.plain,15,7)
  for(let k=0;k<2;k++){
    const wave=i=>y+(.145*Math.sin(i*.352)-.77-.512*k)*r
    for(let i=0;i<18;i++){
      const u=x+(i-9)*r*.23,v=wave(i)
      m.quad([u,v,z+.026],[u+.23*r,wave(i+1),z+.026],[u+.23*r,wave(i+1)+.39*r,z+.026],[u,v+.39*r,z+.026],blue)
    }
  }
}

function bahiaGate(site){
  const {m,block,free,local}=site,x=-42,z=26
  const p=u=>[x,z+u]
  if(!local && ![-3.29,3.29].every(u=>free(...p(u),1.08,1.14)))return
  // El acceso cambia de posición entre los dos planos. Deja libre el centro del arco.
  if(local)site.city.bahiaGate={p:site.point(x-1.32,z+1.55),toward:site.point(x-6.9,z)}
  for(const s of [-1,1])block(...p(3.29*s),1.09,1.033,5.74)
  m.at(pose(x,0,z,Math.PI/2),()=>{
    for(const s of [-1,1]) {
      const u=s*3.29
      masonry(m,u,-.25,0,1.061,5.924,1.082,white,M.brick,3.7)
      for(const h of [.223,2.29,5.68])m.box(u,h,0,1.186,.137,1.255,0xe9d9ba,M.plaster)
      m.box(s*2.675,1.325,-.315,.17,2.746,.185,pine,M.metal)
      m.at(pose(s*2.625,0,-1.647,Math.PI/2),()=>{
        bars(m,2.65,0,.131,2.534,pine,.124)
        m.box(0,.525,0,2.63,.69,.077,0x387454,M.metal)
      })
    }
    for(const s of [0,Math.PI])m.at(pose(0,0,0,s),()=>arcadeTop(m,0,2.21,.55,2.78,5.64,.55,.346,0xaf5837,0xd38863,27))
    masonry(m,0,5.136,0,7.618,1.56,1.09,white,M.brick,3.7)
    m.box(0,6.712,0,7.936,.162,1.287,0xe2d3bb,M.plaster)
    m.box(0,5.758,.639,8.231,1.692,.177,0xf5ebd7,M.metal)
    sheet(m,0,4.954,.739,8.128,1.592,0x00795b)
    letters(m,'INSTITUTO DE EDUCACIÓN SECUNDARIA',[0,6.183,.762],[1,0],7.66,.431)
    letters(m,'BAHÍA DE ALMERÍA',[0,5.485,.762],[1,0],7.586,.883)
    m.box(3.28,1.791,.565,.859,.872,.09,white,M.plaster)
    emblem(m,3.28,1.843,.629,.173)
    sheet(m,-3.285,1.562,.571,.943,.69,white)
    letters(m,'JUNTA DE',[-3.286,1.994,.599],[1,0],.84,.177,iron)
    letters(m,'ANDALUCÍA',[-3.286,1.753,.599],[1,0],.84,.188,iron)
  })
}

export function yard(site,x,z,w,d,track=false,angle=0,id,paint) {
  const {block}=site,rise=site.grade?.(z)??0
  if(!site.part(x,z,w+(track?d+11.2:3.98),d+(track?10.4:2.08),0,
    m=>playground(m,w,d,track,paint),angle))return false
  const [u,v]=site.point(x,z)
  const court={id,kind:'school',x:u,z:v,yaw:angle+site.a,s:site.s,w:w/2,d:d/2,track,
    y:site.y+(rise+schoolBasket.floor)*site.s,rim:(w/2-schoolBasket.inset)*site.s,rimY:site.y+(rise+schoolBasket.y)*site.s}
  if(site.grade)site.step(x,z,w+2.32,d+1.66,rise+schoolBasket.floor,angle)
  site.city.courts.push(court)
  schoolGoals(block,x,z,w,angle)
  return court
}

function pergola(site,x,z,n,a=0){
  const w=n*3.47
  site.part(x,z,w+.482,4.76,0,m=>{
    for(const s of [-1,1]){
      const v=s*2.032
      m.box(0,3.137,v,w+.529,.229,.142,iron,M.metal)
      for(let i=0;i<=n;i++){
        const u=(i-n/2)*3.47
        m.post(u,-.151,v,3.298,.105,iron,M.metal,6)
        site.block(...offset([x,z],u,v,a),.19,.19,3.1)
      }
    }
    for(let i=0;i<11*n;i++)m.box((i+.5-5.5*n)*.315,3.29,0,.201,.117,4.953,0xd7b381,M.plaster)
  },a)
}

function drawBahia(site){
  const {m,tree,local,survey}=site
  if(survey){
    const p=site.point,entry=site.city.entrances.get(42)
    Object.assign(entry,{access:p(-48.9,26),face:p(-41.1,26),pitch:-.255,
      carAccess:p(-50.4,26),roadside:[...p(-42,26),-.196]})
  }
  if(local){
    m.floor(0,-.055,0,84,survey?106:114,0xe6d7bf,M.tile,[0,0,29,39])
    m.floor(0,-.027,-7,81.1,38.39,0x538573,M.plain)
    m.floor(0,-.028,-42,81.34,26.86,0xd7b584,M.dirt)
  }
  if(survey)classroomBlock(site,-7.819,43.6,69.9,18.86,3,peach,iron,{main:true})
  else classroomBlock(site,-3.6,43.6,63.5,15.67,3,peach,iron,{main:true})
  const gym=survey?classroomBlock(site,34.15,30.81,10.58,32.51,2,0xdf9771,pine,{roof:true}):
    classroomBlock(site,34.77,31.5,10.02,33.96,2,0xdf9771,pine,{roof:true})
  if(gym)m.box(34.79,7.714,31.51,9.712,.525,33.845,0xbc634c,M.plaster)
  if(local) {
    // Recessed portico on the courtyard side.
    m.at(pose(-4,0,35.7,Math.PI),()=>{
      m.box(0,1.569,.153,9.22,3.121,.47,0x244743,M.glass)
      m.box(0,3.31,1.358,10.079,.35,3.516,white,M.plaster)
      for(let i=-4;i<=4;i++)m.box(i*1.053,1.558,.393,.078,3.12,.087,white,M.metal)
      for(const s of [-1,1])m.post(s*4.181,-.113,2.509,3.374,.22,clay,M.plaster)
      m.box(0,3.524,3.057,8.094,.903,.227,white)
      letters(m,'IES BAHÍA DE ALMERÍA',[0,3.542,3.197],[1,0],7.59,.671,pine)
    })
    for(const u of [-8.181,.181])site.block(u,33.19,.41,.42,3.46)
  }
  if(survey)yard(site,-2.16,-2.28,40,20,true,Math.PI*.5,42)
  else yard(site,0,-7.1,40,20,true)
  bahiaGate(site)
  const points=survey?[[-42,22.17],[-42,-51.11],[56,-51.11],[56,-1.08],[31.4,53.42],[-41.9,53.42],[-42,29.83]]:[[-42,22.17],[-42,-57],[42,-57],[42,57],[-42,57],[-42,29.83]]
  for(let i=1;i<points.length;i++)fence(site,points[i-1],points[i],pine,clay,true)
  if(survey)pergola(site,-29.22,7.146,5,Math.PI*.5)
  else pergola(site,-21.2,17.146,6)
  for(const u of [-29,-22,-15,2,12,22])if(!survey || Math.abs(u)>19)tree(u,17.462,'bench',1.8,0)
  for(let i=0;i<8;i++){
    tree(-34+i*9.7,-51,'tree',6.54+(i*7%5))
    if(!survey||i<2||i>4)tree(-35+i*10,-33,i%2?'cypress':'tree',7.9+i%3)
  }
  for(const u of [-39.4,39.4])for(let i=0;i<4;i++)tree(u,-22.3+i*8.74,'tree',7.85+i*.564)
  for(const u of [-36.3,-4.32,14.56])if(!survey || Math.abs(u)>18)tree(u,15.67,'palm',10.94)
  for(const u of [-33.41,-15.27,8.784,26.24])if(!survey || Math.abs(u)>18)tree(u,31.744,'lamp',6.194)
}

export function* schools(world){
  const {city}=world
  precinct(world,azcona,[71,90],[0,-34.8,61.1,14.61],/azcona/i,46,drawAzcona,{survey:[1381,-13.1,1,.0058],margin:6})
  yield
  if(city.nueva?.cooperative){
    colegioCiudad(world,yard)
    yield
  }
  if(city.survey || city.map.source==='local')padreMendez(world,yard)
  else precinct(world,padremendez,[77,91],[-2,-34,61.6,15.77],/padre m.ndez/i,47,drawPadre,{margin:7})
  yield
  // El patio de Adela Díaz desciende hacia la avenida. La cancha se
  // mantiene horizontal y los dos accesos se unen por el lado oeste.
  const profile=city.survey?{survey:[1081.21,-13.623,1,.0182],dimensions:[69,88],shift:9.8,
    level:city.land.base(1063,8),grade:adelaGrade}:{}
  precinct(world,adela,[74,91],[2,-33,56.44,15.97],/adela d.az/i,null,drawAdela,
    {margin:5,...profile})
  yield
  precinct(world,bahia,[84,114],[-3.6,43.6,63.5,15.67],/bah.a de almer.a/i,42,drawBahia,{survey:[1717,-292.6,1,.0455]})
}

function bougainvillea(m,x,y,z,w,c=0xdb327d){
  const r=random(84524)
  for(let i=0;i<5*w;i++) {
    const u=x+(r()-.5)*w,v=z+r()*.32,h=y+r()*.53
    m.ellipsoid(u,h,v,.49,.198,.32,0x446330,M.grass,5,3)
    const n=1+Math.ceil(r()*4)
    for(let j=0;j<n;j++)
      m.ellipsoid(u+r()*.19,h-.23*j,v+.134,.241,.194,.247,j%2?c:0xb62075,M.plain,5,3)
  }
}
function palmSign(m,x,y,z){
  m.ellipsoid(x,y,z,.41,.388,.028,0xefaf3f,M.plain,17,6)
  m.tube([x-.017,y-.426,z+.05],[x+.059,y+.336,z+.05],.047,.031,pine,M.plain,5)
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const p=[x+.109+s*(.329-i*.039),y+.45-i*.119,z+.05]
    m.tri([x+.057,y+.295,z+.051],p,[x+.209+s*.37,y+.313-i*.196,z+.05],pine)
  }
  for(const s of [-1,1])m.tube([x+s*.439,y-.25,z+.074],[x,y-.35,z+.075],.08,.043,pine,M.plain,5)
}
function gateWings(m,width,color,h=2.45){
  for(const s of [-1,1]){
    m.box(s*width*.5,h*.5,0,.123,h+.16,.135,color,M.metal)
    m.at(pose(s*(width*.5-.057),0,-width*.241,Math.PI/2),()=>{
      bars(m,width*.473,0,.064,h,color,.12)
      m.box(0,.387,0,width*.469,.67,.092,color,M.metal)
    })
  }
}
function steps(m,width,n=3){
  for(let i=0;i<n;i++)m.box(0,.025+i*.028,(n-i)*.353,width,.09+i*.049,.383,0xb6aaa0,M.marble)
}
function drawAzcona(site){
  const {m,block,local,free,tree}=site
  const plaster=0xe5c899
  if(site.survey){azconaGrounds(site);azconaApproach(site)}
  else {
  if(local)m.floor(0,-.038,0,71,90,0xe6d5bd,M.tile,[0,0,24,30])
  classroomBlock(site,0,-34.8,61.1,14.61,3,plaster,pine,{main:true})
  for(const s of [-1,1])classroomBlock(site,27.23*s,1.3,52.26,12.148,s<0?2:1,0xe5be80,pine,{angle:Math.PI*.5})
  yard(site,-4,-1.7,36,19,false,Math.PI/2)
  }
  const v=44.5
  const line=[[-8.75,v],[-35.5,v],[-35.5,-45],[35.5,-45],[35.5,v],[8.75,v]]
  if(!site.survey)for(let i=1;i<line.length;i++)fence(site,line[i-1],line[i],pine,plaster,false,1.437,2.52)
  if(local || [-5.55,5.55].every(u=>free(u,v,6.32,.835))){
    m.at(pose(0,0,v,0),()=>{
      for(const s of [-1,1]){
        block(s*5.61,v,6.29,.818,3.346)
        m.box(s*5.61,1.479,0,6.37,3.615,.83,plaster,M.plaster)
        m.box(s*5.63,.32,.021,6.41,.84,.859,0xa17450,M.plaster)
        m.box(s*5.59,3.263,0,6.417,.157,.95,white,M.plaster)
        m.box(s*2.675,1.939,0,.573,4.479,1.07,0xd7b482,M.plaster)
      }
      m.box(0,3.84,0,8.972,2.01,.92,plaster,M.plaster)
      m.box(0,4.856,0,9.23,.177,1.177,0xf3e7d4,M.plaster)
      m.box(0,3.864,.558,8.413,1.58,.156,white,M.metal)
      letters(m,'I.E.S. AZCONA',[.449,3.884,.669],[1,0],6.663,1.045,0x224e3a)
      palmSign(m,-3.324,3.917,.677)
      steps(m,5.05)
      for(let j=0;j<3;j++)site.step(0,v+(3-j)*.353,5.05,.383,.07+j*.0525)
      gateWings(m,4.587,pine,2.81)
      bougainvillea(m,6.764,3.007,.42,4.16)
      bougainvillea(m,-7.4,3.094,.42,3.34)
      sheet(m,-3.59,1.49,.47,1.125,.931,white)
      letters(m,'JUNTA DE',[-3.59,2.031,.485],[1,0],1.05,.212,iron)
      letters(m,'ANDALUCÍA',[-3.59,1.784,.485],[1,0],1.06,.214,iron)
    })
  }
  for(const s of [-1,1]){
    if(site.survey)continue
    for(let i=0;i<4;i++)tree(s*16.75,-19+i*12,'tree',9+Math.cos(i)*2.46)
    for(let i=0;i<3;i++)tree(s*(11.54+9.046*i),35.29,'tree',8.122+i*.79)
    for(let i=0;i<3;i++)tree(s*14.432,-11+i*13,'bench',1.8,-Math.PI*.5*s)
    tree(s*9.536,30.204,'lamp',6.304)
  }
}

function drawPadre(site){
  const {m,block,local,free,tree}=site
  if(local)m.floor(0,-.041,0,76,90,0xe6d6c6,M.tile,[0,0,24,29])
  classroomBlock(site,-2,-34,61.6,15.77,2,white,carmine,{main:true,brick:true})
  for(const s of [-1,1])classroomBlock(site,27.56*s,-3,42.15,13,2,white,carmine,{brick:true,angle:Math.PI*.5})
  yard(site,-3,-5,32,17,false,Math.PI/2)
  const v=44.6
  const line=[[-7.85,v],[-38,v],[-38,-44.5],[38,-44.5],[38,v],[7.85,v]]
  for(let i=1;i<line.length;i++)fence(site,line[i-1],line[i],carmine,clay,true,1.04,2.573)
  if(local || [-5.47,5.47].every(u=>free(u,v,4.76,.71)))m.at(pose(0,0,v,0),()=>{
    for(const s of [-1,1]){
      block(s*5.47,v,4.71,.38,2.89)
      m.box(s*5.47,1.176,0,4.789,2.645,.382,s<0?0xc2dcba:0xa1d2c4,M.plaster)
      for(const u of [3.169,7.77])masonry(m,s*u,-.25,0,.49,3.319,.736,white,M.brick,3.467)
      // Painted books on the two wall panels.
      for(let i=0;i<4;i++){
        const x=s*(4.226+i*.804),y=1.179+Math.sin(i*3+.4)*.68
        m.at(pose(x,y,.23,0,0,.281*Math.cos(i*2.445)),()=>{
          for(const j of [-1,1]){
            const a=j*.454
            m.quad([0,-.35,.032],[a,-.116,.03],[a,.494,.03],[0,.296,.032],white)
            m.tube([0,-.342,.038],[a,-.111,.036],.049,.059,i%2?blue:carmine,M.plain,4)
          }
        })
      }
    }
    m.box(0,3.114,0,15.843,.231,1.378,0xb46047,M.plaster)
    m.box(0,3.618,.326,10.367,1.198,.248,white,M.plaster)
    letters(m,'CEPR PADRE MÉNDEZ',[0,3.64,.473],[1,0],9.891,1.021,0x793533)
    gateWings(m,5.69,0xb82827,2.846)
  })
  for(const s of [-1,1])for(let i=0;i<4;i++){
    tree(s*(6.47+i*9.28),37.231-1.42*(i%2),i%3?'tree':'cypress',9.76+Math.sin(i+3)*1.23)
    tree(s*(5.72+i*8.373),23.731,i%2?'cypress':'tree',9.37+i*.87)
  }
  for(const s of [-1,1])for(let i=0;i<3;i++)tree(s*16.638,-14+i*12,'bench',1.8,-Math.PI*.5*s)
}

const mainAdela={x:-5.538,z:-2.631,w:42.636,d:16.51,angle:1.4214}

function drawAdela(site){
  const {m,local,tree,block}=site
  if(site.survey)adelaGrounds(site)
  else {
    if(local){
      m.floor(0,-.041,0,74,90,0xe9dfca,M.tile,[0,0,24,29])
      site.step(0,0,74,90,-.041)
    }
    classroomBlock(site,2,-33,56.44,15.97,2,0xf2d6ae,blue,{main:true})
    classroomBlock(site,-8,18,49.12,14,2,0xe5bc9c,blue)
    classroomBlock(site,25,4,36.16,12,2,white,blue,{angle:Math.PI/2,brick:true})
    site.city.adela=yard(site,-8,-7,34,17)
  }
  const court=site.city.adela
  if(court && !site.grade)site.city.addStep(court.x,court.z,2*court.w*court.s,2*court.d*court.s,court.yaw,court.y)
  const v=site.survey?40.6:44.3
  const line=[[-3.14,v],[-36.5,v],[-36.5,-45],[36.5,-45],[36.5,v],[3.14,v]]
  if(!site.survey)for(let i=1;i<line.length;i++)fence(site,line[i-1],line[i],blue,0xa69b85,false,.924,2.4)
  if(local){
    m.at(pose(0,site.grade?.(v)??0,v),()=>{
      gateWings(m,5.959,blue)
      for(const s of [-1,1]){
        block(s*2.92,v-1.42,.15,2.978,2.52)
        const x=s*3.148
        m.box(x,1.128,0,.342,3.319,.429,blue,M.metal)
        m.box(x,.32,0,.437,1.36,.482,0xa69b85,M.plaster)
        m.box(x,1.027,0,.472,.093,.535,white,M.marble)
        block(x,v,.437,.482,2.784)
      }
      m.box(0,3.22,0,9.127,.896,.493,white,M.plaster)
      letters(m,'CEIP ADELA DÍAZ',[0,3.253,.269],[1,0],8.87,.815,0x263e60)
    })
    if(site.survey){
      const top=site.grade(v)+.012,end=top-.169
      m.quad([-3.14,end,v+2],[3.14,end,v+2],[3.14,top,v],[-3.14,top,v],0xe9ddd4,M.tile,[0,0,2.073,.667],UP)
      for(const x of [-3.14,3.14])
        m.quad([x,end-.34,v+2],[x,end-.34,v],[x,top,v],[x,end,v+2],grey,M.plaster)
      site.city.addStep(...site.point(0,v+1),6.28,2,site.a,site.y+top,(_,z)=>-.169*(z+1)/2)
    }
    adelaDoor(site)
    const p=site.point,access=p(0,48.2),carAccess=p(0,57.43)
    site.city.nueva?.angles.push({key:'Adela',description:'CEIP Adela Díaz',access,carAccess,face:p(0,27),pitch:-.112})
    // La calle de servicio más próxima a la cancha acaba tras la verja.
    // La visita y el GPS del entrenamiento comparten la cancela abierta.
    if(court){
      court.carAccess=carAccess
      court.approach=site.survey?[access,p(0,36.64),p(10,28),p(15.27,26)]:
        [access,p(0,31.12),p(17.82,28),p(17.86,8.52),p(13.93,2.4)]
    }
  }
  if(!site.survey)for(const s of [-1,1])for(let i=0;i<4;i++)tree(s*(8.479+i*7.29),34.22,'tree',7.29+i*.79)
}

// En el plano local la entrada da al lado largo. En el real ocupa el
// testero sur del aulario. El mismo marco sostiene la escalera y su paso.
function adelaDoor({m,survey,block,step,point,city,a,y}){
  const b=mainAdela,angle=survey?b.angle-Math.PI/2:0
  const origin=survey?offset([b.x,b.z],b.w/2,-3.04,b.angle):[0,25]
  const at=(u,v)=>offset(origin,u,v,angle)
  block(...at(0,.219),6.324,.494,3.145,angle)
  city.addCeiling(...point(...at(0,1.066)),8.52,2.508,a+angle,y+3.038)
  m.at(pose(origin[0],0,origin[1],angle),()=>{
    m.box(0,1.47,.169,6.324,3.351,.565,ink,M.metal)
    m.box(0,3.19,1.047,8.52,.234,2.49,white,M.plaster)
    m.box(0,3.66,2.03,7.67,1.048,.665,0x7d428c,M.plaster)
    letters(m,'EDUCAMOS EN IGUALDAD',[0,3.662,2.386],[1,0],7.255,.638,white)
    for(let i=-2;i<=2;i++){
      const u=i*1.195
      m.box(u,1.852,.475,1.146,2.392,.057,blue,M.metal)
      sheet(m,u,1.137,.511,1.024,1.399,glass,M.glass)
      sheet(m,u,2.62,.511,1.024,.34,glass,M.glass)
      if(Math.abs(i)<2){
        m.box(u,1.564,.588,.829,.056,.061,grey,M.metal)
        for(const s of [-1,1])m.box(u+s*.387,1.564,.547,.054,.062,.141,grey,M.metal)
      }
    }
    for(let i=0;i<4;i++){
      const z=2.046-i*.426,h=(i+1)*.153
      m.box(0,h/2-.055,z,6.153,h+.11,.429,carmine,M.plaster)
      m.box(0,h-.013,z+.205,6.166,.036,.044,0xf5c378,M.porcelain)
      step(...at(0,z),6.153,.429,h,angle)
    }
    for(const s of [-1,1]){
      const x=s*2.92
      m.tube([x,1.176,2.151],[x,1.681,.546],.051,.051,blue,M.metal,6)
      for(let i=0;i<2;i++)m.post(x,.025,.717+i*1.324,1.592-i*.398,.052,blue,M.metal,6)
      block(...at(x,1.36),.105,1.648,1.71,angle)
    }
  })
}

// In the full map the frontage on Padre Méndez is interrupted by residential
// buildings. Walk through each gate along a gap between the actual wings.
function azconaGrounds(site){
  const {m,tree,city,point:p}=site
  const visit=city.entrances.get(46)
  Object.assign(visit,{p:p(-9,-7),access:p(0,54.64),face:p(0,44.5),pitch:-.111,
    carAccess:p(9,52.83),roadside:[...p(0,41),-.138]})
  const cream=0xf0cd91
  m.floor(-9,-.05,-15,106,38,0xcabb9d,M.tile,[0,0,29,10])
  m.floor(22,-.042,21.2,62,46.6,0xe2cbae,M.tile,[0,0,18,14])
  classroomBlock(site,-31.27,-25.25,56.04,14.46,2,cream,pine,{main:true,angle:-.139})
  classroomBlock(site,13.07,-31.33,32.8,12.42,3,cream,pine,{angle:-.139})
  // El testero oriental se retranquea para dejar la acera junto a la tapia.
  classroomBlock(site,35.1,-36.559,11.684,19.937,1,cream,pine,{angle:-.139})
  classroomBlock(site,24.388,-16.15,15.323,7.043,2,cream,pine,{angle:1.442})
  classroomBlock(site,4.217,-3.591,28.28,8.97,2,cream,pine,{angle:-.133})
  classroomBlock(site,32.042,2.46,24.893,13.765,2,cream,pine,{angle:-.133})
  yard(site,-29.47,-1.827,32.64,16.93,false,-.137)
  yard(site,26.301,25.09,39.75,20.78,false,.019,46)
  const outline=[[8.75,44.5],[50.036,44.5],[45.998,5.626],[45.611,-4.503],[42.037,-26.172],[41.181,-47.694],[-59.9,-28.61],[-60.2,11],[-9.331,11],[-8.75,44.5]]
  // La tapia roja entre las dos alas sigue la pendiente de la calle.
  for(let i=1;i<outline.length;i++)if(i!==4)fence(site,outline[i-1],outline[i],pine,cream,false,1.26,2.4)
  // Wide secondary gate off the pavement. The pedestrian entrance remains
  // open, with the stepped threshold and bougainvillea by the old gate.
  m.at(pose(15.27,0,44.62),()=>{
    for(const s of [-1,1])m.box(s*5.465,1.995,0,.378,4.211,.396,cream,M.plaster)
    bars(m,10.64,0,1.45,2.384,pine,.133)
    m.box(0,3.396,.022,10.761,.108,.073,pine,M.metal)
    for(const [j,glyph] of [...'I.E.S. AZCONA'].entries())letters(m,glyph,[(j-6)*.757,3.058,.114],[1,0],.49,.718)
  })
  for(const s of [-1,1])for(let i=0;i<5;i++){
    tree(8.33+i*9.671,s>0?39.12:10.069,i===2?'cypress':'tree',6.73+i*.736)
    if(i%2===0)tree(9.124+i*9.61,s>0?37.22:12.289,'bench',1.8,s<0?0:Math.PI)
  }
  for(const u of [-5.47,5.384])tree(u,34.38,'lamp',6.71)
  for(const v of [15.47,23.98,33.42])tree(-5.3,v,'tree',7.4)
}

const rear=-30.69,ramp=-21.06
function adelaGrade(z){
  return 2.08*clamp((ramp-z)/(ramp-rear),0,1)-.802*clamp((z-28)/12,0,1)
}

// Entre las tapias quedan menos de tres metros. Prolongar el perfil
// inferior bajo la otra tapia evita que el terreno corte de lado el paso.
function partyWall({city,m,point,a,y,grade},other){
  const u=-25.78,start=-43,end=40.6,mid=(start+end)/2
  const [x,z]=point(u,0),[cx,cz]=other.p(0,0)
  const [,v]=offset([0,0],x-cx,z-cz,-other.a)
  const level=t=>Math.min(grade(t),other.y-y+other.grade(t+v))
  const profile=t=>level(mid+t)
  const center=point(u,mid)
  city.land.platform(...center,3.19,(end-start)/2,a,2.72,y,profile)
  city.addStep(...center,2.789,end-start,a,y,(_,t)=>profile(t))
  const tile=(l,r,s,t,h,c)=>{
    const p=(x,z)=>[u+x,level(z)+h,z]
    m.quad(p(l,t),p(r,t),p(r,s),p(l,s),c,M.tile,[l/3,s/3,r/3,t/3],UP)
  }
  for(let s=start;s<end;s++){
    const t=Math.min(s+1,end)
    tile(-1.396,1.396,s,t,0,0xcfc1ab)
    for(const x of [-.931,.931])tile(x-.049,x+.049,s,t,.008,0xa56146)
  }
  for(const z of [-35,-13,15,32]){
    m.box(u,level(z),z,.198,.039,.398,ink,M.metal)
    for(let i=-3;i<=3;i++)m.box(u,level(z)+.026,z+i*.051,.194,.019,.016,grey,M.metal)
  }
}

function adelaGrounds(site){
  const {m,tree,point,grade,city,y,a}=site
  const east=v=>38.4+.12*v
  for(const [s,t] of [[-43,rear],[rear,ramp],[ramp,28],[28,40],[40,40.6]]){
    const panel=(x1,x2,x3,color,rise)=>{
      const p=(u,v)=>[u,grade(v)+rise,v]
      m.quad(p(x1,t),p(x3,t),p(x2,s),p(x1,s),color,M.tile,[x1/3,s/3,x2/3,t/3])
    }
    panel(-24.47,east(s),east(t),0xdec4aa,0)
    if(s>=ramp)panel(-3.1,3.1,3.1,0xe9ddd4,.012)
  }
  city.addStep(...point(9.5,-1.2),68,83.6,a,y,(x,z)=>x+9.5<=east(z-1.2)?grade(z-1.2):null)
  const b=mainAdela
  classroomBlock(site,b.x,b.z,b.w,b.d,2,0xf2d6ae,blue,{main:true,angle:b.angle})
  classroomBlock(site,8.437,-37.4,38.116,11.774,1,white,blue,{brick:true,angle:-.127})
  site.city.adela=yard(site,24.181,9.132,33.35,16.39,false,1.422)
  const outline=[[-3.14,40.6],[-24.5,40.6],[-24.41,-43.1],[east(-43.1),-43.1],[east(40.6),40.6],[3.14,40.6]]
  for(let i=1;i<outline.length;i++)fence(site,outline[i-1],outline[i],blue,0xa69b85,false,.924,2.4)
  if(city.nueva?.school)partyWall(site,city.nueva.school)
  for(let i=0;i<7;i++){
    const u=i*9.12-20.34
    if(Math.abs(u)>4){
      const o=tree(u,34.22,'tree',7.29+i*.79)
      if(o)o.y=y+grade(34.22)
    }
  }
}
