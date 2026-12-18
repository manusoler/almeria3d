import { M } from './mesh.js'
import { pose } from './math.js'
import { forecourt } from './forecourt.js'
import { campusFrame } from './ual-plan.js'
import { blue,grey,chalk,institute,glazing,nameplate,entryFrame } from './academic.js'
import { letters } from './lettering.js'

const brick=0xc99b78,iron=0x46525b

function lectureHall(site,id,w,d,facing){
  const {m,soffit,tree}=site
  const side=facing===0?'s':'n'
  const color=id===4?0xf9eed5:brick
  const h=institute(site,0,0,w,d,3,{wall:color,mat:id===4?M.plaster:M.buffBrick,
    frame:iron,storey:3.691,ratio:.696,pitch:4.063,style:id===4?3:0,
    blank:(s,x)=>s===side && Math.abs(x)<(id===3?9.3:5.66)})
  const s=facing===0?1:-1
  const roman=['','I','II','III','IV'][id],label='AULARIO '+roman
  m.at(pose(0,0,s*d/2,facing),()=>{
    if(id===1 || id===2){
      const size=id===1?4.296:6.648
      m.at(pose(0,0,.24),()=>glazing(m,size*2,h-.256,5,.013,iron))
      for(const u of [-size,size])m.box(u,h*.5,.611,.448,h,1.284,color,M.buffBrick)
      for(let j=1;j<=3;j++)m.box(0,3.588*j,.381,size*2,.239,.418,iron,M.metal)
      m.at(pose(0,0,.344),()=>entryFrame(m,size+1.156,3.526,iron))
      if(id===1){
        m.post(0,h,.691,3.667,.062,iron,M.metal,6)
        for(const x of [-4,4])m.tube([x,h-.347,.676],[0,h+2.25,.676],.054,.054,iron,M.metal,7)
        m.box(0,h+3.379,.679,1.978,1.36,.157,blue,M.metal)
        letters(m,'UAL',[0,h+3.421,.826],[1,0],1.813,.911,chalk)
      }
    }else if(id===3){
      m.box(0,h+.191,.507,w+2.846,.636,4.291,0x855640,M.metal)
      m.at(pose(0,h-4.207,.083),()=>glazing(m,w-2,3.648,19,.44,0x453533))
      m.box(0,4.457,.197,15.777,7.757,.534,brick,M.buffBrick)
      m.at(pose(0,0,.463),()=>entryFrame(m,8.35,3.57))
      for(let x=-5;x<=5;x+=2)m.box(x,6.481,.471,1.727,1.073,.164,0x423e32,M.window)
    }else{
      m.box(0,6.717,.349,w+.44,8.351,1.011,0xede6d9,M.plaster)
      for(let i=0;i<2;i++)m.box(0,6.684+i*2.489,.856,w-6.55,.47,.145,0x281e17,M.window)
      m.box(0,3.153,1.639,w-5.241,.425,3.957,0x957151,M.iroko)
      m.at(pose(0,0,.274),()=>entryFrame(m,7.86,2.834))
      soffit(0,s*(d/2+1.524),w,3.83,2.873)
    }
    const u=id<=2?11.876:0
    m.box(u,id<=2?2.16:4.755,id<=2?.113:1.074,8.782,1.348,.147,0xefefea,M.plaster)
    nameplate(m,label,u,id<=2?2.216:4.769,id<=2?.207:1.182,7.984,.95,blue)
  })
  for(const u of [-13.568,14.074])tree(u,s*(d*.5+3.256),'palm',6.791)
  site.patch(0,s*(d*.5+3.911),w-1.071,7.723,0xddcdb3,M.tile,-.036)
}

function auditorium(site){
  const {m,rect}=site
  institute(site,0,0,19.624,18.061,2,{wall:0xae805a,sides:'',storey:4.221})
  for(const u of [-9.67,-4.857,0,4.857,9.67]){
    m.box(u,4.303,9.24,.467,9.848,1.172,brick,M.buffBrick)
    rect(u,9.47,.471,.747,9.124)
  }
  for(const x of [-7.236,-2.419,2.419,7.236]){
    m.box(x,2.169,9.05,1.124,3.823,.197,0x403223,M.plaster)
    m.ellipsoid(x,4.379,9.12,.148,.148,.144,0xffedb6,M.lamp,7,5)
    for(let i=0;i<8;i++){
      const dz=i*.464
      m.box(x,5.076,9.132+dz,4.429,.19,.107,grey,M.metal)
      m.box(x+(i-3.5)*.554,5.076,10.959,.12,.166,3.78,grey,M.metal)
    }
  }
  nameplate(m,'AUDITORIO UNIVERSITARIO',0,7.256,9.894,14.88,.94)
}

function sports(site){
  const {m}=site
  institute(site,-5,0,69.507,31.243,2,{wall:0xc89b67,storey:4.75,sides:'we',pitch:6.18,ratio:.448})
  institute(site,29,0,21.087,31.724,2,{wall:0xd9a878,storey:4.75,sides:'es',pitch:5.618})
  m.box(-10.479,10.124,0,60.123,.615,32.044,0xcacccd,M.metal)
  m.at(pose(1.776,0,-15.599,Math.PI),()=>{
    entryFrame(m,6.461,3.055,0xe3dbce)
    m.box(0,4.246,1.21,11.754,2.014,2.993,0xe8e5d7,M.plaster)
    nameplate(m,'CENTRO DE DEPORTES UAL',0,4.266,2.746,11.226,.908,0x006897)
    m.box(-8.57,2.256,.317,2.467,2.799,.181,chalk,M.plaster)
    letters(m,'UAL',[-8.57,2.678,.428],[1,0],2.332,1.14,0x1895b2)
    letters(m,'DEPORTE',[-8.57,1.5,.428],[1,0],2.299,.512,0xb85642)
  })
}

function pavilion(site,w,d,levels,style,name,color,turn){
  const {m}=site
  const wall=color||chalk,brickwork=wall===brick
  const height=institute(site,0,0,w,d,levels,{style,frame:grey,wall,mat:brickwork?M.buffBrick:M.plaster,storey:4.045,pitch:4.57,ratio:.693})
  const [u,v]=[turn===1?-w/2:turn===-1?w/2:0,turn===0?d/2:turn===2?-d/2:0]
  m.at(pose(u,0,v,turn*Math.PI/2),()=>{
    m.box(0,2.621,.179,10.171,6.919,.595,brickwork?0xc19471:0xe9e5d7,M.plaster)
    m.at(pose(0,0,.501),()=>entryFrame(m,4.828,3.085))
    if(name.includes('CITE IV')){
      m.box(-5.877,4.361,.488,4.375,10.506,.846,0x96331e,M.brick)
      m.box(-3.886,9.642,.755,8.476,1.145,.873,0x96331e,M.brick)
    }
    if(name.includes('SOL') || name.includes('PITA')){
      for(let j=0;j<15;j++)m.box(-8.621+j*1.231,7.964,1.287,.144,4.751,1.939,0x9ea8a7,M.metal)
    }
    nameplate(m,name,0,4.518,.528,9.903,.857)
    for(const s of [-1,1])m.box(s*4.65,2.684,.613,.149,6.482,1.066,iron,M.metal)
  })
  for(const s of [-1,1]){
    m.box(w*.283*s,height+.57,0,3.549,1.234,2.131,0xc4c6bc,M.plaster)
    for(let i=0;i<6;i++)m.box(w*.283*s,height+.206+i*.124,1.069,2.873,.07,.092,grey,M.metal)
  }
}

// Individual entrances, footprints, heights and exterior finishes. The
// dimensions are metres in the axes of the two main campus walks.
export function classrooms(world){
  for(const [id,u,v,w,d,orientation,a=0] of [
    [1,-59.71,102.287,69.31,29.883,Math.PI,.0078],
    [2,-67.591,40.186,73.004,29.17,Math.PI,.006],
    [3,-53.592,-26.595,50.613,32.194,0,.005],
    [4,-204.526,-65.518,73.323,37.109,0,-.0317]
  ])forecourt(world,campusFrame(u,v,a),site=>lectureHall(site,id,w,d,orientation),w*.61+8,476)
  forecourt(world,campusFrame(-36.814,66.014,-.448),auditorium,21,393)
  forecourt(world,campusFrame(-217.71,79.171,-.0056),sports,51,463)
  for(const [u,v,w,d,a,n,style,label,color,door] of [
    [-271.893,-65.894,34.155,51.984,.007,3,2,'CITE IV',0xe8dfce,-1],
    [-192.16,-151.095,80.358,30.82,.002,3,3,'CITIC',0xd1d4c7,0],
    [-217.51,-202.36,37.473,27.653,-.003,2,1,'PITA',0xe6e1d6,0],
    [-170.421,-202.157,30.311,31.338,.014,2,0,'CIESOL',0xd2c7af,0],
    [-119.219,-206.839,39.682,27.105,.008,2,2,'SERVICIOS TÉCNICOS',0xdcdbca,0],
    [-55.457,-200.884,50.011,40.466,-.009,3,0,'FACULTAD DE QUÍMICA',brick,0],
    [-78.634,-152.621,101.424,31.89,-.004,3,3,'CITE III · MATEMÁTICAS E INFORMÁTICA',brick,0],
    [-109.042,-61.27,40.161,100.769,-.006,3,1,'CITE II A',0xe4e2d9,0],
    [-59.232,-96.473,60.291,29.846,.001,3,3,'CITE II B',0xd5d4cb,0],
    [-189.011,4.722,75.909,17.963,-.051,2,0,'ESCUELA POLITÉCNICA SUPERIOR',brick,0],
    [-193.693,-13.68,61.042,7.623,-.045,2,1,'INGENIERÍA',brick,2],
    [-157.061,78.819,42.014,31.668,-.011,2,1,'COMEDOR UNIVERSITARIO',0xe1dfd4,0],
    [187.139,-62.488,23.631,99.805,-.007,3,3,'UNIVERSIDAD DE ALMERÍA',0xe1dbcc,1],
    [177.815,-148.114,25.15,25.049,.003,1,1,'UAL',0xf3ebdb,0],
    [272.769,-99.574,82.165,30.954,.004,3,3,'CIENCIAS DE LA SALUD',0xc3bdb3,2]
  ])forecourt(world,campusFrame(u,v,a),site=>pavilion(site,w,d,n,style,label,color,door),Math.hypot(w,d)*.516+5,455)
}
