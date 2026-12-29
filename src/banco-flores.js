import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { offset, pose, TAU } from './math.js'
import { M } from './mesh.js'
import { seatHeight } from './mobiliario.js'
import { paseoBarrio } from './paseo-barrio.js'

const bronce=0x88684a,verde=0x52726a,patina=0x607a6d,oscuro=0x453e39,luz=0xc29866
const terracota=0xbe7549,junta=0xeedccc,azul=0x30516b
const metal=M.metal

function banco(m){
  m.box(0,.176,0,2.104,.48,.711,junta,M.plaster)
  for(let i=0;i<8;i++){
    const c=i%2?0xc48557:terracota
    m.box((i-3.5)*.266,seatHeight-.026,0,.261,.052,.748,c,M.tile)
  }
  for(const s of [-1,1])for(let i=0;i<6;i++){
    const y=.035+i*.067
    m.box(s*1.052,y,0,.007,.062,.704,terracota,M.brick)
    for(const x of [.79,.967])m.box(s*x,y,.357,.169,.062,.009,i%2?0xc5875d:terracota,M.tile)
  }
  for(const y of [.036,.376])paño(m,0,y,.362,1.399,.062,0x366659,M.tile)
  for(let i=-6;i<=6;i++)for(let j=0;j<2;j++){
    const x=i*.106,y=.14+.133*j
    const rombo=(r,z,c)=>m.quad([x-r,y,z],[x,y-r,z],[x+r,y,z],[x,y+r,z],c,M.tile)
    rombo(.052,.363,i%2?azul:0x48746d)
    rombo(.03,.365,junta)
    rombo(.018,.366,terracota)
  }
  paño(m,.875,.234,.368,.315,.227,verde,metal)
  letters(m,'JOHN',[.875,.264,.372],[1,0],.156,.044,luz)
  letters(m,'LENNON',[.875,.196,.372],[1,0],.251,.051,luz)
}

function guitarra(m){
  // Aros, cintura y tapa en relieve, fundidos con las manos y el torso.
  const perfil=[[-.444,.003],[-.424,.108],[-.359,.167],[-.293,.179],[-.225,.158],[-.151,.115],
    [-.104,.122],[-.051,.138],[.015,.116],[.061,.062],[.074,.003]]
  for(let j=1;j<perfil.length;j++){
    const [u,a]=perfil[j-1],[v,b]=perfil[j]
    m.quad([u,-a,0],[v,-b,0],[v,b,0],[u,a,0],bronce,metal)
    m.quad([u,a,-.114],[v,b,-.114],[v,-b,-.114],[u,-a,-.114],verde,metal)
    for(const s of [-1,1]){
      const p=[u,s*a,0],q=[v,s*b,0]
      m.quad(p,q,[v,s*b,-.114],[u,s*a,-.114],verde,metal)
      m.tube(p,q,.006,.006,luz,metal,5,false)
    }
  }
  m.tube([-.112,0,.001],[-.112,0,.006],.062,.062,luz,metal,16)
  m.tube([-.112,0,.005],[-.112,0,.008],.048,.048,oscuro,metal,16)
  m.box(-.292,0,.01,.031,.131,.021,patina,metal)
  m.box(.237,0,-.013,.55,.067,.053,oscuro,metal)
  for(let i=0;i<16;i++)m.box(i*.032,0,.017,.004,.065,.01,bronce,metal)
  for(let i=-1;i<=1;i++)m.box(.571,.051*i,-.023,.164,.022,.042,bronce,metal)
  for(const x of [.485,.652])m.box(x,0,-.023,.034,.127,.046,bronce,metal)
  for(let j=0;j<6;j++)m.box(.098,(j-2.5)*.009,.025,.805,.002,.003,luz,metal)
}

function retrato(m){
  m.loft([[-.141,.053,.058,0,.018],[-.099,.089,.092,0,.014],[-.012,.107,.116,0,.013],
    [.106,.113,.108,0,-.012],[.153,.076,.083,0,-.024]],bronce,metal,14)
  m.ellipsoid(0,.085,-.037,.128,.116,.124,verde,metal,14,7)
  for(const s of [-1,1]){
    m.ellipsoid(.11*s,-.013,0,.024,.048,.03,bronce,metal,7,5)
    m.ellipsoid(.111*s,.047,.003,.021,.078,.073,verde,metal,8,5)
    m.ellipsoid(.046*s,-.006,.121,.043,.039,.006,oscuro,metal,12,6)
    const p=j=>[s*.046+.044*Math.cos(TAU*j/14),-.006+.041*Math.sin(TAU*j/14),.128]
    for(let j=0;j<14;j++)m.tube(p(j),p(j+1),.004,.004,luz,metal,5,false)
    m.tube(p(s>0?0:7),[s*.117,.007,.02],.004,.005,bronce,metal,5)
  }
  for(let i=-3;i<=3;i++){
    const u=i*.032
    m.tube([u+.012,.151,.041],[u-.024,.053+.019*Math.cos(i*3),.119-u*u*4],
      .028,.009,patina,metal,7)
  }
  m.ellipsoid(0,-.046,.137,.018,.036,.023,bronce,metal,8,5)
  m.ellipsoid(0,-.088,.109,.036,.007,.009,oscuro,metal,9,4)
}

function estatua(m){
  const brazo=(a,b,r,t,c=verde)=>m.tube(a,b,r,t,c,metal,10)
  const forma=(a,b,c,d,e,f,g=verde)=>m.ellipsoid(a,b,c,d,e,f,g,metal,10,6)
  // Una pierna doblada sobre el asiento, la otra descansa en la baldosa.
  m.box(.213,.02,.564,.224,.036,.319,oscuro,metal)
  forma(.213,.087,.584,.074,.071,.151,bronce)
  brazo([.214,.111,.505],[.186,.563,.426],.068,.096,patina)
  forma(.187,.561,.39,.102,.107,.146)
  brazo([.187,.579,.396],[.107,.561,-.026],.107,.131)
  brazo([-.091,.556,.036],[-.338,.558,.289],.136,.097)
  forma(-.329,.561,.29,.118,.098,.12,patina)
  brazo([-.33,.561,.318],[.022,.543,.163],.094,.071,patina)
  forma(.002,.56,.052,.215,.122,.184)
  m.loft([[.577,.207,.142,0,.02],[.759,.183,.141,0,.033],[.931,.192,.148,0,.066],
    [1.124,.237,.151,0,.073],[1.21,.216,.118,0,.066],[1.263,.084,.085,0,.069]],verde,metal,16)
  for(const s of [-1,1]){
    m.tri([s*.143,1.218,.133],[s*.101,1.26,.152],[0,.959,.22],bronce,metal)
    m.tri([s*.143,1.218,.133],[s*.05,1.107,.232],[s*.103,1.266,.173],patina,metal)
  }
  brazo([0,1.176,.062],[0,1.349,.106],.088,.078,bronce)
  m.at(pose(0,1.386,.104,.152),()=>retrato(m))
  m.at(pose(-.016,.86,.368),()=>guitarra(m))
  for(const s of [-1,1]){
    const codo=s<0?[-.371,1.017,.19]:[.255,.856,.114]
    const mano=s<0?[-.24,.863,.398]:[.191,.825,.393]
    const hombro=[s*.201,1.15,.077]
    forma(...hombro,.085,.081,.083)
    brazo(hombro,codo,.086,.07)
    forma(...codo,.074,.074,.076)
    brazo(codo,mano,.069,.042,patina)
    forma(...mano,.057,.044,.036,bronce)
    for(let i=0;i<4;i++){
      const a=s<0?[-.236,.879-.015*i,.425]:[.166+.016*i,.826,.413]
      const b=s<0?[-.175,.854-.016*i,.401]:[.163+.016*i,.901-i*.002,.386]
      brazo(a,b,.011,.008,bronce)
    }
  }
}

export function* bancoFlores(s,cota){
  const {m,p,city,a,rect,prop,h,y}=s
  const u=.261,v=7.021,giro=Math.PI/2,altura=h(u,v)+cota
  const q=(x,z)=>p(...offset([u,v],x,z,giro))
  m.at(pose(u,altura,v,giro),()=>{
    banco(m)
    m.at(pose(.215,0,-.011),()=>estatua(m))
  })
  rect(u,v,2.111,.731,cota+seatHeight,giro)
  rect(u-.113,v+.242,.917,.584,cota+1.593,giro)
  prop(u-.53,v+.431,.163,.738)
  const seat=city.prop('wall',...q(-.626,.091),a-giro,.236,seatHeight)
  seat.pew=true
  seat.y=y+altura
  const zona=paseoBarrio(city,'Centro',11.452)
  const acceso=[[-101.621,-83.887],[-104.161,-82.09],[-108.359,-83.12],p(-1.126,9.872)]
  zona.vista('Lennon','Estatua de John Lennon',p(-3.157,7.049),q(.182,.06),.122,acceso,
    {aliases:['John Lennon','Monumento a John Lennon','Plaza del Torreluz']})
  zona.vista('BancoLennon','Banco de John Lennon',q(-.626,.945),q(.08,0),.255,
    [...acceso,p(-1.917,8.352),p(-1.5,6.395)],{seat,
      activityInfo:{group:'culture',title:'Sentarse junto a John Lennon',icon:'bench',
        venue:'Plaza de las Flores · Centro',hint:'Siéntate en el lado libre del banco, junto a la guitarra.',
        aliases:'Estatua de Lennon Torreluz banco de azulejos plaza de las Flores'}})
  yield* zona.enlazar(null)
}
