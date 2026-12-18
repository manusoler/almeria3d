import { clamp, pose, unit, mix } from './math.js'
import { M, tint } from './mesh.js'

const white=0xffffff,gunmetal=0x5d5c58
const tex=(tile,u,v)=>[(tile%3+.022+.956*u)/3,(Math.floor(tile/3)+.022+.956*v)/3]
const material=tile=>[M.leather,M.leather,M.scarf,M.jersey,M.jersey,M.jersey,M.denim,M.denim,M.leather][tile]

// Front and back patterns meet along the side seams. The horizontal
// sections have a changing outline and independent creases at each hem.
export function fabric(m,rings,n,front,back=front,wrinkle=.0021){
  const high=rings.at(-1)[0],h=high-rings[0][0]
  for(const s of [-1,1]){
    if(!(s<0?front:back))continue
    const [tile,c,u0=0,u1=1,v0=0,v1=1]=s<0?front:back
    for(const [j,row] of rings.entries()){
      const [y,rx,rz,x=0,z=0]=row
      const a=rings[Math.max(0,j-1)],b=rings[Math.min(j+1,rings.length-1)]
      const dv=(b[0]-a[0])||.001
      const v=clamp((high-y)/h,0,1)
      for(let i=0;i<=n;i++){
        const angle=(i/n-.5)*Math.PI
        const sn=Math.sin(angle),cs=Math.cos(angle)
        const g=wrinkle*(.5*Math.sin(13*sn+.5*j)+.31*Math.sin(23*angle+.9*j)+.29*Math.sin(j+angle*7))
        const px=x+sn*(rx+g),pz=z+s*cs*(rz+g)
        const dy=g*cs*1.14
        const fade=1-.12*(Math.abs(sn)**6)-.068*v
        const norm=unit([sn*rz/rx,
          ((a[1]-b[1])*sn*sn+(a[2]-b[2])*cs*cs+((a[4]||0)-(b[4]||0))*s*cs)/dv,
          s*cs])
        const uv=tex(tile,mix(u0,u1,.5+.5*sn*s),mix(v0,v1,v))
        const k=m.vertex([px,y+dy,pz],norm,c,material(tile),...uv,fade)
        if(i && j){
          const l=k-n-1
          if(s<0){m.index(k,k-1,l);m.index(k-1,l-1,l)}
          else {m.index(k,l,k-1);m.index(k-1,l,l-1)}
        }
      }
    }
  }
}

export function buildLook(index,colors){
  const [shirt,trousers,skin,hair,shoes]=colors
  const rider=index===0,coat=index===12,polo=index===10
  const jacket=rider||coat,long=jacket||index===11||index===4||index===9
  const detail=index===0||index>=10,slim=[2,5,7,9,13].includes(index)
  const half=[.209,.208,.18,.218,.221,.182,.199,.18,.218,.195,.211,.202,.221,.19][index]
  const waist=slim?.144:coat?.194:index===11?.155:.171
  const shoulder=half*.943
  const sleeve=rider?[8,0xe3e6ee]:coat?[4,shirt]:[4,shirt,.071,.917,.108,.881]
  const jacketEdge=rider?0x29272b:coat?0x262733:shirt
  const denim=[0,1,3,5,6,8,10,11,12,13].includes(index)
  const jeanShade=index===13?0xa38c81:index===10?0xd4cdd5:index===0?0xdde8fb:0xf8f8f6
  const cloth=denim?[6,jeanShade]:[4,trousers,.1,.818,.089,.812]
  const seg=detail?17:8
  const cap=detail?22:11
  return {index,shirt,trousers,skin,hair,shoes,portrait:colors[5],rider,coat,polo,jacket,long,detail,slim,half,waist,shoulder,sleeve,jacketEdge,denim,cloth,seg,cap}
}

function scarf(m){
  // The rolled part of the checked scarf passes over the jacket collar.
  fabric(m,[[.472,.119,.122,0,-.013],[.49,.129,.135,0,-.015],[.503,.136,.134,0,-.018],
    [.519,.138,.143,0,-.014],[.531,.131,.12,0,-.017],[.543,.132,.122,0,-.006],
    [.561,.124,.116,0,-.001],[.568,.128,.112],[.58,.115,.098],[.588,.098,.086],
    [.596,.085,.081],[.594,.065,.066]],22,[2,0xffffef],undefined,.0035)
  m.at(pose(-.024,.436,-.144,0,-.137,-.418),()=>{
    fabric(m,[[-.073,.024,.016],[-.046,.044,.026],[.014,.06,.021],[.068,.069,.023],[.103,.059,.011]],
      11,[2,0xeee9e2,.021,.573],undefined,.0021)
  })
}

function collar(m,look){
  const {polo,rider,coat,shirt,jacket,jacketEdge}=look
  if(jacket){
    m.loft([[.455,.151,.142,0,-.009],[.521,.142,.133],[.536,.142,.129],[.541,.133,.123],
      [.568,.131,.113],[.571,.128,.113],[.58,.116,.106],[.578,.094,.102],[.537,.115,.101]],jacketEdge,M.cloth,27)
    for(const s of [-1,1]){
      const a=[s*.043,.435,-.149],b=[s*.103,.516,-.119],c=[s*.133,.573,-.092],d=[s*.058,.563,-.134]
      m.quad(a,b,c,d,0x323336,M.cloth)
      m.tube(a,b,.002,.0016,gunmetal,M.metal,6)
      if(coat){
        m.at(pose(s*.194,.507,-.009,0,0,-.159*s),()=>{
          m.box(0,0,0,.131,.009,.062,0x313236,M.cloth)
          m.post(-s*.044,.006,0,.004,.01,0x85745b,M.metal,8)
        })
      }
    }
    if(rider)scarf(m)
    else m.loft([[.484,.117,.124,0,-.018],[.539,.111,.111],[.57,.097,.097],[.567,.078,.078]],0x818b95,M.cloth,18)
  }else if(polo){
    m.loft([[.496,.104,.09],[.541,.105,.093],[.568,.091,.077],[.562,.077,.068]],0x99b3ce,M.cloth,22)
    for(const s of [-1,1]){
      m.quad([s*.066,.445,-.138],[s*.131,.505,-.079],[s*.071,.565,-.056],[s*.017,.506,-.117],0xafc8e0,M.cloth)
      m.tube([s*.066,.445,-.138],[s*.017,.506,-.117],.0021,.0024,0xc0d5ed,M.cloth,5)
    }
  }else{
    m.loft([[.51,.103,.091],[.531,.095,.086],[.539,.088,.079],[.542,.08,.073],[.54,.069,.064]],tint(shirt,.73),M.cloth,look.cap)
    m.loft([[.532,.096,.084],[.537,.093,.083]],tint(shirt,1.151),M.cloth,look.cap)
  }
}

export function torso(m,look){
  const {half:h,waist:w,shirt,trousers,skin,slim,seg,cap,rider,coat,polo,jacket,jacketEdge}=look
  const front=rider?[0,white]:polo?[3,0xeefafe]:coat?[5,0xf5f2eb]:[4,shirt]
  const back=rider?[1,white]:[4,shirt]
  const f=slim?.008:0,j=jacket?.009:0
  const hem=coat?-.102:polo?-.059:-.037
  const base=slim?.175:.19
  const rings=[
    [hem-.021,base,.135],[hem,base+.009,.138],[hem+.021,base+.009,.14],[hem+.044,base+.004,.13,0,.002],
    [.047,w+.013,.129,0,-.005],[.069,w+.016,.134,0,-.008],[.105,w+.002,.124,0,-.007],
    [.133,w+.008,.127,0,-.006],[.159,w-.003,.119,0,-.003],[.206,w,.117,0,-.007],[.246,w+.012,.116,0,-.01],
    [.281,h*.924,.126+f,0,-.009],[.327,h*.953,.137+f+j,0,-.012],[.348,h*.977,.134+f+j,0,-.011],
    [.388,h-.002,.136+f+j,0,-.009],[.436,h,.124+j,0,-.006],[.466,h-.001,.114+j],[.492,h-.009,.097+j],
    [.516,h-.044,.09+j],[.53,.125,.081],[.544,.073,.064],[.537,.046,.048]
  ]
  fabric(m,rings,seg,front,back,jacket?.0022:.0037)
  m.loft([[hem-.022,base+.001,.136],[hem-.014,base+.005,.137],[hem-.009,base+.005,.135]],tint(jacketEdge,.74),M.cloth,cap)
  m.loft([[-.126,.116,.061,0,.012],[-.098,.159,.095,0,.012],[-.059,.172,.12,0,.011],[-.019,.157,.109]],trousers,M.cloth,cap)
  // A curved nape and a slight forward offset keep the neck inside the jaw
  // even when the head turns over the shoulder.
  m.loft([[.467,.088,.074,0,.011],[.51,.078,.069,0,.012],[.542,.064,.061,0,.011],
    [.567,.056,.055,0,.008],[.596,.052,.054,0,.003],[.623,.054,.056],[.658,.06,.061,0,-.004]],tint(skin,.889),M.skin,cap)
  collar(m,look)
  if(jacket){
    for(let i=1;i<rings.length-2;i++){
      const centre=row=>[0,row[0],(row[4]||0)-row[2]-.0025]
      const a=centre(rings[i-1]),b=centre(rings[i])
      m.tube(a,b,.003,.003,0x64615b,M.metal,5,false)
    }
    m.box(.003,.394,-.161,.012,.031,.007,gunmetal,M.metal)
  }
}

export function sleeve(m,look){
  const {skin,jacketEdge:edge,seg,cap,long,sleeve,slim}=look
  if(!long){
    m.loft([[-.323,.021,.027],[-.317,.036,.038],[-.292,.045,.051],[-.245,.046,.054],
      [-.205,.054,.061],[-.163,.057,.058],[-.118,.052,.059]],skin,M.skin,cap)
  }
  const rings=[
    ...(long?[[-.326,.047,.048],[-.311,.056,.06],[-.293,.061,.063],[-.262,.055,.06],
      [-.244,.065,.067],[-.218,.06,.062],[-.194,.062,.066]]:[[-.193,.064,.069]]),
    [-.178,.067,.07],[-.153,.068,.071],[-.121,.064,.073],[-.083,.07,.074],[-.04,.074,.078],
    [-.016,.078,.081],[.008,.078,.079],[.025,.072,.076],[.045,.066,.065],[.061,.051,.056],
    [.071,.038,.038],[.078,.021,.02],[.081,.003,.003],[.0812,.0002,.0002]]
  if(slim)for(const r of rings){r[1]*=.862;r[2]*=.906}
  fabric(m,rings,seg,sleeve,undefined,look.jacket?.0022:.0018)
  if(!long){
    const s=slim?.9:1
    m.loft([[-.198,.055*s,.058*s],[-.193,.067*s,.07*s],[-.181,.068*s,.073*s]],tint(edge,.83),M.cloth,cap)
    if(look.polo)m.loft([[-.191,.069,.073],[-.185,.069,.073]],0x313442,M.cloth,cap)
  }
}

export function forearm(m,look){
  const {skin,long,seg,cap,jacketEdge:edge}=look
  if(long){
    fabric(m,[[-.229,.042,.044],[-.211,.045,.048],[-.197,.047,.045],[-.166,.044,.047],
      [-.15,.049,.051],[-.117,.05,.058],[-.093,.055,.057],[-.067,.06,.062],
      [-.047,.057,.06],[-.032,.062,.068],[-.01,.058,.061],[.022,.052,.049],[.037,.033,.026]],
      seg,look.sleeve,undefined,.0019)
    m.loft([[-.249,.032,.036],[-.246,.041,.046],[-.21,.046,.048],[-.207,.042,.045]],tint(edge,.86),M.cloth,cap)
    m.loft([[-.271,.029,.03],[-.243,.032,.036],[-.206,.034,.035]],skin,M.skin,cap)
  }else {
    m.loft([[-.269,.027,.032],[-.238,.023,.032],[-.185,.029,.037],[-.106,.039,.049],
      [-.064,.047,.054],[-.039,.048,.051],[.002,.044,.046],[.033,.036,.037]],skin,M.skin,cap)
  }
}

export function thigh(m,look){
  const {seg,cloth,detail,denim}=look
  const p=[[-.49,.044,.049],[-.468,.061,.068],[-.45,.065,.078],[-.426,.073,.075],
    [-.393,.071,.078],[-.36,.073,.076],[-.331,.072,.08],[-.29,.078,.087],
    [-.246,.079,.096,0,.005],[-.176,.087,.103,0,.005],[-.125,.094,.108,0,.009],
    [-.089,.096,.112,0,.01],[-.061,.094,.107,0,.012],[-.029,.089,.101,0,.012],[.035,.068,.081],[.066,.045,.042]]
  fabric(m,p,seg,cloth,cloth,.002)
  if(detail && denim){
    const r=p.slice(8,13).map(([y,x,z,u,v])=>[y,x+.002,z+.003,u,v])
    fabric(m,r,seg,null,[7,cloth[1]],0)
  }
}
export function shin(m,look){
  const {seg,cap,cloth,trousers}=look
  fabric(m,[[-.431,.056,.06],[-.406,.061,.067],[-.393,.056,.061],[-.368,.062,.067],
    [-.35,.055,.06],[-.297,.058,.063],[-.231,.061,.068,0,.008],[-.168,.064,.071,0,.014],
    [-.111,.069,.074,0,.015],[-.082,.071,.072,0,.011],[-.04,.069,.07],[-.016,.067,.074],
    [.011,.068,.07],[.032,.061,.06],[.055,.046,.037]],seg,cloth,cloth,.0016)
  m.loft([[-.44,.048,.051],[-.436,.061,.065],[-.42,.06,.066]],tint(trousers,.75),M.cloth,cap)
}
export function sneaker(m,look){
  const boot=look.rider||look.coat
  const {cap,detail,shoes}=look
  const sole=boot?0x272525:0xe9e5d9
  m.loft([[-.087,.047,.105,0,-.046],[-.086,.053,.133,0,-.055],[-.073,.058,.144,0,-.064],
    [-.059,.058,.145,0,-.064],[-.054,.056,.142,0,-.064]],sole,M.rubber,cap)
  m.loft([[-.059,.056,.141,0,-.061],[-.045,.054,.14,0,-.062],[-.023,.053,.129,0,-.055],
    [-.009,.052,.11,0,-.041],[.016,.051,.088,0,-.024],[.043,.05,.068,0,-.011],[boot?.082:.057,.046,.048]],shoes,M.cloth,cap)
  if(!detail)return
  m.loft([[-.068,.059,.145,0,-.064],[-.063,.059,.145,0,-.064]],tint(sole,.68),M.rubber,cap)
  m.box(0,-.027,.073,.059,.043,.01,boot?0x2d2621:0x263645,M.cloth)
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const y=.035-.012*i,z=-.082-.017*i
      m.tube([.026*s,y,z],[-.026*s,y-.011,z-.017],.0024,.0024,boot?0x231e21:0xfaf8f4,M.cloth,5,false)
      m.ellipsoid(.026*s,y,z,.004,.004,.004,0x927756,M.metal,6,3)
    }
    m.tube([s*.056,-.043,-.092],[s*.049,-.008,-.064],.005,.005,tint(shoes,.76),M.cloth,5)
    m.tube([s*.056,-.041,-.078],[s*.049,.003,-.049],.005,.005,tint(shoes,.76),M.cloth,5)
  }
  for(let i=0;i<10;i++)m.box(0,-.084,-.174+i*.024,.071,.0061,.009,tint(sole,.59),M.rubber)
}
