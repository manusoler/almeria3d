import { arcadeTop } from './architecture.js'
import { letters } from './lettering.js'
import { distance, pose, TAU } from './math.js'
import { M, UP } from './mesh.js'
import { sheet } from './precinct.js'
import { arco, fachada, paredes, parcela } from './poniente-fachadas.js'
import { vistaBarrio } from './vistas-barrio.js'

const white=0xfffcf2,ochre=0xe6b353,shade=0xc49242,light=0xf5cd81
const iron=0x343839,wood=0x653d27,timber=0x825132,tile=0xb75f39
const eaves=9.57

function cruz(m,y){
  m.box(0,y+.587,0,.053,1.37,.056,iron,M.metal)
  m.box(0,y+.863,0,.793,.048,.053,iron,M.metal)
  for(const s of [-1,1]){
    m.box(.329*s,y+.863,0,.042,.222,.052,iron,M.metal)
    m.box(0,y+.864+s*.339,0,.221,.044,.052,iron,M.metal)
  }
}

function campana(m,detail){
  m.box(0,0,0,1.481,.166,.201,wood,M.iroko)
  m.box(0,.141,0,.621,.211,.263,iron,M.metal)
  m.post(0,-.676,0,.62,.391,0x80613b,M.metal,detail?14:7,.197)
  m.post(0,-.799,0,.128,.502,0xb58a50,M.metal,detail?14:7,.389)
  if(detail){
    m.post(0,-.815,0,.035,.512,0xc39f62,M.metal,16)
    m.post(0,-1.041,0,.258,.047,iron,M.metal,7)
    m.ellipsoid(0,-1.02,0,.089,.111,.089,iron,M.metal,8,4)
  }
}

function fronton(m,y,z,w,h,detail){
  const pt=(s,d)=>[s*w*.5,y+(s?0:h),z-d]
  m.tri(pt(-1,0),pt(1,0),pt(0,0),white,M.plaster)
  m.tri(pt(1,.34),pt(-1,.34),pt(0,.34),white,M.plaster)
  m.box(0,y,z-.067,w+.234,.174,.453,ochre,M.plaster)
  for(const s of [-1,1]){
    m.at(pose(s*w*.25,y+h*.5,z-.065,0,0,-s*Math.atan2(h,w/2)),()=>{
      const d=Math.hypot(w/2,h)
      m.box(0,.032,0,d+.113,.185,.583,ochre,M.plaster)
      if(detail)m.box(0,.14,0,d+.171,.071,.638,light,M.plaster)
    })
  }
}

// En la cumbrera queda una espadaña abierta por ambas caras y una campana
// menor. El segundo bronce cuelga en la torre octogonal del lado del puerto.
function espadana(m,detail){
  m.box(0,.128,0,3.55,.56,.452,white,M.plaster)
  for(const s of [-1,1]){
    m.box(.906*s,1.23,0,.513,1.923,.455,white,M.plaster)
    m.ellipsoid(1.47*s,.581,0,.176,.198,.176,ochre,M.plaster,8,5)
    m.at(pose(0,0,0,s<0?Math.PI:0),()=>{
      arcadeTop(m,0,1.453,.228,.651,2.214,.453,.051,white,ochre,detail?14:7)
    })
  }
  m.at(pose(0,1.52,0),()=>campana(m,detail))
  fronton(m,2.191,.191,2.45,.541,detail)
  m.box(0,2.89,0,.532,.355,.379,white,M.plaster)
  cruz(m,3.05)
}

function linterna(m,detail){
  const r=2.034,w=2*r*Math.tan(Math.PI/8)
  const oct=(y,h,size,col,mat=M.plaster,peak=size)=>{
    m.at(pose(0,0,0,Math.PI/8),()=>m.post(0,y,0,h,size,col,mat,8,peak))
  }
  oct(0,.267,2.429,shade)
  oct(.263,.198,2.483,light)
  oct(.458,.243,2.26,ochre)
  for(let i=0;i<8;i++)m.at(pose(0,0,0,i*Math.PI/4),()=>{
    if(i%2){
      m.box(0,2.056,r-.127,w+.1,2.866,.271,white,M.plaster)
      m.post(0,.673,r,.186,.344,shade,M.plaster,8)
      m.post(0,.842,r,1.628,.271,ochre,M.plaster,8,.054)
      return
    }
    m.box(0,.859,r-.133,w+.093,.502,.288,ochre,M.plaster)
    for(const s of [-1,1])m.box(.742*s,2.196,r-.133,.272,2.583,.288,white,M.plaster)
    arcadeTop(m,0,2.423,r+.01,.609,3.508,.293,.123,white,ochre,detail?16:7)
    m.box(0,1.126,r,.129+w,.136,.346,light,M.plaster)
    if(i===0 || i===4)m.at(pose(0,2.48,1.42),()=>campana(m,detail))
  })
  oct(3.43,.197,2.313,ochre)
  oct(3.58,.116,2.423,light)
  oct(3.68,.112,2.326,shade)
  oct(3.788,1.647,2.277,tile,M.tile,.17)
  if(detail)for(let i=0;i<8;i++)m.at(pose(0,0,0,(i+.5)*Math.PI/4),()=>{
    m.tube([0,3.793,2.272],[0,5.424,.169],.055,.052,0xce7e54,M.plaster,6,false)
  })
  oct(5.411,.272,.157,white)
  cruz(m,5.66)
}

function torre(m,detail){
  const top=13.466
  m.box(0,(top-4)*.5,0,4.52,top+4,4.52,ochre,M.plaster)
  for(let i=0;i<4;i++)m.at(pose(0,0,0,i*TAU/4),()=>{
    sheet(m,0,1.28,2.269,2.682,10.674,white,M.plaster)
    for(let j=0;j<2;j++){
      const y=4.43+j*4.01
      sheet(m,0,y,2.281,.552,1.283,iron,M.window)
      m.box(0,y,2.313,.742,.146,.167,light,M.plaster)
    }
    if(!detail)return
    for(let j=-3;j<=3;j++)m.tube([j*.383,11.947,2.266],[j*.383,11.947,2.279],.158,.158,white,M.plaster,10)
    m.box(0,12.704,2.258,4.623,.103,.119,light,M.plaster)
    if(i===0){
      arco(m,0,2.489,2.404,1.286,.203,.122,light,ochre,16)
      sheet(m,0,.009,2.289,2.68,2.491,ochre,M.plaster)
      for(const s of [-1,1])m.box(s*1.382,1.137,2.337,.221,2.762,.187,light,M.plaster)
    }
  })
  for(const [h,w,c] of [[13.108,4.671,shade],[13.268,4.891,ochre],[13.423,5.052,light]])
    m.box(0,h,0,w,.162,w,c,M.plaster)
  m.at(pose(0,top,0),()=>linterna(m,detail))
}

function portada(m,w,detail){
  for(const s of [-1,1]){
    const x=(w/2-.506)*s
    m.box(x,4.294,.037,.951,9.321,.183,ochre,M.plaster)
    m.box(x,8.671,.08,1.069,.212,.274,light,M.plaster)
    m.box(x,.544,.065,1.118,1.453,.229,shade,M.ashlar)
    m.box(s*1.828,2.403,.101,.666,5.562,.284,ochre,M.plaster)
    m.box(s*1.828,4.971,.149,.799,.148,.352,light,M.plaster)
    m.at(pose(s*1.47,5.618,.116,0,0,-s*.425),()=>{
      m.box(0,0,0,1.501,.137,.357,ochre,M.plaster)
      m.box(0,.089,0,1.553,.069,.412,light,M.plaster)
    })
    m.box(s*.673,5.997,.059,.127,1.175,.107,ochre,M.plaster)
  }
  arco(m,0,3.244,.241,1.407,.186,.193,shade,wood,detail?21:10)
  sheet(m,0,-.142,.038,2.821,3.409,wood,M.iroko)
  m.box(0,5.211,.105,4.364,.16,.366,ochre,M.plaster)
  m.box(0,5.309,.103,4.475,.081,.418,light,M.plaster)
  arco(m,0,6.572,.136,.618,.13,.102,ochre,shade,11)
  sheet(m,0,5.319,.042,1.225,1.267,shade,M.plaster)
  m.post(0,5.436,.128,.743,.214,white,M.marble,8,.093)
  m.ellipsoid(0,6.282,.137,.109,.137,.099,white,M.marble,7,5)
  m.box(0,9.112,.062,w,.798,.221,ochre,M.plaster)
  fronton(m,eaves,.168,w+.246,1.974,detail)
  m.at(pose(0,eaves+1.793,-.113),()=>espadana(m,detail))
  if(!detail)return
  for(const s of [-1,1]){
    for(let j=0;j<6;j++)for(let i=0;i<2;i++){
      if(j===5 && i===1)continue
      const x=s*(.356+.67*i),y=.37+.701*j
      m.box(x,y,.072,.583,.574,.082,timber,M.iroko)
      m.box(x,y,.107,.476,.486,.053,wood,M.iroko)
      m.box(x,y,.139,.401,.39,.032,0x70462c,M.iroko)
    }
    m.ellipsoid(.169*s,1.24,.188,.064,.083,.061,0xb98739,M.metal,8,5)
    m.box(s*1.336,1.552,.129,.114,3.489,.083,timber,M.iroko)
  }
  m.box(0,2.162,.123,.051,4.396,.127,iron,M.metal)
  m.box(-3.33,2.721,.053,1.483,.839,.079,0x1d5881,M.porcelain)
  letters(m,'SAN ROQUE',[-3.33,2.721,.107],[1,0],1.351,.313,white)
}

function nave(m,city,b,front,detail){
  const {w,x,y,z,yaw,p}=front,top=y+eaves
  const depth=city.survey?36.54:17.03
  paredes(m,city,b,top,white,({x:u,z:v,w:span,y:level},floor)=>{
    const h=top-level
    m.box(0,h-.176,.023,span,.319,.224,ochre,M.plaster)
    m.box(0,h-.013,.038,span+.177,.136,.368,light,M.plaster)
    if(distance([u,v],[x,z])<.1)return
    const n=Math.max(1,Math.round(span/5.31))
    for(let i=0;i<n;i++){
      const t=((i+.5)/n-.5)*span
      if(span<4.2)continue
      const sill=h-4.522
      sheet(m,t,sill,.027,1.284,2.046,0x3e4c4a,M.window)
      arco(m,t,sill+2.041,.146,.639,.116,.099,ochre,iron,detail?12:5)
      m.box(t,sill-.022,.049,1.596,.118,.254,light,M.plaster)
      if(detail){
        for(const s of [-1,1])m.box(t+.694*s,sill+1.026,.061,.118,2.056,.164,ochre,M.plaster)
        m.box(t,sill+1.233,.051,.056,2.532,.076,0x6f5948,M.metal)
        m.box(t,sill+1.432,.064,1.304,.073,.06,0x6f5948,M.metal)
        const a=t+span/(2*n)-.24,bottom=floor(a)-.498
        m.box(a,(h+bottom)/2,.049,.439,h-bottom,.158,ochre,M.plaster)
      }
    }
  })
  m.polygon(b.points,top,0xebd2b7,M.plaster)
  m.at(pose(x,y,z,yaw),()=>{
    for(const s of [-1,1]){
      const end=city.survey?.37:0
      const a=[s*(w*.5+.169),eaves+.044,-.09],q=[s*(w*.5+.169)+end,eaves+.044,-depth]
      const r=[end,eaves+1.838,-depth],b=[0,eaves+1.838,-.09]
      m.quad(a,q,r,b,tile,M.tile,[0,0,depth/3.135,2.16],UP)
      m.tri(q,[end,eaves,-depth],r,white,M.plaster,[0,0,-1])
      if(detail)for(let i=0;i<17;i++){
        const d=(i+1)/18
        m.tube([a[0]*d,b[1]-1.794*d,b[2]],[a[0]*d+end,b[1]-1.794*d,-depth],.058,.064,0xc4734c,M.plaster,5,false)
      }
    }
    portada(m,w,detail)
  })
  if(!city.survey){
    const [u,v]=p(3.519,-9.086)
    m.at(pose(u,y,v,yaw),()=>torre(m,detail))
  }
  return true
}

function anexo(m,b,city,front,detail){
  const top=front.y+5.929
  const [x,z]=front.p(8.352,-8.544)
  paredes(m,city,b,top,white,({w,y,p},level)=>{
    m.box(0,top-y-.122,.026,w+.202,.289,.295,ochre,M.plaster)
    const n=Math.floor(w/2.661)
    for(let i=0;i<n;i++){
      const u=w*((i+.5)/n-.5)
      if(distance(p(u,0),[x,z])<2.787)continue
      const portal=w>12 && i===n-1
      if(portal){
        const low=level(u)-.096
        m.box(u,low+1.231,.039,1.596,2.482,.107,ochre,M.plaster)
        sheet(m,u,low,.117,1.341,2.318,timber,M.iroko)
        if(detail)for(const s of [-1,1])for(let j=0;j<3;j++)
          m.box(u+s*.326,low+.468+j*.717,.121,.531,.605,.057,wood,M.iroko)
      }
      for(const h of portal?[top-y-2.393]:[top-y-2.393,level(u)+.835]){
        m.box(u,h+.735,.016,1.31,1.651,.092,ochre,M.plaster)
        sheet(m,u,h,.083,1.121,1.466,iron,M.window)
        if(detail)for(let j=-3;j<=3;j++)m.box(u+j*.148,h+.71,.127,.027,1.468,.054,0x96948f,M.metal)
      }
    }
  })
  m.polygon(b.points,top,0xe6d7bd,M.plaster)
  m.at(pose(x,front.y,z,front.yaw),()=>torre(m,detail))
  return true
}

export function sanRoque(city){
  const b=city.survey?parcela(city,-1197.65,266.49,'Iglesia de San Roque'):
    parcela(city,-1214.86,232.67,'')
  if(!b)return
  const p=b.points,front=city.survey?fachada(city,p[0],p.at(-1)):fachada(city,p[1],p[0])
  if(front.w<11.7 || front.w>12)return
  b.height=front.y+eaves-city.land.base(b.cx,b.cz)
  b.modelo=(m,b,city,detail)=>nave(m,city,b,front,detail)
  if(city.survey){
    const annexe=parcela(city,-1207.795,277.515,'')
    if(annexe){
      annexe.height=front.y+5.929-city.land.base(annexe.cx,annexe.cz)
      annexe.modelo=(m,b,city,detail)=>anexo(m,b,city,front,detail)
    }
  }
  vistaBarrio(city,'Pescadería',{key:'SanRoque',description:'Iglesia de San Roque',
    access:city.survey?[-1241.49,266.82]:[-1212.57,254.91],face:front.p(2.42,-.19),pitch:city.survey?-.234:-.349})
  return true
}
