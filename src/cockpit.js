import { M, Mesh } from './mesh.js'
import { letters } from './lettering.js'
import { mul, pose, TAU } from './math.js'

const trim=0x34383e,black=0x15181c,dark=0x252931,alloy=0x969da1,leather=0x272730
export function passengerCell(m){
  // Floor, wheel arches and console. These stay visible when the driver looks
  // down or turns all the way around to check the rear seats.
  m.box(0,.179,.08,1.88,.062,3.55,0x1e2025,M.cloth)
  m.box(0,.503,-.844,1.806,.668,.391,black,M.rubber)
  m.box(0,.371,.025,.225,.371,1.48,black,M.cloth)
  m.box(0,.556,-.019,.219,.045,1.18,alloy,M.chrome)
  m.box(0,.585,.297,.224,.098,.727,leather,M.cloth)
  m.box(0,.585,-.252,.207,.019,.372,black,M.metal)
  m.box(0,.599,-.239,.085,.023,.163,trim,M.rubber)
  m.box(0,.636,-.248,.064,.089,.056,alloy,M.chrome)
  m.ellipsoid(0,.681,-.246,.048,.043,.069,dark,M.rubber,14,9)
  for(let i=0;i<5;i++)m.box(.068,.606,-.158-.041*i,.024,.007,.02,trim,M.metal)
  m.box(.069,.611,-.239,.014,.002,.006,0xffac53,M.light)
  m.box(.465,.604,-.508,.65,.245,.21,leather,M.cloth)
  m.box(.468,.58,-.396,.593,.226,.025,0x30313a,M.rubber)
  m.box(.469,.658,-.376,.124,.022,.021,black,M.rubber)
  m.box(.469,.658,-.365,.091,.007,.005,alloy,M.chrome)
  letters(m,'AIRBAG',[.481,.801,-.398],[1,0],.088,.021,0x949699)
  for(const s of [-1,1]){
    m.box(s*.798,.39,-.714,.273,.381,.489,black,M.rubber)
    m.box(s*.43,.219,-.253,.532,.019,.711,0x13161b,M.cloth)
    m.box(s*.89,.541,.226,.129,.712,2.033,0x202129,M.cloth)
    m.box(s*.847,.676,.015,.069,.366,1.393,0x383740,M.rubber)
    m.box(s*.798,.797,.066,.059,.011,1.127,0xffba68,M.light)
    m.box(s*.806,.535,.026,.057,.137,.977,black,M.cloth)
    m.box(s*.766,.607,.035,.138,.081,.773,leather,M.rubber)
    m.box(s*.766,.647,-.083,.112,.014,.238,black,M.metal)
    for(let i=0;i<2;i++){
      m.box(s*.768,.657,-.151+.083*i,.055,.014,.049,trim,M.rubber)
      m.box(s*.768,.666,-.154+.083*i,.027,.003,.008,alloy,M.metal)
    }
    m.box(s*.789,.74,-.253,.043,.068,.234,0x181b1d,M.rubber)
    m.box(s*.768,.736,-.246,.041,.018,.171,alloy,M.chrome)
    m.tube([s*.784,.737,-.167],[s*.801,.741,-.124],.011,.012,alloy,M.chrome,9)
    m.tube([s*.85,.428,-.387],[s*.813,.428,-.387],.105,.105,0x545353,M.metal,24)
    m.tube([s*.819,.428,-.387],[s*.81,.428,-.387],.096,.096,black,M.rubber,24)
    for(let i=0;i<15;i++){
      const a=i/15*TAU
      m.tube([s*.81,.428+.069*Math.sin(a),-.387+.069*Math.cos(a)],
        [s*.808,.428+.069*Math.sin(a),-.387+.069*Math.cos(a)],.006,.006,trim,M.cloth,5)
    }
    for(let i=0;i<45;i++)m.box(s*.81,.837,-.529+.026*i,.002,.0026,.015,0xc0ad98,M.cloth)
    m.box(s*.78,.994,.623,.108,.792,.161,0x22242a,M.cloth)
    m.tube([s*.687,1.195,.634],[s*.753,.267,.571],.032,.039,0x131517,M.rubber,7)
    m.ellipsoid(s*.385,.365,.255,.275,.126,.332,0x1e2026,M.cloth,16,8)
    m.ellipsoid(s*.383,.399,.267,.207,.097,.309,0x31343b,M.cloth,16,8)
    m.ellipsoid(s*.387,.435,1.092,.3,.117,.31,dark,M.cloth,12,8)
    m.ellipsoid(s*.397,.703,1.298,.287,.272,.107,dark,M.cloth,12,8)
    m.ellipsoid(s*.396,.943,1.331,.169,.103,.071,black,M.cloth,12,8)
  }
  m.box(0,.622,1.468,1.83,.693,.242,dark,M.cloth)
  m.box(0,.966,1.59,1.796,.04,.555,black,M.cloth)
  m.box(0,1.01,1.823,.485,.042,.087,trim,M.rubber)
  m.box(0,1.399,.796,1.346,.071,.231,0x242530,M.cloth)
  m.box(-.366,.635,-.345,.109,.385,.169,black,M.rubber)
  // Stalks, flexible boots, indicators.
  for(const s of [-1,1]){
    m.tube([-.365,.781,-.269],[-.365+.182*s,.81,-.266],.018,.012,0x1a1b1f,M.rubber,10)
    m.tube([-.365+.128*s,.805,-.267],[-.365+.189*s,.811,-.266],.015,.014,trim,M.rubber,9)
    m.box(-.365+.155*s,.807,-.253,.017,.002,.001,0xb4bdc3,M.plaster)
  }
}

export function gaugeCharacters(r){
  const map={}
  for(const ch of '0123456789DRP'){
    const m=new Mesh()
    letters(m,ch,[0,0,0],[1,0],.019,.031,ch==='R'?0xff8e47:0xe9f9ff,null,M.signLED)
    map[ch]=r.upload(m)
  }
  return map
}
export function cluster(items,car,model,characters,x=-.355,y=.902,z=-.348,scale=1){
  const speed=Math.round(Math.abs(car.speed||0)*3.6)
  const gear=car.reverse>0||car.speed<-.11?'R':car.speed>.11?'D':'P'
  const text=String(speed)
  for(let i=0;i<text.length;i++){
    const t=pose(x+.016*scale*(i-.5*(text.length-1)),y,z)
    t[0]=t[5]=t[10]=scale
    items.push({mesh:characters[text[i]],model:mul(model,t)})
  }
  const g=pose(x-.042*scale,y,z)
  g[0]=g[5]=g[10]=scale
  items.push({mesh:characters[gear],model:mul(model,g)})
}
