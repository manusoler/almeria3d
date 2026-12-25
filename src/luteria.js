import { guitar, rosette } from './guitarra.js'
import { instrument, musicStand } from './cuerdas.js'
import { addStrings } from './diapason.js'
import { letters } from './lettering.js'
import { pose, TAU } from './math.js'
import { M, Mesh, tint } from './mesh.js'
import { exhibition } from './museo-plan.js'
import { districtRooms, registerRoom } from './rooms.js'

const ivory=0xfff0cc,walnut=0x5b3022,oak=0xb47744,brass=0xc58b45
const green=0x194643,iron=0x49453a,black=0x262727,red=0x9d4432,plaster=0xf6e5c7
const plan=exhibition({width:7.966,depth:12.934,atrium:4.949,end:6.839,rise:3.78,run:3.588,
  top:11.693,signs:['1   TALLER','2   RECITAL']})
const {width:w,depth:d,rise,level,ceiling,drawPlan}=plan

// Las piezas de la instalación cuelgan de los mismos ejes que sus varillas.
// Un giro lento deja ver los aros y el fondo desde las dos galerías altas.
function installation(m,r){
  const size=7.52
  const body=new Mesh()
  guitar(body,{detail:true,top:0xffbc53,back:0x8e331d})
  body.edit(0,(a,first,last)=>{
    for(let i=first*7;i<last*7;i+=7)for(let k=0;k<3;k++)a[i+k]*=size
  })
  body.post(0,7.067,-.218,.916,.042,brass,M.metal,9)
  body.box(0,7.352,-.218,.528,.059,.346,brass,M.metal)
  const turn=t=>.77*Math.sin(t*.246)
  const [ax,az]=r.point(0,-2.578)
  const y=r.y+3.69
  r.mobiles=[{mesh:body,motion(t){
    const a=turn(t)+r.yaw
    return pose(ax-.218*Math.sin(a),y,az+.218*Math.cos(a),a)
  }}]
  m.post(0,11.548,-2.578,.192,.343,black,M.metal,12)
  for(const s of [-1,1])for(let i=0;i<5;i++){
    const u=s*(2.036+i*.473),v=-2.614+.19*i*i
    const h=7.71-.948*i
    const [a,b]=r.point(u,v)
    const panel=new Mesh(128)
    panel.post(0,-.612,0,.679,.019,black,M.metal,6)
    panel.box(0,-.612-h/2,0,.289,h,.104,i%2?walnut:oak,M.iroko)
    for(const side of [-1,1]){
      panel.box(0,-.652-h/2,.055*side,.051,h-.436,.013,0xffd480,M.light)
      panel.box(0,-.693-h/2,.057*side,.212,.367,.014,brass,M.metal)
    }
    r.mobiles.push({mesh:panel,motion(t){
      return pose(a,r.y+11.628,b,r.yaw+s*(.233*i+.628*Math.sin(t*.539-i*.777)))
    }})
  }
}

function showcase(m,r,glass,x,z,a,color,wood,label){
  const y=r.storey
  r.block(x,z,1.832,.596,2.479,a)
  m.at(pose(x,y,z,a),()=>{
    m.box(0,.27,0,1.834,.54,.631,walnut,M.iroko)
    m.box(0,1.46,-.236,1.811,2.058,.114,green,M.plaster)
    for(const s of [-1,1]){
      m.box(s*.873,1.427,0,.068,1.964,.606,brass,M.metal)
      m.box(s*.818,1.446,-.12,.025,1.843,.026,0xffdf8f,M.light)
    }
    m.box(0,2.424,0,1.866,.137,.661,walnut,M.iroko)
    m.box(0,2.338,.047,1.548,.052,.161,0xffe6ac,M.light)
    m.box(0,.607,.011,1.684,.123,.601,oak,M.iroko)
    m.box(0,1.254,-.117,.076,1.19,.114,black,M.metal)
    m.box(0,.799,0,.288,.062,.166,brass,M.metal)
    m.at(pose(0,.831,.001,.346),()=>guitar(m,{top:color,back:wood}))
    m.box(0,2.077,-.147,1.34,.054,.042,brass,M.metal)
    letters(m,label,[0,.325,.322],[1,0],1.593,.167,ivory)
  })
  glass.at(pose(x,y,z,a),()=>{
    glass.quad([-.862,.679,.297],[.862,.679,.297],[.862,2.337,.297],[-.862,2.337,.297],0xb4e3df,M.balustrade)
  })
}

function workshop(m,r){
  const y=r.storey=rise
  r.block(0,-10.195,4.569,1.27,1.056)
  m.at(pose(0,y,-10.195),()=>{
    for(const s of [-1,1]){
      for(const t of [-1,1])m.box(s*2.087,.428,t*.466,.139,.861,.156,walnut,M.iroko)
      m.box(s*2.087,.287,0,.129,.277,1.11,oak,M.iroko)
    }
    m.box(0,.265,0,4.322,.154,.93,oak,M.iroko)
    m.box(0,.865,0,4.556,.154,1.258,oak,M.iroko)
    m.box(0,.772,.498,4.541,.132,.163,walnut,M.iroko)
    for(let i=0;i<5;i++){
      m.box(-1.697+.071*i,.365+i*.049,0,.446,.048,.719,i%2?walnut:0xf6c888,M.iroko)
      m.box(1.038+i*.062,.983,0,.05,.058,.89,ivory,M.iroko)
    }
    m.box(.423,.947,-.108,.783,.009,.923,ivory)
    for(let i=0;i<6;i++)m.box(.423,.955,-.23+.07*i,.712,.007,.004,0x6e7c77)
    m.at(pose(-1.764,1.001,0,1.422,-Math.PI/2),()=>guitar(m,{strings:false,detail:true}))
    m.at(pose(-.271,.999,.29,-.351,-Math.PI/2),()=>guitar(m,{bare:true}))
    // Cepillo de carpintero, mazo y sargentos sujetos al tablero.
    m.box(1.817,.994,.273,.369,.092,.121,iron,M.metal)
    m.post(1.712,1.026,.273,.084,.043,walnut,M.iroko,7)
    m.at(pose(1.911,1.08,.273,0,0,.39),()=>m.box(0,0,0,.044,.154,.072,oak,M.iroko))
    m.box(1.719,1.001,-.236,.371,.038,.043,oak,M.iroko)
    m.box(1.573,1.015,-.236,.101,.118,.181,walnut,M.iroko)
    for(const x of [-1.884,-.811,1.368]){
      m.post(x,.649,.713,.393,.018,black,M.metal,6)
      for(const h of [.748,.961])m.box(x,h,.629,.039,.037,.205,red,M.metal)
      m.post(x,.587,.584,.174,.031,brass,M.metal,7)
    }
    for(const side of [-1,1]){
      const x=side*1.954
      m.post(x,.94,-.462,.574,.017,black,M.metal)
      m.tube([x,1.49,-.462],[x-side*.383,1.711,-.159],.023,.023,brass,M.metal,7)
      m.post(x-side*.383,1.531,-.159,.179,.146,green,M.metal,12,.052)
      m.post(x-side*.383,1.51,-.159,.032,.123,0xffd184,M.light,12)
    }
  })
  // Plantillas y herramientas expuestas en la pared del fondo.
  for(const s of [-1,1]){
    r.block(3.88*s,-d+.27,3.719,.54,2.86)
    m.box(3.88*s,y+1.534,-d+.232,3.719,2.652,.235,oak,M.iroko)
    for(let i=0;i<9;i++){
      const x=3.88*s+.361*(i-4)
      m.post(x,y+1.223,-d+.422,.575,.012,black,M.metal,5)
      m.post(x,y+1.671,-d+.422,.239,.045,i%2?walnut:green,M.iroko,7,.068)
      m.box(x,y+1.146,-d+.422,.046+.01*i,.216,.018,0xbcbaa4,M.metal)
    }
    for(const z of [-d+.398,-d+.489])m.box(3.88*s,y+1.55,z,3.449,.061,.027,walnut,M.iroko)
    for(let i=-1;i<=1;i++)m.at(pose(3.88*s+i*.968,y+2.139,-d+.448),()=>guitar(m,{bare:true}))
  }
}

function recital(m,r){
  const y=r.storey=2*rise
  for(const s of [-1,1]){
    r.block(4.846*s,-d+.27,4.77,.54,3.98)
    m.at(pose(4.846*s,y,-d+.35),()=>{
      for(let j=-13;j<=13;j++){
        const w=.083+(j%4)*.004
        m.box(j*.177,2.014,0,w,3.917,.228,oak,M.iroko)
      }
    })
  }
  for(const u of [-1,1]){
    const x=u*1.195
    m.at(pose(x,y,-11.623),()=>{
      for(let j=0;j<4;j++)m.at(pose(0,0,0,j*TAU/4),()=>{
        m.tube([0,0,.253],[0,.591,.166],.022,.023,black,M.metal,6)
        m.tube([0,.288,.207],[.207,.288,0],.017,.017,brass,M.metal,6)
      })
      m.post(0,.57,0,.074,.261,walnut,M.iroko,16)
      m.post(0,.643,0,.063,.272,red,M.cloth,16)
      m.box(.611,.596,-.114,.193,1.208,.216,black,M.metal)
      m.at(pose(.611,.254,.067,u*.32,-.119),()=>guitar(m,{top:u===1?ivory:0xf9aa52}))
    })
    r.block(x+.173,-11.623,1.57,.988,1.566)
    for(let j=0;j<3;j++){
      const a=u*(1.106+j*1.26)
      m.box(a,y+.475,-8.493,.949,.176,.591,red,M.cloth)
      m.box(a,y+.729,-8.213,.943,.617,.119,walnut,M.iroko)
      for(const d of [-1,1])m.box(a+d*.412,y+.232,-8.493,.091,.449,.541,black,M.metal)
      r.block(a,-8.493,.953,.692,1.065)
    }
  }
}

function tryout(m,r){
  const {stand:z}=instrument
  r.storey=0
  r.block(0,z,3.48,.861,2.57)
  m.at(pose(0,0,z),()=>{
    m.box(0,.423,0,3.448,.842,.846,walnut,M.iroko)
    m.box(0,.836,0,3.493,.116,.881,brass,M.metal)
    m.box(0,1.694,-.106,3.379,1.629,.447,green,M.plaster)
    m.box(0,2.519,-.01,3.448,.105,.664,walnut,M.iroko)
    m.box(0,2.448,.247,3.03,.024,.062,0xffecba,M.light)
    m.box(0,.172,.424,3.241,.022,.032,0xffd789,M.light)
    for(const s of [-1,1]){
      m.box(s*1.661,1.663,.037,.089,1.61,.274,oak,M.iroko)
      for(let j=0;j<6;j++)m.box((1.056+j*.079)*s,1.688,.13,.023,1.541,.044,brass,M.metal)
    }
    m.box(0,1.566,.124,1.598,.772,.051,0x102c2d,M.plaster)
    m.at(pose(instrument.x,instrument.y,instrument.z-z,0,0,Math.PI/2),()=>guitar(m,{detail:true,strings:false}))
    letters(m,'SEIS CUERDAS',[0,2.19,.137],[1,0],1.848,.176,ivory)
    letters(m,'GUITARRA ESPAÑOLA',[0,.522,.434],[1,0],2.797,.246,ivory)
  })
}

function hall(m,r,roof,tiles){
  tiles.floor(0,0,0,2*w,2*d,0xe5cda9,M.iroko,[0,0,11,18])
  for(const side of [-1,1]){
    roof.box((w+.082)*side,5.786,0,.164,11.86,2*d,plaster,M.plaster)
    roof.box(0,5.796,(d+.083)*side,2*w+.42,11.81,.166,green,M.plaster)
    for(let i=-12;i<=12;i++){
      const z=i*.981
      m.box(side*(w-.027),5.766,z,.061,11.571,.08,oak,M.iroko)
    }
    for(let j=0;j<3;j++){
      const y=j*rise
      m.box((w-.044)*side,y+.129,0,.112,.237,d*2,walnut,M.iroko)
      m.box((w-.062)*side,y+3.294,0,.116,.052,2*d-.324,0xffcb76,M.light)
      for(let i=0;i<13;i++){
        const u=(i+1)*.579
        m.box(side*u,y+1.719,d-.072,.097,3.438,.104,oak,M.iroko)
      }
    }
  }
  r.storey=0
  r.block(0,d-.15,3.28,.3,2.88)
  // Las guitarras colgadas y los rosetones sobresalen medio metro.
  r.block(0,-d+.27,2*w,.54,2.4)
  r.storey=null
  m.at(pose(0,0,d-.142,Math.PI),()=>{
    m.box(0,1.409,0,3.261,2.867,.112,0x375058,M.window)
    for(const x of [-1.6,0,1.6])m.box(x,1.415,.093,.076,2.919,.089,brass,M.metal)
    letters(m,'SALIDA',[0,3.143,.088],[1,0],1.968,.244,ivory)
  })
  for(let j=0;j<3;j++){
    const y=j*rise
    m.box(0,y+.151,-d+.032,w*2,.282,.076,oak,M.iroko)
    letters(m,['MUSEO DE LA GUITARRA','EL TALLER','SALA DE MÚSICA'][j],
      [0,y+3.009,-d+.072],[1,0],9.861,j===0?.688:.47,ivory)
    if(j!==1)for(const side of [-1,1]){
      m.at(pose(side*5.91,y+1.614,-d+.492),()=>rosette(m,.651))
    }
    if(j===0)for(let i=-3;i<=3;i++){
      m.box(i*1.073,y+1.336,-d+.152,.887,2.117,.114,tint(oak,1+(i%3)*.116),M.iroko)
      m.at(pose(i*1.073,y+.837,-d+.376,0,0,Math.sin(i*1.89)*.19),()=>guitar(m,{top:i%2?ivory:0xfbb968}))
    }
  }
  roof.box(0,11.783,0,2*w,.146,2*d,plaster,M.plaster)
  roof.box(0,11.669,0,6.838,.179,14.836,0xf5ebd7,M.light)
  for(let i=-10;i<=10;i++)m.box(0,11.439,i*1.19,2*w,.324,.143,walnut,M.iroko)
  for(const u of [-3.526,3.526])m.box(u,11.248,0,.163,.239,14.871,oak,M.iroko)
}

function draw(m,r,roof,tiles,glass){
  hall(m,r,roof,tiles)
  plan.galleries(m,r,glass)
  installation(m,r)
  tryout(m,r)
  addStrings(r)
  workshop(m,r)
  recital(m,r)
  for(const s of [-1,1]){
    r.storey=0
    showcase(m,r,glass,3.84*s,2.145,s*1.143,0xf7cb84,0x763825,'ABETO')
    showcase(m,r,glass,3.84*s,-4.417,s*1.942,0xc7792d,0x50221a,'CEDRO')
    r.storey=rise
    showcase(m,r,glass,3.71*s,11.577,Math.PI,0xf4bf63,0x85341d,'PALOSANTO')
    r.storey=2*rise
    showcase(m,r,glass,3.71*s,11.577,Math.PI,0xf6d68f,0x834724,'CIPRÉS')
  }
  for(const [floor,x,z,a,style] of [[0,2.675,3.025,1.221,7],[0,-3.419,-10.082,-.071,4],
    [1,1.82,-8.763,-.633,3],[2,-3.167,8.981,.586,6]]){
    r.storey=floor*rise
    r.person(x,z,a,style)
  }
  r.storey=null
}

export function guitarRoom(city,{point,yaw,y},name){
  registerRoom(city,districtRooms.guitar,[...point(0,-d),1,yaw],y,{
    name,label:'Museo',title:'Guitarra española',w,d,h:11.693,stacked:true,polished:true,
    doors:[[0,d+1.486,3.263]],entry:[-1.024,5.346,.137,-.334],exit:[0,d-.158],
    arrivals:{Taller:[-1.383,-9.173,.338,.41,rise],Tocar:[0,-.743,0,-.038]},
    playAt:'Tocar',
    exitAt:(x,z,y)=>y<.08 && z>d-2.332 && Math.abs(x)<2.646?0:null,exitLabels:['Salir a la ronda'],
    ...musicStand,level,ceiling,drawPlan,draw
  })
}
