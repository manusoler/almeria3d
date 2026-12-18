import { M } from './mesh.js'
import { pose } from './math.js'
import { letters } from './lettering.js'
import { mc } from './goleta-plan.js'
import { precinct, sheet } from './precinct.js'

const ivory=0xfff7e9,black=0x343338,grey=0x484441,honey=0xb38456
const gold=0xffbb03,brown=0x644832,plinth=0x888987,bottle=0x194439

function arches(m,x,y,z,h){
  for(const s of [-1,1]){
    const p=(a,inner,v)=>{
      const w=inner?.142:.263
      return [x+s*h*(.219+w*Math.cos(a)),y+h*(Math.sin(a)*(inner?.851:1)+.161*(1-Math.cos(a))),z+v]
    }
    const n=24
    for(let i=0;i<n;i++){
      const a=i*Math.PI/n,b=(i+1)*Math.PI/n
      m.quad(p(a,false,0),p(a,true,0),p(b,true,0),p(b,false,0),gold,M.light)
      for(const inner of [true,false]){
        m.quad(p(a,inner,-h*.067),p(b,inner,-h*.067),p(b,inner,0),p(a,inner,0),0xe59400,M.metal)
      }
    }
  }
  m.box(x,y+.427*h,z-.026,.146*h,.204*h,.051,gold,M.light)
}

function restaurant({m,block,free,step,tree,part}){
  // A single storey of about 415 square metres and an outdoor dining terrace.
  const w=23.79,d=17.438
  block(0,0,w,d,5.64)
  m.box(0,1.942,0,w,5.674,d,grey,M.plaster)
  m.box(0,.068,0,w+.34,.942,d+.34,plinth,M.marble)
  m.box(0,4.841,0,w+.91,1.535,d+.82,black,M.metal)
  m.box(0,5.631,0,w+1,.116,d+.926,0x8c8985,M.metal)
  for(const s of [-1,1]){
    m.at(pose(0,0,s*d*.5,s>0?0:Math.PI),()=>{
      for(let j=0;j<12;j++){
        const u=(j-5.5)*1.957
        sheet(m,u,.453,.083,1.889,3.519,0x3e5557,M.glass)
        m.box(u+.927,2.186,.153,.104,3.499,.103,black,M.metal)
        sheet(m,u,3.173,.21,1.919,.089,black)
        if(j===4||j===5||j===11)continue
        sheet(m,u,.974,.158,1.814,.092,0xc79954)
        sheet(m,u,1.121,.158,1.814,.052,0xf5ebca)
      }
      m.box(0,3.903,.76,w+.9,.232,1.612,ivory,M.metal)
      m.box(0,3.896,1.617,w+.987,.403,.141,black,M.metal)
      if(s>0){
        m.box(.27,4.865,.429,12.328,1.569,.191,bottle,M.metal)
        letters(m,'McDonald’s',[.13,4.931,.556],[1,0],11.744,1.388)
        m.box(0,1.944,.233,3.77,3.825,.135,ink,M.glass)
        for(const t of [-1,1]){
          m.box(t*1.813,1.943,.36,.176,3.906,.271,0x727271,M.chrome)
          m.box(t*.152,1.467,.36,.084,.783,.152,ivory,M.metal)
        }
        m.box(-7.614,3.466,.571,4.244,7.143,1.532,honey,M.plaster)
        for(let i=0;i<17;i++)m.box(-7.614+(i-8)*.245,3.457,1.369,.202,7.079,.096,i%3?honey:0xa57948,M.plaster)
        arches(m,-7.614,3.328,1.739,2.86)
        m.box(8.271,2.014,.367,4.138,4.186,.41,brown,M.plaster)
        for(let j=0;j<13;j++)m.box(8.271+(j-6)*.311,2.031,.59,.276,4.152,.129,j%3?honey:0xc08d56,M.plaster)
        m.box(8.27,1.982,.678,2.138,2.613,.151,black,M.metal)
        sheet(m,8.27,.785,.776,1.958,2.39,bottle)
        letters(m,'ABIERTO',[8.27,2.593,.804],[1,0],1.874,.398)
        letters(m,'24 H',[8.27,1.877,.821],[1,0],1.787,.652,gold)
      }else{
        m.box(0,1.676,.227,14.412,3.692,.237,honey,M.plaster)
        for(const t of [-1,1]){
          m.box(t*4.333,2.154,.516,3.328,2.337,.361,ink,M.glass)
          m.box(t*4.333,1.027,.641,3.388,.171,1.164,ivory,M.metal)
          m.box(t*4.333,4.841,.442,5.644,1.231,.151,bottle,M.metal)
          letters(m,t>0?'1 · PAGO':'2 · RECOGIDA',[t*4.333,4.824,.549],[1,0],5.25,.737)
        }
      }
    })
    m.at(pose(w*s/2,0,0,-s*Math.PI*.5),()=>{
      sheet(m,0,.235,.059,17.432,3.912,ink,M.glass)
      for(let i=-6;i<=6;i++)m.box(i*1.428,2.116,.104,.108,4.112,.143,black,M.metal)
      m.box(0,4.796,.522,9.938,1.414,.374,bottle,M.metal)
      letters(m,'McAUTO',[0,4.764,.756],[1,0],8.591,1.457,ivory)
    })
  }
  if(free(1.619,16.627,27.084,13.153)){
    m.floor(1.619,.046,16.627,27.084,13.153,0xd3c5a9,M.tile,[0,0,11,5])
    step(1.619,16.627,27.084,13.153,.047)
  }
  for(const s of [-1,1]){
    for(let i=0;i<2;i++)for(let j=0;j<3;j++){
      const u=s*(5.466+i*4.507),v=12.244+j*4.264
      part(u,v,2.581,2.072,.9,g=>{
        g.box(0,.806,0,1.075,.111,1.876,honey,M.plaster)
        for(const t of [-1,1]){
          g.box(t*1.066,.432,0,.446,.113,1.863,brown,M.plaster)
          g.box(t*1.274,.732,0,.076,.664,1.862,brown,M.plaster)
          for(const d of [-1,1]){
            g.box(0,.314,d*.753,.144,.874,.157,black,M.metal)
            g.box(t*1.038,.251,d*.791,.103,.525,.101,black,M.metal)
          }
        }
        if((i+j)%2===0){
          g.post(0,.829,0,1.684,.074,ivory,M.metal,6)
          g.post(0,2.277,0,.487,2.137,bottle,M.cloth,8,.139)
          g.post(0,2.191,0,.103,2.17,ivory,M.cloth,8)
        }
      })
    }
    tree(s*12.628,19.718,'palm',8.4)
    if(s<0)tree(-14.76,31.05,'tree',6.82)
    tree(s*6.267,24.718,'lamp',5.19)
  }
  part(-8.63,28.671,.976,1.053,11.948,g=>{
    g.post(0,-.17,0,9.48,.412,grey,M.metal,12,.351)
    g.post(0,.04,0,1.861,.601,plinth,M.plaster)
    for(const a of [-.284,Math.PI-.284])g.at(pose(0,9.013,0,a),()=>{
      g.box(0,1.52,0,3.679,3.846,.574,bottle,M.metal)
      arches(g,0,.053,.492,2.725)
      g.box(0,-.914,0,3.672,.856,.68,black,M.metal)
      letters(g,'McAUTO',[0,-.902,.351],[1,0],3.519,.596,gold)
    })
  })
}
const ink=0x273c44

export function estadioAccess(world){
  precinct(world,mc,[35,49],[0,0,23.79,17.438],/donald/i,66,restaurant,{distance:645,light:.385})
  // Plain street-facing enclosure at the northern boundary of the fair.
  precinct(world,[2893,28,Math.PI*.5],[83,75],[0,0,46,26],/andarax/i,null,({m,part,block,tree})=>{
    block(0,0,46,26,8.911)
    m.box(0,4.127,0,46,9.561,26,0xccb59b,M.plaster)
    m.box(0,8.859,0,46.419,.619,26.442,honey,M.plaster)
    for(const s of [-1,1]){
      part(39.847*s,0,.396,69,2.821,g=>g.box(0,1.199,0,.401,3.28,69,ivory,M.plaster))
      part(0,34.4*s,79.171,.322,2.83,g=>g.box(0,1.203,0,79.32,3.273,.362,ivory,M.plaster))
      for(let i=0;i<8;i++)tree(s*36.46,-30+i*8.116,'cypress',5.58+i%3)
    }
  },{distance:515})
}
