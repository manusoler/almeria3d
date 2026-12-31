import { clamp, pose, unit, mix, smooth, TAU } from './math.js'
import { curvedLine, interp, patch, sample } from './surface.js'
import { M, tint } from './mesh.js'

const white=0xffffff,gunmetal=0x5d5c58,kitWhite=0xf5f2ee
// The two prints occupy the lower half of estampas. Extend the plain
// margins towards the neck and hem without stretching the drawings.
const tex=(tile,u,v)=>tile>=9?[(tile-9+.02+.96*u)/2,(1+clamp(v,.019,.981))/2]:
  [(tile%3+.022+.956*u)/3,(Math.floor(tile/3)+.022+.956*v)/3]
const material=tile=>[M.leather,M.leather,M.scarf,M.jersey,M.jersey,M.jersey,M.denim,M.denim,M.leather,M.print,M.print][tile]

// Front and back patterns meet along the side seams. The horizontal
// sections have a changing outline and independent creases at each hem.
export function fabric(m,rings,n,front,back=front,wrinkle=.0021){
  const high=rings.at(-1)[0],h=high-rings[0][0]
  for(const s of [-1,1]){
    if(!(s<0?front:back))continue
    const [tile,c,u0=0,u1=1,v0=0,v1=1]=s<0?front:back
    const striped=typeof c==='function',stride=striped?2*n:n+1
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
        // A striped pattern repeats each column edge so that
        // neighbouring colours meet without a gradient.
        const paint=striped?[i-1,i].filter(q=>q>=0 && q<n).map(c):[c]
        let k
        for(const tone of paint)k=m.vertex([px,y+dy,pz],norm,tone,material(tile),...uv,fade)
        if(i && j){
          if(striped && i<n)k--
          const l=k-stride
          if(s<0){m.index(k,k-1,l);m.index(k-1,l-1,l)}
          else {m.index(k,l,k-1);m.index(k-1,l,l-1)}
        }
      }
    }
  }
}

export function buildLook(index,colors){
  const [shirt,trousers,skin,hair,shoes]=colors
  // Rayas rojiblancas de la equipación local.
  const rider=index===16,kit=index===12,polo=index===10
  const jacket=rider,long=jacket||index===11||index===4||index===9||index===15
  const detail=index===0||index>=10,slim=[0,2,5,7,9,13,14].includes(index)
  const half=[.182,.208,.18,.218,.221,.182,.199,.18,.218,.195,.211,.202,.221,.19,.183,.199,.209][index]
  const waist=slim?.144:index===11?.155:.171
  const shoulder=half*.943
  const sleeve=rider?[8,0xe3e6ee]:[4,shirt,.071,.917,.108,.881]
  const jacketEdge=rider?0x29272b:shirt
  const denim=rider||[0,1,3,5,6,8,10,11,13].includes(index)
  const jeanShade=index===13?0xa38c81:index===10?0xd4cdd5:rider?0xdde8fb:0xf8f8f6
  const cloth=denim?[6,jeanShade]:[4,trousers,.1,.818,.089,.812]
  const print=index===14 || index===15?[index===14?9:10,white,0,1,-.25,1.25]:null
  const seg=detail?17:8
  const cap=detail?22:11
  return {index,shirt,trousers,skin,hair,shoes,portrait:colors[5],rider,kit,polo,jacket,long,detail,slim,half,waist,shoulder,sleeve,jacketEdge,denim,cloth,print,seg,cap}
}

function scarf(m){
  // Elliptical sections follow the neck. The folds hang lower on the
  // chest and cross at the left shoulder under the turn of the wool.
  const roll=[[0,.112,.104,.481],[.12,.135,.13,.497],[.23,.14,.132,.512],
    [.32,.133,.123,.521],[.49,.14,.132,.537],[.57,.133,.122,.543],
    [.73,.127,.119,.565],[.84,.104,.102,.574],[1,.055,.057,.558]]
  const wrap=(u,t)=>{
    const a=TAU*u-.237,cs=Math.cos(a),sn=Math.sin(a)
    const rumple=.0021*Math.sin(13*a+5*t)+.0018*Math.cos(21*a-2*t)
    const hang=Math.max(0,cs)**2
    const y=interp(roll,t,3)+.016*sn*Math.cos(t*3)-hang*(.034-.031*t)+rumple+.008
    return [sn*(interp(roll,t,1)+rumple),y,-.016-cs*(interp(roll,t,2)+rumple+hang*.015)]
  }
  patch(m,wrap,62,20,0xfff9f0,M.scarf,true,(u,v)=>.78+.22*smooth(.06,.36,v),
    (u,v)=>tex(2,.038+.924*u,.947-.89*v))
  const end=(u,v)=>{
    const s=u*2-1,w=.046+.017*v
    const fold=.004*Math.cos(9*u+3*v)+.002*Math.sin(26*u-3*v)
    return [.033-.076*v+s*w,.358+.177*v+.022*s-.011*s*s,
      -.168-.008*v+.012*s*s+fold+.039*smooth(.8,1,v)]
  }
  patch(m,end,21,11,0xf6ede5,M.scarf,true,(u,v)=>.85+.15*Math.sin(Math.PI*u),
    (u,v)=>tex(2,.024+.37*u,.835-.72*v))
  curvedLine(m,sample(u=>end(u,.022),18),.002,0x645346,M.cloth,5)
  for(let i=0;i<19;i++){
    const [x,y,z]=end((i+.5)/19,0)
    m.tube([x,y+.002,z],[x+.004,y-.012-.004*Math.sin(2*i),z-.001],.0018,.0006,
      i%3?0x483a31:0x756049,M.cloth,4,false)
  }
}

function collar(m,look){
  const {polo,rider,kit,shirt}=look
  if(rider){
    scarf(m)
    return
  }
  if(polo){
    // Leave the opening over the placket. Each folded point comes down
    // over the patterned shirt while the rear band fits around the nape.
    const point=(u,t)=>{
      const a=.307+u*(TAU-.614),sn=Math.sin(a),cs=Math.cos(a)
      const front=Math.max(0,cs),wing=Math.exp(-((front-.839)**2)/.013)
      const edge=wing*t*t
      const x=sn*(.075+.044*t+.012*edge)
      const y=.562-.047*t-.034*edge-.031*front**4+.006*Math.sin(Math.PI*t)
      const z=-.009-cs*(.074+.028*t+.049*front**3+.018*edge)
      return [x,y,z]
    }
    const tone=0xa7c3df
    patch(m,point,54,7,tone,M.cloth,false,(u,v)=>1-.13*v)
    curvedLine(m,sample(u=>point(u,.975),49),.0017,tint(tone,.71),M.cloth,5)
    for(const s of [-1,1])curvedLine(m,sample(v=>point(s<0?1:0,v),9),.0019,tint(tone,1.1),M.cloth,5)
  }else if(look.index===0){
    m.loft([[.512,.111,.094],[.528,.121,.089],[.538,.101,.08],[.549,.082,.072],[.546,.06,.058]],
      tint(shirt,.79),M.cloth,look.cap)
  }else{
    m.loft([[.51,.103,.091],[.531,.095,.086],[.539,.088,.079],[.542,.08,.073],[.54,.063,.059]],kit?kitWhite:tint(shirt,.73),M.cloth,look.cap)
    m.loft([[.532,.096,.084],[.537,.093,.083]],tint(shirt,1.151),M.cloth,look.cap)
  }
}

export function torso(m,look){
  const {half:h,waist:w,shirt,trousers,skin,slim,seg,cap,rider,kit,polo,jacket,jacketEdge}=look
  // Nine stripes on each side, red at the centre and at both seams.
  const stripes=[4,i=>i&2?kitWhite:shirt]
  const front=rider?[0,white]:polo?[3,0xeefafe]:kit?stripes:look.print||[4,shirt]
  const back=rider?[1,white]:kit?stripes:[4,shirt]
  const f=slim?.008:0,j=jacket?.009:0
  const player=look.index===0
  const hem=player?.011:polo?-.059:-.037
  const base=slim?.175:.19
  const rings=[
    [hem-.021,base,.135],[hem,base+.009,.138],[hem+.021,base+.009,.14],[hem+.044,base+.004,.13,0,.002],
    [player?.067:.047,w+.013,.129,0,-.005],[player?.085:.069,w+.016,.134,0,-.008],[.105,w+.002,.124,0,-.007],
    [.133,w+.008,.127,0,-.006],[.159,w-.003,.119,0,-.003],[.206,w,.117,0,-.007],[.246,w+.012,.116,0,-.01],
    [.281,h*.924,.126+f,0,-.009],[.327,h*.953,.137+f+j,0,-.012],[.348,h*.977,.134+f+j,0,-.011],
    [.388,h-.002,.136+f+j,0,-.009],[.436,h,.124+j,0,-.006],[.466,h-.001,.114+j],[.492,h-.009,.097+j],
    [.516,h-.044,.09+j],[.53,.125,.081],[.544,.073,.064],[.537,.046,.048]
  ]
  fabric(m,rings,kit?18:seg,front,back,jacket?.0022:.0037)
  m.loft([[hem-.022,base+.001,.136],[hem-.014,base+.005,.137],[hem-.009,base+.005,.135]],tint(jacketEdge,.74),M.cloth,cap)
  if(player){
    // La cintura cubre el giro independiente de las caderas al dar la zancada.
    fabric(m,[[-.128,.117,.074,0,.01],[-.095,.168,.104,0,.01],[-.054,.182,.128,0,.006],
      [-.011,.175,.131],[.019,.165,.118]],seg,look.cloth)
  }else{
    m.loft([[-.126,.116,.061,0,.012],[-.098,.159,.095,0,.012],[-.059,.172,.12,0,.011],[-.019,.157,.109]],trousers,M.cloth,cap)
  }
  // A curved nape and a slight forward offset keep the neck inside the jaw
  // even when the head turns over the shoulder.
  const neck=[[.466,.087,.079,.011],[.51,.078,.069,.012],[.542,.064,.063,.01],
    [.567,.057,.058,.006],[.596,.054,.057,.001],[.623,.054,.061,-.008],[.662,.06,.069,-.013]]
  patch(m,(u,v)=>{
    const a=TAU*u,y=.466+.196*v,s=Math.sin(a),c=Math.cos(a)
    const tendon=.0042*Math.exp(-((c-.78+v*.551)**2)/.027)
    return [s*(interp(neck,y,1)+tendon),y,interp(neck,y,3)-c*(interp(neck,y,2)+tendon)]
  },cap,look.detail?13:6,skin,M.skin,true,(u,v)=>
    .851-.296*smooth(.515,.938,v)-.121*Math.max(0,Math.cos(u*TAU))*smooth(.32,.692,v))
  collar(m,look)
  if(jacket){
    for(let i=1;i<rings.length-5;i++){
      const centre=row=>[0,row[0],(row[4]||0)-row[2]-.0025]
      const a=centre(rings[i-1]),b=centre(rings[i])
      m.tube(a,b,.003,.003,0x64615b,M.metal,5,false)
    }
    m.box(.003,.394,-.161,.012,.031,.007,gunmetal,M.metal)
  }
  return rings
}

const drop=(rows,d)=>rows.map(([y,...r])=>[y-d,...r])
const wrist=[
  [-.234,.041,.045],[-.213,.045,.047],[-.202,.042,.044],[-.184,.046,.048],
  [-.165,.043,.046],[-.149,.049,.051],[-.117,.05,.058],[-.093,.055,.057],
  [-.067,.06,.062],[-.047,.057,.06],[-.032,.061,.065,0,.002]]
const bare=[
  [-.269,.027,.032],[-.238,.023,.032],[-.185,.029,.037,0,-.002],[-.106,.039,.049,0,-.004],
  [-.064,.047,.054],[-.039,.048,.051],[-.018,.046,.049,0,.002]]
function cuff(m,look){
  const edge=tint(look.jacketEdge,.86)
  m.loft([[-.249,.032,.036],[-.246,.041,.046],[-.21,.046,.048],[-.207,.042,.045]],edge,M.cloth,look.cap)
  if(look.detail){
    m.loft([[-.24,.043,.047],[-.237,.043,.047]],tint(edge,1.36),M.cloth,look.cap)
    m.loft([[-.217,.046,.048],[-.215,.046,.048]],tint(edge,.61),M.cloth,look.cap)
  }
  m.loft([[-.271,.029,.03],[-.243,.032,.036],[-.206,.034,.035]],look.skin,M.skin,look.cap)
}

export function sleeve(m,look,joined=false){
  const {skin,jacketEdge:edge,seg,cap,long,sleeve,slim}=look
  if(!long){
    const lower=joined?[...drop(bare,.29),[-.292,.045,.049,0,.005],[-.277,.044,.047,0,.004]]:
      [[-.323,.021,.027],[-.317,.036,.038],[-.292,.045,.051]]
    const arm=[[-.245,.046,.054],[-.205,.054,.061,0,-.003],[-.163,.057,.058,0,-.004],[-.118,.052,.059]]
    if(slim)for(const r of arm){r[1]*=.88;r[2]*=.89}
    m.loft([...lower,...arm],skin,M.skin,cap)
  }
  const elbow=joined?[...drop(wrist,.29),[-.309,.058,.061,0,.005],[-.295,.06,.065,0,.006],
    [-.283,.059,.059,0,.007],[-.27,.057,.063,0,.003]]:[[-.326,.047,.048],[-.311,.056,.06],[-.293,.061,.063],[-.262,.055,.06]]
  const rings=[
    ...(long?[...elbow,[-.244,.065,.067],[-.218,.059,.062],[-.194,.062,.066]]:[[-.193,.064,.069]]),
    [-.178,.067,.07],[-.153,.068,.071],[-.121,.064,.073],[-.083,.067,.074],[-.04,.071,.077],
    [-.016,.071,.079],[.008,.07,.078],[.022,.066,.074],[.041,.057,.067],[.052,.049,.057],
    [.061,.037,.046],[.068,.022,.031],[.071,.009,.014],[.072,.0002,.0002]]
  if(slim)for(const r of rings){r[1]*=.862;r[2]*=.906}
  fabric(m,rings,seg,sleeve,undefined,look.jacket?.0022:.0018)
  if(!long){
    const s=slim?.9:1
    m.loft([[-.198,.055*s,.058*s],[-.193,.067*s,.07*s],[-.181,.068*s,.073*s]],look.kit?kitWhite:tint(edge,.83),M.cloth,cap)
    if(look.polo)m.loft([[-.191,.069,.073],[-.185,.069,.073]],0x313442,M.cloth,cap)
  }else if(joined)m.at(pose(0,-.29,0),()=>cuff(m,look))
  if(joined)m.ellipsoid(0,-.546,0,.026,.027,.031,skin,M.skin,12,6)
}

export function forearm(m,look){
  if(look.long){
    fabric(m,[...wrist,[-.01,.058,.061],[.022,.052,.049],[.037,.033,.026]],
      look.seg,look.sleeve,undefined,.0019)
    cuff(m,look)
  }else m.loft([...bare,[.002,.044,.046],[.033,.036,.037]],look.skin,M.skin,look.cap)
}

const calf=[
  [-.421,.055,.062],[-.406,.061,.067],[-.393,.056,.061],[-.368,.062,.067],
  [-.35,.055,.06],[-.297,.058,.063],[-.231,.061,.068,0,.008],[-.168,.064,.071,0,.014],
  [-.111,.069,.074,0,.015],[-.082,.071,.072,0,.011],[-.04,.069,.07],[-.023,.067,.072,0,-.003]]
function hem(m,look){
  const edge=tint(look.trousers,.75)
  m.loft([[-.43,.048,.051],[-.428,.06,.068],[-.413,.059,.067],[-.408,.055,.062]],edge,M.cloth,look.cap)
  if(look.detail)m.loft([[-.419,.06,.068],[-.417,.06,.068]],tint(look.trousers,1.29),M.cloth,look.cap)
}

// Football socks with a turned band under a bare knee.
function bareLeg(m,look,d,top){
  const {cap,skin,trousers}=look
  if(look.shorts){
    m.loft(drop([[-.433,.042,.049],[-.389,.044,.052],[-.336,.047,.056],[-.315,.051,.058]],d),kitWhite,M.cloth,cap)
    m.loft(drop([[-.336,.048,.057],[-.332,.049,.058],[-.328,.049,.058]],d),trousers,M.cloth,cap)
    m.loft([...drop([[-.321,.046,.054],[-.272,.057,.063,0,.005],[-.192,.063,.071,0,.012],
      [-.131,.061,.071,0,.013],[-.069,.059,.067,0,.006],[-.012,.061,.066,0,-.003]],d),...top],skin,M.skin,cap)
    return
  }
  m.loft(drop([[-.432,.04,.046],[-.4,.041,.047],[-.35,.045,.052],[-.297,.053,.06,0,.004],
    [-.231,.06,.067,0,.008],[-.168,.063,.07,0,.013],[-.122,.063,.069,0,.014]],d),kitWhite,M.cloth,cap)
  m.loft(drop([[-.152,.064,.071,0,.014],[-.122,.065,.071,0,.014],[-.116,.063,.069,0,.014]],d),trousers,M.cloth,cap)
  m.loft([...drop([[-.13,.058,.064,0,.013],[-.082,.062,.064,0,.01],[-.04,.062,.063,0,.003],
    [-.012,.061,.066,0,-.003]],d),...top],skin,M.skin,cap)
}

export function thigh(m,look,joined=false){
  const {seg,cloth,detail,denim}=look
  if(look.kit || look.shorts){
    const upper=[[-.393,.066,.073],[-.33,.068,.076],[-.29,.073,.082],[-.236,.077,.09,0,.004]]
    if(joined)bareLeg(m,look,.451,[[-.43,.064,.069,0,-.002],...upper])
    else m.loft([[-.49,.04,.045],[-.468,.056,.063],[-.45,.06,.07],[-.426,.066,.07],...upper],look.skin,M.skin,look.cap)
    // Loose shorts to the middle of the thigh, closed under the hem.
    m.loft([[-.266,.074,.087,0,.004],[-.27,.087,.101,0,.004]],tint(look.trousers,.62),M.cloth,look.cap)
    fabric(m,[[-.27,.087,.101,0,.004],[-.262,.089,.103,0,.004],[-.176,.09,.105,0,.005],[-.125,.095,.109,0,.009],
      [-.089,.096,.112,0,.01],[-.061,.094,.107,0,.012],[-.029,.089,.101,0,.012],[.035,.068,.081],[.066,.045,.042]],seg,cloth,cloth,.0026)
    if(look.shorts)m.loft([[-.267,.092,.106,0,.004],[-.255,.093,.107,0,.004]],tint(look.trousers,1.81),M.cloth,look.cap)
    else m.loft([[-.266,.088,.102,0,.004],[-.26,.09,.104,0,.004]],kitWhite,M.cloth,look.cap)
    return
  }
  const knee=joined?[...drop(calf,.451),[-.462,.066,.076,0,-.005],[-.445,.065,.078,0,-.004],
    [-.431,.069,.074,0,-.002],[-.416,.073,.08]]:[[-.49,.044,.049],[-.468,.061,.068],[-.45,.065,.078],[-.426,.073,.075]]
  const hip=[[-.246,.079,.096,0,.005],[-.176,.087,.103,0,.005],[-.125,.094,.108,0,.009],
    [-.089,.096,.112,0,.01],[-.061,.094,.107,0,.012]]
  if(look.index===0)hip.push([-.029,.082,.086,0,.008],[.004,.059,.059],[.016,.031,.034])
  else hip.push([-.029,.089,.101,0,.012],[.035,.068,.081],[.066,.045,.042])
  fabric(m,[...knee,[-.393,.071,.078],[-.36,.073,.076],[-.331,.072,.08],[-.29,.078,.087],...hip],seg,cloth,cloth,.002)
  if(detail && denim){
    const r=hip.slice(0,5).map(([y,x,z,u,v])=>[y,x+.002,z+.003,u,v])
    fabric(m,r,seg,null,[7,cloth[1]],0)
  }
  if(joined)m.at(pose(0,-.451,0),()=>hem(m,look))
}
export function shin(m,look){
  if(look.kit || look.shorts)return bareLeg(m,look,0,[[.011,.06,.063],[.032,.055,.054],[.055,.042,.034]])
  fabric(m,[...calf,[.011,.068,.07],[.032,.061,.06],[.055,.046,.037]],look.seg,look.cloth,look.cloth,.0016)
  hem(m,look)
}
// Cross sections from toe to heel, including the rocker of the outsole,
// the waist of the foot and the curve up the instep. All overlays follow
// this last so the laces, eyelets and seams sit on the leather.
function shoe(m,look,boot,sole){
  const upper=boot?tint(look.shoes,1.31):look.shoes
  const last=[[-.209,.002,-.066,-.042],[-.206,.023,-.071,-.034],[-.194,.041,-.08,-.021],
    [-.165,.054,-.086,-.013],[-.123,.059,-.087,-.006],[-.084,.057,-.087,.008],
    [-.05,.052,-.084,.031],[-.013,.051,-.082,.044],[.021,.052,-.087,.04],
    [.054,.047,-.087,.025],[.071,.035,-.083,.014],[.079,.018,-.078,.005],[.081,.002,-.073,-.002]]
  const rubber=(u,v)=>{
    const z=mix(-.209,.081,u),w=interp(last,z,1),y=interp(last,z,2)
    const a=TAU*v
    const edge=x=>Math.sign(x)*Math.abs(x)**.45
    return [(w+.001)*edge(Math.cos(a)),y+.015*(1+edge(Math.sin(a))),z]
  }
  patch(m,rubber,38,24,sole,M.rubber,true,(u,v)=>.723+.277*Math.sin(TAU*v))
  const leather=(z,t,d=0)=>{
    const w=interp(last,z,1),heel=interp(last,z,2)+.022
    const high=interp(last,z,3)-(boot?0:.008)
    return [t*w,heel+(high-heel)*Math.max(0,1-t*t)**.353+d,z]
  }
  const cover=(u,v)=>leather(mix(-.209,.081,u),Math.sin((v-.5)*Math.PI))
  patch(m,cover,40,22,upper,M.cloth,false,(u,v)=>.77+.216*Math.sin(v*Math.PI))
  const stitch=boot?0x966f4d:tint(upper,.726)
  const lace=boot?0x312320:0xfaf8f4
  for(const s of [-1,1]){
    const welt=sample(u=>rubber(u,s<0?.396:.104),35)
    curvedLine(m,welt,.0019,boot?0x654a36:0x9c9b95,M.rubber,5)
    const side=sample(u=>leather(.069-.18*u,s*(.725+.233*u),.001),16)
    curvedLine(m,side,.0013,stitch,M.cloth,5)
    const panel=(u,v)=>leather(-.136+.136*u,s*mix(.363+.134*u,.91,v),.0013)
    patch(m,panel,13,6,tint(upper,.805),M.cloth,s>0)
    curvedLine(m,sample(u=>panel(u,.168),13),.00084,stitch,M.cloth,4)
    for(let i=0;i<5;i++){
      const z=-.135+.0185*i
      const t=.379+i*.022
      const p=leather(z,s*t,.003)
      m.ellipsoid(...p,.0046,.0029,.0042,boot?0x9e7b54:0x66696b,M.metal,8,4)
      curvedLine(m,sample(u=>leather(z+.0185*u,s*t*(1-2*u),.004+.001*s+.0015*Math.sin(Math.PI*u)),6),.00196,lace,M.cloth,5)
    }
  }
  curvedLine(m,sample(v=>cover(.193+.032*Math.sin(Math.PI*v),v),21),.0012,stitch,M.cloth,5)
  for(let i=0;i<10;i++){
    const z=-.173+i*.025
    m.box(0,interp(last,z,2)+.002,z,interp(last,z,1)*1.6,.005,.012,tint(sole,.61),M.rubber)
  }
}

// La base y el canto también dan la altura de apoyo durante una caída.
export const suelaPeaton=[[-.087,.047,.105,0,-.046],[-.086,.053,.133,0,-.055],[-.073,.058,.144,0,-.064],
    [-.059,.058,.145,0,-.064],[-.054,.056,.142,0,-.064]]

export function sneaker(m,look){
  const boot=look.rider
  const {cap,detail,shoes}=look
  const sole=boot?0x272525:0xe9e5d9
  if(detail)return shoe(m,look,boot,sole)
  m.loft(suelaPeaton,sole,M.rubber,cap)
  m.loft([[-.059,.056,.141,0,-.061],[-.045,.054,.14,0,-.062],[-.023,.053,.129,0,-.055],
    [-.009,.052,.11,0,-.041],[.016,.051,.088,0,-.024],[.043,.05,.068,0,-.011],[.055,.046,.048]],shoes,M.cloth,cap)
}
